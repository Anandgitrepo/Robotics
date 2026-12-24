import json
from pathlib import Path

import faiss
import numpy as np
from sentence_transformers import SentenceTransformer


# Folder where FAISS indexes will be stored
FAISS_DIR = Path("backend/faiss_store")
FAISS_DIR.mkdir(parents=True, exist_ok=True)


# Embedding model
# Produces 384-dimensional vectors
model = SentenceTransformer("all-MiniLM-L6-v2")


def get_index_file(paper_id):
    return FAISS_DIR / f"paper_{paper_id}.index"


def get_data_file(paper_id):
    return FAISS_DIR / f"paper_{paper_id}.json"


def add_paper_chunks(paper_id, chunks):
    """
    Create and save a FAISS index for one paper.
    """

    texts = []

    for chunk in chunks:

        if isinstance(chunk, dict):
            text = chunk.get("text", "")
        else:
            text = str(chunk)

        text = text.strip()

        if text:
            texts.append(text)

    if not texts:
        return 0

    # Convert chunks into embeddings
    embeddings = model.encode(
        texts,
        normalize_embeddings=True
    )

    embeddings = np.asarray(
        embeddings,
        dtype="float32"
    )

    # Create FAISS index
    index = faiss.IndexFlatIP(384)

    # Add embeddings
    index.add(embeddings)

    # Save FAISS index
    index_file = get_index_file(paper_id)

    faiss.write_index(
        index,
        str(index_file)
    )

    # Save chunk text separately
    chunk_data = []

    for chunk_index, text in enumerate(texts):

        chunk_data.append(
            {
                "chunk_index": chunk_index,
                "text": text
            }
        )

    data_file = get_data_file(paper_id)

    with open(
        data_file,
        "w",
        encoding="utf-8"
    ) as file:

        json.dump(
            chunk_data,
            file,
            ensure_ascii=False,
            indent=2
        )

    return len(texts)


def search_paper_chunks(
    paper_id,
    question,
    limit=8
):
    """
    Search only inside the selected paper's FAISS index.
    Returns the most relevant chunks for the question.
    """

    index_file = get_index_file(paper_id)
    data_file = get_data_file(paper_id)

    if not index_file.exists():
        return []

    if not data_file.exists():
        return []

    index = faiss.read_index(
        str(index_file)
    )

    with open(
        data_file,
        "r",
        encoding="utf-8"
    ) as file:

        chunks = json.load(file)

    if index.ntotal == 0:
        return []

    # Add question-specific keywords.
    # This helps questions about methodology,
    # datasets, results, limitations, etc.
    question_lower = question.lower()

    expanded_question = question

    if any(
        word in question_lower
        for word in [
            "methodology",
            "method",
            "approach",
            "research method",
            "how was the study conducted"
        ]
    ):
        expanded_question += """
        methodology methods research design
        data collection sampling survey participants
        study design analysis procedure statistical analysis
        """

    elif any(
        word in question_lower
        for word in [
            "dataset",
            "data source",
            "data",
            "survey"
        ]
    ):
        expanded_question += """
        dataset data source data collection
        survey sample population observations
        """

    elif any(
        word in question_lower
        for word in [
            "result",
            "results",
            "finding",
            "findings"
        ]
    ):
        expanded_question += """
        results findings outcomes observations
        statistical results key findings
        """

    elif any(
        word in question_lower
        for word in [
            "limitation",
            "limitations",
            "future work",
            "future research"
        ]
    ):
        expanded_question += """
        limitations constraints weaknesses
        future work future research
        """

    question_embedding = model.encode(
        [expanded_question],
        normalize_embeddings=True
    )

    question_embedding = np.asarray(
        question_embedding,
        dtype="float32"
    )

    scores, indices = index.search(
        question_embedding,
        min(limit, index.ntotal)
    )

    results = []

    for score, index_position in zip(
        scores[0],
        indices[0]
    ):

        if index_position < 0:
            continue

        chunk = chunks[index_position]

        results.append(
            {
                "chunk_index": chunk["chunk_index"],
                "text": chunk["text"],
                "similarity": float(score)
            }
        )

    return results


def delete_paper_index(paper_id):
    """
    Delete the FAISS files belonging to a paper.
    """

    index_file = get_index_file(paper_id)
    data_file = get_data_file(paper_id)

    if index_file.exists():
        index_file.unlink()

    if data_file.exists():
        data_file.unlink()
      
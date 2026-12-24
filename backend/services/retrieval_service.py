from pathlib import Path

from backend.services.pdf_service import extract_text_from_pdf
from backend.services.chunk_service import create_chunks


def get_paper_chunks(paper):
    """
    Get text chunks from the selected research paper.
    """

    # paper structure:
    # id, title, filename, file_path, pages, chunks, uploaded_at

    file_path = paper[3]

    if not file_path:
        raise FileNotFoundError(
            "PDF file path is not available."
        )

    pdf_path = Path(file_path)

    if not pdf_path.exists():
        raise FileNotFoundError(
            f"PDF file not found: {pdf_path}"
        )

    # Extract text from PDF
    pages = extract_text_from_pdf(pdf_path)

    # Create chunks from extracted text
    chunks = create_chunks(pages)

    return chunks
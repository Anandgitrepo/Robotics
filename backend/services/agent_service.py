
from backend.services.faiss_service import search_paper_chunks
from backend.services.llm_service import generate_answer


# ============================================================
# Q&A AGENT
# ============================================================

def qa_agent(paper_id, question):
    """
    Q&A Agent

    Retrieves relevant chunks from the selected research paper
    and generates an answer using the local LLM.
    """

    results = search_paper_chunks(
        paper_id,
        question,
        limit=4
    )

    if not results:
        return None

    context = "\n\n".join(
        result["text"]
        for result in results
    )

    return generate_answer(
        question,
        context
    )


# ============================================================
# SUMMARY AGENT
# ============================================================

def summary_agent(paper_id):
    """
    Summary Agent

    Retrieves important information from the research paper
    and generates a structured academic summary.
    """

    results = search_paper_chunks(
        paper_id,
        "What is the main objective, methodology, data source, findings and conclusion of this research paper?",
        limit=4
    )

    if not results:
        return None

    context = "\n\n".join(
        result["text"]
        for result in results
    )

    prompt = f"""
You are an AI research paper summary agent.

Summarize the research paper using ONLY the
provided research paper context.

IMPORTANT RULES:

1. Start directly with the heading:
   "Research Paper Summary"

2. Do NOT explain what you are going to do.

3. Do NOT use phrases such as:
   - "I will summarize..."
   - "Here is a summary..."
   - "To summarize this paper..."
   - "The following is a summary..."

4. Do NOT talk about yourself.

5. Do NOT invent or assume information.

6. Use only information available in the provided context.

7. If information is not available in the context, write:
   "Not available in the retrieved paper content."

8. Keep the language academic but easy to understand.

Use this structure:

# Research Paper Summary

## 1. Research Objective

Explain the main objective of the research paper.

## 2. Methodology

Explain the research methodology, approach,
methods or research design used.

## 3. Data Source

Describe the dataset, participants, documents,
texts, sources or other research material used.

## 4. Major Findings

Summarize the major findings of the research.

## 5. Conclusion

Summarize the main conclusion of the research.

## 6. Limitations

Describe the limitations stated in the research paper.

Research Paper Context:
-----------------------

{context}

-----------------------

Generate ONLY the structured academic summary.
"""

    return generate_answer(
        prompt,
        context
    )


# ============================================================
# COMPARISON AGENT
# ============================================================

def comparison_agent(
    paper_id_1,
    paper_id_2
):
    """
    Comparison Agent

    Retrieves important information from both research papers
    and generates a structured academic comparison.
    """

    # --------------------------------------------------------
    # Retrieve important information from both papers.
    #
    # Two broader queries are used instead of seven separate
    # queries to reduce processing time with the local LLM/RAG
    # system.
    # --------------------------------------------------------

    queries = [
        "research objective methodology data source findings conclusion",
        "research problem results limitations future research"
    ]

    paper_1_results = []
    paper_2_results = []

    seen_1 = set()
    seen_2 = set()

    for query in queries:

        results_1 = search_paper_chunks(
            paper_id_1,
            query,
            limit=1
        )

        results_2 = search_paper_chunks(
            paper_id_2,
            query,
            limit=1
        )

        for result in results_1:

            index = result["chunk_index"]

            if index not in seen_1:
                seen_1.add(index)
                paper_1_results.append(result)

        for result in results_2:

            index = result["chunk_index"]

            if index not in seen_2:
                seen_2.add(index)
                paper_2_results.append(result)

    # --------------------------------------------------------
    # Check whether both papers contain retrievable content.
    # --------------------------------------------------------

    if not paper_1_results:
        return None

    if not paper_2_results:
        return None

    # --------------------------------------------------------
    # Prepare context for Paper 1.
    # --------------------------------------------------------

    context_1 = "\n\n".join(
        result["text"]
        for result in paper_1_results
    )

    # --------------------------------------------------------
    # Prepare context for Paper 2.
    # --------------------------------------------------------

    context_2 = "\n\n".join(
        result["text"]
        for result in paper_2_results
    )

    # --------------------------------------------------------
    # Combine both papers into one context.
    # --------------------------------------------------------

    combined_context = f"""
========================
PAPER 1
========================

{context_1}


========================
PAPER 2
========================

{context_2}
"""

    # --------------------------------------------------------
    # Comparison prompt
    # --------------------------------------------------------

    prompt = f"""
You are an academic research paper comparison assistant.

Compare TWO research papers using ONLY the information
provided in the research paper context.

IMPORTANT OUTPUT RULES:

1. START THE ANSWER DIRECTLY with:

# Research Paper Comparison

2. NEVER write an introduction explaining the task.

3. NEVER use phrases such as:

   "To compare the two papers..."
   "Let's compare..."
   "Let's break down..."
   "Let's analyze..."
   "I will compare..."
   "I will analyze..."
   "Here is a comparison..."
   "Here is a detailed comparison..."
   "To provide a clear comparison..."
   "The following comparison..."
   "In this comparison..."

4. Do NOT talk about yourself.

5. Do NOT explain what you are going to do.

6. Do NOT add conversational language.

7. Do NOT add a closing statement about being an AI.

8. Do NOT invent, assume or hallucinate information.

9. Use ONLY information available in the supplied context.

10. Clearly distinguish information belonging to Paper 1
    and Paper 2.

11. Identify both similarities and differences.

12. Keep the language academic but easy to understand.

13. If information is missing, write:

    "Not available in the retrieved paper content."

14. Do NOT add any section that is not requested below.

15. Generate ONLY the structured comparison.

Use EXACTLY this structure:

# Research Paper Comparison

## 1. Research Objective

**Paper 1:**

Describe the objective of Paper 1.


**Paper 2:**

Describe the objective of Paper 2.


**Comparison:**

Explain the main similarity or difference between
their research objectives.


## 2. Research Problem

**Paper 1:**

Describe the research problem addressed by Paper 1.


**Paper 2:**

Describe the research problem addressed by Paper 2.


**Comparison:**

Compare the research problems of the two papers.


## 3. Methodology

**Paper 1:**

Describe the methodology, research approach,
methods, theoretical framework or analytical
approach used in Paper 1.


**Paper 2:**

Describe the methodology, research approach,
methods, theoretical framework or analytical
approach used in Paper 2.


**Comparison:**

Explain how their methodologies are similar
or different.


## 4. Data Source / Material

**Paper 1:**

Describe the dataset, sources, participants,
texts, documents or other research material
used in Paper 1.


**Paper 2:**

Describe the dataset, sources, participants,
texts, documents or other research material
used in Paper 2.


**Comparison:**

Compare their data sources or research material.


## 5. Major Findings

**Paper 1:**

Summarize the major findings of Paper 1.


**Paper 2:**

Summarize the major findings of Paper 2.


**Comparison:**

Explain important similarities and differences
in their findings.


## 6. Conclusion

**Paper 1:**

Summarize the conclusion of Paper 1.


**Paper 2:**

Summarize the conclusion of Paper 2.


**Comparison:**

Compare the conclusions and implications
of the two papers.


## 7. Limitations

**Paper 1:**

Describe the limitations stated in Paper 1.


**Paper 2:**

Describe the limitations stated in Paper 2.


**Comparison:**

Compare the limitations of the two papers.


## 8. Overall Similarities

List the major similarities between the two papers.

Use concise bullet points.


## 9. Overall Differences

List the major differences between the two papers.

Use concise bullet points.


Research Paper Context:
-----------------------

{combined_context}

-----------------------

Generate ONLY the structured comparison.

START NOW WITH:

# Research Paper Comparison
"""

    # --------------------------------------------------------
    # Generate final comparison using the local LLM.
    # --------------------------------------------------------

    return generate_answer(
        prompt,
        combined_context
    )

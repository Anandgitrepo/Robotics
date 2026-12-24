import requests


OLLAMA_URL = "http://localhost:11434/api/generate"
MODEL_NAME = "qwen2.5:3b"


def generate_answer(question, context):

    prompt = f"""
You are an AI research paper assistant.

Answer the question using ONLY the research paper context below.

Rules:
1. Use only information from the provided context.
2. Do not invent facts.
3. Follow the requested output structure.
4. Do not add an introduction about the task.
5. Do not talk about yourself.
6. Start directly with the requested heading.
7. If the answer cannot be found in the context, say:
   "I could not find this information in the uploaded paper."
Research Paper Context:
-----------------------
{context}
-----------------------

Question:
{question}

Answer:
"""

    response = requests.post(
        OLLAMA_URL,
        json={
            "model": MODEL_NAME,
            "prompt": prompt,
            "stream": False,
            "options": {
                "temperature": 0.2,
                "num_predict": 1600
            }
        },
        timeout=300
    )

    response.raise_for_status()

    data = response.json()

    return data["response"].strip()
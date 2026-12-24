import os
import requests

from pathlib import Path
from fastapi import FastAPI, UploadFile, File, HTTPException, Query
from fastapi.responses import FileResponse
from fastapi.middleware.cors import CORSMiddleware
from pathlib import Path
from backend.database import get_connection
from backend.services.retrieval_service import get_paper_chunks

from backend.services.pdf_service import extract_text_from_pdf
from backend.services.chunk_service import create_chunks
from backend.services.paper_service import (
    create_paper,
    get_all_papers,
    get_paper_by_id,
    delete_paper_by_id,
    get_paper_file_path,
    paper_to_dict,
    get_paper_statistics,
    search_papers,
    get_total_papers,
    update_paper_title
)
from backend.schemas.paper_schema import (
    PaperResponse,
    PaperListResponse,
    PaperStatisticsResponse,
    PaperUpdate,
    PaperUpdateResponse
)
from backend.schemas.chat_schema import (
    ChatRequest,
    ChatResponse
)
from backend.services.faiss_service import (
    add_paper_chunks,
    search_paper_chunks,
    delete_paper_index
)
from backend.services.llm_service import generate_answer

app = FastAPI()

from backend.services.agent_service import (
    qa_agent,
    summary_agent,
    comparison_agent
)


# Allow React frontend to communicate with FastAPI
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:5174",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Upload folder
UPLOAD_DIR = Path("backend/uploads")
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)


@app.get("/")
def home():
    return {
        "message": "AI Research Paper Assistant Backend is running!"
    }


@app.get("/health")
def health_check():

    try:
        conn = get_connection()
        cur = conn.cursor()

        cur.execute("SELECT 1;")
        result = cur.fetchone()

        cur.close()
        conn.close()

        if result[0] == 1:
            return {
                "status": "healthy",
                "database": "connected"
            }

    except Exception as e:
        return {
            "status": "unhealthy",
            "database": "disconnected",
            "error": str(e)
        }


@app.post("/upload")
async def upload_paper(file: UploadFile = File(...)):

    file_path = UPLOAD_DIR / file.filename

    with open(file_path, "wb") as buffer:
        buffer.write(await file.read())

    pages = extract_text_from_pdf(file_path)
    chunks = create_chunks(pages)

    # Save paper information to PostgreSQL
    paper_id = create_paper(
        title=file.filename,
        filename=file.filename,
        file_path=str(file_path),
        pages=len(pages),
        chunks=len(chunks)
    )
    add_paper_chunks(
    paper_id,
    chunks
    )

    return {
        "paper_id": paper_id,
        "filename": file.filename,
        "content_type": file.content_type,
        "pages": len(pages),
        "chunks": len(chunks),
        "message": "Paper uploaded, text extracted, chunks created, and saved to database successfully!"
    }

@app.get("/papers", response_model=PaperListResponse)
def get_papers(
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=100)
):

    papers = get_all_papers(
        page=page,
        limit=limit
    )

    total_papers = get_total_papers()

    return {
        "page": page,
        "limit": limit,
        "total_papers": total_papers,
        "papers": [
            paper_to_dict(paper)
            for paper in papers
        ]
    }

@app.get(
    "/papers/statistics",
    response_model=PaperStatisticsResponse
)
def get_statistics():

    statistics = get_paper_statistics()

    return {
        "total_papers": statistics[0],
        "total_pages": statistics[1],
        "total_chunks": statistics[2]
    }

@app.get("/papers/search")
def search_paper_list(
    search: str,
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=100)
):

    papers, total_papers = search_papers(
        search_term=search,
        page=page,
        limit=limit
    )

    return {
        "search": search,
        "page": page,
        "limit": limit,
        "total_papers": total_papers,
        "papers": [
            paper_to_dict(paper)
            for paper in papers
        ]
    }

@app.get("/papers/{paper_id}/search")
def search_paper(
    paper_id: int,
    question: str = Query(...)
):

    paper = get_paper_by_id(paper_id)

    if paper is None:
        raise HTTPException(
            status_code=404,
            detail="Paper not found"
        )

    question = question.strip()

    if not question:
        raise HTTPException(
            status_code=400,
            detail="Question cannot be empty"
        )

    results = search_paper_chunks(
        paper_id,
        question,
        limit=5
    )

    return {
        "paper_id": paper_id,
        "question": question,
        "results": results
    }

@app.put(
    "/papers/{paper_id}",
    response_model=PaperUpdateResponse
)
def update_paper(
    paper_id: int,
    paper: PaperUpdate
):

    title = paper.title.strip()

    if not title:
        raise HTTPException(
            status_code=400,
            detail="Title cannot be empty"
        )

    updated_paper = update_paper_title(
        paper_id,
        title
    )

    if updated_paper is None:
        raise HTTPException(
            status_code=404,
            detail="Paper not found"
        )

    return {
        "message": "Paper updated successfully",
        "paper": paper_to_dict(updated_paper)
    }



@app.get(
    "/papers/{paper_id}",
    response_model=PaperResponse
)
def get_paper(paper_id: int):

    paper = get_paper_by_id(paper_id)

    if paper is None:
        raise HTTPException(
            status_code=404,
            detail="Paper not found"
        )

    return paper_to_dict(paper)



@app.delete("/papers/{paper_id}")
def delete_paper(paper_id: int):

    file_path = delete_paper_by_id(paper_id)

    if file_path is None:
        raise HTTPException(
            status_code=404,
            detail="Paper not found"
        )

    file_path = Path(file_path)

    if file_path.exists():
        file_path.unlink()

    return {
        "message": "Paper and PDF deleted successfully",
        "paper_id": paper_id
    }

@app.get("/papers/{paper_id}/file")
def get_paper_file(paper_id: int):

    file_path = get_paper_file_path(paper_id)

    if file_path is None:
        raise HTTPException(
            status_code=404,
            detail="Paper not found"
        )

    file_path = Path(file_path)

    if not file_path.exists():
        raise HTTPException(
            status_code=404,
            detail="PDF file not found"
        )

    return FileResponse(
        path=file_path,
        media_type="application/pdf",
        filename=file_path.name
    )

@app.post(
    "/chat",
    response_model=ChatResponse
)
def chat_with_paper(request: ChatRequest):

    question = request.question.strip()

    if not question:
        raise HTTPException(
            status_code=400,
            detail="Question cannot be empty"
        )

    paper = get_paper_by_id(
        request.paper_id
    )

    if paper is None:
        raise HTTPException(
            status_code=404,
            detail="Paper not found"
        )

    # Retrieve relevant chunks from FAISS
    results = search_paper_chunks(
        request.paper_id,
        question,
        limit=5
    )

    if not results:
        raise HTTPException(
            status_code=404,
            detail="No relevant content found in this paper."
        )

    # Build RAG context
    context = "\n\n".join(
        result["text"]
        for result in results
    )

    try:

        # Generate answer using local LLM
        answer = generate_answer(
            question,
            context
        )

    except Exception as e:

        raise HTTPException(
            status_code=500,
            detail=f"LLM generation failed: {str(e)}"
        )

    return {
        "paper_id": request.paper_id,
        "question": question,
        "answer": answer
    }

@app.get("/papers/{paper_id}/search")
def search_paper(
    paper_id: int,
    question: str = Query(...)
):

    results = search_paper_chunks(
        paper_id,
        question,
        limit=4
    )

    return {
        "paper_id": paper_id,
        "question": question,
        "results": results
    }

@app.post("/agents/summary/{paper_id}")
def summarize_paper(paper_id: int):

    paper = get_paper_by_id(paper_id)

    if paper is None:
        raise HTTPException(
            status_code=404,
            detail="Paper not found"
        )

    try:

        summary = summary_agent(paper_id)

        if not summary:
            raise HTTPException(
                status_code=404,
                detail="No relevant content found in this paper."
            )

        return {
            "paper_id": paper_id,
            "summary": summary
        }

    except HTTPException:
        raise

    except requests.exceptions.RequestException as e:

        raise HTTPException(
            status_code=500,
            detail=f"Unable to connect to Ollama: {str(e)}"
        )

    except Exception as e:

        raise HTTPException(
            status_code=500,
            detail=f"Summary generation failed: {str(e)}"
        )


@app.post("/agents/compare")
def compare_papers(
    paper_id_1: int,
    paper_id_2: int
):

    if paper_id_1 == paper_id_2:

        raise HTTPException(
            status_code=400,
            detail="Please select two different papers."
        )

    paper_1 = get_paper_by_id(paper_id_1)
    paper_2 = get_paper_by_id(paper_id_2)

    if paper_1 is None:

        raise HTTPException(
            status_code=404,
            detail="First paper not found"
        )

    if paper_2 is None:

        raise HTTPException(
            status_code=404,
            detail="Second paper not found"
        )

    try:

        comparison = comparison_agent(
            paper_id_1,
            paper_id_2
        )

        if not comparison:

            raise HTTPException(
                status_code=404,
                detail="Unable to retrieve content from one or both papers."
            )

        return {
            "paper_id_1": paper_id_1,
            "paper_id_2": paper_id_2,
            "comparison": comparison
        }

    except requests.exceptions.RequestException as e:

        raise HTTPException(
            status_code=500,
            detail=f"Unable to connect to Ollama: {str(e)}"
        )

    except Exception as e:

        raise HTTPException(
            status_code=500,
            detail=f"Comparison generation failed: {str(e)}"
        )
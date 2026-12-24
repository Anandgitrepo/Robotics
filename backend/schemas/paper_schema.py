from datetime import datetime
from pydantic import BaseModel


class PaperResponse(BaseModel):
    id: int
    title: str
    filename: str
    file_path: str | None
    pages: int | None
    chunks: int | None
    uploaded_at: datetime


class PaperListResponse(BaseModel):
    page: int
    limit: int
    total_papers: int
    papers: list[PaperResponse]


class PaperStatisticsResponse(BaseModel):
    total_papers: int
    total_pages: int
    total_chunks: int


class PaperUpdate(BaseModel):
    title: str

class PaperUpdateResponse(BaseModel):
    message: str
    paper: PaperResponse
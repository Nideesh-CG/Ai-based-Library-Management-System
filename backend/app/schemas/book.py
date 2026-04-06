from pydantic import BaseModel, ConfigDict
from typing import Optional, List
from datetime import datetime
from uuid import UUID

class BookBase(BaseModel):
    title: str
    author: str
    isbn: Optional[str] = None
    published_year: Optional[int] = None
    copies_total: int = 1
    copies_available: int = 1
    cover_image_url: Optional[str] = None
    description: Optional[str] = None
    topics: Optional[List[str]] = []

class BookCreate(BookBase):
    pass

class BookUpdate(BaseModel):
    title: Optional[str] = None
    author: Optional[str] = None
    copies_total: Optional[int] = None
    copies_available: Optional[int] = None
    cover_image_url: Optional[str] = None
    description: Optional[str] = None
    topics: Optional[List[str]] = None

class BookResponse(BookBase):
    id: UUID
    created_at: datetime
    
    model_config = ConfigDict(from_attributes=True)

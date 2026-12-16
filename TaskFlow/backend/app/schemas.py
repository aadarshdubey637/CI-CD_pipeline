from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from app.models import Priority, Status

class TaskBase(BaseModel):
    title: str
    description: Optional[str] = None
    status: Status = Status.pending
    priority: Priority = Priority.medium
    due_date: Optional[datetime] = None

class TaskCreate(TaskBase):
    pass

class TaskUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    status: Optional[Status] = None
    priority: Optional[Priority] = None
    due_date: Optional[datetime] = None

class TaskResponse(TaskBase):
    id: int
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True

class DashboardStats(BaseModel):
    total: int
    pending: int
    in_progress: int
    completed: int

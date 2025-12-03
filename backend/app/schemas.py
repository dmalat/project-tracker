from pydantic import BaseModel, EmailStr, Field
from datetime import datetime
from typing import Optional, List
from app.models import ProjectStatus, TaskStatus, TaskPriority

# User Schemas
class UserBase(BaseModel):
    email: EmailStr
    full_name: str

class UserCreate(UserBase):
    password: str = Field(..., min_length=6)

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(UserBase):
    id: int
    is_admin: bool
    created_at: datetime
    
    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None

# Task Schemas
class TaskBase(BaseModel):
    title: str
    description: Optional[str] = None
    assigned_to: Optional[int] = None
    status: TaskStatus = TaskStatus.TODO
    priority: TaskPriority = TaskPriority.MEDIUM
    due_date: Optional[datetime] = None
    completion_percentage: float = Field(0.0, ge=0.0, le=100.0)

class TaskCreate(TaskBase):
    parent_task_id: Optional[int] = None

class TaskUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    assigned_to: Optional[int] = None
    status: Optional[TaskStatus] = None
    priority: Optional[TaskPriority] = None
    due_date: Optional[datetime] = None
    completion_percentage: Optional[float] = Field(None, ge=0.0, le=100.0)

class TaskResponse(TaskBase):
    id: int
    project_id: int
    parent_task_id: Optional[int]
    created_at: datetime
    updated_at: datetime
    subtasks: List['TaskResponse'] = []
    
    class Config:
        from_attributes = True

# Project Schemas
class ProjectBase(BaseModel):
    name: str
    description: Optional[str] = None
    start_date: datetime
    end_date: datetime
    status: ProjectStatus = ProjectStatus.PLANNING

class ProjectCreate(ProjectBase):
    pass

class ProjectUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    status: Optional[ProjectStatus] = None

class ProjectResponse(ProjectBase):
    id: int
    owner_id: int
    created_at: datetime
    updated_at: datetime
    tasks: List[TaskResponse] = []
    
    class Config:
        from_attributes = True

# KPI Schemas
class KPIResponse(BaseModel):
    completion_percentage: float
    total_tasks: int
    completed_tasks: int
    in_progress_tasks: int
    overdue_tasks: int
    days_remaining: int
    days_delayed: int
    is_overdue: bool

# Alert Schemas
class AlertItem(BaseModel):
    type: str  # 'project' or 'task'
    id: int
    name: str
    due_date: datetime
    days_until_due: int
    severity: str  # 'warning', 'danger', 'critical'

class AlertsResponse(BaseModel):
    projects: List[AlertItem]
    tasks: List[AlertItem]
    total_count: int

# Update forward references
TaskResponse.model_rebuild()

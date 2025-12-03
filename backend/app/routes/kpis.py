from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import datetime

from app.database import get_db
from app.models import User, Project, Task, TaskStatus
from app.schemas import KPIResponse
from app.auth import get_current_user

router = APIRouter(prefix="/api/projects", tags=["kpis"])

def calculate_task_completion(tasks: list) -> float:
    """Calculate weighted completion percentage for a list of tasks including subtasks"""
    if not tasks:
        return 0.0
    
    total_weight = len(tasks)
    completion_sum = sum(task.completion_percentage for task in tasks)
    
    # Consider subtasks
    for task in tasks:
        if task.subtasks:
            subtask_completion = calculate_task_completion(task.subtasks)
            completion_sum += subtask_completion
            total_weight += len(task.subtasks)
    
    if total_weight == 0:
        return 0.0
    
    return completion_sum / total_weight

def count_tasks_recursive(tasks: list) -> tuple:
    """Count total, completed, in_progress, and overdue tasks recursively"""
    total = len(tasks)
    completed = 0
    in_progress = 0
    overdue = 0
    
    for task in tasks:
        if task.status == TaskStatus.COMPLETED:
            completed += 1
        elif task.status == TaskStatus.IN_PROGRESS:
            in_progress += 1
        
        # Check if overdue
        if task.due_date and task.due_date < datetime.utcnow() and task.status != TaskStatus.COMPLETED:
            overdue += 1
        
        # Count subtasks
        if task.subtasks:
            sub_total, sub_completed, sub_in_progress, sub_overdue = count_tasks_recursive(task.subtasks)
            total += sub_total
            completed += sub_completed
            in_progress += sub_in_progress
            overdue += sub_overdue
    
    return total, completed, in_progress, overdue

@router.get("/{project_id}/kpis", response_model=KPIResponse)
def get_project_kpis(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Calculate and return KPIs for a project"""
    project = db.query(Project).filter(Project.id == project_id).first()
    
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )
    
    # Check permissions
    if project.owner_id != current_user.id and not current_user.is_admin:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not enough permissions"
        )
    
    # Get all root tasks (subtasks will be accessed through relationships)
    root_tasks = db.query(Task).filter(
        Task.project_id == project_id,
        Task.parent_task_id == None
    ).all()
    
    # Calculate metrics
    completion_percentage = calculate_task_completion(root_tasks)
    total_tasks, completed_tasks, in_progress_tasks, overdue_tasks = count_tasks_recursive(root_tasks)
    
    # Calculate days remaining/delayed
    now = datetime.utcnow()
    days_remaining = (project.end_date - now).days
    days_delayed = max(0, (now - project.end_date).days)
    is_overdue = now > project.end_date
    
    return KPIResponse(
        completion_percentage=round(completion_percentage, 2),
        total_tasks=total_tasks,
        completed_tasks=completed_tasks,
        in_progress_tasks=in_progress_tasks,
        overdue_tasks=overdue_tasks,
        days_remaining=days_remaining,
        days_delayed=days_delayed,
        is_overdue=is_overdue
    )

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from datetime import datetime, timedelta

from app.database import get_db
from app.models import User, Project, Task, TaskStatus
from app.schemas import AlertsResponse, AlertItem
from app.auth import get_current_user

router = APIRouter(prefix="/api/alerts", tags=["alerts"])

def get_alert_severity(days_until_due: int) -> str:
    """Determine alert severity based on days until due"""
    if days_until_due < 0:
        return "critical"  # Overdue
    elif days_until_due <= 1:
        return "danger"    # Due today or tomorrow
    elif days_until_due <= 3:
        return "warning"   # Due in 2-3 days
    else:
        return "info"      # Due in 4-7 days

def collect_task_alerts(tasks: list, alerts: list, now: datetime):
    """Recursively collect alerts from tasks and subtasks"""
    for task in tasks:
        if task.due_date and task.status != TaskStatus.COMPLETED:
            days_until_due = (task.due_date - now).days
            
            # Include tasks due within 7 days or overdue
            if days_until_due <= 7:
                alerts.append(AlertItem(
                    type="task",
                    id=task.id,
                    name=task.title,
                    due_date=task.due_date,
                    days_until_due=days_until_due,
                    severity=get_alert_severity(days_until_due)
                ))
        
        # Check subtasks
        if task.subtasks:
            collect_task_alerts(task.subtasks, alerts, now)

@router.get("", response_model=AlertsResponse)
def get_alerts(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get all alerts for projects and tasks approaching deadlines"""
    now = datetime.utcnow()
    project_alerts = []
    task_alerts = []
    
    # Get user's projects (or all if admin)
    if current_user.is_admin:
        projects = db.query(Project).all()
    else:
        projects = db.query(Project).filter(Project.owner_id == current_user.id).all()
    
    # Check each project
    for project in projects:
        days_until_due = (project.end_date - now).days
        
        # Include projects due within 14 days or overdue
        if days_until_due <= 14:
            project_alerts.append(AlertItem(
                type="project",
                id=project.id,
                name=project.name,
                due_date=project.end_date,
                days_until_due=days_until_due,
                severity=get_alert_severity(days_until_due)
            ))
        
        # Get all tasks for this project (root tasks, subtasks handled recursively)
        root_tasks = db.query(Task).filter(
            Task.project_id == project.id,
            Task.parent_task_id == None
        ).all()
        
        collect_task_alerts(root_tasks, task_alerts, now)
    
    # Sort alerts by severity and days_until_due
    severity_order = {"critical": 0, "danger": 1, "warning": 2, "info": 3}
    
    project_alerts.sort(key=lambda x: (severity_order[x.severity], x.days_until_due))
    task_alerts.sort(key=lambda x: (severity_order[x.severity], x.days_until_due))
    
    return AlertsResponse(
        projects=project_alerts,
        tasks=task_alerts,
        total_count=len(project_alerts) + len(task_alerts)
    )

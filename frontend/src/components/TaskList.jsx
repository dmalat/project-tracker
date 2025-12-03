import { useState } from 'react';
import { tasksAPI } from '../api/client';
import { FiCheckCircle, FiCircle, FiEdit, FiTrash2, FiPlus, FiChevronDown, FiChevronRight } from 'react-icons/fi';
import TaskFormModal from './TaskFormModal';
import { format } from 'date-fns';
import './TaskList.css';

const TaskItem = ({ task, projectId, onUpdate, level = 0 }) => {
    const [expanded, setExpanded] = useState(true);
    const [showEditModal, setShowEditModal] = useState(false);
    const [showSubtaskModal, setShowSubtaskModal] = useState(false);

    const handleStatusToggle = async () => {
        const newStatus = task.status === 'completed' ? 'todo' : 'completed';
        const newCompletion = task.status === 'completed' ? 0 : 100;

        try {
            await tasksAPI.update(task.id, {
                status: newStatus,
                completion_percentage: newCompletion
            });
            onUpdate();
        } catch (error) {
            console.error('Error updating task:', error);
        }
    };

    const handleDelete = async () => {
        if (!confirm('¿Eliminar esta tarea?')) return;

        try {
            await tasksAPI.delete(task.id);
            onUpdate();
        } catch (error) {
            console.error('Error deleting task:', error);
        }
    };

    const handleUpdate = () => {
        setShowEditModal(false);
        setShowSubtaskModal(false);
        onUpdate();
    };

    const priorityColors = {
        low: 'var(--info)',
        medium: 'var(--warning)',
        high: 'var(--danger)',
        urgent: 'var(--danger)'
    };

    const hasSubtasks = task.subtasks && task.subtasks.length > 0;

    return (
        <div className="task-item-wrapper" style={{ marginLeft: `${level * 2}rem` }}>
            <div className={`task-item glass-card ${task.status === 'completed' ? 'completed' : ''}`}>
                <div className="task-main">
                    {hasSubtasks && (
                        <button
                            onClick={() => setExpanded(!expanded)}
                            className="task-expand"
                        >
                            {expanded ? <FiChevronDown size={18} /> : <FiChevronRight size={18} />}
                        </button>
                    )}

                    <button onClick={handleStatusToggle} className="task-checkbox">
                        {task.status === 'completed' ? (
                            <FiCheckCircle size={20} style={{ color: 'var(--success)' }} />
                        ) : (
                            <FiCircle size={20} style={{ color: 'var(--text-muted)' }} />
                        )}
                    </button>

                    <div className="task-content">
                        <div className="task-title-row">
                            <h4 className="task-title">{task.title}</h4>
                            <span
                                className="task-priority"
                                style={{
                                    background: `${priorityColors[task.priority]}20`,
                                    color: priorityColors[task.priority]
                                }}
                            >
                                {task.priority}
                            </span>
                        </div>

                        {task.description && (
                            <p className="task-description text-muted text-sm">{task.description}</p>
                        )}

                        <div className="task-meta">
                            {task.due_date && (
                                <span className={`task-due ${isOverdue(task.due_date) ? 'overdue' : ''}`}>
                                    📅 {format(new Date(task.due_date), 'dd/MM/yyyy')}
                                </span>
                            )}
                            <span className="task-completion">
                                {task.completion_percentage.toFixed(0)}% completado
                            </span>
                        </div>
                    </div>

                    <div className="task-actions">
                        <button onClick={() => setShowSubtaskModal(true)} className="task-action-btn" title="Agregar subtarea">
                            <FiPlus size={16} />
                        </button>
                        <button onClick={() => setShowEditModal(true)} className="task-action-btn" title="Editar">
                            <FiEdit size={16} />
                        </button>
                        <button onClick={handleDelete} className="task-action-btn danger" title="Eliminar">
                            <FiTrash2 size={16} />
                        </button>
                    </div>
                </div>

                <div className="task-progress-bar">
                    <div
                        className="task-progress-fill"
                        style={{ width: `${task.completion_percentage}%` }}
                    />
                </div>
            </div>

            {hasSubtasks && expanded && (
                <div className="subtasks">
                    {task.subtasks.map(subtask => (
                        <TaskItem
                            key={subtask.id}
                            task={subtask}
                            projectId={projectId}
                            onUpdate={onUpdate}
                            level={level + 1}
                        />
                    ))}
                </div>
            )}

            {showEditModal && (
                <TaskFormModal
                    projectId={projectId}
                    task={task}
                    onClose={() => setShowEditModal(false)}
                    onSuccess={handleUpdate}
                />
            )}

            {showSubtaskModal && (
                <TaskFormModal
                    projectId={projectId}
                    parentTaskId={task.id}
                    onClose={() => setShowSubtaskModal(false)}
                    onSuccess={handleUpdate}
                />
            )}
        </div>
    );
};

const TaskList = ({ tasks, projectId, onUpdate }) => {
    if (!tasks || tasks.length === 0) {
        return (
            <div className="empty-state glass-card">
                <h4>No hay tareas aún</h4>
                <p className="text-muted">Crea tu primera tarea para este proyecto</p>
            </div>
        );
    }

    return (
        <div className="task-list">
            {tasks.map(task => (
                <TaskItem
                    key={task.id}
                    task={task}
                    projectId={projectId}
                    onUpdate={onUpdate}
                />
            ))}
        </div>
    );
};

const isOverdue = (dueDate) => {
    return new Date(dueDate) < new Date();
};

export default TaskList;

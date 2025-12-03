import { useState } from 'react';
import { tasksAPI } from '../api/client';
import { FiX } from 'react-icons/fi';

const TaskFormModal = ({ projectId, task, parentTaskId, onClose, onSuccess }) => {
    const [formData, setFormData] = useState({
        title: task?.title || '',
        description: task?.description || '',
        assigned_to: task?.assigned_to || '',
        status: task?.status || 'todo',
        priority: task?.priority || 'medium',
        due_date: task?.due_date ? task.due_date.split('T')[0] : '',
        completion_percentage: task?.completion_percentage || 0
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleChange = (e) => {
        const value = e.target.type === 'number' ? parseFloat(e.target.value) : e.target.value;
        setFormData({
            ...formData,
            [e.target.name]: value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const data = {
                ...formData,
                due_date: formData.due_date ? new Date(formData.due_date).toISOString() : null,
                assigned_to: formData.assigned_to || null
            };

            if (task) {
                await tasksAPI.update(task.id, data);
            } else if (parentTaskId) {
                await tasksAPI.createSubtask(parentTaskId, data);
            } else {
                await tasksAPI.create(projectId, data);
            }

            onSuccess();
        } catch (err) {
            setError(err.response?.data?.detail || 'Error al guardar la tarea');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content glass-card" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>
                        {task ? 'Editar Tarea' : parentTaskId ? 'Nueva Subtarea' : 'Nueva Tarea'}
                    </h2>
                    <button onClick={onClose} className="modal-close">
                        <FiX size={24} />
                    </button>
                </div>

                {error && <div className="error-message">{error}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label htmlFor="title">Título</label>
                        <input
                            id="title"
                            name="title"
                            type="text"
                            value={formData.title}
                            onChange={handleChange}
                            placeholder="Nombre de la tarea"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="description">Descripción</label>
                        <textarea
                            id="description"
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            placeholder="Describe la tarea..."
                            rows="3"
                        />
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label htmlFor="status">Estado</label>
                            <select
                                id="status"
                                name="status"
                                value={formData.status}
                                onChange={handleChange}
                            >
                                <option value="todo">Por Hacer</option>
                                <option value="in_progress">En Progreso</option>
                                <option value="completed">Completada</option>
                                <option value="blocked">Bloqueada</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label htmlFor="priority">Prioridad</label>
                            <select
                                id="priority"
                                name="priority"
                                value={formData.priority}
                                onChange={handleChange}
                            >
                                <option value="low">Baja</option>
                                <option value="medium">Media</option>
                                <option value="high">Alta</option>
                                <option value="urgent">Urgente</option>
                            </select>
                        </div>
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label htmlFor="due_date">Fecha de Vencimiento</label>
                            <input
                                id="due_date"
                                name="due_date"
                                type="date"
                                value={formData.due_date}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="completion_percentage">% Completitud</label>
                            <input
                                id="completion_percentage"
                                name="completion_percentage"
                                type="number"
                                min="0"
                                max="100"
                                value={formData.completion_percentage}
                                onChange={handleChange}
                            />
                        </div>
                    </div>

                    <div className="modal-actions">
                        <button type="button" onClick={onClose} className="btn btn-secondary">
                            Cancelar
                        </button>
                        <button type="submit" className="btn btn-primary" disabled={loading}>
                            {loading ? 'Guardando...' : (task ? 'Actualizar' : 'Crear')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default TaskFormModal;

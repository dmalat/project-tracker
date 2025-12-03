import { useState } from 'react';
import { projectsAPI } from '../api/client';
import { FiX } from 'react-icons/fi';
import './Modal.css';

const ProjectFormModal = ({ project, onClose, onSuccess }) => {
    const [formData, setFormData] = useState({
        name: project?.name || '',
        description: project?.description || '',
        start_date: project?.start_date ? project.start_date.split('T')[0] : '',
        end_date: project?.end_date ? project.end_date.split('T')[0] : '',
        status: project?.status || 'planning'
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            // Convert dates to ISO format
            const data = {
                ...formData,
                start_date: new Date(formData.start_date).toISOString(),
                end_date: new Date(formData.end_date).toISOString()
            };

            if (project) {
                await projectsAPI.update(project.id, data);
            } else {
                await projectsAPI.create(data);
            }

            onSuccess();
        } catch (err) {
            setError(err.response?.data?.detail || 'Error al guardar el proyecto');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content glass-card" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>{project ? 'Editar Proyecto' : 'Nuevo Proyecto'}</h2>
                    <button onClick={onClose} className="modal-close">
                        <FiX size={24} />
                    </button>
                </div>

                {error && <div className="error-message">{error}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label htmlFor="name">Nombre del Proyecto</label>
                        <input
                            id="name"
                            name="name"
                            type="text"
                            value={formData.name}
                            onChange={handleChange}
                            placeholder="Ej: Desarrollo de aplicación móvil"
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
                            placeholder="Describe el proyecto..."
                            rows="4"
                        />
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label htmlFor="start_date">Fecha de Inicio</label>
                            <input
                                id="start_date"
                                name="start_date"
                                type="date"
                                value={formData.start_date}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="end_date">Fecha de Fin</label>
                            <input
                                id="end_date"
                                name="end_date"
                                type="date"
                                value={formData.end_date}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label htmlFor="status">Estado</label>
                        <select
                            id="status"
                            name="status"
                            value={formData.status}
                            onChange={handleChange}
                        >
                            <option value="planning">Planificación</option>
                            <option value="in_progress">En Progreso</option>
                            <option value="on_hold">En Pausa</option>
                            <option value="completed">Completado</option>
                            <option value="cancelled">Cancelado</option>
                        </select>
                    </div>

                    <div className="modal-actions">
                        <button type="button" onClick={onClose} className="btn btn-secondary">
                            Cancelar
                        </button>
                        <button type="submit" className="btn btn-primary" disabled={loading}>
                            {loading ? 'Guardando...' : (project ? 'Actualizar' : 'Crear')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ProjectFormModal;

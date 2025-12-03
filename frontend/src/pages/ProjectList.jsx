import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { projectsAPI } from '../api/client';
import ProjectFormModal from '../components/ProjectFormModal';
import { FiPlus, FiCalendar, FiUser } from 'react-icons/fi';
import { format } from 'date-fns';
import './ProjectList.css';

const ProjectList = () => {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');

    useEffect(() => {
        fetchProjects();
    }, []);

    const fetchProjects = async () => {
        try {
            const response = await projectsAPI.getAll();
            setProjects(response.data);
        } catch (error) {
            console.error('Error fetching projects:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleProjectCreated = () => {
        setShowModal(false);
        fetchProjects();
    };

    const filteredProjects = projects.filter(project => {
        const matchesSearch = project.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            project.description?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = statusFilter === 'all' || project.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    if (loading) {
        return (
            <div className="flex-center" style={{ minHeight: '80vh' }}>
                <div className="spinner"></div>
            </div>
        );
    }

    return (
        <div className="projects-page">
            <div className="container-fluid">
                <div className="page-header">
                    <div>
                        <h1>Proyectos</h1>
                        <p className="text-muted">Gestiona todos tus proyectos</p>
                    </div>
                    <button onClick={() => setShowModal(true)} className="btn btn-primary">
                        <FiPlus size={18} />
                        Nuevo Proyecto
                    </button>
                </div>

                <div className="filters-section glass-card">
                    <input
                        type="text"
                        placeholder="Buscar proyectos..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="search-input"
                    />

                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="status-filter"
                    >
                        <option value="all">Todos los estados</option>
                        <option value="planning">Planificación</option>
                        <option value="in_progress">En Progreso</option>
                        <option value="on_hold">En Pausa</option>
                        <option value="completed">Completado</option>
                        <option value="cancelled">Cancelado</option>
                    </select>
                </div>

                {filteredProjects.length === 0 ? (
                    <div className="empty-state glass-card">
                        <h3>No se encontraron proyectos</h3>
                        <p className="text-muted">
                            {searchTerm || statusFilter !== 'all'
                                ? 'Intenta ajustar tus filtros'
                                : 'Comienza creando tu primer proyecto'}
                        </p>
                    </div>
                ) : (
                    <div className="projects-grid grid grid-3">
                        {filteredProjects.map((project, index) => (
                            <Link
                                key={project.id}
                                to={`/projects/${project.id}`}
                                className="project-card glass-card fade-in"
                                style={{ animationDelay: `${index * 0.05}s` }}
                            >
                                <div className="project-card-header">
                                    <h3>{project.name}</h3>
                                    <span className={`badge badge-${getStatusColor(project.status)}`}>
                                        {getStatusLabel(project.status)}
                                    </span>
                                </div>

                                <p className="project-description text-muted">
                                    {project.description || 'Sin descripción'}
                                </p>

                                <div className="project-meta">
                                    <div className="meta-item">
                                        <FiCalendar size={14} />
                                        <span>{format(new Date(project.start_date), 'dd/MM/yyyy')}</span>
                                    </div>
                                    <div className="meta-item">
                                        <FiCalendar size={14} />
                                        <span>{format(new Date(project.end_date), 'dd/MM/yyyy')}</span>
                                    </div>
                                </div>

                                <div className="project-footer">
                                    <span className="text-sm text-muted">
                                        {getDaysRemaining(project.end_date)}
                                    </span>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>

            {showModal && (
                <ProjectFormModal
                    onClose={() => setShowModal(false)}
                    onSuccess={handleProjectCreated}
                />
            )}
        </div>
    );
};

const getStatusColor = (status) => {
    const colors = {
        planning: 'info',
        in_progress: 'warning',
        completed: 'success',
        on_hold: 'danger',
        cancelled: 'danger'
    };
    return colors[status] || 'info';
};

const getStatusLabel = (status) => {
    const labels = {
        planning: 'Planificación',
        in_progress: 'En Progreso',
        completed: 'Completado',
        on_hold: 'En Pausa',
        cancelled: 'Cancelado'
    };
    return labels[status] || status;
};

const getDaysRemaining = (endDate) => {
    const days = Math.ceil((new Date(endDate) - new Date()) / (1000 * 60 * 60 * 24));
    if (days < 0) return `Vencido hace ${Math.abs(days)} días`;
    if (days === 0) return 'Vence hoy';
    if (days === 1) return 'Vence mañana';
    return `${days} días restantes`;
};

export default ProjectList;

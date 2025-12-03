import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { projectsAPI, tasksAPI } from '../api/client';
import KPIPanel from '../components/KPIPanel';
import TaskList from '../components/TaskList';
import TaskFormModal from '../components/TaskFormModal';
import ProjectFormModal from '../components/ProjectFormModal';
import { FiEdit, FiTrash2, FiPlus, FiArrowLeft, FiCalendar } from 'react-icons/fi';
import { format } from 'date-fns';
import './ProjectDetail.css';

const ProjectDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [project, setProject] = useState(null);
    const [kpis, setKpis] = useState(null);
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showTaskModal, setShowTaskModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);

    useEffect(() => {
        fetchProjectData();
    }, [id]);

    const fetchProjectData = async () => {
        try {
            const [projectRes, kpisRes, tasksRes] = await Promise.all([
                projectsAPI.getById(id),
                projectsAPI.getKPIs(id),
                tasksAPI.getByProject(id)
            ]);

            setProject(projectRes.data);
            setKpis(kpisRes.data);
            setTasks(tasksRes.data);
        } catch (error) {
            console.error('Error fetching project:', error);
            navigate('/projects');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        if (!confirm('¿Estás seguro de eliminar este proyecto? Esta acción no se puede deshacer.')) {
            return;
        }

        try {
            await projectsAPI.delete(id);
            navigate('/projects');
        } catch (error) {
            console.error('Error deleting project:', error);
            alert('Error al eliminar el proyecto');
        }
    };

    const handleTaskCreated = () => {
        setShowTaskModal(false);
        fetchProjectData();
    };

    const handleProjectUpdated = () => {
        setShowEditModal(false);
        fetchProjectData();
    };

    if (loading) {
        return (
            <div className="flex-center" style={{ minHeight: '80vh' }}>
                <div className="spinner"></div>
            </div>
        );
    }

    return (
        <div className="project-detail">
            <div className="container-fluid">
                <button onClick={() => navigate('/projects')} className="btn btn-secondary mb-lg">
                    <FiArrowLeft size={18} />
                    Volver a Proyectos
                </button>

                <div className="project-header glass-card">
                    <div className="project-header-content">
                        <div>
                            <h1>{project.name}</h1>
                            <p className="text-muted text-sm mb-md">{project.description}</p>

                            <div className="project-dates">
                                <div className="date-item">
                                    <FiCalendar size={16} />
                                    <span>Inicio: {format(new Date(project.start_date), 'dd/MM/yyyy')}</span>
                                </div>
                                <div className="date-item">
                                    <FiCalendar size={16} />
                                    <span>Fin: {format(new Date(project.end_date), 'dd/MM/yyyy')}</span>
                                </div>
                            </div>
                        </div>

                        <div className="project-actions">
                            <span className={`badge badge-${getStatusColor(project.status)}`}>
                                {getStatusLabel(project.status)}
                            </span>
                            <button onClick={() => setShowEditModal(true)} className="btn btn-secondary btn-sm">
                                <FiEdit size={16} />
                                Editar
                            </button>
                            <button onClick={handleDelete} className="btn btn-danger btn-sm">
                                <FiTrash2 size={16} />
                                Eliminar
                            </button>
                        </div>
                    </div>
                </div>

                <KPIPanel kpis={kpis} />

                <div className="tasks-section">
                    <div className="tasks-header">
                        <h2>Tareas del Proyecto</h2>
                        <button onClick={() => setShowTaskModal(true)} className="btn btn-primary">
                            <FiPlus size={18} />
                            Nueva Tarea
                        </button>
                    </div>

                    <TaskList
                        tasks={tasks}
                        projectId={id}
                        onUpdate={fetchProjectData}
                    />
                </div>
            </div>

            {showTaskModal && (
                <TaskFormModal
                    projectId={id}
                    onClose={() => setShowTaskModal(false)}
                    onSuccess={handleTaskCreated}
                />
            )}

            {showEditModal && (
                <ProjectFormModal
                    project={project}
                    onClose={() => setShowEditModal(false)}
                    onSuccess={handleProjectUpdated}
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

export default ProjectDetail;

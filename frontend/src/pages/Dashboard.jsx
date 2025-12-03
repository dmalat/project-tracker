import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { alertsAPI, projectsAPI } from '../api/client';
import AlertsBanner from '../components/AlertsBanner';
import { FiFolderPlus, FiCheckCircle, FiClock, FiAlertCircle } from 'react-icons/fi';
import './Dashboard.css';

const Dashboard = () => {
    const [alerts, setAlerts] = useState(null);
    const [projects, setProjects] = useState([]);
    const [stats, setStats] = useState({
        total: 0,
        active: 0,
        completed: 0,
        overdue: 0
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [alertsRes, projectsRes] = await Promise.all([
                alertsAPI.getAll(),
                projectsAPI.getAll()
            ]);

            setAlerts(alertsRes.data);
            setProjects(projectsRes.data);

            // Calculate stats
            const total = projectsRes.data.length;
            const active = projectsRes.data.filter(p => p.status === 'in_progress').length;
            const completed = projectsRes.data.filter(p => p.status === 'completed').length;
            const overdue = alertsRes.data.projects.filter(a => a.days_until_due < 0).length;

            setStats({ total, active, completed, overdue });
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex-center" style={{ minHeight: '80vh' }}>
                <div className="spinner"></div>
            </div>
        );
    }

    return (
        <div className="dashboard">
            <div className="container-fluid">
                <div className="dashboard-header">
                    <div>
                        <h1 className="mb-sm">Dashboard</h1>
                        <p className="text-muted">Resumen general de tus proyectos</p>
                    </div>
                    <Link to="/projects" className="btn btn-primary">
                        <FiFolderPlus size={18} />
                        Nuevo Proyecto
                    </Link>
                </div>

                {alerts && <AlertsBanner alerts={alerts} />}

                <div className="stats-grid grid grid-4">
                    <div className="stat-card glass-card fade-in">
                        <div className="stat-icon" style={{ background: 'rgba(99, 102, 241, 0.2)' }}>
                            <FiFolderPlus size={28} style={{ color: 'var(--primary)' }} />
                        </div>
                        <div className="stat-content">
                            <h3>{stats.total}</h3>
                            <p className="text-muted">Total Proyectos</p>
                        </div>
                    </div>

                    <div className="stat-card glass-card fade-in" style={{ animationDelay: '0.1s' }}>
                        <div className="stat-icon" style={{ background: 'rgba(6, 182, 212, 0.2)' }}>
                            <FiClock size={28} style={{ color: 'var(--accent)' }} />
                        </div>
                        <div className="stat-content">
                            <h3>{stats.active}</h3>
                            <p className="text-muted">En Progreso</p>
                        </div>
                    </div>

                    <div className="stat-card glass-card fade-in" style={{ animationDelay: '0.2s' }}>
                        <div className="stat-icon" style={{ background: 'rgba(16, 185, 129, 0.2)' }}>
                            <FiCheckCircle size={28} style={{ color: 'var(--success)' }} />
                        </div>
                        <div className="stat-content">
                            <h3>{stats.completed}</h3>
                            <p className="text-muted">Completados</p>
                        </div>
                    </div>

                    <div className="stat-card glass-card fade-in" style={{ animationDelay: '0.3s' }}>
                        <div className="stat-icon" style={{ background: 'rgba(239, 68, 68, 0.2)' }}>
                            <FiAlertCircle size={28} style={{ color: 'var(--danger)' }} />
                        </div>
                        <div className="stat-content">
                            <h3>{stats.overdue}</h3>
                            <p className="text-muted">Vencidos</p>
                        </div>
                    </div>
                </div>

                <div className="recent-projects">
                    <h2>Proyectos Recientes</h2>
                    {projects.length === 0 ? (
                        <div className="empty-state glass-card">
                            <FiFolderPlus size={48} style={{ color: 'var(--text-muted)' }} />
                            <h3>No hay proyectos aún</h3>
                            <p className="text-muted">Crea tu primer proyecto para comenzar</p>
                            <Link to="/projects" className="btn btn-primary mt-lg">
                                Crear Proyecto
                            </Link>
                        </div>
                    ) : (
                        <div className="projects-grid grid grid-3">
                            {projects.slice(0, 6).map((project, index) => (
                                <Link
                                    key={project.id}
                                    to={`/projects/${project.id}`}
                                    className="project-card-mini glass-card fade-in"
                                    style={{ animationDelay: `${index * 0.1}s` }}
                                >
                                    <h4>{project.name}</h4>
                                    <p className="text-muted text-sm">{project.description?.substring(0, 60)}...</p>
                                    <div className="project-status">
                                        <span className={`badge badge-${getStatusColor(project.status)}`}>
                                            {getStatusLabel(project.status)}
                                        </span>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}
                </div>
            </div>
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

export default Dashboard;

import { useState, useEffect } from 'react';
import { usersAPI, projectsAPI } from '../api/client';
import { FiUsers, FiShield, FiTrash2, FiFolderPlus } from 'react-icons/fi';
import './AdminPanel.css';

const AdminPanel = () => {
    const [users, setUsers] = useState([]);
    const [projects, setProjects] = useState([]);
    const [activeTab, setActiveTab] = useState('users');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [usersRes, projectsRes] = await Promise.all([
                usersAPI.getAll(),
                projectsAPI.getAll()
            ]);
            setUsers(usersRes.data);
            setProjects(projectsRes.data);
        } catch (error) {
            console.error('Error fetching admin data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleToggleAdmin = async (userId, currentStatus) => {
        try {
            await usersAPI.toggleAdmin(userId, !currentStatus);
            fetchData();
        } catch (error) {
            console.error('Error toggling admin:', error);
            alert('Error al cambiar permisos de administrador');
        }
    };

    const handleDeleteUser = async (userId) => {
        if (!confirm('¿Estás seguro de eliminar este usuario?')) return;

        try {
            await usersAPI.delete(userId);
            fetchData();
        } catch (error) {
            console.error('Error deleting user:', error);
            alert(error.response?.data?.detail || 'Error al eliminar usuario');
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
        <div className="admin-panel">
            <div className="container-fluid">
                <div className="admin-header">
                    <div>
                        <h1>Panel de Administración</h1>
                        <p className="text-muted">Gestiona usuarios y visualiza todos los proyectos</p>
                    </div>
                </div>

                <div className="admin-tabs">
                    <button
                        className={`tab-btn ${activeTab === 'users' ? 'active' : ''}`}
                        onClick={() => setActiveTab('users')}
                    >
                        <FiUsers size={18} />
                        Usuarios ({users.length})
                    </button>
                    <button
                        className={`tab-btn ${activeTab === 'projects' ? 'active' : ''}`}
                        onClick={() => setActiveTab('projects')}
                    >
                        <FiFolderPlus size={18} />
                        Todos los Proyectos ({projects.length})
                    </button>
                </div>

                {activeTab === 'users' && (
                    <div className="users-section fade-in">
                        <div className="users-grid">
                            {users.map(user => (
                                <div key={user.id} className="user-card glass-card">
                                    <div className="user-info">
                                        <div className="user-avatar">
                                            {user.full_name.charAt(0).toUpperCase()}
                                        </div>
                                        <div>
                                            <h4>{user.full_name}</h4>
                                            <p className="text-muted text-sm">{user.email}</p>
                                            <p className="text-muted text-sm">
                                                Miembro desde {new Date(user.created_at).toLocaleDateString()}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="user-actions">
                                        {user.is_admin && (
                                            <span className="badge badge-primary">
                                                <FiShield size={12} /> Admin
                                            </span>
                                        )}
                                        <button
                                            onClick={() => handleToggleAdmin(user.id, user.is_admin)}
                                            className={`btn btn-sm ${user.is_admin ? 'btn-secondary' : 'btn-primary'}`}
                                        >
                                            {user.is_admin ? 'Quitar Admin' : 'Hacer Admin'}
                                        </button>
                                        <button
                                            onClick={() => handleDeleteUser(user.id)}
                                            className="btn btn-danger btn-sm"
                                        >
                                            <FiTrash2 size={14} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {activeTab === 'projects' && (
                    <div className="projects-section fade-in">
                        <div className="projects-table glass-card">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Proyecto</th>
                                        <th>Propietario</th>
                                        <th>Estado</th>
                                        <th>Fecha de Inicio</th>
                                        <th>Fecha de Fin</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {projects.map(project => (
                                        <tr key={project.id}>
                                            <td>
                                                <strong>{project.name}</strong>
                                                <p className="text-muted text-sm">{project.description?.substring(0, 50)}...</p>
                                            </td>
                                            <td>{project.owner_id}</td>
                                            <td>
                                                <span className={`badge badge-${getStatusColor(project.status)}`}>
                                                    {getStatusLabel(project.status)}
                                                </span>
                                            </td>
                                            <td>{new Date(project.start_date).toLocaleDateString()}</td>
                                            <td>{new Date(project.end_date).toLocaleDateString()}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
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

export default AdminPanel;

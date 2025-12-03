import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiHome, FiFolderPlus, FiAlertCircle, FiSettings, FiLogOut } from 'react-icons/fi';
import './Navbar.css';

const Navbar = () => {
    const { user, logout } = useAuth();
    const location = useLocation();

    const isActive = (path) => location.pathname === path ? 'active' : '';

    return (
        <nav className="navbar">
            <div className="container">
                <div className="navbar-content">
                    <div className="navbar-brand">
                        <FiFolderPlus size={28} className="brand-icon" />
                        <span>Project Tracker</span>
                    </div>

                    <div className="navbar-links">
                        <Link to="/dashboard" className={`nav-link ${isActive('/dashboard')}`}>
                            <FiHome size={18} />
                            Dashboard
                        </Link>
                        <Link to="/projects" className={`nav-link ${isActive('/projects')}`}>
                            <FiFolderPlus size={18} />
                            Proyectos
                        </Link>
                        {user?.is_admin && (
                            <Link to="/admin" className={`nav-link ${isActive('/admin')}`}>
                                <FiSettings size={18} />
                                Admin
                            </Link>
                        )}
                    </div>

                    <div className="navbar-user">
                        <div className="user-info">
                            <span className="user-name">{user?.full_name}</span>
                            {user?.is_admin && <span className="admin-badge">Admin</span>}
                        </div>
                        <button onClick={logout} className="btn-logout" title="Cerrar sesión">
                            <FiLogOut size={18} />
                        </button>
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;

import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiMail, FiLock, FiArrowRight } from 'react-icons/fi';
import './Auth.css';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        const result = await login(email, password);

        if (result.success) {
            navigate('/dashboard');
        } else {
            setError(result.error);
        }
        setLoading(false);
    };

    return (
        <div className="auth-container">
            <div className="auth-box glass-card fade-in">
                <div className="auth-header">
                    <h1>Bienvenido</h1>
                    <p className="text-muted">Inicia sesión en tu cuenta</p>
                </div>

                {error && (
                    <div className="error-message">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label htmlFor="email">
                            <FiMail size={16} style={{ marginRight: '0.5rem' }} />
                            Email
                        </label>
                        <input
                            id="email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="tu@email.com"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="password">
                            <FiLock size={16} style={{ marginRight: '0.5rem' }} />
                            Contraseña
                        </label>
                        <input
                            id="password"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            required
                        />
                    </div>

                    <button type="submit" className="btn btn-primary w-full" disabled={loading}>
                        {loading ? 'Iniciando sesión...' : (
                            <>
                                Iniciar sesión
                                <FiArrowRight size={18} />
                            </>
                        )}
                    </button>
                </form>

                <div className="auth-footer">
                    <p className="text-muted">
                        ¿No tienes una cuenta?{' '}
                        <Link to="/register" className="auth-link">Regístrate aquí</Link>
                    </p>
                </div>

                <div className="demo-credentials">
                    <p className="text-sm text-muted">
                        <strong>Credenciales de Admin:</strong><br />
                        Email: admin@admin.com<br />
                        Password: admin123
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Login;

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { FiCheckCircle, FiClock, FiAlertTriangle, FiTrendingUp } from 'react-icons/fi';
import './KPIPanel.css';

const KPIPanel = ({ kpis }) => {
    if (!kpis) return null;

    const completionData = [
        { name: 'Completadas', value: kpis.completed_tasks, color: 'var(--success)' },
        { name: 'En Progreso', value: kpis.in_progress_tasks, color: 'var(--warning)' },
        { name: 'Pendientes', value: kpis.total_tasks - kpis.completed_tasks - kpis.in_progress_tasks, color: 'var(--info)' }
    ];

    return (
        <div className="kpi-panel">
            <h3 className="kpi-title">KPIs del Proyecto</h3>

            <div className="kpi-grid">
                {/* Completion percentage */}
                <div className="kpi-card glass-card">
                    <div className="kpi-icon" style={{ background: 'rgba(16, 185, 129, 0.2)' }}>
                        <FiTrendingUp size={24} style={{ color: 'var(--success)' }} />
                    </div>
                    <div className="kpi-content">
                        <h4>Completitud</h4>
                        <div className="kpi-value">{kpis.completion_percentage.toFixed(1)}%</div>
                        <div className="progress-bar">
                            <div
                                className="progress-fill"
                                style={{ width: `${kpis.completion_percentage}%` }}
                            />
                        </div>
                    </div>
                </div>

                {/* Tasks stats */}
                <div className="kpi-card glass-card">
                    <div className="kpi-icon" style={{ background: 'rgba(59, 130, 246, 0.2)' }}>
                        <FiCheckCircle size={24} style={{ color: 'var(--info)' }} />
                    </div>
                    <div className="kpi-content">
                        <h4>Tareas</h4>
                        <div className="kpi-value">
                            {kpis.completed_tasks}
                            <span className="kpi-total">/ {kpis.total_tasks}</span>
                        </div>
                        <p className="text-muted text-sm">Tareas completadas</p>
                    </div>
                </div>

                {/* Days remaining */}
                <div className="kpi-card glass-card">
                    <div
                        className="kpi-icon"
                        style={{
                            background: kpis.is_overdue
                                ? 'rgba(239, 68, 68, 0.2)'
                                : 'rgba(99, 102, 241, 0.2)'
                        }}
                    >
                        <FiClock
                            size={24}
                            style={{ color: kpis.is_overdue ? 'var(--danger)' : 'var(--primary)' }}
                        />
                    </div>
                    <div className="kpi-content">
                        <h4>{kpis.is_overdue ? 'Demora' : 'Tiempo Restante'}</h4>
                        <div className="kpi-value" style={{ color: kpis.is_overdue ? 'var(--danger)' : undefined }}>
                            {kpis.is_overdue ? kpis.days_delayed : kpis.days_remaining}
                            <span className="kpi-unit">días</span>
                        </div>
                    </div>
                </div>

                {/* Overdue tasks */}
                <div className="kpi-card glass-card">
                    <div className="kpi-icon" style={{ background: 'rgba(239, 68, 68, 0.2)' }}>
                        <FiAlertTriangle size={24} style={{ color: 'var(--danger)' }} />
                    </div>
                    <div className="kpi-content">
                        <h4>Tareas Vencidas</h4>
                        <div className="kpi-value" style={{ color: kpis.overdue_tasks > 0 ? 'var(--danger)' : 'var(--success)' }}>
                            {kpis.overdue_tasks}
                        </div>
                    </div>
                </div>
            </div>

            {/* Chart */}
            <div className="kpi-chart glass-card">
                <h4>Distribución de Tareas</h4>
                <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={completionData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                        <XAxis dataKey="name" stroke="var(--text-muted)" />
                        <YAxis stroke="var(--text-muted)" />
                        <Tooltip
                            contentStyle={{
                                background: 'var(--bg-secondary)',
                                border: '1px solid var(--border-color)',
                                borderRadius: 'var(--radius-md)'
                            }}
                        />
                        <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                            {completionData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

export default KPIPanel;

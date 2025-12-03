import { FiAlertTriangle, FiAlertCircle, FiClock } from 'react-icons/fi';
import './AlertsBanner.css';

const severityConfig = {
    critical: {
        icon: FiAlertTriangle,
        color: 'var(--danger)',
        bgColor: 'rgba(239, 68, 68, 0.15)',
        label: 'CRÍTICO'
    },
    danger: {
        icon: FiAlertCircle,
        color: 'var(--danger)',
        bgColor: 'rgba(239, 68, 68, 0.1)',
        label: 'URGENTE'
    },
    warning: {
        icon: FiClock,
        color: 'var(--warning)',
        bgColor: 'rgba(245, 158, 11, 0.1)',
        label: 'ATENCIÓN'
    }
};

const AlertsBanner = ({ alerts }) => {
    if (!alerts || alerts.total_count === 0) {
        return null;
    }

    const allAlerts = [...alerts.projects, ...alerts.tasks]
        .sort((a, b) => {
            const severityOrder = { critical: 0, danger: 1, warning: 2 };
            return severityOrder[a.severity] - severityOrder[b.severity];
        })
        .slice(0, 5); // Show top 5 alerts

    return (
        <div className="alerts-banner slide-in">
            <div className="alerts-header">
                <FiAlertTriangle size={24} className="pulse-icon" />
                <div>
                    <h3>Alertas Activas ({alerts.total_count})</h3>
                    <p className="text-muted text-sm">Proyectos y tareas que requieren atención</p>
                </div>
            </div>

            <div className="alerts-list">
                {allAlerts.map((alert, index) => {
                    const config = severityConfig[alert.severity] || severityConfig.warning;
                    const Icon = config.icon;

                    return (
                        <div
                            key={`${alert.type}-${alert.id}-${index}`}
                            className="alert-item"
                            style={{
                                borderLeft: `4px solid ${config.color}`,
                                background: config.bgColor
                            }}
                        >
                            <Icon size={20} style={{ color: config.color }} />
                            <div className="alert-content">
                                <div className="alert-title">
                                    <span className="alert-type">{alert.type === 'project' ? '📁' : '✓'}</span>
                                    {alert.name}
                                </div>
                                <div className="alert-meta">
                                    {alert.days_until_due < 0 ? (
                                        <span style={{ color: config.color }}>
                                            Vencido hace {Math.abs(alert.days_until_due)} días
                                        </span>
                                    ) : (
                                        <span>Vence en {alert.days_until_due} {alert.days_until_due === 1 ? 'día' : 'días'}</span>
                                    )}
                                </div>
                            </div>
                            <span className="severity-badge" style={{ background: config.color }}>
                                {config.label}
                            </span>
                        </div>
                    );
                })}
            </div>

            {alerts.total_count > 5 && (
                <div className="alerts-footer">
                    <span className="text-muted text-sm">
                        +{alerts.total_count - 5} alertas más
                    </span>
                </div>
            )}
        </div>
    );
};

export default AlertsBanner;

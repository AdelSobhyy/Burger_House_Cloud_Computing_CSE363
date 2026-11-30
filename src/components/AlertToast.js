import React, { useEffect, useState } from 'react';
import { subscribeToAlerts } from '../utils/alerts';

function AlertToast() {
  const [alerts, setAlerts] = useState([]);

  useEffect(() => {
    const unsubscribe = subscribeToAlerts((alert) => {
      setAlerts((current) => [...current, alert]);
    });

    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!alerts.length) {
      return undefined;
    }

    const newestAlert = alerts[alerts.length - 1];
    const timeoutId = window.setTimeout(() => {
      setAlerts((current) => current.filter((alert) => alert.id !== newestAlert.id));
    }, 3200);

    return () => window.clearTimeout(timeoutId);
  }, [alerts]);

  const dismissAlert = (alertId) => {
    setAlerts((current) => current.filter((alert) => alert.id !== alertId));
  };

  return (
    <div className="app-alert-stack" aria-live="polite" aria-atomic="true">
      {alerts.map((alert) => (
        <div key={alert.id} className={`app-alert-toast app-alert-toast--${alert.type}`}>
          <div className="app-alert-toast__content">
            <span className="app-alert-toast__label">
              {alert.type === 'error' ? 'Action failed' : 'Burger House'}
            </span>
            <p className="app-alert-toast__message">{alert.message}</p>
          </div>
          <button
            type="button"
            className="app-alert-toast__close"
            onClick={() => dismissAlert(alert.id)}
            aria-label="Close alert"
          >
            OK
          </button>
        </div>
      ))}
    </div>
  );
}

export default AlertToast;

const alertListeners = new Set();

export const subscribeToAlerts = (listener) => {
  alertListeners.add(listener);

  return () => {
    alertListeners.delete(listener);
  };
};

export const showAlert = (message, type = 'info') => {
  if (!message) {
    return;
  }

  const alert = {
    id: Date.now() + Math.random(),
    message,
    type
  };

  alertListeners.forEach((listener) => listener(alert));
};

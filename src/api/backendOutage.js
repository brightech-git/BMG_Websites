let backendUnavailable = false;
const listeners = new Set();

export function getBackendOutage() {
    return backendUnavailable;
}

export function subscribeToBackendOutage(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
}

export function reportBackendOutage() {
    if (backendUnavailable) return;

    backendUnavailable = true;
    listeners.forEach((listener) => listener());
}

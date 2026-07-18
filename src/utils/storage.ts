export const STORAGE_KEYS = {
    THEME_MODE: '@giborsec:theme_mode',
    INITIAL_FILTER_STATUS: '@giborsec:filter_status',
};

const AsyncStorageSimulator = {
    getItem: async (key: string): Promise<string | null> => {
        if (typeof window === 'undefined' || !window.localStorage) return null;
        await new Promise(resolve => setTimeout(resolve, 50)); 
        return window.localStorage.getItem(key);
    },
    setItem: async (key: string, value: string): Promise<void> => {
        if (typeof window === 'undefined' || !window.localStorage) return;
        await new Promise(resolve => setTimeout(resolve, 50)); 
        window.localStorage.setItem(key, value);
    },
    removeItem: async (key: string): Promise<void> => {
        if (typeof window === 'undefined' || !window.localStorage) return;
        await new Promise(resolve => setTimeout(resolve, 50)); 
        window.localStorage.removeItem(key);
    }
};

export const getStorageItem = async (key: string): Promise<string | null> => {
    try {
        return await AsyncStorageSimulator.getItem(key);
    } catch (e) {
        console.error(`[StorageError] Error al obtener el ítem ${key}:`, e);
        return null;
    }
};

export const setStorageItem = async (key: string, value: string): Promise<void> => {
    try {
        await AsyncStorageSimulator.setItem(key, value);
    } catch (e) {
        console.error(`[StorageError] Error al establecer el ítem ${key}:`, e);
    }
};

export const removeStorageItem = async (key: string): Promise<void> => {
    try {
        await AsyncStorageSimulator.removeItem(key);
    } catch (e) {
        console.error(`[StorageError] Error al eliminar el ítem ${key}:`, e);
    }
};

export const loadThemeMode = async (): Promise<'light' | 'dark' | null> => {
    const mode = await getStorageItem(STORAGE_KEYS.THEME_MODE);
    if (mode === 'light' || mode === 'dark') {
        return mode;
    }
    return null;
};
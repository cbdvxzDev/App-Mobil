import AsyncStorage from '@react-native-async-storage/async-storage';

const isCanvas = typeof window !== 'undefined' && typeof (window as any).storage !== 'undefined';

interface StorageResult {
    key: string;
    value: string;
    shared: boolean;
}

interface StorageAdapter {
    get: (key: string, shared?: boolean) => Promise<StorageResult | null>;
    set: (key: string, value: string, shared?: boolean) => Promise<StorageResult | null>;
    delete: (key: string, shared?: boolean) => Promise<{ key: string; deleted: boolean; shared: boolean } | null>;
}

const localStorageAdapter: StorageAdapter = {
    get: async (key: string, shared?: boolean) => {
        try {
            const value = await AsyncStorage.getItem(key);
            if (value === null) {
                throw new Error('Key not found');
            }
            return { key, value, shared: shared || false };
        } catch (error) {
            return null;
        }
    },

    set: async (key: string, value: string, shared?: boolean) => {
        try {
            await AsyncStorage.setItem(key, value);
            return { key, value, shared: shared || false };
        } catch (error) {
            console.error('Error al guardar en AsyncStorage:', error);
            return null;
        }
    },

    delete: async (key: string, shared?: boolean) => {
        try {
            await AsyncStorage.removeItem(key);
            return { key, deleted: true, shared: shared || false };
        } catch (error) {
            console.error('Error al eliminar de AsyncStorage:', error);
            return null;
        }
    }
};

const canvasStorageAdapter: StorageAdapter = {
    get: async (key: string, shared?: boolean) => {
        return await (window as any).storage.get(key, shared);
    },

    set: async (key: string, value: string, shared?: boolean) => {
        return await (window as any).storage.set(key, value, shared);
    },

    delete: async (key: string, shared?: boolean) => {
        return await (window as any).storage.delete(key, shared);
    }
};

export const storage: StorageAdapter = isCanvas ? canvasStorageAdapter : localStorageAdapter;

console.log(isCanvas ? '🟢 Usando Canvas Storage' : '🟡 Usando AsyncStorage (desarrollo local)');
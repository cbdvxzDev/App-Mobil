import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from 'react';
import { useAuth } from '../hooks/useAuth';
import { subscribeToStats } from '../firebase/fireStoreService';

// ─── Tipos ────────────────────────────────────────────────────────────────────
// Coinciden exactamente con lo que guarda fireStoreService en users/{uid}/meta/stats

interface UserStats {
  analyzed: number;
  blocked: number;
  deepfakes: number;
  safe: number;
}

interface StatsContextType {
  analyzed: number;
  blocked: number;
  deepfakes: number;
  safe: number;
  isLoading: boolean;
}

const defaultStats: UserStats = {
  analyzed: 0,
  blocked: 0,
  deepfakes: 0,
  safe: 0,
};

const StatsContext = createContext<StatsContextType | undefined>(undefined);

export const StatsProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [stats, setStats] = useState<UserStats>(defaultStats);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setStats(defaultStats);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);

    const unsubscribe = subscribeToStats(user.uid, (data) => {
      if (data) {
        setStats({
          analyzed: data.analyzed ?? 0,
          blocked:  data.blocked  ?? 0,
          deepfakes: data.deepfakes ?? 0,
          safe:     data.safe     ?? 0,
        });
      } else {
        setStats(defaultStats);
      }
      setIsLoading(false);
    });

    return unsubscribe;
  }, [user]);

  return (
    <StatsContext.Provider value={{ ...stats, isLoading }}>
      {children}
    </StatsContext.Provider>
  );
};

export const useStats = () => {
  const context = useContext(StatsContext);
  if (!context) {
    throw new Error('useStats must be used within StatsProvider');
  }
  return context;
};
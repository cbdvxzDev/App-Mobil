import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from 'react';
import { useAuth } from '../hooks/useAuth';
import {
  updateUserProfile,
  createUserProfile,
  subscribeToUserProfile,
  type UserProfile,
} from '../firebase/fireStoreService';

interface UserData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  avatarUri: string | null;
}

interface UserContextType {
  userData: UserData;
  isLoading: boolean;
  updateUserData: (data: Partial<UserData>) => Promise<void>;
  resetUserData: () => void;
}

const defaultUserData: UserData = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  avatarUri: null,
};

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [userData, setUserData] = useState<UserData>(defaultUserData);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setUserData(defaultUserData);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);

    let unsubscribe: (() => void) | undefined;

    // CORRECCIÓN: await garantiza que el documento exista antes de que
    // onSnapshot empiece a escuchar, evitando que devuelva null en el primer tick.
    const init = async () => {
      try {
        await createUserProfile(user.uid, {
          email: user.email ?? '',
          firstName: user.displayName?.split(' ')[0] ?? '',
          lastName: user.displayName?.split(' ').slice(1).join(' ') ?? '',
        });
      } catch (err) {
        console.error('[UserContext] Error creando perfil inicial:', err);
      }

      unsubscribe = subscribeToUserProfile(user.uid, (profile) => {
        if (profile) {
          setUserData({
            firstName: profile.firstName,
            lastName:  profile.lastName,
            email:     profile.email,
            phone:     profile.phone,
            avatarUri: profile.avatarUrl,
          });
        }
        setIsLoading(false);
      });
    };

    init();

    return () => {
      unsubscribe?.();
    };
  }, [user]);

  // Actualiza localmente Y en Firestore
  const updateUserData = useCallback(
    async (data: Partial<UserData>) => {
      setUserData((prev) => ({ ...prev, ...data }));

      if (!user) return;
      await updateUserProfile(user.uid, {
        firstName: data.firstName,
        lastName:  data.lastName,
        phone:     data.phone,
        avatarUrl: data.avatarUri ?? null,
      }).catch((err) => console.error('[UserContext] Error actualizando perfil:', err));
    },
    [user]
  );

  const resetUserData = () => setUserData(defaultUserData);

  return (
    <UserContext.Provider value={{ userData, isLoading, updateUserData, resetUserData }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUserData = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUserData must be used within UserProvider');
  }
  return context;
};
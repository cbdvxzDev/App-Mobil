import { useEffect, useState, useCallback } from 'react';
import { NativeBridge, PermissionKey } from '../services/NativeBridge';

export const useDevicePermissions = () => {
  const [permissions, setPermissions] = useState<Record<PermissionKey, boolean>>({
    phone:         false,
    callScreening: false,
    callDirectory: false,
    audioStream:   false,
    accessibility: false,
  });

  const checkAllPermissions = useCallback(async () => {
    const status: Record<PermissionKey, boolean> = { ...permissions };
    for (const key of Object.keys(status) as PermissionKey[]) {
      status[key] = await NativeBridge.checkPermission(key);
    }
    setPermissions(status);
  }, []);

  const requestPermission = useCallback(async (key: PermissionKey) => {
    const granted = await NativeBridge.requestPermission(key);
    setPermissions(prev => ({ ...prev, [key]: granted }));
    return granted;
  }, []);

  useEffect(() => {
    checkAllPermissions();
  }, []);

  const allGranted = Object.values(permissions).every(v => v === true);

  return { permissions, checkAllPermissions, requestPermission, allGranted };
};
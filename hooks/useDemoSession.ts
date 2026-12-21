'use client';

import { useEffect, useSyncExternalStore } from 'react';
import { authService } from '@/services/authService';
const serverSnapshot = () => null;
export function useDemoSession() {
  const account = useSyncExternalStore(authService.subscribe, authService.getAccount, serverSnapshot);
  useEffect(() => { void authService.refresh(); }, []);
  return account;
}

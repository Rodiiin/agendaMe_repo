'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useStore } from './store';

/** Manda al login si no hay sesión. Devuelve true cuando la pantalla ya se puede mostrar. */
export function useRequiereSesion(): boolean {
  const { listo, sesion } = useStore();
  const router = useRouter();
  useEffect(() => {
    if (listo && !sesion) router.replace('/login');
  }, [listo, sesion, router]);
  return listo && !!sesion;
}

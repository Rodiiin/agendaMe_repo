'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useStore } from '@/lib/store';

/** Entrada: manda a la agenda si hay sesión, o al login si no. */
export default function Inicio() {
  const { listo, sesion } = useStore();
  const router = useRouter();
  useEffect(() => {
    if (listo) router.replace(sesion ? '/citas' : '/login');
  }, [listo, sesion, router]);
  return <div className="carga">Cargando…</div>;
}

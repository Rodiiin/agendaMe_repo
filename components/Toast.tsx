'use client';

import { useCallback, useEffect, useState } from 'react';
import Icon from './Icon';

/** Aviso flotante que desaparece solo. Uso: const { toast, mostrar } = useToast(); */
export function useToast() {
  const [mensaje, setMensaje] = useState<string | null>(null);

  useEffect(() => {
    if (!mensaje) return;
    const t = setTimeout(() => setMensaje(null), 2600);
    return () => clearTimeout(t);
  }, [mensaje]);

  const mostrar = useCallback((m: string) => setMensaje(m), []);

  const toast = mensaje ? (
    <div className="toast" role="status">
      <Icon name="check" size={18} />
      <span>{mensaje}</span>
    </div>
  ) : null;

  return { toast, mostrar };
}

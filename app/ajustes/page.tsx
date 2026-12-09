'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Icon from '@/components/Icon';
import TabBar from '@/components/TabBar';
import { useToast } from '@/components/Toast';
import { NEGOCIO, USUARIO_DEMO } from '@/lib/data';
import { useStore } from '@/lib/store';
import { useRequiereSesion } from '@/lib/useSesion';

/** Ajustes: datos del negocio, notificaciones (RF-14) y opciones de la demo. */
export default function Ajustes() {
  const listo = useRequiereSesion();
  const { cerrarSesion, reiniciar, cargarEjemplo } = useStore();
  const router = useRouter();
  const { toast, mostrar } = useToast();
  const [avisos, setAvisos] = useState({ confirmacion: true, recordatorio: true, cambios: true });

  if (!listo) return <div className="carga">Cargando…</div>;

  const alternar = (k: keyof typeof avisos) => setAvisos((a) => ({ ...a, [k]: !a[k] }));

  async function copiarEnlace() {
    try {
      await navigator.clipboard.writeText(`https://${NEGOCIO.enlace}`);
      mostrar('Enlace de reservas copiado');
    } catch {
      mostrar(NEGOCIO.enlace);
    }
  }

  const filasAviso: { k: keyof typeof avisos; t: string; d: string }[] = [
    { k: 'confirmacion', t: 'Confirmación automática', d: 'Al crear, cambiar o cancelar una cita' },
    { k: 'recordatorio', t: 'Recordatorio 24 h antes', d: 'Con opción de confirmar o cancelar' },
    { k: 'cambios', t: 'Avisos de cambios', d: 'Si se reprograma o cancela una cita' },
  ];

  return (
    <>
      <div className="hd">
        <div>
          <div className="hd-sub">{USUARIO_DEMO.nombreCompleto} · {USUARIO_DEMO.correo}</div>
          <div className="hd-t">Ajustes</div>
        </div>
      </div>
      <div className="scroll" style={{ paddingBottom: 20 }}>
        <div className="sec-t">Negocio</div>
        <div className="set">
          <div className="set-r"><div><b>{NEGOCIO.nombre}</b><span className="card-s">{NEGOCIO.direccion}</span></div></div>
          <div className="set-r"><div><b>Horario</b><span className="card-s">Lun a jue 9:00–19:00 · Vie 9:00–20:00 · Sáb 10:00–15:00</span></div></div>
          <button className="set-r" onClick={copiarEnlace}>
            <div><b>Enlace de reservas</b><span className="card-s">{NEGOCIO.enlace}</span></div>
            <Icon name="copy" size={18} className="teal" />
          </button>
        </div>

        <div className="sec-t">Notificaciones a clientes</div>
        <div className="set">
          {filasAviso.map((f) => (
            <button key={f.k} className="set-r" onClick={() => alternar(f.k)}>
              <div><b>{f.t}</b><span className="card-s">{f.d}</span></div>
              <span className={avisos[f.k] ? 'toggle on' : 'toggle'}><i /></span>
            </button>
          ))}
        </div>

        <div className="sec-t">Demostración</div>
        <div className="set">
          <button className="set-r" onClick={() => { cargarEjemplo(); mostrar('Se cargaron citas de ejemplo para hoy.'); }}>
            <div><b>Cargar citas de ejemplo</b><span className="card-s">Llena la agenda de hoy para enseñarla</span></div>
            <Icon name="cal" size={18} className="teal" />
          </button>
          <button className="set-r" onClick={() => { reiniciar(); mostrar('Listo: la agenda quedó vacía.'); }}>
            <div><b>Reiniciar demo</b><span className="card-s">Borra todas las citas</span></div>
            <Icon name="refresh" size={18} className="teal" />
          </button>
        </div>

        <div className="sec-t">Sesión</div>
        <div className="set">
          <button className="set-r red" onClick={() => { cerrarSesion(); router.replace('/login'); }}>
            <span>Cerrar sesión</span>
            <Icon name="out" size={18} />
          </button>
        </div>
      </div>
      {toast}
      <TabBar />
    </>
  );
}

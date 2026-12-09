'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import Icon from '@/components/Icon';
import { fechaLarga, finCita, hora12 } from '@/lib/fechas';
import { useStore } from '@/lib/store';
import { useRequiereSesion } from '@/lib/useSesion';
import { iniciales, primerNombre } from '@/lib/util';

export default function CitaGuardada() {
  const listo = useRequiereSesion();
  const { id } = useParams<{ id: string }>();
  const { citas, cliente, servicio } = useStore();
  const cita = citas.find((c) => c.id === id);

  if (!listo) return <div className="carga">Cargando…</div>;
  if (!cita) {
    return (
      <div className="empty">
        <div className="empty-t">No encontramos esta cita</div>
        <Link href="/citas" className="btn primary block">Ir a la agenda</Link>
      </div>
    );
  }

  const cli = cliente(cita.clienteId);
  const svc = servicio(cita.servicioId);
  const nombre = cli?.nombre ?? 'Cliente';
  const confirmacion = cita.historial.some((e) => e.titulo === 'Confirmación enviada');
  const recordatorio = cita.historial.find((e) => e.titulo === 'Recordatorio programado');

  return (
    <>
      <div className="scroll">
        <div className="ok">
          <div className="okcircle"><Icon name="check" size={36} /></div>
          <div className="ok-t">¡Cita guardada!</div>
          <div className="ok-d">
            {confirmacion
              ? `Le enviamos la confirmación a ${primerNombre(nombre)} por WhatsApp.`
              : 'La cita ya aparece en tu agenda.'}
          </div>
          <div className="ticket">
            <div className="tk-h">
              <div className="avatar">{iniciales(nombre)}</div>
              <div><b>{nombre}</b><div className="muted small">{cli?.telefono}</div></div>
            </div>
            <div className="trow2"><span className="muted">Servicio</span><b>{svc.nombre}</b></div>
            <div className="trow2"><span className="muted">Fecha</span><b>{fechaLarga(cita.fecha)}</b></div>
            <div className="trow2"><span className="muted">Hora</span><b>{hora12(cita.inicio)} a {hora12(finCita(cita.inicio, svc.duracion))}</b></div>
            <div className="trow2"><span className="muted">Atiende</span><b>{cita.atiende}</b></div>
          </div>
          {recordatorio && (
            <div className="remind">
              <Icon name="bell" size={18} className="accent" />
              <div><b>Recordatorio programado</b><div className="small muted">Se enviará el {recordatorio.detalle}</div></div>
            </div>
          )}
        </div>
      </div>
      <div className="bottom col">
        <Link href={`/citas?fecha=${cita.fecha}`} className="btn primary block">Ver en la agenda</Link>
        <Link href={`/citas/nueva?fecha=${cita.fecha}`} className="btn ghost block">Crear otra cita</Link>
      </div>
    </>
  );
}

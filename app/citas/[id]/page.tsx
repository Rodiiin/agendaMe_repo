'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import Icon from '@/components/Icon';
import { useToast } from '@/components/Toast';
import { fechaLarga, finCita, hora12 } from '@/lib/fechas';
import { useStore } from '@/lib/store';
import { useRequiereSesion } from '@/lib/useSesion';
import { ESTADOS, iniciales, pesos, primerNombre, soloDigitos } from '@/lib/util';

export default function DetalleCita() {
  const listo = useRequiereSesion();
  const { id } = useParams<{ id: string }>();
  const { citas, cliente, servicio, cambiarEstado } = useStore();
  const { toast, mostrar } = useToast();
  const [confirmarCancelar, setConfirmarCancelar] = useState(false);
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
  const tel = soloDigitos(cli?.telefono ?? '');
  const activa = cita.estado === 'confirmada' || cita.estado === 'por_confirmar';
  const reprogramarHref = `/citas/nueva?reprogramar=${cita.id}&fecha=${cita.fecha}`;

  function cancelar() {
    if (!cita) return;
    cambiarEstado(cita.id, 'cancelada');
    setConfirmarCancelar(false);
    mostrar(`Cita cancelada. Se avisó a ${primerNombre(nombre)}.`);
  }

  return (
    <>
      <div className="nb">
        <Link href={`/citas?fecha=${cita.fecha}`} className="nb-l"><Icon name="left" size={20} />Citas</Link>
        <b>Detalle</b>
        {activa ? <Link href={reprogramarHref} className="nb-r">Editar</Link> : <span className="nb-r" />}
      </div>

      <div className="scroll">
        <div className="det">
          <div className="cli">
            <div className="avatar av-lg">{iniciales(nombre)}</div>
            <div className="cli-i">
              <b>{nombre}</b>
              <span>{cli && cli.visitas > 0 ? `${cli.visitas} ${cli.visitas === 1 ? 'visita anterior' : 'visitas anteriores'}` : 'Cliente nuevo'}</span>
            </div>
          </div>
          <div className="cli-btns">
            <a className="cb" href={`tel:${tel}`}><Icon name="phone" size={18} />Llamar</a>
            <a className="cb" href={`https://wa.me/52${tel}`} target="_blank" rel="noreferrer"><Icon name="msg" size={18} />WhatsApp</a>
          </div>

          <div className="dbox">
            <div className="drow2">
              <Icon name="tag" size={18} className="teal" />
              <div><b>{svc.nombre}</b><span>{pesos(svc.precio)} · {svc.duracion} min</span></div>
              <span className={`pill ${cita.estado}`}>{ESTADOS[cita.estado]}</span>
            </div>
            <div className="drow2">
              <Icon name="cal" size={18} className="teal" />
              <div>
                <b>{fechaLarga(cita.fecha)}</b>
                <span>{hora12(cita.inicio)} a {hora12(finCita(cita.inicio, svc.duracion))} · Atiende {primerNombre(cita.atiende)}</span>
              </div>
            </div>
          </div>

          <div className="tl-h">Historial</div>
          <div className="tl">
            {cita.historial.map((e, i) => (
              <div key={i} className={e.hecho ? 'tl-i done' : 'tl-i'}>
                <i />
                <div><b>{e.titulo}</b><span>{e.detalle}</span></div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bottom col">
        {activa ? (
          <>
            <div className="two-btn">
              <Link href={reprogramarHref} className="btn ghost"><Icon name="clock" size={16} />Reprogramar</Link>
              <button className="btn ghost" onClick={() => { cambiarEstado(cita.id, 'no_asistio'); mostrar('Se registró la inasistencia.'); }}>
                <Icon name="x" size={16} />No asistió
              </button>
            </div>
            <button className="btn danger block" onClick={() => setConfirmarCancelar(true)}>Cancelar cita</button>
          </>
        ) : (
          <Link href={`/citas?fecha=${cita.fecha}`} className="btn ghost block">Volver a la agenda</Link>
        )}
      </div>

      {confirmarCancelar && (
        <div className="sheet-bg" onClick={() => setConfirmarCancelar(false)}>
          <div className="sheet" onClick={(e) => e.stopPropagation()}>
            <h3>¿Cancelar la cita?</h3>
            <p>El horario quedará libre y se le avisará a {primerNombre(nombre)} por WhatsApp.</p>
            <button className="btn danger block" onClick={cancelar}>Sí, cancelar cita</button>
            <button className="btn ghost block" onClick={() => setConfirmarCancelar(false)}>No, volver</button>
          </div>
        </div>
      )}
      {toast}
    </>
  );
}

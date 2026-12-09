'use client';

import { Suspense, useMemo } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import CitaCard from '@/components/CitaCard';
import Icon from '@/components/Icon';
import TabBar from '@/components/TabBar';
import { useToast } from '@/components/Toast';
import WeekStrip from '@/components/WeekStrip';
import { NEGOCIO } from '@/lib/data';
import { fechaLarga, hoy } from '@/lib/fechas';
import { estaAbierto } from '@/lib/horarios';
import { porHora, useStore } from '@/lib/store';
import { useRequiereSesion } from '@/lib/useSesion';

function Citas() {
  const listo = useRequiereSesion();
  const { citas, sesion, cliente, servicio } = useStore();
  const router = useRouter();
  const params = useSearchParams();
  const { toast, mostrar } = useToast();
  const fecha = params.get('fecha') ?? hoy();

  const delDia = useMemo(() => citas.filter((c) => c.fecha === fecha).sort(porHora), [citas, fecha]);
  const conCitas = useMemo(() => new Set(citas.filter((c) => c.estado !== 'cancelada').map((c) => c.fecha)), [citas]);
  const activas = delDia.filter((c) => c.estado !== 'cancelada');
  const confirmadas = activas.filter((c) => c.estado === 'confirmada').length;
  const pendientes = activas.filter((c) => c.estado === 'por_confirmar').length;

  if (!listo) return <div className="carga">Cargando…</div>;

  const esHoy = fecha === hoy();
  const nuevaHref = `/citas/nueva?fecha=${fecha}`;

  async function compartir() {
    const url = `https://${NEGOCIO.enlace}`;
    try {
      await navigator.clipboard.writeText(url);
      mostrar('Enlace de reservas copiado');
    } catch {
      mostrar(`Tu enlace: ${NEGOCIO.enlace}`);
    }
  }

  return (
    <>
      <div className="hd">
        <div>
          <div className="hd-sub">{fechaLarga(fecha)}</div>
          <div className="hd-t">{esHoy ? `Hola, ${sesion?.nombre ?? ''} 👋` : 'Citas'}</div>
        </div>
        <button className="hd-ic" aria-label="Notificaciones" onClick={() => mostrar('No tienes notificaciones nuevas')}>
          <Icon name="bell" size={20} />
        </button>
      </div>

      <WeekStrip fecha={fecha} conCitas={conCitas} onSelect={(f) => router.replace(`/citas?fecha=${f}`)} />

      <div className="scroll">
        {delDia.length === 0 ? (
          <div className="empty" style={{ minHeight: '100%' }}>
            <div className="empty-art">
              <div className="ea-c"><Icon name="cal" size={44} /></div>
              <div className="ea-plus"><Icon name="plus" size={18} /></div>
            </div>
            <div className="empty-t">
              {!estaAbierto(fecha) ? 'El negocio está cerrado este día' : esHoy ? 'Aún no tienes citas para hoy' : 'No hay citas este día'}
            </div>
            <div className="empty-d">Crea una cita o comparte tu enlace de reservas para que tus clientes agenden solos.</div>
            <Link href={nuevaHref} className="btn primary block"><Icon name="plus" size={18} />Crear cita</Link>
            <button className="btn ghost block" onClick={compartir}><Icon name="link" size={18} />Compartir enlace de reservas</button>
          </div>
        ) : (
          <>
            <div className="sum">
              <span><b>{activas.length}</b> {activas.length === 1 ? 'cita' : 'citas'}</span>
              <span><i className="dot confirmada" />{confirmadas} {confirmadas === 1 ? 'confirmada' : 'confirmadas'}</span>
              <span><i className="dot por_confirmar" />{pendientes} por confirmar</span>
            </div>
            <div className="alist">
              {delDia.map((c) => (
                <CitaCard key={c.id} cita={c} cliente={cliente(c.clienteId)} servicio={servicio(c.servicioId)} />
              ))}
            </div>
          </>
        )}
      </div>

      {delDia.length > 0 && (
        <Link href={nuevaHref} className="fab" aria-label="Crear cita"><Icon name="plus" size={26} /></Link>
      )}
      {toast}
      <TabBar />
    </>
  );
}

export default function CitasPage() {
  return (
    <Suspense fallback={<div className="carga">Cargando…</div>}>
      <Citas />
    </Suspense>
  );
}

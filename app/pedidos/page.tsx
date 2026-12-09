'use client';

import { useState } from 'react';
import TabBar from '@/components/TabBar';
import { useToast } from '@/components/Toast';
import { PEDIDOS } from '@/lib/data';
import type { EstadoPedido, Pedido } from '@/lib/types';
import { useRequiereSesion } from '@/lib/useSesion';
import { pesos } from '@/lib/util';

const ETIQUETA: Record<EstadoPedido, string> = {
  recibido: 'Recibido',
  preparacion: 'En preparación',
  listo: 'Listo para entregar',
  entregado: 'Entregado',
};
const SIGUIENTE: Record<EstadoPedido, { estado: EstadoPedido; accion: string } | null> = {
  recibido: { estado: 'preparacion', accion: 'Empezar a preparar' },
  preparacion: { estado: 'listo', accion: 'Marcar como listo' },
  listo: { estado: 'entregado', accion: 'Marcar entregado' },
  entregado: null,
};

/** Pantalla sencilla de pedidos (RF-08). Los cambios no se guardan; es solo de muestra. */
export default function Pedidos() {
  const listo = useRequiereSesion();
  const [pedidos, setPedidos] = useState<Pedido[]>(PEDIDOS);
  const { toast, mostrar } = useToast();
  if (!listo) return <div className="carga">Cargando…</div>;

  function avanzar(p: Pedido) {
    const sig = SIGUIENTE[p.estado];
    if (!sig) return;
    setPedidos((lista) => lista.map((x) => (x.id === p.id ? { ...x, estado: sig.estado } : x)));
    if (sig.estado === 'listo') mostrar(`Se avisó a ${p.cliente} que su pedido está listo.`);
  }

  return (
    <>
      <div className="hd">
        <div>
          <div className="hd-sub">{pedidos.filter((p) => p.estado !== 'entregado').length} por entregar</div>
          <div className="hd-t">Pedidos</div>
        </div>
      </div>
      <div className="scroll">
        <div className="list">
          {pedidos.map((p) => {
            const sig = SIGUIENTE[p.estado];
            return (
              <div key={p.id} className="card">
                <div className="row">
                  <b>#{p.id} · {p.cliente}</b>
                  <span className={`pill ped ${p.estado}`}>{ETIQUETA[p.estado]}</span>
                </div>
                <div className="card-s" style={{ margin: '4px 0 8px' }}>{p.productos}</div>
                <div className="row">
                  <span className="card-s">{p.entrega} · <b style={{ color: 'var(--ink)' }}>{pesos(p.total)}</b></span>
                  {sig && <button className="mini-btn" onClick={() => avanzar(p)}>{sig.accion}</button>}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      {toast}
      <TabBar />
    </>
  );
}

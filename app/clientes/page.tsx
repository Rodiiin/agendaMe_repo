'use client';

import TabBar from '@/components/TabBar';
import { useStore } from '@/lib/store';
import { useRequiereSesion } from '@/lib/useSesion';
import { iniciales } from '@/lib/util';

/** Directorio de clientes (RF-17) con sus citas e inasistencias (RF-16). */
export default function Clientes() {
  const listo = useRequiereSesion();
  const { clientes, citas } = useStore();
  if (!listo) return <div className="carga">Cargando…</div>;

  const ordenados = [...clientes].sort((a, b) => a.nombre.localeCompare(b.nombre));

  return (
    <>
      <div className="hd">
        <div>
          <div className="hd-sub">{clientes.length} clientes</div>
          <div className="hd-t">Clientes</div>
        </div>
      </div>
      <div className="scroll">
        <div className="list">
          {ordenados.map((c) => {
            const suyas = citas.filter((x) => x.clienteId === c.id);
            const faltas = suyas.filter((x) => x.estado === 'no_asistio').length;
            const proximas = suyas.filter((x) => x.estado === 'confirmada' || x.estado === 'por_confirmar').length;
            return (
              <div key={c.id} className="card row" style={{ justifyContent: 'flex-start', gap: 12 }}>
                <div className="avatar">{iniciales(c.nombre)}</div>
                <div style={{ flex: 1 }}>
                  <div className="card-t">{c.nombre}</div>
                  <div className="card-s">{c.telefono} · {c.visitas} {c.visitas === 1 ? 'visita' : 'visitas'}</div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
                  {proximas > 0 && <span className="pill confirmada">{proximas} próxima{proximas > 1 ? 's' : ''}</span>}
                  {faltas > 0 && <span className="pill no_asistio">{faltas} inasistencia{faltas > 1 ? 's' : ''}</span>}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <TabBar />
    </>
  );
}

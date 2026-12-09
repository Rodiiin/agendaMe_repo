'use client';

import { Suspense, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Icon from '@/components/Icon';
import WeekStrip from '@/components/WeekStrip';
import { SERVICIOS } from '@/lib/data';
import { fechaLargaMin, hoy, hora12 } from '@/lib/fechas';
import { estaAbierto, horariosDelDia } from '@/lib/horarios';
import { duracionDe, useStore } from '@/lib/store';
import type { Origen } from '@/lib/types';
import { useRequiereSesion } from '@/lib/useSesion';
import { pesos } from '@/lib/util';

const ORIGENES: Origen[] = ['WhatsApp', 'Llamada', 'En persona'];

function NuevaCita() {
  const listo = useRequiereSesion();
  const { citas, clientes, crearCita, reprogramar, servicio, cliente } = useStore();
  const router = useRouter();
  const params = useSearchParams();

  // Modo reprogramar: /citas/nueva?reprogramar=<id>
  const idReprogramar = params.get('reprogramar');
  const original = idReprogramar ? citas.find((c) => c.id === idReprogramar) : undefined;
  const reprogramando = !!original;

  const fechaInicial = (() => {
    const f = params.get('fecha') ?? original?.fecha ?? hoy();
    return f < hoy() ? hoy() : f;
  })();

  const [texto, setTexto] = useState('');
  const [clienteId, setClienteId] = useState<string | null>(null);
  const [telefono, setTelefono] = useState('');
  const [servicioId, setServicioId] = useState<string | null>(null);
  const [verServicios, setVerServicios] = useState(false);
  const [fecha, setFecha] = useState(fechaInicial);
  const [hora, setHora] = useState<string | null>(null);
  const [origen, setOrigen] = useState<Origen>('WhatsApp');
  const [confirmar, setConfirmar] = useState(true);

  // En modo reprogramar, el cliente y el servicio son los de la cita original.
  const svcId = original?.servicioId ?? servicioId;
  const svc = svcId ? servicio(svcId) : null;
  const clienteSel = original ? cliente(original.clienteId) : clienteId ? cliente(clienteId) : undefined;

  const sugerencias = useMemo(() => {
    const q = texto.trim().toLowerCase();
    if (!q || clienteId) return [];
    return clientes.filter((c) => c.nombre.toLowerCase().includes(q)).slice(0, 4);
  }, [texto, clienteId, clientes]);

  const horarios = useMemo(
    () => (svc ? horariosDelDia(fecha, svc, citas, duracionDe, original?.id) : []),
    [fecha, svc, citas, original?.id],
  );

  if (!listo) return <div className="carga">Cargando…</div>;

  const esNuevo = !clienteId && texto.trim().length > 1 && sugerencias.length === 0;
  const clienteValido = reprogramando || !!clienteId || (esNuevo && telefono.replace(/\D/g, '').length >= 10);
  const valido = clienteValido && !!svc && !!hora;

  function cambiarFecha(f: string) {
    setFecha(f);
    setHora(null);
  }

  function guardar() {
    if (!valido || !svc || !hora) return;
    if (original) {
      reprogramar(original.id, fecha, hora);
      router.replace(`/citas/${original.id}`);
      return;
    }
    const cita = crearCita({
      clienteId: clienteId ?? undefined,
      clienteNuevo: clienteId ? undefined : { nombre: texto, telefono },
      servicioId: svc.id,
      fecha,
      inicio: hora,
      origen,
      enviarConfirmacion: confirmar,
    });
    router.replace(`/citas/${cita.id}/guardada`);
  }

  function volver() {
    if (window.history.length > 1) router.back();
    else router.replace('/citas');
  }

  return (
    <>
      <div className="nb">
        <button className="nb-l" onClick={volver}>Cancelar</button>
        <b>{reprogramando ? 'Reprogramar' : 'Nueva cita'}</b>
        <span className="nb-r" />
      </div>

      <div className="scroll">
        <div className="form">
          {/* Cliente */}
          <div className="field">
            <span>Cliente</span>
            {clienteSel ? (
              <div className="input">
                <Icon name="user" size={18} className="muted" />
                <span>{clienteSel.nombre}</span>
                {clienteSel.visitas >= 3 && <span className="in-tag">Cliente frecuente</span>}
                {!reprogramando && (
                  <button type="button" aria-label="Cambiar cliente" style={{ marginLeft: clienteSel.visitas >= 3 ? 0 : 'auto' }}
                    onClick={() => { setClienteId(null); setTexto(''); }}>
                    <Icon name="x" size={16} className="muted" />
                  </button>
                )}
              </div>
            ) : (
              <>
                <div className="input">
                  <Icon name="search" size={18} className="muted" />
                  <input placeholder="Buscar o escribir nombre" value={texto} onChange={(e) => setTexto(e.target.value)} />
                </div>
                {sugerencias.length > 0 && (
                  <div className="sugerencias">
                    {sugerencias.map((c) => (
                      <button type="button" key={c.id} onClick={() => { setClienteId(c.id); setTexto(c.nombre); }}>
                        <Icon name="user" size={16} className="muted" />
                        <div className="sug-i"><b>{c.nombre}</b><span>{c.telefono}</span></div>
                      </button>
                    ))}
                  </div>
                )}
                {esNuevo && <div className="aviso" style={{ marginTop: 6 }}>Se agregará como cliente nuevo.</div>}
              </>
            )}
          </div>
          {esNuevo && !clienteSel && (
            <label className="field">
              <span>Teléfono del cliente nuevo</span>
              <div className="input">
                <Icon name="phone" size={18} className="muted" />
                <input type="tel" inputMode="tel" placeholder="999 123 4567" value={telefono} onChange={(e) => setTelefono(e.target.value)} />
              </div>
            </label>
          )}

          {/* Servicio */}
          <div className="field">
            <span>Servicio</span>
            {svc && !verServicios ? (
              <button type="button" className="svc" disabled={reprogramando} onClick={() => setVerServicios(true)}>
                <div className="pimg" style={{ background: svc.color }}>{svc.nombre[0]}</div>
                <div className="svc-i"><b>{svc.nombre}</b><span>{svc.duracion} min · {pesos(svc.precio)}</span></div>
                {!reprogramando && <Icon name="down" size={18} className="muted" />}
              </button>
            ) : (
              <div className="svc-list">
                {SERVICIOS.map((s) => (
                  <button type="button" key={s.id} className={s.id === svcId ? 'svc on' : 'svc'}
                    onClick={() => { setServicioId(s.id); setVerServicios(false); setHora(null); }}>
                    <div className="pimg" style={{ background: s.color }}>{s.nombre[0]}</div>
                    <div className="svc-i"><b>{s.nombre}</b><span>{s.duracion} min · {pesos(s.precio)}</span></div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Día */}
          <div className="field">
            <span>Día</span>
            <WeekStrip fecha={fecha} onSelect={cambiarFecha} minSemana={hoy()} deshabilitado={(d) => d < hoy() || !estaAbierto(d)} />
          </div>

          {/* Horario */}
          <div className="field">
            <span>Horario · {fechaLargaMin(fecha)}</span>
            {!svc ? (
              <div className="aviso">Elige un servicio para ver los horarios libres.</div>
            ) : !estaAbierto(fecha) ? (
              <div className="aviso">El negocio está cerrado este día.</div>
            ) : horarios.every((h) => !h.libre) ? (
              <div className="aviso">Ya no hay horarios libres este día. Prueba con otro.</div>
            ) : (
              <div className="slots">
                {horarios.map((h) => (
                  <button type="button" key={h.hora} disabled={!h.libre} className={h.hora === hora ? 'slot sel' : 'slot'}
                    onClick={() => setHora(h.hora)}>
                    {hora12(h.hora).replace(' a. m.', '').replace(' p. m.', '')}
                  </button>
                ))}
              </div>
            )}
          </div>

          {!reprogramando && (
            <>
              <div className="field">
                <span>¿Por dónde llegó la cita?</span>
                <div className="chips">
                  {ORIGENES.map((o) => (
                    <button type="button" key={o} className={o === origen ? 'chip on' : 'chip'} onClick={() => setOrigen(o)}>{o}</button>
                  ))}
                </div>
              </div>
              <button type="button" className="toggle-row" onClick={() => setConfirmar(!confirmar)}>
                <span>Enviar confirmación por WhatsApp</span>
                <span className={confirmar ? 'toggle on' : 'toggle'}><i /></span>
              </button>
            </>
          )}
        </div>
      </div>

      <div className="bottom">
        <button className="btn primary block" disabled={!valido} onClick={guardar}>
          {reprogramando ? 'Guardar cambios' : hora ? `Guardar cita · ${hora12(hora)}` : 'Guardar cita'}
        </button>
      </div>
    </>
  );
}

export default function NuevaCitaPage() {
  return (
    <Suspense fallback={<div className="carga">Cargando…</div>}>
      <NuevaCita />
    </Suspense>
  );
}

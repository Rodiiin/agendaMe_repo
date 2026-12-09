'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { CLIENTES_INICIALES, SERVICIOS, USUARIO_DEMO } from './data';
import { aMinutos, deMinutos, hoy, marcaDeFechaHora, marcaDeTiempo, sumarDias } from './fechas';
import type { Cita, Cliente, EstadoCita, EventoHistorial, Origen, Servicio, Sesion } from './types';

/*
 * "Base de datos" del prototipo: todo vive en el estado de React y se guarda
 * en el localStorage del navegador, así las citas no se pierden al recargar.
 */

const CLAVE = 'agendame-v1';

interface Datos {
  sesion: Sesion | null;
  citas: Cita[];
  clientes: Cliente[];
}

const VACIO: Datos = { sesion: null, citas: [], clientes: CLIENTES_INICIALES };

export interface NuevaCita {
  clienteId?: string;
  clienteNuevo?: { nombre: string; telefono: string };
  servicioId: string;
  fecha: string;
  inicio: string;
  origen: Origen;
  enviarConfirmacion: boolean;
}

interface Store extends Datos {
  listo: boolean;
  iniciarSesion: (correo: string, contrasena: string) => boolean;
  cerrarSesion: () => void;
  crearCita: (datos: NuevaCita) => Cita;
  reprogramar: (id: string, fecha: string, inicio: string) => void;
  cambiarEstado: (id: string, estado: EstadoCita) => void;
  reiniciar: () => void;
  cargarEjemplo: () => void;
  servicio: (id: string) => Servicio;
  cliente: (id: string) => Cliente | undefined;
}

const Contexto = createContext<Store | null>(null);

const nuevoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

export function servicioPorId(id: string): Servicio {
  return SERVICIOS.find((s) => s.id === id) ?? SERVICIOS[0];
}

/** Recordatorio 24 h antes; si ya pasó ese momento, 2 h antes; si no, ninguno. */
export function momentoRecordatorio(fecha: string, inicio: string): { fecha: string; hora: string } | null {
  const [a, m, d] = fecha.split('-').map(Number);
  const [h, mi] = inicio.split(':').map(Number);
  const cita = new Date(a, m - 1, d, h, mi).getTime();
  for (const horas of [24, 2]) {
    const t = new Date(cita - horas * 3600_000);
    if (t.getTime() > Date.now()) {
      const f = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
      return { fecha: f, hora: deMinutos(t.getHours() * 60 + t.getMinutes()) };
    }
  }
  return null;
}

function historialInicial(fecha: string, inicio: string, origen: Origen, confirmacion: boolean): EventoHistorial[] {
  const ahora = marcaDeTiempo();
  const h: EventoHistorial[] = [{ titulo: 'Cita creada', detalle: `${ahora} · llegó por ${origen}`, hecho: true }];
  if (confirmacion) h.push({ titulo: 'Confirmación enviada', detalle: `${ahora} · por WhatsApp`, hecho: true });
  const r = momentoRecordatorio(fecha, inicio);
  if (r) h.push({ titulo: 'Recordatorio programado', detalle: marcaDeFechaHora(r.fecha, r.hora), hecho: false });
  return h;
}

function citasDeEjemplo(): Cita[] {
  const d = hoy();
  const c = (clienteId: string, servicioId: string, fecha: string, inicio: string, estado: EstadoCita, origen: Origen): Cita => ({
    id: nuevoId() + clienteId + inicio.replace(':', ''),
    clienteId,
    servicioId,
    fecha,
    inicio,
    estado,
    origen,
    atiende: USUARIO_DEMO.nombreCompleto,
    historial: [{ titulo: 'Cita creada', detalle: `llegó por ${origen}`, hecho: true }],
  });
  return [
    c('c2', 's1', d, '09:00', 'atendida', 'WhatsApp'),
    c('c3', 's5', d, '10:30', 'no_asistio', 'Enlace de reservas'),
    c('c1', 's2', d, '11:00', 'confirmada', 'WhatsApp'),
    c('c4', 's1', d, '14:00', 'por_confirmar', 'Enlace de reservas'),
    c('c5', 's3', d, '16:00', 'confirmada', 'Llamada'),
    c('c6', 's1', sumarDias(d, 1), '12:00', 'confirmada', 'WhatsApp'),
    c('c1', 's3', sumarDias(d, 2), '10:00', 'por_confirmar', 'Enlace de reservas'),
  ];
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [datos, setDatos] = useState<Datos>(VACIO);
  const [listo, setListo] = useState(false);

  // Cargar lo guardado en el navegador (solo una vez).
  useEffect(() => {
    try {
      const guardado = localStorage.getItem(CLAVE);
      if (guardado) setDatos({ ...VACIO, ...(JSON.parse(guardado) as Partial<Datos>) });
    } catch {
      // Si el navegador no deja leer, la app sigue funcionando sin guardar.
    }
    setListo(true);
  }, []);

  // Guardar cada vez que cambian los datos.
  useEffect(() => {
    if (!listo) return;
    try {
      localStorage.setItem(CLAVE, JSON.stringify(datos));
    } catch {
      // Ignorar: modo privado o almacenamiento lleno.
    }
  }, [datos, listo]);

  const iniciarSesion = useCallback((correo: string, contrasena: string) => {
    const ok = correo.trim().toLowerCase() === USUARIO_DEMO.correo && contrasena === USUARIO_DEMO.contrasena;
    if (ok) setDatos((d) => ({ ...d, sesion: { nombre: USUARIO_DEMO.nombre, correo: USUARIO_DEMO.correo } }));
    return ok;
  }, []);

  const cerrarSesion = useCallback(() => setDatos((d) => ({ ...d, sesion: null })), []);

  const crearCita = useCallback((n: NuevaCita): Cita => {
    let clienteId = n.clienteId ?? '';
    let clienteNuevo: Cliente | null = null;
    if (!clienteId && n.clienteNuevo) {
      clienteNuevo = { id: 'c' + nuevoId(), nombre: n.clienteNuevo.nombre.trim(), telefono: n.clienteNuevo.telefono.trim(), visitas: 0 };
      clienteId = clienteNuevo.id;
    }
    const cita: Cita = {
      id: nuevoId(),
      clienteId,
      servicioId: n.servicioId,
      fecha: n.fecha,
      inicio: n.inicio,
      estado: 'confirmada',
      origen: n.origen,
      atiende: USUARIO_DEMO.nombreCompleto,
      historial: historialInicial(n.fecha, n.inicio, n.origen, n.enviarConfirmacion),
    };
    setDatos((d) => ({
      ...d,
      clientes: clienteNuevo ? [...d.clientes, clienteNuevo] : d.clientes,
      citas: [...d.citas, cita],
    }));
    return cita;
  }, []);

  const reprogramar = useCallback((id: string, fecha: string, inicio: string) => {
    setDatos((d) => ({
      ...d,
      citas: d.citas.map((c): Cita => {
        if (c.id !== id) return c;
        const antes = `${c.fecha} ${c.inicio}`;
        const sinRecordatorio = c.historial.filter((e) => e.titulo !== 'Recordatorio programado');
        const r = momentoRecordatorio(fecha, inicio);
        const historial: EventoHistorial[] = [
          ...sinRecordatorio,
          { titulo: 'Cita reprogramada', detalle: `${marcaDeTiempo()} · antes: ${marcaDeFechaHora(antes.split(' ')[0], antes.split(' ')[1])}`, hecho: true },
          { titulo: 'Aviso de cambio enviado', detalle: marcaDeTiempo(), hecho: true },
        ];
        if (r) historial.push({ titulo: 'Recordatorio programado', detalle: marcaDeFechaHora(r.fecha, r.hora), hecho: false });
        return { ...c, fecha, inicio, estado: 'confirmada', historial };
      }),
    }));
  }, []);

  const cambiarEstado = useCallback((id: string, estado: EstadoCita) => {
    const titulos: Record<EstadoCita, string> = {
      confirmada: 'Cita confirmada',
      por_confirmar: 'Pendiente de confirmar',
      atendida: 'Cliente atendido',
      no_asistio: 'Marcada como no asistió',
      cancelada: 'Cita cancelada',
    };
    setDatos((d) => ({
      ...d,
      citas: d.citas.map((c): Cita => {
        if (c.id !== id) return c;
        // Al cancelar o marcar inasistencia, el recordatorio ya no se envía.
        const historial = c.historial.filter((e) => e.hecho || (estado !== 'cancelada' && estado !== 'no_asistio'));
        historial.push({ titulo: titulos[estado], detalle: marcaDeTiempo(), hecho: true });
        if (estado === 'cancelada') historial.push({ titulo: 'Aviso de cancelación enviado', detalle: marcaDeTiempo(), hecho: true });
        return { ...c, estado, historial };
      }),
    }));
  }, []);

  const reiniciar = useCallback(() => setDatos((d) => ({ ...d, citas: [], clientes: CLIENTES_INICIALES })), []);
  const cargarEjemplo = useCallback(() => setDatos((d) => ({ ...d, citas: citasDeEjemplo() })), []);

  const valor = useMemo<Store>(
    () => ({
      ...datos,
      listo,
      iniciarSesion,
      cerrarSesion,
      crearCita,
      reprogramar,
      cambiarEstado,
      reiniciar,
      cargarEjemplo,
      servicio: servicioPorId,
      cliente: (id: string) => datos.clientes.find((c) => c.id === id),
    }),
    [datos, listo, iniciarSesion, cerrarSesion, crearCita, reprogramar, cambiarEstado, reiniciar, cargarEjemplo],
  );

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useStore(): Store {
  const s = useContext(Contexto);
  if (!s) throw new Error('useStore debe usarse dentro de <StoreProvider>');
  return s;
}

/** Duración en minutos de una cita (según su servicio). */
export function duracionDe(servicioId: string): number {
  return servicioPorId(servicioId).duracion;
}

/** Ordena por hora de inicio. */
export function porHora(a: Cita, b: Cita): number {
  return aMinutos(a.inicio) - aMinutos(b.inicio);
}

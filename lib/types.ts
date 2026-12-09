export type EstadoCita = 'confirmada' | 'por_confirmar' | 'atendida' | 'no_asistio' | 'cancelada';

export type Origen = 'WhatsApp' | 'Llamada' | 'En persona' | 'Enlace de reservas';

export interface Servicio {
  id: string;
  nombre: string;
  duracion: number; // minutos
  precio: number; // pesos
  color: string;
}

export interface Cliente {
  id: string;
  nombre: string;
  telefono: string;
  visitas: number;
}

export interface EventoHistorial {
  titulo: string;
  detalle: string;
  hecho: boolean;
}

export interface Cita {
  id: string;
  clienteId: string;
  servicioId: string;
  fecha: string; // AAAA-MM-DD
  inicio: string; // HH:MM (24 h)
  estado: EstadoCita;
  origen: Origen;
  atiende: string;
  historial: EventoHistorial[];
}

export type EstadoPedido = 'recibido' | 'preparacion' | 'listo' | 'entregado';

export interface Pedido {
  id: string;
  cliente: string;
  productos: string;
  total: number;
  estado: EstadoPedido;
  entrega: string;
}

export interface Sesion {
  nombre: string;
  correo: string;
}

/** Horario de atención por día de la semana (0 = domingo). null = cerrado. */
export type HorarioSemanal = Record<number, { abre: string; cierra: string } | null>;

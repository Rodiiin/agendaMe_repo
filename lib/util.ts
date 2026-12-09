import type { EstadoCita } from './types';

export const ESTADOS: Record<EstadoCita, string> = {
  confirmada: 'Confirmada',
  por_confirmar: 'Por confirmar',
  atendida: 'Atendida',
  no_asistio: 'No asistió',
  cancelada: 'Cancelada',
};

export function iniciales(nombre: string): string {
  return nombre
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');
}

export function primerNombre(nombre: string): string {
  return nombre.split(' ')[0] ?? nombre;
}

export function pesos(n: number): string {
  return '$' + n.toLocaleString('es-MX');
}

/** Solo dígitos del teléfono, para enlaces tel: y WhatsApp. */
export function soloDigitos(tel: string): string {
  return tel.replace(/\D/g, '');
}

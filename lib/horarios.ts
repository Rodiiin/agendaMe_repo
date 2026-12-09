import { HORARIO, INTERVALO_MIN } from './data';
import { aMinutos, ahoraMinutos, deMinutos, deTexto, hoy } from './fechas';
import type { Cita, Servicio } from './types';

export interface Horario {
  hora: string; // HH:MM
  libre: boolean;
}

/** Una cita ocupa la agenda mientras no esté cancelada. */
export function ocupaHorario(c: Cita): boolean {
  return c.estado !== 'cancelada';
}

/**
 * Calcula los horarios del día para un servicio y marca cuáles están libres.
 * Un horario está ocupado si se empalma con otra cita (RF-06), si ya pasó
 * o si el servicio terminaría después del cierre.
 */
export function horariosDelDia(
  fecha: string,
  servicio: Servicio,
  citas: Cita[],
  duracionDe: (servicioId: string) => number,
  ignorarCitaId?: string,
): Horario[] {
  const horario = HORARIO[deTexto(fecha).getDay()];
  if (!horario) return [];

  const abre = aMinutos(horario.abre);
  const cierra = aMinutos(horario.cierra);
  const esHoy = fecha === hoy();
  const ahora = ahoraMinutos();

  const ocupados = citas
    .filter((c) => c.fecha === fecha && c.id !== ignorarCitaId && ocupaHorario(c))
    .map((c) => {
      const ini = aMinutos(c.inicio);
      return [ini, ini + duracionDe(c.servicioId)] as const;
    });

  const lista: Horario[] = [];
  for (let ini = abre; ini + servicio.duracion <= cierra; ini += INTERVALO_MIN) {
    const fin = ini + servicio.duracion;
    const choca = ocupados.some(([a, b]) => ini < b && a < fin);
    const pasado = esHoy && ini <= ahora;
    lista.push({ hora: deMinutos(ini), libre: !choca && !pasado });
  }
  return lista;
}

export function estaAbierto(fecha: string): boolean {
  return HORARIO[deTexto(fecha).getDay()] !== null;
}

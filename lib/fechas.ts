// Utilidades de fechas. Las fechas se guardan como texto "AAAA-MM-DD" en hora local.

const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const DIAS_CORTOS = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

const dos = (n: number) => String(n).padStart(2, '0');

export function aTexto(d: Date): string {
  return `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
}

export function deTexto(s: string): Date {
  const [a, m, d] = s.split('-').map(Number);
  return new Date(a, m - 1, d);
}

export function hoy(): string {
  return aTexto(new Date());
}

export function sumarDias(fecha: string, dias: number): string {
  const d = deTexto(fecha);
  d.setDate(d.getDate() + dias);
  return aTexto(d);
}

/** Lunes de la semana a la que pertenece la fecha. */
export function inicioSemana(fecha: string): string {
  const d = deTexto(fecha);
  const desde = (d.getDay() + 6) % 7; // lunes = 0
  return sumarDias(fecha, -desde);
}

export function semana(fecha: string): string[] {
  const lunes = inicioSemana(fecha);
  return Array.from({ length: 7 }, (_, i) => sumarDias(lunes, i));
}

export function letraDia(fecha: string): string {
  return DIAS_CORTOS[deTexto(fecha).getDay()];
}

export function numeroDia(fecha: string): number {
  return deTexto(fecha).getDate();
}

/** "Jueves 3 de diciembre" */
export function fechaLarga(fecha: string): string {
  const d = deTexto(fecha);
  const dia = DIAS[d.getDay()];
  return `${dia[0].toUpperCase()}${dia.slice(1)} ${d.getDate()} de ${MESES[d.getMonth()]}`;
}

/** "jueves 3 de diciembre" */
export function fechaLargaMin(fecha: string): string {
  const t = fechaLarga(fecha);
  return t[0].toLowerCase() + t.slice(1);
}

/** "Diciembre 2026" */
export function mesAnio(fecha: string): string {
  const d = deTexto(fecha);
  const m = MESES[d.getMonth()];
  return `${m[0].toUpperCase()}${m.slice(1)} ${d.getFullYear()}`;
}

export function aMinutos(hora: string): number {
  const [h, m] = hora.split(':').map(Number);
  return h * 60 + m;
}

export function deMinutos(min: number): string {
  return `${dos(Math.floor(min / 60))}:${dos(min % 60)}`;
}

/** "11:00" -> "11:00 a. m." */
export function hora12(hora: string): string {
  const [h, m] = hora.split(':').map(Number);
  const sufijo = h < 12 ? 'a. m.' : 'p. m.';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${dos(m)} ${sufijo}`;
}

/** "11:00" -> "11:00" (formato corto de 12 h, sin sufijo) */
export function horaCorta(hora: string): string {
  const [h, m] = hora.split(':').map(Number);
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${dos(m)}`;
}

export function finCita(inicio: string, duracion: number): string {
  return deMinutos(aMinutos(inicio) + duracion);
}

export function ahoraMinutos(): number {
  const d = new Date();
  return d.getHours() * 60 + d.getMinutes();
}

/** Texto como "30 nov, 8:05 a. m." para el historial. */
export function marcaDeTiempo(d: Date = new Date()): string {
  const mes = MESES[d.getMonth()].slice(0, 3);
  return `${d.getDate()} ${mes}, ${hora12(`${dos(d.getHours())}:${dos(d.getMinutes())}`)}`;
}

/** Igual que marcaDeTiempo pero a partir de fecha + hora. */
export function marcaDeFechaHora(fecha: string, hora: string): string {
  const d = deTexto(fecha);
  const [h, m] = hora.split(':').map(Number);
  d.setHours(h, m);
  return marcaDeTiempo(d);
}

import type { Cliente, HorarioSemanal, Pedido, Servicio } from './types';

/** Datos de ejemplo del negocio. Todo es ficticio, solo para el prototipo. */
export const NEGOCIO = {
  nombre: 'Estética Luna',
  direccion: 'Calle 60 #412, Centro, Mérida',
  enlace: 'agendame.mx/esteticaluna',
};

/** Usuario de prueba para iniciar sesión. */
export const USUARIO_DEMO = {
  nombre: 'Ana',
  nombreCompleto: 'Ana Ruiz',
  correo: 'ana@esteticaluna.mx',
  contrasena: 'agendame',
};

export const HORARIO: HorarioSemanal = {
  0: null,
  1: { abre: '09:00', cierra: '19:00' },
  2: { abre: '09:00', cierra: '19:00' },
  3: { abre: '09:00', cierra: '19:00' },
  4: { abre: '09:00', cierra: '19:00' },
  5: { abre: '09:00', cierra: '20:00' },
  6: { abre: '10:00', cierra: '15:00' },
};

/** Cada cuántos minutos se ofrece un horario. */
export const INTERVALO_MIN = 30;

export const SERVICIOS: Servicio[] = [
  { id: 's1', nombre: 'Corte y peinado', duracion: 45, precio: 250, color: '#5FB3A3' },
  { id: 's2', nombre: 'Tinte completo', duracion: 90, precio: 680, color: '#E8915A' },
  { id: 's3', nombre: 'Manicure gel', duracion: 60, precio: 300, color: '#C98BB0' },
  { id: 's4', nombre: 'Keratina', duracion: 120, precio: 1200, color: '#7C9AD1' },
  { id: 's5', nombre: 'Diseño de cejas', duracion: 30, precio: 150, color: '#8DBF7A' },
];

export const CLIENTES_INICIALES: Cliente[] = [
  { id: 'c1', nombre: 'María López', telefono: '999 214 5530', visitas: 6 },
  { id: 'c2', nombre: 'Sofía Pech', telefono: '999 318 2047', visitas: 3 },
  { id: 'c3', nombre: 'Laura Canché', telefono: '999 402 7781', visitas: 2 },
  { id: 'c4', nombre: 'Fernanda Uc', telefono: '999 155 9063', visitas: 1 },
  { id: 'c5', nombre: 'Paola May', telefono: '999 677 3120', visitas: 4 },
  { id: 'c6', nombre: 'Daniela Ku', telefono: '999 284 6615', visitas: 4 },
];

export const PEDIDOS: Pedido[] = [
  { id: '1048', cliente: 'Rocío Balam', productos: '2 × Shampoo sin sal, 1 × Mascarilla', total: 520, estado: 'recibido', entrega: 'Hoy 5:00 p. m.' },
  { id: '1045', cliente: 'Karla Pech', productos: '1 × Tinte + revelador', total: 460, estado: 'preparacion', entrega: 'Hoy 1:00 p. m.' },
  { id: '1041', cliente: 'Lucía Can', productos: '1 × Plancha de cabello', total: 1250, estado: 'listo', entrega: 'Esperando al cliente' },
  { id: '1039', cliente: 'Sara Dzib', productos: '2 × Mascarilla', total: 360, estado: 'entregado', entrega: 'Entregado 10:12 a. m.' },
];

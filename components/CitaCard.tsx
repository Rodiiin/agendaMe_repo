import Link from 'next/link';
import { finCita, horaCorta } from '@/lib/fechas';
import { ESTADOS, iniciales } from '@/lib/util';
import type { Cita, Cliente, Servicio } from '@/lib/types';

interface Props {
  cita: Cita;
  cliente?: Cliente;
  servicio: Servicio;
}

export default function CitaCard({ cita, cliente, servicio }: Props) {
  const nombre = cliente?.nombre ?? 'Cliente';
  return (
    <Link href={`/citas/${cita.id}`} className={`ac ${cita.estado}`}>
      <div className="ac-time">
        <b>{horaCorta(cita.inicio)}</b>
        <span>{horaCorta(finCita(cita.inicio, servicio.duracion))}</span>
      </div>
      <div className="ac-body">
        <div className="ac-n">{nombre}</div>
        <div className="ac-s">{servicio.nombre}</div>
        <span className={`pill ${cita.estado}`}>{ESTADOS[cita.estado]}</span>
      </div>
      <div className="avatar sm">{iniciales(nombre)}</div>
    </Link>
  );
}

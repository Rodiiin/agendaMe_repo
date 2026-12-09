'use client';

import Icon from './Icon';
import { inicioSemana, letraDia, mesAnio, numeroDia, semana, sumarDias } from '@/lib/fechas';

interface Props {
  fecha: string; // día seleccionado
  onSelect: (fecha: string) => void;
  conCitas?: Set<string>;
  deshabilitado?: (fecha: string) => boolean;
  minSemana?: string; // no permite ir a semanas anteriores a esta fecha
}

/** Tira de 7 días (lunes a domingo) con flechas para cambiar de semana. */
export default function WeekStrip({ fecha, onSelect, conCitas, deshabilitado, minSemana }: Props) {
  const dias = semana(fecha);
  const puedeAtras = !minSemana || inicioSemana(fecha) > inicioSemana(minSemana);

  const moverSemana = (delta: number) => onSelect(sumarDias(fecha, delta * 7));

  return (
    <div>
      <div className="week-nav">
        <button type="button" onClick={() => moverSemana(-1)} disabled={!puedeAtras} aria-label="Semana anterior" style={{ visibility: puedeAtras ? 'visible' : 'hidden' }}>
          <Icon name="left" size={18} />
        </button>
        <span>{mesAnio(fecha)}</span>
        <button type="button" onClick={() => moverSemana(1)} aria-label="Semana siguiente">
          <Icon name="right" size={18} />
        </button>
      </div>
      <div className="week">
        {dias.map((d) => (
          <button
            type="button"
            key={d}
            className={d === fecha ? 'wd on' : 'wd'}
            onClick={() => onSelect(d)}
            disabled={deshabilitado ? deshabilitado(d) : false}
          >
            <span>{letraDia(d)}</span>
            <b>{numeroDia(d)}</b>
            <i className={conCitas?.has(d) ? 'has' : ''} />
          </button>
        ))}
      </div>
    </div>
  );
}

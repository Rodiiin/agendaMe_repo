'use client';

import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Icon from '@/components/Icon';
import { useToast } from '@/components/Toast';
import { useStore } from '@/lib/store';

export default function Login() {
  const { listo, sesion, iniciarSesion } = useStore();
  const router = useRouter();
  const { toast, mostrar } = useToast();
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [ver, setVer] = useState(false);
  const [error, setError] = useState('');

  // Si ya hay sesión, no tiene caso ver el login.
  useEffect(() => {
    if (listo && sesion) router.replace('/citas');
  }, [listo, sesion, router]);

  function enviar(e: FormEvent) {
    e.preventDefault();
    if (!correo.trim() || !contrasena) {
      setError('Escribe tu correo y tu contraseña.');
      return;
    }
    if (iniciarSesion(correo, contrasena)) {
      router.replace('/citas');
    } else {
      setError('El correo o la contraseña no son correctos.');
    }
  }

  return (
    <div className="lg">
      <div className="lg-top">
        <div className="logo-mark"><Icon name="cal" size={34} /></div>
        <div className="lg-name">Agenda<b>Me</b></div>
        <div className="lg-tag">Tus citas y pedidos, siempre en orden.</div>
      </div>

      <form onSubmit={enviar} noValidate>
        <label className="field">
          <span>Correo electrónico</span>
          <div className={error ? 'input error' : 'input'}>
            <Icon name="mail" size={18} className="muted" />
            <input
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="tucorreo@negocio.mx"
              value={correo}
              onChange={(e) => { setCorreo(e.target.value); setError(''); }}
            />
          </div>
        </label>
        <label className="field">
          <span>Contraseña</span>
          <div className={error ? 'input error' : 'input'}>
            <Icon name="lock" size={18} className="muted" />
            <input
              type={ver ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="••••••••"
              value={contrasena}
              onChange={(e) => { setContrasena(e.target.value); setError(''); }}
            />
            <button type="button" className="mostrar" onClick={() => setVer(!ver)}>
              {ver ? 'Ocultar' : 'Mostrar'}
            </button>
          </div>
        </label>
        {error && <p className="error-msg">{error}</p>}
        <button type="button" className="right-a" onClick={() => mostrar('Esta opción no está incluida en el prototipo.')}>
          ¿Olvidaste tu contraseña?
        </button>
        <button type="submit" className="btn primary block">Iniciar sesión</button>
        <div className="divider"><span>o</span></div>
        <button type="button" className="btn ghost block" onClick={() => mostrar('El registro de negocios no está incluido en el prototipo.')}>
          Registrar mi negocio gratis
        </button>
      </form>

      <div className="lg-foot">
        Usuario de prueba: <b>ana@esteticaluna.mx</b> · contraseña <b>agendame</b>
      </div>
      {toast}
    </div>
  );
}

import type { ReactNode } from 'react';

/**
 * Marco del dispositivo. En el celular solo ocupa la pantalla completa;
 * en la computadora (pantallas de 600 px o más) se dibuja como un iPhone.
 */
export default function Device({ children }: { children: ReactNode }) {
  return (
    <div className="device">
      <div className="island" />
      <div className="sbar" aria-hidden="true">
        <span>9:41</span>
        <span className="sb-r">
          <i className="sig"><b /><b /><b /><b /></i>
          <i className="bat"><b /></i>
        </span>
      </div>
      <div className="screen">{children}</div>
      <div className="homebar"><i /></div>
    </div>
  );
}

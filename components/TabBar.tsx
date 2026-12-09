'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Icon from './Icon';
import type { IconName } from './Icon';

const TABS: { href: string; label: string; icon: IconName }[] = [
  { href: '/citas', label: 'Citas', icon: 'cal' },
  { href: '/pedidos', label: 'Pedidos', icon: 'box' },
  { href: '/clientes', label: 'Clientes', icon: 'users' },
  { href: '/ajustes', label: 'Ajustes', icon: 'gear' },
];

export default function TabBar() {
  const ruta = usePathname() ?? '';
  return (
    <nav className="tabbar">
      {TABS.map((t) => (
        <Link key={t.href} href={t.href} className={ruta.startsWith(t.href) ? 'tab on' : 'tab'}>
          <Icon name={t.icon} size={22} />
          <span>{t.label}</span>
        </Link>
      ))}
    </nav>
  );
}

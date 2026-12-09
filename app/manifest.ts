import type { MetadataRoute } from 'next';

/** Permite "Agregar a pantalla de inicio" y abrir la app a pantalla completa. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'AgendaMe',
    short_name: 'AgendaMe',
    description: 'Tus citas y pedidos, siempre en orden.',
    start_url: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#0E7C6B',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
  };
}

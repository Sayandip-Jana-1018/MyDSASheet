import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return { name: 'SJ DSA', short_name: 'SJ DSA', description: 'One sheet for any company', start_url: '/home', display: 'standalone', background_color: '#12081f', theme_color: '#12081f', icons: [{ src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' }, { src: '/icon-512.png', sizes: '512x512', type: 'image/png' }, { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }] };
}

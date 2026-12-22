import { UYGULAMA } from '../lib/kimlik';
import { yol } from '../lib/yol';

export const GET = () =>
  new Response(
    JSON.stringify({
      name: UYGULAMA.ad,
      short_name: UYGULAMA.ad,
      description: UYGULAMA.aciklama,
      lang: 'tr',
      start_url: yol(),
      scope: yol(),
      display: 'standalone',
      background_color: '#f6f8f1',
      theme_color: '#f6f8f1',
      // Android'de simgeye basılı tutunca çıkan kısa yollar.
      shortcuts: [
        { name: 'Alışveriş listesi', url: `${yol()}#alisveris` },
        { name: 'Mutfak', url: `${yol()}#mutfak` },
        { name: 'Ne yesem?', url: `${yol()}#oneri` },
      ],
      icons: [
        { src: yol('ikon-192.png'), sizes: '192x192', type: 'image/png', purpose: 'any' },
        { src: yol('ikon-512.png'), sizes: '512x512', type: 'image/png', purpose: 'any' },
        // Android daire ya da damla biçiminde keser; çizim güvenli alanda kalır.
        {
          src: yol('ikon-maske-512.png'),
          sizes: '512x512',
          type: 'image/png',
          purpose: 'maskable',
        },
      ],
    }),
    { headers: { 'Content-Type': 'application/manifest+json' } },
  );

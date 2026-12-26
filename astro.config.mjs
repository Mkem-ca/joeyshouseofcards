import { cp } from 'node:fs/promises';
import { defineConfig, envField, passthroughImageService } from 'astro/config';
import vercel from '@astrojs/vercel';
import { loadEnv } from 'vite';
import { conversion } from './src/lib/photos.ts';

const { DEV_HOST } = loadEnv('development', process.cwd(), 'DEV_');
const recorded = process.env.STORE === 'recorded';
const oldest = ['chrome100', 'edge100', 'firefox100', 'safari15'];
const withoutBlanks = {
  name: 'drawings-without-blanks',
  transform: (code, id) => (id.endsWith('.svg?raw') ? code.replace(/>(?:\\n|\s)+</g, '><') : undefined),
};
const pick = (process.env.PICK ?? '').split(',').filter(Boolean);

export default defineConfig({
  site: 'https://joeyshouseofcards.com',
  output: 'static',
  adapter: recorded ? undefined : vercel({ isr: { expiration: 15 * 60 }, imagesConfig: conversion }),
  build: { inlineStylesheets: 'always' },
  devToolbar: { enabled: false },
  image: { service: passthroughImageService() },
  server: { host: DEV_HOST || 'localhost', port: 4330 },
  env: {
    schema: {
      EBAY_APP_ID: envField.string({ context: 'server', access: 'secret', optional: true }),
      EBAY_CERT_ID: envField.string({ context: 'server', access: 'secret', optional: true }),
    },
  },
  vite: {
    plugins: [withoutBlanks],
    build: { target: oldest, cssTarget: oldest },
    define: {
      __RECORDED_STORE__: JSON.stringify(recorded),
      __RECORDED_PICK__: JSON.stringify(pick),
    },
  },
  integrations: [
    {
      name: 'live-home',
      hooks: {
        'astro:route:setup': ({ route }) => {
          if (route.component.endsWith('src/pages/index.astro')) route.prerender = recorded;
        },
        'astro:build:done': async ({ dir }) => {
          if (!recorded) return;
          await cp(new URL('./tests/recorded/photos/', import.meta.url), new URL('./recorded/', dir), { recursive: true });
        },
      },
    },
  ],
});

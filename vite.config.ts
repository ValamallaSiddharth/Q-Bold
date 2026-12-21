import { sites } from '@openai/sites-vite-plugin';
import tailwindcss from '@tailwindcss/postcss';
import vinext from 'vinext';
import { defineConfig, loadEnv } from 'vite';
import { fileURLToPath } from 'node:url';
import { existsSync } from 'node:fs';
import hostingConfig from './.openai/hosting.json' with { type: 'json' };

const SITE_CREATOR_PLACEHOLDER_DATABASE_ID =
  '00000000-0000-4000-8000-000000000000';

const { r2 } = hostingConfig;
const d1 = 'QBOLD_DB';

// macOS Seatbelt blocks FSEvents, so Codex previews need polling for HMR.
const isCodexSeatbeltSandbox = process.env.CODEX_SANDBOX === 'seatbelt';

const localBindingConfig = {
  main: 'vinext/server/app-router-entry',
  compatibility_flags: ['nodejs_compat'],
  d1_databases: d1
    ? [
        {
          binding: d1,
          database_name: 'site-creator-d1',
          database_id: process.env.QBOLD_D1_DATABASE_ID || SITE_CREATOR_PLACEHOLDER_DATABASE_ID,
        },
      ]
    : [],
  r2_buckets: r2
    ? [
        {
          binding: r2,
          bucket_name: 'site-creator-r2',
        },
      ]
    : [],
};

export default defineConfig(async ({ command, mode }) => {
  const localDevelopment = command === 'serve';
  if (localDevelopment) {
    Object.assign(process.env, loadEnv(mode, process.cwd(), ''));
    if (existsSync('.dev.vars')) process.loadEnvFile('.dev.vars');
  }
  // Keep Wrangler and Miniflare state project-local. These are non-secret tool
  // settings; application environment belongs in ignored `.env*` files.
  process.env.WRANGLER_WRITE_LOGS ??= 'false';
  process.env.WRANGLER_LOG_PATH ??= '.wrangler/logs';
  process.env.MINIFLARE_REGISTRY_PATH ??= '.wrangler/registry';

  // Wrangler snapshots its log path while the Cloudflare plugin is imported.
  const useCloudflare = !process.env.VERCEL;
  const cloudflarePlugin = localDevelopment || !useCloudflare ? [] : [(await import('@cloudflare/vite-plugin')).cloudflare({
    viteEnvironment: { name: 'rsc', childEnvironments: ['ssr'] },
    config: localBindingConfig,
  })];

  return {
    resolve: { alias: (localDevelopment || !useCloudflare) ? [{ find: 'cloudflare:workers', replacement: fileURLToPath(new URL('./lib/localBindings.ts', import.meta.url)) }] : [] },
    css: { postcss: { plugins: [tailwindcss()] } },
    server: {
      host: '127.0.0.1',
      port: 3000,
      ...(isCodexSeatbeltSandbox
        ? { watch: { useFsEvents: false, usePolling: true } }
        : {}),
    },
    plugins: [
      vinext(),
      sites(),
      ...cloudflarePlugin,
    ],
  };
});

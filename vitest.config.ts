import { configDefaults, defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./vitest.setup.ts'],
    // The Playwright specs are named `*.pw.ts` so Vitest's default include globs never see
    // them. This exclude is the second, independent guard: renaming one to `*.spec.ts` must
    // not drag a browser into `pnpm test`. `configDefaults.exclude` is spread back in so the
    // guard cannot itself drop `node_modules` and friends.
    //
    // `apps/finance`, `apps/tracker` and `apps/tournament` are workspaces with their own aliases and
    // environments, and run their suites by filter in CI's `test` job (Stories 3-5 to 3-7, DW-258).
    // Under this config `@` would name the Hub.
    //
    // `.claude/` holds git-ignored copies of reviewed third-party skills, some carrying test files of
    // their own, and none of them is this repository's suite (tooling work order 2026-12-03, § 3.2).
    exclude: [
      ...configDefaults.exclude,
      'tests/e2e/**',
      'apps/finance/**',
      'apps/tracker/**',
      'apps/tournament/**',
      '.claude/**',
    ],
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, 'apps/hub'),
    },
  },
});

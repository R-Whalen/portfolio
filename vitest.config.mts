import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

// Creating jsdom costs more than most of the tests it hosts, so files that never touch the DOM run in plain Node.
// Anything not listed here defaults to jsdom, which is slower but never wrong; a listed file that reaches for
// `document` fails loudly. Add a new pure test to the list when it has no DOM dependency.
const NODE_TESTS = [
  'scripts/**/*.test.mjs',
  'src/app/{robots,sitemap}.test.ts',
  'src/features/postcard/lib/!(parallax).test.ts',
  'src/features/profile/lib/*.test.ts',
  'src/shared/lib/build-info.test.ts',
]

export default defineConfig({
  plugins: [react()],
  resolve: { tsconfigPaths: true },
  test: {
    projects: [
      {
        extends: true,
        test: {
          name: 'node',
          environment: 'node',
          include: NODE_TESTS,
        },
      },
      {
        extends: true,
        test: {
          name: 'dom',
          environment: 'jsdom',
          setupFiles: ['src/test/setup.ts'],
          include: ['src/**/*.test.{ts,tsx}', 'scripts/**/*.test.{mjs,ts}'],
          exclude: [...NODE_TESTS, 'e2e/**', 'node_modules/**', '.next/**', 'design/**'],
        },
      },
    ],
    css: { modules: { classNameStrategy: 'non-scoped' } },
    restoreMocks: true,
    unstubGlobals: true,
    unstubEnvs: true,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'lcov'],
      include: ['src/**'],
      exclude: [
        'src/**/*.test.{ts,tsx}',
        'src/test/**',
        'src/**/*.d.ts',
        'src/**/*.scss',
        'src/features/postcard/components/Scene/plates/**',
        // Routing-only files and async server components: Vitest cannot render them, so e2e covers them.
        'src/app/layout.tsx',
        'src/app/page.tsx',
        'src/features/postcard/components/Postcard/Postcard.tsx',
        'src/features/postcard/components/PostcardBack/PostcardBack.tsx',
      ],
      // A regression floor set just under what the behaviour tests reach, not a target to chase.
      thresholds: { statements: 90, branches: 90, functions: 85, lines: 90 },
    },
  },
})

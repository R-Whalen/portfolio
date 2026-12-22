import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  resolve: { tsconfigPaths: true },
  test: {
    environment: 'jsdom',
    setupFiles: ['src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}', 'scripts/**/*.test.{mjs,ts}'],
    exclude: ['e2e/**', 'node_modules/**', '.next/**', 'design/**'],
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

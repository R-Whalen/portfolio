import nextVitals from 'eslint-config-next/core-web-vitals'
import nextTs from 'eslint-config-next/typescript'

// Layering: app -> features -> shared. Features are entered only through
// `@/features/<name>` (client-safe) or `@/features/<name>/server`.
const noDeepFeatureImports = {
  group: ['@/features/*/*', '!@/features/*/server'],
  message: 'Import a feature through its public API: @/features/<name> or @/features/<name>/server.',
}
const sharedMustStayBelow = [
  { group: ['@/features', '@/features/*', '@/app', '@/app/*'], message: 'shared must not import from features or app.' },
  { group: ['**/features/**', '**/app/**'], message: 'shared must not import from features or app.' },
]

const config = [
  ...nextVitals,
  ...nextTs,
  {
    files: ['src/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': ['error', { patterns: [noDeepFeatureImports] }],
    },
  },
  {
    files: ['src/shared/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': ['error', { patterns: [noDeepFeatureImports, ...sharedMustStayBelow] }],
    },
  },
  { ignores: ['design/**', 'coverage/**', '.next/**', 'out/**', 'build/**', 'next-env.d.ts'] },
]

export default config

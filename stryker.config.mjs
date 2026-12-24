// Mutation testing over the logic modules only: pure `lib/` code, hooks and the release validator's core.
// Components are covered by behaviour tests and Playwright; mutating JSX and styling would cost runtime for noise.
/** @type {import('@stryker-mutator/api/core').PartialStrykerOptions} */
const config = {
  testRunner: 'vitest',
  plugins: ['@stryker-mutator/vitest-runner'],
  vitest: { configFile: 'vitest.config.mts' },
  mutate: [
    'src/**/lib/**/*.ts',
    'src/**/hooks/**/*.ts',
    'scripts/lib/**/*.mjs',
    '!**/*.test.{ts,tsx,mjs}',
    // themeColorScript is built with Function.prototype.toString, which would serialise Stryker's own instrumentation
    // into the inline script and break it. The module is covered by behaviour tests; mutating it needs a source seam.
    '!src/shared/lib/theme-color.ts',
  ],
  // Last full run scored 97.5; the 13 survivors are equivalent mutants (no observable difference). The floor is that
  // score rounded down to the nearest 5, so a full local run fails loudly if the tests weaken.
  thresholds: { high: 95, low: 90, break: 95 },
  coverageAnalysis: 'perTest',
  incremental: true,
  incrementalFile: 'reports/stryker-incremental.json',
  reporters: ['clear-text', 'progress', 'html'],
  htmlReporter: { fileName: 'reports/mutation/index.html' },
  tempDirName: '.stryker-tmp',
  cleanTempDir: true,
}

export default config

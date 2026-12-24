#!/usr/bin/env node
// Runs the scene builder's unittest suite with whichever Python interpreter is installed:
// `python3` on Linux and macOS, `python` on Windows (where `python3` is often a Store stub that fails).
import { spawnSync } from 'node:child_process'

const interpreter = ['python3', 'python'].find(
  (cmd) => spawnSync(cmd, ['-c', 'import sys'], { stdio: 'ignore' }).status === 0,
)

if (!interpreter) {
  console.error('::error::No working python3 or python found on PATH.')
  process.exit(1)
}

const result = spawnSync(interpreter, ['-I', '-m', 'unittest', 'discover', '-s', 'scripts/scene'], { stdio: 'inherit' })
process.exit(result.status ?? 1)

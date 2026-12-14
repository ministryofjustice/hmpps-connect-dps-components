#!/usr/bin/env -S npx tsx
/* eslint-disable no-console */
import { type SpawnSyncReturns, execSync } from 'node:child_process'
import { resolve } from 'node:path'

console.info('→ Installing @ministryofjustice/hmpps-connect-dps-components')
execSync('npm install --save-prod @ministryofjustice/hmpps-connect-dps-components')

console.info('→ Applying patch')
const patchFile = resolve(__dirname, 'patch.diff')
try {
  execSync(`git apply ${patchFile}`, { encoding: 'utf8' })
} catch (error) {
  if (error && typeof error === 'object' && 'stderr' in error) {
    const spawnError = error as SpawnSyncReturns<string>
    console.error(spawnError.stderr)
    process.exit(spawnError.status || 1)
  } else {
    console.dir(error)
    process.exit(1)
  }
}

console.info('→ Connect DPS components have been installed')
console.info(
  'However, please consider whether you need the components for EVERY request; see README in hmpps-connect-dps-components.',
)
console.info(
  'Make sure to resolve merge conflicts and check the diff carefully (eg. for duplicate environment variables)',
)

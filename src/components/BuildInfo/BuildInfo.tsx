'use client'

import { useEffect } from 'react'
import type { BuildInfoData } from '@/lib/build-info'

// Guards against repeat logs on client navigation and dev StrictMode.
let logged = false

export default function BuildInfo({ version, commit, branch, env, builtAt }: BuildInfoData) {
  useEffect(() => {
    if (logged) return
    logged = true
    console.info(
      `%cRobert Whalen  v${version}%c\nbuild   ${commit} (${branch})\nenv     ${env}\nbuilt   ${builtAt}`,
      'color:#6ea8fe;font-weight:bold',
      '',
    )
  }, [version, commit, branch, env, builtAt])

  return null
}

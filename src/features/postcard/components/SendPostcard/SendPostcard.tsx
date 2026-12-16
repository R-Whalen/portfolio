'use client'

import { useEffect, useRef, useState } from 'react'
import styles from './SendPostcard.module.scss'

type SendPostcardProps = {
  url: string
  addressId: string
}

const SHARE = { title: 'A postcard from Rob Whalen', text: 'Perch Rock at dusk, from Rob Whalen.' }
const STATUS_MS = 3500

export function SendPostcard({ url, addressId }: SendPostcardProps) {
  const [status, setStatus] = useState('')
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const announce = (message: string) => {
    setStatus(message)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setStatus(''), STATUS_MS)
  }

  const selectAddress = () => {
    try {
      const element = document.getElementById(addressId)
      if (element) {
        const selection = window.getSelection()
        selection?.removeAllRanges()
        const range = document.createRange()
        range.selectNodeContents(element)
        selection?.addRange(range)
      }
    } catch {
    }
    announce('Address selected, ready to copy')
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      announce('Link copied')
    } catch {
      selectAddress()
    }
  }

  const send = async () => {
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ ...SHARE, url })
        return
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') return
      }
    }
    await copy()
  }

  return (
    <div className={styles.send}>
      <button type="button" className={styles.button} onClick={send}>
        Send this postcard
      </button>
      <span className={styles.status} role="status" aria-live="polite">
        {status}
      </span>
    </div>
  )
}

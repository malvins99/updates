'use client'

import { useEffect, useState } from 'react'

export default function AutoRefresh({ onRefresh }: any) {
  const [count, setCount] = useState(30)

  useEffect(() => {
    const interval = setInterval(() => {
      setCount((prev) => {
        if (prev <= 1) {
          onRefresh()
          return 30
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(interval)
  }, [])

  return (
    <p className="text-sm text-muted">Auto refresh: {count}s</p>
  )
}

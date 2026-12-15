'use client'

import {useEffect, useRef, useState} from 'react'
import {mount} from '@/companion/app.mjs'
import {getChatHistory, getTrust, sendMessage} from '@/services/api'
import {useUser} from '@/hooks/useUser'
import '@/companion/companion.css'
import '@/companion/studio.css'
import '@/companion/cast.css'
import '@/companion/album.css'
import '@/companion/horizon.css'

function Local() {
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => { if (root.current) return mount(root.current) }, [])
  return <div id="qingxi" ref={root} />
}

function Connected({offline}: {offline: () => void}) {
  const {userId, user, loading, error} = useUser()
  const root = useRef<HTMLDivElement>(null)
  const since = user?.created_at
  useEffect(() => {
    if (!root.current || !userId || loading || error) return
    return mount(root.current, {
      userId, since,
      history: () => getChatHistory(userId, 50),
      trust: () => getTrust(userId),
      send: (message, preferences) => sendMessage(userId, message, preferences)
    })
  }, [userId, since, loading, error])

  if (error || loading || !userId) return (
    <div id="qingxi" className="flex items-center justify-center">
      <section className="qx-paper">
        <h2>青矖 · Qingxi</h2>
        <p>{error || '正在连接青矖…'}</p>
        <div className="qx-controls">
          {error && <button className="qx-ghost" onClick={() => window.location.reload()}>重试</button>}
          <button className="qx-primary" onClick={offline}>使用独立本地存档</button>
        </div>
      </section>
    </div>
  )
  return <div id="qingxi" ref={root} />
}

export default function Page() {
  const [offline, setOffline] = useState(process.env.NEXT_PUBLIC_USE_MOCK === 'true')
  return offline ? <Local /> : <Connected offline={() => setOffline(true)} />
}

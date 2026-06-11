import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Badge, Dropdown, Spin } from 'antd'
import { BellOutlined } from '@ant-design/icons'
import {
  notificationService,
  type AppNotification,
} from '@/services/notificationService'

function timeAgo(iso: string): string {
  const then = new Date(iso).getTime()
  const seconds = Math.max(0, Math.floor((Date.now() - then) / 1000))
  if (seconds < 60) return 'just now'
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days}d ago`
  return new Date(iso).toLocaleDateString()
}

export default function NotificationBell() {
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [items, setItems] = useState<AppNotification[]>([])
  const [unread, setUnread] = useState(0)
  const pollRef = useRef<number | null>(null)

  const refreshCount = useCallback(async () => {
    try {
      setUnread(await notificationService.getUnreadCount())
    } catch {
      /* silent */
    }
  }, [])

  const loadList = useCallback(async () => {
    setLoading(true)
    try {
      const data = await notificationService.getMine(20)
      setItems(data)
      setUnread(data.filter(n => !n.isRead).length)
    } catch {
      /* silent */
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refreshCount()
    pollRef.current = window.setInterval(refreshCount, 10000)
    return () => {
      if (pollRef.current) window.clearInterval(pollRef.current)
    }
  }, [refreshCount])

  const handleOpenChange = (next: boolean) => {
    setOpen(next)
    if (next) loadList()
  }

  const handleClick = async (n: AppNotification) => {
    setOpen(false)
    if (!n.isRead) {
      try {
        await notificationService.markRead(n.id)
        setUnread(c => Math.max(0, c - 1))
        setItems(prev =>
          prev.map(it => (it.id === n.id ? { ...it, isRead: true } : it))
        )
      } catch {
        /* silent */
      }
    }
    if (n.actionUrl) navigate(n.actionUrl)
  }

  const handleMarkAll = async () => {
    try {
      await notificationService.markAllRead()
      setUnread(0)
      setItems(prev => prev.map(it => ({ ...it, isRead: true })))
    } catch {
      /* silent */
    }
  }

  const panel = (
    <div className="w-80 max-h-96 overflow-hidden flex flex-col rounded-lg bg-white text-slate-800 shadow-xl border border-slate-200">
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
        <span className="font-semibold text-sm">Notifications</span>
        {unread > 0 && (
          <button
            onClick={handleMarkAll}
            className="text-xs text-indigo-600 hover:text-indigo-800 font-medium"
          >
            Mark all read
          </button>
        )}
      </div>

      <div className="overflow-y-auto">
        {loading ? (
          <div className="flex items-center justify-center py-10">
            <Spin />
          </div>
        ) : items.length === 0 ? (
          <div className="px-4 py-10 text-center text-sm text-slate-400">
            You're all caught up.
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {items.map(n => (
              <li key={n.id}>
                <button
                  onClick={() => handleClick(n)}
                  className={`w-full text-left px-4 py-3 hover:bg-slate-50 transition flex gap-3 ${
                    n.isRead ? '' : 'bg-indigo-50/60'
                  }`}
                >
                  <span
                    className={`mt-1 w-2 h-2 rounded-full shrink-0 ${
                      n.isRead ? 'bg-transparent' : 'bg-indigo-500'
                    }`}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium text-slate-800 truncate">
                      {n.title}
                    </span>
                    <span className="block text-xs text-slate-500 line-clamp-2">
                      {n.message}
                    </span>
                    <span className="block text-[11px] text-slate-400 mt-0.5">
                      {timeAgo(n.createdAt)}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )

  return (
    <Dropdown
      open={open}
      onOpenChange={handleOpenChange}
      trigger={['click']}
      placement="bottomRight"
      dropdownRender={() => panel}
    >
      <button
        className="relative flex items-center justify-center w-10 h-10 rounded-md hover:bg-black/10 transition text-white"
        aria-label="Notifications"
      >
        <Badge count={unread} size="small" overflowCount={9}>
          <BellOutlined style={{ color: '#ffffff' }} className="text-xl" />
        </Badge>
      </button>
    </Dropdown>
  )
}

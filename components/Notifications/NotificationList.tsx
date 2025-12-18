'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'

interface Notification {
    id: string
    title: string
    message: string
    read: boolean
    createdAt: string
    task?: {
        id: string
        title: string
        column: {
            boardId: string
        }
    }
}

interface NotificationListProps {
    onClose: () => void
    onCountChange: (count: number) => void
}

export default function NotificationList({ onClose, onCountChange }: NotificationListProps) {
    const [notifications, setNotifications] = useState<Notification[]>([])
    const [loading, setLoading] = useState(true)
    const router = useRouter()

    useEffect(() => {
        fetchNotifications()
    }, [])

    const fetchNotifications = async () => {
        try {
            const res = await fetch('/api/notifications')
            if (res.ok) {
                const data = await res.json()
                setNotifications(data)
                onCountChange(data.length)
            }
        } catch (error) {
            console.error('Failed to fetch notifications:', error)
        } finally {
            setLoading(false)
        }
    }

    const markAsRead = async (id: string, boardId?: string) => {
        try {
            await fetch(`/api/notifications/${id}`, {
                method: 'PATCH'
            })

            setNotifications(prev => prev.filter(n => n.id !== id))
            onCountChange(notifications.length - 1)

            if (boardId) {
                router.push(`/boards/${boardId}`)
                onClose()
            }
        } catch (error) {
            console.error('Failed to mark as read:', error)
        }
    }

    const markAllAsRead = async () => {
        try {
            // Parallelize requests for better perceived performance, 
            // though a bulk update endpoint would be better if volume is high.
            await Promise.all(notifications.map(n =>
                fetch(`/api/notifications/${n.id}`, { method: 'PATCH' })
            ))
            setNotifications([])
            onCountChange(0)
        } catch (error) {
            console.error('Failed to mark all as read:', error)
        }
    }

    if (loading) {
        return <div className="p-4 text-center text-xs text-muted-foreground">Loading...</div>
    }

    if (notifications.length === 0) {
        return <div className="p-8 text-center text-sm text-muted-foreground">No new notifications</div>
    }

    return (
        <div className="flex flex-col max-h-[400px]">
            <div className="px-4 py-3 border-b flex justify-between items-center bg-muted/40">
                <h3 className="text-sm font-semibold">Notifications</h3>
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={markAllAsRead}
                    className="h-auto px-2 py-1 text-xs text-muted-foreground hover:text-primary"
                >
                    Mark all read
                </Button>
            </div>
            <div className="overflow-y-auto">
                {notifications.map((notification) => (
                    <div
                        key={notification.id}
                        className="p-3 border-b last:border-0 hover:bg-muted/50 transition-colors cursor-pointer"
                        onClick={() => markAsRead(notification.id, notification.task?.column.boardId)}
                    >
                        <div className="flex justify-between items-start gap-3">
                            <div className="flex-1 space-y-1">
                                <h4 className="text-sm font-medium leading-none">{notification.title}</h4>
                                <p className="text-sm text-muted-foreground line-clamp-2">{notification.message}</p>
                                <span className="text-xs text-muted-foreground/60">
                                    {new Date(notification.createdAt).toLocaleDateString()}
                                </span>
                            </div>
                            {!notification.read && (
                                <div className="w-2 h-2 rounded-full bg-primary flex-shrink-0 mt-1.5" />
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}

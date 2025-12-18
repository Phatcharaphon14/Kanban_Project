'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Pencil } from 'lucide-react'

interface Task {
    id: string
    title: string
    description: string | null
    order: number
    assignees: Array<{
        user: {
            id: string
            name: string | null
            email: string
        }
    }>
    tags: Array<{
        id: string
        name: string
        color: string
    }>
}

interface TaskCardProps {
    task: Task
    columnId: string
    onDragStart: () => void
    isDragging: boolean
}

export default function TaskCard({ task, columnId, onDragStart, isDragging }: TaskCardProps) {
    const router = useRouter()
    const [showDetails, setShowDetails] = useState(false)
    const [isEditing, setIsEditing] = useState(false)
    const [title, setTitle] = useState(task.title)
    const [description, setDescription] = useState(task.description || '')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    const handleUpdateTask = async (e: React.FormEvent) => {
        e.preventDefault()
        setError('')
        setLoading(true)

        try {
            const response = await fetch(`/api/tasks/${task.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    title,
                    description: description || null,
                    columnId
                })
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.error || 'Failed to update task')
            }

            setIsEditing(false)
            router.refresh()
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to update task')
        } finally {
            setLoading(false)
        }
    }

    const handleDeleteTask = async () => {
        if (!confirm('Are you sure you want to delete this task?')) return

        setLoading(true)
        try {
            const response = await fetch(`/api/tasks/${task.id}`, {
                method: 'DELETE'
            })

            if (response.ok) {
                router.refresh()
            }
        } catch (error) {
            console.error('Error deleting task:', error)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div
            draggable
            onDragStart={onDragStart}
            className={`group mb-2 touch-none ${isDragging ? 'opacity-50 rotate-3 scale-95' : ''}`}
        >
            <Card className="hover:shadow-md transition-all border-border relative">
                <div className="p-3">
                    {isEditing ? (
                        <form onSubmit={handleUpdateTask} className="space-y-2">
                            <Input
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                className="h-8 px-2 text-sm font-medium"
                                placeholder="Task title"
                                required
                                autoFocus
                            />
                            <Textarea
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                className="min-h-[60px] text-xs resize-none"
                                placeholder="Description (optional)"
                                rows={2}
                            />
                            <div className="flex justify-end gap-2">
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => {
                                        setIsEditing(false)
                                        setTitle(task.title)
                                        setDescription(task.description || '')
                                    }}
                                    className="h-7 text-xs"
                                >
                                    Cancel
                                </Button>
                                <Button
                                    type="submit"
                                    size="sm"
                                    disabled={loading}
                                    className="h-7 text-xs"
                                >
                                    Save
                                </Button>
                            </div>
                        </form>
                    ) : (
                        <>
                            <div className="flex justify-between items-start gap-2 mb-1.5">
                                <h4
                                    className="text-sm font-medium text-foreground leading-tight hover:text-primary cursor-pointer line-clamp-2"
                                    onClick={() => setShowDetails(!showDetails)}
                                >
                                    {task.title}
                                </h4>
                                <Button
                                    onClick={() => setIsEditing(true)}
                                    variant="ghost"
                                    size="icon"
                                    className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity shrink-0 -mt-1 -mr-1"
                                >
                                    <Pencil className="h-3.5 w-3.5 text-muted-foreground" />
                                </Button>
                            </div>

                            {task.description && (showDetails || task.description.length < 60) && (
                                <p
                                    className="text-xs text-muted-foreground mb-3 line-clamp-3 leading-relaxed cursor-pointer"
                                    onClick={() => setShowDetails(!showDetails)}
                                >
                                    {task.description}
                                </p>
                            )}

                            {(task.assignees.length > 0) && (
                                <div className="flex items-center justify-between mt-3 pt-2 border-t border-border/40">
                                    <div className="flex -space-x-1.5">
                                        {task.assignees.map((assignee) => (
                                            <Avatar key={assignee.user.id} className="h-5 w-5 border border-background">
                                                <AvatarFallback className="text-[9px] bg-secondary text-secondary-foreground font-bold">
                                                    {(assignee.user.name?.[0] || assignee.user.email[0]).toUpperCase()}
                                                </AvatarFallback>
                                            </Avatar>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </Card>
        </div>
    )
}
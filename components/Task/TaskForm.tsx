'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { X, Check } from 'lucide-react'

interface TaskFormProps {
    columnId: string
    onClose: () => void
}

interface User {
    id: string
    name: string | null
    email: string
}

export default function TaskForm({ columnId, onClose }: TaskFormProps) {
    const router = useRouter()
    const [title, setTitle] = useState('')
    const [description, setDescription] = useState('')
    const [assigneeIds, setAssigneeIds] = useState<string[]>([])
    const [availableUsers, setAvailableUsers] = useState<User[]>([])
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    useEffect(() => {
        fetch('/api/users')
            .then(res => res.json())
            .then(data => setAvailableUsers(data))
            .catch(() => { })
    }, [])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setError('')
        setLoading(true)

        try {
            const response = await fetch('/api/tasks', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    title,
                    description: description || null,
                    columnId,
                    assigneeIds,
                    tags: [] // Deprecated
                })
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.error || 'Failed to create task')
            }

            setTitle('')
            setDescription('')
            setAssigneeIds([])
            onClose()
            router.refresh()
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to create task')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="bg-card rounded-lg border border-border p-3 shadow-md animate-in fade-in zoom-in-95 duration-200">
            <div className="flex justify-between items-start mb-3">
                <h4 className="text-sm font-semibold text-foreground">New Task</h4>
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={onClose}
                    className="h-6 w-6 -mr-1"
                >
                    <X className="h-4 w-4" />
                </Button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-3">
                    <Input
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="What needs to be done?"
                        autoFocus
                        required
                        className="bg-background"
                    />

                    <Textarea
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Add details..."
                        rows={3}
                        className="resize-none bg-background min-h-[80px]"
                    />
                </div>

                <div>
                    <Label className="text-xs font-semibold text-muted-foreground mb-2 block uppercase tracking-wider">Assign to</Label>
                    <div className="flex flex-wrap gap-2">
                        {availableUsers.map((user) => (
                            <button
                                key={user.id}
                                type="button"
                                onClick={() => {
                                    if (assigneeIds.includes(user.id)) {
                                        setAssigneeIds(assigneeIds.filter(id => id !== user.id))
                                    } else {
                                        setAssigneeIds([...assigneeIds, user.id])
                                    }
                                }}
                                className={`h-8 px-3 rounded-full flex items-center gap-2 text-xs font-medium border transition-all ${assigneeIds.includes(user.id)
                                    ? 'bg-primary text-primary-foreground border-primary shadow-sm'
                                    : 'bg-muted/50 text-muted-foreground border-transparent hover:bg-muted hover:text-foreground'
                                    }`}
                            >
                                <Avatar className="h-5 w-5 border border-background">
                                    <AvatarFallback className="text-[9px] bg-background">
                                        {(user.name?.[0] || user.email[0]).toUpperCase()}
                                    </AvatarFallback>
                                </Avatar>
                                {user.name || user.email.split('@')[0]}
                            </button>
                        ))}
                        {availableUsers.length === 0 && <span className="text-xs text-muted-foreground italic">No members found</span>}
                    </div>
                </div>

                {error && (
                    <div className="text-xs text-destructive bg-destructive/10 p-2 rounded flex items-center gap-2">
                        <X className="h-4 w-4" />
                        {error}
                    </div>
                )}

                <div className="flex justify-end gap-2 pt-2 border-t border-border/50">
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={onClose}
                    >
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        size="sm"
                        disabled={loading || !title.trim()}
                    >
                        {loading ? 'Added...' : 'Add Task'}
                    </Button>
                </div>
            </form>
        </div>
    )
}
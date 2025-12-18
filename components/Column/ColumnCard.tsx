'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Trash2, Plus } from 'lucide-react'
import TaskList from '../Task/TaskList'
import TaskForm from '../Task/TaskForm'

interface Column {
    id: string
    name: string
    order: number
    tasks: Task[]
}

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

interface ColumnCardProps {
    column: Column
    onDragStart: (task: Task) => void
    draggedTask: Task | null
}

export default function ColumnCard({ column, onDragStart, draggedTask }: ColumnCardProps) {
    const router = useRouter()
    const [isEditing, setIsEditing] = useState(false)
    const [name, setName] = useState(column.name)
    const [showTaskForm, setShowTaskForm] = useState(false)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    const handleUpdateColumn = async (e: React.FormEvent) => {
        e.preventDefault()
        if (name === column.name) {
            setIsEditing(false)
            return
        }

        setLoading(true)
        setError('')

        try {
            const response = await fetch(`/api/columns/${column.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name })
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.error || 'Failed to update column')
            }

            setIsEditing(false)
            router.refresh()
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to update column')
        } finally {
            setLoading(false)
        }
    }

    const handleDeleteColumn = async () => {
        if (!confirm('Are you sure you want to delete this column and all its tasks?')) return

        setLoading(true)
        try {
            const response = await fetch(`/api/columns/${column.id}`, {
                method: 'DELETE'
            })

            if (response.ok) {
                router.refresh()
            }
        } catch (error) {
            console.error('Error deleting column:', error)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="w-80 flex-none bg-muted/30 rounded-xl border border-border/60 flex flex-col max-h-full snap-center group">
            <div className="p-3 flex items-center justify-between shrink-0 gap-2">
                {isEditing ? (
                    <form onSubmit={handleUpdateColumn} className="flex-1">
                        <Input
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="h-8 px-2 py-1 text-sm font-semibold"
                            autoFocus
                        />
                    </form>
                ) : (
                    <div className="flex items-center gap-2 overflow-hidden flex-1">
                        <h3
                            onClick={() => setIsEditing(true)}
                            className="font-semibold text-sm text-foreground truncate cursor-pointer hover:bg-background/50 px-2 py-1 rounded transition-colors"
                        >
                            {column.name}
                        </h3>
                        <span className="text-xs text-muted-foreground font-medium px-2 py-0.5 bg-background rounded-full border border-border/50">
                            {column.tasks.length}
                        </span>
                    </div>
                )}

                <div className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button
                        onClick={handleDeleteColumn}
                        disabled={loading}
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                    >
                        <Trash2 className="h-4 w-4" />
                    </Button>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto px-3 pb-3 custom-scrollbar min-h-[100px]">
                <TaskList
                    tasks={column.tasks}
                    columnId={column.id}
                    onDragStart={onDragStart}
                    draggedTask={draggedTask}
                />
            </div>

            <div className="p-3 pt-0 shrink-0">
                {showTaskForm ? (
                    <TaskForm
                        columnId={column.id}
                        onClose={() => setShowTaskForm(false)}
                    />
                ) : (
                    <Button
                        variant="ghost"
                        onClick={() => setShowTaskForm(true)}
                        className="w-full justify-start gap-2 text-muted-foreground hover:text-foreground hover:bg-background/80 border border-transparent hover:border-border/50 hover:shadow-sm"
                    >
                        <Plus className="h-4 w-4" />
                        Add Task
                    </Button>
                )}
            </div>
        </div>
    )
}
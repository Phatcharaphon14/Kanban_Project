'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import ColumnList from '../Column/ColumnList'
import ColumnForm from '../Column/ColumnForm'

interface Board {
    id: string
    name: string
    ownerId: string
}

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

interface KanbanBoardProps {
    board: Board
    columns: Column[]
}

export default function KanbanBoard({ board, columns }: KanbanBoardProps) {
    const router = useRouter()
    const [draggedTask, setDraggedTask] = useState<Task | null>(null)
    const [targetColumn, setTargetColumn] = useState<string | null>(null)

    const handleDragStart = (task: Task) => {
        setDraggedTask(task)
    }

    const handleDragOver = (e: React.DragEvent, columnId: string) => {
        e.preventDefault()
        setTargetColumn(columnId)
    }

    const handleDragEnd = async () => {
        if (!draggedTask || !targetColumn) {
            setDraggedTask(null)
            setTargetColumn(null)
            return
        }

        try {
            const response = await fetch('/api/tasks/reorder', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    taskId: draggedTask.id,
                    columnId: targetColumn,
                    newOrder: 0 // Will be placed at the top
                })
            })

            if (response.ok) {
                router.refresh()
            }
        } catch (error) {
            console.error('Error reordering task:', error)
        } finally {
            setDraggedTask(null)
            setTargetColumn(null)
        }
    }

    return (
        <div className="h-[calc(100vh-8rem)] flex flex-col">
            <div className="flex-none px-4 sm:px-6 py-4 flex items-center justify-between">
                <h2 className="text-sm font-medium text-muted-foreground">
                    {columns.reduce((acc, col) => acc + col.tasks.length, 0)} Tasks
                </h2>
                <ColumnForm boardId={board.id} />
            </div>

            <div
                className="flex-1 overflow-x-auto overflow-y-hidden px-4 sm:px-6 pb-4 flex items-start space-x-4 sm:space-x-6 snap-x snap-mandatory"
                onDragEnd={handleDragEnd}
            >
                <ColumnList
                    columns={columns}
                    onDragStart={handleDragStart}
                    onDragOver={handleDragOver}
                    draggedTask={draggedTask}
                />

                {columns.length === 0 && (
                    <div className="w-full flex justify-center py-20">
                        <div className="text-center">
                            <p className="text-muted-foreground mb-4">No columns yet</p>
                            <p className="text-sm text-muted-foreground/80">Add a column to start organizing your tasks</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}
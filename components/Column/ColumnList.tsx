'use client'

import ColumnCard from './ColumnCard'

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

interface ColumnListProps {
    columns: Column[]
    onDragStart: (task: Task) => void
    onDragOver: (e: React.DragEvent, columnId: string) => void
    draggedTask: Task | null
}

export default function ColumnList({
    columns,
    onDragStart,
    onDragOver,
    draggedTask
}: ColumnListProps) {
    return (
        <>
            {columns.map((column) => (
                <div
                    key={column.id}
                    onDragOver={(e) => onDragOver(e, column.id)}
                    className="flex-shrink-0 w-80"
                >
                    <ColumnCard
                        column={column}
                        onDragStart={onDragStart}
                        draggedTask={draggedTask}
                    />
                </div>
            ))}
        </>
    )
}
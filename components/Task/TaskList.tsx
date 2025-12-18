'use client'

import TaskCard from './TaskCard'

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

interface TaskListProps {
    tasks: Task[]
    columnId: string
    onDragStart: (task: Task) => void
    draggedTask: Task | null
}

export default function TaskList({ tasks, columnId, onDragStart, draggedTask }: TaskListProps) {
    return (
        <div className="space-y-3 min-h-[100px]">
            {tasks.map((task) => (
                <TaskCard
                    key={task.id}
                    task={task}
                    columnId={columnId}
                    onDragStart={() => onDragStart(task)}
                    isDragging={draggedTask?.id === task.id}
                />
            ))}

            {tasks.length === 0 && (
                <div className="text-center py-6 text-gray-500 text-sm">
                    No tasks yet
                </div>
            )}
        </div>
    )
}
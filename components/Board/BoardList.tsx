'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import BoardCard from './BoardCard'

interface Board {
    id: string
    name: string
    ownerId: string
    createdAt: Date
    owner: {
        id: string
        name: string | null
        email: string
    }
    members: Array<{
        user: {
            id: string
            name: string | null
            email: string
        }
    }>
    columns: Array<{ id: string; name: string; order: number }>
}

interface BoardListProps {
    boards: Board[]
    userId: string
}

export default function BoardList({ boards, userId }: BoardListProps) {
    const router = useRouter()
    const [loading, setLoading] = useState<string | null>(null)

    const handleDeleteBoard = async (boardId: string) => {
        if (!confirm('Are you sure you want to delete this board?')) return

        setLoading(boardId)
        try {
            const response = await fetch(`/api/boards/${boardId}`, {
                method: 'DELETE'
            })

            if (response.ok) {
                router.refresh()
            }
        } catch (error) {
            console.error('Error deleting board:', error)
        } finally {
            setLoading(null)
        }
    }

    if (boards.length === 0) {
        return (
            <div className="text-center py-20 border-2 border-dashed border-border rounded-lg bg-muted/30">
                <h3 className="text-lg font-medium text-foreground">No boards yet</h3>
                <p className="mt-2 text-sm text-muted-foreground">Create your first board to get started</p>
            </div>
        )
    }

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {boards.map((board) => (
                <BoardCard
                    key={board.id}
                    board={board}
                    onDelete={() => handleDeleteBoard(board.id)}
                    isLoading={loading === board.id}
                    isOwner={board.ownerId === userId}
                />
            ))}
        </div>
    )
}
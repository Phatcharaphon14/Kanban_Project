'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Pencil, Check, X, Trash2, UserPlus, MoreHorizontal } from 'lucide-react'
import InviteModal from './InviteModal'

interface User {
    id: string
    email: string
    name: string | null
}

interface Board {
    id: string
    name: string
    ownerId: string
    members: Array<{
        user: User
    }>
}

interface BoardHeaderProps {
    board: Board
    user: User
}

export default function BoardHeader({ board, user }: BoardHeaderProps) {
    const router = useRouter()
    const [isEditing, setIsEditing] = useState(false)
    const [showInviteModal, setShowInviteModal] = useState(false)
    const [name, setName] = useState(board.name)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    const isOwner = board.ownerId === user.id

    const handleUpdateBoard = async (e: React.FormEvent) => {
        e.preventDefault()
        if (name === board.name) {
            setIsEditing(false)
            return
        }

        setLoading(true)
        setError('')

        try {
            const response = await fetch(`/api/boards/${board.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name })
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.error || 'Failed to update board')
            }

            setIsEditing(false)
            router.refresh()
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to update board')
        } finally {
            setLoading(false)
        }
    }

    const handleDeleteBoard = async () => {
        if (!confirm('Are you sure you want to delete this board?')) return

        setLoading(true)
        try {
            const response = await fetch(`/api/boards/${board.id}`, {
                method: 'DELETE'
            })

            if (response.ok) {
                router.push('/boards')
                router.refresh()
            }
        } catch (error) {
            console.error('Error deleting board:', error)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b border-border sticky top-16 z-40">
            <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-4">
                <div className="flex items-center gap-4 flex-1 min-w-0">
                    {isEditing ? (
                        <form onSubmit={handleUpdateBoard} className="flex items-center gap-2 w-full max-w-sm">
                            <Input
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="h-9 font-semibold text-lg"
                                autoFocus
                            />
                            <div className="flex gap-1">
                                <Button
                                    type="submit"
                                    size="icon"
                                    variant="ghost"
                                    disabled={loading}
                                    className="h-9 w-9 text-green-600 hover:text-green-700 hover:bg-green-50"
                                >
                                    <Check className="h-4 w-4" />
                                </Button>
                                <Button
                                    type="button"
                                    size="icon"
                                    variant="ghost"
                                    onClick={() => {
                                        setName(board.name)
                                        setIsEditing(false)
                                    }}
                                    className="h-9 w-9 text-muted-foreground hover:text-foreground"
                                >
                                    <X className="h-4 w-4" />
                                </Button>
                            </div>
                        </form>
                    ) : (
                        <div className="flex items-center gap-2 group">
                            <h1 className="text-xl font-bold tracking-tight text-foreground truncate">{board.name}</h1>
                            {isOwner && (
                                <Button
                                    onClick={() => setIsEditing(true)}
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-foreground"
                                >
                                    <Pencil className="h-4 w-4" />
                                </Button>
                            )}
                        </div>
                    )}
                </div>

                <div className="flex items-center gap-2 sm:gap-4 shrink-0">
                    <div className="flex -space-x-2">
                        {board.members.slice(0, 3).map((member) => (
                            <Avatar key={member.user.id} className="border-2 border-background h-8 w-8">
                                <AvatarFallback className="text-[10px] bg-primary text-primary-foreground">
                                    {(member.user.name?.[0] || member.user.email[0]).toUpperCase()}
                                </AvatarFallback>
                            </Avatar>
                        ))}
                        {board.members.length > 3 && (
                            <div className="w-8 h-8 rounded-full bg-muted text-muted-foreground border-2 border-background flex items-center justify-center text-[10px] font-medium">
                                +{board.members.length - 3}
                            </div>
                        )}
                    </div>

                    {isOwner && (
                        <>
                            <div className="h-6 w-px bg-border mx-1" />
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setShowInviteModal(true)}
                                className="h-8 gap-2"
                            >
                                <UserPlus className="h-4 w-4" />
                                <span className="hidden sm:inline">Invite</span>
                            </Button>
                            <Button
                                variant="destructive"
                                size="icon"
                                onClick={handleDeleteBoard}
                                disabled={loading}
                                className="h-8 w-8"
                            >
                                <Trash2 className="h-4 w-4" />
                            </Button>
                        </>
                    )}
                </div>
            </div>
            {error && (
                <div className="w-full text-center bg-destructive/10 text-destructive text-xs py-1">
                    {error}
                </div>
            )}

            {showInviteModal && (
                <InviteModal
                    boardId={board.id}
                    onClose={() => setShowInviteModal(false)}
                />
            )}
        </div>
    )
}
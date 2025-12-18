'use client'

import Link from 'next/link'
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Trash2 } from 'lucide-react'

interface BoardCardProps {
    board: {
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
    }
    onDelete: () => void
    isLoading: boolean
    isOwner: boolean
}

export default function BoardCard({ board, onDelete, isLoading, isOwner }: BoardCardProps) {
    return (
        <Link href={`/boards/${board.id}`} className="block h-full">
            <Card className="h-full hover:shadow-md transition-all relative group">
                <CardHeader className="pb-2">
                    <CardTitle className="text-lg font-semibold tracking-tight transition-colors group-hover:text-primary">
                        {board.name}
                    </CardTitle>
                </CardHeader>
                <CardContent className="pb-2">
                    <div className="flex -space-x-2 overflow-hidden py-1">
                        {board.members.map((member) => (
                            <Avatar key={member.user.id} className="inline-block border-2 border-background h-8 w-8">
                                <AvatarFallback className="text-[10px] bg-primary text-primary-foreground">
                                    {(member.user.name?.[0] || member.user.email[0]).toUpperCase()}
                                </AvatarFallback>
                            </Avatar>
                        ))}
                    </div>
                </CardContent>
                <CardFooter className="pt-2">
                    <p className="text-xs text-muted-foreground">
                        {new Date(board.createdAt).toLocaleDateString()}
                    </p>
                </CardFooter>

                {isOwner && (
                    <div className="absolute top-2 right-2 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button
                            variant="ghost"
                            size="icon"
                            disabled={isLoading}
                            onClick={(e) => {
                                e.preventDefault()
                                e.stopPropagation()
                                onDelete()
                            }}
                            className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                        >
                            {isLoading ? (
                                <div className="h-4 w-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                            ) : (
                                <Trash2 className="h-4 w-4" />
                            )}
                        </Button>
                    </div>
                )}
            </Card>
        </Link>
    )
}
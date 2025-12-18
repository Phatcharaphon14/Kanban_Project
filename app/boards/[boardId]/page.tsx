import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/auth-utils'
import { prisma } from '@/lib/prisma'
import KanbanBoard from '@/components/Board/KanbanBoard'
import BoardHeader from '@/components/Board/BoardHeader'

interface BoardPageProps {
    params: Promise<{
        boardId: string
    }>
}

export default async function BoardPage({ params }: BoardPageProps) {
    const { boardId } = await params
    const user = await getCurrentUser()

    if (!user) {
        redirect('/login')
    }

    const board = await prisma.board.findUnique({
        where: { id: boardId },
        include: {
            owner: {
                select: { id: true, name: true, email: true }
            },
            members: {
                include: {
                    user: {
                        select: { id: true, name: true, email: true }
                    }
                }
            },
            columns: {
                orderBy: { order: 'asc' },
                include: {
                    tasks: {
                        orderBy: { order: 'asc' },
                        include: {
                            assignees: {
                                include: {
                                    user: {
                                        select: { id: true, name: true, email: true }
                                    }
                                }
                            },
                            tags: true
                        }
                    }
                }
            }
        }
    })

    if (!board) {
        redirect('/boards')
    }

    const isMember = board.ownerId === user.id ||
        board.members.some((member: { userId: string }) => member.userId === user.id)

    if (!isMember) {
        redirect('/boards')
    }

    // Transform user to match the expected User type in BoardHeader
    const userForHeader = {
        id: user.id as string,
        email: user.email as string,
        name: user.name ?? null
    }

    return (
        <div className="min-h-screen bg-gray-100">
            <BoardHeader board={board} user={userForHeader} />
            <div className="p-6">
                <KanbanBoard board={board} columns={board.columns} />
            </div>
        </div>
    )
}
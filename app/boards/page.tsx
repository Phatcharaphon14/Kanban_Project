import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/auth-utils'
import { prisma } from '@/lib/prisma'
import BoardList from '@/components/Board/BoardList'
import BoardForm from '@/components/Board/BoardForm'

export const dynamic = 'force-dynamic'

export default async function BoardsPage() {
    const user = await getCurrentUser()

    if (!user) {
        redirect('/login')
    }

    const boards = await prisma.board.findMany({
        where: {
            OR: [
                { ownerId: user.id },
                { members: { some: { userId: user.id } } }
            ]
        },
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
                orderBy: { order: 'asc' }
            }
        },
        orderBy: { createdAt: 'desc' }
    })

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold">My Boards</h1>
                    <p className="text-gray-600">Manage your Kanban boards</p>
                </div>
                <BoardForm />
            </div>

            <BoardList boards={boards} userId={user.id} />
        </div>
    )
}
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth-utils'

export async function POST(request: NextRequest) {
    try {
        const user = await getCurrentUser()

        if (!user) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            )
        }

        const { name, boardId } = await request.json()

        if (!name || !boardId) {
            return NextResponse.json(
                { error: 'Name and boardId are required' },
                { status: 400 }
            )
        }

        const board = await prisma.board.findUnique({
            where: { id: boardId },
            include: { members: true }
        })

        if (!board) {
            return NextResponse.json(
                { error: 'Board not found' },
                { status: 404 }
            )
        }

        const isMember = board.ownerId === user.id ||
            board.members.some((member: { userId: string }) => member.userId === user.id)

        if (!isMember) {
            return NextResponse.json(
                { error: 'Access denied' },
                { status: 403 }
            )
        }

        const lastColumn = await prisma.column.findFirst({
            where: { boardId },
            orderBy: { order: 'desc' }
        })

        const newOrder = lastColumn ? lastColumn.order + 1 : 0

        const column = await prisma.column.create({
            data: {
                name,
                boardId,
                order: newOrder
            },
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
        })

        return NextResponse.json(column, { status: 201 })
    } catch (error) {
        console.error('Create column error:', error)
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        )
    }
}
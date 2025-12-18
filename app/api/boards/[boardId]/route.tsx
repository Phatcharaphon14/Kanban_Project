import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth-utils'

interface RouteContext {
    params: Promise<{ boardId: string }>
}

export async function GET(
    request: NextRequest,
    context: RouteContext
) {
    try {
        const { boardId } = await context.params
        const user = await getCurrentUser()

        if (!user) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            )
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

        return NextResponse.json(board)
    } catch (error) {
        console.error('Get board error:', error)
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        )
    }
}

export async function PUT(
    request: NextRequest,
    context: RouteContext
) {
    try {
        const { boardId } = await context.params
        const user = await getCurrentUser()

        if (!user) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            )
        }

        const { name } = await request.json()

        const board = await prisma.board.findUnique({
            where: { id: boardId },
            include: {
                members: true
            }
        })

        if (!board) {
            return NextResponse.json(
                { error: 'Board not found' },
                { status: 404 }
            )
        }

        if (board.ownerId !== user.id) {
            return NextResponse.json(
                { error: 'Only the owner can edit the board' },
                { status: 403 }
            )
        }

        const updatedBoard = await prisma.board.update({
            where: { id: boardId },
            data: { name },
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
                }
            }
        })

        return NextResponse.json(updatedBoard)
    } catch (error) {
        console.error('Update board error:', error)
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        )
    }
}

export async function DELETE(
    request: NextRequest,
    context: RouteContext
) {
    try {
        const { boardId } = await context.params
        const user = await getCurrentUser()

        if (!user) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            )
        }

        const board = await prisma.board.findUnique({
            where: { id: boardId }
        })

        if (!board) {
            return NextResponse.json(
                { error: 'Board not found' },
                { status: 404 }
            )
        }

        if (board.ownerId !== user.id) {
            return NextResponse.json(
                { error: 'Only the owner can delete the board' },
                { status: 403 }
            )
        }

        await prisma.board.delete({
            where: { id: boardId }
        })

        return NextResponse.json({ message: 'Board deleted successfully' })
    } catch (error) {
        console.error('Delete board error:', error)
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        )
    }
}
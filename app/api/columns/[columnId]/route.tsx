import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth-utils'

interface RouteContext {
    params: Promise<{ columnId: string }>
}

export async function PUT(
    request: NextRequest,
    context: RouteContext
) {
    try {
        const { columnId } = await context.params
        const user = await getCurrentUser()

        if (!user) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            )
        }

        const { name } = await request.json()

        const column = await prisma.column.findUnique({
            where: { id: columnId },
            include: {
                board: {
                    include: { members: true }
                }
            }
        })

        if (!column) {
            return NextResponse.json(
                { error: 'Column not found' },
                { status: 404 }
            )
        }

        const isMember = column.board.ownerId === user.id ||
            column.board.members.some((member: { userId: string }) => member.userId === user.id)

        if (!isMember) {
            return NextResponse.json(
                { error: 'Access denied' },
                { status: 403 }
            )
        }

        const updatedColumn = await prisma.column.update({
            where: { id: columnId },
            data: { name },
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

        return NextResponse.json(updatedColumn)
    } catch (error) {
        console.error('Update column error:', error)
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
        const { columnId } = await context.params
        const user = await getCurrentUser()

        if (!user) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            )
        }

        const column = await prisma.column.findUnique({
            where: { id: columnId },
            include: {
                board: {
                    include: { members: true }
                },
                tasks: true
            }
        })

        if (!column) {
            return NextResponse.json(
                { error: 'Column not found' },
                { status: 404 }
            )
        }

        const isMember = column.board.ownerId === user.id ||
            column.board.members.some((member: { userId: string }) => member.userId === user.id)

        if (!isMember) {
            return NextResponse.json(
                { error: 'Access denied' },
                { status: 403 }
            )
        }

        // Delete all tasks in the column first
        await prisma.task.deleteMany({
            where: { columnId: columnId }
        })

        await prisma.column.delete({
            where: { id: columnId }
        })

        return NextResponse.json({ message: 'Column deleted successfully' })
    } catch (error) {
        console.error('Delete column error:', error)
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        )
    }
}
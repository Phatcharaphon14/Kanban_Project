import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth-utils'

export async function PUT(request: NextRequest) {
    try {
        const user = await getCurrentUser()

        if (!user) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            )
        }

        const { taskId, columnId, newOrder } = await request.json()

        const task = await prisma.task.findUnique({
            where: { id: taskId },
            include: {
                column: {
                    include: {
                        board: {
                            include: { members: true }
                        }
                    }
                }
            }
        })

        if (!task) {
            return NextResponse.json(
                { error: 'Task not found' },
                { status: 404 }
            )
        }

        const isMember = task.column.board.ownerId === user.id ||
            task.column.board.members.some((member: { userId: string }) => member.userId === user.id)

        if (!isMember) {
            return NextResponse.json(
                { error: 'Access denied' },
                { status: 403 }
            )
        }

        // If column changed, reorder tasks in old and new columns
        if (columnId && columnId !== task.columnId) {
            // Remove task from old column
            await prisma.task.updateMany({
                where: {
                    columnId: task.columnId,
                    order: { gt: task.order }
                },
                data: {
                    order: { decrement: 1 }
                }
            })

            // Make space in new column
            await prisma.task.updateMany({
                where: {
                    columnId: columnId,
                    order: { gte: newOrder }
                },
                data: {
                    order: { increment: 1 }
                }
            })

            // Update task
            await prisma.task.update({
                where: { id: taskId },
                data: {
                    columnId,
                    order: newOrder
                }
            })
        } else {
            // Reorder within same column
            if (newOrder > task.order) {
                // Moving down
                await prisma.task.updateMany({
                    where: {
                        columnId: task.columnId,
                        order: { gt: task.order, lte: newOrder }
                    },
                    data: {
                        order: { decrement: 1 }
                    }
                })
            } else {
                // Moving up
                await prisma.task.updateMany({
                    where: {
                        columnId: task.columnId,
                        order: { gte: newOrder, lt: task.order }
                    },
                    data: {
                        order: { increment: 1 }
                    }
                })
            }

            await prisma.task.update({
                where: { id: taskId },
                data: { order: newOrder }
            })
        }

        return NextResponse.json({ message: 'Task reordered successfully' })
    } catch (error) {
        console.error('Reorder task error:', error)
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        )
    }
}
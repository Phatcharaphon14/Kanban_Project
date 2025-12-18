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

        const { title, description, columnId, assigneeIds = [], tags = [] } = await request.json()

        if (!title || !columnId) {
            return NextResponse.json(
                { error: 'Title and columnId are required' },
                { status: 400 }
            )
        }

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

        const lastTask = await prisma.task.findFirst({
            where: { columnId },
            orderBy: { order: 'desc' }
        })

        const newOrder = lastTask ? lastTask.order + 1 : 0

        const task = await prisma.task.create({
            data: {
                title,
                description,
                columnId,
                order: newOrder,
                assignees: {
                    create: assigneeIds.map((userId: string) => ({
                        userId
                    }))
                },
                tags: {
                    create: tags.map((tag: { name: string; color: string }) => ({
                        name: tag.name,
                        color: tag.color
                    }))
                }
            },
            include: {
                assignees: {
                    include: {
                        user: {
                            select: { id: true, name: true, email: true }
                        }
                    }
                },
                tags: true,
                column: {
                    include: {
                        board: true
                    }
                }
            }
        })

        // Create notifications for assignees
        if (assigneeIds.length > 0) {
            await Promise.all(assigneeIds.map((userId: string) =>
                prisma.notification.create({
                    data: {
                        userId,
                        title: 'New Task Assignment',
                        message: `You have been assigned to task "${title}"`,
                        taskId: task.id
                    }
                })
            ))
        }

        return NextResponse.json(task, { status: 201 })
    } catch (error) {
        console.error('Create task error:', error)
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        )
    }
}
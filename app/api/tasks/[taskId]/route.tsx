import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth-utils'

interface RouteContext {
    params: Promise<{ taskId: string }>
}

export async function GET(
    request: NextRequest,
    context: RouteContext
) {
    try {
        const { taskId } = await context.params
        const user = await getCurrentUser()

        if (!user) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            )
        }

        const task = await prisma.task.findUnique({
            where: { id: taskId },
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

        return NextResponse.json(task)
    } catch (error) {
        console.error('Get task error:', error)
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
        const { taskId } = await context.params
        const user = await getCurrentUser()

        if (!user) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            )
        }

        const { title, description, columnId, assigneeIds, tags } = await request.json()

        const task = await prisma.task.findUnique({
            where: { id: taskId },
            include: {
                column: {
                    include: {
                        board: {
                            include: { members: true }
                        }
                    }
                },
                assignees: true,
                tags: true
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



        const updatedTask = await prisma.task.update({
            where: { id: taskId },
            data: {
                title: title ?? task.title,
                description: description ?? task.description,
                columnId: columnId ?? task.columnId,
                assignees: {
                    deleteMany: {},
                    create: assigneeIds?.map((userId: string) => ({
                        userId
                    })) || []
                },
                tags: {
                    deleteMany: {},
                    create: tags?.map((tag: { name: string; color: string }) => ({
                        name: tag.name,
                        color: tag.color
                    })) || []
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

        // Create notifications for NEW assignees
        if (assigneeIds && assigneeIds.length > 0) {
            const currentAssigneeIds = task.assignees.map((a: { userId: string }) => a.userId)
            const newAssignees = assigneeIds.filter((id: string) => !currentAssigneeIds.includes(id))

            if (newAssignees.length > 0) {
                await Promise.all(newAssignees.map((userId: string) =>
                    prisma.notification.create({
                        data: {
                            userId,
                            title: 'New Task Assignment',
                            message: `You have been assigned to task "${updatedTask.title}"`,
                            taskId: updatedTask.id
                        }
                    })
                ))
            }
        }

        return NextResponse.json(updatedTask)
    } catch (error) {
        console.error('Update task error:', error)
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
        const { taskId } = await context.params
        const user = await getCurrentUser()

        if (!user) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            )
        }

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

        await prisma.task.delete({
            where: { id: taskId }
        })

        return NextResponse.json({ message: 'Task deleted successfully' })
    } catch (error) {
        console.error('Delete task error:', error)
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        )
    }
}

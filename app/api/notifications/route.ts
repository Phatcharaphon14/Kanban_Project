import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { prisma } from "@/lib/prisma"
import { authOptions } from "@/lib/auth"

export async function GET() {
    try {
        const session = await getServerSession(authOptions)

        if (!session?.user?.email) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const user = await prisma.user.findUnique({
            where: { email: session.user.email }
        })

        if (!user) {
            return NextResponse.json({ error: "User not found" }, { status: 404 })
        }

        const notifications = await prisma.notification.findMany({
            where: {
                userId: user.id,
                read: false
            },
            orderBy: {
                createdAt: 'desc'
            },
            include: {
                task: {
                    select: {
                        title: true,
                        id: true,
                        column: {
                            select: {
                                boardId: true
                            }
                        }
                    }
                }
            }
        })

        return NextResponse.json(notifications)
    } catch (error) {
        console.error("Error fetching notifications:", error)
        return NextResponse.json({ error: "Failed to fetch notifications" }, { status: 500 })
    }
}

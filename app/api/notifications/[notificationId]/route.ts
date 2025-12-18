import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { prisma } from "@/lib/prisma"
import { authOptions } from "@/lib/auth"

export async function PATCH(
    req: Request,
    props: { params: Promise<{ notificationId: string }> }
) {
    const params = await props.params;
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

        const notification = await prisma.notification.findUnique({
            where: { id: params.notificationId }
        })

        if (!notification) {
            return NextResponse.json({ error: "Notification not found" }, { status: 404 })
        }

        if (notification.userId !== user.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 403 })
        }

        const updatedNotification = await prisma.notification.update({
            where: { id: params.notificationId },
            data: { read: true }
        })

        return NextResponse.json(updatedNotification)
    } catch (error) {
        console.error("Error updating notification:", error)
        return NextResponse.json({ error: "Failed to update notification" }, { status: 500 })
    }
}

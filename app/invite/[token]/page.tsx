import { redirect } from "next/navigation"
import { getServerSession } from "next-auth"
import { prisma } from "@/lib/prisma"
import { authOptions } from "@/lib/auth"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"

export default async function InvitePage(props: { params: Promise<{ token: string }> }) {
    const params = await props.params;
    const session = await getServerSession(authOptions)

    if (!session?.user?.email) {
        // Redirect to login with callback URL
        redirect(`/auth/login?callbackUrl=/invite/${params.token}`)
    }

    const invitation = await prisma.invitation.findUnique({
        where: { token: params.token },
        include: { board: true }
    })

    if (!invitation) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-background p-4">
                <Card className="max-w-md w-full">
                    <CardHeader className="text-center">
                        <CardTitle className="text-destructive">Invalid Invitation</CardTitle>
                    </CardHeader>
                    <CardContent className="text-center space-y-6">
                        <p className="text-muted-foreground">This invitation link is invalid or has expired.</p>
                        <Link href="/boards">
                            <Button>Go to Dashboard</Button>
                        </Link>
                    </CardContent>
                </Card>
            </div>
        )
    }

    if (invitation.expires < new Date()) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-background p-4">
                <Card className="max-w-md w-full">
                    <CardHeader className="text-center">
                        <CardTitle className="text-destructive">Expired Invitation</CardTitle>
                    </CardHeader>
                    <CardContent className="text-center space-y-6">
                        <p className="text-muted-foreground">This invitation link has expired.</p>
                        <Link href="/boards">
                            <Button>Go to Dashboard</Button>
                        </Link>
                    </CardContent>
                </Card>
            </div>
        )
    }

    // Check if user is the intended recipient (optional, but good for security if specified)
    // For this implementation, we'll allow the link to be used by the logged in user if emails match,
    // OR we could enforce that the logged in user MUST match the invite email.
    // Let's enforce email match for security as per schema unique constraint [boardId, email]

    if (invitation.email.toLowerCase() !== session.user.email.toLowerCase()) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-background p-4">
                <Card className="max-w-md w-full">
                    <CardHeader className="text-center">
                        <CardTitle className="text-destructive">Email Mismatch</CardTitle>
                    </CardHeader>
                    <CardContent className="text-center space-y-4">
                        <p className="text-muted-foreground">
                            This invitation was sent to <strong>{invitation.email}</strong>, but you are logged in as <strong>{session.user.email}</strong>.
                        </p>
                        <p className="text-sm text-muted-foreground">Please login with the correct account.</p>
                        <Link href="/api/auth/signout">
                            <Button variant="outline">Logout</Button>
                        </Link>
                    </CardContent>
                </Card>
            </div>
        )
    }

    // Add user to board
    await prisma.boardMember.upsert({
        where: {
            boardId_userId: {
                boardId: invitation.boardId,
                userId: (await prisma.user.findUniqueOrThrow({ where: { email: session.user.email } })).id
            }
        },
        update: {},
        create: {
            boardId: invitation.boardId,
            userId: (await prisma.user.findUniqueOrThrow({ where: { email: session.user.email } })).id,
            role: "MEMBER"
        }
    })

    // Notify board owner
    const board = await prisma.board.findUnique({
        where: { id: invitation.boardId },
        select: { ownerId: true, name: true }
    })

    if (board && board.ownerId !== (await prisma.user.findUniqueOrThrow({ where: { email: session.user.email } })).id) {
        await prisma.notification.create({
            data: {
                userId: board.ownerId,
                title: "New Board Member",
                message: `${session.user.name || session.user.email} has joined your board "${board.name}"`,
                read: false,
            }
        })
    }

    // Delete invitation
    await prisma.invitation.delete({
        where: { id: invitation.id }
    })

    redirect(`/boards/${invitation.boardId}`)
}

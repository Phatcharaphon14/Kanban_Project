import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { prisma } from "@/lib/prisma"
import { authOptions } from "@/lib/auth"
import crypto from "crypto"

export async function POST(
    req: Request,
    props: { params: Promise<{ boardId: string }> }
) {
    const params = await props.params;
    try {
        const session = await getServerSession(authOptions)

        if (!session?.user?.email) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const { email } = await req.json()

        if (!email) {
            return NextResponse.json({ error: "Email is required" }, { status: 400 })
        }

        const user = await prisma.user.findUnique({
            where: { email: session.user.email }
        })

        if (!user) {
            return NextResponse.json({ error: "User not found" }, { status: 404 })
        }

        const board = await prisma.board.findUnique({
            where: { id: params.boardId },
            include: { members: true }
        })

        if (!board) {
            return NextResponse.json({ error: "Board not found" }, { status: 404 })
        }

        // Only owner can invite (can be relaxed later)
        if (board.ownerId !== user.id) {
            return NextResponse.json({ error: "Only board owner can invite" }, { status: 403 })
        }

        // Check if already a member
        const existingMember = await prisma.boardMember.findFirst({
            where: {
                boardId: board.id,
                user: { email }
            }
        })

        if (existingMember) {
            return NextResponse.json({ error: "User is already a member" }, { status: 400 })
        }

        const token = crypto.randomBytes(32).toString("hex")
        const expires = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days

        // Create or update invitation
        // Using upsert based on [boardId, email] unique constraint
        const invitation = await prisma.invitation.upsert({
            where: {
                boardId_email: {
                    boardId: board.id,
                    email
                }
            },
            update: {
                token,
                expires
            },
            create: {
                boardId: board.id,
                email,
                token,
                expires
            }
        })

        const inviteLink = `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/invite/${invitation.token}`

        return NextResponse.json({ inviteLink })

    } catch (error) {
        console.error("Error creating invitation:", error)
        return NextResponse.json({ error: "Failed to create invitation" }, { status: 500 })
    }
}

import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { getToken } from "next-auth/jwt"

export async function middleware(request: NextRequest) {
    const token = await getToken({ req: request })

    // Paths that need authentication
    const protectedPaths = [
        "/boards",
        "/api/boards",
        "/api/columns",
        "/api/tasks",
    ]

    const isProtectedPath = protectedPaths.some(path =>
        request.nextUrl.pathname.startsWith(path)
    )

    if (isProtectedPath && !token) {
        const loginUrl = new URL("/auth/login", request.url)
        loginUrl.searchParams.set("callbackUrl", request.url)
        return NextResponse.redirect(loginUrl)
    }

    return NextResponse.next()
}

export const config = {
    matcher: [
        "/boards/:path*",
        "/api/boards/:path*",
        "/api/columns/:path*",
        "/api/tasks/:path*",
    ]
}
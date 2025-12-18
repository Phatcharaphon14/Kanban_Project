'use client'

import { useState } from 'react'
import { useSession, signOut } from 'next-auth/react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import NotificationList from './Notifications/NotificationList'
import { Button } from '@/components/ui/button'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Bell, Layout, LogOut, User } from 'lucide-react'

export default function Navbar() {
    const { data: session, status } = useSession()
    const router = useRouter()
    const [unreadCount, setUnreadCount] = useState(0)
    const [isNotificationOpen, setIsNotificationOpen] = useState(false)

    const handleLogout = async () => {
        await signOut({ redirect: false })
        router.push('/auth/login')
    }

    return (
        <nav className="bg-background border-b border-border sticky top-0 z-50">
            <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                <div className="flex items-center space-x-8">
                    <Link href="/" className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
                        <Layout className="w-6 h-6" />
                        Kanban
                    </Link>
                    {session?.user && (
                        <div className="flex space-x-4">
                            <Link href="/boards">
                                <Button variant="ghost" className="text-sm font-medium">
                                    Boards
                                </Button>
                            </Link>
                        </div>
                    )}
                </div>

                {status === 'loading' ? (
                    <div className="h-8 w-20 bg-muted rounded animate-pulse"></div>
                ) : session?.user ? (
                    <div className="flex items-center space-x-4">
                        <Popover open={isNotificationOpen} onOpenChange={setIsNotificationOpen}>
                            <PopoverTrigger asChild>
                                <Button variant="ghost" size="icon" className="relative">
                                    <Bell className="w-5 h-5" />
                                    {unreadCount > 0 && (
                                        <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-destructive rounded-full border-2 border-background"></span>
                                    )}
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-80 p-0" align="end">
                                <NotificationList
                                    onClose={() => setIsNotificationOpen(false)}
                                    onCountChange={setUnreadCount}
                                />
                            </PopoverContent>
                        </Popover>

                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                                    <Avatar className="h-8 w-8">
                                        <AvatarImage src="" alt={session.user.name || ''} />
                                        <AvatarFallback>
                                            {(session.user.name?.[0] || session.user.email?.[0] || 'U').toUpperCase()}
                                        </AvatarFallback>
                                    </Avatar>
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent className="w-56" align="end" forceMount>
                                <DropdownMenuLabel className="font-normal">
                                    <div className="flex flex-col space-y-1">
                                        <p className="text-sm font-medium leading-none">{session.user.name}</p>
                                        <p className="text-xs leading-none text-muted-foreground">
                                            {session.user.email}
                                        </p>
                                    </div>
                                </DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem onClick={handleLogout} className="text-destructive focus:text-destructive">
                                    <LogOut className="mr-2 h-4 w-4" />
                                    <span>Log out</span>
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                ) : (
                    <div className="flex items-center space-x-4">
                        <Link href="/auth/login">
                            <Button variant="ghost">Login</Button>
                        </Link>
                        <Link href="/auth/register">
                            <Button>Get Started</Button>
                        </Link>
                    </div>
                )}
            </div>
        </nav>
    )
}
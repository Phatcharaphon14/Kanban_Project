'use client'

import { useState } from 'react'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Copy, Check, Plus } from 'lucide-react'

interface InviteModalProps {
    boardId: string
    onClose: () => void
}

export default function InviteModal({ boardId, onClose }: InviteModalProps) {
    const [email, setEmail] = useState('')
    const [loading, setLoading] = useState(false)
    const [inviteLink, setInviteLink] = useState('')
    const [error, setError] = useState('')
    const [copied, setCopied] = useState(false)

    const handleInvite = async (e: React.FormEvent) => {
        e.preventDefault()
        setError('')
        setLoading(true)
        setInviteLink('')

        try {
            const response = await fetch(`/api/boards/${boardId}/invite`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email })
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.error || 'Failed to create invite')
            }

            setInviteLink(data.inviteLink)
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to create invite')
        } finally {
            setLoading(false)
        }
    }

    const copyToClipboard = () => {
        navigator.clipboard.writeText(inviteLink)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
    }

    return (
        <Dialog open={true} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Invite to Board</DialogTitle>
                    <DialogDescription>
                        Generate a secure invite link to share with your team.
                    </DialogDescription>
                </DialogHeader>

                {!inviteLink ? (
                    <form onSubmit={handleInvite} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="email">Email Address</Label>
                            <Input
                                id="email"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="colleague@example.com"
                                required
                                autoFocus
                            />
                            <p className="text-xs text-muted-foreground">
                                Enter an email to generate a secure invite link.
                            </p>
                        </div>

                        {error && (
                            <div className="text-sm text-destructive bg-destructive/10 p-2 rounded">{error}</div>
                        )}

                        <Button type="submit" className="w-full" disabled={loading || !email.trim()}>
                            {loading ? 'Generating Link...' : 'Generate Invite Link'}
                        </Button>
                    </form>
                ) : (
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label>Invite Link Generated</Label>
                            <div className="flex items-center space-x-2">
                                <Input
                                    readOnly
                                    value={inviteLink}
                                    className="flex-1 bg-muted"
                                />
                                <Button size="icon" onClick={copyToClipboard}>
                                    {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                                </Button>
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Share this link with <strong>{email}</strong>. It expires in 7 days.
                            </p>
                        </div>

                        <Button
                            variant="outline"
                            className="w-full"
                            onClick={() => {
                                setInviteLink('')
                                setEmail('')
                            }}
                        >
                            Invite Another
                        </Button>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    )
}

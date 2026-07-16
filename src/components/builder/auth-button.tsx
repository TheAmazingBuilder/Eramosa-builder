/**
 * AuthButton — Sign in / Sign out button + dialog.
 *
 * - When Supabase is configured: shows a "Sign in with GitHub" button that
 *   triggers OAuth via `useAuth().signInWithGitHub()`.
 * - When only local Prisma/SQLite auth is available: shows a "Sign in"
 *   button that opens a dialog with email/password fields and a toggle
 *   between Login and Register modes.
 * - When signed in: shows the avatar + dropdown with "Sign out".
 */
'use client'
import * as React from 'react'
import { Github, LogOut, Loader2, LogIn, Mail, Lock, User as UserIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent,
  DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
  DialogDescription, DialogFooter,
} from '@/components/ui/dialog'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { isSupabaseConfigured } from '@/lib/builder/supabase-client'
import { useAuth } from '@/lib/builder/use-auth'
import { toast } from 'sonner'

export function AuthButton() {
  const { user, loading, signInWithGitHub, signOut, isSupabaseMode } = useAuth()
  const [localOpen, setLocalOpen] = React.useState(false)

  // Loading state
  if (loading) {
    return (
      <div className="grid h-8 w-8 place-items-center rounded-md" aria-hidden>
        <Loader2 className="h-3.5 w-3.5 animate-spin text-muted-foreground" />
      </div>
    )
  }

  // Signed in — show avatar + dropdown
  if (user) {
    return (
      <>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="ml-1 flex items-center gap-1.5 rounded-full p-0.5 pr-2 transition hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-label="Account menu"
            >
              <Avatar className="h-7 w-7 border border-border">
                <AvatarImage src={user.avatarUrl ?? undefined} alt={user.name ?? user.email} />
                <AvatarFallback className="text-[10px]">
                  {(user.name ?? user.email).charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <span className="hidden max-w-[8rem] truncate text-xs font-medium sm:inline">
                {user.username ?? user.name ?? user.email.split('@')[0]}
              </span>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel className="flex flex-col gap-0.5">
              <span className="truncate text-sm font-medium">{user.name ?? 'Account'}</span>
              <span className="truncate text-[11px] font-normal text-muted-foreground">{user.email}</span>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              className="gap-2 text-rose-600 focus:text-rose-700 dark:text-rose-400"
              onClick={async () => {
                try {
                  await signOut()
                  toast.success('Signed out')
                } catch {
                  toast.error('Sign out failed')
                }
              }}
            >
              <LogOut className="h-4 w-4" />
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </>
    )
  }

  // Signed out — Supabase mode: GitHub OAuth button
  if (isSupabaseMode) {
    return (
      <Button
        variant="outline"
        size="sm"
        className="h-8 gap-1.5 px-2.5 text-xs"
        onClick={() => signInWithGitHub()}
      >
        <Github className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">Sign in with GitHub</span>
        <span className="sm:hidden">Sign in</span>
      </Button>
    )
  }

  // Signed out — local mode: open email/password dialog
  return (
    <>
      <Button
        variant="outline"
        size="sm"
        className="h-8 gap-1.5 px-2.5 text-xs"
        onClick={() => setLocalOpen(true)}
      >
        <LogIn className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">Sign in</span>
        <span className="sm:hidden">Sign in</span>
      </Button>
      <LocalAuthDialog open={localOpen} onOpenChange={setLocalOpen} />
    </>
  )
}

/* ── Local email/password auth dialog ──────────────────────────────── */

function LocalAuthDialog({
  open, onOpenChange,
}: {
  open: boolean
  onOpenChange: (v: boolean) => void
}) {
  const { signInWithEmail, registerWithEmail } = useAuth()
  const [mode, setMode] = React.useState<'login' | 'register'>('login')
  const [email, setEmail] = React.useState('')
  const [password, setPassword] = React.useState('')
  const [name, setName] = React.useState('')
  const [busy, setBusy] = React.useState(false)

  const reset = () => { setEmail(''); setPassword(''); setName(''); setMode('login') }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (busy) return
    setBusy(true)
    try {
      if (mode === 'login') {
        await signInWithEmail(email.trim(), password)
        toast.success('Welcome back!')
      } else {
        await registerWithEmail(email.trim(), password, name.trim() || undefined)
        toast.success('Account created!')
      }
      reset()
      onOpenChange(false)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Authentication failed.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={(v) => { onOpenChange(v); if (!v) reset() }}>
      <DialogContent className="max-w-md p-0 shadow-2xl">
        <DialogHeader className="border-b border-border px-6 pb-4 pt-6">
          <DialogTitle className="text-lg">
            {mode === 'login' ? 'Sign in to Eramosa' : 'Create your Eramosa account'}
          </DialogTitle>
          <DialogDescription className="text-xs">
            {mode === 'login'
              ? 'Sign in to post comments, like profiles, vote on features, and join events.'
              : 'Create an account to participate in the Eramosa community.'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-3 px-6 py-4">
          {mode === 'register' && (
            <div className="space-y-1.5">
              <Label htmlFor="la-name" className="text-xs">Display name</Label>
              <div className="relative">
                <UserIcon className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="la-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ada Lovelace"
                  className="h-9 pl-8 text-sm"
                />
              </div>
            </div>
          )}
          <div className="space-y-1.5">
            <Label htmlFor="la-email" className="text-xs">Email</Label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="la-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="h-9 pl-8 text-sm"
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="la-password" className="text-xs">
              Password <span className="text-muted-foreground">({mode === 'register' ? 'min 6 chars' : 'required'})</span>
            </Label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="la-password"
                type="password"
                required
                minLength={mode === 'register' ? 6 : undefined}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="h-9 pl-8 text-sm"
              />
            </div>
          </div>
          <DialogFooter className="gap-2 pt-2">
            <Button
              type="button"
              variant="link"
              size="sm"
              className="mr-auto px-0 text-xs"
              onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
            >
              {mode === 'login'
                ? "Don't have an account? Register"
                : 'Already have an account? Sign in'}
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm" disabled={busy} className="gap-1.5">
              {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {mode === 'login' ? 'Sign in' : 'Create account'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

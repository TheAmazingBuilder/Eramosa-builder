'use client'

import * as React from 'react'
import { MoreHorizontal, Code2, Code, Globe, GitCommit, Bot, Users, MessageCircle, Crown, FlaskConical, PlayCircle, Keyboard } from 'lucide-react'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuTrigger, DropdownMenuSeparator, DropdownMenuLabel,
} from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'
import { CustomCssDialog } from './custom-css-dialog'
import { EmbedCodeDialog } from './embed-code-dialog'
import { CustomDomainDialog } from './custom-domain-dialog'
import { ChangelogDialog } from './changelog-dialog'
import { AiSettingsDialog } from './ai-settings-dialog'
import { GalleryDialog } from './gallery-dialog'
import { CommentsDialog } from './comments-dialog'
import { ReadmeOfWeekDialog } from './readme-of-week-dialog'
import { SampleDataButton } from './sample-data-button'
import { VideoTutorialsDialog } from './video-tutorials-dialog'
import { ShortcutsDialog } from './shortcuts-dialog'

export function MoreToolsMenu() {
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="h-8 w-8" title="More tools">
            <MoreHorizontal className="h-3.5 w-3.5" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuLabel className="text-[10px] uppercase tracking-wider text-muted-foreground">
            Power features
          </DropdownMenuLabel>
          <DropdownMenuItem asChild>
            <div className="w-full"><CustomCssDialog /></div>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <div className="w-full"><EmbedCodeDialog /></div>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <div className="w-full"><CustomDomainDialog /></div>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <div className="w-full"><ChangelogDialog /></div>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <div className="w-full"><AiSettingsDialog /></div>
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          <DropdownMenuLabel className="text-[10px] uppercase tracking-wider text-muted-foreground">
            Community
          </DropdownMenuLabel>
          <DropdownMenuItem asChild>
            <div className="w-full"><GalleryDialog /></div>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <div className="w-full"><CommentsDialog /></div>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <div className="w-full"><ReadmeOfWeekDialog /></div>
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          <DropdownMenuLabel className="text-[10px] uppercase tracking-wider text-muted-foreground">
            Help & onboarding
          </DropdownMenuLabel>
          <DropdownMenuItem asChild>
            <div className="w-full"><SampleDataButton /></div>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <div className="w-full"><VideoTutorialsDialog /></div>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <div className="w-full"><ShortcutsDialog /></div>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Render all dialogs (they manage their own open state) */}
      <CustomCssDialog />
      <EmbedCodeDialog />
      <CustomDomainDialog />
      <ChangelogDialog />
      <AiSettingsDialog />
      <GalleryDialog />
      <CommentsDialog />
      <ReadmeOfWeekDialog />
      <VideoTutorialsDialog />
      <ShortcutsDialog />
    </>
  )
}

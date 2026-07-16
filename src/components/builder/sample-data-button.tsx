'use client'

/**
 * SampleDataButton — load a curated demo profile into the builder.
 *
 * Shows a confirm dialog first (so the user doesn't blow away their work),
 * then calls `loadPreset` with the demo data.
 */
import * as React from 'react'
import { FlaskConical, Loader2, AlertTriangle } from 'lucide-react'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import {
  useBuilder, type BuilderState,
} from '@/lib/builder/builder-store'
import { toast } from 'sonner'
import {
  Tooltip, TooltipTrigger, TooltipContent, TooltipProvider,
} from '@/components/ui/tooltip'

/** The demo profile — a polished, realistic example. */
const DEMO_DATA: Partial<BuilderState> = {
  username: 'jane-dev',
  greeting: "Hi 👋, I'm",
  tagline: 'I build delightful developer tools',
  tagline2: 'Turning complex problems into elegant code',
  headlineColor: '#2f81f7',
  bio: 'Staff engineer who loves clean APIs, fast feedback loops, and good coffee. I build developer tools for the open web and write about what I learn along the way. Currently exploring the edges of AI-assisted dev workflows.',
  aboutFacts: [
    { id: 'working', icon: '🔭', label: 'Currently working on', value: 'an open-source AI pair-programming toolkit' },
    { id: 'learning', icon: '🌱', label: 'Currently learning', value: 'distributed systems and Rust' },
    { id: 'collab', icon: '👯', label: 'Looking to collaborate on', value: 'developer tooling & DX improvements' },
    { id: 'help', icon: '🤔', label: 'Looking for help with', value: 'scaling real-time infrastructure' },
    { id: 'ask', icon: '💬', label: 'Ask me about', value: 'TypeScript, React, and API design' },
    { id: 'pronouns', icon: '😄', label: 'Pronouns', value: 'she/her' },
    { id: 'fun', icon: '⚡', label: 'Fun fact', value: 'I once shipped a feature from a mountain top' },
    { id: 'portfolio', icon: '📫', label: 'Portfolio', value: 'jane.dev' },
  ],
  selectedTech: ['TypeScript', 'React', 'Next.js', 'Node.js', 'Tailwind CSS', 'Python', 'Rust', 'PostgreSQL'],
  stackLayout: 'centered',
  socials: [
    { id: 'github', platform: 'GitHub', value: 'jane-dev' },
    { id: 'twitter', platform: 'Twitter / X', value: 'jane_dev' },
    { id: 'linkedin', platform: 'LinkedIn', value: 'jane-dev' },
  ],
  accentColor: '#1d4ed8',
  banner: {
    title: 'Hi, I make things',
    subtitle: 'Welcome to my corner of the web',
    fontSize: 28,
    subtitleFontSize: 16,
    fontFamily: 'sans',
    bold: true,
    italic: false,
    underline: false,
    strikethrough: false,
    align: 'center',
    textStyle: 'h1',
    textColor: '#ffffff',
    subtitleColor: '#e6edf3',
    bgColor: '#0d1117',
    bgOpacity: 100,
    borderWidth: 0,
    borderColor: '#30363d',
    borderRadius: 12,
    imageUrl: '',
    imageOpacity: 100,
    textCase: 'none',
    letterSpacing: 0,
    lineHeight: 1.4,
    pattern: 'none',
    customFontFamily: '',
  },
  mood: 'studio',
  languages: ['en'],
  career: {
    currentRole: 'Staff Engineer',
    company: 'Acme Corp',
    location: 'San Francisco, CA',
    openTo: 'Advising, speaking, interesting side projects',
    yearsExperience: 9,
    resumeUrl: '',
  },
  careerEnabled: true,
}

export function SampleDataButton() {
  const loadPreset = useBuilder((s) => s.loadPreset)
  const [loading, setLoading] = React.useState(false)

  const handleLoad = () => {
    setLoading(true)
    // Tiny delay so the spinner is visible + feels deliberate.
    setTimeout(() => {
      loadPreset(DEMO_DATA)
      setLoading(false)
      toast.success('Sample data loaded', {
        description: 'Meet jane-dev — a curated demo profile. Edit anything!',
      })
    }, 350)
  }

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                aria-label="Load sample data"
                disabled={loading}
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <FlaskConical className="h-4 w-4" />
                )}
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-amber-500" />
                  Load sample data?
                </AlertDialogTitle>
                <AlertDialogDescription>
                  This replaces your current builder state with a curated demo
                  profile — <span className="font-medium text-foreground">@jane-dev</span>, a staff
                  engineer with 8 technologies, 3 social links, a customized banner, and an enabled
                  career section.
                  <br />
                  <br />
                  You can undo this with <kbd className="rounded border border-border bg-muted px-1 font-mono text-[10px]">⌘Z</kbd>.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={(e) => {
                    e.preventDefault()
                    handleLoad()
                  }}
                  className="gap-1.5"
                >
                  <FlaskConical className="h-3.5 w-3.5" />
                  Load sample
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </TooltipTrigger>
        <TooltipContent>Load sample data</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}

export default SampleDataButton

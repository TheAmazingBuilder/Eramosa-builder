'use client'

import * as React from 'react'
import { motion } from 'framer-motion'
import {
  DndContext, closestCenter, KeyboardSensor, PointerSensor,
  useSensor, useSensors, DragEndEvent,
} from '@dnd-kit/core'
import {
  arrayMove, SortableContext, sortableKeyboardCoordinates,
  useSortable, verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { GripVertical, FileText } from 'lucide-react'
import { useBuilder, AboutFact } from '@/lib/builder/builder-store'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.04, delayChildren: 0.05 } },
}
const item = {
  hidden: { opacity: 0, y: 8 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3 } },
}

function SortableRow({ fact }: { fact: AboutFact }) {
  const updateAboutFact = useBuilder((s) => s.updateAboutFact)
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: fact.id })

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 20 : 1,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`group flex items-start gap-3 rounded-xl border border-border bg-card p-3 shadow-sm transition hover:border-primary/40 ${
        isDragging ? 'shadow-xl ring-2 ring-primary/30' : ''
      }`}
    >
      <button
        type="button"
        className="mt-2.5 cursor-grab touch-none rounded-md p-1 text-muted-foreground transition hover:bg-muted hover:text-foreground active:cursor-grabbing"
        aria-label="Drag to reorder"
        title="Drag to reorder"
        {...attributes}
        {...listeners}
      >
        <GripVertical className="h-4 w-4" />
      </button>
      <div className="flex-1 space-y-1.5">
        <Label className="flex items-center gap-1.5 text-xs font-medium">
          <span className="text-base leading-none">{fact.icon}</span>
          {fact.label}
          <span className="font-normal text-muted-foreground">— optional</span>
        </Label>
        <input
          value={fact.value}
          onChange={(e) => updateAboutFact(fact.id, e.target.value)}
          placeholder={placeholderFor(fact.id)}
          className="h-9 w-full rounded-lg border border-border bg-background px-3 text-sm shadow-sm transition focus:border-primary/50 focus:outline-none focus:ring-4 focus:ring-primary/10"
        />
      </div>
    </div>
  )
}

function placeholderFor(id: string): string {
  switch (id) {
    case 'working': return 'a real-time collaboration engine'
    case 'learning': return 'Rust and distributed systems'
    case 'collab': return 'open-source developer tools'
    case 'help': return 'scaling WebSocket infrastructure'
    case 'ask': return 'React, Node.js, API design'
    case 'pronouns': return 'she/her'
    case 'fun': return 'I once debugged from a mountaintop'
    case 'portfolio': return 'https://your-portfolio.dev'
    default: return ''
  }
}

export function StepAbout() {
  const bio = useBuilder((s) => s.bio)
  const aboutFacts = useBuilder((s) => s.aboutFacts)
  const set = useBuilder((s) => s.set)
  const reorderAboutFacts = useBuilder((s) => s.reorderAboutFacts)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  const handleDragEnd = (e: DragEndEvent) => {
    const { active, over } = e
    if (!over || active.id === over.id) return
    const from = aboutFacts.findIndex((f) => f.id === active.id)
    const to = aboutFacts.findIndex((f) => f.id === over.id)
    if (from < 0 || to < 0) return
    reorderAboutFacts(from, to)
  }

  const filledCount = aboutFacts.filter((f) => f.value.trim()).length

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="space-y-6"
    >
      <motion.div variants={item} className="space-y-2">
        <div className="flex items-center gap-2">
          <div className="grid h-7 w-7 place-items-center rounded-lg bg-primary/10 text-primary">
            <FileText className="h-3.5 w-3.5" />
          </div>
          <h2 className="text-xl font-semibold tracking-tight">About you</h2>
        </div>
        <p className="text-sm text-muted-foreground">
          A short intro, plus optional lines. Drag the <GripVertical className="inline h-3 w-3 align-text-bottom" /> handle to reorder how they appear.
        </p>
      </motion.div>

      <motion.div variants={item} className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="f_bio" className="text-xs font-medium">Bio</Label>
          <span className="font-mono text-[10px] text-muted-foreground">
            {bio.length} chars
          </span>
        </div>
        <Textarea
          id="f_bio"
          value={bio}
          onChange={(e) => set('bio', e.target.value)}
          placeholder="Software engineer who loves clean APIs, fast feedback loops, and good coffee. I build things for the web and write about what I learn."
          rows={4}
          className="resize-none rounded-xl shadow-sm"
        />
      </motion.div>

      <motion.div variants={item} className="space-y-3">
        <div className="flex items-center justify-between">
          <Label className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            Quick facts
            <span className="rounded-full bg-muted px-1.5 py-0.5 font-mono text-[9px] text-foreground">
              {filledCount}/{aboutFacts.length} filled
            </span>
          </Label>
          <span className="text-[10px] text-muted-foreground">drag to reorder</span>
        </div>
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext items={aboutFacts.map((f) => f.id)} strategy={verticalListSortingStrategy}>
            <div className="space-y-2">
              {aboutFacts.map((fact) => (
                <SortableRow key={fact.id} fact={fact} />
              ))}
            </div>
          </SortableContext>
        </DndContext>
        <p className="pt-1 text-xs text-muted-foreground">
          Empty lines are automatically hidden from the README.
        </p>
      </motion.div>
    </motion.div>
  )
}

'use client'

/**
 * StepCareer — Hire me (toggle + message textarea + email input) + Resume URL
 * input + Newsletter (URL + name inputs).
 *
 * A single enable toggle at the top controls the whole step.
 */
import * as React from 'react'
import { motion } from 'framer-motion'
import { Briefcase, Mail, FileText, Newspaper, Check } from 'lucide-react'
import {
  useBuilder,
  type CareerConfig,
} from '@/lib/builder/builder-store'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { container, item, SubSection } from './_subsection'

export function StepCareer() {
  const career = useBuilder((s) => s.career)
  const careerEnabled = useBuilder((s) => s.careerEnabled)
  const updateCareer = useBuilder((s) => s.updateCareer)
  const set = useBuilder((s) => s.set)

  // Local UI state for hire-me + newsletter (not in store schema).
  const [hireMe, setHireMe] = React.useState(false)
  const [hireMeMessage, setHireMeMessage] = React.useState(
    'I am open to new opportunities. Let\'s talk!',
  )
  const [hireMeEmail, setHireMeEmail] = React.useState('')
  const [newsletterUrl, setNewsletterUrl] = React.useState('')
  const [newsletterName, setNewsletterName] = React.useState('')

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
      <motion.div variants={item} className="space-y-2">
        <div className="flex items-center gap-2">
          <div className="grid h-7 w-7 place-items-center rounded-lg bg-primary/10 text-primary">
            <Briefcase className="h-3.5 w-3.5" />
          </div>
          <h2 className="text-xl font-semibold tracking-tight">Career</h2>
        </div>
        <p className="text-sm text-muted-foreground">
          Make it easy for recruiters and readers to hire you, read your CV, or
          subscribe to your newsletter.
        </p>
      </motion.div>

      {/* Master toggle for the whole Career step */}
      <motion.div
        variants={item}
        className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card p-3 shadow-sm"
      >
        <div>
          <div className="text-sm font-semibold">Enable Career section</div>
          <div className="text-[11px] text-muted-foreground">
            Shows hire-me badge, resume link, and newsletter in the README.
          </div>
        </div>
        <Switch
          checked={careerEnabled}
          onCheckedChange={(on) => set('careerEnabled', on)}
          aria-label="Enable career section"
        />
      </motion.div>

      {careerEnabled && (
        <>
          {/* Hire me */}
          <SubSection
            title="Hire me"
            description="open-to-work badge + message"
            icon={Mail}
            enabled={hireMe}
            onToggle={setHireMe}
          >
            <div className="space-y-2">
              <Field label="Hire-me message">
                <Textarea
                  value={hireMeMessage}
                  onChange={(e) => setHireMeMessage(e.target.value)}
                  rows={2}
                  className="resize-none text-sm"
                  placeholder="I am open to new opportunities…"
                />
              </Field>
              <Field label="Contact email">
                <Input
                  type="email"
                  value={hireMeEmail}
                  onChange={(e) => setHireMeEmail(e.target.value)}
                  className="h-8 text-sm"
                  placeholder="you@example.com"
                />
              </Field>
              {hireMe && (
                <div className="flex items-center gap-1.5 rounded-md border border-emerald-500/30 bg-emerald-500/5 p-2 text-[11px] text-emerald-600 dark:text-emerald-400">
                  <Check className="h-3 w-3" />
                  A &ldquo;Hire me&rdquo; badge with your email will appear in the README.
                </div>
              )}
            </div>
          </SubSection>

          {/* Resume URL */}
          <SubSection
            title="Resume / CV"
            description="link to a PDF or web resume"
            icon={FileText}
            enabled={careerEnabled}
            onToggle={() => {}}
            hideToggle
          >
            <div className="space-y-3">
              <Field label="Resume URL">
                <Input
                  value={career.resumeUrl}
                  onChange={(e) => updateCareer({ resumeUrl: e.target.value })}
                  className="h-8 text-sm"
                  placeholder="https://your-site.com/resume.pdf"
                />
              </Field>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <Field label="Current role">
                  <Input
                    value={career.currentRole}
                    onChange={(e) => updateCareer({ currentRole: e.target.value })}
                    className="h-8 text-sm"
                    placeholder="Senior Software Engineer"
                  />
                </Field>
                <Field label="Company">
                  <Input
                    value={career.company}
                    onChange={(e) => updateCareer({ company: e.target.value })}
                    className="h-8 text-sm"
                    placeholder="Acme Inc."
                  />
                </Field>
                <Field label="Location">
                  <Input
                    value={career.location}
                    onChange={(e) => updateCareer({ location: e.target.value })}
                    className="h-8 text-sm"
                    placeholder="Remote · UTC+1"
                  />
                </Field>
                <Field label="Open to">
                  <Input
                    value={career.openTo}
                    onChange={(e) => updateCareer({ openTo: e.target.value })}
                    className="h-8 text-sm"
                    placeholder="full-time, contract"
                  />
                </Field>
                <Field label="Years of experience">
                  <Input
                    type="number"
                    min={0}
                    max={60}
                    value={career.yearsExperience}
                    onChange={(e) =>
                      updateCareer({ yearsExperience: Number(e.target.value) || 0 })
                    }
                    className="h-8 text-sm"
                  />
                </Field>
              </div>
            </div>
          </SubSection>

          {/* Newsletter */}
          <SubSection
            title="Newsletter"
            description="link to your newsletter"
            icon={Newspaper}
            enabled={newsletterUrl.trim().length > 0}
            onToggle={(on) => !on && setNewsletterUrl('')}
          >
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <Field label="Newsletter URL">
                <Input
                  value={newsletterUrl}
                  onChange={(e) => setNewsletterUrl(e.target.value)}
                  className="h-8 text-sm"
                  placeholder="https://your-newsletter.com"
                />
              </Field>
              <Field label="Display name">
                <Input
                  value={newsletterName}
                  onChange={(e) => setNewsletterName(e.target.value)}
                  className="h-8 text-sm"
                  placeholder="The Weekly Dev"
                />
              </Field>
            </div>
            <div className="rounded-md border border-primary/20 bg-primary/5 p-2 text-[11px] text-muted-foreground">
              A &ldquo;Subscribe to {newsletterName || 'my newsletter'}&rdquo; link will appear in the README.
            </div>
          </SubSection>
        </>
      )}
    </motion.div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <Label className="text-[11px] text-muted-foreground">{label}</Label>
      {children}
    </div>
  )
}

export default StepCareer

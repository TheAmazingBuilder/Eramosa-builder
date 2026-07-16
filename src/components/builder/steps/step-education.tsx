'use client'

/**
 * StepEducation — Education + Certifications subsections with CRUD.
 *
 * Each subsection uses SubSection / SubSectionCard primitives. Inline edit
 * forms appear when the user clicks the pencil — Save / Cancel exit edit mode.
 */
import * as React from 'react'
import { motion } from 'framer-motion'
import { GraduationCap, Award, ExternalLink } from 'lucide-react'
import {
  useBuilder,
  type EducationEntry,
  type CertificationEntry,
  uid,
} from '@/lib/builder/builder-store'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { container, item, SubSection, SubSectionCard, SubSectionEmpty } from './_subsection'

export function StepEducation() {
  // Education
  const education = useBuilder((s) => s.education)
  const educationEnabled = useBuilder((s) => s.educationEnabled)
  const addEducation = useBuilder((s) => s.addEducation)
  const updateEducation = useBuilder((s) => s.updateEducation)
  const removeEducation = useBuilder((s) => s.removeEducation)

  // Certifications
  const certifications = useBuilder((s) => s.certifications)
  const certificationsEnabled = useBuilder((s) => s.certificationsEnabled)
  const addCertification = useBuilder((s) => s.addCertification)
  const updateCertification = useBuilder((s) => s.updateCertification)
  const removeCertification = useBuilder((s) => s.removeCertification)

  const set = useBuilder((s) => s.set)
  const [editingEdu, setEditingEdu] = React.useState<string | null>(null)
  const [editingCert, setEditingCert] = React.useState<string | null>(null)

  const handleAddEducation = () => {
    const e: EducationEntry = {
      id: uid('edu'),
      institution: '',
      degree: '',
      field: '',
      startDate: '',
      endDate: '',
      description: '',
    }
    addEducation(e)
    setEditingEdu(e.id)
  }

  const handleAddCert = () => {
    const c: CertificationEntry = {
      id: uid('cert'),
      name: '',
      issuer: '',
      date: '',
      url: '',
      credentialId: '',
    }
    addCertification(c)
    setEditingCert(c.id)
  }

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
      <motion.div variants={item} className="space-y-2">
        <div className="flex items-center gap-2">
          <div className="grid h-7 w-7 place-items-center rounded-lg bg-primary/10 text-primary">
            <GraduationCap className="h-3.5 w-3.5" />
          </div>
          <h2 className="text-xl font-semibold tracking-tight">
            Education &amp; Certifications
          </h2>
        </div>
        <p className="text-sm text-muted-foreground">
          Add your academic background and any certifications you&rsquo;ve earned.
        </p>
      </motion.div>

      {/* Education */}
      <SubSection
        title="Education"
        description="degrees, diplomas, courses"
        icon={GraduationCap}
        enabled={educationEnabled}
        onToggle={(on) => set('educationEnabled', on)}
        onAdd={handleAddEducation}
        addLabel="Add education entry"
        count={education.length}
      >
        {education.length === 0 ? (
          <SubSectionEmpty
            message="No education entries yet. Click Add education entry to create one."
            icon="🎓"
          />
        ) : (
          education.map((e) => (
            <SubSectionCard
              key={e.id}
              title={e.institution || 'Untitled institution'}
              subtitle={[e.degree, e.field].filter(Boolean).join(' · ')}
              meta={[e.startDate, e.endDate].filter(Boolean).join(' — ')}
              editing={editingEdu === e.id}
              onEdit={() => setEditingEdu(e.id)}
              onSave={() => setEditingEdu(null)}
              onCancel={() => setEditingEdu(null)}
              onRemove={() => removeEducation(e.id)}
            >
              <EducationForm
                entry={e}
                onChange={(patch) => updateEducation(e.id, patch)}
              />
            </SubSectionCard>
          ))
        )}
      </SubSection>

      {/* Certifications */}
      <SubSection
        title="Certifications"
        description="credentials, badges, licenses"
        icon={Award}
        enabled={certificationsEnabled}
        onToggle={(on) => set('certificationsEnabled', on)}
        onAdd={handleAddCert}
        addLabel="Add certification"
        count={certifications.length}
      >
        {certifications.length === 0 ? (
          <SubSectionEmpty
            message="No certifications yet. Click Add certification to add one."
            icon="📜"
          />
        ) : (
          certifications.map((c) => (
            <SubSectionCard
              key={c.id}
              title={c.name || 'Untitled certification'}
              subtitle={c.issuer}
              meta={c.date}
              editing={editingCert === c.id}
              onEdit={() => setEditingCert(c.id)}
              onSave={() => setEditingCert(null)}
              onCancel={() => setEditingCert(null)}
              onRemove={() => removeCertification(c.id)}
            >
              <CertificationForm
                entry={c}
                onChange={(patch) => updateCertification(c.id, patch)}
              />
              {c.url && (
                <a
                  href={c.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] text-primary hover:underline"
                >
                  <ExternalLink className="h-3 w-3" />
                  View credential
                </a>
              )}
            </SubSectionCard>
          ))
        )}
      </SubSection>
    </motion.div>
  )
}

/* ── Forms ──────────────────────────────────────────────────────── */

function EducationForm({
  entry,
  onChange,
}: {
  entry: EducationEntry
  onChange: (patch: Partial<EducationEntry>) => void
}) {
  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
      <Field label="Institution">
        <Input
          value={entry.institution}
          onChange={(e) => onChange({ institution: e.target.value })}
          className="h-8 text-sm"
          placeholder="University of…"
        />
      </Field>
      <Field label="Degree">
        <Input
          value={entry.degree}
          onChange={(e) => onChange({ degree: e.target.value })}
          className="h-8 text-sm"
          placeholder="B.Sc."
        />
      </Field>
      <Field label="Field">
        <Input
          value={entry.field}
          onChange={(e) => onChange({ field: e.target.value })}
          className="h-8 text-sm"
          placeholder="Computer Science"
        />
      </Field>
      <div className="grid grid-cols-2 gap-2">
        <Field label="Start">
          <Input
            value={entry.startDate}
            onChange={(e) => onChange({ startDate: e.target.value })}
            className="h-8 text-sm"
            placeholder="2018"
          />
        </Field>
        <Field label="End">
          <Input
            value={entry.endDate}
            onChange={(e) => onChange({ endDate: e.target.value })}
            className="h-8 text-sm"
            placeholder="2022"
          />
        </Field>
      </div>
      <div className="sm:col-span-2">
        <Field label="Description">
          <Textarea
            value={entry.description}
            onChange={(e) => onChange({ description: e.target.value })}
            rows={2}
            className="resize-none text-sm"
            placeholder="Honours, thesis, relevant coursework…"
          />
        </Field>
      </div>
    </div>
  )
}

function CertificationForm({
  entry,
  onChange,
}: {
  entry: CertificationEntry
  onChange: (patch: Partial<CertificationEntry>) => void
}) {
  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
      <Field label="Name">
        <Input
          value={entry.name}
          onChange={(e) => onChange({ name: e.target.value })}
          className="h-8 text-sm"
          placeholder="AWS Solutions Architect"
        />
      </Field>
      <Field label="Issuer">
        <Input
          value={entry.issuer}
          onChange={(e) => onChange({ issuer: e.target.value })}
          className="h-8 text-sm"
          placeholder="Amazon Web Services"
        />
      </Field>
      <Field label="Date">
        <Input
          value={entry.date}
          onChange={(e) => onChange({ date: e.target.value })}
          className="h-8 text-sm"
          placeholder="2024-01"
        />
      </Field>
      <Field label="Credential ID">
        <Input
          value={entry.credentialId}
          onChange={(e) => onChange({ credentialId: e.target.value })}
          className="h-8 text-sm"
          placeholder="ABC-123"
        />
      </Field>
      <div className="sm:col-span-2">
        <Field label="Verification URL">
          <Input
            value={entry.url}
            onChange={(e) => onChange({ url: e.target.value })}
            className="h-8 text-sm"
            placeholder="https://…"
          />
        </Field>
      </div>
    </div>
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

export default StepEducation

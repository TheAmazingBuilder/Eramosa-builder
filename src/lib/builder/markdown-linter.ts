/**
 * Markdown linter — inspects generated README markdown for common quality
 * issues and returns a structured report.
 *
 * Checks are grouped into the categories the UI renders (accessibility,
 * structure, style, best-practices) but the raw `lintMarkdown` output is a
 * flat list so consumers can sort and filter freely.
 */

export type LintSeverity = 'error' | 'warning' | 'info'

export interface LintIssue {
  /** Stable identifier — used to dedupe and to power "ignore" toggles. */
  id: string
  /** Human-readable rule name. */
  rule: string
  severity: LintSeverity
  /** Short description of the problem. */
  message: string
  /** 1-indexed line number, or `null` for file-wide issues. */
  line: number | null
  /** Suggested fix when one can be auto-applied. */
  fix?: string
  /** Category for grouping in the UI. */
  category: 'accessibility' | 'structure' | 'style' | 'best-practices'
}

export interface LintSummary {
  errors: number
  warnings: number
  info: number
  total: number
  /** 0–100 health score derived from issue severities. */
  score: number
  /** Letter grade A–F based on the score. */
  grade: 'A' | 'B' | 'C' | 'D' | 'F'
}

const MAX_LINE_LENGTH = 120
const KNOWN_SECTIONS = [
  'about',
  'tech',
  'stack',
  'connect',
  'social',
  'stats',
  'projects',
  'experience',
  'contact',
]

/** HTML void elements that never need a closing tag. */
const VOID_ELEMENTS = new Set([
  'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input',
  'link', 'meta', 'param', 'source', 'track', 'wbr',
])

/**
 * Lint a markdown string and return every issue found.
 *
 * The function is pure — it neither reads from nor writes to the store, so it
 * can be unit-tested in isolation or run on arbitrary markdown.
 */
export function lintMarkdown(md: string): LintIssue[] {
  const issues: LintIssue[] = []
  if (!md || !md.trim()) {
    issues.push({
      id: 'empty-document',
      rule: 'empty-document',
      severity: 'error',
      message: 'The README is empty — add some content before deploying.',
      line: null,
      category: 'structure',
    })
    return issues
  }

  const lines = md.split('\n')

  lines.forEach((raw, idx) => {
    const line = raw
    const lineNo = idx + 1

    // 1. Images without alt text — accessibility.
    //    Matches ![alt](src) where alt is empty or whitespace.
    const imgNoAlt = /\!\[[\s]*\]\(([^)]+)\)/g
    let m: RegExpExecArray | null
    while ((m = imgNoAlt.exec(line)) !== null) {
      issues.push({
        id: `img-no-alt:${lineNo}:${m.index}`,
        rule: 'img-no-alt',
        severity: 'error',
        message: `Image is missing alt text — screen readers will skip it.`,
        line: lineNo,
        fix: m[0].replace('![]', '![image]'),
        category: 'accessibility',
      })
    }

    // 2. Broken / empty links — <a href=""> or [text]()
    const emptyLink = /\[[^\]]*\]\(\s*\)/g
    while ((m = emptyLink.exec(line)) !== null) {
      issues.push({
        id: `empty-link:${lineNo}:${m.index}`,
        rule: 'empty-link',
        severity: 'error',
        message: 'Link has no destination URL.',
        line: lineNo,
        fix: m[0].replace('()', '(https://)'),
        category: 'structure',
      })
    }

    // 3. Placeholder URLs.
    const placeholderUrl = /\]\(https?:\/\/(?:example\.com|yoururl|your-domain|TODO)/gi
    while ((m = placeholderUrl.exec(line)) !== null) {
      issues.push({
        id: `placeholder-url:${lineNo}:${m.index}`,
        rule: 'placeholder-url',
        severity: 'warning',
        message: 'Link points to a placeholder domain — replace before shipping.',
        line: lineNo,
        category: 'best-practices',
      })
    }

    // 4. Excessive line length.
    if (line.length > MAX_LINE_LENGTH) {
      // Ignore long lines that are just a single URL or HTML tag — those are fine.
      const isUrlOnly = /^!\[/.test(line.trim()) || /^<img /.test(line.trim())
      if (!isUrlOnly) {
        issues.push({
          id: `line-length:${lineNo}`,
          rule: 'line-length',
          severity: 'info',
          message: `Line is ${line.length} characters (max ${MAX_LINE_LENGTH}).`,
          line: lineNo,
          category: 'style',
        })
      }
    }

    // 5. Badge style — flags non-flat-square shields.io badges for consistency.
    const badgeUrl = /src="(https:\/\/img\.shields\.io\/[^"]+)"/g
    while ((m = badgeUrl.exec(line)) !== null) {
      const url = m[1]
      if (!url.includes('style=') ) {
        issues.push({
          id: `badge-style:${lineNo}:${m.index}`,
          rule: 'badge-style',
          severity: 'info',
          message: 'Badge is missing an explicit style — default may look inconsistent.',
          line: lineNo,
          fix: url.includes('?')
            ? m[0].replace(url, url + '&style=flat-square')
            : m[0].replace(url, url + '?style=flat-square'),
          category: 'style',
        })
      } else if (url.includes('style=for-the-badge')) {
        // for-the-badge is loud — fine in moderation but worth a hint.
        issues.push({
          id: `badge-loud:${lineNo}:${m.index}`,
          rule: 'badge-loud',
          severity: 'info',
          message: 'Badge uses the large "for-the-badge" style — keep usage deliberate.',
          line: lineNo,
          category: 'style',
        })
      }
    }
  })

  // 6. Unclosed HTML tags — scan the whole document.
  issues.push(...checkUnclosedTags(md))

  // 7. Missing sections — does the README mention common topics?
  issues.push(...checkMissingSections(md))

  // 8. Empty tables — `| |` with no data rows.
  issues.push(...checkEmptyTables(md))

  // 9. Trailing whitespace.
  lines.forEach((line, idx) => {
    if (/[ \t]+$/.test(line) && line.trim().length > 0) {
      issues.push({
        id: `trailing-ws:${idx + 1}`,
        rule: 'trailing-whitespace',
        severity: 'info',
        message: 'Trailing whitespace on this line.',
        line: idx + 1,
        fix: line.replace(/[ \t]+$/, ''),
        category: 'style',
      })
    }
  })

  // 10. Multiple consecutive blank lines.
  for (let i = 0; i < lines.length - 2; i++) {
    if (lines[i].trim() === '' && lines[i + 1].trim() === '' && lines[i + 2].trim() === '') {
      issues.push({
        id: `blank-lines:${i + 1}`,
        rule: 'blank-lines',
        severity: 'info',
        message: 'Three or more consecutive blank lines — collapse to one.',
        line: i + 1,
        category: 'style',
      })
    }
  }

  return issues
}

/** Detect unclosed HTML tags by walking a tag stack. */
function checkUnclosedTags(md: string): LintIssue[] {
  const issues: LintIssue[] = []
  const tagRe = /<\/?([a-zA-Z][a-zA-Z0-9]*)\b[^>]*?\/?>/g
  const stack: { tag: string; line: number }[] = []
  let m: RegExpExecArray | null
  let lineNo = 1
  let lastIdx = 0

  while ((m = tagRe.exec(md)) !== null) {
    // Advance line counter to the tag's position.
    for (let i = lastIdx; i < m.index; i++) {
      if (md[i] === '\n') lineNo++
    }
    lastIdx = m.index

    const raw = m[0]
    const tag = m[1].toLowerCase()
    const isClosing = raw.startsWith('</')
    const isSelfClosing = raw.endsWith('/>') || VOID_ELEMENTS.has(tag)

    if (isSelfClosing) continue

    if (isClosing) {
      // Pop until we find the matching open tag.
      let found = false
      for (let i = stack.length - 1; i >= 0; i--) {
        if (stack[i].tag === tag) {
          // Anything above is unclosed.
          for (let j = stack.length - 1; j > i; j--) {
            issues.push({
              id: `unclosed:${stack[j].line}:${stack[j].tag}`,
              rule: 'unclosed-tag',
              severity: 'error',
              message: `<${stack[j].tag}> opened on line ${stack[j].line} was never closed.`,
              line: stack[j].line,
              category: 'structure',
            })
          }
          stack.length = i
          found = true
          break
        }
      }
      if (!found) {
        issues.push({
          id: `stray-close:${lineNo}:${tag}`,
          rule: 'stray-close-tag',
          severity: 'warning',
          message: `</${tag}> has no matching opening tag.`,
          line: lineNo,
          category: 'structure',
        })
      }
    } else {
      stack.push({ tag, line: lineNo })
    }
  }

  // Anything left on the stack is unclosed.
  for (const open of stack) {
    issues.push({
      id: `unclosed:${open.line}:${open.tag}`,
      rule: 'unclosed-tag',
      severity: 'error',
      message: `<${open.tag}> opened on line ${open.line} was never closed.`,
      line: open.line,
      category: 'structure',
    })
  }

  return issues
}

/** Flag well-known sections that are absent from the document. */
function checkMissingSections(md: string): LintIssue[] {
  const issues: LintIssue[] = []
  const lower = md.toLowerCase()

  // A README should have at least one heading.
  if (!/^#{1,6}\s+/m.test(md)) {
    issues.push({
      id: 'no-heading',
      rule: 'no-heading',
      severity: 'warning',
      message: 'No headings found — a README benefits from clear sections.',
      line: null,
      category: 'structure',
    })
  }

  // Suggest at least one "connect / about / stack" mention.
  const present = KNOWN_SECTIONS.filter((s) => lower.includes(s))
  if (present.length === 0) {
    issues.push({
      id: 'no-sections',
      rule: 'no-sections',
      severity: 'warning',
      message: 'No recognizable sections (about, tech stack, connect, etc.) detected.',
      line: null,
      category: 'structure',
    })
  }

  // Missing alt-text sections / about facts hint.
  if (!lower.includes('pronouns') && !lower.includes('working on') && !lower.includes('learning')) {
    issues.push({
      id: 'no-about-facts',
      rule: 'no-about-facts',
      severity: 'info',
      message: 'Consider adding quick facts (currently learning, working on, etc.).',
      line: null,
      category: 'best-practices',
    })
  }

  return issues
}

/** Detect tables that have a header but no data rows. */
function checkEmptyTables(md: string): LintIssue[] {
  const issues: LintIssue[] = []
  const lines = md.split('\n')
  for (let i = 0; i < lines.length - 1; i++) {
    const header = lines[i]
    const separator = lines[i + 1]
    if (/^\s*\|.*\|\s*$/.test(header) && /^\s*\|[\s:|-]+\|\s*$/.test(separator)) {
      // Next non-empty line should be a data row.
      let j = i + 2
      while (j < lines.length && lines[j].trim() === '') j++
      if (j >= lines.length || !/^\s*\|.*\|\s*$/.test(lines[j])) {
        issues.push({
          id: `empty-table:${i + 1}`,
          rule: 'empty-table',
          severity: 'warning',
          message: 'Table has a header but no data rows.',
          line: i + 1,
          category: 'structure',
        })
      }
    }
  }
  return issues
}

/** Aggregate raw issues into a summary the UI can render. */
export function getLintSummary(issues: LintIssue[]): LintSummary {
  const errors = issues.filter((i) => i.severity === 'error').length
  const warnings = issues.filter((i) => i.severity === 'warning').length
  const info = issues.filter((i) => i.severity === 'info').length
  const total = issues.length

  // Score: start at 100, errors hurt most.
  const penalty = errors * 18 + warnings * 6 + info * 1
  const score = Math.max(0, Math.min(100, 100 - penalty))

  let grade: LintSummary['grade'] = 'F'
  if (score >= 90) grade = 'A'
  else if (score >= 80) grade = 'B'
  else if (score >= 65) grade = 'C'
  else if (score >= 45) grade = 'D'

  return { errors, warnings, info, total, score, grade }
}

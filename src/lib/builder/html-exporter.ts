/**
 * HTML standalone exporter — generates a self-contained index.html file
 * that renders the README content as a styled web page.
 *
 * The exported HTML includes:
 *   - GitHub-style markdown rendering via marked@14.1.3 (CDN)
 *   - Safe HTML sanitization via DOMPurify@3.2.3 (CDN)
 *   - Light/dark theme toggle (auto-detects system preference)
 *   - Analytics script injection (Plausible / Google / Umami / Fathom)
 *   - Responsive layout
 *   - Print-friendly styles
 *
 * No build step, no server — just open the file in a browser.
 */
import { useBuilder } from './builder-store'
import { generateReadme } from './markdown-generator'

/** Escape a string for safe embedding inside an HTML attribute or text node. */
function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

/** Escape the markdown string so it can live safely inside a JS template literal. */
function escapeForTemplateLiteral(s: string): string {
  return s
    .replace(/\\/g, '\\\\')
    .replace(/`/g, '\\`')
    .replace(/\$/g, '\\$')
}

/**
 * Build the analytics `<script>` block for the configured provider.
 *
 * Returns an empty string when analytics is disabled or the provider is
 * 'none'. The tracking id is escaped before being interpolated.
 */
function buildAnalyticsScript(): string {
  const { analytics } = useBuilder.getState()
  if (!analytics.enabled || analytics.provider === 'none' || !analytics.trackingId.trim()) {
    return ''
  }
  const id = escapeHtml(analytics.trackingId.trim())
  switch (analytics.provider) {
    case 'plausible':
      // The tracking id is the domain for Plausible.
      return `<script defer data-domain="${id}" src="https://plausible.io/js/script.js"></script>`
    case 'google':
      return `<script async src="https://www.googletagmanager.com/gtag/js?id=${id}"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', '${id}');
</script>`
    case 'umami':
      // Umami requires a src URL and a website id. We treat the tracking id
      // as the website id; the user can edit the script src after export.
      return `<script defer src="https://analytics.umami.is/script.js" data-website-id="${id}"></script>`
    case 'fathom':
      // Fathom uses a site id passed as the data-site attribute.
      return `<script src="https://cdn.usefathom.com/script.js" data-site="${id}" defer></script>`
    default:
      return ''
  }
}

/** The main export — returns a complete standalone HTML document as a string. */
export function generateStandaloneHtml(): string {
  const s = useBuilder.getState()
  const markdown = generateReadme()
  const username = s.username || 'yourusername'
  const accentColor = s.accentColor || '#2f81f7'
  const escapedMd = escapeForTemplateLiteral(markdown)
  const analytics = buildAnalyticsScript()

  return `<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(username)} — GitHub README</title>
  <meta name="description" content="GitHub profile README for ${escapeHtml(username)}, generated with Eramosa." />
  <meta name="generator" content="Eramosa — GitHub README Builder" />
  <meta property="og:title" content="${escapeHtml(username)} — GitHub README" />
  <meta property="og:description" content="GitHub profile README generated with Eramosa." />
  <meta property="og:type" content="website" />

  <!-- Marked.js for markdown rendering -->
  <script src="https://cdn.jsdelivr.net/npm/marked@14.1.3/marked.min.js"></script>

  <!-- DOMPurify for safe HTML sanitization -->
  <script src="https://cdn.jsdelivr.net/npm/dompurify@3.2.4/dist/purify.min.js"></script>

  ${analytics}

  <style>
    :root {
      --accent: ${accentColor};
      --bg: #ffffff;
      --bg-card: #ffffff;
      --bg-muted: #f6f8fa;
      --fg: #1f2328;
      --fg-muted: #656d76;
      --border: #d0d7de;
      --code-bg: rgba(175,184,193,0.2);
      --pre-bg: #f6f8fa;
      --link: #0969da;
      --shadow: 0 1px 2px rgba(0,0,0,0.06);
    }
    [data-theme="dark"] {
      --bg: #0d1117;
      --bg-card: #161b22;
      --bg-muted: #161b22;
      --fg: #e6edf3;
      --fg-muted: #8b949e;
      --border: #30363d;
      --code-bg: rgba(110,118,129,0.4);
      --pre-bg: #161b22;
      --link: #58a6ff;
      --shadow: 0 1px 2px rgba(0,0,0,0.4);
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html { scroll-behavior: smooth; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans", Helvetica, Arial, sans-serif;
      background: var(--bg);
      color: var(--fg);
      line-height: 1.6;
      -webkit-font-smoothing: antialiased;
      min-height: 100vh;
      transition: background-color 0.2s ease, color 0.2s ease;
    }
    .topbar {
      position: sticky;
      top: 0;
      z-index: 10;
      background: var(--bg-card);
      border-bottom: 1px solid var(--border);
      backdrop-filter: blur(12px);
      padding: 12px 24px;
      display: flex;
      align-items: center;
      gap: 16px;
    }
    .topbar-brand {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 14px;
      font-weight: 600;
    }
    .topbar-accent {
      display: inline-block;
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: var(--accent);
      box-shadow: 0 0 8px var(--accent);
    }
    .topbar-actions { margin-left: auto; display: flex; gap: 8px; align-items: center; }
    .topbar-url {
      font-family: ui-monospace, SFMono-Regular, monospace;
      font-size: 12px;
      color: var(--fg-muted);
      padding: 4px 10px;
      background: var(--bg-muted);
      border: 1px solid var(--border);
      border-radius: 6px;
    }
    .theme-toggle {
      background: var(--bg-muted);
      border: 1px solid var(--border);
      color: var(--fg);
      cursor: pointer;
      padding: 6px 10px;
      border-radius: 6px;
      font-size: 12px;
      display: flex;
      align-items: center;
      gap: 6px;
      transition: background 0.15s ease, border-color 0.15s ease;
    }
    .theme-toggle:hover { background: var(--border); }
    .theme-toggle svg { width: 14px; height: 14px; }
    .eramosa-badge {
      font-size: 10px;
      color: var(--fg-muted);
      font-family: ui-monospace, monospace;
      text-decoration: none;
      padding: 4px 8px;
      border: 1px solid var(--border);
      border-radius: 4px;
      transition: color 0.15s ease, border-color 0.15s ease;
    }
    .eramosa-badge:hover { color: var(--accent); border-color: var(--accent); }

    .container {
      max-width: 832px;
      margin: 0 auto;
      padding: 32px 24px 80px;
    }
    .readme-card {
      background: var(--bg-card);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 32px;
      box-shadow: var(--shadow);
    }
    @media (max-width: 768px) {
      .container { padding: 16px 12px 60px; }
      .readme-card { padding: 20px; }
      .topbar { padding: 10px 14px; gap: 8px; }
      .topbar-url { display: none; }
      .eramosa-badge { display: none; }
    }

    /* Markdown rendering — GitHub lookalike */
    .md { font-size: 14px; line-height: 1.6; word-wrap: break-word; }
    .md > *:first-child { margin-top: 0; }
    .md > *:last-child { margin-bottom: 0; }
    .md h1, .md h2, .md h3, .md h4, .md h5, .md h6 {
      margin-top: 24px; margin-bottom: 16px; font-weight: 600; line-height: 1.25;
    }
    .md h1 { font-size: 2em; padding-bottom: 0.3em; border-bottom: 1px solid var(--border); }
    .md h2 { font-size: 1.5em; padding-bottom: 0.3em; border-bottom: 1px solid var(--border); }
    .md h3 { font-size: 1.25em; }
    .md h4 { font-size: 1em; }
    .md p { margin-top: 0; margin-bottom: 16px; }
    .md a { color: var(--link); text-decoration: none; }
    .md a:hover { text-decoration: underline; }
    .md img { max-width: 100%; box-sizing: content-box; }
    .md code {
      padding: 0.2em 0.4em; margin: 0; font-size: 85%;
      background: var(--code-bg); border-radius: 6px;
      font-family: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace;
    }
    .md pre {
      padding: 16px; overflow: auto; font-size: 85%; line-height: 1.45;
      background: var(--pre-bg); border-radius: 6px; margin-bottom: 16px;
    }
    .md pre code { padding: 0; background: none; font-size: 100%; }
    .md blockquote {
      padding: 0 1em; color: var(--fg-muted);
      border-left: 0.25em solid var(--border); margin: 0 0 16px 0;
    }
    .md ul, .md ol { padding-left: 2em; margin-bottom: 16px; }
    .md li { margin-top: 0.25em; }
    .md hr { height: 0.25em; padding: 0; margin: 24px 0; background: var(--border); border: 0; }
    .md table { display: block; width: max-content; max-width: 100%; overflow: auto; border-spacing: 0; border-collapse: collapse; margin-bottom: 16px; }
    .md table th, .md table td { padding: 6px 13px; border: 1px solid var(--border); }
    .md table tr:nth-child(2n) { background: var(--code-bg); }
    .md picture, .md picture img { max-width: 100%; }
    .md details { margin-bottom: 16px; padding: 8px 12px; border: 1px solid var(--border); border-radius: 6px; }
    .md summary { cursor: pointer; font-weight: 600; }
    .md sub, .md sup { font-size: 75%; line-height: 0; }

    /* Print styles */
    @media print {
      .topbar { display: none; }
      body { background: white; color: black; }
      .readme-card { border: none; box-shadow: none; padding: 0; }
      .md a { color: black; text-decoration: underline; }
    }
  </style>
</head>
<body>
  <header class="topbar">
    <div class="topbar-brand">
      <span class="topbar-accent"></span>
      <span>Eramosa</span>
    </div>
    <div class="topbar-url">github.com/${escapeHtml(username)}</div>
    <div class="topbar-actions">
      <button class="theme-toggle" onclick="toggleTheme()" aria-label="Toggle theme">
        <svg id="theme-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <circle cx="12" cy="12" r="4"></circle>
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"></path>
        </svg>
        <span id="theme-label">Light</span>
      </button>
      <a href="https://github.com/eramosa/eramosa" target="_blank" rel="noopener" class="eramosa-badge">Built with Eramosa</a>
    </div>
  </header>

  <main class="container">
    <article class="readme-card">
      <div class="md" id="readme-content">Loading…</div>
    </article>
  </main>

  <script>
    // Markdown content embedded at build time.
    const README_MARKDOWN = \`${escapedMd}\`;

    // Render markdown with marked@14.x — the API is marked.parse(md).
    marked.setOptions({ gfm: true, breaks: false });
    const rawHtml = marked.parse(README_MARKDOWN);

    // Sanitize with DOMPurify, allowing the few extra attributes/tags the
    // README generator uses (align, style, picture/source, etc.).
    const cleanHtml = DOMPurify.sanitize(rawHtml, {
      ADD_ATTR: ['target', 'rel', 'align', 'style', 'srcset', 'media', 'id', 'width', 'height'],
      ADD_TAGS: ['picture', 'source'],
    });
    document.getElementById('readme-content').innerHTML = cleanHtml;

    // Force every link inside the rendered README to open safely in a new tab.
    document.querySelectorAll('#readme-content a').forEach(function (a) {
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
    });

    // Theme toggle — flips the data-theme attribute on <html> and updates the
    // icon/label. Persists the choice via localStorage.
    function toggleTheme() {
      const html = document.documentElement;
      const current = html.getAttribute('data-theme');
      const next = current === 'dark' ? 'light' : 'dark';
      html.setAttribute('data-theme', next);
      try { localStorage.setItem('eramosa-theme', next); } catch (e) { /* ignore */ }
      applyThemeIcon(next);
    }
    function applyThemeIcon(theme) {
      const label = document.getElementById('theme-label');
      const icon = document.getElementById('theme-icon');
      if (theme === 'dark') {
        label.textContent = 'Light';
        icon.innerHTML = '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>';
      } else {
        label.textContent = 'Dark';
        icon.innerHTML = '<circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"></path>';
      }
    }

    // Initial theme — honour saved preference, then system preference.
    (function initTheme() {
      let theme = 'dark';
      try { theme = localStorage.getItem('eramosa-theme') || theme; } catch (e) { /* ignore */ }
      if (theme !== 'dark' && theme !== 'light') {
        if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
          theme = 'light';
        } else {
          theme = 'dark';
        }
      }
      document.documentElement.setAttribute('data-theme', theme);
      applyThemeIcon(theme);
    })();
  </script>
</body>
</html>`
}

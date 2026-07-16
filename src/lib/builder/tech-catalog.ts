/**
 * Tech catalog — grouped technologies that map to shields.io badge URLs.
 *
 * shields.io badge format:
 *   https://img.shields.io/badge/{LABEL}-{MESSAGE}-{COLOR}?logo={LOGO}&logoColor=white
 *
 * We use the colored version of each logo by omitting logoColor (shields.io auto-picks).
 */

export interface TechItem {
  name: string
  /** shields.io logo slug, or empty for plain badge */
  logo?: string
  /** badge color hex without # */
  color: string
  /** text color, default white */
  logoColor?: string
}

export interface TechCategory {
  name: string
  items: TechItem[]
}

export const TECH_CATALOG: TechCategory[] = [
  {
    name: 'Languages',
    items: [
      { name: 'JavaScript', logo: 'javascript', color: 'F7DF1E', logoColor: 'black' },
      { name: 'TypeScript', logo: 'typescript', color: '3178C6' },
      { name: 'Python', logo: 'python', color: '3776AB' },
      { name: 'Java', logo: 'openjdk', color: 'ED8B00' },
      { name: 'C++', logo: 'cplusplus', color: '00599C' },
      { name: 'C#', logo: 'csharp', color: '239120' },
      { name: 'C', logo: 'c', color: 'A8B9CC' },
      { name: 'Go', logo: 'go', color: '00ADD8' },
      { name: 'Rust', logo: 'rust', color: '000000' },
      { name: 'Ruby', logo: 'ruby', color: 'CC342D' },
      { name: 'PHP', logo: 'php', color: '777BB4' },
      { name: 'Swift', logo: 'swift', color: 'F05138' },
      { name: 'Kotlin', logo: 'kotlin', color: '7F52FF' },
      { name: 'Dart', logo: 'dart', color: '0175C2' },
      { name: 'Scala', logo: 'scala', color: 'DC322F' },
      { name: 'Elixir', logo: 'elixir', color: '4B275F' },
      { name: 'Lua', logo: 'lua', color: '2C2D72' },
      { name: 'R', logo: 'r', color: '276DC3' },
      { name: 'Haskell', logo: 'haskell', color: '5D4F85' },
      { name: 'Perl', logo: 'perl', color: '39457E' },
      { name: 'HTML5', logo: 'html5', color: 'E34F26' },
      { name: 'CSS3', logo: 'css3', color: '1572B6' },
      { name: 'SQL', logo: 'postgresql', color: '4169E1' },
      { name: 'Shell', logo: 'gnubash', color: '4EAA25' },
    ],
  },
  {
    name: 'Frontend',
    items: [
      { name: 'React', logo: 'react', color: '61DAFB', logoColor: 'black' },
      { name: 'Next.js', logo: 'nextdotjs', color: '000000' },
      { name: 'Vue.js', logo: 'vuedotjs', color: '4FC08D' },
      { name: 'Nuxt.js', logo: 'nuxtdotjs', color: '00DC82' },
      { name: 'Angular', logo: 'angular', color: 'DD0031' },
      { name: 'Svelte', logo: 'svelte', color: 'FF3E00' },
      { name: 'Solid.js', logo: 'solid', color: '2C4F7C' },
      { name: 'Astro', logo: 'astro', color: 'FF5D01' },
      { name: 'Remix', logo: 'remix', color: '000000' },
      { name: 'Gatsby', logo: 'gatsby', color: '663399' },
      { name: 'Tailwind CSS', logo: 'tailwindcss', color: '06B6D4' },
      { name: 'Bootstrap', logo: 'bootstrap', color: '7952B3' },
      { name: 'Material UI', logo: 'mui', color: '007FFF' },
      { name: 'Chakra UI', logo: 'chakraui', color: '319795' },
      { name: 'shadcn/ui', logo: 'shadcnui', color: '000000' },
      { name: 'Redux', logo: 'redux', color: '764ABC' },
      { name: 'Zustand', logo: 'zustand', color: '444444' },
      { name: 'Three.js', logo: 'threedotjs', color: '000000' },
      { name: 'Framer Motion', logo: 'framer', color: '0055FF' },
      { name: 'Vite', logo: 'vite', color: '646CFF' },
      { name: 'Webpack', logo: 'webpack', color: '1C78C0' },
      { name: 'jQuery', logo: 'jquery', color: '0769AD' },
    ],
  },
  {
    name: 'Backend',
    items: [
      { name: 'Node.js', logo: 'nodedotjs', color: '339933' },
      { name: 'Express', logo: 'express', color: '000000' },
      { name: 'Nest.js', logo: 'nestjs', color: 'E0234E' },
      { name: 'Fastify', logo: 'fastify', color: '000000' },
      { name: 'Deno', logo: 'deno', color: '000000' },
      { name: 'Bun', logo: 'bun', color: '000000' },
      { name: 'Django', logo: 'django', color: '092E20' },
      { name: 'Flask', logo: 'flask', color: '000000' },
      { name: 'FastAPI', logo: 'fastapi', color: '009688' },
      { name: 'Spring', logo: 'spring', color: '6DB33F' },
      { name: 'Laravel', logo: 'laravel', color: 'FF2D20' },
      { name: 'Rails', logo: 'rubyonrails', color: 'CC0000' },
      { name: 'Phoenix', logo: 'phoenix', color: 'FD4F00' },
      { name: 'Actix', logo: 'actix', color: '000000' },
      { name: 'Axum', logo: 'axum', color: 'C4B098' },
      { name: 'Gin', logo: 'gin', color: '008EC4' },
      { name: 'GraphQL', logo: 'graphql', color: 'E10098' },
      { name: 'tRPC', logo: 'trpc', color: '2596BE' },
      { name: 'gRPC', logo: 'grpc', color: '244c5a' },
      { name: 'WebSockets', logo: 'socketdotio', color: '010101' },
    ],
  },
  {
    name: 'Database',
    items: [
      { name: 'PostgreSQL', logo: 'postgresql', color: '4169E1' },
      { name: 'MySQL', logo: 'mysql', color: '4479A1' },
      { name: 'MariaDB', logo: 'mariadb', color: '003545' },
      { name: 'SQLite', logo: 'sqlite', color: '003B57' },
      { name: 'MongoDB', logo: 'mongodb', color: '47A248' },
      { name: 'Redis', logo: 'redis', color: 'DC382D' },
      { name: 'Supabase', logo: 'supabase', color: '3FCF8E' },
      { name: 'Prisma', logo: 'prisma', color: '2D3748' },
      { name: 'Drizzle', logo: 'drizzle', color: 'C5F74F' },
      { name: 'DynamoDB', logo: 'amazondynamodb', color: '4053D6' },
      { name: 'Firebase', logo: 'firebase', color: 'FFCA28' },
      { name: 'CockroachDB', logo: 'cockroachlabs', color: '6933FF' },
      { name: 'Cassandra', logo: 'cassandra', color: '1287B1' },
      { name: 'Elasticsearch', logo: 'elasticsearch', color: '005571' },
      { name: 'Neo4j', logo: 'neo4j', color: '008CC1' },
      { name: 'InfluxDB', logo: 'influxdb', color: '22ADF6' },
    ],
  },
  {
    name: 'DevOps & Cloud',
    items: [
      { name: 'Docker', logo: 'docker', color: '2496ED' },
      { name: 'Kubernetes', logo: 'kubernetes', color: '326CE4' },
      { name: 'Terraform', logo: 'terraform', color: '7B42BC' },
      { name: 'Ansible', logo: 'ansible', color: 'EE0000' },
      { name: 'Vagrant', logo: 'vagrant', color: '1563FF' },
      { name: 'Pulumi', logo: 'pulumi', color: '8A3391' },
      { name: 'GitHub Actions', logo: 'githubactions', color: '2088FF' },
      { name: 'GitLab CI', logo: 'gitlab', color: 'FC6D26' },
      { name: 'CircleCI', logo: 'circleci', color: '343434' },
      { name: 'Jenkins', logo: 'jenkins', color: 'D24939' },
      { name: 'AWS', logo: 'amazonwebservices', color: 'FF9900' },
      { name: 'Google Cloud', logo: 'googlecloud', color: '4285F4' },
      { name: 'Azure', logo: 'microsoftazure', color: '0078D4' },
      { name: 'Vercel', logo: 'vercel', color: '000000' },
      { name: 'Netlify', logo: 'netlify', color: '00C7B7' },
      { name: 'Cloudflare', logo: 'cloudflare', color: 'F38020' },
      { name: 'DigitalOcean', logo: 'digitalocean', color: '0080FF' },
      { name: 'Heroku', logo: 'heroku', color: '430098' },
      { name: 'Railway', logo: 'railway', color: '0B0D0E' },
      { name: 'Fly.io', logo: 'flydotio', color: '8B5CF6' },
      { name: 'Prometheus', logo: 'prometheus', color: 'E6522C' },
      { name: 'Grafana', logo: 'grafana', color: 'F46800' },
      { name: 'Datadog', logo: 'datadog', color: '632CA6' },
    ],
  },
  {
    name: 'Tools & Workflow',
    items: [
      { name: 'Git', logo: 'git', color: 'F05032' },
      { name: 'GitHub', logo: 'github', color: '181717' },
      { name: 'GitLab', logo: 'gitlab', color: 'FC6D26' },
      { name: 'Bitbucket', logo: 'bitbucket', color: '0052CC' },
      { name: 'VS Code', logo: 'vscode', color: '007ACC' },
      { name: 'Neovim', logo: 'neovim', color: '57A143' },
      { name: 'JetBrains', logo: 'jetbrains', color: '000000' },
      { name: 'Figma', logo: 'figma', color: 'F24E1E' },
      { name: 'Linux', logo: 'linux', color: 'FCC624', logoColor: 'black' },
      { name: 'macOS', logo: 'macos', color: '000000' },
      { name: 'Windows', logo: 'windows', color: '0078D6' },
      { name: 'Bun', logo: 'bun', color: '000000' },
      { name: 'pnpm', logo: 'pnpm', color: 'F69220' },
      { name: 'Yarn', logo: 'yarn', color: '2C8EBB' },
      { name: 'npm', logo: 'npm', color: 'CB3837' },
      { name: 'ESLint', logo: 'eslint', color: '4B32C3' },
      { name: 'Prettier', logo: 'prettier', color: 'F7B93E' },
      { name: 'Jest', logo: 'jest', color: 'C21325' },
      { name: 'Vitest', logo: 'vitest', color: '6E9F18' },
      { name: 'Playwright', logo: 'playwright', color: '2EAD33' },
      { name: 'Cypress', logo: 'cypress', color: '17202C' },
      { name: 'Storybook', logo: 'storybook', color: 'FF4785' },
      { name: 'Notion', logo: 'notion', color: '000000' },
      { name: 'Slack', logo: 'slack', color: '4A154B' },
      { name: 'Postman', logo: 'postman', color: 'FF6C37' },
    ],
  },
]

/** Map tech name → item (for fast lookup during markdown generation). */
const TECH_INDEX: Record<string, TechItem> = TECH_CATALOG.reduce(
  (acc, cat) => {
    for (const item of cat.items) acc[item.name] = item
    return acc
  },
  {} as Record<string, TechItem>,
)

export function getTech(name: string): TechItem | undefined {
  return TECH_INDEX[name]
}

/** Build a shields.io badge URL for a tech item. */
export function badgeUrl(item: TechItem): string {
  const label = encodeURIComponent(item.name)
  const color = item.color
  const base = `https://img.shields.io/badge/${label}-${color}`
  const params = new URLSearchParams()
  if (item.logo) params.set('logo', item.logo)
  if (item.logoColor) params.set('logoColor', item.logoColor)
  params.set('style', 'flat-square')
  const qs = params.toString()
  return qs ? `${base}?${qs}` : `${base}`
}

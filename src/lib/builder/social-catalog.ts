/**
 * Social catalog — platforms supported as quick-add badges.
 *
 * Each entry knows how to build a profile URL from a username/handle.
 * Markdown generation uses shields.io badges with the platform's brand color.
 */

export interface SocialPlatform {
  /** unique id */
  id: string
  /** display name */
  name: string
  /** shields.io logo slug */
  logo: string
  /** brand color hex without # */
  color: string
  /** url prefix; the username gets appended */
  urlPrefix: string
  /** placeholder shown in the input */
  placeholder: string
  /** true if the value should be a full URL instead of a username */
  isUrl?: boolean
}

export const SOCIAL_CATALOG: SocialPlatform[] = [
  { id: 'github', name: 'GitHub', logo: 'github', color: '181717', urlPrefix: 'https://github.com/', placeholder: 'yourusername' },
  { id: 'twitter', name: 'Twitter / X', logo: 'x', color: '000000', urlPrefix: 'https://x.com/', placeholder: 'handle' },
  { id: 'linkedin', name: 'LinkedIn', logo: 'linkedin', color: '0A66C2', urlPrefix: 'https://linkedin.com/in/', placeholder: 'username' },
  { id: 'instagram', name: 'Instagram', logo: 'instagram', color: 'E4405F', urlPrefix: 'https://instagram.com/', placeholder: 'handle' },
  { id: 'youtube', name: 'YouTube', logo: 'youtube', color: 'FF0000', urlPrefix: 'https://youtube.com/@', placeholder: 'channel' },
  { id: 'twitch', name: 'Twitch', logo: 'twitch', color: '9146FF', urlPrefix: 'https://twitch.tv/', placeholder: 'handle' },
  { id: 'discord', name: 'Discord', logo: 'discord', color: '5865F2', urlPrefix: 'https://discord.gg/', placeholder: 'invite-code' },
  { id: 'devto', name: 'DEV.to', logo: 'devdotto', color: '0A0A0A', urlPrefix: 'https://dev.to/', placeholder: 'username' },
  { id: 'hashnode', name: 'Hashnode', logo: 'hashnode', color: '2962FF', urlPrefix: 'https://hashnode.com/@', placeholder: 'username' },
  { id: 'medium', name: 'Medium', logo: 'medium', color: '000000', urlPrefix: 'https://medium.com/@', placeholder: 'username' },
  { id: 'stackoverflow', name: 'Stack Overflow', logo: 'stackoverflow', color: 'F58025', urlPrefix: 'https://stackoverflow.com/users/', placeholder: 'user-id' },
  { id: 'reddit', name: 'Reddit', logo: 'reddit', color: 'FF4500', urlPrefix: 'https://reddit.com/user/', placeholder: 'username' },
  { id: 'telegram', name: 'Telegram', logo: 'telegram', color: '26A5E4', urlPrefix: 'https://t.me/', placeholder: 'handle' },
  { id: 'mastodon', name: 'Mastodon', logo: 'mastodon', color: '6364FF', urlPrefix: 'https://mastodon.social/@', placeholder: 'handle' },
  { id: 'behance', name: 'Behance', logo: 'behance', color: '1769FF', urlPrefix: 'https://behance.net/', placeholder: 'username' },
  { id: 'dribbble', name: 'Dribbble', logo: 'dribbble', color: 'EA4C89', urlPrefix: 'https://dribbble.com/', placeholder: 'username' },
  { id: 'codepen', name: 'CodePen', logo: 'codepen', color: '000000', urlPrefix: 'https://codepen.io/', placeholder: 'username' },
  { id: 'codesandbox', name: 'CodeSandbox', logo: 'codesandbox', color: '151515', urlPrefix: 'https://codesandbox.io/u/', placeholder: 'username' },
  { id: 'gitlab', name: 'GitLab', logo: 'gitlab', color: 'FC6D26', urlPrefix: 'https://gitlab.com/', placeholder: 'username' },
  { id: 'bitbucket', name: 'Bitbucket', logo: 'bitbucket', color: '0052CC', urlPrefix: 'https://bitbucket.org/', placeholder: 'workspace' },
  { id: 'huggingface', name: 'Hugging Face', logo: 'huggingface', color: 'FFD21E', urlPrefix: 'https://huggingface.co/', placeholder: 'username' },
  { id: 'email', name: 'Email', logo: 'gmail', color: 'EA4335', urlPrefix: 'mailto:', placeholder: 'you@example.com', isUrl: true },
  { id: 'website', name: 'Website', logo: 'googlechrome', color: '4285F4', urlPrefix: '', placeholder: 'https://yoursite.com', isUrl: true },
]

/** Map id → platform */
const SOCIAL_INDEX: Record<string, SocialPlatform> = SOCIAL_CATALOG.reduce(
  (acc, p) => {
    acc[p.id] = p
    return acc
  },
  {} as Record<string, SocialPlatform>,
)

export function getSocial(id: string): SocialPlatform | undefined {
  return SOCIAL_INDEX[id]
}

/** Build the full URL for a social link, given the user-entered value. */
export function buildSocialUrl(platform: SocialPlatform, value: string): string {
  if (platform.isUrl) {
    if (!value) return ''
    return /^https?:\/\//.test(value) ? value : `https://${value}`
  }
  return platform.urlPrefix + value.replace(/^@/g, '')
}

/** Build a shields.io badge URL for a social link. */
export function socialBadgeUrl(platform: SocialPlatform): string {
  const params = new URLSearchParams()
  params.set('style', 'flat-square')
  params.set('logo', platform.logo)
  params.set('logoColor', 'white')
  return `https://img.shields.io/badge/${encodeURIComponent(platform.name)}-${platform.color}?${params.toString()}`
}

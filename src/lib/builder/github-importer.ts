/**
 * GitHub importer — fetches public profile data from the GitHub REST API
 * and pre-fills the builder state.
 *
 * Uses the public API (no auth required, 60 req/hour per IP).
 * https://docs.github.com/en/rest/users/users#get-a-user
 */
import { BuilderState, AboutFact } from './builder-store'

export interface GitHubProfile {
  login: string
  name: string | null
  bio: string | null
  blog: string | null
  location: string | null
  company: string | null
  twitter_username: string | null
  html_url: string
  avatar_url: string
  followers: number
  following: number
  public_repos: number
}

export interface ImportResult {
  success: boolean
  profile?: GitHubProfile
  error?: string
}

export async function fetchGitHubProfile(username: string): Promise<ImportResult> {
  if (!username.trim()) {
    return { success: false, error: 'Username is required' }
  }

  try {
    const res = await fetch(`https://api.github.com/users/${encodeURIComponent(username.trim())}`, {
      headers: {
        'Accept': 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
      },
    })

    if (res.status === 404) {
      return { success: false, error: `User "${username}" not found on GitHub` }
    }

    if (res.status === 403) {
      return { success: false, error: 'Rate limit exceeded (60 req/hour). Try again later.' }
    }

    if (!res.ok) {
      return { success: false, error: `GitHub API error: ${res.status}` }
    }

    const profile: GitHubProfile = await res.json()
    return { success: true, profile }
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Network error — check your connection',
    }
  }
}

/** Convert a GitHub profile into builder state patches. */
export function profileToBuilderPatch(profile: GitHubProfile): Partial<BuilderState> {
  const patch: Partial<BuilderState> = {
    username: profile.login,
    bio: profile.bio || '',
  }

  // Greeting + name
  if (profile.name) {
    patch.greeting = "Hi 👋, I'm"
    // We don't override the username field with the display name,
    // but we use the login for widgets. Tagline gets the name.
  }

  // Socials — pre-fill from profile
  const socials: { id: string; platform: string; value: string }[] = [
    { id: 'github', platform: 'GitHub', value: profile.login },
  ]
  if (profile.twitter_username) {
    socials.push({ id: 'twitter', platform: 'Twitter / X', value: profile.twitter_username })
  }
  if (profile.blog) {
    // Strip protocol for the website field
    const blog = profile.blog.replace(/^https?:\/\//, '').replace(/\/$/, '')
    socials.push({ id: 'website', platform: 'Website', value: blog })
  }
  patch.socials = socials

  // About facts — fill in what we can infer
  const facts: AboutFact[] = [
    { id: 'working', icon: '🔭', label: 'Currently working on', value: profile.company || '' },
    { id: 'learning', icon: '🌱', label: 'Currently learning', value: '' },
    { id: 'collab', icon: '👯', label: 'Looking to collaborate on', value: '' },
    { id: 'help', icon: '🤔', label: 'Looking for help with', value: '' },
    { id: 'ask', icon: '💬', label: 'Ask me about', value: '' },
    { id: 'pronouns', icon: '😄', label: 'Pronouns', value: '' },
    { id: 'fun', icon: '⚡', label: 'Fun fact', value: profile.location ? `Based in ${profile.location}` : '' },
    { id: 'portfolio', icon: '📫', label: 'Portfolio', value: profile.blog || '' },
  ]
  patch.aboutFacts = facts

  return patch
}

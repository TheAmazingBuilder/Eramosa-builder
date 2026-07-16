/**
 * Supabase client — singleton instance.
 *
 * Reads credentials from environment variables.
 * If not configured, the community features use localStorage fallback.
 */
import { createClient, SupabaseClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey)

/** Backward compat — local session cookie name. */
export const SESSION_COOKIE = 'eramosa_session'

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null

// === Types ===

export interface AuthUser {
  id: string
  email: string
  name: string | null
  avatarUrl: string | null
  username: string | null
  createdAt: string
}

/** Event types supported by the community events tab. */
export type EventType = 'hackathon' | 'live-review' | 'workshop'

/** Status of a feature request. */
export type FeatureStatus = 'open' | 'planned' | 'shipped'

/** A community gallery profile (a README showcase entry). */
export interface CommunityProfile {
  id: string
  name: string
  username: string
  bio: string
  avatarUrl: string | null
  techs: string[]
  likes: number
  likedByMe: boolean
  authorId: string | null
  createdAt: string
}

/** A community feedback comment. */
export interface CommunityComment {
  id: string
  text: string
  author: string
  authorId: string | null
  avatarUrl: string | null
  likes: number
  likedByMe: boolean
  createdAt: string
}

/** A feature request posted by the community. */
export interface FeatureRequest {
  id: string
  title: string
  description: string
  category: string
  status: FeatureStatus
  votes: number
  votedByMe: boolean
  authorId: string | null
  authorName: string | null
  createdAt: string
}

/** A community event (hackathon, live review, workshop). */
export interface CommunityEvent {
  id: string
  emoji: string
  title: string
  description: string
  type: EventType
  date: string
  participants: number
  maxParticipants: number | null
  prize: string | null
  joinedByMe: boolean
  hostName: string | null
}

/** Hero stats for the community page header. */
export interface CommunityHeroStats {
  members: number
  readmes: number
  comments: number
  likes: number
  events: number
  features: number
  newsletters: number
}

/** A row in the "trending technologies" list. */
export interface TrendingTech {
  name: string
  count: number
}

/** A row in the "top contributors" list. */
export interface TopContributor {
  userId: string | null
  name: string
  username: string
  avatarUrl: string | null
  readmes: number
  totalLikes: number
}

/** A row in the "recent activity" feed. */
export interface CommunityActivityItem {
  id: string
  type: 'profile_published' | 'comment_posted' | 'feature_requested' | 'event_joined' | 'profile_liked'
  user: string
  avatarUrl: string | null
  action: string
  target: string
  createdAt: string
}

/** README of the Week — current winner + past winners. */
export interface ReadmeOfWeek {
  current: {
    id: string
    name: string
    username: string
    avatarUrl: string | null
    title: string
    excerpt: string
    votes: number
    techs: string[]
    createdAt: string
  } | null
  past: Array<{
    id: string
    name: string
    username: string
    title: string
    votes: number
    createdAt: string
  }>
}

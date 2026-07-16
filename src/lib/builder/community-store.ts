/**
 * community-store.ts
 * ─────────────────────────────────────────────────────────────────────────
 * Local in-browser store for the Eramosa community features.
 *
 * This module used to provide a full local-only fallback for the community
 * page when Supabase was not configured. The community page is now always
 * wired to the real Prisma-backed API (see `/api/community/*`), so the
 * store is no longer used for community content.
 *
 * The file is kept (and stripped of all SEED_* mock data) so any other
 * module that imports `useCommunity` or `selectNewsletterCount` does not
 * break the build. The store now starts empty and exposes the same action
 * signatures, but the actions are no-ops — they exist purely for
 * backward-compatibility while other files are cleaned up.
 *
 * Storage key: `eramosa:community:v2` (bumped from v1 to invalidate any
 * previously-persisted mock seed data on the client).
 */
import * as React from 'react'
import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import type {
  CommunityProfile,
  CommunityComment,
  FeatureRequest,
  CommunityEvent,
} from './supabase-client'

/** Shape of the persisted store. */
interface CommunityState {
  profiles: CommunityProfile[]
  comments: CommunityComment[]
  features: FeatureRequest[]
  events: CommunityEvent[]
  newsletter: string[]

  // profile actions (no-ops — community page now uses the API directly)
  addProfile: (p: Omit<CommunityProfile, 'id' | 'likes' | 'likedByMe' | 'createdAt'>) => void
  toggleProfileLike: (id: string) => void

  // comment actions
  addComment: (text: string, author?: string) => void
  toggleCommentLike: (id: string) => void

  // feature actions
  addFeature: (f: Omit<FeatureRequest, 'id' | 'votes' | 'votedByMe' | 'createdAt' | 'status'>) => void
  toggleFeatureVote: (id: string) => void

  // event actions
  toggleEventJoin: (id: string) => void

  // newsletter
  subscribeNewsletter: (email: string) => void
}

const uid = () => Math.random().toString(36).slice(2, 11)

/**
 * @deprecated The community page now reads/writes through `/api/community/*`
 * exclusively. This store is kept only for backward-compatibility with any
 * code that has not yet been migrated.
 */
export const useCommunity = create<CommunityState>()(
  persist(
    (): CommunityState => ({
      profiles: [],
      comments: [],
      features: [],
      events: [],
      newsletter: [],

      addProfile: () => {},
      toggleProfileLike: () => {},
      addComment: () => {},
      toggleCommentLike: () => {},
      addFeature: () => {},
      toggleFeatureVote: () => {},
      toggleEventJoin: () => {},
      subscribeNewsletter: () => {},
    }),
    {
      name: 'eramosa:community:v2',
      storage: createJSONStorage(() => localStorage),
      version: 2,
    },
  ),
)

/** Convenience selector — current newsletter subscriber count. */
export const selectNewsletterCount = (s: CommunityState) => s.newsletter.length

/**
 * Hydration helper for components that need to render the same on server and
 * client (avoids the Next.js hydration mismatch warning when the persisted
 * state hasn't loaded yet on the server).
 */
export function useHydratedCommunity(): boolean {
  const [hydrated, setHydrated] = React.useState(false)
  React.useEffect(() => setHydrated(true), [])
  return hydrated
}

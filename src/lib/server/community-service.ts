import { db } from '@/lib/db'
import { getSupabaseServerClient, isSupabaseConfigured } from './supabase-server'
import type {
  CommunityProfile,
  CommunityComment,
  FeatureRequest,
  CommunityEvent,
  CommunityHeroStats,
  TrendingTech,
  TopContributor,
  CommunityActivityItem,
  ReadmeOfWeek,
  FeatureStatus,
  EventType,
} from '@/lib/builder/supabase-client'

const DAY_MS = 1000 * 60 * 60 * 24
const WEEK_MS = DAY_MS * 7

// Seed events matching local SQLite database seed
const SEED_EVENTS = [
  {
    emoji: '🏆', title: 'Spring README Hackathon',
    description: '48 hours to ship the most creative README. Top 3 win featured spots + swag.',
    type: 'hackathon', inDays: 7, maxParticipants: 500, prize: 'Featured spot + $500', hostName: 'Eramosa Team',
  },
  {
    emoji: '🎙️', title: 'Live README Review #12',
    description: 'Submit your README and watch our panel roast / praise it live on stream.',
    type: 'live-review', inDays: 2, maxParticipants: 200, prize: 'Hall of Fame feature', hostName: 'Priya Nair',
  },
  {
    emoji: '🛠️', title: 'Workshop: Animated SVG Banners',
    description: 'Hands-on session building the typing-SVG banner from scratch. Bring your laptop.',
    type: 'workshop', inDays: 4, maxParticipants: 100, prize: null, hostName: 'Kai Nakamura',
  },
  {
    emoji: '🏆', title: 'AI Bio Comedy Cup',
    description: 'Write the funniest AI-generated bio. Community votes for the winner.',
    type: 'hackathon', inDays: 10, maxParticipants: 300, prize: 'Badge + pin', hostName: 'Eramosa Team',
  },
  {
    emoji: '🎙️', title: 'Office Hours: README Aesthetics',
    description: 'Open Q&A on banner design, mood themes, and accent colors. Bring your ugliest README.',
    type: 'live-review', inDays: 5, maxParticipants: 150, prize: null, hostName: 'Amara Okafor',
  },
  {
    emoji: '🛠️', title: 'Workshop: OG Cards & Social Preview',
    description: 'Make your README share like a pro — dynamic OG images, Twitter cards, the works.',
    type: 'workshop', inDays: 12, maxParticipants: 80, prize: null, hostName: 'Mira Chen',
  },
]

function parseTechs(raw: string): string[] {
  try {
    const v = JSON.parse(raw)
    return Array.isArray(v) ? v.map(String) : []
  } catch {
    return []
  }
}

function truncate(s: string, n: number): string {
  return s.length > n ? `${s.slice(0, n - 1)}…` : s
}

// === STATS ===

export async function getStats(): Promise<{ hero: CommunityHeroStats; statStrip: any[]; trending: TrendingTech[] }> {
  if (isSupabaseConfigured) {
    const client = (await getSupabaseServerClient())!
    const [
      readmesCount,
      commentsCount,
      profileLikesCount,
      commentLikesCount,
      eventsCount,
      featuresCount,
      newsletterCount,
      profilesData,
    ] = await Promise.all([
      client.from('community_profiles').select('*', { count: 'exact', head: true }),
      client.from('community_comments').select('*', { count: 'exact', head: true }),
      client.from('community_profile_likes').select('*', { count: 'exact', head: true }),
      client.from('community_comment_likes').select('*', { count: 'exact', head: true }),
      client.from('community_events').select('*', { count: 'exact', head: true }),
      client.from('community_feature_requests').select('*', { count: 'exact', head: true }),
      client.from('community_newsletter').select('*', { count: 'exact', head: true }),
      client.from('community_profiles').select('user_id, techs'),
    ])

    const totalLikes = (profileLikesCount.count || 0) + (commentLikesCount.count || 0)
    const readmes = readmesCount.count || 0
    const comments = commentsCount.count || 0

    const uniqueUserIds = new Set(profilesData.data?.map((p) => p.user_id).filter(Boolean))
    const members = uniqueUserIds.size || readmes

    const hero: CommunityHeroStats = {
      members,
      readmes,
      comments,
      likes: totalLikes,
      events: eventsCount.count || 0,
      features: featuresCount.count || 0,
      newsletters: newsletterCount.count || 0,
    }

    const statStrip = [
      { key: 'readmes', label: 'READMEs published', value: readmes },
      { key: 'exports', label: 'Profiles shared', value: readmes },
      { key: 'likes', label: 'Likes given', value: totalLikes },
      { key: 'comments', label: 'Comments', value: comments },
    ]

    const techCounts = new Map<string, number>()
    if (profilesData.data) {
      for (const p of profilesData.data) {
        const techs = Array.isArray(p.techs) ? p.techs : []
        for (const t of techs) {
          const key = t.trim()
          if (!key) continue
          techCounts.set(key, (techCounts.get(key) ?? 0) + 1)
        }
      }
    }

    const trending: TrendingTech[] = Array.from(techCounts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10)

    return { hero, statStrip, trending }
  } else {
    // Local SQLite / Prisma mode
    const [
      members,
      readmes,
      comments,
      profileLikes,
      commentLikes,
      events,
      features,
      newsletters,
      profilesForTechs,
    ] = await Promise.all([
      db.authUser.count(),
      db.communityProfile.count(),
      db.communityComment.count(),
      db.profileLike.count(),
      db.commentLike.count(),
      db.communityEvent.count(),
      db.featureRequest.count(),
      db.newsletterSubscriber.count(),
      db.communityProfile.findMany({ select: { techs: true } }),
    ])

    const totalLikes = profileLikes + commentLikes

    const hero: CommunityHeroStats = {
      members,
      readmes,
      comments,
      likes: totalLikes,
      events,
      features,
      newsletters,
    }

    const statStrip = [
      { key: 'readmes', label: 'READMEs published', value: readmes },
      { key: 'exports', label: 'Profiles shared', value: readmes },
      { key: 'likes', label: 'Likes given', value: totalLikes },
      { key: 'comments', label: 'Comments', value: comments },
    ]

    const techCounts = new Map<string, number>()
    for (const p of profilesForTechs) {
      for (const t of parseTechs(p.techs)) {
        const key = t.trim()
        if (!key) continue
        techCounts.set(key, (techCounts.get(key) ?? 0) + 1)
      }
    }
    const trending: TrendingTech[] = Array.from(techCounts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10)

    return { hero, statStrip, trending }
  }
}

// === PROFILES ===

export async function getProfiles(limit: number, currentUserId?: string): Promise<CommunityProfile[]> {
  if (isSupabaseConfigured) {
    const client = (await getSupabaseServerClient())!
    const { data: rows, error } = await client
      .from('community_profiles')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit)

    if (error || !rows) return []

    let likedIds = new Set<string>()
    if (currentUserId && rows.length > 0) {
      const { data: likes } = await client
        .from('community_profile_likes')
        .select('profile_id')
        .eq('user_id', currentUserId)
        .in('profile_id', rows.map((r) => r.id))
      
      if (likes) {
        likedIds = new Set(likes.map((l) => l.profile_id))
      }
    }

    return rows.map((r) => ({
      id: r.id,
      name: r.name || r.github_username,
      username: r.github_username,
      bio: r.bio || '',
      avatarUrl: r.avatar_url,
      techs: Array.isArray(r.techs) ? r.techs : [],
      likes: r.likes || 0,
      likedByMe: likedIds.has(r.id),
      authorId: r.user_id,
      createdAt: new Date(r.created_at).toISOString(),
    }))
  } else {
    const rows = await db.communityProfile.findMany({
      orderBy: { createdAt: 'desc' },
      take: limit,
    })

    let likedIds = new Set<string>()
    if (currentUserId) {
      const likes = await db.profileLike.findMany({
        where: { userId: currentUserId, profileId: { in: rows.map((r) => r.id) } },
        select: { profileId: true },
      })
      likedIds = new Set(likes.map((l) => l.profileId))
    }

    return rows.map((r) => ({
      id: r.id,
      name: r.name,
      username: r.username,
      bio: r.bio,
      avatarUrl: r.avatarUrl,
      techs: parseTechs(r.techs),
      likes: r.likes,
      likedByMe: likedIds.has(r.id),
      authorId: r.authorId,
      createdAt: r.createdAt.toISOString(),
    }))
  }
}

export async function getProfileById(id: string, currentUserId?: string): Promise<CommunityProfile | null> {
  if (isSupabaseConfigured) {
    const client = (await getSupabaseServerClient())!
    const { data: row, error } = await client
      .from('community_profiles')
      .select('*')
      .eq('id', id)
      .maybeSingle()

    if (error || !row) return null

    let likedByMe = false
    if (currentUserId) {
      const { data: like } = await client
        .from('community_profile_likes')
        .select('id')
        .eq('profile_id', id)
        .eq('user_id', currentUserId)
        .maybeSingle()
      
      likedByMe = Boolean(like)
    }

    return {
      id: row.id,
      name: row.name || row.github_username,
      username: row.github_username,
      bio: row.bio || '',
      avatarUrl: row.avatar_url,
      techs: Array.isArray(row.techs) ? row.techs : [],
      likes: row.likes || 0,
      likedByMe,
      authorId: row.user_id,
      createdAt: new Date(row.created_at).toISOString(),
    }
  } else {
    const row = await db.communityProfile.findUnique({ where: { id } })
    if (!row) return null

    let likedByMe = false
    if (currentUserId) {
      const like = await db.profileLike.findUnique({
        where: { profileId_userId: { profileId: id, userId: currentUserId } },
      })
      likedByMe = Boolean(like)
    }

    return {
      id: row.id,
      name: row.name,
      username: row.username,
      bio: row.bio,
      avatarUrl: row.avatarUrl,
      techs: parseTechs(row.techs),
      likes: row.likes,
      likedByMe,
      authorId: row.authorId,
      createdAt: row.createdAt.toISOString(),
    }
  }
}

export async function submitProfile(
  authorId: string,
  name: string,
  username: string,
  bio: string,
  avatarUrl: string | null,
  techs: string[]
): Promise<CommunityProfile> {
  if (isSupabaseConfigured) {
    const client = (await getSupabaseServerClient())!
    const { data: row, error } = await client
      .from('community_profiles')
      .insert({
        user_id: authorId,
        github_username: username,
        name,
        avatar_url: avatarUrl || `https://i.pravatar.cc/80?u=${encodeURIComponent(username)}`,
        techs,
        bio,
      })
      .select()
      .single()

    if (error || !row) {
      throw new Error(error?.message || 'Failed to submit profile to Supabase.')
    }

    return {
      id: row.id,
      name: row.name || row.github_username,
      username: row.github_username,
      bio: row.bio || '',
      avatarUrl: row.avatar_url,
      techs: Array.isArray(row.techs) ? row.techs : [],
      likes: row.likes || 0,
      likedByMe: false,
      authorId: row.user_id,
      createdAt: new Date(row.created_at).toISOString(),
    }
  } else {
    const row = await db.communityProfile.create({
      data: {
        name,
        username,
        bio,
        avatarUrl: avatarUrl ?? `https://i.pravatar.cc/80?u=${encodeURIComponent(username)}`,
        techs: JSON.stringify(techs),
        authorId,
      },
    })

    return {
      id: row.id,
      name: row.name,
      username: row.username,
      bio: row.bio,
      avatarUrl: row.avatarUrl,
      techs,
      likes: row.likes,
      likedByMe: false,
      authorId: row.authorId,
      createdAt: row.createdAt.toISOString(),
    }
  }
}

export async function toggleProfileLike(userId: string, profileId: string): Promise<{ liked: boolean; likes: number }> {
  if (isSupabaseConfigured) {
    const client = (await getSupabaseServerClient())!
    const { data: existing } = await client
      .from('community_profile_likes')
      .select('id')
      .eq('profile_id', profileId)
      .eq('user_id', userId)
      .maybeSingle()

    if (existing) {
      await client.from('community_profile_likes').delete().eq('id', existing.id)
      const { data: profile } = await client.from('community_profiles').select('likes').eq('id', profileId).single()
      return { liked: false, likes: profile?.likes ?? 0 }
    } else {
      await client.from('community_profile_likes').insert({ profile_id: profileId, user_id: userId })
      const { data: profile } = await client.from('community_profiles').select('likes').eq('id', profileId).single()
      return { liked: true, likes: profile?.likes ?? 0 }
    }
  } else {
    const profile = await db.communityProfile.findUnique({ where: { id: profileId } })
    if (!profile) throw new Error('Profile not found.')

    const existing = await db.profileLike.findUnique({
      where: { profileId_userId: { profileId, userId } },
    })

    if (existing) {
      await db.$transaction([
        db.profileLike.delete({ where: { id: existing.id } }),
        db.communityProfile.update({ where: { id: profileId }, data: { likes: { decrement: 1 } } }),
      ])
      return { liked: false, likes: profile.likes - 1 }
    } else {
      await db.$transaction([
        db.profileLike.create({ data: { profileId, userId } }),
        db.communityProfile.update({ where: { id: profileId }, data: { likes: { increment: 1 } } }),
      ])
      return { liked: true, likes: profile.likes + 1 }
    }
  }
}

export async function deleteProfile(userId: string, profileId: string): Promise<boolean> {
  if (isSupabaseConfigured) {
    const client = (await getSupabaseServerClient())!
    const { error } = await client
      .from('community_profiles')
      .delete()
      .eq('id', profileId)
      .eq('user_id', userId)
    
    if (error) throw new Error(error.message)
    return true
  } else {
    const profile = await db.communityProfile.findUnique({ where: { id: profileId } })
    if (!profile) throw new Error('Profile not found.')
    if (profile.authorId !== userId) throw new Error('Unauthorized.')

    await db.communityProfile.delete({ where: { id: profileId } })
    return true
  }
}

// === COMMENTS ===

export async function getComments(limit: number, currentUserId?: string): Promise<CommunityComment[]> {
  if (isSupabaseConfigured) {
    const client = (await getSupabaseServerClient())!
    const { data: rows, error } = await client
      .from('community_comments')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit)

    if (error || !rows) return []

    let likedIds = new Set<string>()
    if (currentUserId && rows.length > 0) {
      const { data: likes } = await client
        .from('community_comment_likes')
        .select('comment_id')
        .eq('user_id', currentUserId)
        .in('comment_id', rows.map((r) => r.id))
      
      if (likes) {
        likedIds = new Set(likes.map((l) => l.comment_id))
      }
    }

    return rows.map((r) => ({
      id: r.id,
      text: r.text,
      author: r.author_username,
      authorId: r.user_id,
      avatarUrl: r.avatar_url,
      likes: r.likes || 0,
      likedByMe: likedIds.has(r.id),
      createdAt: new Date(r.created_at).toISOString(),
    }))
  } else {
    const rows = await db.communityComment.findMany({
      orderBy: { createdAt: 'desc' },
      take: limit,
    })

    let likedIds = new Set<string>()
    if (currentUserId) {
      const likes = await db.commentLike.findMany({
        where: { userId: currentUserId, commentId: { in: rows.map((r) => r.id) } },
        select: { commentId: true },
      })
      likedIds = new Set(likes.map((l) => l.commentId))
    }

    return rows.map((r) => ({
      id: r.id,
      text: r.text,
      author: r.authorName,
      authorId: r.authorId,
      avatarUrl: r.avatarUrl,
      likes: r.likes,
      likedByMe: likedIds.has(r.id),
      createdAt: r.createdAt.toISOString(),
    }))
  }
}

export async function getCommentById(id: string, currentUserId?: string): Promise<CommunityComment | null> {
  if (isSupabaseConfigured) {
    const client = (await getSupabaseServerClient())!
    const { data: row, error } = await client
      .from('community_comments')
      .select('*')
      .eq('id', id)
      .maybeSingle()

    if (error || !row) return null

    let likedByMe = false
    if (currentUserId) {
      const { data: like } = await client
        .from('community_comment_likes')
        .select('id')
        .eq('comment_id', id)
        .eq('user_id', currentUserId)
        .maybeSingle()
      
      likedByMe = Boolean(like)
    }

    return {
      id: row.id,
      text: row.text,
      author: row.author_username,
      authorId: row.user_id,
      avatarUrl: row.avatar_url,
      likes: row.likes || 0,
      likedByMe,
      createdAt: new Date(row.created_at).toISOString(),
    }
  } else {
    const row = await db.communityComment.findUnique({ where: { id } })
    if (!row) return null

    let likedByMe = false
    if (currentUserId) {
      const like = await db.commentLike.findUnique({
        where: { commentId_userId: { commentId: id, userId: currentUserId } },
      })
      likedByMe = Boolean(like)
    }

    return {
      id: row.id,
      text: row.text,
      author: row.authorName,
      authorId: row.authorId,
      avatarUrl: row.avatarUrl,
      likes: row.likes,
      likedByMe,
      createdAt: row.createdAt.toISOString(),
    }
  }
}

export async function submitComment(
  userId: string,
  text: string,
  authorName: string,
  avatarUrl: string | null
): Promise<CommunityComment> {
  if (isSupabaseConfigured) {
    const client = (await getSupabaseServerClient())!
    const { data: row, error } = await client
      .from('community_comments')
      .insert({
        user_id: userId,
        author_username: authorName,
        avatar_url: avatarUrl,
        text,
      })
      .select()
      .single()

    if (error || !row) throw new Error(error?.message || 'Failed to submit comment to Supabase.')

    return {
      id: row.id,
      text: row.text,
      author: row.author_username,
      authorId: row.user_id,
      avatarUrl: row.avatar_url,
      likes: row.likes || 0,
      likedByMe: false,
      createdAt: new Date(row.created_at).toISOString(),
    }
  } else {
    const row = await db.communityComment.create({
      data: {
        text,
        authorName,
        authorId: userId,
        avatarUrl,
      },
    })

    return {
      id: row.id,
      text: row.text,
      author: row.authorName,
      authorId: row.authorId,
      avatarUrl: row.avatarUrl,
      likes: row.likes,
      likedByMe: false,
      createdAt: row.createdAt.toISOString(),
    }
  }
}

export async function toggleCommentLike(userId: string, commentId: string): Promise<{ liked: boolean; likes: number }> {
  if (isSupabaseConfigured) {
    const client = (await getSupabaseServerClient())!
    const { data: existing } = await client
      .from('community_comment_likes')
      .select('id')
      .eq('comment_id', commentId)
      .eq('user_id', userId)
      .maybeSingle()

    if (existing) {
      await client.from('community_comment_likes').delete().eq('id', existing.id)
      const { data: comment } = await client.from('community_comments').select('likes').eq('id', commentId).single()
      return { liked: false, likes: comment?.likes ?? 0 }
    } else {
      await client.from('community_comment_likes').insert({ comment_id: commentId, user_id: userId })
      const { data: comment } = await client.from('community_comments').select('likes').eq('id', commentId).single()
      return { liked: true, likes: comment?.likes ?? 0 }
    }
  } else {
    const comment = await db.communityComment.findUnique({ where: { id: commentId } })
    if (!comment) throw new Error('Comment not found.')

    const existing = await db.commentLike.findUnique({
      where: { commentId_userId: { commentId, userId } },
    })

    if (existing) {
      await db.$transaction([
        db.commentLike.delete({ where: { id: existing.id } }),
        db.communityComment.update({ where: { id: commentId }, data: { likes: { decrement: 1 } } }),
      ])
      return { liked: false, likes: comment.likes - 1 }
    } else {
      await db.$transaction([
        db.commentLike.create({ data: { commentId, userId } }),
        db.communityComment.update({ where: { id: commentId }, data: { likes: { increment: 1 } } }),
      ])
      return { liked: true, likes: comment.likes + 1 }
    }
  }
}

export async function deleteComment(userId: string, commentId: string): Promise<boolean> {
  if (isSupabaseConfigured) {
    const client = (await getSupabaseServerClient())!
    const { error } = await client
      .from('community_comments')
      .delete()
      .eq('id', commentId)
      .eq('user_id', userId)

    if (error) throw new Error(error.message)
    return true
  } else {
    const comment = await db.communityComment.findUnique({ where: { id: commentId } })
    if (!comment) throw new Error('Comment not found.')
    if (comment.authorId !== userId) throw new Error('Unauthorized.')

    await db.communityComment.delete({ where: { id: commentId } })
    return true
  }
}

// === EVENTS ===

export async function getEvents(typeFilter?: string | null, currentUserId?: string): Promise<CommunityEvent[]> {
  if (isSupabaseConfigured) {
    const client = (await getSupabaseServerClient())!
    
    // Check and seed if table is empty
    const { count } = await client.from('community_events').select('*', { count: 'exact', head: true })
    if (count === 0) {
      await client.from('community_events').insert(
        SEED_EVENTS.map((s) => ({
          image_emoji: s.emoji,
          title: s.title,
          description: s.description,
          type: s.type,
          start_date: new Date(Date.now() + s.inDays * DAY_MS).toISOString(),
          end_date: new Date(Date.now() + s.inDays * DAY_MS + 2 * 60 * 60 * 1000).toISOString(),
          max_participants: s.maxParticipants,
          prize: s.prize,
          host_name: s.hostName,
        }))
      )
    }

    let query = client.from('community_events').select('*')
    if (typeFilter) {
      query = query.eq('type', typeFilter)
    }
    const { data: rows, error } = await query.order('start_date', { ascending: true })
    if (error || !rows) return []

    let joinedIds = new Set<string>()
    if (currentUserId && rows.length > 0) {
      const { data: signups } = await client
        .from('community_event_participants')
        .select('event_id')
        .eq('user_id', currentUserId)
        .in('event_id', rows.map((r) => r.id))
      
      if (signups) {
        joinedIds = new Set(signups.map((s) => s.event_id))
      }
    }

    return rows.map((r) => ({
      id: r.id,
      emoji: r.image_emoji || '🎯',
      title: r.title,
      description: r.description || '',
      type: r.type as EventType,
      date: new Date(r.start_date).toISOString(),
      participants: r.participants || 0,
      maxParticipants: r.max_participants,
      prize: r.prize,
      joinedByMe: joinedIds.has(r.id),
      hostName: r.host_name,
    }))
  } else {
    // Seed locally if empty
    const count = await db.communityEvent.count()
    if (count === 0) {
      await db.communityEvent.createMany({
        data: SEED_EVENTS.map((s) => ({
          emoji: s.emoji,
          title: s.title,
          description: s.description,
          type: s.type,
          date: new Date(Date.now() + s.inDays * DAY_MS),
          maxParticipants: s.maxParticipants,
          prize: s.prize,
          hostName: s.hostName,
        })),
      })
    }

    const rows = await db.communityEvent.findMany({
      where: typeFilter ? { type: typeFilter } : undefined,
      orderBy: { date: 'asc' },
    })

    const signups = await db.eventSignup.groupBy({
      by: ['eventId'],
      _count: { _all: true },
    })
    const counts = new Map<string, number>()
    for (const s of signups) counts.set(s.eventId, s._count._all)

    let joinedIds = new Set<string>()
    if (currentUserId) {
      const mine = await db.eventSignup.findMany({
        where: { userId: currentUserId, eventId: { in: rows.map((r) => r.id) } },
        select: { eventId: true },
      })
      joinedIds = new Set(mine.map((m) => m.eventId))
    }

    return rows.map((r) => ({
      id: r.id,
      emoji: r.emoji,
      title: r.title,
      description: r.description,
      type: r.type as EventType,
      date: r.date.toISOString(),
      participants: counts.get(r.id) ?? 0,
      maxParticipants: r.maxParticipants,
      prize: r.prize,
      joinedByMe: joinedIds.has(r.id),
      hostName: r.hostName,
    }))
  }
}

export async function toggleEventJoin(userId: string, eventId: string): Promise<{ joined: boolean; participants: number }> {
  if (isSupabaseConfigured) {
    const client = (await getSupabaseServerClient())!
    
    // Check if event exists
    const { data: event } = await client.from('community_events').select('*').eq('id', eventId).single()
    if (!event) throw new Error('Event not found.')

    const { data: existing } = await client
      .from('community_event_participants')
      .select('id')
      .eq('event_id', eventId)
      .eq('user_id', userId)
      .maybeSingle()

    if (existing) {
      await client.from('community_event_participants').delete().eq('id', existing.id)
      const { data: updatedEvent } = await client.from('community_events').select('participants').eq('id', eventId).single()
      return { joined: false, participants: updatedEvent?.participants ?? 0 }
    } else {
      // Enforce capacity
      if (event.max_participants !== null) {
        const { count } = await client
          .from('community_event_participants')
          .select('*', { count: 'exact', head: true })
          .eq('event_id', eventId)
        
        if ((count || 0) >= event.max_participants) {
          throw new Error('This event is full.')
        }
      }

      await client.from('community_event_participants').insert({ event_id: eventId, user_id: userId })
      const { data: updatedEvent } = await client.from('community_events').select('participants').eq('id', eventId).single()
      return { joined: true, participants: updatedEvent?.participants ?? 0 }
    }
  } else {
    const event = await db.communityEvent.findUnique({ where: { id: eventId } })
    if (!event) throw new Error('Event not found.')

    const existing = await db.eventSignup.findUnique({
      where: { eventId_userId: { eventId, userId } },
    })

    if (existing) {
      await db.eventSignup.delete({ where: { id: existing.id } })
      const participants = await db.eventSignup.count({ where: { eventId } })
      return { joined: false, participants }
    }

    if (event.maxParticipants !== null) {
      const current = await db.eventSignup.count({ where: { eventId } })
      if (current >= event.maxParticipants) {
        throw new Error('This event is full.')
      }
    }

    await db.eventSignup.create({ data: { eventId, userId } })
    const participants = await db.eventSignup.count({ where: { eventId } })
    return { joined: true, participants }
  }
}

// === FEATURES ===

export async function getFeatures(limit: number, currentUserId?: string): Promise<FeatureRequest[]> {
  if (isSupabaseConfigured) {
    const client = (await getSupabaseServerClient())!
    const { data: rows, error } = await client
      .from('community_feature_requests')
      .select('*')
      .order('votes', { ascending: false })
      .order('created_at', { ascending: false })
      .limit(limit)

    if (error || !rows) return []

    let votedIds = new Set<string>()
    if (currentUserId && rows.length > 0) {
      const { data: votes } = await client
        .from('community_feature_votes')
        .select('feature_id')
        .eq('user_id', currentUserId)
        .in('feature_id', rows.map((r) => r.id))
      
      if (votes) {
        votedIds = new Set(votes.map((v) => v.feature_id))
      }
    }

    return rows.map((r) => ({
      id: r.id,
      title: r.title,
      description: r.description || '',
      category: r.category || 'General',
      status: r.status as FeatureStatus,
      votes: r.votes || 0,
      votedByMe: votedIds.has(r.id),
      authorId: r.user_id,
      authorName: r.author_username,
      createdAt: new Date(r.created_at).toISOString(),
    }))
  } else {
    const rows = await db.featureRequest.findMany({
      orderBy: [{ votes: 'desc' }, { createdAt: 'desc' }],
      take: limit,
    })

    let votedIds = new Set<string>()
    if (currentUserId) {
      const votes = await db.featureVote.findMany({
        where: { userId: currentUserId, featureId: { in: rows.map((r) => r.id) } },
        select: { featureId: true },
      })
      votedIds = new Set(votes.map((v) => v.featureId))
    }

    return rows.map((r) => ({
      id: r.id,
      title: r.title,
      description: r.description,
      category: r.category,
      status: r.status as FeatureStatus,
      votes: r.votes,
      votedByMe: votedIds.has(r.id),
      authorId: r.authorId,
      authorName: r.authorName,
      createdAt: r.createdAt.toISOString(),
    }))
  }
}

export async function getFeatureById(id: string, currentUserId?: string): Promise<FeatureRequest | null> {
  if (isSupabaseConfigured) {
    const client = (await getSupabaseServerClient())!
    const { data: row, error } = await client
      .from('community_feature_requests')
      .select('*')
      .eq('id', id)
      .maybeSingle()

    if (error || !row) return null

    let votedByMe = false
    if (currentUserId) {
      const { data: vote } = await client
        .from('community_feature_votes')
        .select('id')
        .eq('feature_id', id)
        .eq('user_id', currentUserId)
        .maybeSingle()
      
      votedByMe = Boolean(vote)
    }

    return {
      id: row.id,
      title: row.title,
      description: row.description || '',
      category: row.category || 'General',
      status: row.status as FeatureStatus,
      votes: row.votes || 0,
      votedByMe,
      authorId: row.user_id,
      authorName: row.author_username,
      createdAt: new Date(row.created_at).toISOString(),
    }
  } else {
    const row = await db.featureRequest.findUnique({ where: { id } })
    if (!row) return null

    let votedByMe = false
    if (currentUserId) {
      const vote = await db.featureVote.findUnique({
        where: { featureId_userId: { featureId: id, userId: currentUserId } },
      })
      votedByMe = Boolean(vote)
    }

    return {
      id: row.id,
      title: row.title,
      description: row.description,
      category: row.category,
      status: row.status as FeatureStatus,
      votes: row.votes,
      votedByMe,
      authorId: row.authorId,
      authorName: row.authorName,
      createdAt: row.createdAt.toISOString(),
    }
  }
}

export async function submitFeature(
  userId: string,
  authorName: string,
  title: string,
  description: string,
  category: string
): Promise<FeatureRequest> {
  if (isSupabaseConfigured) {
    const client = (await getSupabaseServerClient())!
    const { data: row, error } = await client
      .from('community_feature_requests')
      .insert({
        user_id: userId,
        author_username: authorName,
        title,
        description,
        category,
      })
      .select()
      .single()

    if (error || !row) throw new Error(error?.message || 'Failed to submit feature request to Supabase.')

    return {
      id: row.id,
      title: row.title,
      description: row.description || '',
      category: row.category || 'General',
      status: row.status as FeatureStatus,
      votes: row.votes || 0,
      votedByMe: false,
      authorId: row.user_id,
      authorName: row.author_username,
      createdAt: new Date(row.created_at).toISOString(),
    }
  } else {
    const row = await db.featureRequest.create({
      data: {
        title,
        description,
        category,
        authorId: userId,
        authorName,
      },
    })

    return {
      id: row.id,
      title: row.title,
      description: row.description,
      category: row.category,
      status: row.status as FeatureStatus,
      votes: row.votes,
      votedByMe: false,
      authorId: row.authorId,
      authorName: row.authorName,
      createdAt: row.createdAt.toISOString(),
    }
  }
}

export async function toggleFeatureVote(userId: string, featureId: string): Promise<{ voted: boolean; votes: number }> {
  if (isSupabaseConfigured) {
    const client = (await getSupabaseServerClient())!
    const { data: existing } = await client
      .from('community_feature_votes')
      .select('id')
      .eq('feature_id', featureId)
      .eq('user_id', userId)
      .maybeSingle()

    if (existing) {
      await client.from('community_feature_votes').delete().eq('id', existing.id)
      const { data: feature } = await client.from('community_feature_requests').select('votes').eq('id', featureId).single()
      return { voted: false, votes: feature?.votes ?? 0 }
    } else {
      await client.from('community_feature_votes').insert({ feature_id: featureId, user_id: userId })
      const { data: feature } = await client.from('community_feature_requests').select('votes').eq('id', featureId).single()
      return { voted: true, votes: feature?.votes ?? 0 }
    }
  } else {
    const feature = await db.featureRequest.findUnique({ where: { id: featureId } })
    if (!feature) throw new Error('Feature request not found.')

    const existing = await db.featureVote.findUnique({
      where: { featureId_userId: { featureId, userId } },
    })

    if (existing) {
      await db.$transaction([
        db.featureVote.delete({ where: { id: existing.id } }),
        db.featureRequest.update({ where: { id: featureId }, data: { votes: { decrement: 1 } } }),
      ])
      return { voted: false, votes: feature.votes - 1 }
    } else {
      await db.$transaction([
        db.featureVote.create({ data: { featureId, userId } }),
        db.featureRequest.update({ where: { id: featureId }, data: { votes: { increment: 1 } } }),
      ])
      return { voted: true, votes: feature.votes + 1 }
    }
  }
}

export async function deleteFeature(userId: string, featureId: string): Promise<boolean> {
  if (isSupabaseConfigured) {
    const client = (await getSupabaseServerClient())!
    const { error } = await client
      .from('community_feature_requests')
      .delete()
      .eq('id', featureId)
      .eq('user_id', userId)

    if (error) throw new Error(error.message)
    return true
  } else {
    const feature = await db.featureRequest.findUnique({ where: { id: featureId } })
    if (!feature) throw new Error('Feature request not found.')
    if (feature.authorId !== userId) throw new Error('Unauthorized.')

    await db.featureRequest.delete({ where: { id: featureId } })
    return true
  }
}

// === NEWSLETTER ===

export async function subscribeNewsletter(email: string): Promise<{ ok: boolean; alreadySubscribed: boolean }> {
  if (isSupabaseConfigured) {
    const client = (await getSupabaseServerClient())!
    const { data: existing } = await client
      .from('community_newsletter')
      .select('id')
      .eq('email', email)
      .maybeSingle()

    if (existing) {
      return { ok: true, alreadySubscribed: true }
    }

    const { error } = await client.from('community_newsletter').insert({ email })
    if (error) throw new Error(error.message)

    return { ok: true, alreadySubscribed: false }
  } else {
    const existing = await db.newsletterSubscriber.findUnique({ where: { email } })
    if (existing) {
      return { ok: true, alreadySubscribed: true }
    }

    await db.newsletterSubscriber.create({ data: { email } })
    return { ok: true, alreadySubscribed: false }
  }
}

// === README OF THE WEEK ===

export async function getReadmeOfWeek(): Promise<ReadmeOfWeek> {
  if (isSupabaseConfigured) {
    const client = (await getSupabaseServerClient())!
    const weekAgoStr = new Date(Date.now() - WEEK_MS).toISOString()

    const { data: recent } = await client
      .from('community_profiles')
      .select('*')
      .gte('created_at', weekAgoStr)
      .order('likes', { ascending: false })
      .order('created_at', { ascending: false })
      .limit(1)

    let currentRow = recent?.[0]
    if (!currentRow) {
      const { data: overall } = await client
        .from('community_profiles')
        .select('*')
        .order('likes', { ascending: false })
        .order('created_at', { ascending: false })
        .limit(1)
      currentRow = overall?.[0]
    }

    const current: ReadmeOfWeek['current'] = currentRow
      ? {
          id: currentRow.id,
          name: currentRow.name || currentRow.github_username,
          username: currentRow.github_username,
          avatarUrl: currentRow.avatar_url,
          title: `${currentRow.name || currentRow.github_username} — @${currentRow.github_username}`,
          excerpt: currentRow.bio || '',
          votes: currentRow.likes || 0,
          techs: Array.isArray(currentRow.techs) ? currentRow.techs : [],
          createdAt: new Date(currentRow.created_at).toISOString(),
        }
      : null

    let query = client.from('community_profiles').select('*')
    if (currentRow) {
      query = query.ne('id', currentRow.id)
    }
    const { data: pastRows } = await query
      .order('likes', { ascending: false })
      .order('created_at', { ascending: false })
      .limit(5)

    const past: ReadmeOfWeek['past'] = pastRows
      ? pastRows.map((r) => ({
          id: r.id,
          name: r.name || r.github_username,
          username: r.github_username,
          title: `${r.name || r.github_username} — @${r.github_username}`,
          votes: r.likes || 0,
          createdAt: new Date(r.created_at).toISOString(),
        }))
      : []

    return { current, past }
  } else {
    const weekAgo = new Date(Date.now() - WEEK_MS)

    const recent = await db.communityProfile.findMany({
      where: { createdAt: { gte: weekAgo } },
      orderBy: [{ likes: 'desc' }, { createdAt: 'desc' }],
      take: 1,
    })

    const currentRow = recent[0] ??
      (await db.communityProfile.findFirst({
        orderBy: [{ likes: 'desc' }, { createdAt: 'desc' }],
      }))

    const current: ReadmeOfWeek['current'] = currentRow
      ? {
          id: currentRow.id,
          name: currentRow.name,
          username: currentRow.username,
          avatarUrl: currentRow.avatarUrl,
          title: `${currentRow.name} — @${currentRow.username}`,
          excerpt: currentRow.bio,
          votes: currentRow.likes,
          techs: parseTechs(currentRow.techs),
          createdAt: currentRow.createdAt.toISOString(),
        }
      : null

    const pastRows = await db.communityProfile.findMany({
      where: currentRow ? { id: { not: currentRow.id } } : undefined,
      orderBy: [{ likes: 'desc' }, { createdAt: 'desc' }],
      take: 5,
    })

    const past: ReadmeOfWeek['past'] = pastRows.map((r) => ({
      id: r.id,
      name: r.name,
      username: r.username,
      title: `${r.name} — @${r.username}`,
      votes: r.likes,
      createdAt: r.createdAt.toISOString(),
    }))

    return { current, past }
  }
}

// === RECENT ACTIVITY ===

export async function getRecentActivity(limit: number): Promise<CommunityActivityItem[]> {
  if (isSupabaseConfigured) {
    const client = (await getSupabaseServerClient())!
    
    // Fetch source activity tables in parallel
    const [profilesRes, commentsRes, featuresRes, signupsRes, likesRes] = await Promise.all([
      client.from('community_profiles').select('id, name, github_username, avatar_url, bio, created_at').order('created_at', { ascending: false }).limit(limit),
      client.from('community_comments').select('id, author_username, avatar_url, text, created_at').order('created_at', { ascending: false }).limit(limit),
      client.from('community_feature_requests').select('id, author_username, title, created_at').order('created_at', { ascending: false }).limit(limit),
      client.from('community_event_participants').select('id, event_id, user_id, created_at').order('created_at', { ascending: false }).limit(limit),
      client.from('community_profile_likes').select('id, profile_id, user_id, created_at').order('created_at', { ascending: false }).limit(limit),
    ])

    const profiles = profilesRes.data || []
    const comments = commentsRes.data || []
    const features = featuresRes.data || []
    const signups = signupsRes.data || []
    const likes = likesRes.data || []

    // Collect all user IDs to resolve profile info (name, avatar, username)
    const userIds = new Set<string>()
    signups.forEach((s) => s.user_id && userIds.add(s.user_id))
    likes.forEach((l) => l.user_id && userIds.add(l.user_id))

    // Collect target IDs to resolve (event title, liked profile username)
    const eventIds = new Set<string>(signups.map((s) => s.event_id).filter(Boolean))
    const likedProfileIds = new Set<string>(likes.map((l) => l.profile_id).filter(Boolean))

    const [userProfilesRes, eventsRes, likedProfilesRes] = await Promise.all([
      userIds.size > 0
        ? client.from('community_profiles').select('user_id, name, github_username, avatar_url').in('user_id', Array.from(userIds))
        : Promise.resolve({ data: [] }),
      eventIds.size > 0
        ? client.from('community_events').select('id, title').in('id', Array.from(eventIds))
        : Promise.resolve({ data: [] }),
      likedProfileIds.size > 0
        ? client.from('community_profiles').select('id, name, github_username').in('id', Array.from(likedProfileIds))
        : Promise.resolve({ data: [] }),
    ])

    // Build lookup maps
    const userMap = new Map<string, { name: string; avatarUrl: string | null }>()
    if (userProfilesRes.data) {
      for (const up of userProfilesRes.data) {
        userMap.set(up.user_id, {
          name: up.name || up.github_username,
          avatarUrl: up.avatar_url,
        })
      }
    }

    const eventMap = new Map<string, string>()
    if (eventsRes.data) {
      for (const ev of eventsRes.data) {
        eventMap.set(ev.id, ev.title)
      }
    }

    const profileMap = new Map<string, string>()
    if (likedProfilesRes.data) {
      for (const lp of likedProfilesRes.data) {
        profileMap.set(lp.id, lp.github_username)
      }
    }

    const items: CommunityActivityItem[] = []

    for (const p of profiles) {
      items.push({
        id: `profile:${p.id}`,
        type: 'profile_published',
        user: p.name || p.github_username,
        avatarUrl: p.avatar_url,
        action: 'published a new README',
        target: p.github_username ? `@${p.github_username}` : 'a profile',
        createdAt: new Date(p.created_at).toISOString(),
      })
    }

    for (const c of comments) {
      items.push({
        id: `comment:${c.id}`,
        type: 'comment_posted',
        user: c.author_username,
        avatarUrl: c.avatar_url,
        action: 'posted a comment',
        target: truncate(c.text || '', 60),
        createdAt: new Date(c.created_at).toISOString(),
      })
    }

    for (const f of features) {
      items.push({
        id: `feature:${f.id}`,
        type: 'feature_requested',
        user: f.author_username || 'Someone',
        avatarUrl: null,
        action: 'requested a feature',
        target: f.title,
        createdAt: new Date(f.created_at).toISOString(),
      })
    }

    for (const s of signups) {
      const u = userMap.get(s.user_id)
      items.push({
        id: `signup:${s.id}`,
        type: 'event_joined',
        user: u?.name || 'Someone',
        avatarUrl: u?.avatarUrl || null,
        action: 'joined the event',
        target: eventMap.get(s.event_id) || 'an event',
        createdAt: new Date(s.created_at).toISOString(),
      })
    }

    for (const l of likes) {
      const u = userMap.get(l.user_id)
      const targetUser = profileMap.get(l.profile_id)
      items.push({
        id: `like:${l.id}`,
        type: 'profile_liked',
        user: u?.name || 'Someone',
        avatarUrl: u?.avatarUrl || null,
        action: 'liked',
        target: targetUser ? `@${targetUser}'s profile` : 'a profile',
        createdAt: new Date(l.created_at).toISOString(),
      })
    }

    items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    return items.slice(0, limit)
  } else {
    // Local SQLite / Prisma
    const [profiles, comments, features, signups, likes] = await Promise.all([
      db.communityProfile.findMany({
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: { id: true, name: true, username: true, avatarUrl: true, bio: true, createdAt: true },
      }),
      db.communityComment.findMany({
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: { id: true, authorName: true, avatarUrl: true, text: true, createdAt: true },
      }),
      db.featureRequest.findMany({
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: { id: true, authorName: true, title: true, createdAt: true },
      }),
      db.eventSignup.findMany({
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { name: true, avatarUrl: true } },
          event: { select: { title: true } },
        },
      }),
      db.profileLike.findMany({
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { name: true, avatarUrl: true } },
          profile: { select: { name: true, username: true } },
        },
      }),
    ])

    const items: CommunityActivityItem[] = []

    for (const p of profiles) {
      items.push({
        id: `profile:${p.id}`,
        type: 'profile_published',
        user: p.name,
        avatarUrl: p.avatarUrl,
        action: 'published a new README',
        target: p.username ? `@${p.username}` : 'a profile',
        createdAt: p.createdAt.toISOString(),
      })
    }

    for (const c of comments) {
      items.push({
        id: `comment:${c.id}`,
        type: 'comment_posted',
        user: c.authorName,
        avatarUrl: c.avatarUrl,
        action: 'posted a comment',
        target: truncate(c.text, 60),
        createdAt: c.createdAt.toISOString(),
      })
    }

    for (const f of features) {
      items.push({
        id: `feature:${f.id}`,
        type: 'feature_requested',
        user: f.authorName ?? 'Someone',
        avatarUrl: null,
        action: 'requested a feature',
        target: f.title,
        createdAt: f.createdAt.toISOString(),
      })
    }

    for (const s of signups) {
      items.push({
        id: `signup:${s.id}`,
        type: 'event_joined',
        user: s.user?.name ?? 'Someone',
        avatarUrl: s.user?.avatarUrl ?? null,
        action: 'joined the event',
        target: s.event?.title ?? 'an event',
        createdAt: s.createdAt.toISOString(),
      })
    }

    for (const l of likes) {
      items.push({
        id: `like:${l.id}`,
        type: 'profile_liked',
        user: l.user?.name ?? 'Someone',
        avatarUrl: l.user?.avatarUrl ?? null,
        action: 'liked',
        target: l.profile ? `@${l.profile.username}'s profile` : 'a profile',
        createdAt: l.createdAt.toISOString(),
      })
    }

    items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    return items.slice(0, limit)
  }
}

// === TOP CONTRIBUTORS ===

export async function getContributors(limit: number): Promise<TopContributor[]> {
  if (isSupabaseConfigured) {
    const client = (await getSupabaseServerClient())!
    const { data: rows, error } = await client
      .from('community_profiles')
      .select('user_id, name, github_username, avatar_url, likes')

    if (error || !rows) return []

    // Aggregate in memory
    const byAuthor = new Map<string, {
      userId: string
      name: string
      username: string
      avatarUrl: string | null
      readmes: number
      totalLikes: number
    }>()

    for (const r of rows) {
      if (!r.user_id) continue
      const existing = byAuthor.get(r.user_id)
      if (existing) {
        existing.readmes += 1
        existing.totalLikes += (r.likes || 0)
      } else {
        byAuthor.set(r.user_id, {
          userId: r.user_id,
          name: r.name || r.github_username,
          username: r.github_username,
          avatarUrl: r.avatar_url,
          readmes: 1,
          totalLikes: r.likes || 0,
        })
      }
    }

    return Array.from(byAuthor.values())
      .sort((a, b) => b.readmes - a.readmes || b.totalLikes - a.totalLikes)
      .slice(0, limit)
      .map((c) => ({
        userId: c.userId,
        name: c.name,
        username: c.username,
        avatarUrl: c.avatarUrl,
        readmes: c.readmes,
        totalLikes: c.totalLikes,
      }))
  } else {
    const rows = await db.communityProfile.findMany({
      where: { authorId: { not: null } },
      select: {
        authorId: true,
        name: true,
        username: true,
        avatarUrl: true,
        likes: true,
      },
    })

    const byAuthor = new Map<string, {
      userId: string
      name: string
      username: string
      avatarUrl: string | null
      readmes: number
      totalLikes: number
    }>()

    for (const r of rows) {
      if (!r.authorId) continue
      const existing = byAuthor.get(r.authorId)
      if (existing) {
        existing.readmes += 1
        existing.totalLikes += r.likes
      } else {
        byAuthor.set(r.authorId, {
          userId: r.authorId,
          name: r.name,
          username: r.username,
          avatarUrl: r.avatarUrl,
          readmes: 1,
          totalLikes: r.likes,
        })
      }
    }

    return Array.from(byAuthor.values())
      .sort((a, b) => b.readmes - a.readmes || b.totalLikes - a.totalLikes)
      .slice(0, limit)
      .map((c) => ({
        userId: c.userId,
        name: c.name,
        username: c.username,
        avatarUrl: c.avatarUrl,
        readmes: c.readmes,
        totalLikes: c.totalLikes,
      }))
  }
}

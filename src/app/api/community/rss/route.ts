/**
 * GET /api/community/rss
 *
 * Returns a standard RSS 2.0 feed of the latest community README profiles.
 * Reads from Supabase (when configured) or Prisma/SQLite (fallback).
 *
 *   • Content-Type: application/rss+xml; charset=utf-8
 *   • Cache-Control: public, max-age=300 (5 minutes)
 */
import { NextResponse } from 'next/server'
import { getProfiles } from '@/lib/server/community-service'

export const dynamic = 'force-dynamic'

const SITE_TITLE = 'Eramosa Community — Latest READMEs'
const SITE_LINK = 'https://eramosa.dev'
const SITE_DESC =
  'Freshly published GitHub profile READMEs built with Eramosa. ' +
  'Subscribe to discover new developer profiles, bios, and tech stacks.'
const FEED_LIMIT = 20
const CACHE_MAX_AGE = 300 // 5 minutes

interface FeedItem {
  username: string
  bio: string
  createdAt: string
}

function xmlEscape(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

function rfc822(iso: string): string {
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? new Date().toUTCString() : d.toUTCString()
}

function renderItem(item: FeedItem): string {
  const link = `https://github.com/${item.username}`
  const title = `${item.username}'s README`
  return [
    '    <item>',
    `      <title>${xmlEscape(title)}</title>`,
    `      <description>${xmlEscape(item.bio)}</description>`,
    `      <link>${xmlEscape(link)}</link>`,
    `      <guid isPermaLink="true">${xmlEscape(link)}</guid>`,
    `      <pubDate>${rfc822(item.createdAt)}</pubDate>`,
    '    </item>',
  ].join('\n')
}

function buildRss(items: FeedItem[]): string {
  const lastBuild = new Date().toUTCString()
  const body = items.slice(0, FEED_LIMIT).map(renderItem).join('\n')
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0">',
    '  <channel>',
    `    <title>${xmlEscape(SITE_TITLE)}</title>`,
    `    <link>${xmlEscape(SITE_LINK)}</link>`,
    `    <description>${xmlEscape(SITE_DESC)}</description>`,
    `    <language>en-us</language>`,
    `    <lastBuildDate>${lastBuild}</lastBuildDate>`,
    `    <generator>Eramosa Community RSS</generator>`,
    body,
    '  </channel>',
    '</rss>',
    '',
  ].join('\n')
}

export async function GET() {
  let items: FeedItem[] = []

  try {
    const profiles = await getProfiles(FEED_LIMIT)
    items = profiles.map((p) => ({
      username: p.username,
      bio: p.bio,
      createdAt: p.createdAt,
    }))
  } catch (err) {
    console.error('[community/rss GET]', err)
    items = []
  }

  const xml = buildRss(items)

  return new NextResponse(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': `public, max-age=${CACHE_MAX_AGE}, s-maxage=${CACHE_MAX_AGE}, stale-while-revalidate=60`,
      'X-Content-Type-Options': 'nosniff',
    },
  })
}

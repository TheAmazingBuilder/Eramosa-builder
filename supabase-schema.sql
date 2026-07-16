-- ============================================================
-- Eramosa Community — Supabase Schema
-- Run this in Supabase Dashboard → SQL Editor
-- ============================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Profiles table
CREATE TABLE IF NOT EXISTS community_profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  github_username TEXT NOT NULL,
  name TEXT, -- Added display name column
  avatar_url TEXT,
  bio TEXT,
  techs TEXT[] DEFAULT '{}',
  mood TEXT DEFAULT 'studio',
  template TEXT,
  health_score INTEGER DEFAULT 0,
  share_url TEXT,
  tags TEXT[] DEFAULT '{}',
  likes INTEGER DEFAULT 0,
  rating_sum INTEGER DEFAULT 0,
  rating_count INTEGER DEFAULT 0,
  views INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Comments table
CREATE TABLE IF NOT EXISTS community_comments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  author_username TEXT NOT NULL,
  avatar_url TEXT,
  text TEXT NOT NULL,
  likes INTEGER DEFAULT 0,
  parent_id UUID REFERENCES community_comments(id) ON DELETE CASCADE,
  is_solution BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Feature requests table
CREATE TABLE IF NOT EXISTS community_feature_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  author_username TEXT NOT NULL,
  avatar_url TEXT,
  title TEXT NOT NULL,
  description TEXT,
  category TEXT DEFAULT 'General', -- Added category column
  votes INTEGER DEFAULT 0,
  status TEXT DEFAULT 'open' CHECK (status IN ('open', 'planned', 'in-progress', 'shipped')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Feature votes table
CREATE TABLE IF NOT EXISTS community_feature_votes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  feature_id UUID REFERENCES community_feature_requests(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(feature_id, user_id)
);

-- Profile likes table
CREATE TABLE IF NOT EXISTS community_profile_likes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID REFERENCES community_profiles(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(profile_id, user_id)
);

-- Profile ratings table
CREATE TABLE IF NOT EXISTS community_profile_ratings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID REFERENCES community_profiles(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  stars INTEGER NOT NULL CHECK (stars >= 1 AND stars <= 5),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(profile_id, user_id)
);

-- Comment likes table
CREATE TABLE IF NOT EXISTS community_comment_likes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  comment_id UUID REFERENCES community_comments(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(comment_id, user_id)
);

-- Events table
CREATE TABLE IF NOT EXISTS community_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  description TEXT,
  type TEXT NOT NULL CHECK (type IN ('hackathon', 'live-review', 'workshop')),
  start_date TIMESTAMPTZ NOT NULL,
  end_date TIMESTAMPTZ NOT NULL,
  status TEXT DEFAULT 'upcoming' CHECK (status IN ('upcoming', 'active', 'ended')),
  participants INTEGER DEFAULT 0,
  prize TEXT,
  image_emoji TEXT DEFAULT '🎯',
  max_participants INTEGER, -- Added max_participants column
  host_name TEXT, -- Added host_name column
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Event participants table
CREATE TABLE IF NOT EXISTS community_event_participants (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_id UUID REFERENCES community_events(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(event_id, user_id)
);

-- Newsletter table
CREATE TABLE IF NOT EXISTS community_newsletter (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on all tables
ALTER TABLE community_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE community_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE community_feature_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE community_feature_votes ENABLE ROW LEVEL SECURITY;
ALTER TABLE community_profile_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE community_profile_ratings ENABLE ROW LEVEL SECURITY;
ALTER TABLE community_comment_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE community_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE community_event_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE community_newsletter ENABLE ROW LEVEL SECURITY;

-- RLS Policies (public read, auth write)
CREATE POLICY "Profiles readable" ON community_profiles FOR SELECT USING (true);
CREATE POLICY "Authenticated submit profiles" ON community_profiles FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users update own profiles" ON community_profiles FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users delete own profiles" ON community_profiles FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Comments readable" ON community_comments FOR SELECT USING (true);
CREATE POLICY "Authenticated comment" ON community_comments FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users update own comments" ON community_comments FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users delete own comments" ON community_comments FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Features readable" ON community_feature_requests FOR SELECT USING (true);
CREATE POLICY "Authenticated create features" ON community_feature_requests FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Votes readable" ON community_feature_votes FOR SELECT USING (true);
CREATE POLICY "Authenticated vote" ON community_feature_votes FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users remove own votes" ON community_feature_votes FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Profile likes readable" ON community_profile_likes FOR SELECT USING (true);
CREATE POLICY "Authenticated like profiles" ON community_profile_likes FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users remove own profile likes" ON community_profile_likes FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Ratings readable" ON community_profile_ratings FOR SELECT USING (true);
CREATE POLICY "Authenticated rate" ON community_profile_ratings FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users update own ratings" ON community_profile_ratings FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Comment likes readable" ON community_comment_likes FOR SELECT USING (true);
CREATE POLICY "Authenticated like comments" ON community_comment_likes FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users remove own comment likes" ON community_comment_likes FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Events readable" ON community_events FOR SELECT USING (true);
CREATE POLICY "Event participants readable" ON community_event_participants FOR SELECT USING (true);
CREATE POLICY "Authenticated join events" ON community_event_participants FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users leave events" ON community_event_participants FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Newsletter insertable" ON community_newsletter FOR INSERT WITH CHECK (true);
CREATE POLICY "Newsletter readable" ON community_newsletter FOR SELECT USING (true);

-- Seed events
INSERT INTO community_events (title, description, type, start_date, end_date, status, participants, prize, image_emoji, max_participants, host_name)
VALUES
  ('Monthly README Hackathon', '48h to create the most creative GitHub profile README.', 'hackathon', NOW() + INTERVAL '7 days', NOW() + INTERVAL '9 days', 'upcoming', 0, 'Featured spot + Badge', '🏆', 500, 'Eramosa Team'),
  ('README Live Review', 'Watch an experienced dev review community READMEs live.', 'live-review', NOW() + INTERVAL '3 days', NOW() + INTERVAL '3 days' + INTERVAL '2 hours', 'upcoming', 0, 'Featured profile', '🎥', 200, 'Priya Nair'),
  ('Perfect GitHub Profile Workshop', 'Learn how to build a profile that stands out.', 'workshop', NOW() + INTERVAL '14 days', NOW() + INTERVAL '14 days' + INTERVAL '1 hour', 'upcoming', 0, 'Certificate', '📚', 100, 'Kai Nakamura')
ON CONFLICT DO NOTHING;


-- ============================================================
-- Automated Aggregator Triggers (PostgreSQL)
-- ============================================================

-- 1. Profile Likes Trigger
CREATE OR REPLACE FUNCTION update_profile_likes_count()
RETURNS TRIGGER AS $$
BEGIN
  IF (TG_OP = 'INSERT') THEN
    UPDATE community_profiles
    SET likes = likes + 1
    WHERE id = NEW.profile_id;
  ELSIF (TG_OP = 'DELETE') THEN
    UPDATE community_profiles
    SET likes = GREATEST(0, likes - 1)
    WHERE id = OLD.profile_id;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER tr_update_profile_likes
AFTER INSERT OR DELETE ON community_profile_likes
FOR EACH ROW EXECUTE FUNCTION update_profile_likes_count();


-- 2. Comment Likes Trigger
CREATE OR REPLACE FUNCTION update_comment_likes_count()
RETURNS TRIGGER AS $$
BEGIN
  IF (TG_OP = 'INSERT') THEN
    UPDATE community_comments
    SET likes = likes + 1
    WHERE id = NEW.comment_id;
  ELSIF (TG_OP = 'DELETE') THEN
    UPDATE community_comments
    SET likes = GREATEST(0, likes - 1)
    WHERE id = OLD.comment_id;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER tr_update_comment_likes
AFTER INSERT OR DELETE ON community_comment_likes
FOR EACH ROW EXECUTE FUNCTION update_comment_likes_count();


-- 3. Feature Votes Trigger
CREATE OR REPLACE FUNCTION update_feature_votes_count()
RETURNS TRIGGER AS $$
BEGIN
  IF (TG_OP = 'INSERT') THEN
    UPDATE community_feature_requests
    SET votes = votes + 1
    WHERE id = NEW.feature_id;
  ELSIF (TG_OP = 'DELETE') THEN
    UPDATE community_feature_requests
    SET votes = GREATEST(0, votes - 1)
    WHERE id = OLD.feature_id;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER tr_update_feature_votes
AFTER INSERT OR DELETE ON community_feature_votes
FOR EACH ROW EXECUTE FUNCTION update_feature_votes_count();


-- 4. Event Participants Trigger
CREATE OR REPLACE FUNCTION update_event_participants_count()
RETURNS TRIGGER AS $$
BEGIN
  IF (TG_OP = 'INSERT') THEN
    UPDATE community_events
    SET participants = participants + 1
    WHERE id = NEW.event_id;
  ELSIF (TG_OP = 'DELETE') THEN
    UPDATE community_events
    SET participants = GREATEST(0, participants - 1)
    WHERE id = OLD.event_id;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER tr_update_event_participants
AFTER INSERT OR DELETE ON community_event_participants
FOR EACH ROW EXECUTE FUNCTION update_event_participants_count();

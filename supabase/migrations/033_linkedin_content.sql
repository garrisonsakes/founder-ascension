-- LinkedIn posts corpus for style analysis
CREATE TABLE IF NOT EXISTS linkedin_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  url TEXT,
  author_name TEXT NOT NULL DEFAULT '',
  author_handle TEXT,
  post_content TEXT NOT NULL,
  likes INTEGER DEFAULT 0,
  comments INTEGER DEFAULT 0,
  reposts INTEGER DEFAULT 0,
  impressions INTEGER,
  post_date DATE,
  style_analysis JSONB,
  tags TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_linkedin_posts_created ON linkedin_posts(created_at DESC);
CREATE INDEX idx_linkedin_posts_likes ON linkedin_posts(likes DESC);

-- Aggregated style profiles derived from a corpus of posts
CREATE TABLE IF NOT EXISTS linkedin_style_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  source_post_ids UUID[] DEFAULT '{}',
  post_count INTEGER DEFAULT 0,
  analysis JSONB NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Posts generated using a style profile
CREATE TABLE IF NOT EXISTS generated_linkedin_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  style_profile_id UUID REFERENCES linkedin_style_profiles(id) ON DELETE SET NULL,
  post_type TEXT NOT NULL CHECK (post_type IN ('offer', 'value', 'story', 'authority')),
  topic TEXT NOT NULL,
  generated_content TEXT NOT NULL,
  variant_index INTEGER DEFAULT 0,
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'approved', 'posted')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_generated_posts_profile ON generated_linkedin_posts(style_profile_id);
CREATE INDEX idx_generated_posts_status ON generated_linkedin_posts(status);

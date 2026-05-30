-- DocIDE – Supabase Schema
-- Run this entire file in the Supabase SQL Editor

-- 1. Enable pgvector for semantic search
CREATE EXTENSION IF NOT EXISTS vector;

-- 2. Workspaces table
CREATE TABLE IF NOT EXISTS workspaces (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name        TEXT NOT NULL,
  created_at  TIMESTAMPTZ DEFAULT now(),
  updated_at  TIMESTAMPTZ DEFAULT now()
);

-- 3. Files table
CREATE TABLE IF NOT EXISTS files (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id  UUID REFERENCES workspaces(id) ON DELETE CASCADE,
  parent_id     UUID REFERENCES files(id) ON DELETE CASCADE,
  name          TEXT NOT NULL,
  type          TEXT NOT NULL DEFAULT 'file', -- 'file' or 'folder'
  content       TEXT,
  embedding     VECTOR(768),  -- Gemini embedding-exp dimension
  created_at    TIMESTAMPTZ DEFAULT now(),
  updated_at    TIMESTAMPTZ DEFAULT now(),
  -- Generated column for full-text search
  search_vector TSVECTOR GENERATED ALWAYS AS (
    setweight(to_tsvector('english', coalesce(name, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(content, '')), 'B')
  ) STORED
);

-- Search index
CREATE INDEX IF NOT EXISTS files_search_vector_idx ON files USING GIN (search_vector);

-- Enable Realtime for the files table
ALTER PUBLICATION supabase_realtime ADD TABLE files;

-- 4. Index for fast workspace lookup and recursive tree retrieval
CREATE INDEX IF NOT EXISTS files_workspace_id_idx ON files(workspace_id);
CREATE INDEX IF NOT EXISTS files_workspace_parent_idx ON files(workspace_id, parent_id);
CREATE INDEX IF NOT EXISTS files_id_workspace_idx ON files(id, workspace_id);

-- Enable RLS for Workspaces
ALTER TABLE workspaces ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own workspaces"
ON workspaces FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own workspaces"
ON workspaces FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own workspaces"
ON workspaces FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own workspaces"
ON workspaces FOR DELETE
USING (auth.uid() = user_id);

-- Enable RLS for Files
ALTER TABLE files ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view files in their workspaces"
ON files FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM workspaces
    WHERE workspaces.id = files.workspace_id
    AND workspaces.user_id = auth.uid()
  )
);

CREATE POLICY "Users can create files in their workspaces"
ON files FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM workspaces
    WHERE workspaces.id = files.workspace_id
    AND workspaces.user_id = auth.uid()
  )
);

CREATE POLICY "Users can update files in their workspaces"
ON files FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM workspaces
    WHERE workspaces.id = files.workspace_id
    AND workspaces.user_id = auth.uid()
  )
);

CREATE POLICY "Users can delete files in their workspaces"
ON files FOR DELETE
USING (
  EXISTS (
    SELECT 1 FROM workspaces
    WHERE workspaces.id = files.workspace_id
    AND workspaces.user_id = auth.uid()
  )
);

-- 5. pgvector similarity search function (used by retrieval.ts)
CREATE OR REPLACE FUNCTION match_files(
  query_embedding VECTOR(768),
  workspace_id    UUID,
  match_count     INT DEFAULT 5
)
RETURNS TABLE (
  id          UUID,
  name        TEXT,
  content     TEXT,
  similarity  FLOAT
)
LANGUAGE SQL STABLE
AS $$
  SELECT
    id,
    name,
    content,
    1 - (embedding <=> query_embedding) AS similarity
  FROM files
  WHERE files.workspace_id = match_files.workspace_id
    AND embedding IS NOT NULL
  ORDER BY embedding <=> query_embedding
  LIMIT match_count;
$$;
-- 6. Snapshots table (FR-8)
CREATE TABLE IF NOT EXISTS snapshots (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id  UUID REFERENCES workspaces(id) ON DELETE CASCADE,
  name          TEXT NOT NULL,
  state         JSONB NOT NULL, -- Full workspace state (files, structure, etc.)
  created_at    TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS snapshots_workspace_id_idx ON snapshots(workspace_id);

-- Enable RLS
ALTER TABLE snapshots ENABLE ROW LEVEL SECURITY;

-- Snapshots visible to workspace owners
CREATE POLICY "Users can view snapshots of their workspaces" 
ON snapshots FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM workspaces 
    WHERE workspaces.id = snapshots.workspace_id 
    AND workspaces.user_id = auth.uid()
  )
);

-- Snapshots can be created by workspace owners
CREATE POLICY "Users can create snapshots for their workspaces" 
ON snapshots FOR INSERT 
WITH CHECK (
  EXISTS (
    SELECT 1 FROM workspaces 
    WHERE workspaces.id = snapshots.workspace_id 
    AND workspaces.user_id = auth.uid()
  )
);

-- Snapshots can be deleted by workspace owners
CREATE POLICY "Users can delete snapshots of their workspaces" 
ON snapshots FOR DELETE 
USING (
  EXISTS (
    SELECT 1 FROM workspaces 
    WHERE workspaces.id = snapshots.workspace_id 
    AND workspaces.user_id = auth.uid()
  )
);

-- 7. Profiles table (for Settings page)
CREATE TABLE IF NOT EXISTS profiles (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT,
  avatar_url   TEXT,
  updated_at   TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS for Profiles
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own profiles"
ON profiles FOR SELECT
USING (auth.uid() = id);

CREATE POLICY "Users can update their own profiles"
ON profiles FOR UPDATE
USING (auth.uid() = id);

-- Function to handle new user profile creation
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name)
  VALUES (new.id, new.raw_user_meta_data->>'display_name');
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create profile on signup
CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- BuildOn Knowledge Graph Schema (Updated with anon access)

-- 1. Problems Table (Stores identified challenges)
CREATE TABLE IF NOT EXISTS public.problems (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Approaches Table (Stores technical choices or methods)
CREATE TABLE IF NOT EXISTS public.approaches (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Insights Table
CREATE TABLE IF NOT EXISTS public.insights (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE,
    insight_text TEXT NOT NULL,
    confidence_level TEXT DEFAULT 'medium',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. Questions Table
CREATE TABLE IF NOT EXISTS public.questions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE,
    question_text TEXT NOT NULL,
    status TEXT DEFAULT 'open',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 5. Graph Edges Table
CREATE TABLE IF NOT EXISTS public.edges (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    source_node_id UUID NOT NULL,
    source_type TEXT NOT NULL,
    target_node_id UUID NOT NULL,
    target_type TEXT NOT NULL,
    relationship_type TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);


-- ----------------------------------------------------
-- ENABLE ROW LEVEL SECURITY (RLS)
-- ----------------------------------------------------

ALTER TABLE public.problems ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.approaches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.insights ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.edges ENABLE ROW LEVEL SECURITY;

-- ----------------------------------------------------
-- CREATE POLICIES (Allow anon/authenticated reads AND inserts)
-- ----------------------------------------------------
-- Because BuildOn is a client-side architecture without a secure backend, 
-- we must allow the 'anon' role to insert into these tables so submit.js can operate.

-- Problems Policies
DROP POLICY IF EXISTS "Allow public read access to problems" ON public.problems;
DROP POLICY IF EXISTS "Allow authenticated users to insert problems" ON public.problems;
CREATE POLICY "Allow anon read problems" ON public.problems FOR SELECT USING (true);
CREATE POLICY "Allow anon insert problems" ON public.problems FOR INSERT WITH CHECK (true);

-- Approaches Policies
DROP POLICY IF EXISTS "Allow public read access to approaches" ON public.approaches;
DROP POLICY IF EXISTS "Allow authenticated users to insert approaches" ON public.approaches;
CREATE POLICY "Allow anon read approaches" ON public.approaches FOR SELECT USING (true);
CREATE POLICY "Allow anon insert approaches" ON public.approaches FOR INSERT WITH CHECK (true);

-- Insights Policies
DROP POLICY IF EXISTS "Allow public read access to insights" ON public.insights;
DROP POLICY IF EXISTS "Allow authenticated users to insert insights" ON public.insights;
CREATE POLICY "Allow anon read insights" ON public.insights FOR SELECT USING (true);
CREATE POLICY "Allow anon insert insights" ON public.insights FOR INSERT WITH CHECK (true);

-- Questions Policies
DROP POLICY IF EXISTS "Allow public read access to questions" ON public.questions;
DROP POLICY IF EXISTS "Allow authenticated users to insert questions" ON public.questions;
CREATE POLICY "Allow anon read questions" ON public.questions FOR SELECT USING (true);
CREATE POLICY "Allow anon insert questions" ON public.questions FOR INSERT WITH CHECK (true);

-- Edges Policies
DROP POLICY IF EXISTS "Allow public read access to edges" ON public.edges;
DROP POLICY IF EXISTS "Allow authenticated users to insert edges" ON public.edges;
CREATE POLICY "Allow anon read edges" ON public.edges FOR SELECT USING (true);
CREATE POLICY "Allow anon insert edges" ON public.edges FOR INSERT WITH CHECK (true);

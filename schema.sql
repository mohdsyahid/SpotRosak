-- SpotRosak Schema for Supabase
-- Run this in Supabase SQL Editor

-- Drop existing table if any
DROP TABLE IF EXISTS public.reports;

-- Create reports table
CREATE TABLE public.reports (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    category TEXT NOT NULL CHECK (category IN ('jalan', 'lampu_trafik', 'papan_tanda', 'lain')),
    description TEXT,
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    image_url TEXT,
    status TEXT DEFAULT 'pending' NOT NULL CHECK (status IN ('pending', 'dalam_proses', 'selesai')),
    address TEXT
);

-- Enable Row Level Security
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;

-- Allow anyone to read reports
CREATE POLICY "Allow public read" ON public.reports
    FOR SELECT USING (true);

-- Allow anyone to insert reports
CREATE POLICY "Allow public insert" ON public.reports
    FOR INSERT WITH CHECK (true);

-- Storage bucket policies (run after creating 'report-images' bucket in dashboard)
CREATE POLICY "Allow public uploads" ON storage.objects
    FOR INSERT TO public WITH CHECK (bucket_id = 'report-images');

CREATE POLICY "Allow public read images" ON storage.objects
    FOR SELECT TO public USING (bucket_id = 'report-images');

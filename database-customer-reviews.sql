-- Customer reviews sent from the "Add your review" card on Home
-- (run once in the Supabase SQL editor; safe to run again).
--
-- Signed-in customers send a review (optional photo, name, designation, text).
-- It waits as 'pending' until an admin publishes it from Admin → Reviews;
-- only 'approved' reviews are readable by the public.

CREATE TABLE IF NOT EXISTS public.customer_reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL CHECK (char_length(btrim(name)) BETWEEN 1 AND 80),
    role TEXT NOT NULL CHECK (char_length(btrim(role)) BETWEEN 1 AND 100),
    text TEXT NOT NULL CHECK (char_length(btrim(text)) BETWEEN 10 AND 2000),
    photo_path TEXT CHECK (photo_path IS NULL OR char_length(photo_path) <= 200),
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'hidden')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    approved_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_customer_reviews_status ON public.customer_reviews(status, approved_at);
-- One review waiting at a time per customer (stops repeat submissions piling up)
CREATE UNIQUE INDEX IF NOT EXISTS uniq_customer_reviews_one_pending
    ON public.customer_reviews(user_id) WHERE status = 'pending';

ALTER TABLE public.customer_reviews ENABLE ROW LEVEL SECURITY;

-- Signed-in customers send their own review; it always starts as pending
DROP POLICY IF EXISTS "Customers can send a review" ON public.customer_reviews;
CREATE POLICY "Customers can send a review" ON public.customer_reviews
    FOR INSERT TO authenticated
    WITH CHECK (
        user_id = auth.uid()
        AND status = 'pending'
        AND approved_at IS NULL
        AND (photo_path IS NULL OR photo_path LIKE auth.uid()::text || '/%')
    );

-- Everyone sees published reviews; customers also see their own
DROP POLICY IF EXISTS "Published reviews are public" ON public.customer_reviews;
CREATE POLICY "Published reviews are public" ON public.customer_reviews
    FOR SELECT USING (status = 'approved' OR user_id = auth.uid());

-- Admins read, publish, hide and delete
DROP POLICY IF EXISTS "Admins can manage reviews" ON public.customer_reviews;
CREATE POLICY "Admins can manage reviews" ON public.customer_reviews
    FOR ALL USING (public.is_admin_by_role()) WITH CHECK (public.is_admin_by_role());

GRANT SELECT ON public.customer_reviews TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.customer_reviews TO authenticated;

-- ---------------------------------------------------------------
-- Photos: public bucket, small images only, each customer writes
-- only into their own folder (<user id>/...). Admins can delete.
-- ---------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('review-photos', 'review-photos', true, 524288, ARRAY['image/webp', 'image/jpeg', 'image/png'])
ON CONFLICT (id) DO UPDATE
    SET public = true, file_size_limit = 524288, allowed_mime_types = ARRAY['image/webp', 'image/jpeg', 'image/png'];

DROP POLICY IF EXISTS "Customers upload their review photo" ON storage.objects;
CREATE POLICY "Customers upload their review photo" ON storage.objects
    FOR INSERT TO authenticated
    WITH CHECK (bucket_id = 'review-photos' AND (storage.foldername(name))[1] = auth.uid()::text);

DROP POLICY IF EXISTS "Admins delete review photos" ON storage.objects;
CREATE POLICY "Admins delete review photos" ON storage.objects
    FOR DELETE TO authenticated
    USING (bucket_id = 'review-photos' AND public.is_admin_by_role());

-- (removing a file through the Storage API also needs read access to it)
DROP POLICY IF EXISTS "Admins read review photos" ON storage.objects;
CREATE POLICY "Admins read review photos" ON storage.objects
    FOR SELECT TO authenticated
    USING (bucket_id = 'review-photos' AND public.is_admin_by_role());

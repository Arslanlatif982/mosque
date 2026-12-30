CREATE TABLE public.contact_submissions (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(), first_name text NOT NULL, last_name text NOT NULL, email text NOT NULL, message text NOT NULL);
GRANT ALL ON public.contact_submissions TO service_role;
ALTER TABLE public.contact_submissions ENABLE ROW LEVEL SECURITY;
CREATE INDEX contact_submissions_created_idx ON public.contact_submissions(created_at DESC);
CREATE TABLE public.volunteer_submissions (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(), name text NOT NULL, email text NOT NULL, details jsonb NOT NULL);
GRANT ALL ON public.volunteer_submissions TO service_role;
ALTER TABLE public.volunteer_submissions ENABLE ROW LEVEL SECURITY;
CREATE INDEX volunteer_submissions_created_idx ON public.volunteer_submissions(created_at DESC);

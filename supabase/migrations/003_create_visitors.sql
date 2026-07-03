CREATE TABLE public.visitors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  organization TEXT,
  phone TEXT NOT NULL,
  id_number TEXT,
  visit_purpose TEXT NOT NULL,
  host_user_id UUID REFERENCES public.profiles(id),
  host_name TEXT,
  check_in_at TIMESTAMPTZ DEFAULT now(),
  check_out_at TIMESTAMPTZ,
  notes TEXT,
  registered_by UUID NOT NULL REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.visitors ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view visitors" ON public.visitors
  FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "Officers and admins can manage visitors" ON public.visitors
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('admin', 'officer'))
  );

CREATE INDEX idx_visitors_check_in ON public.visitors(check_in_at);
CREATE INDEX idx_visitors_host ON public.visitors(host_user_id);

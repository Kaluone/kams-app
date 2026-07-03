CREATE TABLE public.correspondence (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ref_no TEXT UNIQUE NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('incoming', 'outgoing')),
  sender_name TEXT,
  sender_org TEXT,
  recipient_name TEXT,
  recipient_org TEXT,
  subject TEXT NOT NULL,
  date_received DATE,
  date_sent DATE,
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'in_progress', 'completed', 'archived')),
  assigned_to UUID REFERENCES public.profiles(id),
  document_url TEXT,
  notes TEXT,
  created_by UUID NOT NULL REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.correspondence ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view correspondence" ON public.correspondence
  FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "Officers and admins can insert" ON public.correspondence
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('admin', 'officer'))
  );
CREATE POLICY "Officers and admins can update" ON public.correspondence
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('admin', 'officer'))
  );
CREATE POLICY "Admins only can delete" ON public.correspondence
  FOR DELETE USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE TRIGGER correspondence_updated_at
  BEFORE UPDATE ON public.correspondence
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE INDEX idx_correspondence_type ON public.correspondence(type);
CREATE INDEX idx_correspondence_status ON public.correspondence(status);
CREATE INDEX idx_correspondence_created_at ON public.correspondence(created_at);

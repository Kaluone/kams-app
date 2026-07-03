CREATE TABLE public.documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  category TEXT NOT NULL
    CHECK (category IN ('contract', 'memo', 'circular', 'government_letter', 'project', 'admin', 'other')),
  tags TEXT[] DEFAULT '{}',
  file_url TEXT NOT NULL,
  file_type TEXT NOT NULL,
  file_size BIGINT,
  visibility TEXT NOT NULL DEFAULT 'all'
    CHECK (visibility IN ('all', 'admin_only')),
  uploaded_by UUID NOT NULL REFERENCES public.profiles(id),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE public.document_access_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id UUID NOT NULL REFERENCES public.documents(id) ON DELETE CASCADE,
  accessed_by UUID NOT NULL REFERENCES public.profiles(id),
  action TEXT NOT NULL CHECK (action IN ('view', 'download')),
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.document_access_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY "View documents based on visibility" ON public.documents
  FOR SELECT USING (
    visibility = 'all' OR
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );
CREATE POLICY "Officers and admins can upload" ON public.documents
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('admin', 'officer'))
  );
CREATE POLICY "Admins only can delete" ON public.documents
  FOR DELETE USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "View access log" ON public.document_access_log
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );
CREATE POLICY "Insert access log" ON public.document_access_log
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE INDEX idx_documents_category ON public.documents(category);
CREATE INDEX idx_documents_tags ON public.documents USING GIN (tags);

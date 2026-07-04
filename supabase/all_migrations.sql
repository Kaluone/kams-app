-- ==============================================================
-- KAMS — Migrations zote kwa pamoja (001-012)
-- Endesha faili hii NZIMA mara moja kwenye Supabase SQL Editor.
-- Salama kuendesha kwenye project mpya (tupu).
-- ==============================================================


-- ===================== migrations/001_create_profiles.sql =====================

CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  -- Least privilege: any auto-created profile defaults to read-only 'viewer'.
  -- Admins grant higher roles explicitly via the create-user Edge Function.
  role TEXT NOT NULL DEFAULT 'viewer'
    CHECK (role IN ('admin', 'officer', 'viewer')),
  department TEXT,
  phone TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Helper: soma role ya mtumiaji BILA kuchochea RLS (SECURITY DEFINER).
-- Hii huzuia "infinite recursion" kwenye policies zinazohoji jedwali la profiles.
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN LANGUAGE sql SECURITY DEFINER STABLE SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin');
$$;

CREATE POLICY "Users can view all profiles" ON public.profiles
  FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Admins can do everything" ON public.profiles
  FOR ALL USING (public.is_admin());

-- Trigger: auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  -- COALESCE: tumia email kama jina la akiba pale full_name haipo (mfano user
  -- akiundwa kupitia dashboard bila metadata) ili INSERT isivunje NOT NULL.
  INSERT INTO public.profiles (id, full_name, email)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email), NEW.email);
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Trigger: auto-update updated_at
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();


-- ===================== migrations/002_create_correspondence.sql =====================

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


-- ===================== migrations/003_create_visitors.sql =====================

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


-- ===================== migrations/004_create_meetings.sql =====================

CREATE TABLE public.meetings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME,
  venue TEXT NOT NULL,
  organizer_id UUID NOT NULL REFERENCES public.profiles(id),
  agenda TEXT,
  status TEXT NOT NULL DEFAULT 'scheduled'
    CHECK (status IN ('scheduled', 'in_progress', 'completed', 'cancelled')),
  minutes TEXT,
  created_by UUID NOT NULL REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE public.meeting_participants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  meeting_id UUID NOT NULL REFERENCES public.meetings(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.profiles(id),
  name_if_external TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE public.meeting_action_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  meeting_id UUID NOT NULL REFERENCES public.meetings(id) ON DELETE CASCADE,
  description TEXT NOT NULL,
  assigned_to UUID REFERENCES public.profiles(id),
  assigned_to_name TEXT,
  due_date DATE,
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'in_progress', 'completed')),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS on all three tables
ALTER TABLE public.meetings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.meeting_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.meeting_action_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view meetings" ON public.meetings
  FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "Officers and admins can manage meetings" ON public.meetings
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('admin', 'officer'))
  );

-- Same policies for participants and action items
CREATE POLICY "View participants" ON public.meeting_participants
  FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "Manage participants" ON public.meeting_participants
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('admin', 'officer'))
  );

CREATE POLICY "View action items" ON public.meeting_action_items
  FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "Manage action items" ON public.meeting_action_items
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('admin', 'officer'))
  );

CREATE TRIGGER meetings_updated_at
  BEFORE UPDATE ON public.meetings
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE INDEX idx_meetings_date ON public.meetings(date);
CREATE INDEX idx_meetings_status ON public.meetings(status);


-- ===================== migrations/005_create_assets.sql =====================

CREATE TABLE public.assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  category TEXT NOT NULL
    CHECK (category IN ('computer', 'printer', 'furniture', 'ac', 'phone', 'other')),
  serial_no TEXT,
  purchase_date DATE,
  purchase_cost NUMERIC(12,2),
  condition TEXT NOT NULL DEFAULT 'working'
    CHECK (condition IN ('working', 'needs_repair', 'broken', 'disposed')),
  assigned_to UUID REFERENCES public.profiles(id),
  location TEXT,
  image_url TEXT,
  notes TEXT,
  created_by UUID NOT NULL REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE public.asset_maintenance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  asset_id UUID NOT NULL REFERENCES public.assets(id) ON DELETE CASCADE,
  description TEXT NOT NULL,
  maintenance_date DATE NOT NULL,
  cost NUMERIC(12,2),
  done_by TEXT,
  created_by UUID NOT NULL REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.asset_maintenance ENABLE ROW LEVEL SECURITY;

CREATE POLICY "View assets" ON public.assets
  FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "Manage assets" ON public.assets
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('admin', 'officer'))
  );

CREATE POLICY "View maintenance" ON public.asset_maintenance
  FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "Manage maintenance" ON public.asset_maintenance
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('admin', 'officer'))
  );

CREATE TRIGGER assets_updated_at
  BEFORE UPDATE ON public.assets
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE INDEX idx_assets_category ON public.assets(category);
CREATE INDEX idx_assets_condition ON public.assets(condition);


-- ===================== migrations/006_create_stationery.sql =====================

CREATE TABLE public.stationery_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  category TEXT NOT NULL
    CHECK (category IN ('paper', 'pens', 'toner', 'files', 'notebooks', 'other')),
  unit TEXT NOT NULL DEFAULT 'piece',
  current_stock INTEGER NOT NULL DEFAULT 0 CHECK (current_stock >= 0),
  min_threshold INTEGER NOT NULL DEFAULT 5,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE public.stationery_movements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  item_id UUID NOT NULL REFERENCES public.stationery_items(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('in', 'out')),
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  reason TEXT,
  department TEXT,
  requested_by UUID REFERENCES public.profiles(id),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.stationery_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stationery_movements ENABLE ROW LEVEL SECURITY;

CREATE POLICY "View stationery" ON public.stationery_items
  FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "Manage stationery" ON public.stationery_items
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('admin', 'officer'))
  );

CREATE POLICY "View movements" ON public.stationery_movements
  FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "Manage movements" ON public.stationery_movements
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('admin', 'officer'))
  );

-- Function to auto-update current_stock on movement
CREATE OR REPLACE FUNCTION public.handle_stationery_movement()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.type = 'in' THEN
    UPDATE public.stationery_items
    SET current_stock = current_stock + NEW.quantity
    WHERE id = NEW.item_id;
  ELSE
    UPDATE public.stationery_items
    SET current_stock = current_stock - NEW.quantity
    WHERE id = NEW.item_id;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_stationery_movement
  AFTER INSERT ON public.stationery_movements
  FOR EACH ROW EXECUTE FUNCTION public.handle_stationery_movement();

CREATE TRIGGER stationery_items_updated_at
  BEFORE UPDATE ON public.stationery_items
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();


-- ===================== migrations/007_create_requests.sql =====================

CREATE TABLE public.requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type TEXT NOT NULL
    CHECK (type IN ('stationery', 'maintenance', 'meeting_room', 'vehicle', 'other')),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  priority TEXT NOT NULL DEFAULT 'normal'
    CHECK (priority IN ('low', 'normal', 'urgent')),
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'approved', 'rejected', 'closed')),
  requested_by UUID NOT NULL REFERENCES public.profiles(id),
  reviewed_by UUID REFERENCES public.profiles(id),
  review_notes TEXT,
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "View own requests" ON public.requests
  FOR SELECT USING (
    requested_by = auth.uid() OR
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('admin'))
  );
CREATE POLICY "Officers can view all requests" ON public.requests
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('admin', 'officer'))
  );
CREATE POLICY "Create requests" ON public.requests
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "Admins can update requests" ON public.requests
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE TRIGGER requests_updated_at
  BEFORE UPDATE ON public.requests
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE INDEX idx_requests_status ON public.requests(status);
CREATE INDEX idx_requests_requested_by ON public.requests(requested_by);


-- ===================== migrations/008_create_documents.sql =====================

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


-- ===================== migrations/009_create_audit_logs.sql =====================

CREATE TABLE public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type TEXT NOT NULL,
  table_name TEXT,
  record_id TEXT,
  user_id UUID REFERENCES public.profiles(id),
  description TEXT,
  old_data JSONB,
  new_data JSONB,
  ip_address TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view audit logs" ON public.audit_logs
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );
-- Require an authenticated session to write audit entries (prevents anonymous spam).
CREATE POLICY "System can insert audit logs" ON public.audit_logs
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE INDEX idx_audit_logs_table ON public.audit_logs(table_name);
CREATE INDEX idx_audit_logs_user ON public.audit_logs(user_id);
CREATE INDEX idx_audit_logs_created_at ON public.audit_logs(created_at);


-- ===================== migrations/010_create_storage_buckets.sql =====================

-- Storage buckets used by the app. Safe to re-run.
INSERT INTO storage.buckets (id, name, public, file_size_limit)
VALUES
  ('correspondence-docs', 'correspondence-docs', false, 10485760),
  ('asset-images', 'asset-images', true, 5242880),
  ('documents', 'documents', false, 52428800)
ON CONFLICT (id) DO NOTHING;

-- correspondence-docs: private, any authenticated user can read/upload
CREATE POLICY "Authenticated read correspondence-docs" ON storage.objects
  FOR SELECT USING (bucket_id = 'correspondence-docs' AND auth.uid() IS NOT NULL);
CREATE POLICY "Officers/admins upload correspondence-docs" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'correspondence-docs' AND
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('admin', 'officer'))
  );

-- asset-images: public read, officers/admins can upload
CREATE POLICY "Public read asset-images" ON storage.objects
  FOR SELECT USING (bucket_id = 'asset-images');
CREATE POLICY "Officers/admins upload asset-images" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'asset-images' AND
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('admin', 'officer'))
  );

-- documents: private, authenticated read, officers/admins upload, admins delete
CREATE POLICY "Authenticated read documents" ON storage.objects
  FOR SELECT USING (bucket_id = 'documents' AND auth.uid() IS NOT NULL);
CREATE POLICY "Officers/admins upload documents" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'documents' AND
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('admin', 'officer'))
  );
CREATE POLICY "Admins delete documents" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'documents' AND
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );


-- ===================== migrations/011_create_avatars_bucket.sql =====================

-- Avatars bucket for user profile pictures. Public read; users upload their own.
INSERT INTO storage.buckets (id, name, public, file_size_limit)
VALUES ('avatars', 'avatars', true, 2097152)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public read avatars" ON storage.objects
  FOR SELECT USING (bucket_id = 'avatars');
CREATE POLICY "Authenticated upload avatars" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'avatars' AND auth.uid() IS NOT NULL);
CREATE POLICY "Authenticated update avatars" ON storage.objects
  FOR UPDATE USING (bucket_id = 'avatars' AND auth.uid() IS NOT NULL);


-- ===================== migrations/012_add_stationery_barcode.sql =====================

-- Add a persistent product barcode/SKU to stationery items so labels can be
-- printed and scanned to find the item. Safe to re-run.
ALTER TABLE public.stationery_items ADD COLUMN IF NOT EXISTS barcode TEXT;
CREATE INDEX IF NOT EXISTS idx_stationery_barcode ON public.stationery_items(barcode);


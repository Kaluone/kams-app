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

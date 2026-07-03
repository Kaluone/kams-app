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

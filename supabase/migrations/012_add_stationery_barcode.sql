-- Add a persistent product barcode/SKU to stationery items so labels can be
-- printed and scanned to find the item. Safe to re-run.
ALTER TABLE public.stationery_items ADD COLUMN IF NOT EXISTS barcode TEXT;
CREATE INDEX IF NOT EXISTS idx_stationery_barcode ON public.stationery_items(barcode);

-- Sample data for local development/demo.
-- Run AFTER creating at least one auth user (e.g. via Supabase Studio > Authentication),
-- then replace the UUIDs below with real profile ids from your `profiles` table.

-- Example: promote the first user to admin
-- UPDATE public.profiles SET role = 'admin' WHERE email = 'frank@autorevenuelabs.com';

INSERT INTO public.stationery_items (name, category, unit, current_stock, min_threshold) VALUES
  ('Karatasi A4', 'paper', 'rimu', 12, 5),
  ('Kalamu za bluu', 'pens', 'kifurushi', 3, 5),
  ('Toner ya Printer HP', 'toner', 'kopo', 2, 2),
  ('Faili za manila', 'files', 'kipande', 40, 10),
  ('Daftari za kumbukumbu', 'notebooks', 'kipande', 15, 5);

-- Sample assets (created_by must reference an existing profile id — update before running)
-- INSERT INTO public.assets (name, category, condition, location, created_by) VALUES
--   ('Kompyuta ya Ofisi ya Meneja', 'computer', 'working', 'Ofisi Kuu', '<PROFILE_ID>'),
--   ('Printer HP LaserJet', 'printer', 'working', 'Ofisi ya Usajili', '<PROFILE_ID>');

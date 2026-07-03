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

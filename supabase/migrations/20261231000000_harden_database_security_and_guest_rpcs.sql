-- ==============================================================================
-- SEKARSITI WED - COMPREHENSIVE DATABASE SECURITY HARDENING & GUEST RPCs
-- Migration: 20261231000000_harden_database_security_and_guest_rpcs.sql
-- Fixes:
--   1. Fix handle_new_user() defaulting every signup to 'admin' -> 'client'
--   2. Demote non-studio-admin profiles (resma@ssiti.tech) to 'client'
--   3. Add public.is_admin() helper & safe RLS on public.profiles
--   4. Ensure payment columns & lock process_payment_update() to service_role ONLY
--   5. Lock down public.invitations RLS + trigger guard on privileged columns
--   6. Provide SECURITY DEFINER public read & guest RSVP/wish RPCs (zero PII leak)
--   7. Lock down music_tracks, portfolio_items, and guest_links RLS
-- ==============================================================================

-- 1. PROFILES: FIX ROLE ESCALATION & ADD SAFE RLS
-- Pastikan hanya akun admin studio yang memiliki role 'admin'; klien menjadi 'client'
UPDATE public.profiles
SET role = 'client'
WHERE LOWER(email) NOT IN ('irfanasome@gmail.com', 'm.irfan1q1@gmail.com');

-- Perbaiki trigger pendaftaran user baru agar default-nya 'client' (BUKAN 'admin')
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, role)
  VALUES (new.id, new.email, 'client')
  ON CONFLICT (id) DO NOTHING;
  RETURN new;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;

-- Helper terpusat untuk memeriksa peran admin studio
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND role = 'admin'
  );
$$;

GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;

-- RLS Policies untuk public.profiles (user hanya boleh baca profil sendiri; tidak boleh ubah role)
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;

CREATE POLICY "Users can view own profile"
ON public.profiles FOR SELECT
TO authenticated
USING (id = auth.uid() OR public.is_admin());


-- 2. PAYMENT COLUMNS & LOCK process_payment_update() TO service_role ONLY
ALTER TABLE public.invitations
  ADD COLUMN IF NOT EXISTS payment_status VARCHAR(50) NOT NULL DEFAULT 'unpaid',
  ADD COLUMN IF NOT EXISTS payment_amount INT DEFAULT 69000,
  ADD COLUMN IF NOT EXISTS payment_data JSONB DEFAULT '{}'::jsonb;

CREATE INDEX IF NOT EXISTS idx_invitations_payment_status ON public.invitations(payment_status);

CREATE OR REPLACE FUNCTION public.process_payment_update(
  p_order_id VARCHAR,
  p_payment_status VARCHAR,
  p_amount INT,
  p_metadata JSONB DEFAULT '{}'::jsonb
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_current_status VARCHAR;
  v_current_pay_status VARCHAR;
  v_new_inv_status VARCHAR;
BEGIN
  SELECT status, payment_status
  INTO v_current_status, v_current_pay_status
  FROM public.invitations
  WHERE id = p_order_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object(
      'success', false,
      'code', 'ORDER_NOT_FOUND',
      'message', 'Pesanan tidak ditemukan di database.'
    );
  END IF;

  IF v_current_pay_status = 'settlement' AND p_payment_status IN ('pending', 'expired', 'failed', 'cancel', 'deny') THEN
    RETURN jsonb_build_object(
      'success', true,
      'code', 'ALREADY_SETTLED',
      'message', 'Pesanan telah berstatus settlement; status tidak dapat diturunkan kembali.',
      'current_status', v_current_status,
      'current_payment_status', v_current_pay_status
    );
  END IF;

  IF p_payment_status = 'settlement' THEN
    v_new_inv_status := 'published';
  ELSE
    v_new_inv_status := COALESCE(v_current_status, 'pending');
  END IF;

  UPDATE public.invitations
  SET
    status = v_new_inv_status,
    payment_status = p_payment_status,
    payment_amount = COALESCE(p_amount, payment_amount),
    payment_data = COALESCE(payment_data, '{}'::jsonb) || COALESCE(p_metadata, '{}'::jsonb),
    updated_at = NOW()
  WHERE id = p_order_id;

  RETURN jsonb_build_object(
    'success', true,
    'code', 'UPDATED',
    'order_id', p_order_id,
    'old_payment_status', v_current_pay_status,
    'new_payment_status', p_payment_status,
    'old_invitation_status', v_current_status,
    'new_invitation_status', v_new_inv_status
  );
END;
$$;

-- KRITIS: Cabut hak eksekusi dari PUBLIC/anon/authenticated agar tidak bisa dipanggil langsung dari browser!
REVOKE EXECUTE ON FUNCTION public.process_payment_update(VARCHAR, VARCHAR, INT, JSONB) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.process_payment_update(VARCHAR, VARCHAR, INT, JSONB) TO service_role;


-- 3. TRIGGER GUARD: CEGAH KLIEN NON-ADMIN MEMALSUKAN STATUS PEMBAYARAN / PUBLIKASI / EMAIL
CREATE OR REPLACE FUNCTION public.guard_invitation_privileged_columns()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Izinkan service_role (backend webhook/check-status) dan admin studio penuh
  IF COALESCE(auth.role(), '') = 'service_role' OR current_user IN ('postgres', 'supabase_admin') OR public.is_admin() THEN
    RETURN NEW;
  END IF;

  -- Klien biasa tidak boleh mengubah status pembayaran menjadi settlement atau mengubah nominal
  IF NEW.payment_status IS DISTINCT FROM OLD.payment_status THEN
    IF NEW.payment_status = 'settlement' OR OLD.payment_status = 'settlement' THEN
      NEW.payment_status := OLD.payment_status;
    END IF;
  END IF;

  IF NEW.payment_amount IS DISTINCT FROM OLD.payment_amount THEN
    NEW.payment_amount := OLD.payment_amount;
  END IF;

  IF NEW.payment_data IS DISTINCT FROM OLD.payment_data THEN
    NEW.payment_data := OLD.payment_data;
  END IF;

  -- Klien biasa tidak boleh memublikasikan undangan sendiri tanpa pembayaran terverifikasi
  IF OLD.status IS DISTINCT FROM 'published' AND NEW.status = 'published' THEN
    NEW.status := OLD.status;
  END IF;

  -- Klien biasa tidak boleh mengubah kepemilikan (client_email)
  IF NEW.client_email IS DISTINCT FROM OLD.client_email THEN
    NEW.client_email := OLD.client_email;
  END IF;

  RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.guard_invitation_privileged_columns() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_guard_invitation_privileged_columns ON public.invitations;
CREATE TRIGGER trg_guard_invitation_privileged_columns
  BEFORE UPDATE ON public.invitations
  FOR EACH ROW
  EXECUTE FUNCTION public.guard_invitation_privileged_columns();


-- 4. KETATKAN RLS PADA public.invitations
DROP POLICY IF EXISTS "Allow anon and auth full access invitations" ON public.invitations;
DROP POLICY IF EXISTS "Public can view published invitations" ON public.invitations;
DROP POLICY IF EXISTS "Admins full access to invitations" ON public.invitations;
DROP POLICY IF EXISTS "Owners can view own invitations" ON public.invitations;
DROP POLICY IF EXISTS "Owners can create pending draft invitations" ON public.invitations;
DROP POLICY IF EXISTS "Owners can update own invitations" ON public.invitations;

-- Admin studio: akses penuh
CREATE POLICY "Admins full access to invitations"
ON public.invitations FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- Pemilik undangan (Portal Mempelai): baca undangan miliknya
CREATE POLICY "Owners can view own invitations"
ON public.invitations FOR SELECT
TO authenticated
USING (LOWER(COALESCE(client_email, '')) = LOWER(COALESCE(auth.jwt() ->> 'email', '')));

-- Pemilik undangan (Self-Service Order): buat draf pending untuk emailnya sendiri
CREATE POLICY "Owners can create pending draft invitations"
ON public.invitations FOR INSERT
TO authenticated
WITH CHECK (
  LOWER(COALESCE(client_email, '')) = LOWER(COALESCE(auth.jwt() ->> 'email', ''))
  AND status IN ('pending', 'draft')
  AND COALESCE(payment_status, 'unpaid') IN ('unpaid', 'pending')
);

-- Pemilik undangan (Portal Mempelai): perbarui konten undangan miliknya (kolom sensitif dijaga trigger)
CREATE POLICY "Owners can update own invitations"
ON public.invitations FOR UPDATE
TO authenticated
USING (LOWER(COALESCE(client_email, '')) = LOWER(COALESCE(auth.jwt() ->> 'email', '')))
WITH CHECK (LOWER(COALESCE(client_email, '')) = LOWER(COALESCE(auth.jwt() ->> 'email', '')));


-- 5. SECURE PUBLIC READ & GUEST FEEDBACK RPCs (ZERO PII EXPOSURE)
-- Membaca daftar undangan published untuk pengunjung publik (tanpa client_email, client_phone, pin_code, payment_data, guest_links)
CREATE OR REPLACE FUNCTION public.get_public_invitations()
RETURNS JSONB
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(
    jsonb_agg(
      jsonb_build_object(
        'id', i.id,
        'slug', i.slug,
        'client_name', i.client_name,
        'template_id', i.template_id,
        'status', i.status,
        'bride_name', i.bride_name,
        'bride_full_name', i.bride_full_name,
        'bride_parents', i.bride_parents,
        'bride_instagram', i.bride_instagram,
        'groom_name', i.groom_name,
        'groom_full_name', i.groom_full_name,
        'groom_parents', i.groom_parents,
        'groom_instagram', i.groom_instagram,
        'event_date_formatted', i.event_date_formatted,
        'countdown_iso_date', i.countdown_iso_date,
        'akad_time', i.akad_time,
        'akad_venue', i.akad_venue,
        'resepsi_time', i.resepsi_time,
        'resepsi_venue', i.resepsi_venue,
        'city', i.city,
        'maps_url', i.maps_url,
        'quote_text', i.quote_text,
        'quote_source', i.quote_source,
        'bank_name', i.bank_name,
        'account_number', i.account_number,
        'account_holder', i.account_holder,
        'secondary_bank_name', i.secondary_bank_name,
        'secondary_account_number', i.secondary_account_number,
        'secondary_account_holder', i.secondary_account_holder,
        'song_title', i.song_title,
        'audio_url', i.audio_url,
        'media_slots', COALESCE(i.media_slots, '{}'::jsonb),
        'rsvp_list', COALESCE(i.rsvp_list, '[]'::jsonb),
        'guestbook_entries', COALESCE(i.guestbook_entries, '[]'::jsonb),
        'created_at', i.created_at,
        'updated_at', i.updated_at
      )
      ORDER BY i.created_at DESC
    ),
    '[]'::jsonb
  )
  FROM public.invitations i
  WHERE i.status = 'published';
$$;

GRANT EXECUTE ON FUNCTION public.get_public_invitations() TO anon, authenticated;

-- Membaca 1 undangan published berdasarkan slug atau id (untuk Open Graph middleware & lookup langsung)
CREATE OR REPLACE FUNCTION public.get_public_invitation_by_slug(p_identifier TEXT)
RETURNS JSONB
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT jsonb_build_object(
    'id', i.id,
    'slug', i.slug,
    'client_name', i.client_name,
    'template_id', i.template_id,
    'status', i.status,
    'bride_name', i.bride_name,
    'bride_full_name', i.bride_full_name,
    'bride_parents', i.bride_parents,
    'bride_instagram', i.bride_instagram,
    'groom_name', i.groom_name,
    'groom_full_name', i.groom_full_name,
    'groom_parents', i.groom_parents,
    'groom_instagram', i.groom_instagram,
    'event_date_formatted', i.event_date_formatted,
    'countdown_iso_date', i.countdown_iso_date,
    'akad_time', i.akad_time,
    'akad_venue', i.akad_venue,
    'resepsi_time', i.resepsi_time,
    'resepsi_venue', i.resepsi_venue,
    'city', i.city,
    'maps_url', i.maps_url,
    'quote_text', i.quote_text,
    'quote_source', i.quote_source,
    'bank_name', i.bank_name,
    'account_number', i.account_number,
    'account_holder', i.account_holder,
    'secondary_bank_name', i.secondary_bank_name,
    'secondary_account_number', i.secondary_account_number,
    'secondary_account_holder', i.secondary_account_holder,
    'song_title', i.song_title,
    'audio_url', i.audio_url,
    'media_slots', COALESCE(i.media_slots, '{}'::jsonb),
    'rsvp_list', COALESCE(i.rsvp_list, '[]'::jsonb),
    'guestbook_entries', COALESCE(i.guestbook_entries, '[]'::jsonb),
    'created_at', i.created_at,
    'updated_at', i.updated_at
  )
  FROM public.invitations i
  WHERE i.status = 'published'
    AND (LOWER(i.slug) = LOWER(TRIM(p_identifier)) OR i.id = TRIM(p_identifier))
  LIMIT 1;
$$;

GRANT EXECUTE ON FUNCTION public.get_public_invitation_by_slug(TEXT) TO anon, authenticated;

-- RPC Aman Khusus Tamu: Kirim RSVP (hanya append ke rsvp_list pada undangan published)
CREATE OR REPLACE FUNCTION public.submit_guest_rsvp(
  p_invitation_id TEXT,
  p_name TEXT,
  p_attendance TEXT,
  p_count INT DEFAULT 1
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_clean_name TEXT;
  v_clean_attendance TEXT;
  v_clean_count INT;
  v_new_entry JSONB;
  v_updated_list JSONB;
BEGIN
  v_clean_name := LEFT(TRIM(COALESCE(p_name, '')), 120);
  IF LENGTH(v_clean_name) < 1 THEN
    RETURN jsonb_build_object('success', false, 'error', 'Nama tamu wajib diisi.');
  END IF;

  v_clean_attendance := CASE LOWER(TRIM(COALESCE(p_attendance, '')))
    WHEN 'hadir' THEN 'Hadir'
    WHEN 'ragu' THEN 'Ragu'
    WHEN 'ragu-ragu' THEN 'Ragu'
    WHEN 'masih ragu' THEN 'Ragu'
    WHEN 'berhalangan' THEN 'Berhalangan'
    WHEN 'tidak hadir' THEN 'Tidak Hadir'
    WHEN 'tidak_hadir' THEN 'Tidak Hadir'
    ELSE 'Hadir'
  END;

  v_clean_count := GREATEST(1, LEAST(COALESCE(p_count, 1), 20));

  v_new_entry := jsonb_build_object(
    'name', v_clean_name,
    'attendance', v_clean_attendance,
    'count', v_clean_count,
    'date', to_char(NOW() AT TIME ZONE 'Asia/Jakarta', 'DD Mon YYYY')
  );

  UPDATE public.invitations
  SET
    rsvp_list = jsonb_build_array(v_new_entry) || COALESCE(rsvp_list, '[]'::jsonb),
    updated_at = NOW()
  WHERE (id = p_invitation_id OR LOWER(slug) = LOWER(p_invitation_id))
    AND status = 'published'
  RETURNING rsvp_list INTO v_updated_list;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'error', 'Undangan tidak ditemukan atau belum dipublikasikan.');
  END IF;

  RETURN jsonb_build_object('success', true, 'rsvp_list', v_updated_list);
END;
$$;

GRANT EXECUTE ON FUNCTION public.submit_guest_rsvp(TEXT, TEXT, TEXT, INT) TO anon, authenticated;

-- RPC Aman Khusus Tamu: Kirim Ucapan & Doa (hanya append ke guestbook_entries pada undangan published)
CREATE OR REPLACE FUNCTION public.submit_guest_wish(
  p_invitation_id TEXT,
  p_name TEXT,
  p_message TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_clean_name TEXT;
  v_clean_message TEXT;
  v_new_entry JSONB;
  v_updated_entries JSONB;
BEGIN
  v_clean_name := LEFT(TRIM(COALESCE(p_name, '')), 120);
  v_clean_message := LEFT(TRIM(COALESCE(p_message, '')), 1000);

  IF LENGTH(v_clean_name) < 1 OR LENGTH(v_clean_message) < 1 THEN
    RETURN jsonb_build_object('success', false, 'error', 'Nama dan ucapan wajib diisi.');
  END IF;

  v_new_entry := jsonb_build_object(
    'name', v_clean_name,
    'message', v_clean_message,
    'time', to_char(NOW() AT TIME ZONE 'Asia/Jakarta', 'DD Mon YYYY, HH24:MI')
  );

  UPDATE public.invitations
  SET
    guestbook_entries = jsonb_build_array(v_new_entry) || COALESCE(guestbook_entries, '[]'::jsonb),
    updated_at = NOW()
  WHERE (id = p_invitation_id OR LOWER(slug) = LOWER(p_invitation_id))
    AND status = 'published'
  RETURNING guestbook_entries INTO v_updated_entries;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'error', 'Undangan tidak ditemukan atau belum dipublikasikan.');
  END IF;

  RETURN jsonb_build_object('success', true, 'guestbook_entries', v_updated_entries);
END;
$$;

GRANT EXECUTE ON FUNCTION public.submit_guest_wish(TEXT, TEXT, TEXT) TO anon, authenticated;


-- 6. KETATKAN RLS PADA music_tracks, portfolio_items, DAN guest_links
-- 6a. music_tracks: publik hanya baca, tulis khusus admin
DROP POLICY IF EXISTS "Allow full access to music tracks" ON public.music_tracks;
DROP POLICY IF EXISTS "Authenticated users can insert music library" ON public.music_tracks;
DROP POLICY IF EXISTS "Authenticated users can update music library" ON public.music_tracks;
DROP POLICY IF EXISTS "Authenticated users can delete music library" ON public.music_tracks;
DROP POLICY IF EXISTS "Admins manage music library" ON public.music_tracks;

CREATE POLICY "Admins manage music library"
ON public.music_tracks FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- 6b. portfolio_items: publik hanya baca published+approved, tulis khusus admin
DROP POLICY IF EXISTS "Allow write operations for portfolio items" ON public.portfolio_items;
DROP POLICY IF EXISTS "Admins manage portfolio items" ON public.portfolio_items;

CREATE POLICY "Admins manage portfolio items"
ON public.portfolio_items FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- 6c. guest_links: tutup akses publik (mencegah kebocoran nomor HP tamu), hanya admin atau pemilik undangan
DROP POLICY IF EXISTS "Public can insert/update guest links" ON public.guest_links;
DROP POLICY IF EXISTS "Public can read guest links" ON public.guest_links;
DROP POLICY IF EXISTS "Admins and owners manage guest links" ON public.guest_links;

CREATE POLICY "Admins and owners manage guest links"
ON public.guest_links FOR ALL
TO authenticated
USING (
  public.is_admin()
  OR EXISTS (
    SELECT 1 FROM public.invitations i
    WHERE i.id = guest_links.invitation_id
      AND LOWER(COALESCE(i.client_email, '')) = LOWER(COALESCE(auth.jwt() ->> 'email', ''))
  )
)
WITH CHECK (
  public.is_admin()
  OR EXISTS (
    SELECT 1 FROM public.invitations i
    WHERE i.id = guest_links.invitation_id
      AND LOWER(COALESCE(i.client_email, '')) = LOWER(COALESCE(auth.jwt() ->> 'email', ''))
  )
);

alter table public.settings
  drop constraint settings_key_check,
  add constraint settings_key_check check (
    key in ('email', 'whatsapp', 'phone', 'hours', 'address', 'map', 'linkedin', 'facebook', 'tiktok', 'instagram')
  );

-- ============================================================================
-- Aurelia — Migration 008: Storage Buckets
-- Four private buckets for user images. Files are organized as
-- "<user_id>/<filename>", and policies ensure a user can only touch
-- objects inside her own folder (first path segment = her auth.uid()).
-- ============================================================================

insert into storage.buckets (id, name, public)
values
  ('avatars',        'avatars',        false),
  ('goal-images',    'goal-images',    false),
  ('journal-images', 'journal-images', false),
  ('vision-images',  'vision-images',  false)
on conflict (id) do nothing;

do $outer$
declare
  b text;
  buckets text[] := array['avatars','goal-images','journal-images','vision-images'];
  owner_check text;
begin
  foreach b in array buckets loop
    owner_check := format(
      'bucket_id = %L and (storage.foldername(name))[1] = auth.uid()::text', b
    );

    execute format(
      'create policy %I on storage.objects for select using (%s)',
      b || '_select_own', owner_check
    );
    execute format(
      'create policy %I on storage.objects for insert with check (%s)',
      b || '_insert_own', owner_check
    );
    execute format(
      'create policy %I on storage.objects for update using (%s)',
      b || '_update_own', owner_check
    );
    execute format(
      'create policy %I on storage.objects for delete using (%s)',
      b || '_delete_own', owner_check
    );
  end loop;
end
$outer$;

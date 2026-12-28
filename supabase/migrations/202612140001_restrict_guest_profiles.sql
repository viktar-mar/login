-- Supabase assigns signed guests the same database role as permanent users.
-- Keep the existing owner checks and grants. Legacy JWTs omit is_anonymous.
create policy "Profiles require a non-guest session"
  on public.profiles as restrictive
  for all to authenticated
  using ((select coalesce(auth.jwt() ->> 'is_anonymous', 'false')) = 'false')
  with check ((select coalesce(auth.jwt() ->> 'is_anonymous', 'false')) = 'false');

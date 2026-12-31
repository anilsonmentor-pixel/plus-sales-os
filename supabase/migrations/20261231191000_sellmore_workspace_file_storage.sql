insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('sellmore-workspace','sellmore-workspace',false,15728640,array['image/jpeg','image/png','image/webp','image/gif','video/mp4','video/webm','application/pdf','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document','text/plain'])
on conflict(id) do update set public=false,file_size_limit=15728640,allowed_mime_types=excluded.allowed_mime_types;
alter table public.marketing_assets alter column asset_url drop not null;
alter table public.marketing_assets add column if not exists storage_path text;
drop policy if exists sellmore_workspace_files_read on storage.objects;
create policy sellmore_workspace_files_read on storage.objects for select to authenticated using(bucket_id='sellmore-workspace' and public.is_org_member((storage.foldername(name))[1]::uuid));
drop policy if exists sellmore_workspace_files_insert on storage.objects;
create policy sellmore_workspace_files_insert on storage.objects for insert to authenticated with check(bucket_id='sellmore-workspace' and public.is_org_member((storage.foldername(name))[1]::uuid));
drop policy if exists sellmore_workspace_files_delete on storage.objects;
create policy sellmore_workspace_files_delete on storage.objects for delete to authenticated using(bucket_id='sellmore-workspace' and public.is_org_member((storage.foldername(name))[1]::uuid));

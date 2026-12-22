-- Public inquiry creation and attachment uploads must pass through the
-- server action, which verifies Cloudflare Turnstile before using the server key.
drop policy if exists "Public can submit inquiries to Plus Sales" on public.public_inquiries;
drop policy if exists "Signed-in visitors can submit inquiries to Plus Sales" on public.public_inquiries;
drop policy if exists "Public clients can upload inquiry attachments" on storage.objects;

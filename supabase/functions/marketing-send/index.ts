import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';
import { sendEmail } from '../_shared/email.ts';

Deno.serve(async (req) => {
  const authHeader = req.headers.get('Authorization') ?? '';
  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  const userClient = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, {
    global: { headers: { Authorization: authHeader } },
  });
  const { data: auth } = await userClient.auth.getUser();
  if (!auth.user) return new Response('unauthorized', { status: 401 });

  const { data: profile } = await admin.from('profiles').select('roles').eq('id', auth.user.id).maybeSingle();
  if (!profile?.roles?.includes('admin')) return new Response('forbidden', { status: 403 });

  const { draftId, recipientIds } = await req.json();
  const { data: draft } = await admin.from('mail_drafts').select('*').eq('id', draftId).maybeSingle();
  if (!draft) return Response.json({ error: 'draft' }, { status: 404 });

  const { data: recipients } = await admin
    .from('profiles')
    .select('id, email, locale, marketing_opt_in')
    .in('id', recipientIds ?? []);
  let sent = 0;
  for (const recipient of recipients ?? []) {
    if (!recipient.marketing_opt_in) continue;
    const locale = recipient.locale === 'en' ? 'en' : 'ro';
    const result = await sendEmail({
      to: recipient.email,
      subject: locale === 'en' ? draft.subject_en : draft.subject_ro,
      text: locale === 'en' ? draft.body_en : draft.body_ro,
    });
    await admin.from('email_sends').insert({
      kind: 'marketing',
      recipient: recipient.email,
      status: result.ok ? 'sent' : 'failed',
      detail: result.detail,
    });
    if (result.ok) sent += 1;
  }
  return Response.json({ sent });
});

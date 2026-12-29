import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';
import { sendEmail } from '../_shared/email.ts';

const OFFSETS = [30, 14, 3, 1, 0];

function bucharestToday() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Bucharest',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

function daysUntil(expiresOn: string, today: string) {
  const start = new Date(`${today}T00:00:00Z`).getTime();
  const end = new Date(`${expiresOn}T00:00:00Z`).getTime();
  return Math.round((end - start) / 86_400_000);
}

Deno.serve(async (req) => {
  const secret = Deno.env.get('ALERTS_CRON_SECRET') ?? '';
  const header = req.headers.get('x-alerts-cron-secret') ?? '';
  if (!secret || header !== secret) {
    return new Response('unauthorized', { status: 401 });
  }
  if ((Deno.env.get('ALERTS_ENABLED') ?? 'true') === 'false') {
    return Response.json({ skipped: 'disabled' });
  }

  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  const today = bucharestToday();
  const { data: docs, error } = await admin
    .from('documents')
    .select('id, owner_id, kind, expires_on, vehicle_id, vehicles(plate), profiles(email, locale)')
    .not('expires_on', 'is', null);
  if (error) return Response.json({ error: error.message }, { status: 500 });

  let sent = 0;
  for (const doc of docs ?? []) {
    const expiresOn = doc.expires_on as string;
    const days = daysUntil(expiresOn, today);
    const stage = days < 0 ? `expired_${today}` : OFFSETS.includes(days) ? `d${days}` : days === 0 ? 'd0' : '';
    if (!stage) continue;
    if (days < 0 && days % 3 !== 0) continue;

    const { data: existing } = await admin
      .from('notification_log')
      .select('id')
      .eq('document_id', doc.id)
      .eq('stage', stage)
      .eq('expires_on', expiresOn)
      .maybeSingle();
    if (existing) continue;

    const profile = Array.isArray(doc.profiles) ? doc.profiles[0] : doc.profiles;
    const vehicle = Array.isArray(doc.vehicles) ? doc.vehicles[0] : doc.vehicles;
    const locale = profile?.locale === 'en' ? 'en' : 'ro';
    const plate = vehicle?.plate ?? '';
    const kindLabel = doc.kind === 'rca' ? 'RCA' : locale === 'en' ? 'vignette' : 'rovinieta';
    const subject =
      locale === 'en'
        ? `Auto Alerts: ${kindLabel} for ${plate}`
        : `Auto Alerts: ${kindLabel} pentru ${plate}`;
    const text =
      days < 0
        ? locale === 'en'
          ? `${kindLabel} for ${plate} expired on ${expiresOn}. Check again on the official site and update the date in Auto Alerts.`
          : `${kindLabel} pentru ${plate} a expirat la ${expiresOn}. Verifică din nou pe site-ul oficial și actualizează data în Auto Alerts.`
        : locale === 'en'
          ? `${kindLabel} for ${plate} is valid until ${expiresOn} (${days} days left).`
          : `${kindLabel} pentru ${plate} este valabil până la ${expiresOn} (${days} zile rămase).`;

    const result = await sendEmail({ to: profile?.email, subject, text });
    await admin.from('email_sends').insert({
      kind: 'expiry',
      recipient: profile?.email ?? '',
      status: result.ok ? 'sent' : 'failed',
      detail: result.detail,
    });
    if (result.ok) {
      await admin.from('notification_log').insert({
        owner_id: doc.owner_id,
        document_id: doc.id,
        stage,
        expires_on: expiresOn,
      });
      sent += 1;
    }
  }

  return Response.json({ sent, today });
});

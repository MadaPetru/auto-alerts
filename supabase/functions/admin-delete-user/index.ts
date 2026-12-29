import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';

Deno.serve(async (req) => {
  const authHeader = req.headers.get('Authorization') ?? '';
  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  const userClient = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, {
    global: { headers: { Authorization: authHeader } },
  });
  const { data } = await userClient.auth.getUser();
  if (!data.user) return new Response('unauthorized', { status: 401 });
  const { data: profile } = await admin.from('profiles').select('roles').eq('id', data.user.id).maybeSingle();
  if (!profile?.roles?.includes('admin')) return new Response('forbidden', { status: 403 });
  const { userId } = await req.json();
  if (!userId || userId === data.user.id) return Response.json({ error: 'invalid' }, { status: 400 });
  const { error } = await admin.auth.admin.deleteUser(userId);
  if (error) return Response.json({ error: error.message }, { status: 500 });
  return Response.json({ ok: true });
});

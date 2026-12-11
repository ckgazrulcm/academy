import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.4';
import { corsHeaders } from '../_shared/cors.ts';

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    if (req.method !== 'POST') {
      return new Response(JSON.stringify({ error: 'Method not allowed' }), {
        status: 405,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { username, password } = await req.json();
    const cleanUsername = typeof username === 'string' ? username.trim().toLowerCase() : '';
    const cleanPassword = typeof password === 'string' ? password : '';

    if (!cleanUsername || cleanPassword.length < 8) {
      return new Response(JSON.stringify({ error: 'Invalid credentials' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? '';

    if (!supabaseUrl || !serviceRoleKey || !anonKey) {
      return new Response(JSON.stringify({ error: 'Server configuration incomplete' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const adminClient = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const { data: roleRow, error: roleError } = await adminClient
      .from('user_roles')
      .select('user_id, role')
      .eq('admin_username', cleanUsername)
      .in('role', ['admin', 'super_admin'])
      .maybeSingle();

    if (roleError || !roleRow) {
      return new Response(JSON.stringify({ error: 'Invalid credentials' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { data: profileRow } = await adminClient
      .from('profiles')
      .select('account_status')
      .eq('id', roleRow.user_id)
      .maybeSingle();

    if (profileRow?.account_status === 'suspended') {
      return new Response(JSON.stringify({ error: 'Administrator account is suspended' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { data: authUserRes, error: authUserErr } = await adminClient.auth.admin.getUserById(
      roleRow.user_id
    );

    if (authUserErr || !authUserRes?.user?.email) {
      return new Response(JSON.stringify({ error: 'Invalid credentials' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const anonClient = createClient(supabaseUrl, anonKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const { data: signInData, error: signInErr } = await anonClient.auth.signInWithPassword({
      email: authUserRes.user.email,
      password: cleanPassword,
    });

    if (signInErr || !signInData.session) {
      await adminClient.from('audit_logs').insert({
        actor_id: roleRow.user_id,
        action: 'admin_login_failed',
        target_type: 'auth',
        target_id: cleanUsername,
      });

      return new Response(JSON.stringify({ error: 'Invalid credentials' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    await adminClient.from('audit_logs').insert({
      actor_id: roleRow.user_id,
      action: 'admin_login_success',
      target_type: 'auth',
      target_id: cleanUsername,
      metadata: { role: roleRow.role },
    });

    return new Response(
      JSON.stringify({
        session: signInData.session,
        role: roleRow.role,
      }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  } catch {
    return new Response(JSON.stringify({ error: 'Authentication service error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});

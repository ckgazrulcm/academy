#!/usr/bin/env node
/**
 * Secure Super Admin Provisioning Script
 * Obtains the initial password interactively from the owner without ever hardcoding it.
 *
 * Required env vars:
 *   SUPABASE_URL
 *   SUPABASE_SERVICE_ROLE_KEY
 * Optional env vars:
 *   ADMIN_USERNAME (defaults to "azrul")
 *   ADMIN_EMAIL (defaults to "admin@academy.ckgazrul.my")
 *   ADMIN_FULL_NAME (defaults to "Cikgu Mohd Azrul bin Che Mustapha")
 */

import readline from 'node:readline';
import { createClient } from '@supabase/supabase-js';

function askQuestion(query) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((resolve) =>
    rl.question(query, (ans) => {
      rl.close();
      resolve(ans.trim());
    })
  );
}

function askHiddenPassword(query) {
  return new Promise((resolve) => {
    const stdin = process.stdin;
    const stdout = process.stdout;
    stdout.write(query);
    if (!stdin.isTTY) {
      let data = '';
      stdin.setEncoding('utf8');
      stdin.on('data', (chunk) => {
        data += chunk;
      });
      stdin.on('end', () => resolve(data.trim()));
      return;
    }

    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding('utf8');

    let password = '';
    const onData = (char) => {
      if (char === '\r' || char === '\n' || char === '\u0004') {
        stdin.setRawMode(false);
        stdin.pause();
        stdin.removeListener('data', onData);
        stdout.write('\n');
        resolve(password);
      } else if (char === '\u0003') {
        process.exit(1);
      } else if (char === '\u007f' || char === '\b') {
        if (password.length > 0) {
          password = password.slice(0, -1);
          stdout.write('\b \b');
        }
      } else {
        password += char;
        stdout.write('*');
      }
    };
    stdin.on('data', onData);
  });
}

async function main() {
  console.log('\n=== Azrul AI Academy — Secure Super Admin Provisioning ===\n');

  const supabaseUrl = process.env.SUPABASE_URL || (await askQuestion('SUPABASE_URL: '));
  const serviceKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY || (await askHiddenPassword('SUPABASE_SERVICE_ROLE_KEY: '));

  if (!supabaseUrl || !serviceKey) {
    console.error('Error: SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required.');
    process.exit(1);
  }

  const username = (process.env.ADMIN_USERNAME || 'azrul').trim().toLowerCase();
  const email = (process.env.ADMIN_EMAIL || (await askQuestion('Admin email [admin@academy.ckgazrul.my]: ')) || 'admin@academy.ckgazrul.my').trim();
  const fullName = (process.env.ADMIN_FULL_NAME || 'Cikgu Mohd Azrul bin Che Mustapha').trim();

  const password = await askHiddenPassword(`Enter initial password for Super Admin "${username}" (min 12 chars recommended): `);
  if (password.length < 8) {
    console.error('Error: Password must be at least 8 characters.');
    process.exit(1);
  }

  const confirm = await askHiddenPassword('Confirm password: ');
  if (password !== confirm) {
    console.error('Error: Passwords do not match.');
    process.exit(1);
  }

  const supabase = createClient(supabaseUrl, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  // Check if admin user already exists by email
  const { data: listRes, error: listErr } = await supabase.auth.admin.listUsers({ perPage: 1000 });
  if (listErr) {
    console.error('Failed to query users:', listErr.message);
    process.exit(1);
  }

  const existing = listRes.users.find((u) => u.email?.toLowerCase() === email.toLowerCase());
  let userId;

  if (existing) {
    const { data: updated, error: updErr } = await supabase.auth.admin.updateUserById(existing.id, {
      password,
      email_confirm: true,
      user_metadata: {
        full_name: fullName,
        preferred_language: 'ms',
        age_eligibility_confirmed: true,
      },
    });
    if (updErr) {
      console.error('Failed to update existing Super Admin:', updErr.message);
      process.exit(1);
    }
    userId = updated.user.id;
    console.log(`Updated existing auth user (${email}).`);
  } else {
    const { data: created, error: createErr } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        full_name: fullName,
        preferred_language: 'ms',
        age_eligibility_confirmed: true,
      },
    });
    if (createErr) {
      console.error('Failed to create Super Admin user:', createErr.message);
      process.exit(1);
    }
    userId = created.user.id;
    console.log(`Created auth user (${email}).`);
  }

  const { error: profileErr } = await supabase.from('profiles').upsert({
    id: userId,
    full_name: fullName,
    preferred_language: 'ms',
    account_status: 'active',
    is_minor: false,
    age_eligibility_confirmed: true,
    guardian_consent_confirmed: false,
    terms_accepted_at: new Date().toISOString(),
  });

  if (profileErr) {
    console.error('Failed to upsert admin profile:', profileErr.message);
    process.exit(1);
  }

  const { error: roleErr } = await supabase.from('user_roles').upsert({
    user_id: userId,
    role: 'super_admin',
    admin_username: username,
  });

  if (roleErr) {
    console.error('Failed to assign super_admin role:', roleErr.message);
    process.exit(1);
  }

  await supabase.from('audit_logs').insert({
    actor_id: userId,
    action: 'super_admin_provisioned',
    target_type: 'user_roles',
    target_id: username,
    metadata: { email },
  });

  console.log(`\nSuccess! Super Admin "${username}" (${fullName}) is provisioned and active.`);
  console.log('You can now sign in at /admin/login using username "' + username + '".\n');
}

main().catch((err) => {
  console.error('Unexpected error:', err);
  process.exit(1);
});

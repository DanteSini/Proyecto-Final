import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase-server';

// This route runs server-side and must use the SERVICE_ROLE_KEY (set in env).
export async function POST(req) {
  try {
    const body = await req.json();
    const { target_user_id, actor_id } = body;
    if (!target_user_id) return NextResponse.json({ error: 'target_user_id required' }, { status: 400 });

    // Use server-side supabase client built with SERVICE_ROLE_KEY
    const supabase = createServerSupabaseClient();

    // Insert into admins
    const { error: err1 } = await supabase.from('admins').insert([{ user_id: target_user_id }]);
    if (err1) return NextResponse.json({ error: err1.message }, { status: 500 });

  // Audit (usar columna `details` según schema). Solo si ENABLE_ADMIN_AUDIT='true'
  try {
    if (process.env.ENABLE_ADMIN_AUDIT === 'true') {
      await supabase.from('admin_audit').insert([{ action: 'add_admin', target_id: target_user_id, actor_id: actor_id || null, details: { table: 'admins' } }]);
    }
  } catch (e) {
    // no bloquear la respuesta principal si falla la inserción de audit
    console.warn('Audit insert failed (addAdmin):', e?.message || e);
  }

    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: e.message || e }, { status: 500 });
  }
}

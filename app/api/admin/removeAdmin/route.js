import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase-server';

export async function POST(req){
  try{
    const body = await req.json();
    const { target_user_id, actor_id } = body || {};
    if (!target_user_id) return NextResponse.json({ error: 'Missing target_user_id' }, { status: 400 });

    const supabase = createServerSupabaseClient();

    const { error } = await supabase.from('admins').delete().eq('user_id', target_user_id);
    if (error) throw error;

    // Auditoría (opcional)
    try{
      if (process.env.ENABLE_ADMIN_AUDIT === 'true') {
        await supabase.from('admin_audit').insert([{ action: 'remove_admin', target_id: target_user_id, actor_id: actor_id || null, details: {} }]);
      }
    }catch(e){ console.warn('Audit failed:', e); }

    return NextResponse.json({ ok: true });
  }catch(err){
    console.error('API admin/removeAdmin error:', err);
    return NextResponse.json({ error: err.message || String(err) }, { status: 500 });
  }
}

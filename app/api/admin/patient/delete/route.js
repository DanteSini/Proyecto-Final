import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase-server';

export async function DELETE(req){
  try{
    const body = await req.json();
    const { id, actor_id } = body || {};
    if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 });

    const supabase = createServerSupabaseClient();

    // Eliminar paciente con service role
    const { error } = await supabase.from('patients').delete().eq('id', id);
    if (error) throw error;

    // Registrar auditoría (opcional según ENABLE_ADMIN_AUDIT)
    try{
      if (process.env.ENABLE_ADMIN_AUDIT === 'true') {
        await supabase.from('admin_audit').insert([{ action: 'delete_patient', target_id: id, actor_id: actor_id || null, details: {} }]);
      }
    }catch(e){ console.warn('Audit insert failed:', e?.message || e); }

    return NextResponse.json({ ok: true });
  }catch(err){
    console.error('API admin/patient/delete error:', err);
    return NextResponse.json({ error: err.message || String(err) }, { status: 500 });
  }
}

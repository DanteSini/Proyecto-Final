import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase-server';

export async function PATCH(req){
  try{
    const body = await req.json();
    const { id, data, actor_id } = body || {};
    if (!id || !data) return NextResponse.json({ error: 'Missing id or data' }, { status: 400 });

    const supabase = createServerSupabaseClient();

    // Actualizar paciente independientemente de owner (service role)
    const { data: updated, error } = await supabase.from('patients').update(data).eq('id', id).select().maybeSingle();
    if (error) throw error;

    // Registrar auditoría (tabla admin_audit debe existir) — opcional
    try{
      if (process.env.ENABLE_ADMIN_AUDIT === 'true') {
        await supabase.from('admin_audit').insert([{ action: 'update_patient', target_id: id, actor_id: actor_id || null, details: { updated: data } }]);
      }
    }catch(e){
      // no bloquear la respuesta principal si falla la inserción de audit
      console.warn('No se pudo insertar audit:', e?.message || e);
    }

    return NextResponse.json({ ok: true, updated });
  }catch(err){
    console.error('API admin/patient/update error:', err);
    return NextResponse.json({ error: err.message || String(err) }, { status: 500 });
  }
}

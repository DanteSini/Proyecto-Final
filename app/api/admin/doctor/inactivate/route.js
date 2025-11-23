import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase-server';

export async function POST(req) {
  try {
    const body = await req.json();
    const { id, actor_id } = body;
    if (!id || !actor_id) return NextResponse.json({ error: 'Missing id or actor_id' }, { status: 400 });

    const supabase = createServerSupabaseClient();

    // Primero obtener el registro para conocer user_id (manejar duplicados)
    const { data: existing, error: selErr } = await supabase
      .from('doctors')
      .select('id, user_id')
      .eq('id', id)
      .maybeSingle();

    if (selErr) {
      console.error('admin/doctor/inactivate selectErr', selErr);
      return NextResponse.json({ error: selErr.message || selErr }, { status: 500 });
    }

    if (!existing) {
      return NextResponse.json({ error: 'Doctor not found' }, { status: 404 });
    }

    // Inactivar todos los registros asociados al mismo user_id (evita duplicados activos)
    const { data: updatedRows, error: updateErr } = await supabase
      .from('doctors')
      .update({ estado: 'inactivo' })
      .eq('user_id', existing.user_id)
      .select();

    if (updateErr) {
      console.error('admin/doctor/inactivate updateErr', updateErr);
      return NextResponse.json({ error: updateErr.message || updateErr }, { status: 500 });
    }

    // Registrar auditoría (incluir lista de ids afectados en el payload) — opcional según ENABLE_ADMIN_AUDIT
    try {
      if (process.env.ENABLE_ADMIN_AUDIT === 'true') {
        const affectedIds = (updatedRows || []).map(r => r.id);
        await supabase.from('admin_audit').insert([{ actor_id: actor_id || null, action: 'inactivate', target_id: id, details: { table: 'doctors', estado: 'inactivo', affected: affectedIds } }]);
      }
    } catch (auditErr) {
      console.warn('admin/doctor/inactivate audit failed', auditErr);
      // continuar aun si falla la auditoría
    }

    return NextResponse.json({ doctor: updatedRows });
  } catch (e) {
    console.error('admin/doctor/inactivate error', e);
    return NextResponse.json({ error: e.message || String(e) }, { status: 500 });
  }
}

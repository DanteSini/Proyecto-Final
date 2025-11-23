import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase-server';

export async function PATCH(req){
  try{
    const body = await req.json();
    const { id, data, actor_id } = body || {};
    console.debug('[admin/doctor/update] payload:', { id, data, actor_id });
    if (!id || !data) return NextResponse.json({ error: 'Missing id or data' }, { status: 400 });

    const supabase = createServerSupabaseClient();

    // Construir patch sólo con los campos explícitamente provistos en `data`.
    // Antes se colocaban campos con `null` por defecto y eso podía violar
    // constraints NOT NULL al actualizar (p. ej. especialidad).
    const patch = {};
    if (Object.prototype.hasOwnProperty.call(data, 'nombre')) patch.nombre = data.nombre;
    if (Object.prototype.hasOwnProperty.call(data, 'apellido')) patch.apellido = data.apellido ?? null;
    if (Object.prototype.hasOwnProperty.call(data, 'fecha_nacimiento')) patch.fecha_nacimiento = data.fecha_nacimiento ?? null;
    if (Object.prototype.hasOwnProperty.call(data, 'especialidad')) patch.especialidad = data.especialidad ?? null;
    if (Object.prototype.hasOwnProperty.call(data, 'cedula')) patch.cedula = data.cedula ? String(data.cedula).trim().toUpperCase() : null;
    if (Object.prototype.hasOwnProperty.call(data, 'telefono')) patch.telefono = data.telefono ?? null;
    if (Object.prototype.hasOwnProperty.call(data, 'estado')) patch.estado = data.estado;

    // No permitir actualizar email/user_id desde aquí

  let updatedResult = null;

    // Si se actualiza el estado, aplicar a todos los registros con el mismo user_id (evita duplicados/reactivaciones)
  if (patch && Object.prototype.hasOwnProperty.call(patch, 'estado')) {
      const { data: existing, error: selErr } = await supabase
        .from('doctors')
        .select('id, user_id')
        .eq('id', id)
        .maybeSingle();
      console.debug('[admin/doctor/update] existing select result:', { existing, selErr });

      if (selErr) throw selErr;
      if (!existing) return NextResponse.json({ error: 'Doctor not found' }, { status: 404 });

      const { data: updatedRows, error: updateErr } = await supabase
        .from('doctors')
        .update(patch)
        .eq('user_id', existing.user_id)
        .select();

      console.debug('[admin/doctor/update] updateRows result:', { updatedRows, updateErr });

      if (updateErr) throw updateErr;

      updatedResult = updatedRows;

      try{
        if (process.env.ENABLE_ADMIN_AUDIT === 'true') {
          const affected = (updatedRows || []).map(r => r.id);
          await supabase.from('admin_audit').insert([{ actor_id: actor_id || null, action: 'update_doctor', target_id: id, details: { table: 'doctors', patch, affected } }]);
        }
      }catch(e){
        console.warn('No se pudo insertar audit row (doctor update):', e);
      }
    } else {
      const { data: updated, error } = await supabase
        .from('doctors')
        .update(patch)
        .eq('id', id)
        .select()
        .single();

      console.debug('[admin/doctor/update] single update result:', { updated, error });

      if (error) throw error;
      try{
        if (process.env.ENABLE_ADMIN_AUDIT === 'true') {
          await supabase.from('admin_audit').insert([{ actor_id: actor_id || null, action: 'update_doctor', target_id: id, details: { table: 'doctors', patch } }]);
        }
      }catch(e){
        console.warn('No se pudo insertar audit row (doctor update):', e);
      }

      updatedResult = updated;
    }

    return NextResponse.json({ doctor: updatedResult });
  }catch(err){
    console.error('API admin/doctor/update error:', err);
    return NextResponse.json({ error: err.message || String(err) }, { status: 500 });
  }
}

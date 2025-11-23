import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase-server';

export async function GET(){
  try{
    const supabase = createServerSupabaseClient();

    // Traer todos los pacientes
    const { data: patients, error: pErr } = await supabase
      .from('patients')
      .select('*')
      .order('created_at', { ascending: false });
    if (pErr) throw pErr;

    // Construir lista de user_ids únicos para mapear doctores
    const userIds = Array.from(new Set((patients || []).map(p => p.user_id).filter(Boolean)));
    let doctors = [];
    if (userIds.length > 0){
      const { data: docs, error: dErr } = await supabase
        .from('doctors')
        .select('user_id, nombre, apellido')
        .in('user_id', userIds);
      if (dErr) {
        console.warn('No se pudieron cargar doctors:', dErr.message || dErr);
      } else {
        doctors = docs || [];
      }
    }

    return NextResponse.json({ patients: patients || [], doctors });
  }catch(err){
    console.error('API admin/patients error:', err);
    return NextResponse.json({ error: err.message || String(err) }, { status: 500 });
  }
}

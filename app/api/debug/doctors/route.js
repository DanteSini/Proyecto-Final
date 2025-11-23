import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase-server';

// Endpoint de depuración: devuelve filas de `doctors` y auditoría relacionada.
// Uso:
//  - GET /api/debug/doctors            -> devuelve los últimos 50 doctors y últimas 50 audit
//  - GET /api/debug/doctors?id=<id>    -> devuelve el doctor por id y sus audit rows
//  - GET /api/debug/doctors?user_id=<user_id> -> devuelve todos los doctors para user_id y audits

export async function GET(req) {
  try {
    const url = new URL(req.url);
    const id = url.searchParams.get('id');
    const user_id = url.searchParams.get('user_id');

    const supabase = createServerSupabaseClient();

    let doctorsRes;
    if (id) {
      doctorsRes = await supabase.from('doctors').select('*').eq('id', id).limit(1);
    } else if (user_id) {
      doctorsRes = await supabase.from('doctors').select('*').eq('user_id', user_id).order('created_at', { ascending: false });
    } else {
      doctorsRes = await supabase.from('doctors').select('*').order('created_at', { ascending: false }).limit(50);
    }

    if (doctorsRes.error) throw doctorsRes.error;

    // Obtener auditoría relacionada (si id presente) o últimas 50 audit rows si no
    let auditRes;
    if (id) {
      auditRes = await supabase.from('admin_audit').select('*').eq('target_id', id).order('created_at', { ascending: false }).limit(50);
    } else if (user_id) {
      // buscar audits que incluyan el user_id en details (si existe) o target_id = any doctors ids
      const docs = doctorsRes.data || [];
      const ids = docs.map(d => d.id).filter(Boolean);
      if (ids.length > 0) {
        auditRes = await supabase.from('admin_audit').select('*').in('target_id', ids).order('created_at', { ascending: false }).limit(100);
      } else {
        auditRes = { data: [], error: null };
      }
    } else {
      auditRes = await supabase.from('admin_audit').select('*').order('created_at', { ascending: false }).limit(50);
    }

    if (auditRes && auditRes.error) throw auditRes.error;

    const result = {
      doctors: doctorsRes.data || []
    };

    // Adjuntar auditoría solo si está habilitada; útil para debugging.
    try {
      if (process.env.ENABLE_ADMIN_AUDIT === 'true') {
        result.admin_audit = auditRes?.data || [];
      }
    } catch (e) {
      // ignore
    }

    const res = NextResponse.json(result);
    res.headers.set('Cache-Control', 'no-store');
    return res;
  } catch (e) {
    console.error('API debug/doctors error:', e);
    return NextResponse.json({ error: e.message || String(e) }, { status: 500 });
  }
}

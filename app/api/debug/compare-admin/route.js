import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase-server';

export async function GET(req) {
  try {
    const supabase = createServerSupabaseClient();
    // Direct DB read
    const { data: directDocs, error: directErr } = await supabase.from('doctors').select('*').order('created_at', { ascending: false }).limit(100);
    if (directErr) throw directErr;

    // Fetch the admin route as the server would expose it
    const url = new URL(req.url);
    const origin = url.origin;
    const adminRes = await fetch(`${origin}/api/admin/doctors`, { cache: 'no-store' });
    const adminJson = await adminRes.json();

    const result = {
      direct: directDocs || [],
      admin_endpoint: adminJson,
      admin_status: adminRes.status
    };

    const res = NextResponse.json(result);
    res.headers.set('Cache-Control', 'no-store');
    return res;
  } catch (e) {
    console.error('API debug/compare-admin error:', e);
    return NextResponse.json({ error: e.message || String(e) }, { status: 500 });
  }
}

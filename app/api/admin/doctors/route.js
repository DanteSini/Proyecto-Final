export const dynamic = 'force-dynamic';
export const revalidate = 0;
export const fetchCache = 'force-no-store';
import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase-server';

export async function GET(){
  try{
    const supabase = createServerSupabaseClient();

    const { data: doctors, error } = await supabase
      .from('doctors')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;

  // Añadir header para evitar caches intermedios y facilitar depuración
  const res = NextResponse.json({ doctors: doctors || [] });
  res.headers.set('Cache-Control', 'no-store');
  console.debug('[admin/doctors] returning', (doctors || []).length, 'doctors');
  return res;
  }catch(err){
    console.error('API admin/doctors error:', err);
    return NextResponse.json({ error: err.message || String(err) }, { status: 500 });
  }
}

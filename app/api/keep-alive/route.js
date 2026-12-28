import { NextResponse } from 'next/server';
import { adminClient } from '@/lib/supabase/admin';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Ping giornaliero (cron in vercel.json): una vera lettura sul database, per evitare
// che Supabase Free metta il progetto in pausa per inattivita'.
// Vercel invia da solo "Authorization: Bearer <CRON_SECRET>".
export async function GET(request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  try {
    const { error } = await adminClient()
      .from('leads')
      .select('id')
      .limit(1)
      .abortSignal(AbortSignal.timeout(8000));
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('keep-alive: Supabase non risponde', err);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}

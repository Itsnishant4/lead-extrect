import { NextResponse } from 'next/server';
import { ensureSqlitePragmas, raw } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await ensureSqlitePragmas();
    await raw.execute('SELECT 1');
    return NextResponse.json({ status: 'ok', db: 'connected' }, { status: 200 });
  } catch (err) {
    return NextResponse.json(
      { status: 'error', message: (err as Error).message },
      { status: 500 }
    );
  }
}

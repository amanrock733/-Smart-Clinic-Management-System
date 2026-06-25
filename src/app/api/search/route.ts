import { db } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q');
    if (!query) return NextResponse.json({ results: [] });

    const users = await db.user.findMany({
      where: {
        OR: [
          { name: { contains: query } },
          { email: { contains: query } },
          { phone: { contains: query } },
        ],
      },
      include: { doctor: true, patient: true },
      take: 20,
    });

    const appointments = await db.appointment.findMany({
      where: { id: { contains: query } },
      include: {
        patient: true,
        doctor: { include: { user: true } },
      },
      take: 20,
    });

    return NextResponse.json({ results: { users, appointments } });
  } catch (error) {
    return NextResponse.json({ error: 'Search failed' }, { status: 500 });
  }
}

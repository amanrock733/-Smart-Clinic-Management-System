import { db } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    if (!userId) return NextResponse.json({ error: 'userId required' }, { status: 400 });

    const user = await db.user.findUnique({
      where: { id: userId },
      include: { doctor: true, patient: true },
    });
    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

    const { password: _, ...userWithoutPassword } = user;
    return NextResponse.json({ user: userWithoutPassword });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch profile' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { userId, ...updates } = body;
    if (!userId) return NextResponse.json({ error: 'userId required' }, { status: 400 });

    const user = await db.user.update({
      where: { id: userId },
      data: { name: updates.name, phone: updates.phone, avatar: updates.avatar },
    });

    // Update patient/doctor specific fields
    if (updates.patientData && user.role === 'patient') {
      await db.patient.update({
        where: { userId },
        data: updates.patientData,
      });
    }
    if (updates.doctorData && user.role === 'doctor') {
      await db.doctor.update({
        where: { userId },
        data: updates.doctorData,
      });
    }

    const { password: _, ...userWithoutPassword } = user;
    return NextResponse.json({ user: userWithoutPassword });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update profile' }, { status: 500 });
  }
}

import { db } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function POST() {
  try {
    // Attempt to find the default demo patient (Aman)
    let user = await db.user.findUnique({
      where: { email: 'aman@medicare.com' },
      include: { doctor: true, patient: true },
    });

    // If the database isn't seeded for some reason, provide a hardcoded fallback
    if (!user) {
      return NextResponse.json({ 
        user: {
          id: 'demo-patient-123',
          name: 'Aman Kumar',
          email: 'aman@medicare.com',
          phone: '+91-9123456780',
          role: 'patient',
          avatar: '',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          patient: {
            id: 'patient-record-123',
            userId: 'demo-patient-123',
            gender: 'Male',
            age: 28,
            bloodGroup: 'B+',
            address: '123 Main St, Delhi',
            allergies: 'None',
            pastDiseases: 'None',
          }
        },
        token: `demo_token_${Date.now()}` 
      });
    }

    // Exclude password
    const { password: _, ...userWithoutPassword } = user;
    return NextResponse.json({ user: userWithoutPassword, token: `demo_token_${user.id}_${Date.now()}` });
  } catch (error) {
    console.error('Demo Login error:', error);
    return NextResponse.json({ error: 'Demo Login failed' }, { status: 500 });
  }
}

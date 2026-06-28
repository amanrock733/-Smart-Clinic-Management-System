import { db } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const role = body.role || 'patient';
    const email = role === 'doctor' ? 'sharma@medicare.com' : 'aman@medicare.com';

    // Attempt to find the default demo user, catch db errors to ensure fallback
    let user = null;
    try {
      user = await db.user.findUnique({
        where: { email },
        include: { doctor: true, patient: true },
      });
    } catch (dbError) {
      console.warn('Database error during demo login, falling back to dummy user:', dbError instanceof Error ? dbError.message : String(dbError));
    }

    // If the database isn't seeded for some reason, provide a hardcoded fallback
    if (!user) {
      if (role === 'doctor') {
        return NextResponse.json({ 
          user: {
            id: 'demo-doctor-123',
            name: 'Dr. Sharma',
            email: 'sharma@medicare.com',
            phone: '+91-9876543210',
            role: 'doctor',
            avatar: '',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            doctor: {
              id: 'doctor-record-123',
              userId: 'demo-doctor-123',
              department: 'General',
              qualification: 'MBBS, MD',
              experience: 15,
              fees: 800,
              availability: 'Mon-Fri 9:00-17:00',
              rating: 4.8,
              bio: 'Senior general physician.',
              active: true,
            }
          },
          token: `demo_token_${Date.now()}` 
        });
      } else {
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
    }

    // Exclude password
    const { password: _, ...userWithoutPassword } = user;
    return NextResponse.json({ user: userWithoutPassword, token: `demo_token_${user.id}_${Date.now()}` });
  } catch (error) {
    console.error('Demo Login error:', error);
    return NextResponse.json({ error: 'Demo Login failed', details: error instanceof Error ? error.message : String(error) }, { status: 500 });
  }
}

import { db } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const includeInactive = searchParams.get('includeInactive') === 'true';
    const department = searchParams.get('department');
    const search = searchParams.get('search');

    const where: Record<string, unknown> = {};
    if (!includeInactive) where.active = true;
    if (department && department !== 'all') where.department = department;
    if (search) {
      where.user = {
        name: { contains: search },
      };
    }

    const doctors = await db.doctor.findMany({
      where,
      include: { user: true },
      orderBy: { rating: 'desc' },
    });
    return NextResponse.json({ doctors });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch doctors' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { userId, department, qualification, experience, fees, availability, bio } = body;

    const doctor = await db.doctor.create({
      data: {
        userId,
        department: department || 'General',
        qualification: qualification || 'MBBS',
        experience: experience || 5,
        fees: fees || 500,
        availability: availability || 'Mon-Fri 9:00-17:00',
        bio: bio || '',
      },
      include: { user: true },
    });
    return NextResponse.json({ doctor }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create doctor' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { id, name, email, phone, ...updates } = body;

    // Update user info if provided
    if (name || email || phone) {
      const doctor = await db.doctor.findUnique({ where: { id } });
      if (doctor) {
        const userUpdates: Record<string, string> = {};
        if (name) userUpdates.name = name;
        if (email) userUpdates.email = email;
        if (phone) userUpdates.phone = phone;
        if (Object.keys(userUpdates).length > 0) {
          await db.user.update({ where: { id: doctor.userId }, data: userUpdates });
        }
      }
    }

    const doctor = await db.doctor.update({
      where: { id },
      data: updates,
      include: { user: true },
    });
    return NextResponse.json({ doctor });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update doctor' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 });

    await db.doctor.update({ where: { id }, data: { active: false } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete doctor' }, { status: 500 });
  }
}

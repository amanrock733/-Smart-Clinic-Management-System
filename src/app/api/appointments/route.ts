import { db } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const patientId = searchParams.get('patientId');
    const doctorId = searchParams.get('doctorId');
    const status = searchParams.get('status');
    const search = searchParams.get('search');
    const limit = searchParams.get('limit');

    const where: Record<string, unknown> = {};
    if (patientId) where.patientId = patientId;
    if (doctorId) where.doctorId = doctorId;
    if (status && status !== 'all') where.status = status;
    if (search) {
      where.OR = [
        { id: { contains: search } },
        { patient: { name: { contains: search } } },
        { doctor: { user: { name: { contains: search } } } },
      ];
    }

    const appointments = await db.appointment.findMany({
      where,
      include: {
        patient: { include: { patient: true } },
        doctor: { include: { user: true } },
        prescription: true,
      },
      orderBy: { createdAt: 'desc' },
      ...(limit ? { take: parseInt(limit) } : {}),
    });
    return NextResponse.json({ appointments });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch appointments' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { patientId, doctorId, date, time, problem, department } = body;

    // Check for conflicts
    const existing = await db.appointment.findFirst({
      where: { doctorId, date, time, status: { in: ['pending', 'approved'] } },
    });
    if (existing) {
      return NextResponse.json({ error: 'This time slot is already booked' }, { status: 400 });
    }

    const appointment = await db.appointment.create({
      data: { patientId, doctorId, date, time, problem, department, status: 'pending' },
      include: {
        patient: true,
        doctor: { include: { user: true } },
      },
    });

    // Create notification
    await db.notification.create({
      data: {
        userId: patientId,
        title: 'Appointment Booked',
        message: `Your appointment on ${date} at ${time} has been booked. Status: Pending`,
        type: 'info',
      },
    });

    return NextResponse.json({ appointment }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create appointment' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { id, status } = body;

    const appointment = await db.appointment.update({
      where: { id },
      data: { status },
      include: { patient: true, doctor: { include: { user: true } } },
    });

    // Create notification for status change
    const type = status === 'approved' ? 'success' : status === 'cancelled' ? 'warning' : 'info';
    await db.notification.create({
      data: {
        userId: appointment.patientId,
        title: `Appointment ${status.charAt(0).toUpperCase() + status.slice(1)}`,
        message: `Your appointment on ${appointment.date} at ${appointment.time} has been ${status}.`,
        type,
      },
    });

    return NextResponse.json({ appointment });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update appointment' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 });

    await db.appointment.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete appointment' }, { status: 500 });
  }
}

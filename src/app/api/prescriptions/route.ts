import { db } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const patientId = searchParams.get('patientId');
    const doctorId = searchParams.get('doctorId');

    const where: Record<string, unknown> = {};
    if (patientId) where.patientId = patientId;
    if (doctorId) where.doctorId = doctorId;

    const prescriptions = await db.prescription.findMany({
      where,
      include: {
        patient: { include: { user: true } },
        doctor: { include: { user: true } },
        appointment: true,
      },
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json({ prescriptions });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch prescriptions' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { appointmentId, patientId, doctorId, medicines, notes } = body;

    // Check if prescription already exists for this appointment
    const existing = await db.prescription.findUnique({ where: { appointmentId } });
    if (existing) {
      return NextResponse.json({ error: 'Prescription already exists for this appointment' }, { status: 400 });
    }

    const prescription = await db.prescription.create({
      data: {
        appointmentId,
        patientId,
        doctorId,
        medicines: typeof medicines === 'string' ? medicines : JSON.stringify(medicines),
        notes: notes || '',
      },
      include: {
        patient: { include: { user: true } },
        doctor: { include: { user: true } },
      },
    });

    // Mark appointment as completed
    await db.appointment.update({
      where: { id: appointmentId },
      data: { status: 'completed' },
    });

    // Notify patient
    await db.notification.create({
      data: {
        userId: patientId,
        title: 'Prescription Added',
        message: `A new prescription has been added to your appointment.`,
        type: 'success',
      },
    });

    return NextResponse.json({ prescription }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create prescription' }, { status: 500 });
  }
}

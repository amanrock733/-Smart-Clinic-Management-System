import { db } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const totalDoctors = await db.doctor.count({ where: { active: true } });
    const totalPatients = await db.patient.count();
    const totalAppointments = await db.appointment.count();
    const completedAppointments = await db.appointment.count({ where: { status: 'completed' } });
    const pendingAppointments = await db.appointment.count({ where: { status: 'pending' } });
    const cancelledAppointments = await db.appointment.count({ where: { status: 'cancelled' } });
    const approvedAppointments = await db.appointment.count({ where: { status: 'approved' } });

    // Revenue calculation (sum of fees from completed appointments)
    const completedWithDoctor = await db.appointment.findMany({
      where: { status: 'completed' },
      include: { doctor: true },
    });
    const revenue = completedWithDoctor.reduce((sum, apt) => sum + apt.doctor.fees, 0);

    // Monthly data for last 6 months
    const now = new Date();
    const monthlyData = [];
    for (let i = 5; i >= 0; i--) {
      const month = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthEnd = new Date(now.getFullYear(), now.getMonth() - i + 1, 0);
      const monthStr = month.toLocaleString('default', { month: 'short' });

      const monthAppointments = await db.appointment.findMany({
        where: {
          createdAt: {
            gte: month,
            lte: monthEnd,
          },
        },
        include: { doctor: true },
      });

      const monthRevenue = monthAppointments
        .filter(a => a.status === 'completed')
        .reduce((sum, apt) => sum + apt.doctor.fees, 0);

      monthlyData.push({
        month: monthStr,
        appointments: monthAppointments.length,
        revenue: monthRevenue,
        newPatients: await db.patient.count({
          where: {
            createdAt: { gte: month, lte: monthEnd },
          },
        }),
      });
    }

    // Doctor performance
    const doctors = await db.doctor.findMany({
      where: { active: true },
      include: { user: true, appointments: true },
    });
    const doctorPerformance = doctors.map(d => ({
      id: d.id,
      name: d.user.name,
      department: d.department,
      totalAppointments: d.appointments.length,
      completed: d.appointments.filter(a => a.status === 'completed').length,
      rating: d.rating,
    }));

    return NextResponse.json({
      totalDoctors,
      totalPatients,
      totalAppointments,
      completedAppointments,
      pendingAppointments,
      cancelledAppointments,
      approvedAppointments,
      revenue,
      monthlyData,
      doctorPerformance,
    });
  } catch (error) {
    console.error('Admin stats error:', error);
    return NextResponse.json({ error: 'Failed to fetch stats' }, { status: 500 });
  }
}

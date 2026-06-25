import { db } from '@/lib/db';
import { NextResponse } from 'next/server';
import crypto from 'crypto';

function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password).digest('hex');
}

export async function POST() {
  try {
    // Check if already seeded
    const existing = await db.user.findFirst({ where: { email: 'admin@medicare.com' } });
    if (existing) {
      return NextResponse.json({ message: 'Already seeded', count: await db.user.count() });
    }

    // Create admin
    const admin = await db.user.create({
      data: { name: 'Admin', email: 'admin@medicare.com', password: hashPassword('admin123'), role: 'admin', phone: '+91-9999999999' },
    });

    // Create doctors
    const doctorData = [
      { name: 'Dr. Sharma', email: 'sharma@medicare.com', phone: '+91-9876543210', department: 'General', qualification: 'MBBS, MD', experience: 15, fees: 800, rating: 4.8, bio: 'Senior general physician with 15 years of experience in family medicine.' },
      { name: 'Dr. Khan', email: 'khan@medicare.com', phone: '+91-9876543211', department: 'Cardiologist', qualification: 'MBBS, DM Cardiology', experience: 12, fees: 1200, rating: 4.9, bio: 'Expert cardiologist specializing in interventional cardiology and heart failure management.' },
      { name: 'Dr. Gupta', email: 'gupta@medicare.com', phone: '+91-9876543212', department: 'Dentist', qualification: 'BDS, MDS', experience: 10, fees: 600, rating: 4.6, bio: 'Experienced dental surgeon specializing in cosmetic dentistry and oral surgery.' },
      { name: 'Dr. Patel', email: 'patel@medicare.com', phone: '+91-9876543213', department: 'Eye Specialist', qualification: 'MBBS, MS Ophthalmology', experience: 8, fees: 700, rating: 4.7, bio: 'Ophthalmologist with expertise in cataract surgery and retinal disorders.' },
      { name: 'Dr. Singh', email: 'singh@medicare.com', phone: '+91-9876543214', department: 'Orthopedic', qualification: 'MBBS, MS Ortho', experience: 18, fees: 1000, rating: 4.9, bio: 'Senior orthopedic surgeon specializing in joint replacement and sports medicine.' },
      { name: 'Dr. Verma', email: 'verma@medicare.com', phone: '+91-9876543215', department: 'General', qualification: 'MBBS, DNB', experience: 6, fees: 500, rating: 4.5, bio: 'General physician with focus on preventive medicine and lifestyle disorders.' },
    ];

    const doctorRecords = [];
    for (const d of doctorData) {
      const user = await db.user.create({
        data: { name: d.name, email: d.email, password: hashPassword('doctor123'), role: 'doctor', phone: d.phone },
      });
      const doctor = await db.doctor.create({
        data: {
          userId: user.id,
          department: d.department,
          qualification: d.qualification,
          experience: d.experience,
          fees: d.fees,
          rating: d.rating,
          bio: d.bio,
          availability: 'Mon-Sat 9:00-17:00',
        },
      });
      doctorRecords.push(doctor);
    }

    // Create patients
    const patientData = [
      { name: 'Aman Kumar', email: 'aman@medicare.com', phone: '+91-9123456780', gender: 'Male', age: 28, bloodGroup: 'B+', address: '123 Main St, Delhi', allergies: 'None', pastDiseases: 'None' },
      { name: 'Priya Sharma', email: 'priya@medicare.com', phone: '+91-9123456781', gender: 'Female', age: 32, bloodGroup: 'O+', address: '456 Park Ave, Mumbai', allergies: 'Penicillin', pastDiseases: 'Asthma' },
      { name: 'Rahul Verma', email: 'rahul@medicare.com', phone: '+91-9123456782', gender: 'Male', age: 45, bloodGroup: 'A-', address: '789 Lake Rd, Bangalore', allergies: 'None', pastDiseases: 'Diabetes Type 2' },
      { name: 'Sneha Patel', email: 'sneha@medicare.com', phone: '+91-9123456783', gender: 'Female', age: 25, bloodGroup: 'AB+', address: '321 Hill View, Chennai', allergies: 'Sulfa drugs', pastDiseases: 'None' },
      { name: 'Vikram Singh', email: 'vikram@medicare.com', phone: '+91-9123456784', gender: 'Male', age: 55, bloodGroup: 'O-', address: '654 River Lane, Kolkata', allergies: 'Aspirin', pastDiseases: 'Hypertension' },
    ];

    const patientRecords = [];
    for (const p of patientData) {
      const user = await db.user.create({
        data: { name: p.name, email: p.email, password: hashPassword('patient123'), role: 'patient', phone: p.phone },
      });
      const patient = await db.patient.create({
        data: {
          userId: user.id,
          gender: p.gender,
          age: p.age,
          bloodGroup: p.bloodGroup,
          address: p.address,
          allergies: p.allergies,
          pastDiseases: p.pastDiseases,
        },
      });
      patientRecords.push({ ...patient, userId: user.id });
    }

    // Create sample appointments
    const today = new Date();
    const appointments = [
      { patientIdx: 0, doctorIdx: 0, date: '2026-06-25', time: '09:00', problem: 'Headache', department: 'General', status: 'approved' },
      { patientIdx: 1, doctorIdx: 1, date: '2026-06-25', time: '10:00', problem: 'Chest Pain', department: 'Cardiologist', status: 'approved' },
      { patientIdx: 2, doctorIdx: 2, date: '2026-06-25', time: '11:00', problem: 'Toothache', department: 'Dentist', status: 'pending' },
      { patientIdx: 3, doctorIdx: 3, date: '2026-06-26', time: '09:30', problem: 'Blurred Vision', department: 'Eye Specialist', status: 'pending' },
      { patientIdx: 4, doctorIdx: 4, date: '2026-06-26', time: '10:30', problem: 'Knee Pain', department: 'Orthopedic', status: 'completed' },
      { patientIdx: 0, doctorIdx: 5, date: '2026-06-24', time: '14:00', problem: 'Fever', department: 'General', status: 'completed' },
      { patientIdx: 1, doctorIdx: 0, date: '2026-06-23', time: '11:30', problem: 'Stomach Pain', department: 'General', status: 'completed' },
      { patientIdx: 2, doctorIdx: 1, date: '2026-06-22', time: '15:00', problem: 'High BP', department: 'Cardiologist', status: 'cancelled' },
    ];

    for (const apt of appointments) {
      await db.appointment.create({
        data: {
          patientId: patientRecords[apt.patientIdx].userId,
          doctorId: doctorRecords[apt.doctorIdx].id,
          date: apt.date,
          time: apt.time,
          problem: apt.problem,
          department: apt.department,
          status: apt.status,
        },
      });
    }

    // Create sample prescriptions for completed appointments
    const completedApts = await db.appointment.findMany({ where: { status: 'completed' } });
    for (const apt of completedApts) {
      const medicines = apt.problem === 'Fever'
        ? JSON.stringify([{ name: 'Paracetamol', dose: '500mg', morning: true, afternoon: false, night: true, days: 5 }, { name: 'Crocin', dose: '250mg', morning: true, afternoon: true, night: false, days: 3 }])
        : apt.problem === 'Knee Pain'
        ? JSON.stringify([{ name: 'Ibuprofen', dose: '400mg', morning: true, afternoon: false, night: true, days: 7 }, { name: 'Calcium + Vitamin D', dose: '1 tab', morning: true, afternoon: false, night: false, days: 30 }])
        : JSON.stringify([{ name: 'Omeprazole', dose: '20mg', morning: true, afternoon: false, night: false, days: 10 }, { name: 'Antacid', dose: '15ml', morning: false, afternoon: false, night: true, days: 5 }]);

      // Get the Patient.id (not User.id) for this appointment's patient
      const patientRecord = await db.patient.findUnique({ where: { userId: apt.patientId } });
      if (patientRecord) {
        await db.prescription.create({
          data: {
            appointmentId: apt.id,
            patientId: patientRecord.id,
            doctorId: apt.doctorId,
            medicines,
            notes: 'Take medicines as prescribed. Follow up after completion.',
          },
        });
      }
    }

    // Create sample notifications
    await db.notification.createMany({
      data: [
        { userId: patientRecords[0].userId, title: 'Welcome to MediCare Pro!', message: 'Your account has been set up successfully. Book your first appointment today!', type: 'success' },
        { userId: patientRecords[0].userId, title: 'Appointment Confirmed', message: 'Your appointment with Dr. Sharma on 2026-06-25 at 09:00 has been confirmed.', type: 'success' },
        { userId: admin.id, title: 'New Doctor Registered', message: 'Dr. Verma has been added to the system.', type: 'info' },
      ],
    });

    return NextResponse.json({
      message: 'Database seeded successfully',
      stats: {
        users: await db.user.count(),
        doctors: await db.doctor.count(),
        patients: await db.patient.count(),
        appointments: await db.appointment.count(),
        prescriptions: await db.prescription.count(),
      },
    });
  } catch (error) {
    console.error('Seed error:', error);
    return NextResponse.json({ error: 'Seed failed: ' + String(error) }, { status: 500 });
  }
}

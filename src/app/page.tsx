'use client';

import { useEffect } from 'react';
import { useAppStore, type Page } from '@/stores/app-store';
import { LandingPage } from '@/components/landing/landing-page';
import { LoginForm } from '@/components/auth/login-form';
import { RegisterForm } from '@/components/auth/register-form';
import { PatientDashboard } from '@/components/patient/patient-dashboard';
import { BookAppointment } from '@/components/patient/book-appointment';
import { AppointmentHistory } from '@/components/patient/appointment-history';
import { PatientPrescriptions } from '@/components/patient/patient-prescriptions';
import { DoctorDashboard } from '@/components/doctor/doctor-dashboard';
import { WritePrescription } from '@/components/doctor/write-prescription';
import { PatientRecords } from '@/components/patient/patient-records';
import { AdminDashboard } from '@/components/admin/admin-dashboard';
import { DoctorManagement } from '@/components/admin/doctor-management';
import { AppointmentManagement } from '@/components/admin/appointment-management';
import { Reports } from '@/components/admin/reports';
import { SearchPanel } from '@/components/shared/search-panel';
import { NotificationsPanel } from '@/components/shared/notifications-panel';
import { SettingsPanel } from '@/components/shared/settings-panel';

function PageRouter() {
  const { currentPage, user, darkMode } = useAppStore();

  // Sync dark mode class
  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  // Page routing map
  const pageComponents: Record<Page, React.ReactNode> = {
    'landing': <LandingPage />,
    'login': <LoginForm />,
    'register': <RegisterForm />,
    'patient-dashboard': <PatientDashboard />,
    'patient-book': <BookAppointment />,
    'patient-appointments': <AppointmentHistory />,
    'patient-prescriptions': <PatientPrescriptions />,
    'patient-history': <AppointmentHistory />,
    'doctor-dashboard': <DoctorDashboard />,
    'doctor-patients': <PatientRecords />,
    'doctor-prescription': <WritePrescription />,
    'doctor-schedule': <DoctorDashboard />,
    'admin-dashboard': <AdminDashboard />,
    'admin-doctors': <DoctorManagement />,
    'admin-appointments': <AppointmentManagement />,
    'admin-reports': <Reports />,
    'settings': <SettingsPanel />,
    'search': <SearchPanel />,
  };

  // Show notifications panel - we need a separate page for this
  // but since it's not in the Page type, we handle it via notifications page
  // For now, notifications will be embedded in dashboards

  return (
    <main className="min-h-screen bg-background">
      {pageComponents[currentPage] || <LandingPage />}
    </main>
  );
}

export default function Home() {
  return <PageRouter />;
}

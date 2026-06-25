'use client';

import { useEffect, useState } from 'react';
import { useAppStore } from '@/stores/app-store';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Calendar,
  Clock,
  User,
  FileText,
  Pill,
  Heart,
  Activity,
  ChevronRight,
  Plus,
  Bell,
  Settings,
  LogOut,
  Moon,
  Sun,
  Stethoscope,
  Menu,
  X,
  TrendingUp,
  ClipboardList,
  LayoutDashboard,
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { toast } from 'sonner';

interface Appointment {
  id: string;
  patientId: string;
  doctorId: string;
  date: string;
  time: string;
  status: string;
  problem: string;
  department: string;
  createdAt: string;
  doctor: {
    id: string;
    department: string;
    qualification: string;
    experience: number;
    fees: number;
    rating: number;
    user: { id: string; name: string; email: string; avatar: string };
  };
}

const navItems = [
  { key: 'patient-dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { key: 'patient-book', label: 'Book Appointment', icon: Plus },
  { key: 'patient-appointments', label: 'My Appointments', icon: Calendar },
  { key: 'patient-prescriptions', label: 'Prescriptions', icon: Pill },
  { key: 'patient-history', label: 'History', icon: FileText },
  { key: 'settings', label: 'Settings', icon: Settings },
] as const;

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good Morning';
  if (hour < 17) return 'Good Afternoon';
  return 'Good Evening';
}

function formatDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

function getStatusBadge(status: string) {
  switch (status) {
    case 'pending':
      return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">Pending</Badge>;
    case 'approved':
      return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Approved</Badge>;
    case 'completed':
      return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">Completed</Badge>;
    case 'cancelled':
      return <Badge className="bg-red-100 text-red-800 hover:bg-red-100">Cancelled</Badge>;
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
}

export function PatientDashboard() {
  const { user, navigateTo, logout, darkMode, toggleDarkMode, currentPage, sidebarOpen, setSidebarOpen } = useAppStore();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAppointments();
  }, [user?.id]);

  async function fetchAppointments() {
    if (!user?.id) return;
    try {
      setLoading(true);
      const res = await fetch(`/api/appointments?patientId=${user.id}`);
      if (res.ok) {
        const data = await res.json();
        setAppointments(data.appointments || []);
      }
    } catch {
      toast.error('Failed to load appointments');
    } finally {
      setLoading(false);
    }
  }

  const upcomingAppointments = appointments
    .filter((a) => a.status === 'pending' || a.status === 'approved')
    .sort((a, b) => new Date(a.date + ' ' + a.time).getTime() - new Date(b.date + ' ' + b.time).getTime())
    .slice(0, 3);

  const totalVisits = appointments.filter((a) => a.status === 'completed').length;
  const prescriptionCount = appointments.filter((a) => a.status === 'completed').length;
  const upcomingCount = appointments.filter(
    (a) => a.status === 'pending' || a.status === 'approved'
  ).length;

  // Generate health chart data from appointments
  const healthChartData = (() => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const currentYear = new Date().getFullYear();
    return months.map((month, idx) => {
      const monthAppointments = appointments.filter((a) => {
        const d = new Date(a.date);
        return d.getFullYear() === currentYear && d.getMonth() === idx;
      });
      return { name: month, visits: monthAppointments.length };
    });
  })();

  // Recent activity from appointments
  const recentActivity = appointments.slice(0, 5).map((a) => ({
    id: a.id,
    text:
      a.status === 'completed'
        ? `Completed visit with Dr. ${a.doctor?.user?.name || 'Unknown'}`
        : a.status === 'cancelled'
          ? `Cancelled appointment with Dr. ${a.doctor?.user?.name || 'Unknown'}`
          : a.status === 'approved'
            ? `Appointment approved with Dr. ${a.doctor?.user?.name || 'Unknown'}`
            : `Booked appointment with Dr. ${a.doctor?.user?.name || 'Unknown'}`,
    time: new Date(a.createdAt).toLocaleDateString(),
    status: a.status,
  }));

  const stats = [
    {
      title: 'Upcoming Appointments',
      value: upcomingCount,
      icon: Calendar,
      color: 'text-emerald-600',
      bg: 'bg-emerald-50 dark:bg-emerald-950/30',
    },
    {
      title: 'Total Visits',
      value: totalVisits,
      icon: Stethoscope,
      color: 'text-teal-600',
      bg: 'bg-teal-50 dark:bg-teal-950/30',
    },
    {
      title: 'Medical Reports',
      value: totalVisits,
      icon: FileText,
      color: 'text-cyan-600',
      bg: 'bg-cyan-50 dark:bg-cyan-950/30',
    },
    {
      title: 'Prescriptions',
      value: prescriptionCount,
      icon: Pill,
      color: 'text-green-600',
      bg: 'bg-green-50 dark:bg-green-950/30',
    },
  ];

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Sidebar overlay for mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r bg-card transition-transform duration-300 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Patient info */}
        <div className="flex items-center gap-3 border-b p-4">
          <Avatar className="h-10 w-10">
            <AvatarFallback className="bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300">
              {user?.name?.charAt(0)?.toUpperCase() || 'P'}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{user?.name}</p>
            <p className="truncate text-xs text-muted-foreground">{user?.patient?.bloodGroup || 'Patient'}</p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Navigation */}
        <ScrollArea className="flex-1 p-3">
          <nav className="flex flex-col gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentPage === item.key;
              return (
                <Button
                  key={item.key}
                  variant={isActive ? 'secondary' : 'ghost'}
                  className={`justify-start gap-3 ${
                    isActive
                      ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950/30 dark:text-emerald-400 dark:hover:bg-emerald-950/50'
                      : ''
                  }`}
                  onClick={() => navigateTo(item.key as Parameters<typeof navigateTo>[0])}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Button>
              );
            })}
          </nav>
        </ScrollArea>

        {/* Sidebar footer */}
        <div className="border-t p-3">
          <Button
            variant="ghost"
            className="w-full justify-start gap-3 text-muted-foreground"
            onClick={toggleDarkMode}
          >
            {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            {darkMode ? 'Light Mode' : 'Dark Mode'}
          </Button>
          <Button
            variant="ghost"
            className="w-full justify-start gap-3 text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
            onClick={() => {
              logout();
              navigateTo('landing');
            }}
          >
            <LogOut className="h-4 w-4" />
            Logout
          </Button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-auto">
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-lg font-semibold sm:text-xl">
                {getGreeting()}, {user?.name?.split(' ')[0]} 👋
              </h1>
              <p className="text-xs text-muted-foreground sm:text-sm">{formatDate(new Date())}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="h-5 w-5" />
            </Button>
          </div>
        </header>

        <div className="p-4 sm:p-6 space-y-6">
          {/* Stats cards */}
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {stats.map((stat) => {
              const Icon = stat.icon;
              return (
                <Card key={stat.title} className="relative overflow-hidden">
                  <CardContent className="p-4 sm:p-6">
                    {loading ? (
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-24" />
                        <Skeleton className="h-8 w-12" />
                      </div>
                    ) : (
                      <>
                        <div className="flex items-center justify-between">
                          <p className="text-xs text-muted-foreground sm:text-sm">{stat.title}</p>
                          <div className={`rounded-lg p-2 ${stat.bg}`}>
                            <Icon className={`h-4 w-4 ${stat.color}`} />
                          </div>
                        </div>
                        <p className="mt-2 text-2xl font-bold sm:text-3xl">{stat.value}</p>
                      </>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Health Summary + Quick Actions */}
          <div className="grid gap-4 lg:grid-cols-3">
            {/* Health Summary Chart */}
            <Card className="lg:col-span-2">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-base">
                  <TrendingUp className="h-4 w-4 text-emerald-600" />
                  Health Summary
                </CardTitle>
                <CardDescription>Appointment frequency over the year</CardDescription>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <Skeleton className="h-64 w-full" />
                ) : (
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={healthChartData}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                        <XAxis
                          dataKey="name"
                          tick={{ fontSize: 12 }}
                          className="text-muted-foreground"
                        />
                        <YAxis
                          allowDecimals={false}
                          tick={{ fontSize: 12 }}
                          className="text-muted-foreground"
                        />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: 'hsl(var(--card))',
                            border: '1px solid hsl(var(--border))',
                            borderRadius: '8px',
                            fontSize: '12px',
                          }}
                        />
                        <Line
                          type="monotone"
                          dataKey="visits"
                          stroke="#10b981"
                          strokeWidth={2}
                          dot={{ fill: '#10b981', r: 4 }}
                          activeDot={{ r: 6 }}
                          name="Visits"
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Activity className="h-4 w-4 text-emerald-600" />
                  Quick Actions
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button
                  className="w-full justify-start gap-3 bg-emerald-600 hover:bg-emerald-700"
                  onClick={() => navigateTo('patient-book')}
                >
                  <Plus className="h-4 w-4" />
                  Book Appointment
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-start gap-3 border-emerald-200 text-emerald-700 hover:bg-emerald-50 dark:border-emerald-800 dark:text-emerald-400 dark:hover:bg-emerald-950/30"
                  onClick={() => navigateTo('patient-prescriptions')}
                >
                  <Pill className="h-4 w-4" />
                  View Prescriptions
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-start gap-3"
                  onClick={() => navigateTo('patient-appointments')}
                >
                  <ClipboardList className="h-4 w-4" />
                  My Appointments
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-start gap-3"
                  onClick={() => navigateTo('patient-history')}
                >
                  <Heart className="h-4 w-4" />
                  Medical History
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Upcoming Appointments + Recent Activity */}
          <div className="grid gap-4 lg:grid-cols-2">
            {/* Upcoming Appointments */}
            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Calendar className="h-4 w-4 text-emerald-600" />
                    Upcoming Appointments
                  </CardTitle>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-emerald-600"
                    onClick={() => navigateTo('patient-appointments')}
                  >
                    View All
                    <ChevronRight className="ml-1 h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="space-y-3">
                    {[1, 2, 3].map((i) => (
                      <Skeleton key={i} className="h-20 w-full" />
                    ))}
                  </div>
                ) : upcomingAppointments.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-8 text-center">
                    <Calendar className="h-12 w-12 text-muted-foreground/30" />
                    <p className="mt-3 text-sm text-muted-foreground">No upcoming appointments</p>
                    <Button
                      variant="outline"
                      size="sm"
                      className="mt-3 border-emerald-200 text-emerald-700 dark:border-emerald-800 dark:text-emerald-400"
                      onClick={() => navigateTo('patient-book')}
                    >
                      Book Now
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {upcomingAppointments.map((apt) => (
                      <div
                        key={apt.id}
                        className="flex items-start gap-3 rounded-lg border p-3 transition-colors hover:bg-accent/50"
                      >
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-50 dark:bg-emerald-950/30">
                          <Stethoscope className="h-5 w-5 text-emerald-600" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium">
                            Dr. {apt.doctor?.user?.name || 'Unknown'}
                          </p>
                          <p className="text-xs text-muted-foreground">{apt.department}</p>
                          <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                            <Clock className="h-3 w-3" />
                            {apt.date} at {apt.time}
                          </div>
                        </div>
                        {getStatusBadge(apt.status)}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Recent Activity */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Activity className="h-4 w-4 text-emerald-600" />
                  Recent Activity
                </CardTitle>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="space-y-3">
                    {[1, 2, 3, 4].map((i) => (
                      <Skeleton key={i} className="h-12 w-full" />
                    ))}
                  </div>
                ) : recentActivity.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-8 text-center">
                    <FileText className="h-12 w-12 text-muted-foreground/30" />
                    <p className="mt-3 text-sm text-muted-foreground">No recent activity</p>
                  </div>
                ) : (
                  <div className="relative">
                    <div className="absolute left-4 top-0 bottom-0 w-px bg-border" />
                    <div className="space-y-4">
                      {recentActivity.map((activity, idx) => (
                        <div key={activity.id} className="relative flex gap-3 pl-8">
                          <div
                            className={`absolute left-2.5 top-1.5 h-3 w-3 rounded-full border-2 border-background ${
                              activity.status === 'completed'
                                ? 'bg-blue-500'
                                : activity.status === 'cancelled'
                                  ? 'bg-red-500'
                                  : activity.status === 'approved'
                                    ? 'bg-green-500'
                                    : 'bg-yellow-500'
                            }`}
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-sm">{activity.text}</p>
                            <p className="text-xs text-muted-foreground">{activity.time}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}

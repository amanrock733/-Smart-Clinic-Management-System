'use client';

import { useEffect, useState, useCallback } from 'react';
import { useAppStore } from '@/stores/app-store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useToast } from '@/hooks/use-toast';
import {
  Calendar,
  Clock,
  Users,
  FileText,
  Pill,
  Activity,
  Plus,
  Bell,
  Settings,
  LogOut,
  Moon,
  Sun,
  Stethoscope,
  CheckCircle,
  XCircle,
  UserCheck,
  ChevronRight,
  Menu,
  DollarSign,
} from 'lucide-react';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart';
import { Bar, BarChart, XAxis, YAxis, CartesianGrid } from 'recharts';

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
  patient: {
    id: string;
    name: string;
    email: string;
    phone: string;
    patient?: {
      id: string;
      gender: string;
      age: number;
      bloodGroup: string;
      allergies: string;
      pastDiseases: string;
    };
  };
  prescription?: {
    id: string;
    medicines: string;
    notes: string;
  } | null;
}

const chartConfig = {
  appointments: {
    label: 'Appointments',
    color: 'var(--color-medical-500)',
  },
} satisfies ChartConfig;

export function DoctorDashboard() {
  const { user, navigateTo, logout, darkMode, toggleDarkMode, sidebarOpen, setSidebarOpen } = useAppStore();
  const { toast } = useToast();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [completingId, setCompletingId] = useState<string | null>(null);

  const doctorId = user?.doctor?.id;
  const today = new Date().toISOString().split('T')[0];

  const fetchAppointments = useCallback(async () => {
    if (!doctorId) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/appointments?doctorId=${doctorId}`);
      const data = await res.json();
      if (data.appointments) {
        setAppointments(data.appointments);
      }
    } catch {
      toast({ title: 'Error', description: 'Failed to fetch appointments', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  }, [doctorId, toast]);

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  const todayAppointments = appointments.filter((a) => a.date === today);
  const pendingCount = todayAppointments.filter((a) => a.status === 'pending' || a.status === 'approved').length;
  const completedCount = todayAppointments.filter((a) => a.status === 'completed').length;
  const totalEarnings = appointments
    .filter((a) => a.status === 'completed')
    .reduce((sum) => sum + (user?.doctor?.fees || 0), 0);

  // Weekly chart data
  const getWeekData = () => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const now = new Date();
    const weekData = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const dayAppointments = appointments.filter((a) => a.date === dateStr);
      weekData.push({
        day: days[d.getDay()],
        appointments: dayAppointments.length,
      });
    }
    return weekData;
  };

  const handleComplete = async (id: string) => {
    setCompletingId(id);
    try {
      const res = await fetch('/api/appointments', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status: 'completed' }),
      });
      const data = await res.json();
      if (res.ok) {
        toast({ title: 'Success', description: 'Appointment marked as completed' });
        fetchAppointments();
      } else {
        toast({ title: 'Error', description: data.error || 'Failed to complete appointment', variant: 'destructive' });
      }
    } catch {
      toast({ title: 'Error', description: 'Network error', variant: 'destructive' });
    } finally {
      setCompletingId(null);
    }
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr + 'T00:00:00');
    return d.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-medical-500/10 text-medical-700 dark:text-medical-400 border-medical-500/20';
      case 'approved': return 'bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20';
      case 'pending': return 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20';
      case 'cancelled': return 'bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/20';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const navItems = [
    { icon: Stethoscope, label: 'Dashboard', page: 'doctor-dashboard' as const },
    { icon: Calendar, label: "Today's Schedule", page: 'doctor-schedule' as const },
    { icon: Pill, label: 'Write Prescription', page: 'doctor-prescription' as const },
    { icon: Users, label: 'Patient Records', page: 'doctor-patients' as const },
    { icon: Settings, label: 'Settings', page: 'settings' as const },
  ];

  return (
    <div className="min-h-screen flex bg-background">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-72 bg-card border-r border-border flex flex-col transform transition-transform duration-300 lg:transform-none ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Doctor Profile */}
        <div className="p-6 border-b border-border">
          <div className="flex items-center gap-3">
            <Avatar className="h-12 w-12 border-2 border-medical-500">
              <AvatarFallback className="bg-medical-500/10 text-medical-700 dark:text-medical-400 font-semibold">
                {user?.name?.split(' ').map(n => n[0]).join('').slice(0, 2) || 'DR'}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-sm truncate">{user?.name}</h3>
              <p className="text-xs text-muted-foreground truncate">{user?.doctor?.department}</p>
              <p className="text-xs text-muted-foreground truncate">{user?.doctor?.qualification}</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <ScrollArea className="flex-1 px-3 py-4">
          <nav className="space-y-1">
            {navItems.map((item) => {
              const isActive = item.page === 'doctor-dashboard';
              return (
                <button
                  key={item.page}
                  onClick={() => navigateTo(item.page)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-medical-500/10 text-medical-700 dark:text-medical-400'
                      : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                  }`}
                >
                  <item.icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                  {isActive && <ChevronRight className="h-4 w-4 ml-auto shrink-0" />}
                </button>
              );
            })}
          </nav>
        </ScrollArea>

        {/* Bottom actions */}
        <div className="p-3 border-t border-border space-y-1">
          <button
            onClick={toggleDarkMode}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
          >
            {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            <span>{darkMode ? 'Light Mode' : 'Dark Mode'}</span>
          </button>
          <button
            onClick={logout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-red-600 hover:bg-red-500/10 transition-colors"
          >
            <LogOut className="h-4 w-4" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 min-w-0">
        {/* Top bar */}
        <header className="sticky top-0 z-30 bg-background/80 backdrop-blur-sm border-b border-border px-4 sm:px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden"
                onClick={() => setSidebarOpen(!sidebarOpen)}
              >
                <Menu className="h-5 w-5" />
              </Button>
              <div>
                <h1 className="text-lg sm:text-xl font-bold">
                  {getGreeting()}, {user?.name}!
                </h1>
                <p className="text-sm text-muted-foreground">{formatDate(today)}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                className="relative"
                onClick={() => navigateTo('doctor-patients')}
              >
                <Bell className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </header>

        <div className="p-4 sm:p-6 space-y-6">
          {/* Stats Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <Card className="border-medical-500/20">
              <CardContent className="p-4 sm:p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs sm:text-sm text-muted-foreground font-medium">Today&apos;s Patients</p>
                    <p className="text-2xl sm:text-3xl font-bold mt-1">{todayAppointments.length}</p>
                  </div>
                  <div className="h-10 w-10 sm:h-12 sm:w-12 rounded-lg bg-medical-500/10 flex items-center justify-center">
                    <Users className="h-5 w-5 sm:h-6 sm:w-6 text-medical-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-amber-500/20">
              <CardContent className="p-4 sm:p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs sm:text-sm text-muted-foreground font-medium">Pending</p>
                    <p className="text-2xl sm:text-3xl font-bold mt-1">{pendingCount}</p>
                  </div>
                  <div className="h-10 w-10 sm:h-12 sm:w-12 rounded-lg bg-amber-500/10 flex items-center justify-center">
                    <Clock className="h-5 w-5 sm:h-6 sm:w-6 text-amber-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-medical-500/20">
              <CardContent className="p-4 sm:p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs sm:text-sm text-muted-foreground font-medium">Completed</p>
                    <p className="text-2xl sm:text-3xl font-bold mt-1">{completedCount}</p>
                  </div>
                  <div className="h-10 w-10 sm:h-12 sm:w-12 rounded-lg bg-medical-500/10 flex items-center justify-center">
                    <CheckCircle className="h-5 w-5 sm:h-6 sm:w-6 text-medical-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-medical-500/20">
              <CardContent className="p-4 sm:p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs sm:text-sm text-muted-foreground font-medium">Total Earnings</p>
                    <p className="text-2xl sm:text-3xl font-bold mt-1">
                      <span className="text-base">&#8377;</span>{totalEarnings.toLocaleString()}
                    </p>
                  </div>
                  <div className="h-10 w-10 sm:h-12 sm:w-12 rounded-lg bg-medical-500/10 flex items-center justify-center">
                    <DollarSign className="h-5 w-5 sm:h-6 sm:w-6 text-medical-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
            {/* Today's Schedule */}
            <Card className="lg:col-span-2">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                    <Calendar className="h-5 w-5 text-medical-600" />
                    Today&apos;s Schedule
                  </CardTitle>
                  <Badge variant="outline" className="text-xs">
                    {todayAppointments.length} appointments
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="animate-pulse flex items-center gap-4 p-3 rounded-lg">
                        <div className="h-12 w-12 bg-muted rounded-lg" />
                        <div className="flex-1 space-y-2">
                          <div className="h-4 bg-muted rounded w-1/3" />
                          <div className="h-3 bg-muted rounded w-2/3" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : todayAppointments.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    <Calendar className="h-12 w-12 mx-auto mb-3 opacity-30" />
                    <p className="font-medium">No appointments today</p>
                    <p className="text-sm mt-1">Your schedule is clear</p>
                  </div>
                ) : (
                  <ScrollArea className="max-h-96">
                    <div className="space-y-3">
                      {todayAppointments
                        .sort((a, b) => a.time.localeCompare(b.time))
                        .map((apt) => (
                        <div
                          key={apt.id}
                          className="flex items-start gap-3 sm:gap-4 p-3 sm:p-4 rounded-lg border border-border hover:border-medical-500/30 transition-colors"
                        >
                          {/* Time */}
                          <div className="flex flex-col items-center min-w-[3.5rem] shrink-0">
                            <Clock className="h-4 w-4 text-medical-600 mb-1" />
                            <span className="text-sm font-semibold">{apt.time}</span>
                          </div>

                          {/* Timeline dot */}
                          <div className="flex flex-col items-center pt-1 shrink-0">
                            <div className={`w-3 h-3 rounded-full ${
                              apt.status === 'completed' ? 'bg-medical-500' :
                              apt.status === 'approved' ? 'bg-blue-500' :
                              apt.status === 'cancelled' ? 'bg-red-500' :
                              'bg-amber-500'
                            }`} />
                          </div>

                          {/* Info */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <p className="font-semibold text-sm">{apt.patient?.name || 'Patient'}</p>
                              <Badge variant="outline" className={`text-xs ${getStatusColor(apt.status)}`}>
                                {apt.status}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground mt-0.5">{apt.problem}</p>
                            {apt.patient?.patient && (
                              <p className="text-xs text-muted-foreground mt-0.5">
                                {apt.patient.patient.age} yrs, {apt.patient.patient.gender} &middot; {apt.patient.patient.bloodGroup || 'N/A'}
                              </p>
                            )}
                          </div>

                          {/* Actions */}
                          <div className="flex items-center gap-1.5 shrink-0">
                            {apt.status !== 'completed' && apt.status !== 'cancelled' && (
                              <>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="h-8 px-2 text-xs text-muted-foreground hover:text-foreground"
                                  onClick={() => navigateTo('doctor-patients')}
                                >
                                  <UserCheck className="h-3.5 w-3.5" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="h-8 px-2 text-xs text-medical-600 hover:text-medical-700"
                                  onClick={() => navigateTo('doctor-prescription')}
                                >
                                  <Pill className="h-3.5 w-3.5" />
                                </Button>
                                <Button
                                  size="sm"
                                  className="h-8 px-2 text-xs bg-medical-600 hover:bg-medical-700"
                                  disabled={completingId === apt.id}
                                  onClick={() => handleComplete(apt.id)}
                                >
                                  {completingId === apt.id ? (
                                    <span className="animate-spin h-3.5 w-3.5 border-2 border-white border-t-transparent rounded-full" />
                                  ) : (
                                    <CheckCircle className="h-3.5 w-3.5" />
                                  )}
                                </Button>
                              </>
                            )}
                            {apt.status === 'completed' && (
                              <Badge variant="outline" className="text-xs bg-medical-500/10 text-medical-600 border-medical-500/20">
                                <CheckCircle className="h-3 w-3 mr-1" />
                                Done
                              </Badge>
                            )}
                            {apt.status === 'cancelled' && (
                              <Badge variant="outline" className="text-xs bg-red-500/10 text-red-600 border-red-500/20">
                                <XCircle className="h-3 w-3 mr-1" />
                                Cancelled
                              </Badge>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                )}
              </CardContent>
            </Card>

            {/* Weekly Chart */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                  <Activity className="h-5 w-5 text-medical-600" />
                  Weekly Overview
                </CardTitle>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="animate-pulse h-48 bg-muted rounded-lg" />
                ) : (
                  <ChartContainer config={chartConfig} className="h-48 w-full">
                    <BarChart data={getWeekData()} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" />
                      <XAxis
                        dataKey="day"
                        tickLine={false}
                        axisLine={false}
                        tick={{ fontSize: 12, fill: 'var(--color-muted-foreground)' }}
                      />
                      <YAxis
                        tickLine={false}
                        axisLine={false}
                        tick={{ fontSize: 12, fill: 'var(--color-muted-foreground)' }}
                        allowDecimals={false}
                      />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Bar
                        dataKey="appointments"
                        fill="var(--color-medical-500)"
                        radius={[4, 4, 0, 0]}
                        maxBarSize={32}
                      />
                    </BarChart>
                  </ChartContainer>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base sm:text-lg">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <Button
                  variant="outline"
                  className="h-auto py-4 flex flex-col items-center gap-2 border-medical-500/20 hover:bg-medical-500/5 hover:border-medical-500/40"
                  onClick={() => navigateTo('doctor-prescription')}
                >
                  <Pill className="h-5 w-5 text-medical-600" />
                  <span className="text-xs font-medium">Write Prescription</span>
                </Button>
                <Button
                  variant="outline"
                  className="h-auto py-4 flex flex-col items-center gap-2 border-medical-500/20 hover:bg-medical-500/5 hover:border-medical-500/40"
                  onClick={() => navigateTo('doctor-patients')}
                >
                  <Users className="h-5 w-5 text-medical-600" />
                  <span className="text-xs font-medium">Patient Records</span>
                </Button>
                <Button
                  variant="outline"
                  className="h-auto py-4 flex flex-col items-center gap-2 border-medical-500/20 hover:bg-medical-500/5 hover:border-medical-500/40"
                  onClick={() => navigateTo('doctor-schedule')}
                >
                  <Calendar className="h-5 w-5 text-medical-600" />
                  <span className="text-xs font-medium">Full Schedule</span>
                </Button>
                <Button
                  variant="outline"
                  className="h-auto py-4 flex flex-col items-center gap-2 border-medical-500/20 hover:bg-medical-500/5 hover:border-medical-500/40"
                  onClick={() => navigateTo('settings')}
                >
                  <Settings className="h-5 w-5 text-medical-600" />
                  <span className="text-xs font-medium">Settings</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}

'use client';

import { useEffect, useState } from 'react';
import { useAppStore } from '@/stores/app-store';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
  type ChartConfig,
} from '@/components/ui/chart';
import {
  Users,
  Calendar,
  DollarSign,
  Activity,
  Plus,
  FileText,
  Settings,
  LogOut,
  Moon,
  Sun,
  Bell,
  TrendingUp,
  Menu,
  X,
  Stethoscope,
  ClipboardList,
  BarChart3,
} from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import { toast } from '@/hooks/use-toast';

interface Stats {
  totalDoctors: number;
  totalPatients: number;
  totalAppointments: number;
  completedAppointments: number;
  pendingAppointments: number;
  cancelledAppointments: number;
  approvedAppointments: number;
  revenue: number;
  monthlyData: { month: string; appointments: number; revenue: number; newPatients: number }[];
  doctorPerformance: { id: string; name: string; department: string; totalAppointments: number; completed: number; rating: number }[];
}

interface RecentAppointment {
  id: string;
  patientId: string;
  patient: { name: string; email: string };
  doctor: { user: { name: string }; department: string };
  date: string;
  time: string;
  status: string;
  department: string;
}

const pieChartConfig: ChartConfig = {
  pending: { label: 'Pending', color: '#f59e0b' },
  approved: { label: 'Approved', color: '#10b981' },
  completed: { label: 'Completed', color: '#6366f1' },
  cancelled: { label: 'Cancelled', color: '#ef4444' },
};

const barChartConfig: ChartConfig = {
  revenue: { label: 'Revenue', color: '#10b981' },
};

const statusColors: Record<string, string> = {
  pending: '#f59e0b',
  approved: '#10b981',
  completed: '#6366f1',
  cancelled: '#ef4444',
};

const statusBadgeVariant: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
  pending: 'outline',
  approved: 'default',
  completed: 'secondary',
  cancelled: 'destructive',
};

export function AdminDashboard() {
  const { user, navigateTo, logout, darkMode, toggleDarkMode, unreadCount, sidebarOpen, setSidebarOpen } = useAppStore();
  const [stats, setStats] = useState<Stats | null>(null);
  const [recentAppointments, setRecentAppointments] = useState<RecentAppointment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    setLoading(true);
    try {
      const [statsRes, aptRes] = await Promise.all([
        fetch('/api/admin/stats'),
        fetch('/api/appointments?limit=5'),
      ]);

      if (statsRes.ok) {
        const statsData = await statsRes.json();
        setStats(statsData);
      }
      if (aptRes.ok) {
        const aptData = await aptRes.json();
        setRecentAppointments(aptData.appointments || []);
      }
    } catch {
      toast({ title: 'Error', description: 'Failed to load dashboard data', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  }

  const navItems = [
    { icon: Activity, label: 'Dashboard', page: 'admin-dashboard' as const },
    { icon: Stethoscope, label: 'Manage Doctors', page: 'admin-doctors' as const },
    { icon: ClipboardList, label: 'Appointments', page: 'admin-appointments' as const },
    { icon: BarChart3, label: 'Reports', page: 'admin-reports' as const },
    { icon: Settings, label: 'Settings', page: 'settings' as const },
  ];

  const statusDistribution = stats
    ? [
        { name: 'Pending', value: stats.pendingAppointments, fill: '#f59e0b' },
        { name: 'Approved', value: stats.approvedAppointments, fill: '#10b981' },
        { name: 'Completed', value: stats.completedAppointments, fill: '#6366f1' },
        { name: 'Cancelled', value: stats.cancelledAppointments, fill: '#ef4444' },
      ]
    : [];

  const statCards = [
    { title: 'Total Doctors', value: stats?.totalDoctors ?? 0, icon: Users, color: 'text-emerald-600', bg: 'bg-emerald-50 dark:bg-emerald-950/30' },
    { title: 'Total Patients', value: stats?.totalPatients ?? 0, icon: Activity, color: 'text-teal-600', bg: 'bg-teal-50 dark:bg-teal-950/30' },
    { title: 'Total Appointments', value: stats?.totalAppointments ?? 0, icon: Calendar, color: 'text-cyan-600', bg: 'bg-cyan-50 dark:bg-cyan-950/30' },
    { title: 'Revenue', value: `₹${(stats?.revenue ?? 0).toLocaleString()}`, icon: DollarSign, color: 'text-green-600', bg: 'bg-green-50 dark:bg-green-950/30' },
  ];

  function getInitials(name: string) {
    return name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'AD';
  }

  return (
    <div className="min-h-screen flex bg-background">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 border-r border-border bg-card flex flex-col transition-transform duration-300 lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Admin Profile */}
        <div className="p-4 border-b border-border">
          <div className="flex items-center gap-3">
            <Avatar className="h-10 w-10 bg-primary">
              <AvatarFallback className="bg-primary text-primary-foreground">
                {getInitials(user?.name || 'Admin')}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold truncate">{user?.name || 'Admin'}</p>
              <p className="text-xs text-muted-foreground truncate">{user?.email || 'admin@medicare.com'}</p>
            </div>
            <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setSidebarOpen(false)}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Navigation */}
        <ScrollArea className="flex-1 py-2">
          <nav className="space-y-1 px-2">
            {navItems.map((item) => (
              <Button
                key={item.page}
                variant="ghost"
                className="w-full justify-start gap-3 text-muted-foreground hover:text-foreground hover:bg-accent"
                onClick={() => {
                  navigateTo(item.page);
                  setSidebarOpen(false);
                }}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Button>
            ))}
          </nav>
        </ScrollArea>

        {/* Bottom Actions */}
        <div className="p-4 border-t border-border space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Dark Mode</span>
            <Button variant="ghost" size="icon" onClick={toggleDarkMode} className="h-8 w-8">
              {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>
          </div>
          <Button
            variant="ghost"
            className="w-full justify-start gap-3 text-muted-foreground hover:text-destructive"
            onClick={logout}
          >
            <LogOut className="h-4 w-4" />
            Logout
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 border-b border-border bg-card/80 backdrop-blur-sm px-4 lg:px-6 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setSidebarOpen(true)}>
                <Menu className="h-5 w-5" />
              </Button>
              <div>
                <h1 className="text-lg font-bold">Admin Dashboard</h1>
                <p className="text-xs text-muted-foreground">Welcome back, {user?.name || 'Admin'}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon" className="relative">
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-destructive text-[10px] text-destructive-foreground flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </Button>
              <Avatar className="h-8 w-8">
                <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                  {getInitials(user?.name || 'Admin')}
                </AvatarFallback>
              </Avatar>
            </div>
          </div>
        </header>

        {/* Content */}
        <div className="p-4 lg:p-6 space-y-6">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((i) => (
                <Card key={i} className="animate-pulse">
                  <CardContent className="p-6">
                    <div className="h-16 bg-muted rounded" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <>
              {/* Stats Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {statCards.map((stat) => (
                  <Card key={stat.title} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-4 lg:p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-muted-foreground">{stat.title}</p>
                          <p className="text-2xl font-bold mt-1">{stat.value}</p>
                        </div>
                        <div className={`p-3 rounded-xl ${stat.bg}`}>
                          <stat.icon className={`h-5 w-5 ${stat.color}`} />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Quick Actions */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Quick Actions</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-3">
                    <Button onClick={() => navigateTo('admin-doctors')} className="gap-2 bg-primary hover:bg-primary/90">
                      <Plus className="h-4 w-4" /> Add Doctor
                    </Button>
                    <Button onClick={() => navigateTo('admin-reports')} variant="outline" className="gap-2">
                      <FileText className="h-4 w-4" /> View Reports
                    </Button>
                    <Button onClick={() => navigateTo('admin-appointments')} variant="outline" className="gap-2">
                      <Calendar className="h-4 w-4" /> Manage Appointments
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Charts & Recent Appointments */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Recent Appointments */}
                <Card className="lg:col-span-2">
                  <CardHeader>
                    <CardTitle className="text-base">Recent Appointments</CardTitle>
                    <CardDescription>Last 5 appointments</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {recentAppointments.length === 0 ? (
                      <p className="text-sm text-muted-foreground text-center py-8">No appointments yet</p>
                    ) : (
                      <>
                        {/* Desktop Table */}
                        <div className="hidden md:block">
                          <Table>
                            <TableHeader>
                              <TableRow>
                                <TableHead>Patient</TableHead>
                                <TableHead>Doctor</TableHead>
                                <TableHead>Date</TableHead>
                                <TableHead>Status</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {recentAppointments.map((apt) => (
                                <TableRow key={apt.id}>
                                  <TableCell className="font-medium">{apt.patient?.name || 'N/A'}</TableCell>
                                  <TableCell>{apt.doctor?.user?.name || 'N/A'}</TableCell>
                                  <TableCell>{apt.date}</TableCell>
                                  <TableCell>
                                    <Badge variant={statusBadgeVariant[apt.status] || 'outline'} className="capitalize">
                                      {apt.status}
                                    </Badge>
                                  </TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </div>
                        {/* Mobile Cards */}
                        <div className="md:hidden space-y-3">
                          {recentAppointments.map((apt) => (
                            <div key={apt.id} className="border border-border rounded-lg p-3 space-y-1">
                              <div className="flex items-center justify-between">
                                <span className="font-medium text-sm">{apt.patient?.name || 'N/A'}</span>
                                <Badge variant={statusBadgeVariant[apt.status] || 'outline'} className="capitalize text-xs">
                                  {apt.status}
                                </Badge>
                              </div>
                              <p className="text-xs text-muted-foreground">Dr. {apt.doctor?.user?.name || 'N/A'}</p>
                              <p className="text-xs text-muted-foreground">{apt.date} at {apt.time}</p>
                            </div>
                          ))}
                        </div>
                      </>
                    )}
                  </CardContent>
                </Card>

                {/* Status Distribution Pie Chart */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Appointment Status</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {statusDistribution.every(d => d.value === 0) ? (
                      <p className="text-sm text-muted-foreground text-center py-8">No data available</p>
                    ) : (
                      <ChartContainer config={pieChartConfig} className="mx-auto aspect-square max-h-[250px]">
                        <PieChart>
                          <ChartTooltip content={<ChartTooltipContent />} />
                          <Pie
                            data={statusDistribution}
                            dataKey="value"
                            nameKey="name"
                            cx="50%"
                            cy="50%"
                            innerRadius={50}
                            outerRadius={90}
                            paddingAngle={2}
                          >
                            {statusDistribution.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.fill} />
                            ))}
                          </Pie>
                          <ChartLegend content={<ChartLegendContent nameKey="name" />} />
                        </PieChart>
                      </ChartContainer>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* Monthly Revenue Chart */}
              {stats?.monthlyData && stats.monthlyData.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Monthly Revenue</CardTitle>
                    <CardDescription>Revenue trend over the last 6 months</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ChartContainer config={barChartConfig} className="h-[300px] w-full">
                      <BarChart data={stats.monthlyData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                        <XAxis dataKey="month" className="text-xs" />
                        <YAxis className="text-xs" />
                        <ChartTooltip content={<ChartTooltipContent />} />
                        <Bar dataKey="revenue" fill="var(--color-revenue)" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ChartContainer>
                  </CardContent>
                </Card>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}

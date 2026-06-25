'use client';

import { useEffect, useState } from 'react';
import { useAppStore } from '@/stores/app-store';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
  type ChartConfig,
} from '@/components/ui/chart';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import {
  DollarSign,
  TrendingUp,
  Star,
  XCircle,
  Download,
  Menu,
  X,
  Activity,
  Settings,
  BarChart3,
  ClipboardList,
  LogOut,
  Moon,
  Sun,
  Bell,
  Stethoscope,
  Calendar,
  CheckCircle,
} from 'lucide-react';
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
  doctorPerformance: {
    id: string;
    name: string;
    department: string;
    totalAppointments: number;
    completed: number;
    rating: number;
  }[];
}

const lineChartConfig: ChartConfig = {
  appointments: { label: 'Appointments', color: '#10b981' },
};

const barChartConfig: ChartConfig = {
  revenue: { label: 'Revenue', color: '#10b981' },
};

const areaChartConfig: ChartConfig = {
  newPatients: { label: 'New Patients', color: '#06b6d4' },
};

export function Reports() {
  const { user, navigateTo, logout, darkMode, toggleDarkMode, unreadCount, sidebarOpen, setSidebarOpen } = useAppStore();
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  async function fetchStats() {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/stats');
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch {
      toast({ title: 'Error', description: 'Failed to load reports', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  }

  function getInitials(name: string) {
    return name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'AD';
  }

  const completionRate = stats?.totalAppointments
    ? ((stats.completedAppointments / stats.totalAppointments) * 100).toFixed(1)
    : '0.0';

  const cancellationRate = stats?.totalAppointments
    ? ((stats.cancelledAppointments / stats.totalAppointments) * 100).toFixed(1)
    : '0.0';

  const avgRating = stats?.doctorPerformance?.length
    ? (stats.doctorPerformance.reduce((sum, d) => sum + d.rating, 0) / stats.doctorPerformance.length).toFixed(1)
    : '0.0';

  const summaryCards = [
    {
      title: 'Total Revenue',
      value: `₹${(stats?.revenue ?? 0).toLocaleString()}`,
      icon: DollarSign,
      color: 'text-emerald-600',
      bg: 'bg-emerald-50 dark:bg-emerald-950/30',
    },
    {
      title: 'Average Rating',
      value: avgRating,
      icon: Star,
      color: 'text-amber-500',
      bg: 'bg-amber-50 dark:bg-amber-950/30',
    },
    {
      title: 'Completion Rate',
      value: `${completionRate}%`,
      icon: CheckCircle,
      color: 'text-blue-600',
      bg: 'bg-blue-50 dark:bg-blue-950/30',
    },
    {
      title: 'Cancellation Rate',
      value: `${cancellationRate}%`,
      icon: XCircle,
      color: 'text-red-500',
      bg: 'bg-red-50 dark:bg-red-950/30',
    },
  ];

  const navItems = [
    { icon: Activity, label: 'Dashboard', page: 'admin-dashboard' as const },
    { icon: Stethoscope, label: 'Manage Doctors', page: 'admin-doctors' as const },
    { icon: ClipboardList, label: 'Appointments', page: 'admin-appointments' as const },
    { icon: BarChart3, label: 'Reports', page: 'admin-reports' as const },
    { icon: Settings, label: 'Settings', page: 'settings' as const },
  ];

  return (
    <div className="min-h-screen flex bg-background">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`fixed lg:static inset-y-0 left-0 z-50 w-64 border-r border-border bg-card flex flex-col transition-transform duration-300 lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-4 border-b border-border">
          <div className="flex items-center gap-3">
            <Avatar className="h-10 w-10">
              <AvatarFallback className="bg-primary text-primary-foreground">{getInitials(user?.name || 'Admin')}</AvatarFallback>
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
        <ScrollArea className="flex-1 py-2">
          <nav className="space-y-1 px-2">
            {navItems.map((item) => (
              <Button key={item.page} variant="ghost" className="w-full justify-start gap-3 text-muted-foreground hover:text-foreground hover:bg-accent" onClick={() => { navigateTo(item.page); setSidebarOpen(false); }}>
                <item.icon className="h-4 w-4" />
                {item.label}
              </Button>
            ))}
          </nav>
        </ScrollArea>
        <div className="p-4 border-t border-border space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Dark Mode</span>
            <Button variant="ghost" size="icon" onClick={toggleDarkMode} className="h-8 w-8">
              {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>
          </div>
          <Button variant="ghost" className="w-full justify-start gap-3 text-muted-foreground hover:text-destructive" onClick={logout}>
            <LogOut className="h-4 w-4" />
            Logout
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0">
        <header className="sticky top-0 z-30 border-b border-border bg-card/80 backdrop-blur-sm px-4 lg:px-6 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setSidebarOpen(true)}>
                <Menu className="h-5 w-5" />
              </Button>
              <div>
                <h1 className="text-lg font-bold">Reports & Analytics</h1>
                <p className="text-xs text-muted-foreground">Hospital performance insights</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon" className="relative">
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-destructive text-[10px] text-destructive-foreground flex items-center justify-center">{unreadCount}</span>}
              </Button>
              <Button variant="outline" className="gap-2" onClick={() => toast({ title: 'Coming Soon', description: 'Report export coming soon' })}>
                <Download className="h-4 w-4" /> Export Report
              </Button>
            </div>
          </div>
        </header>

        <div className="p-4 lg:p-6 space-y-6">
          {loading ? (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[1, 2, 3, 4].map((i) => (
                  <Card key={i} className="animate-pulse">
                    <CardContent className="p-6"><div className="h-16 bg-muted rounded" /></CardContent>
                  </Card>
                ))}
              </div>
              {[1, 2, 3].map((i) => (
                <Card key={i} className="animate-pulse">
                  <CardContent className="p-6"><div className="h-64 bg-muted rounded" /></CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <>
              {/* Summary Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {summaryCards.map((card) => (
                  <Card key={card.title} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-4 lg:p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-muted-foreground">{card.title}</p>
                          <p className="text-2xl font-bold mt-1">{card.value}</p>
                        </div>
                        <div className={`p-3 rounded-xl ${card.bg}`}>
                          <card.icon className={`h-5 w-5 ${card.color}`} />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Date Range Filter Placeholder */}
              <Card>
                <CardContent className="p-4">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">Date Range: Last 6 months</span>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" className="text-xs">This Week</Button>
                      <Button variant="outline" size="sm" className="text-xs">This Month</Button>
                      <Button variant="default" size="sm" className="text-xs bg-primary">6 Months</Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Charts */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Appointments Over Time - Line Chart */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Appointments Over Time</CardTitle>
                    <CardDescription>Monthly appointment trends</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {stats?.monthlyData && stats.monthlyData.length > 0 ? (
                      <ChartContainer config={lineChartConfig} className="h-[280px] w-full">
                        <LineChart data={stats.monthlyData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                          <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                          <XAxis dataKey="month" className="text-xs" />
                          <YAxis className="text-xs" />
                          <ChartTooltip content={<ChartTooltipContent />} />
                          <Line
                            type="monotone"
                            dataKey="appointments"
                            stroke="var(--color-appointments)"
                            strokeWidth={2}
                            dot={{ r: 4, fill: 'var(--color-appointments)' }}
                            activeDot={{ r: 6 }}
                          />
                        </LineChart>
                      </ChartContainer>
                    ) : (
                      <div className="h-[280px] flex items-center justify-center text-muted-foreground text-sm">
                        No data available
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Revenue Over Time - Bar Chart */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Revenue Over Time</CardTitle>
                    <CardDescription>Monthly revenue trends</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {stats?.monthlyData && stats.monthlyData.length > 0 ? (
                      <ChartContainer config={barChartConfig} className="h-[280px] w-full">
                        <BarChart data={stats.monthlyData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                          <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                          <XAxis dataKey="month" className="text-xs" />
                          <YAxis className="text-xs" />
                          <ChartTooltip content={<ChartTooltipContent />} />
                          <Bar dataKey="revenue" fill="var(--color-revenue)" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ChartContainer>
                    ) : (
                      <div className="h-[280px] flex items-center justify-center text-muted-foreground text-sm">
                        No data available
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* New Patients Trend - Area Chart */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">New Patients Trend</CardTitle>
                  <CardDescription>Patient registration over the last 6 months</CardDescription>
                </CardHeader>
                <CardContent>
                  {stats?.monthlyData && stats.monthlyData.length > 0 ? (
                    <ChartContainer config={areaChartConfig} className="h-[280px] w-full">
                      <AreaChart data={stats.monthlyData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                        <XAxis dataKey="month" className="text-xs" />
                        <YAxis className="text-xs" />
                        <ChartTooltip content={<ChartTooltipContent />} />
                        <Area
                          type="monotone"
                          dataKey="newPatients"
                          stroke="var(--color-newPatients)"
                          fill="var(--color-newPatients)"
                          fillOpacity={0.2}
                          strokeWidth={2}
                        />
                      </AreaChart>
                    </ChartContainer>
                  ) : (
                    <div className="h-[280px] flex items-center justify-center text-muted-foreground text-sm">
                      No data available
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Doctor Performance Table */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Doctor Performance</CardTitle>
                  <CardDescription>Individual doctor appointment metrics</CardDescription>
                </CardHeader>
                <CardContent>
                  {stats?.doctorPerformance && stats.doctorPerformance.length > 0 ? (
                    <>
                      {/* Desktop Table */}
                      <div className="hidden md:block">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Doctor Name</TableHead>
                              <TableHead>Department</TableHead>
                              <TableHead>Total Appointments</TableHead>
                              <TableHead>Completed</TableHead>
                              <TableHead>Rating</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {stats.doctorPerformance.map((doc) => (
                              <TableRow key={doc.id}>
                                <TableCell className="font-medium">Dr. {doc.name}</TableCell>
                                <TableCell>
                                  <Badge variant="outline" className="text-xs">{doc.department}</Badge>
                                </TableCell>
                                <TableCell>{doc.totalAppointments}</TableCell>
                                <TableCell>
                                  <div className="flex items-center gap-2">
                                    <span>{doc.completed}</span>
                                    <div className="w-16 h-1.5 bg-muted rounded-full overflow-hidden">
                                      <div
                                        className="h-full bg-primary rounded-full"
                                        style={{ width: `${doc.totalAppointments > 0 ? (doc.completed / doc.totalAppointments) * 100 : 0}%` }}
                                      />
                                    </div>
                                  </div>
                                </TableCell>
                                <TableCell>
                                  <div className="flex items-center gap-1">
                                    <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                                    <span>{doc.rating.toFixed(1)}</span>
                                  </div>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                      {/* Mobile Cards */}
                      <div className="md:hidden space-y-3">
                        {stats.doctorPerformance.map((doc) => (
                          <div key={doc.id} className="border border-border rounded-lg p-3 space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="font-medium text-sm">Dr. {doc.name}</span>
                              <Badge variant="outline" className="text-xs">{doc.department}</Badge>
                            </div>
                            <div className="grid grid-cols-3 gap-2 text-center">
                              <div className="bg-muted/50 rounded-lg p-2">
                                <p className="text-xs text-muted-foreground">Total</p>
                                <p className="text-sm font-medium">{doc.totalAppointments}</p>
                              </div>
                              <div className="bg-muted/50 rounded-lg p-2">
                                <p className="text-xs text-muted-foreground">Completed</p>
                                <p className="text-sm font-medium">{doc.completed}</p>
                              </div>
                              <div className="bg-muted/50 rounded-lg p-2">
                                <p className="text-xs text-muted-foreground">Rating</p>
                                <p className="text-sm font-medium flex items-center justify-center gap-1">
                                  <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                                  {doc.rating.toFixed(1)}
                                </p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </>
                  ) : (
                    <div className="text-center py-8 text-muted-foreground text-sm">
                      No doctor performance data available
                    </div>
                  )}
                </CardContent>
              </Card>
            </>
          )}
        </div>
      </main>
    </div>
  );
}

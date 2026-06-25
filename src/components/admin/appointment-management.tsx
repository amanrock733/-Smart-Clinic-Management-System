'use client';

import { useEffect, useState, useCallback } from 'react';
import { useAppStore } from '@/stores/app-store';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Search,
  CheckCircle,
  XCircle,
  Clock,
  Calendar,
  Eye,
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
} from 'lucide-react';
import { toast } from '@/hooks/use-toast';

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
    patient?: { gender: string; age: number; bloodGroup: string };
  };
  doctor: {
    id: string;
    department: string;
    user: { name: string };
  };
  prescription?: { id: string; notes: string } | null;
}

const statusConfig: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline'; icon: typeof Clock; color: string }> = {
  pending: { label: 'Pending', variant: 'outline', icon: Clock, color: 'text-amber-500' },
  approved: { label: 'Approved', variant: 'default', icon: CheckCircle, color: 'text-emerald-500' },
  completed: { label: 'Completed', variant: 'secondary', icon: CheckCircle, color: 'text-blue-500' },
  cancelled: { label: 'Cancelled', variant: 'destructive', icon: XCircle, color: 'text-red-500' },
};

export function AppointmentManagement() {
  const { user, navigateTo, logout, darkMode, toggleDarkMode, unreadCount, sidebarOpen, setSidebarOpen } = useAppStore();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);

  const fetchAppointments = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter && statusFilter !== 'all') params.set('status', statusFilter);
      if (searchTerm) params.set('search', searchTerm);

      const res = await fetch(`/api/appointments?${params}`);
      if (res.ok) {
        const data = await res.json();
        setAppointments(data.appointments || []);
      }
    } catch {
      toast({ title: 'Error', description: 'Failed to load appointments', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  }, [statusFilter, searchTerm]);

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  function getInitials(name: string) {
    return name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'AP';
  }

  async function updateAppointmentStatus(id: string, status: string) {
    try {
      const res = await fetch('/api/appointments', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status }),
      });

      if (!res.ok) throw new Error('Failed to update appointment');

      toast({
        title: 'Success',
        description: `Appointment ${status} successfully`,
      });
      fetchAppointments();
    } catch {
      toast({ title: 'Error', description: 'Failed to update appointment', variant: 'destructive' });
    }
  }

  function openDetailDialog(apt: Appointment) {
    setSelectedAppointment(apt);
    setDetailDialogOpen(true);
  }

  const filteredAppointments = appointments;

  const counts = {
    all: appointments.length,
    pending: appointments.filter(a => a.status === 'pending').length,
    approved: appointments.filter(a => a.status === 'approved').length,
    completed: appointments.filter(a => a.status === 'completed').length,
    cancelled: appointments.filter(a => a.status === 'cancelled').length,
  };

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
                <h1 className="text-lg font-bold">Appointment Management</h1>
                <p className="text-xs text-muted-foreground">{appointments.length} total appointments</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon" className="relative">
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-destructive text-[10px] text-destructive-foreground flex items-center justify-center">{unreadCount}</span>}
              </Button>
            </div>
          </div>
        </header>

        <div className="p-4 lg:p-6 space-y-4">
          {/* Search */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by patient, doctor, or ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>

          {/* Status Filter Tabs */}
          <Tabs value={statusFilter} onValueChange={setStatusFilter}>
            <TabsList className="w-full sm:w-auto flex flex-wrap h-auto gap-1 p-1">
              <TabsTrigger value="all" className="text-xs">
                All ({counts.all})
              </TabsTrigger>
              <TabsTrigger value="pending" className="text-xs">
                <Clock className="h-3 w-3 mr-1" />
                Pending ({counts.pending})
              </TabsTrigger>
              <TabsTrigger value="approved" className="text-xs">
                <CheckCircle className="h-3 w-3 mr-1" />
                Approved ({counts.approved})
              </TabsTrigger>
              <TabsTrigger value="completed" className="text-xs">
                <CheckCircle className="h-3 w-3 mr-1" />
                Completed ({counts.completed})
              </TabsTrigger>
              <TabsTrigger value="cancelled" className="text-xs">
                <XCircle className="h-3 w-3 mr-1" />
                Cancelled ({counts.cancelled})
              </TabsTrigger>
            </TabsList>

            <TabsContent value={statusFilter} className="mt-4">
              {loading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <Card key={i} className="animate-pulse">
                      <CardContent className="p-4">
                        <div className="h-16 bg-muted rounded" />
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : filteredAppointments.length === 0 ? (
                <Card>
                  <CardContent className="p-8 text-center">
                    <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                    <p className="text-muted-foreground">No appointments found</p>
                  </CardContent>
                </Card>
              ) : (
                <>
                  {/* Desktop Table */}
                  <div className="hidden lg:block">
                    <Card>
                      <CardContent className="p-0">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Patient</TableHead>
                              <TableHead>Doctor</TableHead>
                              <TableHead>Date & Time</TableHead>
                              <TableHead>Department</TableHead>
                              <TableHead>Status</TableHead>
                              <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {filteredAppointments.map((apt) => {
                              const config = statusConfig[apt.status] || statusConfig.pending;
                              return (
                                <TableRow key={apt.id}>
                                  <TableCell>
                                    <div className="flex items-center gap-2">
                                      <Avatar className="h-8 w-8">
                                        <AvatarFallback className="bg-primary/10 text-primary text-xs">
                                          {getInitials(apt.patient?.name || 'P')}
                                        </AvatarFallback>
                                      </Avatar>
                                      <div>
                                        <p className="font-medium text-sm">{apt.patient?.name || 'N/A'}</p>
                                        <p className="text-xs text-muted-foreground">{apt.patient?.email || ''}</p>
                                      </div>
                                    </div>
                                  </TableCell>
                                  <TableCell>
                                    <p className="text-sm">Dr. {apt.doctor?.user?.name || 'N/A'}</p>
                                  </TableCell>
                                  <TableCell>
                                    <p className="text-sm">{apt.date}</p>
                                    <p className="text-xs text-muted-foreground">{apt.time}</p>
                                  </TableCell>
                                  <TableCell>
                                    <Badge variant="outline" className="text-xs">{apt.department || apt.doctor?.department || 'N/A'}</Badge>
                                  </TableCell>
                                  <TableCell>
                                    <Badge variant={config.variant} className="gap-1 text-xs capitalize">
                                      <config.icon className="h-3 w-3" />
                                      {apt.status}
                                    </Badge>
                                  </TableCell>
                                  <TableCell>
                                    <div className="flex items-center justify-end gap-1">
                                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openDetailDialog(apt)} title="View Details">
                                        <Eye className="h-3.5 w-3.5" />
                                      </Button>
                                      {apt.status === 'pending' && (
                                        <Button variant="ghost" size="icon" className="h-8 w-8 text-emerald-600" onClick={() => updateAppointmentStatus(apt.id, 'approved')} title="Approve">
                                          <CheckCircle className="h-3.5 w-3.5" />
                                        </Button>
                                      )}
                                      {(apt.status === 'pending' || apt.status === 'approved') && (
                                        <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500" onClick={() => updateAppointmentStatus(apt.id, 'cancelled')} title="Cancel">
                                          <XCircle className="h-3.5 w-3.5" />
                                        </Button>
                                      )}
                                      {(apt.status === 'approved') && (
                                        <Button variant="ghost" size="icon" className="h-8 w-8 text-blue-500" onClick={() => updateAppointmentStatus(apt.id, 'completed')} title="Mark Complete">
                                          <CheckCircle className="h-4 w-4" />
                                        </Button>
                                      )}
                                    </div>
                                  </TableCell>
                                </TableRow>
                              );
                            })}
                          </TableBody>
                        </Table>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Mobile Cards */}
                  <div className="lg:hidden space-y-3">
                    {filteredAppointments.map((apt) => {
                      const config = statusConfig[apt.status] || statusConfig.pending;
                      return (
                        <Card key={apt.id} className="hover:shadow-md transition-shadow">
                          <CardContent className="p-4">
                            <div className="flex items-start justify-between mb-2">
                              <div className="flex items-center gap-2">
                                <Avatar className="h-8 w-8">
                                  <AvatarFallback className="bg-primary/10 text-primary text-xs">
                                    {getInitials(apt.patient?.name || 'P')}
                                  </AvatarFallback>
                                </Avatar>
                                <div>
                                  <p className="font-medium text-sm">{apt.patient?.name || 'N/A'}</p>
                                  <p className="text-xs text-muted-foreground">Dr. {apt.doctor?.user?.name || 'N/A'}</p>
                                </div>
                              </div>
                              <Badge variant={config.variant} className="gap-1 text-xs capitalize">
                                <config.icon className="h-3 w-3" />
                                {apt.status}
                              </Badge>
                            </div>
                            <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground mb-3">
                              <div className="flex items-center gap-1">
                                <Calendar className="h-3 w-3" />
                                {apt.date} at {apt.time}
                              </div>
                              <div>
                                <Badge variant="outline" className="text-xs">{apt.department || apt.doctor?.department || 'N/A'}</Badge>
                              </div>
                            </div>
                            {apt.problem && (
                              <p className="text-xs text-muted-foreground mb-3 line-clamp-2">
                                <span className="font-medium">Problem:</span> {apt.problem}
                              </p>
                            )}
                            <Separator className="my-2" />
                            <div className="flex items-center justify-end gap-2">
                              <Button variant="outline" size="sm" className="gap-1" onClick={() => openDetailDialog(apt)}>
                                <Eye className="h-3 w-3" /> Details
                              </Button>
                              {apt.status === 'pending' && (
                                <Button size="sm" className="gap-1 bg-emerald-600 hover:bg-emerald-700 text-white" onClick={() => updateAppointmentStatus(apt.id, 'approved')}>
                                  <CheckCircle className="h-3 w-3" /> Approve
                                </Button>
                              )}
                              {(apt.status === 'pending' || apt.status === 'approved') && (
                                <Button variant="outline" size="sm" className="gap-1 text-destructive hover:text-destructive" onClick={() => updateAppointmentStatus(apt.id, 'cancelled')}>
                                  <XCircle className="h-3 w-3" /> Cancel
                                </Button>
                              )}
                              {apt.status === 'approved' && (
                                <Button variant="outline" size="sm" className="gap-1 text-blue-500" onClick={() => updateAppointmentStatus(apt.id, 'completed')}>
                                  <CheckCircle className="h-3 w-3" /> Complete
                                </Button>
                              )}
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                </>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </main>

      {/* Detail Dialog */}
      <Dialog open={detailDialogOpen} onOpenChange={setDetailDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Appointment Details</DialogTitle>
            <DialogDescription>Full appointment information</DialogDescription>
          </DialogHeader>
          {selectedAppointment && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground">Patient Name</p>
                  <p className="text-sm font-medium">{selectedAppointment.patient?.name || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Doctor</p>
                  <p className="text-sm font-medium">Dr. {selectedAppointment.doctor?.user?.name || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Date</p>
                  <p className="text-sm font-medium">{selectedAppointment.date}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Time</p>
                  <p className="text-sm font-medium">{selectedAppointment.time}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Department</p>
                  <p className="text-sm font-medium">{selectedAppointment.department || selectedAppointment.doctor?.department || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Status</p>
                  <Badge variant={statusConfig[selectedAppointment.status]?.variant || 'outline'} className="capitalize">
                    {selectedAppointment.status}
                  </Badge>
                </div>
              </div>
              {selectedAppointment.problem && (
                <div>
                  <p className="text-xs text-muted-foreground">Problem</p>
                  <p className="text-sm">{selectedAppointment.problem}</p>
                </div>
              )}
              {selectedAppointment.patient?.patient && (
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Patient Info</p>
                  <div className="flex gap-2 flex-wrap">
                    {selectedAppointment.patient.patient.gender && (
                      <Badge variant="outline" className="text-xs">{selectedAppointment.patient.patient.gender}</Badge>
                    )}
                    {selectedAppointment.patient.patient.age > 0 && (
                      <Badge variant="outline" className="text-xs">Age: {selectedAppointment.patient.patient.age}</Badge>
                    )}
                    {selectedAppointment.patient.patient.bloodGroup && (
                      <Badge variant="outline" className="text-xs">Blood: {selectedAppointment.patient.patient.bloodGroup}</Badge>
                    )}
                  </div>
                </div>
              )}
              <Separator />
              <div>
                <p className="text-xs text-muted-foreground">Appointment ID</p>
                <p className="text-xs font-mono text-muted-foreground">{selectedAppointment.id}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Created At</p>
                <p className="text-xs text-muted-foreground">{new Date(selectedAppointment.createdAt).toLocaleString()}</p>
              </div>
              <div className="flex gap-2 justify-end">
                {selectedAppointment.status === 'pending' && (
                  <>
                    <Button className="bg-emerald-600 hover:bg-emerald-700 text-white" onClick={() => { updateAppointmentStatus(selectedAppointment.id, 'approved'); setDetailDialogOpen(false); }}>
                      <CheckCircle className="h-4 w-4 mr-1" /> Approve
                    </Button>
                    <Button variant="destructive" onClick={() => { updateAppointmentStatus(selectedAppointment.id, 'cancelled'); setDetailDialogOpen(false); }}>
                      <XCircle className="h-4 w-4 mr-1" /> Reject
                    </Button>
                  </>
                )}
                {selectedAppointment.status === 'approved' && (
                  <>
                    <Button className="bg-blue-600 hover:bg-blue-700 text-white" onClick={() => { updateAppointmentStatus(selectedAppointment.id, 'completed'); setDetailDialogOpen(false); }}>
                      <CheckCircle className="h-4 w-4 mr-1" /> Mark Complete
                    </Button>
                    <Button variant="destructive" onClick={() => { updateAppointmentStatus(selectedAppointment.id, 'cancelled'); setDetailDialogOpen(false); }}>
                      <XCircle className="h-4 w-4 mr-1" /> Cancel
                    </Button>
                  </>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

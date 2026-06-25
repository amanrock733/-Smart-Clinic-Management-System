'use client';

import { useEffect, useState, useCallback } from 'react';
import { useAppStore } from '@/stores/app-store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Search,
  Plus,
  Edit,
  Trash2,
  UserPlus,
  Star,
  Stethoscope,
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
} from 'lucide-react';
import { toast } from '@/hooks/use-toast';

interface Doctor {
  id: string;
  userId: string;
  department: string;
  qualification: string;
  experience: number;
  fees: number;
  availability: string;
  rating: number;
  bio: string;
  active: boolean;
  user: {
    id: string;
    name: string;
    email: string;
    phone: string;
    avatar: string;
  };
}

const departments = [
  'General',
  'Cardiology',
  'Dermatology',
  'Neurology',
  'Orthopedics',
  'Pediatrics',
  'Ophthalmology',
  'ENT',
  'Psychiatry',
  'Gynecology',
  'Urology',
  'Dentistry',
];

interface DoctorFormData {
  name: string;
  email: string;
  phone: string;
  department: string;
  qualification: string;
  experience: number;
  fees: number;
  bio: string;
}

const emptyForm: DoctorFormData = {
  name: '',
  email: '',
  phone: '',
  department: 'General',
  qualification: 'MBBS',
  experience: 5,
  fees: 500,
  bio: '',
};

export function DoctorManagement() {
  const { user, navigateTo, logout, darkMode, toggleDarkMode, unreadCount, sidebarOpen, setSidebarOpen } = useAppStore();
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [form, setForm] = useState<DoctorFormData>(emptyForm);
  const [submitting, setSubmitting] = useState(false);

  const fetchDoctors = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ includeInactive: 'true' });
      if (departmentFilter && departmentFilter !== 'all') params.set('department', departmentFilter);
      if (searchTerm) params.set('search', searchTerm);

      const res = await fetch(`/api/doctors?${params}`);
      if (res.ok) {
        const data = await res.json();
        setDoctors(data.doctors || []);
      }
    } catch {
      toast({ title: 'Error', description: 'Failed to load doctors', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  }, [departmentFilter, searchTerm]);

  useEffect(() => {
    fetchDoctors();
  }, [fetchDoctors]);

  function getInitials(name: string) {
    return name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'DR';
  }

  async function handleAddDoctor() {
    if (!form.name || !form.email) {
      toast({ title: 'Validation Error', description: 'Name and email are required', variant: 'destructive' });
      return;
    }
    setSubmitting(true);
    try {
      // Step 1: Register user with role='doctor'
      const registerRes = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          password: 'Doctor@123',
          phone: form.phone,
          role: 'doctor',
        }),
      });

      if (!registerRes.ok) {
        const err = await registerRes.json();
        throw new Error(err.error || 'Registration failed');
      }

      const registerData = await registerRes.json();
      const userId = registerData.user.id;

      // Step 2: Update doctor profile with additional details
      const doctorRes = await fetch('/api/doctors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          department: form.department,
          qualification: form.qualification,
          experience: Number(form.experience),
          fees: Number(form.fees),
          bio: form.bio,
        }),
      });

      if (!doctorRes.ok) {
        throw new Error('Failed to create doctor profile');
      }

      toast({ title: 'Success', description: 'Doctor added successfully' });
      setAddDialogOpen(false);
      setForm(emptyForm);
      fetchDoctors();
    } catch (err) {
      toast({
        title: 'Error',
        description: err instanceof Error ? err.message : 'Failed to add doctor',
        variant: 'destructive',
      });
    } finally {
      setSubmitting(false);
    }
  }

  function openEditDialog(doctor: Doctor) {
    setSelectedDoctor(doctor);
    setForm({
      name: doctor.user.name,
      email: doctor.user.email,
      phone: doctor.user.phone,
      department: doctor.department,
      qualification: doctor.qualification,
      experience: doctor.experience,
      fees: doctor.fees,
      bio: doctor.bio,
    });
    setEditDialogOpen(true);
  }

  async function handleEditDoctor() {
    if (!selectedDoctor) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/doctors', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: selectedDoctor.id,
          name: form.name,
          email: form.email,
          phone: form.phone,
          department: form.department,
          qualification: form.qualification,
          experience: Number(form.experience),
          fees: Number(form.fees),
          bio: form.bio,
        }),
      });

      if (!res.ok) throw new Error('Failed to update doctor');

      toast({ title: 'Success', description: 'Doctor updated successfully' });
      setEditDialogOpen(false);
      setSelectedDoctor(null);
      setForm(emptyForm);
      fetchDoctors();
    } catch {
      toast({ title: 'Error', description: 'Failed to update doctor', variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteDoctor(id: string) {
    try {
      const res = await fetch(`/api/doctors?id=${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete doctor');

      toast({ title: 'Success', description: 'Doctor deactivated successfully' });
      fetchDoctors();
    } catch {
      toast({ title: 'Error', description: 'Failed to delete doctor', variant: 'destructive' });
    }
  }

  async function handleToggleActive(doctor: Doctor) {
    try {
      const res = await fetch('/api/doctors', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: doctor.id, active: !doctor.active }),
      });

      if (!res.ok) throw new Error('Failed to update status');

      toast({
        title: 'Success',
        description: `Doctor ${doctor.active ? 'deactivated' : 'activated'} successfully`,
      });
      fetchDoctors();
    } catch {
      toast({ title: 'Error', description: 'Failed to update status', variant: 'destructive' });
    }
  }

  const navItems = [
    { icon: Activity, label: 'Dashboard', page: 'admin-dashboard' as const },
    { icon: Stethoscope, label: 'Manage Doctors', page: 'admin-doctors' as const },
    { icon: ClipboardList, label: 'Appointments', page: 'admin-appointments' as const },
    { icon: BarChart3, label: 'Reports', page: 'admin-reports' as const },
    { icon: Settings, label: 'Settings', page: 'settings' as const },
  ];

  const DoctorForm = ({ onSubmit, submitLabel }: { onSubmit: () => void; submitLabel: string }) => (
    <div className="grid gap-4 py-2">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="name">Name *</Label>
          <Input id="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Dr. John Doe" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">Email *</Label>
          <Input id="email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="doctor@medicare.com" />
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="phone">Phone</Label>
          <Input id="phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+91 9876543210" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="department">Department</Label>
          <Select value={form.department} onValueChange={(v) => setForm({ ...form, department: v })}>
            <SelectTrigger>
              <SelectValue placeholder="Select department" />
            </SelectTrigger>
            <SelectContent>
              {departments.map((d) => (
                <SelectItem key={d} value={d}>{d}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label htmlFor="qualification">Qualification</Label>
          <Input id="qualification" value={form.qualification} onChange={(e) => setForm({ ...form, qualification: e.target.value })} placeholder="MBBS, MD" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="experience">Experience (yrs)</Label>
          <Input id="experience" type="number" value={form.experience} onChange={(e) => setForm({ ...form, experience: parseInt(e.target.value) || 0 })} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="fees">Fees (₹)</Label>
          <Input id="fees" type="number" value={form.fees} onChange={(e) => setForm({ ...form, fees: parseInt(e.target.value) || 0 })} />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="bio">Bio</Label>
        <Textarea id="bio" value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} placeholder="Brief description about the doctor..." rows={3} />
      </div>
      <DialogFooter>
        <Button onClick={onSubmit} disabled={submitting} className="bg-primary hover:bg-primary/90">
          {submitting ? 'Saving...' : submitLabel}
        </Button>
      </DialogFooter>
    </div>
  );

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
                <h1 className="text-lg font-bold">Manage Doctors</h1>
                <p className="text-xs text-muted-foreground">{doctors.length} doctors registered</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon" className="relative">
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-destructive text-[10px] text-destructive-foreground flex items-center justify-center">{unreadCount}</span>}
              </Button>
              <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="gap-2 bg-primary hover:bg-primary/90">
                    <UserPlus className="h-4 w-4" /> Add Doctor
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>Add New Doctor</DialogTitle>
                    <DialogDescription>Fill in the details to register a new doctor</DialogDescription>
                  </DialogHeader>
                  <DoctorForm onSubmit={handleAddDoctor} submitLabel="Add Doctor" />
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </header>

        <div className="p-4 lg:p-6 space-y-4">
          {/* Search & Filter */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search doctors by name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="All Departments" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Departments</SelectItem>
                {departments.map((d) => (
                  <SelectItem key={d} value={d}>{d}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Doctors List */}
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
          ) : doctors.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <Stethoscope className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground">No doctors found</p>
                <Button className="mt-3 gap-2 bg-primary hover:bg-primary/90" onClick={() => setAddDialogOpen(true)}>
                  <Plus className="h-4 w-4" /> Add First Doctor
                </Button>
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
                          <TableHead>Doctor</TableHead>
                          <TableHead>Department</TableHead>
                          <TableHead>Experience</TableHead>
                          <TableHead>Fees</TableHead>
                          <TableHead>Rating</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {doctors.map((doctor) => (
                          <TableRow key={doctor.id}>
                            <TableCell>
                              <div className="flex items-center gap-3">
                                <Avatar className="h-9 w-9">
                                  <AvatarFallback className="bg-primary/10 text-primary text-xs">
                                    {getInitials(doctor.user.name)}
                                  </AvatarFallback>
                                </Avatar>
                                <div>
                                  <p className="font-medium text-sm">Dr. {doctor.user.name}</p>
                                  <p className="text-xs text-muted-foreground">{doctor.qualification}</p>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline" className="text-xs">{doctor.department}</Badge>
                            </TableCell>
                            <TableCell className="text-sm">{doctor.experience} yrs</TableCell>
                            <TableCell className="text-sm">₹{doctor.fees}</TableCell>
                            <TableCell>
                              <div className="flex items-center gap-1">
                                <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                                <span className="text-sm">{doctor.rating.toFixed(1)}</span>
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge variant={doctor.active ? 'default' : 'destructive'} className="text-xs">
                                {doctor.active ? 'Active' : 'Inactive'}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center justify-end gap-1">
                                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEditDialog(doctor)}>
                                  <Edit className="h-3.5 w-3.5" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8"
                                  onClick={() => handleToggleActive(doctor)}
                                >
                                  {doctor.active ? (
                                    <X className="h-3.5 w-3.5 text-destructive" />
                                  ) : (
                                    <Plus className="h-3.5 w-3.5 text-emerald-500" />
                                  )}
                                </Button>
                                <AlertDialog>
                                  <AlertDialogTrigger asChild>
                                    <Button variant="ghost" size="icon" className="h-8 w-8">
                                      <Trash2 className="h-3.5 w-3.5 text-destructive" />
                                    </Button>
                                  </AlertDialogTrigger>
                                  <AlertDialogContent>
                                    <AlertDialogHeader>
                                      <AlertDialogTitle>Delete Doctor</AlertDialogTitle>
                                      <AlertDialogDescription>
                                        Are you sure you want to deactivate Dr. {doctor.user.name}? This action will mark them as inactive.
                                      </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                                      <AlertDialogAction onClick={() => handleDeleteDoctor(doctor.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                                        Deactivate
                                      </AlertDialogAction>
                                    </AlertDialogFooter>
                                  </AlertDialogContent>
                                </AlertDialog>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </div>

              {/* Mobile Cards */}
              <div className="lg:hidden space-y-3">
                {doctors.map((doctor) => (
                  <Card key={doctor.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-10 w-10">
                            <AvatarFallback className="bg-primary/10 text-primary text-sm">
                              {getInitials(doctor.user.name)}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium text-sm">Dr. {doctor.user.name}</p>
                            <p className="text-xs text-muted-foreground">{doctor.qualification} • {doctor.department}</p>
                          </div>
                        </div>
                        <Badge variant={doctor.active ? 'default' : 'destructive'} className="text-xs">
                          {doctor.active ? 'Active' : 'Inactive'}
                        </Badge>
                      </div>
                      <div className="grid grid-cols-3 gap-2 text-center mb-3">
                        <div className="bg-muted/50 rounded-lg p-2">
                          <p className="text-xs text-muted-foreground">Experience</p>
                          <p className="text-sm font-medium">{doctor.experience} yrs</p>
                        </div>
                        <div className="bg-muted/50 rounded-lg p-2">
                          <p className="text-xs text-muted-foreground">Fees</p>
                          <p className="text-sm font-medium">₹{doctor.fees}</p>
                        </div>
                        <div className="bg-muted/50 rounded-lg p-2">
                          <p className="text-xs text-muted-foreground">Rating</p>
                          <p className="text-sm font-medium flex items-center justify-center gap-1">
                            <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                            {doctor.rating.toFixed(1)}
                          </p>
                        </div>
                      </div>
                      <Separator className="my-3" />
                      <div className="flex items-center justify-end gap-2">
                        <Button variant="outline" size="sm" className="gap-1" onClick={() => openEditDialog(doctor)}>
                          <Edit className="h-3 w-3" /> Edit
                        </Button>
                        <Button variant="outline" size="sm" className="gap-1" onClick={() => handleToggleActive(doctor)}>
                          {doctor.active ? 'Deactivate' : 'Activate'}
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="outline" size="sm" className="gap-1 text-destructive hover:text-destructive">
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Delete Doctor</AlertDialogTitle>
                              <AlertDialogDescription>
                                Are you sure you want to deactivate Dr. {doctor.user.name}?
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDeleteDoctor(doctor.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                                Deactivate
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </>
          )}
        </div>
      </main>

      {/* Edit Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Doctor</DialogTitle>
            <DialogDescription>Update doctor information</DialogDescription>
          </DialogHeader>
          <DoctorForm onSubmit={handleEditDoctor} submitLabel="Save Changes" />
        </DialogContent>
      </Dialog>
    </div>
  );
}

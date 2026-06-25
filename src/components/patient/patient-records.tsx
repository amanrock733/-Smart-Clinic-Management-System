'use client';

import { useEffect, useState, useCallback, useMemo } from 'react';
import { useAppStore } from '@/stores/app-store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import {
  Search,
  ArrowLeft,
  Users,
  User,
  Phone,
  Droplets,
  Heart,
  FileText,
  Pill,
  Calendar,
  Clock,
  AlertCircle,
  Activity,
  ChevronRight,
} from 'lucide-react';

interface PatientInfo {
  userId: string;
  name: string;
  email: string;
  phone: string;
  patientId: string;
  gender: string;
  age: number;
  bloodGroup: string;
  address: string;
  allergies: string;
  pastDiseases: string;
  lastVisit: string;
  totalVisits: number;
}

interface AppointmentWithPrescription {
  id: string;
  patientId: string;
  doctorId: string;
  date: string;
  time: string;
  status: string;
  problem: string;
  department: string;
  prescription?: {
    id: string;
    medicines: string;
    notes: string;
    createdAt: string;
  } | null;
  doctor?: {
    id: string;
    department: string;
    user?: {
      name: string;
    };
  };
}

export function PatientRecords() {
  const { user, navigateTo } = useAppStore();
  const { toast } = useToast();
  const doctorId = user?.doctor?.id;

  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [appointments, setAppointments] = useState<AppointmentWithPrescription[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<PatientInfo | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [patientAppointments, setPatientAppointments] = useState<AppointmentWithPrescription[]>([]);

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
      toast({ title: 'Error', description: 'Failed to fetch patient records', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  }, [doctorId, toast]);

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  // Extract unique patients from appointments
  const patients = useMemo(() => {
    const patientMap = new Map<string, PatientInfo>();

    appointments.forEach((apt) => {
      const key = apt.patientId;
      if (!patientMap.has(key)) {
        // Get patient info from the appointment's patient data
        // The appointments API includes patient with nested patient record
        const patientData = apt as AppointmentWithPrescription & {
          patient?: {
            id: string;
            name: string;
            email: string;
            phone: string;
            patient?: {
              id: string;
              gender: string;
              age: number;
              bloodGroup: string;
              address: string;
              allergies: string;
              pastDiseases: string;
            };
          };
        };

        const patientUser = patientData.patient;
        const patientRecord = patientUser?.patient;

        patientMap.set(key, {
          userId: apt.patientId,
          name: patientUser?.name || 'Unknown',
          email: patientUser?.email || '',
          phone: patientUser?.phone || '',
          patientId: patientRecord?.id || '',
          gender: patientRecord?.gender || 'N/A',
          age: patientRecord?.age || 0,
          bloodGroup: patientRecord?.bloodGroup || 'N/A',
          address: patientRecord?.address || '',
          allergies: patientRecord?.allergies || 'None',
          pastDiseases: patientRecord?.pastDiseases || 'None',
          lastVisit: apt.date,
          totalVisits: 1,
        });
      } else {
        const existing = patientMap.get(key)!;
        existing.totalVisits += 1;
        // Update lastVisit if this appointment is more recent
        if (apt.date > existing.lastVisit) {
          existing.lastVisit = apt.date;
        }
      }
    });

    return Array.from(patientMap.values());
  }, [appointments]);

  // Filter patients by search query
  const filteredPatients = useMemo(() => {
    if (!searchQuery.trim()) return patients;
    const query = searchQuery.toLowerCase();
    return patients.filter(
      (p) =>
        p.name.toLowerCase().includes(query) ||
        p.email.toLowerCase().includes(query) ||
        p.phone.includes(query)
    );
  }, [patients, searchQuery]);

  const openPatientDetail = (patient: PatientInfo) => {
    setSelectedPatient(patient);
    // Get all appointments for this patient with this doctor
    const pApts = appointments
      .filter((a) => a.patientId === patient.userId)
      .sort((a, b) => b.date.localeCompare(a.date) || b.time.localeCompare(a.time));
    setPatientAppointments(pApts);
    setDialogOpen(true);
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr + 'T00:00:00');
    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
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

  const parseMedicines = (medicinesStr: string) => {
    try {
      return JSON.parse(medicinesStr);
    } catch {
      return [];
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-background/80 backdrop-blur-sm border-b border-border px-4 sm:px-6 py-4">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigateTo('doctor-dashboard')}
            className="shrink-0"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="flex-1">
            <h1 className="text-lg sm:text-xl font-bold flex items-center gap-2">
              <Users className="h-5 w-5 text-medical-600" />
              Patient Records
            </h1>
            <p className="text-sm text-muted-foreground">View and manage your patient records</p>
          </div>
          <Badge variant="outline" className="hidden sm:flex text-xs">
            {patients.length} patients
          </Badge>
        </div>
      </header>

      <div className="max-w-6xl mx-auto p-4 sm:p-6 space-y-6">
        {/* Search */}
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search patients by name, email, or phone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 text-sm"
          />
        </div>

        {/* Patient List */}
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="animate-pulse flex items-center gap-4 p-4 rounded-lg border border-border">
                <div className="h-10 w-10 bg-muted rounded-full" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-muted rounded w-1/4" />
                  <div className="h-3 bg-muted rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredPatients.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground">
            <Users className="h-16 w-16 mx-auto mb-4 opacity-20" />
            <p className="font-semibold text-lg">No patients found</p>
            <p className="text-sm mt-1">
              {searchQuery ? 'Try a different search term' : 'You don\'t have any patient records yet'}
            </p>
          </div>
        ) : (
          <Card>
            <CardContent className="p-0">
              {/* Desktop table */}
              <div className="hidden sm:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Patient</TableHead>
                      <TableHead>Age / Gender</TableHead>
                      <TableHead>Blood Group</TableHead>
                      <TableHead>Last Visit</TableHead>
                      <TableHead>Visits</TableHead>
                      <TableHead className="w-10"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredPatients.map((patient) => (
                      <TableRow
                        key={patient.userId}
                        className="cursor-pointer hover:bg-medical-500/5"
                        onClick={() => openPatientDetail(patient)}
                      >
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Avatar className="h-9 w-9 border border-medical-500/20">
                              <AvatarFallback className="bg-medical-500/10 text-medical-700 dark:text-medical-400 text-xs font-semibold">
                                {patient.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-medium text-sm">{patient.name}</p>
                              <p className="text-xs text-muted-foreground">{patient.email}</p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-sm">
                          {patient.age} yrs / {patient.gender}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="text-xs font-semibold">
                            <Droplets className="h-3 w-3 mr-1 text-red-500" />
                            {patient.bloodGroup}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm">
                          {formatDate(patient.lastVisit)}
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary" className="text-xs">{patient.totalVisits}</Badge>
                        </TableCell>
                        <TableCell>
                          <ChevronRight className="h-4 w-4 text-muted-foreground" />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Mobile cards */}
              <div className="sm:hidden divide-y divide-border">
                {filteredPatients.map((patient) => (
                  <button
                    key={patient.userId}
                    className="w-full text-left p-4 hover:bg-medical-500/5 transition-colors"
                    onClick={() => openPatientDetail(patient)}
                  >
                    <div className="flex items-center gap-3">
                      <Avatar className="h-10 w-10 border border-medical-500/20">
                        <AvatarFallback className="bg-medical-500/10 text-medical-700 dark:text-medical-400 text-xs font-semibold">
                          {patient.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm truncate">{patient.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {patient.age} yrs, {patient.gender} &middot; {patient.bloodGroup}
                        </p>
                      </div>
                      <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
                    </div>
                    <div className="mt-2 flex items-center gap-3 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        Last: {formatDate(patient.lastVisit)}
                      </span>
                      <span className="flex items-center gap-1">
                        <Activity className="h-3 w-3" />
                        {patient.totalVisits} visit{patient.totalVisits !== 1 ? 's' : ''}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Patient Detail Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-hidden p-0">
          <DialogHeader className="p-6 pb-4 border-b border-border">
            <DialogTitle className="flex items-center gap-3">
              <Avatar className="h-10 w-10 border-2 border-medical-500">
                <AvatarFallback className="bg-medical-500/10 text-medical-700 dark:text-medical-400 font-semibold">
                  {selectedPatient?.name.split(' ').map(n => n[0]).join('').slice(0, 2) || 'P'}
                </AvatarFallback>
              </Avatar>
              <div className="text-left">
                <p className="font-semibold">{selectedPatient?.name}</p>
                <p className="text-sm font-normal text-muted-foreground">{selectedPatient?.email}</p>
              </div>
            </DialogTitle>
          </DialogHeader>

          <ScrollArea className="max-h-[calc(90vh-80px)]">
            <div className="p-6 space-y-6">
              {/* Personal Info */}
              <div>
                <h3 className="text-sm font-semibold flex items-center gap-2 mb-3">
                  <User className="h-4 w-4 text-medical-600" />
                  Personal Information
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-lg bg-muted/50">
                    <p className="text-xs text-muted-foreground">Age</p>
                    <p className="text-sm font-medium">{selectedPatient?.age || 'N/A'} years</p>
                  </div>
                  <div className="p-3 rounded-lg bg-muted/50">
                    <p className="text-xs text-muted-foreground">Gender</p>
                    <p className="text-sm font-medium">{selectedPatient?.gender || 'N/A'}</p>
                  </div>
                  <div className="p-3 rounded-lg bg-muted/50">
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <Phone className="h-3 w-3" /> Phone
                    </p>
                    <p className="text-sm font-medium">{selectedPatient?.phone || 'N/A'}</p>
                  </div>
                  <div className="p-3 rounded-lg bg-muted/50">
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <Droplets className="h-3 w-3 text-red-500" /> Blood Group
                    </p>
                    <p className="text-sm font-medium">{selectedPatient?.bloodGroup || 'N/A'}</p>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Allergies & Past Diseases */}
              <div>
                <h3 className="text-sm font-semibold flex items-center gap-2 mb-3">
                  <Heart className="h-4 w-4 text-red-500" />
                  Medical History
                </h3>
                <div className="space-y-2">
                  <div className="p-3 rounded-lg bg-muted/50">
                    <p className="text-xs text-muted-foreground">Allergies</p>
                    <div className="flex items-center gap-2 mt-1">
                      {selectedPatient?.allergies && selectedPatient.allergies !== 'None' ? (
                        <Badge variant="outline" className="bg-red-500/10 text-red-600 border-red-500/20 text-xs">
                          <AlertCircle className="h-3 w-3 mr-1" />
                          {selectedPatient.allergies}
                        </Badge>
                      ) : (
                        <span className="text-sm text-muted-foreground">No known allergies</span>
                      )}
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-muted/50">
                    <p className="text-xs text-muted-foreground">Past Diseases</p>
                    <div className="flex items-center gap-2 mt-1">
                      {selectedPatient?.pastDiseases && selectedPatient.pastDiseases !== 'None' ? (
                        <Badge variant="outline" className="bg-amber-500/10 text-amber-600 border-amber-500/20 text-xs">
                          <Activity className="h-3 w-3 mr-1" />
                          {selectedPatient.pastDiseases}
                        </Badge>
                      ) : (
                        <span className="text-sm text-muted-foreground">No past diseases recorded</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Visit History Timeline */}
              <div>
                <h3 className="text-sm font-semibold flex items-center gap-2 mb-3">
                  <Calendar className="h-4 w-4 text-medical-600" />
                  Visit History
                </h3>
                {patientAppointments.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">No visit records</p>
                ) : (
                  <ScrollArea className="max-h-64">
                    <div className="space-y-3">
                      {patientAppointments.map((apt, idx) => (
                        <div key={apt.id} className="flex items-start gap-3">
                          {/* Timeline */}
                          <div className="flex flex-col items-center shrink-0">
                            <div className={`w-3 h-3 rounded-full mt-1 ${
                              apt.status === 'completed' ? 'bg-medical-500' :
                              apt.status === 'cancelled' ? 'bg-red-500' :
                              'bg-amber-500'
                            }`} />
                            {idx < patientAppointments.length - 1 && (
                              <div className="w-0.5 h-full bg-border min-h-[2rem]" />
                            )}
                          </div>

                          {/* Content */}
                          <div className="flex-1 pb-3">
                            <div className="flex items-center gap-2 flex-wrap">
                              <p className="text-sm font-medium">{formatDate(apt.date)}</p>
                              <span className="text-xs text-muted-foreground flex items-center gap-1">
                                <Clock className="h-3 w-3" /> {apt.time}
                              </span>
                              <Badge variant="outline" className={`text-xs ${getStatusColor(apt.status)}`}>
                                {apt.status}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground mt-0.5">{apt.problem}</p>

                            {/* Prescription summary */}
                            {apt.prescription && (
                              <div className="mt-2 p-2 rounded-md bg-medical-500/5 border border-medical-500/10">
                                <p className="text-xs font-medium text-medical-700 dark:text-medical-400 flex items-center gap-1">
                                  <Pill className="h-3 w-3" />
                                  Prescription
                                </p>
                                <div className="mt-1 space-y-0.5">
                                  {parseMedicines(apt.prescription.medicines).map(
                                    (med: { name: string; dose: string; morning?: boolean; afternoon?: boolean; night?: boolean; days?: number }, mIdx: number) => (
                                      <p key={mIdx} className="text-xs text-muted-foreground">
                                        {med.name} ({med.dose}) &middot; {
                                          [med.morning && 'M', med.afternoon && 'A', med.night && 'N'].filter(Boolean).join(', ')
                                        } &middot; {med.days} days
                                      </p>
                                    )
                                  )}
                                </div>
                                {apt.prescription.notes && (
                                  <p className="text-xs text-muted-foreground mt-1 italic">
                                    {apt.prescription.notes}
                                  </p>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                )}
              </div>

              <Separator />

              {/* Reports placeholder */}
              <div>
                <h3 className="text-sm font-semibold flex items-center gap-2 mb-3">
                  <FileText className="h-4 w-4 text-medical-600" />
                  Reports
                </h3>
                <div className="text-center py-6 text-muted-foreground border border-dashed border-border rounded-lg">
                  <FileText className="h-8 w-8 mx-auto mb-2 opacity-30" />
                  <p className="text-sm">No reports available</p>
                  <p className="text-xs mt-1">Lab reports and diagnostics will appear here</p>
                </div>
              </div>
            </div>
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </div>
  );
}

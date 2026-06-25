'use client';

import { useEffect, useState } from 'react';
import { useAppStore } from '@/stores/app-store';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import {
  ChevronLeft,
  ChevronDown,
  ChevronUp,
  Download,
  Pill,
  User,
  Calendar,
  Clock,
  FileText,
  Sun,
  Moon,
  Sunrise,
} from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';

interface Medicine {
  name: string;
  dose: string;
  schedule: string[];
  days: number;
}

interface Prescription {
  id: string;
  appointmentId: string;
  patientId: string;
  doctorId: string;
  medicines: string;
  notes: string;
  createdAt: string;
  doctor: {
    id: string;
    department: string;
    qualification: string;
    user: { id: string; name: string; email: string; avatar: string };
  };
  appointment: {
    id: string;
    date: string;
    time: string;
    department: string;
    problem: string;
  };
}

function parseMedicines(medicinesStr: string): Medicine[] {
  try {
    const parsed = JSON.parse(medicinesStr);
    if (Array.isArray(parsed)) return parsed;
    return [];
  } catch {
    return [];
  }
}

function getScheduleIcon(schedule: string) {
  const s = schedule.toLowerCase();
  if (s.includes('morning')) return <Sunrise className="h-3.5 w-3.5 text-amber-500" />;
  if (s.includes('afternoon')) return <Sun className="h-3.5 w-3.5 text-orange-500" />;
  if (s.includes('night')) return <Moon className="h-3.5 w-3.5 text-indigo-500" />;
  return <Clock className="h-3.5 w-3.5 text-muted-foreground" />;
}

export function PatientPrescriptions() {
  const { user, navigateTo } = useAppStore();
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    fetchPrescriptions();
  }, [user?.patient?.id]);

  async function fetchPrescriptions() {
    const patientId = user?.patient?.id;
    if (!patientId) return;
    try {
      setLoading(true);
      const res = await fetch(`/api/prescriptions?patientId=${patientId}`);
      if (res.ok) {
        const data = await res.json();
        setPrescriptions(data.prescriptions || []);
      }
    } catch {
      toast.error('Failed to load prescriptions');
    } finally {
      setLoading(false);
    }
  }

  function toggleExpand(id: string) {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function handleDownload() {
    toast.info('PDF download coming soon');
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-4 py-4 sm:px-6">
        <div className="mx-auto max-w-4xl">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigateTo('patient-dashboard')}
            >
              <ChevronLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-lg font-semibold">My Prescriptions</h1>
              <p className="text-sm text-muted-foreground">
                {prescriptions.length} prescription{prescriptions.length !== 1 ? 's' : ''}
              </p>
            </div>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-4xl p-4 sm:p-6">
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-48 w-full" />
            ))}
          </div>
        ) : prescriptions.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-16 text-center">
              <Pill className="h-16 w-16 text-muted-foreground/20" />
              <h3 className="mt-4 text-lg font-medium">No Prescriptions Yet</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Your prescriptions will appear here after your appointments
              </p>
              <Button
                className="mt-4 bg-emerald-600 hover:bg-emerald-700"
                onClick={() => navigateTo('patient-book')}
              >
                Book an Appointment
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {prescriptions.map((prescription) => {
              const medicines = parseMedicines(prescription.medicines);
              const isExpanded = expandedIds.has(prescription.id);

              return (
                <Card
                  key={prescription.id}
                  className="overflow-hidden transition-shadow hover:shadow-md"
                >
                  {/* Card header - always visible */}
                  <CardHeader
                    className="cursor-pointer pb-3"
                    onClick={() => toggleExpand(prescription.id)}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-50 dark:bg-emerald-950/30">
                          <Pill className="h-5 w-5 text-emerald-600" />
                        </div>
                        <div>
                          <CardTitle className="text-base">
                            Dr. {prescription.doctor?.user?.name || 'Unknown'}
                          </CardTitle>
                          <CardDescription className="flex items-center gap-3">
                            <span className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              {prescription.appointment?.date}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {prescription.appointment?.time}
                            </span>
                          </CardDescription>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge
                          variant="outline"
                          className="border-emerald-200 text-emerald-700 dark:border-emerald-800 dark:text-emerald-400"
                        >
                          {medicines.length} medicine{medicines.length !== 1 ? 's' : ''}
                        </Badge>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          {isExpanded ? (
                            <ChevronUp className="h-4 w-4" />
                          ) : (
                            <ChevronDown className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                    </div>
                  </CardHeader>

                  {/* Card content - expandable */}
                  {isExpanded && (
                    <CardContent className="pt-0">
                      <Separator className="mb-4" />

                      {/* Department & Problem */}
                      <div className="mb-4 grid grid-cols-2 gap-3 text-sm">
                        <div className="rounded-lg border p-3">
                          <p className="text-xs text-muted-foreground">Department</p>
                          <p className="font-medium">{prescription.appointment?.department}</p>
                        </div>
                        <div className="rounded-lg border p-3">
                          <p className="text-xs text-muted-foreground">Problem</p>
                          <p className="font-medium">{prescription.appointment?.problem || '-'}</p>
                        </div>
                      </div>

                      {/* Medicines list */}
                      <div className="space-y-3">
                        <h4 className="text-sm font-semibold">Medicines</h4>
                        {medicines.length === 0 ? (
                          <p className="text-sm text-muted-foreground">No medicine details available</p>
                        ) : (
                          <div className="space-y-2">
                            {medicines.map((med, idx) => (
                              <div
                                key={idx}
                                className="rounded-lg border bg-card p-3"
                              >
                                <div className="flex items-start justify-between">
                                  <div className="flex items-center gap-2">
                                    <Pill className="h-4 w-4 text-emerald-600" />
                                    <span className="font-medium">{med.name}</span>
                                  </div>
                                  <Badge variant="secondary" className="text-xs">
                                    {med.days} day{med.days !== 1 ? 's' : ''}
                                  </Badge>
                                </div>
                                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                                  <span className="rounded bg-muted px-2 py-0.5">
                                    Dose: {med.dose}
                                  </span>
                                  {Array.isArray(med.schedule) && med.schedule.length > 0 && (
                                    <div className="flex items-center gap-1.5">
                                      {med.schedule.map((s, sIdx) => (
                                        <span
                                          key={sIdx}
                                          className="flex items-center gap-1 rounded bg-muted px-2 py-0.5"
                                        >
                                          {getScheduleIcon(s)}
                                          {s}
                                        </span>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Notes */}
                      {prescription.notes && (
                        <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50/50 p-3 dark:border-emerald-800 dark:bg-emerald-950/20">
                          <p className="flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                            <FileText className="h-3.5 w-3.5" />
                            Doctor&apos;s Notes
                          </p>
                          <p className="mt-1 text-sm">{prescription.notes}</p>
                        </div>
                      )}

                      {/* Actions */}
                      <div className="mt-4 flex items-center justify-between">
                        <p className="text-xs text-muted-foreground">
                          Prescribed on: {new Date(prescription.createdAt).toLocaleDateString()}
                        </p>
                        <Button
                          variant="outline"
                          size="sm"
                          className="gap-1.5 border-emerald-200 text-emerald-700 hover:bg-emerald-50 dark:border-emerald-800 dark:text-emerald-400 dark:hover:bg-emerald-950/30"
                          onClick={handleDownload}
                        >
                          <Download className="h-3.5 w-3.5" />
                          Download PDF
                        </Button>
                      </div>
                    </CardContent>
                  )}
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

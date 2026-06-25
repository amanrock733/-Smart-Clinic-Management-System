'use client';

import { useEffect, useState, useCallback } from 'react';
import { useAppStore } from '@/stores/app-store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Separator } from '@/components/ui/separator';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import {
  Pill,
  Plus,
  X,
  ArrowLeft,
  User,
  Clock,
  FileText,
  Stethoscope,
  CheckCircle,
  AlertCircle,
} from 'lucide-react';

interface MedicineRow {
  id: string;
  name: string;
  dose: string;
  morning: boolean;
  afternoon: boolean;
  night: boolean;
  days: number;
}

interface Appointment {
  id: string;
  patientId: string;
  doctorId: string;
  date: string;
  time: string;
  status: string;
  problem: string;
  department: string;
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

let medCounter = 0;

function createMedicineRow(partial?: Partial<MedicineRow>): MedicineRow {
  medCounter++;
  return {
    id: `med-${medCounter}`,
    name: '',
    dose: '',
    morning: false,
    afternoon: false,
    night: false,
    days: 1,
    ...partial,
  };
}

export function WritePrescription() {
  const { user, navigateTo } = useAppStore();
  const { toast } = useToast();
  const doctorId = user?.doctor?.id;
  const today = new Date().toISOString().split('T')[0];

  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [selectedAppointmentId, setSelectedAppointmentId] = useState<string>('');
  const [medicines, setMedicines] = useState<MedicineRow[]>([createMedicineRow({ name: '', dose: '', morning: true, night: true, days: 5 })]);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const selectedAppointment = appointments.find((a) => a.id === selectedAppointmentId);

  const fetchAppointments = useCallback(async () => {
    if (!doctorId) return;
    setLoading(true);
    try {
      // Fetch both pending and approved appointments for today
      const [pendingRes, approvedRes] = await Promise.all([
        fetch(`/api/appointments?doctorId=${doctorId}&status=pending`),
        fetch(`/api/appointments?doctorId=${doctorId}&status=approved`),
      ]);
      const pendingData = await pendingRes.json();
      const approvedData = await approvedRes.json();

      const pending: Appointment[] = pendingData.appointments || [];
      const approved: Appointment[] = approvedData.appointments || [];

      // Filter for today's appointments
      const todayApts = [...pending, ...approved].filter((a) => a.date === today);

      // Also filter out appointments that already have prescriptions
      const withoutPrescription = todayApts.filter((a) => !a.prescription);

      setAppointments(withoutPrescription);
    } catch {
      toast({ title: 'Error', description: 'Failed to fetch appointments', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  }, [doctorId, today, toast]);

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  const addMedicine = () => {
    setMedicines((prev) => [...prev, createMedicineRow()]);
  };

  const removeMedicine = (id: string) => {
    if (medicines.length <= 1) {
      toast({ title: 'Cannot remove', description: 'At least one medicine is required', variant: 'destructive' });
      return;
    }
    setMedicines((prev) => prev.filter((m) => m.id !== id));
  };

  const updateMedicine = (id: string, field: keyof MedicineRow, value: string | boolean | number) => {
    setMedicines((prev) =>
      prev.map((m) => (m.id === id ? { ...m, [field]: value } : m))
    );
  };

  const handleSubmit = async () => {
    if (!selectedAppointmentId) {
      toast({ title: 'Missing Selection', description: 'Please select an appointment first', variant: 'destructive' });
      return;
    }

    // Validate medicines
    const validMedicines = medicines.filter((m) => m.name.trim() && m.dose.trim());
    if (validMedicines.length === 0) {
      toast({ title: 'Missing Medicine', description: 'Please add at least one medicine with name and dose', variant: 'destructive' });
      return;
    }

    // Check at least one time slot is selected per medicine
    const incompleteMedicine = validMedicines.find((m) => !m.morning && !m.afternoon && !m.night);
    if (incompleteMedicine) {
      toast({ title: 'Missing Time', description: `Please select at least one time slot for "${incompleteMedicine.name || 'unnamed medicine'}"`, variant: 'destructive' });
      return;
    }

    setSubmitting(true);
    try {
      const patientId = selectedAppointment?.patient?.patient?.id || selectedAppointment?.patientId;

      const res = await fetch('/api/prescriptions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          appointmentId: selectedAppointmentId,
          patientId,
          doctorId,
          medicines: validMedicines.map(({ name, dose, morning, afternoon, night, days }) => ({
            name,
            dose,
            morning,
            afternoon,
            night,
            days,
          })),
          notes,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        toast({
          title: 'Prescription Created',
          description: 'Prescription has been saved successfully',
        });
        navigateTo('doctor-dashboard');
      } else {
        toast({
          title: 'Error',
          description: data.error || 'Failed to create prescription',
          variant: 'destructive',
        });
      }
    } catch {
      toast({ title: 'Error', description: 'Network error', variant: 'destructive' });
    } finally {
      setSubmitting(false);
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
          <div>
            <h1 className="text-lg sm:text-xl font-bold flex items-center gap-2">
              <Pill className="h-5 w-5 text-medical-600" />
              Write Prescription
            </h1>
            <p className="text-sm text-muted-foreground">Create a new prescription for your patient</p>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto p-4 sm:p-6 space-y-6">
        {/* Select Appointment */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <Stethoscope className="h-4 w-4 text-medical-600" />
              Select Appointment
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="animate-pulse h-10 bg-muted rounded-lg" />
            ) : appointments.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <AlertCircle className="h-10 w-10 mx-auto mb-2 opacity-30" />
                <p className="font-medium">No pending appointments</p>
                <p className="text-sm mt-1">All today&apos;s appointments have prescriptions or none are scheduled</p>
              </div>
            ) : (
              <Select value={selectedAppointmentId} onValueChange={setSelectedAppointmentId}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Choose an appointment..." />
                </SelectTrigger>
                <SelectContent>
                  {appointments
                    .sort((a, b) => a.time.localeCompare(b.time))
                    .map((apt) => (
                    <SelectItem key={apt.id} value={apt.id}>
                      <span className="flex items-center gap-2">
                        <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                        {apt.time} - {apt.patient?.name || 'Patient'} ({apt.problem})
                        <Badge variant="outline" className="text-xs ml-1">{apt.status}</Badge>
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </CardContent>
        </Card>

        {/* Patient Info Card */}
        {selectedAppointment && (
          <Card className="border-medical-500/20">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <User className="h-4 w-4 text-medical-600" />
                Patient Information
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground font-medium">Name</p>
                  <p className="text-sm font-semibold mt-0.5">{selectedAppointment.patient?.name}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground font-medium">Age / Gender</p>
                  <p className="text-sm font-semibold mt-0.5">
                    {selectedAppointment.patient?.patient?.age || 'N/A'} yrs / {selectedAppointment.patient?.patient?.gender || 'N/A'}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground font-medium">Blood Group</p>
                  <p className="text-sm font-semibold mt-0.5">{selectedAppointment.patient?.patient?.bloodGroup || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground font-medium">Problem</p>
                  <p className="text-sm font-semibold mt-0.5">{selectedAppointment.problem}</p>
                </div>
                {selectedAppointment.patient?.patient?.allergies && selectedAppointment.patient.patient.allergies !== 'None' && (
                  <div className="col-span-2 sm:col-span-4">
                    <Badge variant="outline" className="bg-red-500/10 text-red-600 border-red-500/20 text-xs">
                      <AlertCircle className="h-3 w-3 mr-1" />
                      Allergies: {selectedAppointment.patient.patient.allergies}
                    </Badge>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Medicine Form */}
        {selectedAppointment && (
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Pill className="h-4 w-4 text-medical-600" />
                  Medicines
                </CardTitle>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={addMedicine}
                  className="border-medical-500/30 text-medical-600 hover:bg-medical-500/5"
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Add Medicine
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {medicines.map((med, index) => (
                <div key={med.id} className="relative">
                  {index > 0 && <Separator className="mb-4" />}
                  <div className="flex items-start gap-2">
                    <div className="flex-1 space-y-3">
                      {/* Medicine name and dose row */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                          <Label className="text-xs font-medium">Medicine Name</Label>
                          <Input
                            placeholder={index === 0 ? 'e.g., Paracetamol' : 'Medicine name'}
                            value={med.name}
                            onChange={(e) => updateMedicine(med.id, 'name', e.target.value)}
                            className="text-sm"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-xs font-medium">Dose</Label>
                          <Input
                            placeholder={index === 0 ? 'e.g., 500mg' : 'e.g., 250mg'}
                            value={med.dose}
                            onChange={(e) => updateMedicine(med.id, 'dose', e.target.value)}
                            className="text-sm"
                          />
                        </div>
                      </div>

                      {/* Timing checkboxes and days */}
                      <div className="flex flex-wrap items-center gap-4 sm:gap-6">
                        <div className="flex items-center gap-2">
                          <Checkbox
                            id={`morning-${med.id}`}
                            checked={med.morning}
                            onCheckedChange={(checked) => updateMedicine(med.id, 'morning', !!checked)}
                          />
                          <Label htmlFor={`morning-${med.id}`} className="text-xs font-medium cursor-pointer">
                            Morning
                          </Label>
                        </div>
                        <div className="flex items-center gap-2">
                          <Checkbox
                            id={`afternoon-${med.id}`}
                            checked={med.afternoon}
                            onCheckedChange={(checked) => updateMedicine(med.id, 'afternoon', !!checked)}
                          />
                          <Label htmlFor={`afternoon-${med.id}`} className="text-xs font-medium cursor-pointer">
                            Afternoon
                          </Label>
                        </div>
                        <div className="flex items-center gap-2">
                          <Checkbox
                            id={`night-${med.id}`}
                            checked={med.night}
                            onCheckedChange={(checked) => updateMedicine(med.id, 'night', !!checked)}
                          />
                          <Label htmlFor={`night-${med.id}`} className="text-xs font-medium cursor-pointer">
                            Night
                          </Label>
                        </div>
                        <div className="flex items-center gap-2">
                          <Label className="text-xs font-medium whitespace-nowrap">Days</Label>
                          <Input
                            type="number"
                            min={1}
                            max={90}
                            value={med.days}
                            onChange={(e) => updateMedicine(med.id, 'days', parseInt(e.target.value) || 1)}
                            className="w-16 text-sm text-center"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Remove button */}
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 shrink-0 text-muted-foreground hover:text-red-600"
                      onClick={() => removeMedicine(med.id)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Notes */}
        {selectedAppointment && (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <FileText className="h-4 w-4 text-medical-600" />
                Notes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                placeholder="Additional notes or instructions for the patient..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="min-h-[100px] text-sm"
              />
            </CardContent>
          </Card>
        )}

        {/* Submit */}
        {selectedAppointment && (
          <div className="flex items-center justify-end gap-3 pb-6">
            <Button
              variant="outline"
              onClick={() => navigateTo('doctor-dashboard')}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={submitting}
              className="bg-medical-600 hover:bg-medical-700 text-white min-w-[140px]"
            >
              {submitting ? (
                <>
                  <span className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full mr-2" />
                  Saving...
                </>
              ) : (
                <>
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Save Prescription
                </>
              )}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

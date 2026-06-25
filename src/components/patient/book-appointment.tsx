'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAppStore } from '@/stores/app-store';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Progress } from '@/components/ui/progress';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Stethoscope,
  CalendarIcon,
  Clock,
  User,
  ChevronLeft,
  ChevronRight,
  Check,
  Heart,
  Eye,
  Sparkles,
  Baby,
  Smile,
  Search,
  Star,
  AlertCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';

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
  user: { id: string; name: string; email: string; avatar: string };
}

const departments = [
  { name: 'General', icon: Stethoscope, color: 'text-emerald-600', bg: 'bg-emerald-50 dark:bg-emerald-950/30' },
  { name: 'Dentist', icon: Smile, color: 'text-teal-600', bg: 'bg-teal-50 dark:bg-teal-950/30' },
  { name: 'Cardiologist', icon: Heart, color: 'text-red-600', bg: 'bg-red-50 dark:bg-red-950/30' },
  { name: 'Eye Specialist', icon: Eye, color: 'text-cyan-600', bg: 'bg-cyan-50 dark:bg-cyan-950/30' },
  { name: 'Orthopedic', icon: Sparkles, color: 'text-amber-600', bg: 'bg-amber-50 dark:bg-amber-950/30' },
  { name: 'Pediatrics', icon: Baby, color: 'text-pink-600', bg: 'bg-pink-50 dark:bg-pink-950/30' },
];

const quickProblems = [
  'Headache',
  'Fever',
  'Stomach Pain',
  'Back Pain',
  'Cold & Cough',
  'Skin Rash',
  'Eye Irritation',
  'Dental Pain',
];

const timeSlots = (() => {
  const slots: string[] = [];
  for (let h = 9; h <= 17; h++) {
    slots.push(`${h}:00`);
    if (h < 17) slots.push(`${h}:30`);
  }
  return slots;
})();

const stepLabels = ['Department', 'Doctor', 'Date', 'Time', 'Reason'];

export function BookAppointment() {
  const { user, navigateTo } = useAppStore();
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [selectedTime, setSelectedTime] = useState('');
  const [problem, setSelectedProblem] = useState('');
  const [quickProblemsSelected, setQuickProblemsSelected] = useState<string[]>([]);

  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [doctorsLoading, setDoctorsLoading] = useState(false);
  const [bookedSlots, setBookedSlots] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  // Fetch doctors
  useEffect(() => {
    fetchDoctors();
  }, []);

  async function fetchDoctors() {
    try {
      setDoctorsLoading(true);
      const res = await fetch('/api/doctors');
      if (res.ok) {
        const data = await res.json();
        setDoctors(data.doctors || []);
      }
    } catch {
      toast.error('Failed to load doctors');
    } finally {
      setDoctorsLoading(false);
    }
  }

  // Fetch booked slots when doctor and date are selected
  const fetchBookedSlots = useCallback(async () => {
    if (!selectedDoctor || !selectedDate) return;
    try {
      const dateStr = format(selectedDate, 'yyyy-MM-dd');
      const res = await fetch(
        `/api/appointments?doctorId=${selectedDoctor.id}&status=pending`
      );
      if (res.ok) {
        const data = await res.json();
        const slots: string[] = [];
        const appointments = data.appointments || [];
        for (const apt of appointments) {
          if (apt.date === dateStr) {
            slots.push(apt.time);
          }
        }
        // Also fetch approved
        const res2 = await fetch(
          `/api/appointments?doctorId=${selectedDoctor.id}&status=approved`
        );
        if (res2.ok) {
          const data2 = await res2.json();
          for (const apt of data2.appointments || []) {
            if (apt.date === dateStr) {
              slots.push(apt.time);
            }
          }
        }
        setBookedSlots(slots);
      }
    } catch {
      // silently fail
    }
  }, [selectedDoctor, selectedDate]);

  useEffect(() => {
    fetchBookedSlots();
  }, [fetchBookedSlots]);

  const filteredDoctors = doctors.filter((d) => d.department === selectedDepartment);

  function canProceed(): boolean {
    switch (currentStep) {
      case 1:
        return selectedDepartment !== '';
      case 2:
        return selectedDoctor !== null;
      case 3:
        return selectedDate !== undefined;
      case 4:
        return selectedTime !== '';
      case 5:
        return problem.trim() !== '' || quickProblemsSelected.length > 0;
      default:
        return false;
    }
  }

  function handleNext() {
    if (currentStep < 5) setCurrentStep(currentStep + 1);
  }

  function handleBack() {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  }

  function toggleQuickProblem(p: string) {
    setQuickProblemsSelected((prev) =>
      prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p]
    );
  }

  function getFullProblem(): string {
    const parts = [...quickProblemsSelected];
    if (problem.trim()) parts.push(problem.trim());
    return parts.join(', ');
  }

  async function handleSubmit() {
    if (!user?.id || !selectedDoctor || !selectedDate || !selectedTime) return;

    try {
      setSubmitting(true);
      const res = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: user.id,
          doctorId: selectedDoctor.id,
          date: format(selectedDate, 'yyyy-MM-dd'),
          time: selectedTime,
          problem: getFullProblem(),
          department: selectedDepartment,
        }),
      });

      if (res.ok) {
        setShowSuccess(true);
      } else {
        const data = await res.json();
        toast.error(data.error || 'Failed to book appointment');
      }
    } catch {
      toast.error('Something went wrong');
    } finally {
      setSubmitting(false);
    }
  }

  function renderStars(rating: number) {
    return (
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((s) => (
          <Star
            key={s}
            className={`h-3.5 w-3.5 ${
              s <= Math.round(rating) ? 'fill-amber-400 text-amber-400' : 'text-gray-300'
            }`}
          />
        ))}
        <span className="ml-1 text-xs text-muted-foreground">({rating.toFixed(1)})</span>
      </div>
    );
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
              <h1 className="text-lg font-semibold">Book Appointment</h1>
              <p className="text-sm text-muted-foreground">
                Step {currentStep} of 5 — {stepLabels[currentStep - 1]}
              </p>
            </div>
          </div>
          {/* Progress bar */}
          <div className="mt-3">
            <Progress value={(currentStep / 5) * 100} className="h-2" />
          </div>
          {/* Step indicators */}
          <div className="mt-2 flex justify-between">
            {stepLabels.map((label, idx) => (
              <div key={label} className="flex flex-col items-center">
                <div
                  className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-medium transition-colors ${
                    idx + 1 < currentStep
                      ? 'bg-emerald-600 text-white'
                      : idx + 1 === currentStep
                        ? 'bg-emerald-100 text-emerald-700 ring-2 ring-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400'
                        : 'bg-muted text-muted-foreground'
                  }`}
                >
                  {idx + 1 < currentStep ? <Check className="h-3.5 w-3.5" /> : idx + 1}
                </div>
                <span className="mt-1 hidden text-[10px] text-muted-foreground sm:block">
                  {label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </header>

      {/* Step content */}
      <div className="mx-auto max-w-4xl p-4 sm:p-6">
        {/* Step 1: Choose Department */}
        {currentStep === 1 && (
          <div className="space-y-4">
            <div>
              <h2 className="text-xl font-semibold">Choose Department</h2>
              <p className="text-sm text-muted-foreground">Select the department for your appointment</p>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {departments.map((dept) => {
                const Icon = dept.icon;
                const isSelected = selectedDepartment === dept.name;
                return (
                  <Card
                    key={dept.name}
                    className={`cursor-pointer transition-all hover:shadow-md ${
                      isSelected
                        ? 'border-emerald-500 ring-2 ring-emerald-500/20'
                        : 'hover:border-emerald-200 dark:hover:border-emerald-800'
                    }`}
                    onClick={() => {
                      setSelectedDepartment(dept.name);
                      setSelectedDoctor(null);
                    }}
                  >
                    <CardContent className="flex flex-col items-center gap-2 p-4 text-center">
                      <div className={`rounded-lg p-3 ${dept.bg}`}>
                        <Icon className={`h-6 w-6 ${dept.color}`} />
                      </div>
                      <span className="text-sm font-medium">{dept.name}</span>
                      {isSelected && (
                        <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-900 dark:text-emerald-300">
                          Selected
                        </Badge>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        )}

        {/* Step 2: Choose Doctor */}
        {currentStep === 2 && (
          <div className="space-y-4">
            <div>
              <h2 className="text-xl font-semibold">Choose Doctor</h2>
              <p className="text-sm text-muted-foreground">
                {filteredDoctors.length} doctor{filteredDoctors.length !== 1 ? 's' : ''} available in {selectedDepartment}
              </p>
            </div>
            {doctorsLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-32 w-full" />
                ))}
              </div>
            ) : filteredDoctors.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center py-12 text-center">
                  <AlertCircle className="h-12 w-12 text-muted-foreground/30" />
                  <p className="mt-3 text-muted-foreground">No doctors available in this department</p>
                  <Button variant="outline" size="sm" className="mt-3" onClick={handleBack}>
                    Choose Another Department
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {filteredDoctors.map((doctor) => {
                  const isSelected = selectedDoctor?.id === doctor.id;
                  return (
                    <Card
                      key={doctor.id}
                      className={`cursor-pointer transition-all hover:shadow-md ${
                        isSelected
                          ? 'border-emerald-500 ring-2 ring-emerald-500/20'
                          : 'hover:border-emerald-200 dark:hover:border-emerald-800'
                      }`}
                      onClick={() => setSelectedDoctor(doctor)}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-50 dark:bg-emerald-950/30">
                            <User className="h-6 w-6 text-emerald-600" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="font-semibold">Dr. {doctor.user?.name}</p>
                            <p className="text-xs text-muted-foreground">{doctor.qualification}</p>
                            <div className="mt-1">{renderStars(doctor.rating)}</div>
                            <div className="mt-2 flex flex-wrap gap-2 text-xs text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                {doctor.experience} yrs exp
                              </span>
                              <span className="flex items-center gap-1 font-medium text-emerald-600">
                                ${doctor.fees}
                              </span>
                            </div>
                            <p className="mt-1 text-xs text-muted-foreground">{doctor.availability}</p>
                          </div>
                        </div>
                        {isSelected && (
                          <div className="mt-3 flex justify-end">
                            <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-900 dark:text-emerald-300">
                              <Check className="mr-1 h-3 w-3" />
                              Selected
                            </Badge>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Step 3: Choose Date */}
        {currentStep === 3 && (
          <div className="space-y-4">
            <div>
              <h2 className="text-xl font-semibold">Choose Date</h2>
              <p className="text-sm text-muted-foreground">
                Select a date for your appointment with Dr. {selectedDoctor?.user?.name}
              </p>
            </div>
            <Card>
              <CardContent className="flex justify-center p-4 sm:p-6">
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={setSelectedDate}
                  disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                  className="rounded-md"
                />
              </CardContent>
            </Card>
            {selectedDate && (
              <p className="text-center text-sm text-muted-foreground">
                Selected:{' '}
                <span className="font-medium text-foreground">
                  {format(selectedDate, 'EEEE, MMMM d, yyyy')}
                </span>
              </p>
            )}
          </div>
        )}

        {/* Step 4: Choose Time */}
        {currentStep === 4 && (
          <div className="space-y-4">
            <div>
              <h2 className="text-xl font-semibold">Choose Time</h2>
              <p className="text-sm text-muted-foreground">
                Available time slots for {selectedDate && format(selectedDate, 'EEEE, MMMM d')}
              </p>
            </div>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
              {timeSlots.map((slot) => {
                const isBooked = bookedSlots.includes(slot);
                const isSelected = selectedTime === slot;
                return (
                  <Button
                    key={slot}
                    variant={isSelected ? 'default' : 'outline'}
                    disabled={isBooked}
                    className={`h-12 ${
                      isSelected
                        ? 'bg-emerald-600 hover:bg-emerald-700'
                        : isBooked
                          ? 'opacity-40'
                          : 'hover:border-emerald-200 hover:text-emerald-700 dark:hover:border-emerald-800 dark:hover:text-emerald-400'
                    }`}
                    onClick={() => setSelectedTime(slot)}
                  >
                    <Clock className="mr-1.5 h-3.5 w-3.5" />
                    {slot}
                  </Button>
                );
              })}
            </div>
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <div className="flex items-center gap-1.5">
                <div className="h-3 w-3 rounded border border-emerald-500 bg-emerald-600" />
                Selected
              </div>
              <div className="flex items-center gap-1.5">
                <div className="h-3 w-3 rounded border bg-muted opacity-40" />
                Booked
              </div>
            </div>
          </div>
        )}

        {/* Step 5: Reason */}
        {currentStep === 5 && (
          <div className="space-y-4">
            <div>
              <h2 className="text-xl font-semibold">Describe Your Problem</h2>
              <p className="text-sm text-muted-foreground">Tell the doctor about your condition</p>
            </div>

            {/* Quick select chips */}
            <div>
              <Label className="text-sm">Quick Select</Label>
              <div className="mt-2 flex flex-wrap gap-2">
                {quickProblems.map((p) => {
                  const isSelected = quickProblemsSelected.includes(p);
                  return (
                    <Button
                      key={p}
                      variant={isSelected ? 'default' : 'outline'}
                      size="sm"
                      className={`${
                        isSelected
                          ? 'bg-emerald-600 hover:bg-emerald-700'
                          : 'hover:border-emerald-200 hover:text-emerald-700 dark:hover:border-emerald-800 dark:hover:text-emerald-400'
                      }`}
                      onClick={() => toggleQuickProblem(p)}
                    >
                      {isSelected && <Check className="mr-1 h-3 w-3" />}
                      {p}
                    </Button>
                  );
                })}
              </div>
            </div>

            {/* Additional description */}
            <div>
              <Label htmlFor="problem">Additional Details</Label>
              <Textarea
                id="problem"
                placeholder="Describe your symptoms or reason for visit..."
                value={problem}
                onChange={(e) => setSelectedProblem(e.target.value)}
                className="mt-1.5 min-h-24"
              />
            </div>

            {/* Summary */}
            <Card className="border-emerald-200 bg-emerald-50/50 dark:border-emerald-800 dark:bg-emerald-950/20">
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Appointment Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Department:</span>
                  <span className="font-medium">{selectedDepartment}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Doctor:</span>
                  <span className="font-medium">Dr. {selectedDoctor?.user?.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Date:</span>
                  <span className="font-medium">
                    {selectedDate && format(selectedDate, 'MMMM d, yyyy')}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Time:</span>
                  <span className="font-medium">{selectedTime}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Fee:</span>
                  <span className="font-medium">${selectedDoctor?.fees}</span>
                </div>
                {(quickProblemsSelected.length > 0 || problem.trim()) && (
                  <div className="flex justify-between gap-4">
                    <span className="shrink-0 text-muted-foreground">Reason:</span>
                    <span className="text-right font-medium">{getFullProblem()}</span>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {/* Navigation buttons */}
        <div className="mt-8 flex items-center justify-between">
          <Button
            variant="outline"
            onClick={handleBack}
            disabled={currentStep === 1}
            className="gap-2"
          >
            <ChevronLeft className="h-4 w-4" />
            Back
          </Button>
          {currentStep < 5 ? (
            <Button
              onClick={handleNext}
              disabled={!canProceed()}
              className="gap-2 bg-emerald-600 hover:bg-emerald-700"
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </Button>
          ) : (
            <Button
              onClick={handleSubmit}
              disabled={!canProceed() || submitting}
              className="gap-2 bg-emerald-600 hover:bg-emerald-700"
            >
              {submitting ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  Booking...
                </>
              ) : (
                <>
                  <Check className="h-4 w-4" />
                  Confirm Appointment
                </>
              )}
            </Button>
          )}
        </div>
      </div>

      {/* Success Dialog */}
      <Dialog open={showSuccess} onOpenChange={setShowSuccess}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-900">
              <Check className="h-8 w-8 text-emerald-600" />
            </div>
            <DialogTitle className="text-center">Appointment Booked!</DialogTitle>
            <DialogDescription className="text-center">
              Your appointment with Dr. {selectedDoctor?.user?.name} on{' '}
              {selectedDate && format(selectedDate, 'MMMM d, yyyy')} at {selectedTime} has been
              booked successfully.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex-col gap-2 sm:flex-col">
            <Button
              className="w-full bg-emerald-600 hover:bg-emerald-700"
              onClick={() => {
                setShowSuccess(false);
                navigateTo('patient-appointments');
              }}
            >
              View My Appointments
            </Button>
            <Button
              variant="outline"
              className="w-full"
              onClick={() => {
                setShowSuccess(false);
                setCurrentStep(1);
                setSelectedDepartment('');
                setSelectedDoctor(null);
                setSelectedDate(undefined);
                setSelectedTime('');
                setSelectedProblem('');
                setQuickProblemsSelected([]);
              }}
            >
              Book Another
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

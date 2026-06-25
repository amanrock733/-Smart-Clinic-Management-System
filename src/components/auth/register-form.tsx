'use client';

import { useState } from 'react';
import { useAppStore } from '@/stores/app-store';
import { toast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Separator } from '@/components/ui/separator';
import { Mail, Lock, Eye, EyeOff, User, Phone, ArrowLeft, Loader2, Heart, Activity, Stethoscope, Shield } from 'lucide-react';

export function RegisterForm() {
  const { navigateTo, login } = useAppStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [role, setRole] = useState<'patient' | 'doctor'>('patient');
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const validate = (): string | null => {
    if (!name || !email || !password || !phone) {
      return 'Please fill in all fields';
    }
    if (password.length < 6) {
      return 'Password must be at least 6 characters';
    }
    if (password !== confirmPassword) {
      return 'Passwords do not match';
    }
    if (!agreeTerms) {
      return 'You must agree to the Terms & Conditions';
    }
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, password, role }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Registration failed');
        return;
      }

      login(data.user, data.token);

      toast({
        title: 'Account Created!',
        description: `Welcome to MediCare Pro, ${data.user.name}`,
      });

      if (role === 'doctor') {
        navigateTo('doctor-dashboard');
      } else {
        navigateTo('patient-dashboard');
      }
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center p-4 overflow-hidden bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
      {/* Background decorations */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-32 -right-24 w-96 h-96 bg-teal-200/30 rounded-full blur-3xl" />
        <div className="absolute -bottom-24 -left-24 w-[500px] h-[500px] bg-emerald-200/30 rounded-full blur-3xl" />
        <div className="absolute top-1/3 left-1/4 w-64 h-64 bg-cyan-200/20 rounded-full blur-3xl" />
        {/* Medical icon decorations */}
        <Heart className="absolute top-16 right-[15%] w-8 h-8 text-emerald-300/40 -rotate-12" />
        <Activity className="absolute top-1/3 left-[8%] w-10 h-10 text-teal-300/40 rotate-12" />
        <Stethoscope className="absolute bottom-28 right-[18%] w-9 h-9 text-cyan-300/40 rotate-6" />
        <Shield className="absolute bottom-40 left-[12%] w-8 h-8 text-emerald-300/30 -rotate-6" />
        <Heart className="absolute top-[55%] right-[8%] w-6 h-6 text-teal-300/30 rotate-45" />
      </div>

      <div className="relative w-full max-w-md animate-in fade-in zoom-in-95 duration-500">
        {/* Back to Home */}
        <button
          onClick={() => navigateTo('landing')}
          className="inline-flex items-center gap-1.5 text-sm text-emerald-700 hover:text-emerald-900 mb-6 transition-colors group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
          Back to Home
        </button>

        <Card className="border-emerald-100/50 shadow-xl shadow-emerald-900/5 backdrop-blur-sm bg-white/80">
          <CardHeader className="text-center pb-2">
            {/* Logo */}
            <div className="mx-auto mb-3 flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 shadow-lg shadow-emerald-500/25">
              <Heart className="w-7 h-7 text-white fill-white/30" />
            </div>
            <CardTitle className="text-2xl font-bold bg-gradient-to-r from-emerald-700 to-teal-600 bg-clip-text text-transparent">
              Create Account
            </CardTitle>
            <CardDescription className="text-emerald-700/60">
              Join MediCare Pro today
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="p-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">
                  {error}
                </div>
              )}

              {/* Full Name */}
              <div className="space-y-2">
                <Label htmlFor="name" className="text-emerald-900 font-medium">
                  Full Name
                </Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-400" />
                  <Input
                    id="name"
                    type="text"
                    placeholder="John Doe"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="pl-10 border-emerald-200 focus-visible:border-emerald-500 focus-visible:ring-emerald-500/20 h-10"
                    disabled={isLoading}
                  />
                </div>
              </div>

              {/* Email */}
              <div className="space-y-2">
                <Label htmlFor="email" className="text-emerald-900 font-medium">
                  Email Address
                </Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-400" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10 border-emerald-200 focus-visible:border-emerald-500 focus-visible:ring-emerald-500/20 h-10"
                    disabled={isLoading}
                  />
                </div>
              </div>

              {/* Phone */}
              <div className="space-y-2">
                <Label htmlFor="phone" className="text-emerald-900 font-medium">
                  Phone Number
                </Label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-400" />
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="+91 98765 43210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="pl-10 border-emerald-200 focus-visible:border-emerald-500 focus-visible:ring-emerald-500/20 h-10"
                    disabled={isLoading}
                  />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-2">
                <Label htmlFor="password" className="text-emerald-900 font-medium">
                  Password
                </Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-400" />
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Min. 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-10 pr-10 border-emerald-200 focus-visible:border-emerald-500 focus-visible:ring-emerald-500/20 h-10"
                    disabled={isLoading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-emerald-400 hover:text-emerald-600 transition-colors"
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Confirm Password */}
              <div className="space-y-2">
                <Label htmlFor="confirmPassword" className="text-emerald-900 font-medium">
                  Confirm Password
                </Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-400" />
                  <Input
                    id="confirmPassword"
                    type={showConfirmPassword ? 'text' : 'password'}
                    placeholder="Re-enter your password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="pl-10 pr-10 border-emerald-200 focus-visible:border-emerald-500 focus-visible:ring-emerald-500/20 h-10"
                    disabled={isLoading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-emerald-400 hover:text-emerald-600 transition-colors"
                    tabIndex={-1}
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Role Selection */}
              <div className="space-y-2">
                <Label className="text-emerald-900 font-medium">I am a</Label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setRole('patient')}
                    className={`
                      relative flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all duration-200
                      ${role === 'patient'
                        ? 'border-emerald-500 bg-emerald-50 shadow-md shadow-emerald-500/10'
                        : 'border-emerald-100 bg-white hover:border-emerald-300 hover:bg-emerald-50/50'
                      }
                    `}
                  >
                    <User className={`w-6 h-6 ${role === 'patient' ? 'text-emerald-600' : 'text-emerald-400'}`} />
                    <span className={`text-sm font-semibold ${role === 'patient' ? 'text-emerald-700' : 'text-emerald-500'}`}>
                      Patient
                    </span>
                    {role === 'patient' && (
                      <div className="absolute top-2 right-2 w-2.5 h-2.5 rounded-full bg-emerald-500" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setRole('doctor')}
                    className={`
                      relative flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all duration-200
                      ${role === 'doctor'
                        ? 'border-teal-500 bg-teal-50 shadow-md shadow-teal-500/10'
                        : 'border-emerald-100 bg-white hover:border-teal-300 hover:bg-teal-50/50'
                      }
                    `}
                  >
                    <Stethoscope className={`w-6 h-6 ${role === 'doctor' ? 'text-teal-600' : 'text-emerald-400'}`} />
                    <span className={`text-sm font-semibold ${role === 'doctor' ? 'text-teal-700' : 'text-emerald-500'}`}>
                      Doctor
                    </span>
                    {role === 'doctor' && (
                      <div className="absolute top-2 right-2 w-2.5 h-2.5 rounded-full bg-teal-500" />
                    )}
                  </button>
                </div>
              </div>

              {/* Terms & Conditions */}
              <div className="flex items-start gap-2">
                <Checkbox
                  id="terms"
                  checked={agreeTerms}
                  onCheckedChange={(checked) => setAgreeTerms(checked === true)}
                  className="mt-0.5 data-[state=checked]:bg-emerald-600 data-[state=checked]:border-emerald-600"
                />
                <Label htmlFor="terms" className="text-sm text-emerald-800 cursor-pointer leading-relaxed">
                  I agree to the{' '}
                  <span className="text-emerald-600 font-medium hover:underline cursor-pointer">
                    Terms & Conditions
                  </span>{' '}
                  and{' '}
                  <span className="text-emerald-600 font-medium hover:underline cursor-pointer">
                    Privacy Policy
                  </span>
                </Label>
              </div>

              {/* Register Button */}
              <Button
                type="submit"
                disabled={isLoading}
                className="w-full h-10 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-lg shadow-emerald-500/25 transition-all hover:shadow-emerald-500/40"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Creating Account...
                  </>
                ) : (
                  'Create Account'
                )}
              </Button>
            </form>
          </CardContent>

          <Separator className="bg-emerald-100" />

          <CardFooter className="flex-col gap-2 pt-4">
            <p className="text-sm text-emerald-800/70">
              Already have an account?{' '}
              <button
                onClick={() => navigateTo('login')}
                className="text-emerald-600 font-semibold hover:text-emerald-800 hover:underline transition-colors"
              >
                Login
              </button>
            </p>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}

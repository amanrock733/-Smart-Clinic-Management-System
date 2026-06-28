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
import { Mail, Lock, Eye, EyeOff, ArrowLeft, Loader2, Heart, Activity, Stethoscope } from 'lucide-react';

export function LoginForm() {
  const { navigateTo, login } = useAppStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isDemoPatientLoading, setIsDemoPatientLoading] = useState(false);
  const [isDemoDoctorLoading, setIsDemoDoctorLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Please fill in all fields');
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Login failed');
        return;
      }

      login(data.user, data.token);

      toast({
        title: 'Welcome back!',
        description: `Logged in as ${data.user.name}`,
      });

      const role = data.user.role;
      if (role === 'admin') {
        navigateTo('admin-dashboard');
      } else if (role === 'doctor') {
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

  const handleDemoLogin = async (role: 'patient' | 'doctor') => {
    setError('');
    if (role === 'doctor') {
      setIsDemoDoctorLoading(true);
    } else {
      setIsDemoPatientLoading(true);
    }

    try {
      const res = await fetch('/api/auth/demo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Demo Login failed');
        return;
      }

      login(data.user, data.token);

      toast({
        title: 'Demo Mode Active',
        description: `Logged in as ${data.user.name}`,
      });

      const userRole = data.user.role;
      if (userRole === 'admin') {
        navigateTo('admin-dashboard');
      } else if (userRole === 'doctor') {
        navigateTo('doctor-dashboard');
      } else {
        navigateTo('patient-dashboard');
      }
    } catch {
      setError('Something went wrong with Demo Login.');
    } finally {
      if (role === 'doctor') {
        setIsDemoDoctorLoading(false);
      } else {
        setIsDemoPatientLoading(false);
      }
    }
  };

  const handleForgotPassword = () => {
    toast({
      title: 'Password Reset',
      description: 'Password reset link sent to your email',
    });
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center p-4 overflow-hidden bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
      {/* Background decorations */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-emerald-200/30 rounded-full blur-3xl" />
        <div className="absolute -bottom-32 -right-32 w-[500px] h-[500px] bg-teal-200/30 rounded-full blur-3xl" />
        <div className="absolute top-1/4 right-1/4 w-64 h-64 bg-cyan-200/20 rounded-full blur-3xl" />
        {/* Medical icon decorations */}
        <Heart className="absolute top-20 left-[15%] w-8 h-8 text-emerald-300/40 rotate-12" />
        <Activity className="absolute top-1/3 right-[10%] w-10 h-10 text-teal-300/40 -rotate-12" />
        <Stethoscope className="absolute bottom-32 left-[20%] w-9 h-9 text-cyan-300/40 rotate-6" />
        <Heart className="absolute bottom-20 right-[25%] w-7 h-7 text-emerald-300/30 -rotate-6" />
        <Activity className="absolute top-[60%] left-[8%] w-6 h-6 text-teal-300/30 rotate-45" />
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
              Welcome Back
            </CardTitle>
            <CardDescription className="text-emerald-700/60">
              Sign in to MediCare Pro
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="p-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">
                  {error}
                </div>
              )}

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
                    placeholder="Enter your password"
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

              {/* Remember Me & Forgot Password */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="remember"
                    checked={rememberMe}
                    onCheckedChange={(checked) => setRememberMe(checked === true)}
                    className="data-[state=checked]:bg-emerald-600 data-[state=checked]:border-emerald-600"
                  />
                  <Label htmlFor="remember" className="text-sm text-emerald-800 cursor-pointer">
                    Remember Me
                  </Label>
                </div>
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  className="text-sm text-emerald-600 hover:text-emerald-800 transition-colors hover:underline"
                >
                  Forgot Password?
                </button>
              </div>

              {/* Login Button */}
              <Button
                type="submit"
                disabled={isLoading}
                className="w-full h-10 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-lg shadow-emerald-500/25 transition-all hover:shadow-emerald-500/40"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Signing In...
                  </>
                ) : (
                  'Sign In'
                )}
              </Button>
            </form>
          </CardContent>

          <Separator className="bg-emerald-100" />

          <CardFooter className="flex-col gap-3 pt-4">
            <p className="text-sm text-emerald-800/70">
              Don&apos;t have an account?{' '}
              <button
                onClick={() => navigateTo('register')}
                className="text-emerald-600 font-semibold hover:text-emerald-800 hover:underline transition-colors"
              >
                Register
              </button>
            </p>

            {/* Demo credentials hint */}
            <div className="w-full space-y-2 mt-2">
              <div className="grid grid-cols-2 gap-2">
                <Button
                  type="button"
                  variant="outline"
                  className="w-full border-emerald-200 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800 transition-all"
                  onClick={() => handleDemoLogin('patient')}
                  disabled={isDemoPatientLoading || isDemoDoctorLoading || isLoading}
                >
                  {isDemoPatientLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Loading...
                    </>
                  ) : (
                    'Demo as Patient'
                  )}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full border-teal-200 text-teal-700 hover:bg-teal-50 hover:text-teal-800 transition-all"
                  onClick={() => handleDemoLogin('doctor')}
                  disabled={isDemoPatientLoading || isDemoDoctorLoading || isLoading}
                >
                  {isDemoDoctorLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Loading...
                    </>
                  ) : (
                    'Demo as Doctor'
                  )}
                </Button>
              </div>
              <div className="w-full p-3 rounded-lg bg-emerald-50/80 border border-emerald-100">
                <p className="text-xs text-emerald-700/70 text-center">
                  <span className="font-semibold text-emerald-700">Manual Demo:</span>{' '}
                  aman@medicare.com or sharma@medicare.com
                </p>
              </div>
            </div>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}

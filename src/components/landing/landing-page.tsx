'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, useInView, AnimatePresence } from 'framer-motion';
import { useRef } from 'react';
import { useAppStore } from '@/stores/app-store';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from '@/components/ui/accordion';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet';
import {
  Heart,
  Menu,
  Moon,
  Sun,
  Phone,
  CalendarCheck,
  Users,
  Shield,
  Cpu,
  Stethoscope,
  Headphones,
  Syringe,
  ScanEye,
  HeartPulse,
  Bone,
  Baby,
  Star,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Mail,
  Clock,
  Facebook,
  Twitter,
  Instagram,
  Linkedin,
  ArrowRight,
  Activity,
  Thermometer,
  Pill,
  Ambulance,
  Quote,
  Send,
  CheckCircle2,
  PhoneCall,
} from 'lucide-react';

/* ------------------------------------------------------------------ */
/*  Animation helpers                                                  */
/* ------------------------------------------------------------------ */

function FadeInWhenVisible({
  children,
  className,
  delay = 0,
  direction = 'up',
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  direction?: 'up' | 'down' | 'left' | 'right';
}) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-60px' });

  const directionOffset = {
    up: { y: 40 },
    down: { y: -40 },
    left: { x: 40 },
    right: { x: -40 },
  };

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, ...directionOffset[direction] }}
      animate={isInView ? { opacity: 1, x: 0, y: 0 } : { opacity: 0, ...directionOffset[direction] }}
      transition={{ duration: 0.6, delay, ease: 'easeOut' }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Section heading                                                    */
/* ------------------------------------------------------------------ */

function SectionHeading({
  title,
  subtitle,
  light = false,
}: {
  title: string;
  subtitle: string;
  light?: boolean;
}) {
  return (
    <div className="text-center mb-12 md:mb-16">
      <FadeInWhenVisible>
        <Badge
          variant="secondary"
          className={`mb-4 px-4 py-1.5 text-sm font-medium ${
            light
              ? 'bg-white/10 text-white border-white/20'
              : 'bg-medical-50 text-medical-700 dark:bg-medical-900/30 dark:text-medical-300'
          }`}
        >
          <Activity className="size-3.5 mr-1" />
          MediCare Pro
        </Badge>
      </FadeInWhenVisible>
      <FadeInWhenVisible delay={0.1}>
        <h2
          className={`text-3xl md:text-4xl lg:text-5xl font-bold mb-4 ${
            light ? 'text-white' : 'text-foreground'
          }`}
        >
          {title}
        </h2>
      </FadeInWhenVisible>
      <FadeInWhenVisible delay={0.2}>
        <p
          className={`text-lg max-w-2xl mx-auto ${
            light ? 'text-white/80' : 'text-muted-foreground'
          }`}
        >
          {subtitle}
        </p>
      </FadeInWhenVisible>
    </div>
  );
}

/* ================================================================== */
/*  Star Rating (outside render)                                       */
/* ================================================================== */

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`size-4 ${
            star <= Math.floor(rating)
              ? 'text-amber-400 fill-amber-400'
              : star - 0.5 <= rating
              ? 'text-amber-400 fill-amber-400/50'
              : 'text-muted-foreground/30'
          }`}
        />
      ))}
      <span className="text-sm font-medium text-muted-foreground ml-1">{rating}</span>
    </div>
  );
}

/* ================================================================== */
/*  LANDING PAGE                                                       */
/* ================================================================== */

export function LandingPage() {
  const { navigateTo, isAuthenticated, darkMode, toggleDarkMode } = useAppStore();

  /* ---- Navbar scroll state ---- */
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  /* ---- Emergency dialog ---- */
  const [emergencyOpen, setEmergencyOpen] = useState(false);

  /* ---- Contact form state ---- */
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });
  const [contactSubmitted, setContactSubmitted] = useState(false);

  /* ---- Testimonial carousel state ---- */
  const [testimonialIndex, setTestimonialIndex] = useState(0);

  /* ---- Mobile nav open ---- */
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  /* ---- Scroll to section ---- */
  const scrollToSection = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
    setMobileNavOpen(false);
  }, []);

  /* ---- Handle Book Appointment ---- */
  const handleBookAppointment = useCallback(() => {
    if (isAuthenticated) {
      navigateTo('patient-book');
    } else {
      navigateTo('register');
    }
  }, [isAuthenticated, navigateTo]);

  /* ---- Handle contact submit ---- */
  const handleContactSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (contactForm.name && contactForm.email && contactForm.message) {
        setContactSubmitted(true);
        setTimeout(() => {
          setContactSubmitted(false);
          setContactForm({ name: '', email: '', message: '' });
        }, 3000);
      }
    },
    [contactForm],
  );

  /* ---- Nav links ---- */
  const navLinks = [
    { label: 'Home', action: () => scrollToSection('hero-section') },
    { label: 'About', action: () => scrollToSection('about-section') },
    { label: 'Services', action: () => scrollToSection('services-section') },
    { label: 'Doctors', action: () => scrollToSection('doctors-section') },
    { label: 'Contact', action: () => scrollToSection('contact-section') },
  ];

  /* ================================================================== */
  /*  1. NAVBAR                                                          */
  /* ================================================================== */

  const Navbar = (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-background/95 backdrop-blur-md shadow-md border-b border-border'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 md:h-20">
          {/* Logo */}
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => scrollToSection('hero-section')}>
            <div className="relative flex items-center justify-center w-9 h-9 md:w-10 md:h-10 rounded-xl bg-gradient-to-br from-medical-500 to-medical-700 shadow-md">
              <Heart className="size-5 text-white" fill="currentColor" />
            </div>
            <span className="text-xl md:text-2xl font-bold gradient-text">
              MediCare Pro
            </span>
          </div>

          {/* Desktop nav links */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <button
                key={link.label}
                onClick={link.action}
                className="px-3 py-2 text-sm font-medium text-foreground/80 hover:text-medical-600 dark:hover:text-medical-400 transition-colors rounded-md hover:bg-medical-50 dark:hover:bg-medical-900/20"
              >
                {link.label}
              </button>
            ))}
          </div>

          {/* Desktop right actions */}
          <div className="hidden md:flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleDarkMode}
              className="text-foreground/70 hover:text-foreground"
              aria-label="Toggle dark mode"
            >
              {darkMode ? <Sun className="size-5" /> : <Moon className="size-5" />}
            </Button>
            <Button
              variant="ghost"
              onClick={() => navigateTo('login')}
              className="text-foreground/80 hover:text-medical-600"
            >
              Log in
            </Button>
            <Button
              onClick={() => navigateTo('register')}
              className="bg-medical-600 hover:bg-medical-700 text-white shadow-md"
            >
              Register
            </Button>
          </div>

          {/* Mobile right actions */}
          <div className="flex md:hidden items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleDarkMode}
              className="text-foreground/70"
              aria-label="Toggle dark mode"
            >
              {darkMode ? <Sun className="size-5" /> : <Moon className="size-5" />}
            </Button>

            {/* Mobile hamburger – Sheet */}
            <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" aria-label="Open menu">
                  <Menu className="size-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-72">
                <SheetHeader>
                  <SheetTitle className="flex items-center gap-2">
                    <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-br from-medical-500 to-medical-700">
                      <Heart className="size-4 text-white" fill="currentColor" />
                    </div>
                    MediCare Pro
                  </SheetTitle>
                  <SheetDescription>Navigate our healthcare platform</SheetDescription>
                </SheetHeader>

                <div className="flex flex-col gap-1 mt-4">
                  {navLinks.map((link) => (
                    <button
                      key={link.label}
                      onClick={link.action}
                      className="w-full text-left px-4 py-3 rounded-lg text-foreground/80 hover:bg-medical-50 dark:hover:bg-medical-900/20 hover:text-medical-600 dark:hover:text-medical-400 transition-colors font-medium"
                    >
                      {link.label}
                    </button>
                  ))}
                </div>

                <Separator className="my-4" />

                <div className="flex flex-col gap-3 px-4">
                  <Button
                    variant="outline"
                    onClick={() => {
                      navigateTo('login');
                      setMobileNavOpen(false);
                    }}
                    className="w-full"
                  >
                    Log in
                  </Button>
                  <Button
                    onClick={() => {
                      navigateTo('register');
                      setMobileNavOpen(false);
                    }}
                    className="w-full bg-medical-600 hover:bg-medical-700 text-white"
                  >
                    Register
                  </Button>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </nav>
  );

  /* ================================================================== */
  /*  2. HERO SECTION                                                    */
  /* ================================================================== */

  const HeroSection = (
    <section
      id="hero-section"
      className="relative min-h-screen flex items-center justify-center overflow-hidden"
    >
      {/* Gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-medical-50 via-white to-medical-100 dark:from-medical-950 dark:via-background dark:to-medical-950/50" />

      {/* Animated decorative elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute top-20 left-[10%] text-medical-200 dark:text-medical-800"
          animate={{ y: [0, -15, 0], rotate: [0, 5, 0] }}
          transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
        >
          <Stethoscope className="size-12 md:size-16 opacity-40" />
        </motion.div>
        <motion.div
          className="absolute top-[30%] right-[8%] text-medical-300 dark:text-medical-700"
          animate={{ y: [0, 12, 0], rotate: [0, -8, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
        >
          <HeartPulse className="size-10 md:size-14 opacity-35" />
        </motion.div>
        <motion.div
          className="absolute bottom-[25%] left-[5%] text-medical-200 dark:text-medical-800"
          animate={{ y: [0, -10, 0], rotate: [0, 10, 0] }}
          transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
        >
          <Pill className="size-10 md:size-12 opacity-30" />
        </motion.div>
        <motion.div
          className="absolute bottom-[15%] right-[12%] text-medical-300 dark:text-medical-700"
          animate={{ y: [0, 14, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
        >
          <Thermometer className="size-8 md:size-12 opacity-30" />
        </motion.div>
        <motion.div
          className="absolute top-[50%] left-[25%] text-medical-200 dark:text-medical-800"
          animate={{ y: [0, -8, 0], x: [0, 5, 0] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut', delay: 3 }}
        >
          <Syringe className="size-8 opacity-25" />
        </motion.div>
        <motion.div
          className="absolute top-[15%] right-[30%] text-medical-200 dark:text-medical-800"
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 1.5 }}
        >
          <Activity className="size-8 opacity-25" />
        </motion.div>

        {/* Gradient orbs */}
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-medical-400/10 dark:bg-medical-500/5 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-medical-300/10 dark:bg-medical-600/5 rounded-full blur-3xl" />
      </div>

      {/* Hero content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-32 md:py-40">
        <div className="text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <Badge className="mb-6 px-4 py-1.5 bg-medical-100 text-medical-700 dark:bg-medical-900/40 dark:text-medical-300 border-medical-200 dark:border-medical-800 text-sm">
              <Shield className="size-3.5 mr-1.5" />
              Trusted by 50,000+ Patients
            </Badge>
          </motion.div>

          <motion.h1
            className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight mb-6"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15 }}
          >
            Your Health,{' '}
            <span className="gradient-text">Our Priority</span>
          </motion.h1>

          <motion.p
            className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto mb-10 leading-relaxed"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            Experience next-generation healthcare with MediCare Pro. Our smart clinic management
            system connects you with expert physicians, streamlines appointments, and delivers
            personalized care — all from one intelligent platform.
          </motion.p>

          <motion.div
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.45 }}
          >
            <Button
              size="lg"
              className="bg-medical-600 hover:bg-medical-700 text-white shadow-lg shadow-medical-600/25 px-8 text-base h-12"
              onClick={handleBookAppointment}
            >
              <CalendarCheck className="size-5 mr-2" />
              Book Appointment
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="px-8 text-base h-12 border-medical-300 dark:border-medical-700 hover:bg-medical-50 dark:hover:bg-medical-900/20"
              onClick={() => scrollToSection('doctors-section')}
            >
              <Users className="size-5 mr-2" />
              View Doctors
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="px-8 text-base h-12 border-coral-500/40 dark:border-coral-500/30 text-coral-600 dark:text-coral-500 hover:bg-coral-50 dark:hover:bg-coral-950/20"
              onClick={() => setEmergencyOpen(true)}
            >
              <Phone className="size-5 mr-2" />
              Emergency Contact
            </Button>
          </motion.div>

          {/* Stats strip */}
          <motion.div
            className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8 max-w-3xl mx-auto"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.6 }}
          >
            {[
              { value: '50K+', label: 'Happy Patients' },
              { value: '200+', label: 'Expert Doctors' },
              { value: '15+', label: 'Departments' },
              { value: '24/7', label: 'Emergency Care' },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-2xl md:text-3xl font-bold gradient-text">{stat.value}</div>
                <div className="text-sm text-muted-foreground mt-1">{stat.label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </div>

      {/* Emergency dialog */}
      <Dialog open={emergencyOpen} onOpenChange={setEmergencyOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-coral-600 dark:text-coral-500">
              <Ambulance className="size-5" />
              Emergency Contact
            </DialogTitle>
            <DialogDescription>
              For medical emergencies, please call immediately. Do not wait for online assistance.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="flex items-center gap-4 p-4 rounded-lg bg-coral-500/5 dark:bg-coral-500/10 border border-coral-500/20">
              <div className="flex items-center justify-center w-12 h-12 rounded-full bg-coral-500/10">
                <PhoneCall className="size-6 text-coral-600 dark:text-coral-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">24/7 Emergency Hotline</p>
                <p className="text-2xl font-bold text-coral-600 dark:text-coral-500">108</p>
              </div>
            </div>
            <div className="flex items-center gap-4 p-4 rounded-lg bg-medical-500/5 dark:bg-medical-500/10 border border-medical-500/20">
              <div className="flex items-center justify-center w-12 h-12 rounded-full bg-medical-500/10">
                <Phone className="size-6 text-medical-600 dark:text-medical-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Clinic Reception</p>
                <p className="text-xl font-bold text-medical-600 dark:text-medical-400">+91 1800-MEDI-CARE</p>
              </div>
            </div>
            <p className="text-sm text-muted-foreground text-center">
              Our emergency response team is available around the clock. In life-threatening
              situations, please call <strong>108</strong> immediately.
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEmergencyOpen(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );

  /* ================================================================== */
  /*  3. ABOUT SECTION                                                   */
  /* ================================================================== */

  const aboutFeatures = [
    {
      icon: Cpu,
      title: 'Smart Technology',
      description:
        'Our AI-powered platform analyzes patient data in real time to provide predictive diagnostics, automated scheduling, and personalized treatment recommendations that adapt to each patient\u2019s unique health profile.',
    },
    {
      icon: Stethoscope,
      title: 'Expert Doctors',
      description:
        'A curated team of over 200 board-certified specialists across 15+ departments. Every physician on our platform undergoes rigorous credential verification and continuous performance reviews to ensure you receive world-class care.',
    },
    {
      icon: Headphones,
      title: '24/7 Support',
      description:
        'Round-the-clock availability with dedicated patient coordinators, emergency response teams, and telemedicine services. Whether it\u2019s a midnight consultation or an urgent prescription refill, we\u2019re always here for you.',
    },
  ];

  const AboutSection = (
    <section id="about-section" className="py-20 md:py-28 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          title="About Our Clinic"
          subtitle="Redefining healthcare through intelligent technology and compassionate care"
        />

        <div className="max-w-3xl mx-auto mb-16">
          <FadeInWhenVisible>
            <p className="text-center text-muted-foreground text-lg leading-relaxed">
              MediCare Pro is a comprehensive smart clinic management system designed to bridge the
              gap between patients and healthcare providers. We leverage cutting-edge technology to
              simplify appointment booking, streamline medical records, enable secure doctor-patient
              communication, and deliver actionable health insights — all within a single,
              intuitive platform. Our mission is to make quality healthcare accessible, efficient,
              and transparent for everyone.
            </p>
          </FadeInWhenVisible>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {aboutFeatures.map((feature, i) => (
            <FadeInWhenVisible key={feature.title} delay={i * 0.15}>
              <Card className="h-full text-center border-medical-100 dark:border-medical-900/40 hover:shadow-lg hover:shadow-medical-500/5 transition-all duration-300 group">
                <CardHeader>
                  <div className="mx-auto flex items-center justify-center w-16 h-16 rounded-2xl bg-medical-50 dark:bg-medical-900/30 mb-2 group-hover:bg-medical-100 dark:group-hover:bg-medical-900/50 transition-colors">
                    <feature.icon className="size-8 text-medical-600 dark:text-medical-400" />
                  </div>
                  <CardTitle className="text-xl">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-sm leading-relaxed">
                    {feature.description}
                  </CardDescription>
                </CardContent>
              </Card>
            </FadeInWhenVisible>
          ))}
        </div>
      </div>
    </section>
  );

  /* ================================================================== */
  /*  4. SERVICES SECTION                                                */
  /* ================================================================== */

  const services = [
    {
      icon: Stethoscope,
      title: 'General Medicine',
      description:
        'Comprehensive primary care including routine check-ups, chronic disease management, preventive screenings, and wellness programs tailored to every stage of life.',
    },
    {
      icon: Syringe,
      title: 'Dentistry',
      description:
        'Full-spectrum dental services from routine cleanings and cavity fillings to advanced orthodontics, implants, and cosmetic dentistry using the latest digital imaging technology.',
    },
    {
      icon: HeartPulse,
      title: 'Cardiology',
      description:
        'Advanced cardiac diagnostics and treatment including ECG, echocardiography, stress testing, interventional cardiology, and post-operative rehabilitation programs.',
    },
    {
      icon: ScanEye,
      title: 'Eye Care',
      description:
        'Complete ophthalmology services covering vision correction, cataract surgery, glaucoma management, retinal diagnostics, and LASIK consultation with state-of-the-art equipment.',
    },
    {
      icon: Bone,
      title: 'Orthopedics',
      description:
        'Expert musculoskeletal care including fracture management, joint replacement, sports medicine, arthroscopic surgery, and physiotherapy for rapid recovery and restored mobility.',
    },
    {
      icon: Baby,
      title: 'Pediatrics',
      description:
        'Child-focused healthcare from newborn care and immunizations to growth monitoring, developmental assessments, and adolescent medicine in a warm, child-friendly environment.',
    },
  ];

  const ServicesSection = (
    <section
      id="services-section"
      className="py-20 md:py-28 bg-gradient-to-b from-medical-50/50 to-background dark:from-medical-950/20 dark:to-background"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          title="Our Services"
          subtitle="Comprehensive healthcare solutions under one roof, designed for your well-being"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {services.map((service, i) => (
            <FadeInWhenVisible key={service.title} delay={i * 0.1}>
              <Card className="h-full group hover:shadow-xl hover:shadow-medical-500/8 transition-all duration-300 border-medical-100/60 dark:border-medical-900/30 hover:border-medical-300 dark:hover:border-medical-700 cursor-pointer">
                <CardHeader>
                  <div className="flex items-center gap-4">
                    <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-medical-100 dark:bg-medical-900/40 group-hover:bg-medical-200 dark:group-hover:bg-medical-800/50 transition-colors shrink-0">
                      <service.icon className="size-6 text-medical-600 dark:text-medical-400" />
                    </div>
                    <CardTitle className="text-lg group-hover:text-medical-600 dark:group-hover:text-medical-400 transition-colors">
                      {service.title}
                    </CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <CardDescription className="leading-relaxed">
                    {service.description}
                  </CardDescription>
                </CardContent>
                <div className="px-6 pb-2">
                  <span className="inline-flex items-center text-sm font-medium text-medical-600 dark:text-medical-400 group-hover:gap-2 transition-all">
                    Learn more
                    <ArrowRight className="size-4 ml-1 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                  </span>
                </div>
              </Card>
            </FadeInWhenVisible>
          ))}
        </div>
      </div>
    </section>
  );

  /* ================================================================== */
  /*  5. DOCTORS SECTION                                                 */
  /* ================================================================== */

  const doctors = [
    {
      name: 'Dr. Ananya Sharma',
      initials: 'AS',
      department: 'Cardiology',
      rating: 4.9,
      experience: 18,
      color: 'bg-rose-100 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400',
    },
    {
      name: 'Dr. Rizwan Khan',
      initials: 'RK',
      department: 'Orthopedics',
      rating: 4.8,
      experience: 15,
      color: 'bg-sky-100 dark:bg-sky-900/30 text-sky-600 dark:text-sky-400',
    },
    {
      name: 'Dr. Priya Gupta',
      initials: 'PG',
      department: 'Pediatrics',
      rating: 4.9,
      experience: 12,
      color: 'bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400',
    },
    {
      name: 'Dr. Vikram Patel',
      initials: 'VP',
      department: 'General Medicine',
      rating: 4.7,
      experience: 20,
      color: 'bg-medical-100 dark:bg-medical-900/30 text-medical-600 dark:text-medical-400',
    },
    {
      name: 'Dr. Harpreet Singh',
      initials: 'HS',
      department: 'Dentistry',
      rating: 4.8,
      experience: 10,
      color: 'bg-violet-100 dark:bg-violet-900/30 text-violet-600 dark:text-violet-400',
    },
    {
      name: 'Dr. Meera Verma',
      initials: 'MV',
      department: 'Eye Care',
      rating: 4.9,
      experience: 14,
      color: 'bg-teal-100 dark:bg-teal-900/30 text-teal-600 dark:text-teal-400',
    },
  ];

  const DoctorsSection = (
    <section id="doctors-section" className="py-20 md:py-28 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          title="Meet Our Doctors"
          subtitle="Skilled professionals dedicated to providing exceptional, patient-centered care"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {doctors.map((doctor, i) => (
            <FadeInWhenVisible key={doctor.name} delay={i * 0.1}>
              <Card className="group hover:shadow-xl hover:shadow-medical-500/8 transition-all duration-300 border-medical-100/60 dark:border-medical-900/30 hover:border-medical-300 dark:hover:border-medical-700">
                <CardContent className="pt-6">
                  <div className="flex flex-col items-center text-center">
                    <Avatar className={`w-20 h-20 mb-4 ${doctor.color}`}>
                      <AvatarFallback className={`text-lg font-bold ${doctor.color}`}>
                        {doctor.initials}
                      </AvatarFallback>
                    </Avatar>
                    <h3 className="text-lg font-semibold mb-1">{doctor.name}</h3>
                    <Badge
                      variant="secondary"
                      className="mb-3 bg-medical-50 text-medical-700 dark:bg-medical-900/30 dark:text-medical-300"
                    >
                      {doctor.department}
                    </Badge>
                    <StarRating rating={doctor.rating} />
                    <p className="text-sm text-muted-foreground mt-3">
                      {doctor.experience} years of experience
                    </p>
                  </div>
                </CardContent>
              </Card>
            </FadeInWhenVisible>
          ))}
        </div>

        <FadeInWhenVisible delay={0.3}>
          <div className="text-center mt-10">
            <Button
              size="lg"
              variant="outline"
              className="border-medical-300 dark:border-medical-700 hover:bg-medical-50 dark:hover:bg-medical-900/20 px-8"
            >
              View All Doctors
              <ArrowRight className="size-4 ml-2" />
            </Button>
          </div>
        </FadeInWhenVisible>
      </div>
    </section>
  );

  /* ================================================================== */
  /*  6. TESTIMONIALS SECTION                                            */
  /* ================================================================== */

  const testimonials = [
    {
      quote:
        'MediCare Pro completely transformed my healthcare experience. Booking appointments is now effortless, and my doctor can access my full medical history instantly. The telemedicine feature saved me during the pandemic — I could consult my cardiologist from the comfort of my home.',
      name: 'Rajesh Malhotra',
      role: 'Patient, Cardiology',
      rating: 5,
    },
    {
      quote:
        'As a working mother, I struggled to keep track of my children\u2019s vaccination schedules and check-ups. MediCare Pro sends timely reminders and lets me manage my entire family\u2019s health records in one place. The pediatricians are outstanding and incredibly patient with kids.',
      name: 'Sneha Iyer',
      role: 'Patient, Pediatrics',
      rating: 5,
    },
    {
      quote:
        'After my knee surgery, the post-operative care coordination through MediCare Pro was phenomenal. From physiotherapy scheduling to prescription management and follow-up reminders, everything was seamless. I\u2019ve never experienced such organized healthcare.',
      name: 'Arjun Deshmukh',
      role: 'Patient, Orthopedics',
      rating: 4,
    },
  ];

  const TestimonialsSection = (
    <section
      id="testimonials-section"
      className="py-20 md:py-28 bg-gradient-to-br from-medical-600 to-medical-800 dark:from-medical-800 dark:to-medical-950 relative overflow-hidden"
    >
      {/* Decorative */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-20 -left-20 w-60 h-60 bg-white/5 rounded-full blur-2xl" />
        <div className="absolute -bottom-20 -right-20 w-80 h-80 bg-white/5 rounded-full blur-3xl" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <SectionHeading
          title="What Our Patients Say"
          subtitle="Real stories from real patients who trust MediCare Pro"
          light
        />

        <div className="relative max-w-3xl mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={testimonialIndex}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ duration: 0.4, ease: 'easeInOut' }}
            >
              <Card className="bg-white/10 backdrop-blur-sm border-white/20 text-white">
                <CardContent className="pt-6 pb-2">
                  <Quote className="size-10 text-white/20 mb-4" />
                  <p className="text-lg md:text-xl leading-relaxed mb-6 text-white/90">
                    {testimonials[testimonialIndex].quote}
                  </p>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-lg">
                        {testimonials[testimonialIndex].name}
                      </p>
                      <p className="text-white/60 text-sm">
                        {testimonials[testimonialIndex].role}
                      </p>
                    </div>
                    <StarRating rating={testimonials[testimonialIndex].rating} />
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </AnimatePresence>

          {/* Carousel controls */}
          <div className="flex items-center justify-center gap-4 mt-8">
            <Button
              variant="outline"
              size="icon"
              className="border-white/30 text-white hover:bg-white/10 bg-transparent"
              onClick={() =>
                setTestimonialIndex(
                  (testimonialIndex - 1 + testimonials.length) % testimonials.length,
                )
              }
              aria-label="Previous testimonial"
            >
              <ChevronLeft className="size-5" />
            </Button>
            <div className="flex gap-2">
              {testimonials.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setTestimonialIndex(i)}
                  className={`w-2.5 h-2.5 rounded-full transition-all ${
                    i === testimonialIndex
                      ? 'bg-white w-8'
                      : 'bg-white/30 hover:bg-white/50'
                  }`}
                  aria-label={`Go to testimonial ${i + 1}`}
                />
              ))}
            </div>
            <Button
              variant="outline"
              size="icon"
              className="border-white/30 text-white hover:bg-white/10 bg-transparent"
              onClick={() =>
                setTestimonialIndex((testimonialIndex + 1) % testimonials.length)
              }
              aria-label="Next testimonial"
            >
              <ChevronRight className="size-5" />
            </Button>
          </div>
        </div>
      </div>
    </section>
  );

  /* ================================================================== */
  /*  7. FAQ SECTION                                                     */
  /* ================================================================== */

  const faqs = [
    {
      question: 'How do I book an appointment on MediCare Pro?',
      answer:
        'Simply create a free account, browse our directory of specialists by department or name, select your preferred doctor, and choose an available time slot. You\u2019ll receive instant confirmation via email and SMS. You can also book through our 24/7 helpline or the mobile app.',
    },
    {
      question: 'Is my medical data secure on the platform?',
      answer:
        'Absolutely. MediCare Pro is fully HIPAA-compliant and uses end-to-end AES-256 encryption for all patient data. We conduct regular security audits, and your information is never shared with third parties without your explicit written consent. Two-factor authentication adds an extra layer of protection to your account.',
    },
    {
      question: 'Can I consult a doctor online through telemedicine?',
      answer:
        'Yes! Our integrated telemedicine feature allows you to have secure video consultations with certified doctors from anywhere. You can share reports, receive prescriptions digitally, and even get follow-up reminders — all through the platform. Telemedicine is available for most departments, with emergency cases always directed to in-person care.',
    },
    {
      question: 'What insurance plans do you accept?',
      answer:
        'We accept most major health insurance providers including Star Health, ICICI Lombard, HDFC ERGO, New India Assurance, and many more. Our billing team will verify your coverage before your appointment so there are no surprises. We also offer transparent self-pay pricing for uninsured patients with flexible payment options.',
    },
    {
      question: 'How do I access my prescriptions and lab reports?',
      answer:
        'All your prescriptions, lab results, imaging reports, and visit summaries are stored securely in your digital health record. You can access them anytime from your patient dashboard, download them as PDFs, or share them directly with another physician. You\u2019ll also receive real-time notifications when new results are available.',
    },
    {
      question: 'What should I do in case of a medical emergency?',
      answer:
        'For life-threatening emergencies, please call 108 (emergency services) immediately. For urgent but non-critical situations, you can use our 24/7 emergency hotline at +91 1800-MEDI-CARE to speak with a triage nurse who will guide you to the nearest MediCare facility or arrange an emergency teleconsultation.',
    },
  ];

  const FaqSection = (
    <section id="faq-section" className="py-20 md:py-28 bg-background">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          title="Frequently Asked Questions"
          subtitle="Find answers to common questions about our services and platform"
        />

        <FadeInWhenVisible>
          <Accordion type="single" collapsible className="w-full">
            {faqs.map((faq, i) => (
              <AccordionItem
                key={i}
                value={`faq-${i}`}
                className="border-medical-100 dark:border-medical-900/30"
              >
                <AccordionTrigger className="text-left hover:text-medical-600 dark:hover:text-medical-400 transition-colors hover:no-underline">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground leading-relaxed">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </FadeInWhenVisible>
      </div>
    </section>
  );

  /* ================================================================== */
  /*  8. CONTACT SECTION                                                 */
  /* ================================================================== */

  const contactInfo = [
    {
      icon: MapPin,
      title: 'Our Location',
      detail: '42 Healthcare Boulevard, Sector 15\nGurugram, Haryana 122001, India',
    },
    {
      icon: Phone,
      title: 'Phone Number',
      detail: '+91 1800-MEDI-CARE\n+91 124-456-7890',
    },
    {
      icon: Mail,
      title: 'Email Address',
      detail: 'care@medicarepro.in\nsupport@medicarepro.in',
    },
    {
      icon: Clock,
      title: 'Working Hours',
      detail: 'Mon - Sat: 8:00 AM - 10:00 PM\nSun & Holidays: 9:00 AM - 6:00 PM\nEmergency: 24/7',
    },
  ];

  const ContactSection = (
    <section
      id="contact-section"
      className="py-20 md:py-28 bg-gradient-to-b from-medical-50/50 to-background dark:from-medical-950/20 dark:to-background"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          title="Get in Touch"
          subtitle="Have questions or need assistance? We\u2019re here to help you on your health journey"
        />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16">
          {/* Contact info */}
          <FadeInWhenVisible direction="left">
            <div className="space-y-6">
              {contactInfo.map((item) => (
                <div
                  key={item.title}
                  className="flex gap-4 p-4 rounded-xl bg-card border border-medical-100/60 dark:border-medical-900/30 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-medical-100 dark:bg-medical-900/30 shrink-0">
                    <item.icon className="size-5 text-medical-600 dark:text-medical-400" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm mb-1">{item.title}</h4>
                    <p className="text-sm text-muted-foreground whitespace-pre-line leading-relaxed">
                      {item.detail}
                    </p>
                  </div>
                </div>
              ))}

              {/* Map placeholder */}
              <div className="rounded-xl overflow-hidden border border-medical-100/60 dark:border-medical-900/30 h-48 bg-medical-50 dark:bg-medical-950/30 flex items-center justify-center">
                <div className="text-center text-muted-foreground">
                  <MapPin className="size-8 mx-auto mb-2 text-medical-400" />
                  <p className="text-sm">Interactive map coming soon</p>
                </div>
              </div>
            </div>
          </FadeInWhenVisible>

          {/* Contact form */}
          <FadeInWhenVisible direction="right">
            <Card className="border-medical-100/60 dark:border-medical-900/30">
              <CardHeader>
                <CardTitle>Send Us a Message</CardTitle>
                <CardDescription>
                  Fill out the form below and our team will get back to you within 24 hours.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleContactSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="contact-name">Full Name</Label>
                    <Input
                      id="contact-name"
                      placeholder="Enter your full name"
                      value={contactForm.name}
                      onChange={(e) =>
                        setContactForm((prev) => ({ ...prev, name: e.target.value }))
                      }
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="contact-email">Email Address</Label>
                    <Input
                      id="contact-email"
                      type="email"
                      placeholder="Enter your email address"
                      value={contactForm.email}
                      onChange={(e) =>
                        setContactForm((prev) => ({ ...prev, email: e.target.value }))
                      }
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="contact-message">Message</Label>
                    <Textarea
                      id="contact-message"
                      placeholder="How can we help you?"
                      rows={5}
                      value={contactForm.message}
                      onChange={(e) =>
                        setContactForm((prev) => ({ ...prev, message: e.target.value }))
                      }
                      required
                    />
                  </div>
                  <Button
                    type="submit"
                    className="w-full bg-medical-600 hover:bg-medical-700 text-white"
                    disabled={contactSubmitted}
                  >
                    {contactSubmitted ? (
                      <>
                        <CheckCircle2 className="size-4 mr-2" />
                        Message Sent!
                      </>
                    ) : (
                      <>
                        <Send className="size-4 mr-2" />
                        Send Message
                      </>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </FadeInWhenVisible>
        </div>
      </div>
    </section>
  );

  /* ================================================================== */
  /*  9. FOOTER                                                          */
  /* ================================================================== */

  const quickLinks = [
    { label: 'Home', action: () => scrollToSection('hero-section') },
    { label: 'About Us', action: () => scrollToSection('about-section') },
    { label: 'Services', action: () => scrollToSection('services-section') },
    { label: 'Our Doctors', action: () => scrollToSection('doctors-section') },
    { label: 'Testimonials', action: () => scrollToSection('testimonials-section') },
    { label: 'FAQ', action: () => scrollToSection('faq-section') },
  ];

  const serviceLinks = [
    'General Medicine',
    'Dentistry',
    'Cardiology',
    'Eye Care',
    'Orthopedics',
    'Pediatrics',
  ];

  const socialIcons = [
    { icon: Facebook, label: 'Facebook' },
    { icon: Twitter, label: 'Twitter' },
    { icon: Instagram, label: 'Instagram' },
    { icon: Linkedin, label: 'LinkedIn' },
  ];

  const FooterSection = (
    <footer className="bg-medical-900 dark:bg-medical-950 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-8">
          {/* Column 1: Logo & description */}
          <div className="sm:col-span-2 lg:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-medical-500">
                <Heart className="size-5 text-white" fill="currentColor" />
              </div>
              <span className="text-xl font-bold">MediCare Pro</span>
            </div>
            <p className="text-medical-200/70 text-sm leading-relaxed mb-6">
              Smart clinic management reimagined. Connecting patients with world-class healthcare
              providers through intelligent technology and compassionate service.
            </p>
            <div className="flex gap-3">
              {socialIcons.map((social) => (
                <button
                  key={social.label}
                  aria-label={social.label}
                  className="flex items-center justify-center w-9 h-9 rounded-lg bg-white/10 hover:bg-medical-500 transition-colors"
                >
                  <social.icon className="size-4" />
                </button>
              ))}
            </div>
          </div>

          {/* Column 2: Quick links */}
          <div>
            <h4 className="font-semibold text-sm uppercase tracking-wider mb-4 text-medical-300">
              Quick Links
            </h4>
            <ul className="space-y-2.5">
              {quickLinks.map((link) => (
                <li key={link.label}>
                  <button
                    onClick={link.action}
                    className="text-sm text-medical-200/70 hover:text-white transition-colors"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Services */}
          <div>
            <h4 className="font-semibold text-sm uppercase tracking-wider mb-4 text-medical-300">
              Services
            </h4>
            <ul className="space-y-2.5">
              {serviceLinks.map((service) => (
                <li key={service}>
                  <span className="text-sm text-medical-200/70 hover:text-white transition-colors cursor-pointer">
                    {service}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Contact */}
          <div>
            <h4 className="font-semibold text-sm uppercase tracking-wider mb-4 text-medical-300">
              Contact Info
            </h4>
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <MapPin className="size-4 text-medical-400 mt-0.5 shrink-0" />
                <p className="text-sm text-medical-200/70">
                  42 Healthcare Boulevard, Sector 15, Gurugram, Haryana 122001
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="size-4 text-medical-400 shrink-0" />
                <p className="text-sm text-medical-200/70">+91 1800-MEDI-CARE</p>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="size-4 text-medical-400 shrink-0" />
                <p className="text-sm text-medical-200/70">care@medicarepro.in</p>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="size-4 text-medical-400 mt-0.5 shrink-0" />
                <p className="text-sm text-medical-200/70">
                  Mon–Sat: 8AM–10PM
                  <br />
                  Emergency: 24/7
                </p>
              </div>
            </div>
          </div>
        </div>

        <Separator className="my-10 bg-white/10" />

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-medical-200/50">
            &copy; {new Date().getFullYear()} MediCare Pro. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <span className="text-sm text-medical-200/50 hover:text-white transition-colors cursor-pointer">
              Privacy Policy
            </span>
            <span className="text-sm text-medical-200/50 hover:text-white transition-colors cursor-pointer">
              Terms of Service
            </span>
            <span className="text-sm text-medical-200/50 hover:text-white transition-colors cursor-pointer">
              Cookie Settings
            </span>
          </div>
        </div>
      </div>
    </footer>
  );

  /* ================================================================== */
  /*  ASSEMBLE                                                           */
  /* ================================================================== */

  return (
    <div className="min-h-screen flex flex-col">
      {Navbar}
      <main className="flex-1">
        {HeroSection}
        {AboutSection}
        {ServicesSection}
        {DoctorsSection}
        {TestimonialsSection}
        {FaqSection}
        {ContactSection}
      </main>
      {FooterSection}
    </div>
  );
}

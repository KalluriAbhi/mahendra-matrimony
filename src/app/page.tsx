import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import HeroSlider from '@/components/HeroSlider';
import BrandLogo from '@/components/BrandLogo';
import {
  Heart,
  ShieldCheck,
  Lock,
  UserPlus,
  SearchCheck,
  Send,
  PhoneCall,
  ArrowRight,
  HelpCircle,
  Sparkles,
  ScrollText,
  Users,
  Quote,
  CheckCircle2,
} from 'lucide-react';

const STATS = [
  { value: '100%', label: 'Manual Admin Verification' },
  { value: 'MAT ID', label: 'Unique Community Registry' },
  { value: 'Private', label: 'Blurred Photos by Default' },
  { value: 'Zero Spam', label: 'Numbers Locked Until Accepted' },
];

const STEPS = [
  {
    num: '01',
    title: 'Create Family Biodata',
    desc: 'Fill out the guided 4-step profile with personal, Gotra, horoscope, family, and privacy preferences.',
    icon: UserPlus,
  },
  {
    num: '02',
    title: 'Community Screening',
    desc: 'Moderators verify every profile and assign a unique MAT ID before activation.',
    icon: ShieldCheck,
  },
  {
    num: '03',
    title: 'Discover & Send Interest',
    desc: 'Filter eligible matches by Gotra, Rashi, or city and express interest respectfully.',
    icon: SearchCheck,
  },
  {
    num: '04',
    title: 'Connect With Dignity',
    desc: 'Once accepted, portraits unblur and direct phone and WhatsApp details open for families.',
    icon: PhoneCall,
  },
];

const STORIES = [
  {
    couple: 'Rohan & Sneha',
    location: 'Hyderabad & Bengaluru',
    quote:
      'Both sets of parents appreciated seeing Gotra, Nakshatra, and family background clearly without our contact numbers being publicly exposed.',
  },
  {
    couple: 'Karthik & Meghana',
    location: 'Secunderabad',
    quote:
      'Admin verification gave our elders peace of mind. We reviewed the biodata calmly and spoke only after both families accepted the interest.',
  },
  {
    couple: 'Aditya & Pranavi',
    location: 'Warangal & Pune',
    quote:
      'Simple, dignified, and built specifically for our community—no distracting ads or unsolicited calls.',
  },
];

const FAQS = [
  {
    q: 'Who can see my uploaded portrait and phone number?',
    a: 'Your photo stays softly blurred by default, and your phone and WhatsApp numbers are protected by database security rules until you accept an interest.',
  },
  {
    q: 'Can parents or elder siblings create and manage a profile?',
    a: 'Yes. During registration you can choose whether the profile is managed by Self, Parent, Sibling, or Relative.',
  },
  {
    q: 'How long does admin verification take?',
    a: 'Community admins review new registrations promptly and activate genuine profiles with a Verified badge.',
  },
];

export default async function HomePage() {
  const cookieStore = await cookies();

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    redirect('/matches');
  }

  return (
    <div className="min-h-screen heritage-hero-bg flex flex-col">
      {/* Top Heritage Announcement Strip */}
      <div className="bg-[#2B1417] text-[#F5E4C3] text-[11px] sm:text-xs py-2 px-4 text-center tracking-wide border-b border-[#4A2227]">
        <span className="inline-flex items-center gap-2 font-medium">
          <Sparkles className="w-3.5 h-3.5 text-[#E5C27A] shrink-0" />
          Exclusive Community Matrimony • Every Biodata Verified Before Going Live
        </span>
      </div>

      {/* Main Sticky Header with Custom Crest Logo */}
      <header className="sticky top-0 z-30 border-b border-[#E5D8C0] bg-[#FAF7F2]/95 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between gap-4">
          <BrandLogo href="/" />

          <nav className="hidden lg:flex items-center gap-7 text-xs font-semibold uppercase tracking-wider text-[#4F3D3B]">
            <a href="#heritage-biodata" className="hover:text-[#8B1E2B] transition">
              Biodata & Gotra
            </a>
            <a href="#how-it-works" className="hover:text-[#8B1E2B] transition">
              How It Works
            </a>
            <a href="#privacy-workflow" className="hover:text-[#8B1E2B] transition">
              Privacy
            </a>
            <a href="#stories" className="hover:text-[#8B1E2B] transition">
              Families
            </a>
            <a href="#faq" className="hover:text-[#8B1E2B] transition">
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <Link
              href="/login"
              className="px-4 py-2 text-sm font-semibold text-[#3A2326] hover:text-[#8B1E2B] transition"
            >
              Sign In
            </Link>
            <Link
              href="/login"
              className="px-5 py-2.5 text-sm font-semibold text-[#FFFDF9] bg-[#8B1E2B] hover:bg-[#701621] rounded-full shadow-sm transition"
            >
              Register Free
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Section 1: Interactive Hero Slider */}
        <HeroSlider />

        {/* Section 2: Gold & Ivory Trust Metrics Ribbon */}
        <section className="border-y border-[#E5D8C0] bg-[#FFFDF9]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 grid grid-cols-2 lg:grid-cols-4 gap-6">
            {STATS.map((item) => (
              <div
                key={item.label}
                className="text-center sm:text-left border-l-2 border-[#C9A25B] pl-4"
              >
                <p className="font-editorial text-2xl sm:text-3xl font-bold text-[#8B1E2B]">
                  {item.value}
                </p>
                <p className="text-xs font-semibold text-[#5E4B49] mt-0.5">
                  {item.label}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Section 3: Gotra, Horoscope & Family Roots Showcase */}
        <section
          id="heritage-biodata"
          className="max-w-6xl mx-auto px-4 sm:px-6 py-16 lg:py-20"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-5">
              <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] font-bold text-[#9A6B26]">
                <ScrollText className="w-3.5 h-3.5" /> Thoughtful Community Parameters
              </span>
              <h2 className="font-editorial text-3xl sm:text-5xl font-bold text-[#1E1412] leading-tight">
                Structured Around Tradition, Career & Family Values
              </h2>
              <p className="text-sm sm:text-base text-[#594644] leading-relaxed">
                Every profile is organized so elders and individuals can evaluate
                compatibility quickly without awkward back-and-forth messaging.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs font-semibold text-[#2B181A]">
                <div className="p-3.5 rounded-xl bg-[#FFFDF9] border border-[#E8DEC8] flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#8B1E2B] shrink-0" />
                  Sub-Caste & Gotra Filtering
                </div>
                <div className="p-3.5 rounded-xl bg-[#FFFDF9] border border-[#E8DEC8] flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#8B1E2B] shrink-0" />
                  Rashi, Nakshatra & Manglik
                </div>
                <div className="p-3.5 rounded-xl bg-[#FFFDF9] border border-[#E8DEC8] flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#8B1E2B] shrink-0" />
                  Education & Work Location
                </div>
                <div className="p-3.5 rounded-xl bg-[#FFFDF9] border border-[#E8DEC8] flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#8B1E2B] shrink-0" />
                  Parents, Siblings & Native Place
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-[#FFFDF9] rounded-2xl border border-[#E8DEC8] p-6 space-y-2.5 shadow-2xs">
                <div className="w-10 h-10 rounded-xl bg-[#FBF0E0] text-[#9A6B26] flex items-center justify-center">
                  <Sparkles className="w-5 h-5" />
                </div>
                <h3 className="font-editorial text-xl font-bold text-[#1E1412]">
                  Gotra & Horoscope Harmony
                </h3>
                <p className="text-xs text-[#5E4B49] leading-relaxed">
                  Filter out same-Gotra profiles instantly and review Rashi and
                  Nakshatra details before initiating contact.
                </p>
              </div>

              <div className="bg-[#FFFDF9] rounded-2xl border border-[#E8DEC8] p-6 space-y-2.5 shadow-2xs sm:translate-y-4">
                <div className="w-10 h-10 rounded-xl bg-[#FBECEF] text-[#8B1E2B] flex items-center justify-center">
                  <Users className="w-5 h-5" />
                </div>
                <h3 className="font-editorial text-xl font-bold text-[#1E1412]">
                  Family-Managed Profiles
                </h3>
                <p className="text-xs text-[#5E4B49] leading-relaxed">
                  Clear badges show whether a biodata is managed by Parents,
                  Siblings, or the candidate directly.
                </p>
              </div>

              <div className="bg-[#FFFDF9] rounded-2xl border border-[#E8DEC8] p-6 space-y-2.5 shadow-2xs">
                <div className="w-10 h-10 rounded-xl bg-[#EAF6EF] text-[#196B42] flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <h3 className="font-editorial text-xl font-bold text-[#1E1412]">
                  Verified MAT Registry
                </h3>
                <p className="text-xs text-[#5E4B49] leading-relaxed">
                  Each member receives an official MAT ID after moderator
                  approval for trusted offline family reference.
                </p>
              </div>

              <div className="bg-[#FFFDF9] rounded-2xl border border-[#E8DEC8] p-6 space-y-2.5 shadow-2xs sm:translate-y-4">
                <div className="w-10 h-10 rounded-xl bg-[#F5EFE4] text-[#5C3D14] flex items-center justify-center">
                  <Lock className="w-5 h-5" />
                </div>
                <h3 className="font-editorial text-xl font-bold text-[#1E1412]">
                  Consent-First Reveal
                </h3>
                <p className="text-xs text-[#5E4B49] leading-relaxed">
                  Portraits and phone numbers remain shielded until both sides
                  accept an interest request.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Section 4: 4-Step Journey */}
        <section
          id="how-it-works"
          className="bg-[#FFFDF9] border-y border-[#EAE0CE] py-16"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <span className="text-[11px] uppercase tracking-[0.2em] font-bold text-[#9A6B26]">
                Simple & Respectful Flow
              </span>
              <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-[#1E1412] mt-1">
                Four Steps From Biodata to Family Introduction
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {STEPS.map((step) => {
                const Icon = step.icon;
                return (
                  <div
                    key={step.num}
                    className="rounded-2xl bg-[#FAF7F2] border border-[#E8DEC8] p-6 flex flex-col justify-between hover:border-[#C9A25B] transition"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <span className="font-editorial text-3xl font-bold text-[#9A6B26]">
                          {step.num}
                        </span>
                        <span className="w-10 h-10 rounded-xl bg-white border border-[#E8DEC8] text-[#8B1E2B] flex items-center justify-center">
                          <Icon className="w-4 h-4" />
                        </span>
                      </div>
                      <h3 className="font-editorial text-xl font-bold text-[#1E1412]">
                        {step.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#5E4B49] mt-2 leading-relaxed">
                        {step.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Section 5: Privacy Promise Dark Maroon Banner */}
        <section
          id="privacy-workflow"
          className="max-w-6xl mx-auto px-4 sm:px-6 py-16"
        >
          <div className="rounded-3xl bg-gradient-to-br from-[#2B1417] via-[#45171D] to-[#241013] text-[#FFFDF9] p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center shadow-xl">
            <div className="lg:col-span-7 space-y-4">
              <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] font-bold text-[#F3D496]">
                <Lock className="w-3.5 h-3.5" /> Layered Privacy Protection
              </span>
              <h2 className="font-editorial text-3xl sm:text-4xl font-bold leading-tight">
                No Open Phone Numbers. No Unwanted Calls.
              </h2>
              <p className="text-sm sm:text-base text-[#EADAD6] leading-relaxed">
                Contact numbers live in an isolated, row-level-secured table—so
                no one can scrape or view phone or WhatsApp numbers without an
                accepted interest.
              </p>
            </div>

            <div className="lg:col-span-5 bg-white/8 backdrop-blur-xs border border-white/15 rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-3 text-sm">
                <Send className="w-4 h-4 text-[#F3D496] shrink-0" />
                <span>1. Member sends an interest request</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <ShieldCheck className="w-4 h-4 text-[#F3D496] shrink-0" />
                <span>2. Receiving family reviews full biodata</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <PhoneCall className="w-4 h-4 text-[#8CE0B0] shrink-0" />
                <span>3. Accepting unlocks photo clarity & WhatsApp/Call</span>
              </div>
            </div>
          </div>
        </section>

        {/* Section 6: Community Family Notes */}
        <section
          id="stories"
          className="max-w-6xl mx-auto px-4 sm:px-6 pb-16"
        >
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-[11px] uppercase tracking-[0.2em] font-bold text-[#9A6B26]">
              Community Feedback
            </span>
            <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-[#1E1412] mt-1">
              Trusted by Parents & Young Professionals
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {STORIES.map((story) => (
              <div
                key={story.couple}
                className="bg-[#FFFDF9] rounded-2xl border border-[#E8DEC8] p-6 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <Quote className="w-6 h-6 text-[#C9A25B]" />
                  <p className="text-sm text-[#4A3836] leading-relaxed italic">
                    &ldquo;{story.quote}&rdquo;
                  </p>
                </div>
                <div className="pt-3 border-t border-[#F0E7D6]">
                  <p className="font-editorial text-lg font-bold text-[#1E1412]">
                    {story.couple}
                  </p>
                  <p className="text-xs text-[#8B7672]">{story.location}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Section 7: FAQ + Final CTA */}
        <section id="faq" className="max-w-6xl mx-auto px-4 sm:px-6 pb-20">
          <div className="max-w-2xl mb-8">
            <span className="text-[11px] uppercase tracking-[0.2em] font-bold text-[#9A6B26]">
              Common Questions
            </span>
            <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-[#1E1412] mt-1">
              Frequently Asked by Families
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            {FAQS.map((item) => (
              <div
                key={item.q}
                className="bg-[#FFFDF9] rounded-2xl border border-[#E8DEC8] p-6 space-y-2.5"
              >
                <div className="w-8 h-8 rounded-lg bg-[#FAF3E3] text-[#9A6B26] flex items-center justify-center">
                  <HelpCircle className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-sm text-[#1E1412] leading-snug">
                  {item.q}
                </h3>
                <p className="text-xs text-[#5E4B49] leading-relaxed">
                  {item.a}
                </p>
              </div>
            ))}
          </div>

          <div className="bg-[#FAF3E3] border border-[#E2CFA8] rounded-3xl p-8 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <span className="text-[11px] uppercase tracking-[0.2em] font-bold text-[#9A6B26]">
                Free Community Registration
              </span>
              <h3 className="font-editorial text-2xl sm:text-3xl font-bold text-[#1E1412] mt-1">
                Create Your Verified Biodata Today
              </h3>
              <p className="text-sm text-[#5E4B49] mt-1">
                Receive your unique MAT ID and connect with verified families in
                complete privacy.
              </p>
            </div>
            <Link
              href="/login"
              className="px-7 py-3.5 rounded-full bg-[#8B1E2B] hover:bg-[#701621] text-white text-sm font-semibold inline-flex items-center gap-2 shrink-0 shadow-sm transition"
            >
              Register Free <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>
      </main>

      {/* Rich Multi-Column Footer */}
      <footer className="border-t border-[#E5D8C0] bg-[#FFFDF9]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-12 gap-8">
          <div className="md:col-span-5 space-y-3">
            <BrandLogo href="/" />
            <p className="text-xs text-[#6E5956] max-w-sm leading-relaxed pt-1">
              A dedicated, privacy-first matchmaking portal designed for our
              community families—combining traditional values with modern
              data protection.
            </p>
          </div>

          <div className="md:col-span-3 space-y-2 text-xs">
            <p className="font-bold uppercase tracking-wider text-[#1E1412]">
              Explore
            </p>
            <ul className="space-y-1.5 text-[#6E5956]">
              <li>
                <a href="#heritage-biodata" className="hover:text-[#8B1E2B]">
                  Gotra & Horoscope
                </a>
              </li>
              <li>
                <a href="#how-it-works" className="hover:text-[#8B1E2B]">
                  How It Works
                </a>
              </li>
              <li>
                <a href="#privacy-workflow" className="hover:text-[#8B1E2B]">
                  Privacy Architecture
                </a>
              </li>
              <li>
                <a href="#faq" className="hover:text-[#8B1E2B]">
                  Family FAQ
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-2 text-xs">
            <p className="font-bold uppercase tracking-wider text-[#1E1412]">
              Member Access
            </p>
            <p className="text-[#6E5956] leading-relaxed">
              Already registered? Sign in with your email to check incoming
              interests or update your profile.
            </p>
            <div className="pt-2 flex gap-2">
              <Link
                href="/login"
                className="px-4 py-2 rounded-full bg-[#8B1E2B] text-white font-semibold hover:bg-[#701621] transition"
              >
                Member Login
              </Link>
              <Link
                href="/login"
                className="px-4 py-2 rounded-full border border-[#DFD3BE] text-[#2B181A] font-semibold hover:bg-[#FAF7F2] transition"
              >
                Create Profile
              </Link>
            </div>
          </div>
        </div>

        <div className="border-t border-[#EFE6D6] py-5 px-4 text-center text-xs text-[#735D5A]">
          © {new Date().getFullYear()} Mahindra Matrimony • Exclusive Verified
          Community Directory
        </div>
      </footer>
    </div>
  );
}
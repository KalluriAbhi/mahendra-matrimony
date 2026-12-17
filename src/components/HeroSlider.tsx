'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Lock,
  Sparkles,
  BadgeCheck,
} from 'lucide-react';

interface SlideItem {
  id: string;
  badge: string;
  titlePrefix: string;
  titleHighlight: string;
  titleSuffix: string;
  description: string;
  primaryCta: { label: string; href: string };
  secondaryCta: { label: string; href: string };
  image: string;
  imageAlt: string;
  cardCaptionTitle: string;
  cardCaptionSub: string;
}

const SLIDES: SlideItem[] = [
  {
    id: '01',
    badge: 'Exclusive Verified Community Registry',
    titlePrefix: 'Sacred Unions Built on ',
    titleHighlight: 'Tradition',
    titleSuffix: ' & Family Trust',
    description:
      'Discover manually screened community profiles with clear Gotra, Rashi, Nakshatra, and family background—designed for elders and modern professionals alike.',
    primaryCta: { label: 'Register Free Biodata', href: '/login' },
    secondaryCta: { label: 'Explore How It Works', href: '#how-it-works' },
    image:
      'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Traditional Indian wedding celebration hands and attire',
    cardCaptionTitle: '100% Admin-Screened MAT IDs',
    cardCaptionSub: 'Every family biodata is verified before activation',
  },
  {
    id: '02',
    badge: 'Family-Grade Privacy Architecture',
    titlePrefix: 'Your Portraits & Numbers ',
    titleHighlight: 'Stay Private',
    titleSuffix: ' Until You Say Yes',
    description:
      'Keep photos softly blurred by default and keep phone and WhatsApp numbers locked until an interest request is accepted by both families.',
    primaryCta: { label: 'Set Up Private Profile', href: '/login' },
    secondaryCta: { label: 'How Privacy Works', href: '#privacy-workflow' },
    image:
      'https://images.unsplash.com/photo-1610173827043-9db50e0d8ef9?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Indian bridal jewelry and silk saree heritage',
    cardCaptionTitle: 'Zero Unsolicited Calls',
    cardCaptionSub: 'Mutual consent unlocks direct WhatsApp & phone access',
  },
  {
    id: '03',
    badge: 'Gotra & Horoscope Compatibility',
    titlePrefix: 'Thoughtful Matches for ',
    titleHighlight: 'Families',
    titleSuffix: ' Who Value Roots',
    description:
      'Filter seamlessly by Gotra, sub-caste, education, and city—and print or save clean official community biodata sheets in one click.',
    primaryCta: { label: 'Browse Verified Directory', href: '/login' },
    secondaryCta: { label: 'View Biodata Parameters', href: '#heritage-biodata' },
    image:
      'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Traditional floral wedding mandap decor',
    cardCaptionTitle: 'Printable Official Biodata',
    cardCaptionSub: 'Structured for easy family review & sharing',
  },
];

const SLIDE_DURATION = 4500;

export default function HeroSlider() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (paused) return;

    const tickMs = 50;
    const step = (tickMs / SLIDE_DURATION) * 100;

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev + step >= 100) {
          setActiveIndex((idx) => (idx + 1) % SLIDES.length);
          return 0;
        }
        return prev + step;
      });
    }, tickMs);

    return () => clearInterval(interval);
  }, [paused]);

  const goToSlide = (idx: number) => {
    setActiveIndex(idx);
    setProgress(0);
  };

  const prevSlide = () => {
    goToSlide((activeIndex - 1 + SLIDES.length) % SLIDES.length);
  };

  const nextSlide = () => {
    goToSlide((activeIndex + 1) % SLIDES.length);
  };

  const current = SLIDES[activeIndex];

  return (
    <section
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative overflow-hidden py-12 sm:py-16 lg:py-20"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Editorial Content with Smooth Keyed Fade-Up */}
          <div className="lg:col-span-6 space-y-6">
            <div
              key={current.id}
              className="space-y-6 animate-[fadeSlideUp_0.65s_cubic-bezier(0.22,1,0.36,1)_forwards]"
            >
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FAF3E3] border border-[#E5D2AA] text-xs font-semibold text-[#7A5218]">
                <Sparkles className="w-3.5 h-3.5 text-[#9A6B26]" />
                {current.badge}
              </span>

              <h1 className="font-editorial text-4xl sm:text-5xl lg:text-[54px] font-bold text-[#1E1412] leading-[1.08] tracking-tight">
                {current.titlePrefix}
                <span className="italic text-[#8B1E2B]">
                  {current.titleHighlight}
                </span>
                {current.titleSuffix}
              </h1>

              <p className="text-sm sm:text-base text-[#594644] leading-relaxed max-w-xl">
                {current.description}
              </p>

              {/* Primary & Secondary CTAs */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href={current.primaryCta.href}
                  className="px-6 py-3.5 rounded-full bg-[#8B1E2B] hover:bg-[#701621] text-white text-sm font-semibold inline-flex items-center gap-2 shadow-sm transition"
                >
                  {current.primaryCta.label}
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <a
                  href={current.secondaryCta.href}
                  className="px-6 py-3.5 rounded-full bg-[#FFFDF9] border border-[#DFD3BE] hover:border-[#8B1E2B] text-sm font-semibold text-[#2B181A] hover:text-[#8B1E2B] transition"
                >
                  {current.secondaryCta.label}
                </a>
              </div>
            </div>

            {/* Slider Controls: Animated Progress Pill + Counter + Prev/Next */}
            <div className="pt-4 flex items-center justify-between max-w-md">
              <div className="flex items-center gap-2">
                {SLIDES.map((slide, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={slide.id}
                      type="button"
                      onClick={() => goToSlide(idx)}
                      aria-label={`Go to slide ${idx + 1}`}
                      className={`relative h-2.5 rounded-full overflow-hidden transition-all duration-500 ${
                        isActive
                          ? 'w-10 bg-[#E6D6BC]'
                          : 'w-2.5 bg-[#D8C8AC] hover:bg-[#B89F74]'
                      }`}
                    >
                      {isActive && (
                        <span
                          className="absolute inset-y-0 left-0 bg-[#8B1E2B] rounded-full transition-[width] duration-75 ease-linear"
                          style={{ width: `${progress}%` }}
                        />
                      )}
                    </button>
                  );
                })}
                <span className="ml-2 text-xs font-bold tracking-widest text-[#9A6B26]">
                  {current.id} / 0{SLIDES.length}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={prevSlide}
                  aria-label="Previous slide"
                  className="w-10 h-10 rounded-full bg-[#FFFDF9] border border-[#DFD3BE] text-[#3A2326] hover:border-[#8B1E2B] hover:text-[#8B1E2B] flex items-center justify-center transition"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={nextSlide}
                  aria-label="Next slide"
                  className="w-10 h-10 rounded-full bg-[#FFFDF9] border border-[#DFD3BE] text-[#3A2326] hover:border-[#8B1E2B] hover:text-[#8B1E2B] flex items-center justify-center transition"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Right Framed Heritage Image Card with Smooth Crossfade & Subtle Zoom */}
          <div className="lg:col-span-6">
            <div className="relative rounded-[28px] bg-[#FFFDF9] p-3 border border-[#E5D8C0] shadow-[0_24px_55px_-20px_rgba(36,19,21,0.22)]">
              <div className="relative h-[380px] sm:h-[440px] rounded-[20px] overflow-hidden bg-[#2B1417]">
                {SLIDES.map((slide, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <img
                      key={slide.id}
                      src={slide.image}
                      alt={slide.imageAlt}
                      className={`absolute inset-0 w-full h-full object-cover transition-all duration-1000 ease-out ${
                        isActive
                          ? 'opacity-100 scale-100'
                          : 'opacity-0 scale-105 pointer-events-none'
                      }`}
                    />
                  );
                })}

                {/* Warm Gradient Scrim */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#1E0E10]/90 via-[#1E0E10]/25 to-transparent" />

                {/* Top Floating Verification Pill */}
                <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FFFDF9]/95 backdrop-blur-xs text-[11px] font-bold text-[#196B42] shadow-xs">
                    <BadgeCheck className="w-3.5 h-3.5" /> Verified Community
                  </span>
                  <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#241315]/90 backdrop-blur-xs text-[11px] font-semibold text-[#F5E4C3]">
                    <Lock className="w-3 h-3 text-[#E5C27A]" /> Privacy Protected
                  </span>
                </div>

                {/* Bottom Overlay Content Card */}
                <div
                  key={`caption-${current.id}`}
                  className="absolute bottom-4 left-4 right-4 rounded-2xl bg-[#FFFDF9]/95 backdrop-blur-md border border-[#E8DEC8] p-4 sm:p-5 flex items-center justify-between gap-4 shadow-lg animate-[fadeSlideUp_0.65s_cubic-bezier(0.22,1,0.36,1)_forwards]"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-11 h-11 rounded-xl bg-[#FBECEF] text-[#8B1E2B] flex items-center justify-center shrink-0">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-editorial text-lg sm:text-xl font-bold text-[#1E1412] truncate">
                        {current.cardCaptionTitle}
                      </p>
                      <p className="text-xs text-[#5E4B49] truncate">
                        {current.cardCaptionSub}
                      </p>
                    </div>
                  </div>

                  <span className="hidden sm:inline-block text-xs font-bold text-[#8B1E2B] bg-[#FAF3E3] border border-[#E5D2AA] px-3 py-1.5 rounded-full shrink-0">
                    {current.id} / 0{SLIDES.length}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx global>{`
        @keyframes fadeSlideUp {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </section>
  );
}
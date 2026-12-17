'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import BrandLogo from '@/components/BrandLogo';
import { useToast } from '@/components/ToastProvider';
import {
  LogOut,
  ShieldCheck,
  ChevronDown,
  Heart,
  Sparkles,
  UserPen,
} from 'lucide-react';

interface NavbarProps {
  profileName: string;
  profileCode: string;
  isAdmin?: boolean;
}

export default function Navbar({
  profileName,
  profileCode,
  isAdmin = false,
}: NavbarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const supabase = createClient();
  const toast = useToast();

  const [menuOpen, setMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setMenuOpen(false);
      }
    };

    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const handleSignOut = async () => {
    setMenuOpen(false);
    const { error } = await supabase.auth.signOut();
    if (error) {
      toast.error(error.message || 'Could not sign out. Please try again.');
      return;
    }
    toast.info('Signed out successfully.');
    router.push('/login');
    router.refresh();
  };

  const navLinkClass = (href: string) =>
    pathname === href
      ? 'px-3.5 py-1.5 rounded-full bg-[#8B1E2B] text-[#FFFDF9] font-semibold shadow-2xs'
      : 'px-3.5 py-1.5 rounded-full text-[#3A2326] font-medium hover:bg-[#F3ECE0] hover:text-[#8B1E2B] transition';

  const initials = (profileName || 'M').trim().charAt(0).toUpperCase();

  return (
    <header className="sticky top-0 z-30 border-b border-[#E5D8C0] bg-[#FAF7F2]/95 backdrop-blur-md no-print">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between gap-3">
        <BrandLogo href="/matches" />

        {/* Primary Links + User Menu Dropdown */}
        <div className="flex items-center gap-2 sm:gap-3 text-xs sm:text-sm">
          <Link href="/matches" className={navLinkClass('/matches')}>
            Matches
          </Link>

          <Link href="/interests" className={navLinkClass('/interests')}>
            Interests
          </Link>

          {/* User Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-haspopup="menu"
              className={`inline-flex items-center gap-2 pl-1.5 pr-3 py-1.5 rounded-full border transition ${
                menuOpen
                  ? 'bg-[#FFFDF9] border-[#8B1E2B] shadow-sm'
                  : 'bg-[#FFFDF9] border-[#DFD3BE] hover:border-[#C9A25B]'
              }`}
            >
              <span className="w-7 h-7 rounded-full bg-gradient-to-br from-[#8B1E2B] to-[#5E111B] text-[#F6E5BE] text-xs font-bold flex items-center justify-center shrink-0">
                {initials}
              </span>

              <span className="hidden sm:flex flex-col items-start text-left leading-tight">
                <span className="text-xs font-bold text-[#1E1412] max-w-[110px] truncate">
                  {profileName}
                </span>
                <span className="text-[10px] font-semibold text-[#9A6B26] tracking-wider">
                  {profileCode}
                </span>
              </span>

              <ChevronDown
                className={`w-3.5 h-3.5 text-[#6E5956] transition-transform duration-200 ${
                  menuOpen ? 'rotate-180 text-[#8B1E2B]' : ''
                }`}
              />
            </button>

            {menuOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2.5 w-64 rounded-2xl bg-[#FFFDF9] border border-[#E5D8C0] shadow-[0_18px_40px_-12px_rgba(36,19,21,0.2)] overflow-hidden z-40"
              >
                {/* Dropdown Header */}
                <div className="px-4 py-3.5 bg-gradient-to-r from-[#FAF3E3] to-[#F6ECE0] border-b border-[#EAE0CE]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] uppercase tracking-[0.18em] font-bold text-[#9A6B26]">
                      {profileCode}
                    </span>
                    {isAdmin && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#241315] text-[#F5E4C3] text-[10px] font-semibold">
                        <ShieldCheck className="w-3 h-3 text-[#E5C27A]" /> Admin
                      </span>
                    )}
                  </div>
                  <p className="font-editorial text-lg font-bold text-[#1E1412] truncate mt-0.5">
                    {profileName}
                  </p>
                </div>

                {/* Menu Items */}
                <div className="p-1.5 space-y-0.5 text-xs font-semibold text-[#2B181A]">
                  <Link
                    href="/my-profile"
                    onClick={() => setMenuOpen(false)}
                    className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl transition ${
                      pathname === '/my-profile'
                        ? 'bg-[#FBECEF] text-[#8B1E2B]'
                        : 'hover:bg-[#FAF7F2]'
                    }`}
                  >
                    <UserPen className="w-4 h-4 text-[#9A6B26]" />
                    Edit My Profile & Privacy
                  </Link>

                  <Link
                    href="/matches"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-[#FAF7F2] transition"
                  >
                    <Sparkles className="w-4 h-4 text-[#9A6B26]" />
                    Browse Verified Matches
                  </Link>

                  <Link
                    href="/interests"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-[#FAF7F2] transition"
                  >
                    <Heart className="w-4 h-4 text-[#8B1E2B]" />
                    Interests & Connections
                  </Link>

                  {isAdmin && (
                    <Link
                      href="/admin"
                      onClick={() => setMenuOpen(false)}
                      className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl transition ${
                        pathname === '/admin'
                          ? 'bg-[#241315] text-[#F5E4C3]'
                          : 'hover:bg-[#FAF7F2] text-[#241315]'
                      }`}
                    >
                      <ShieldCheck className="w-4 h-4 text-[#8B1E2B]" />
                      Admin Verification Panel
                    </Link>
                  )}
                </div>

                {/* Sign Out Footer */}
                <div className="p-1.5 border-t border-[#EFE6D6] bg-[#FAF7F2]/60">
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-[#8B1E2B] hover:bg-[#FBECEF] transition"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

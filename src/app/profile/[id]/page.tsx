import Link from 'next/link';
import { redirect, notFound } from 'next/navigation';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import Navbar from '@/components/Navbar';
import PrintBiodataButton from '@/components/PrintBiodataButton';
import BiodataInterestButton from '@/components/BiodataInterestButton';
import {
  ArrowLeft,
  BadgeCheck,
  Lock,
  Phone,
  MessageCircle,
  MapPin,
  Briefcase,
  GraduationCap,
  Users,
  Sparkles,
  ScrollText,
} from 'lucide-react';

function calculateAge(dob: string): number {
  const birth = new Date(dob);
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
  return age;
}

export default async function ProfileDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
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

  if (!user) redirect('/login');

  const [{ data: myProfile }, { data: profile }] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user.id).single(),
    supabase.from('profiles').select('*').eq('id', id).single(),
  ]);

  if (!myProfile) redirect('/register');
  if (!profile) notFound();

  const { data: interest } = await supabase
    .from('interests')
    .select('id, status, sender_id')
    .or(
      `and(sender_id.eq.${user.id},receiver_id.eq.${id}),and(sender_id.eq.${id},receiver_id.eq.${user.id})`
    )
    .maybeSingle();

  const isConnected = interest?.status === 'accepted' || user.id === id;
  const isPhotoBlurred = profile.blur_photos_by_default && !isConnected;

  let contact: { phone_number: string; whatsapp_number: string | null } | null =
    null;
  if (isConnected) {
    const { data: contactData } = await supabase
      .from('private_contacts')
      .select('phone_number, whatsapp_number')
      .eq('profile_id', id)
      .maybeSingle();
    contact = contactData;
  }

  const waNumber = (
    contact?.whatsapp_number ||
    contact?.phone_number ||
    ''
  ).replace(/[^0-9]/g, '');

  return (
    <div className="min-h-screen heritage-hero-bg">
      <Navbar
        profileName={myProfile.full_name}
        profileCode={myProfile.profile_code}
        isAdmin={myProfile.is_admin}
      />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        {/* Top Navigation & Print Action */}
        <div className="flex items-center justify-between gap-4 mb-6 no-print">
          <Link
            href="/matches"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5E4B49] hover:text-[#8B1E2B] transition"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Matches
          </Link>

          <PrintBiodataButton />
        </div>

        {/* Heritage Biodata Sheet */}
        <div className="bg-[#FFFDF9] rounded-3xl border border-[#E5D8C0] overflow-hidden shadow-[0_18px_45px_-18px_rgba(36,19,21,0.14)]">
          {/* Top Gold & Maroon Ornamental Bar */}
          <div className="bg-gradient-to-r from-[#2B1417] via-[#4A191F] to-[#2B1417] px-6 sm:px-8 py-3.5 flex items-center justify-between text-xs text-[#F5E4C3]">
            <span className="inline-flex items-center gap-2 font-semibold tracking-wider uppercase text-[11px]">
              <ScrollText className="w-3.5 h-3.5 text-[#E5C27A]" />
              Mahindra Matrimony • Official Community Biodata
            </span>
            <span className="font-bold tracking-widest text-[#E5C27A]">
              {profile.profile_code}
            </span>
          </div>

          {/* Portrait & Primary Header */}
          <div className="p-6 sm:p-8 border-b border-[#EFE6D6] flex flex-col sm:flex-row gap-6 items-center sm:items-start bg-gradient-to-b from-[#FAF5EB]/60 to-transparent">
            <div className="relative w-40 h-48 rounded-2xl bg-[#F3ECE0] overflow-hidden shrink-0 border-2 border-[#E2CFA8] shadow-sm">
              {profile.avatar_url ? (
                <img
                  src={profile.avatar_url}
                  alt={profile.full_name}
                  className={`w-full h-full object-cover ${
                    isPhotoBlurred ? 'blur-md scale-105' : ''
                  }`}
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-[#8B7672] text-xs gap-1">
                  <span className="font-editorial text-3xl font-bold text-[#8B1E2B]/60">
                    {profile.full_name?.charAt(0)?.toUpperCase() || 'M'}
                  </span>
                  <span>No Portrait</span>
                </div>
              )}

              {isPhotoBlurred && profile.avatar_url && (
                <div className="absolute inset-0 bg-[#1E1412]/35 flex flex-col items-center justify-center text-white p-2 text-center">
                  <Lock className="w-5 h-5 mb-1" />
                  <span className="text-[11px] font-semibold">
                    Accept interest to view
                  </span>
                </div>
              )}
            </div>

            <div className="flex-1 text-center sm:text-left space-y-2.5">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <span className="px-3 py-0.5 rounded-full bg-[#241315] text-[#F5E4C3] text-xs font-bold tracking-wider">
                  {profile.profile_code}
                </span>
                {profile.is_verified && (
                  <span className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full bg-[#EAF6EF] text-[#196B42] text-xs font-semibold">
                    <BadgeCheck className="w-3.5 h-3.5" /> Admin Verified
                  </span>
                )}
                <span className="px-2.5 py-0.5 rounded-full bg-[#FAF3E3] border border-[#EAD9B7] text-[#7A5218] text-xs font-medium capitalize">
                  Managed by {profile.managed_by || 'Self'}
                </span>
              </div>

              <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#1E1412]">
                {profile.full_name}
              </h1>

              <p className="text-sm font-semibold text-[#8B1E2B]">
                {calculateAge(profile.dob)} Years
                {profile.height_cm ? ` • ${profile.height_cm} cm` : ''} •{' '}
                <span className="capitalize">
                  {(profile.marital_status || 'never_married').replace('_', ' ')}
                </span>
              </p>

              <div className="pt-2 flex flex-wrap justify-center sm:justify-start gap-4 text-xs font-medium text-[#594644]">
                {profile.education && (
                  <span className="inline-flex items-center gap-1.5">
                    <GraduationCap className="w-4 h-4 text-[#9A6B26]" />
                    {profile.education}
                  </span>
                )}
                {profile.profession && (
                  <span className="inline-flex items-center gap-1.5">
                    <Briefcase className="w-4 h-4 text-[#9A6B26]" />
                    {profile.profession}
                  </span>
                )}
                {profile.work_location && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-[#9A6B26]" />
                    {profile.work_location}
                  </span>
                )}
              </div>

              {user.id !== id && (
                <div className="pt-2">
                  <BiodataInterestButton
                    currentUserId={user.id}
                    targetProfileId={id}
                    targetName={profile.full_name}
                    initialStatus={
                      (interest?.status as 'pending' | 'accepted' | 'declined') ||
                      null
                    }
                  />
                </div>
              )}
            </div>
          </div>

          {/* Two-Column Biodata Details */}
          <div className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Horoscope & Community */}
            <div className="rounded-2xl bg-[#FAF7F2] border border-[#EAE0CE] p-5 space-y-3">
              <h2 className="font-editorial text-xl font-bold text-[#1E1412] flex items-center gap-2 border-b border-[#E5D8C0] pb-2.5">
                <Sparkles className="w-4 h-4 text-[#9A6B26]" /> Community & Horoscope
              </h2>
              <dl className="grid grid-cols-2 gap-y-3 text-xs">
                <dt className="text-[#735D5A]">Sub-Caste</dt>
                <dd className="font-semibold text-[#1E1412]">
                  {profile.sub_caste || '-'}
                </dd>
                <dt className="text-[#735D5A]">Gotra / Gothram</dt>
                <dd className="font-semibold text-[#1E1412]">
                  {profile.gotra || '-'}
                </dd>
                <dt className="text-[#735D5A]">Rashi</dt>
                <dd className="font-semibold text-[#1E1412]">
                  {profile.rashi || '-'}
                </dd>
                <dt className="text-[#735D5A]">Nakshatra</dt>
                <dd className="font-semibold text-[#1E1412]">
                  {profile.nakshatra || '-'}
                </dd>
                <dt className="text-[#735D5A]">Manglik Status</dt>
                <dd className="font-semibold text-[#1E1412] capitalize">
                  {(profile.manglik_status || 'No').replace('_', ' ')}
                </dd>
              </dl>
            </div>

            {/* Family Background */}
            <div className="rounded-2xl bg-[#FAF7F2] border border-[#EAE0CE] p-5 space-y-3">
              <h2 className="font-editorial text-xl font-bold text-[#1E1412] flex items-center gap-2 border-b border-[#E5D8C0] pb-2.5">
                <Users className="w-4 h-4 text-[#8B1E2B]" /> Family Background
              </h2>
              <dl className="grid grid-cols-2 gap-y-3 text-xs">
                <dt className="text-[#735D5A]">Native Place</dt>
                <dd className="font-semibold text-[#1E1412]">
                  {profile.native_place || '-'}
                </dd>
                <dt className="text-[#735D5A]">Father&apos;s Occupation</dt>
                <dd className="font-semibold text-[#1E1412]">
                  {profile.father_occupation || '-'}
                </dd>
                <dt className="text-[#735D5A]">Mother&apos;s Occupation</dt>
                <dd className="font-semibold text-[#1E1412]">
                  {profile.mother_occupation || '-'}
                </dd>
                <dt className="text-[#735D5A]">Siblings</dt>
                <dd className="font-semibold text-[#1E1412]">
                  {profile.siblings_info || '-'}
                </dd>
              </dl>
            </div>
          </div>

          {/* Contact Privacy Footer */}
          <div className="px-6 sm:px-8 py-5 bg-[#FAF3E3] border-t border-[#E5D8C0]">
            {isConnected && contact ? (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-[11px] font-bold text-[#196B42] uppercase tracking-wider">
                    Contact Details Unlocked
                  </p>
                  <p className="text-base font-bold text-[#1E1412] mt-0.5">
                    Phone: {contact.phone_number}
                  </p>
                </div>
                <div className="flex gap-2.5 no-print">
                  <a
                    href={`tel:${contact.phone_number}`}
                    className="px-4 py-2.5 bg-[#241315] text-[#FFFDF9] text-xs font-semibold rounded-full inline-flex items-center gap-1.5 hover:bg-[#3A2023] transition"
                  >
                    <Phone className="w-3.5 h-3.5 text-[#E5C27A]" /> Call Family
                  </a>
                  {waNumber && (
                    <a
                      href={`https://wa.me/${waNumber}?text=${encodeURIComponent(
                        `Namaste, we connected on Mahindra Matrimony (${profile.profile_code}).`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2.5 bg-[#196B42] text-white text-xs font-semibold rounded-full inline-flex items-center gap-1.5 hover:bg-[#145534] transition"
                    >
                      <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                    </a>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#594644]">
                <span className="flex items-center gap-2 font-medium">
                  <Lock className="w-4 h-4 text-[#8B1E2B] shrink-0" />
                  Phone and WhatsApp details remain protected until an interest request is accepted.
                </span>
                <Link
                  href="/interests"
                  className="text-[#8B1E2B] font-bold hover:underline shrink-0 no-print"
                >
                  Manage Interests →
                </Link>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}   
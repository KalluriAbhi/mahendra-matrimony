'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import {
  MapPin,
  Briefcase,
  GraduationCap,
  Heart,
  Check,
  Lock,
  BadgeCheck,
  Sparkles,
} from 'lucide-react';

export interface ProfileItem {
  id: string;
  profile_code: string;
  full_name: string;
  gender: string;
  dob: string;
  height_cm: number | null;
  sub_caste: string | null;
  gotra: string | null;
  rashi: string | null;
  nakshatra: string | null;
  education: string | null;
  profession: string | null;
  work_location: string | null;
  native_place: string | null;
  avatar_url: string | null;
  blur_photos_by_default: boolean;
  is_verified: boolean;
}

interface ProfileCardProps {
  profile: ProfileItem;
  currentUserId: string;
  initialInterestStatus?: 'pending' | 'accepted' | 'declined' | null;
}

function calculateAge(dob: string): number {
  const birth = new Date(dob);
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age;
}

export default function ProfileCard({
  profile,
  currentUserId,
  initialInterestStatus = null,
}: ProfileCardProps) {
  const supabase = createClient();
  const [interestStatus, setInterestStatus] = useState(initialInterestStatus);
  const [sending, setSending] = useState(false);

  const isPhotoBlurred =
    profile.blur_photos_by_default && interestStatus !== 'accepted';

  const handleSendInterest = async () => {
    setSending(true);
    const { error } = await supabase.from('interests').insert({
      sender_id: currentUserId,
      receiver_id: profile.id,
      status: 'pending',
    });

    if (!error) {
      setInterestStatus('pending');
    }
    setSending(false);
  };

  return (
    <article className="group bg-[#FFFDF9] rounded-3xl border border-[#E8DEC8] hover:border-[#C9A25B] shadow-[0_8px_28px_-12px_rgba(30,20,18,0.08)] hover:shadow-[0_18px_38px_-12px_rgba(139,30,43,0.14)] overflow-hidden flex flex-col transition-all duration-300">
      {/* Photo Frame */}
      <Link
        href={`/profile/${profile.id}`}
        className="block relative h-64 bg-[#F3ECE0] overflow-hidden"
      >
        {profile.avatar_url ? (
          <img
            src={profile.avatar_url}
            alt={profile.full_name}
            className={`w-full h-full object-cover transition duration-500 group-hover:scale-[1.03] ${
              isPhotoBlurred ? 'blur-md scale-105' : ''
            }`}
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-[#8B7672] text-xs gap-1 bg-gradient-to-br from-[#F6EFE2] to-[#ECE1CE]">
            <span className="font-editorial text-2xl font-bold text-[#8B1E2B]/60">
              {profile.full_name?.charAt(0)?.toUpperCase() || 'M'}
            </span>
            <span>Portrait Not Added</span>
          </div>
        )}

        {isPhotoBlurred && profile.avatar_url && (
          <div className="absolute inset-0 bg-[#1E1412]/35 backdrop-blur-[1px] flex flex-col items-center justify-center text-white px-4 text-center">
            <span className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center mb-1.5">
              <Lock className="w-4 h-4" />
            </span>
            <span className="text-xs font-semibold tracking-wide">
              Protected Until Interest Accepted
            </span>
          </div>
        )}

        <div className="absolute top-3.5 left-3.5 bg-[#1E1412]/80 backdrop-blur-xs text-[#F8E9C4] text-[11px] font-bold tracking-wider px-3 py-1 rounded-full">
          {profile.profile_code}
        </div>

        {profile.is_verified && (
          <div className="absolute top-3.5 right-3.5 bg-[#196B42] text-white text-[11px] font-semibold px-2.5 py-1 rounded-full inline-flex items-center gap-1 shadow-xs">
            <BadgeCheck className="w-3.5 h-3.5" /> Verified
          </div>
        )}
      </Link>

      {/* Biodata Content */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <div>
          <div className="flex items-baseline justify-between gap-2">
            <Link
              href={`/profile/${profile.id}`}
              className="font-editorial text-2xl font-bold text-[#1E1412] group-hover:text-[#8B1E2B] truncate transition"
            >
              {profile.full_name}
            </Link>
            <span className="text-xs font-bold text-[#8B1E2B] bg-[#FBECEF] px-2.5 py-1 rounded-full shrink-0">
              {calculateAge(profile.dob)} yrs
              {profile.height_cm ? ` • ${profile.height_cm}cm` : ''}
            </span>
          </div>

          {/* Heritage Pill Strip */}
          <div className="flex flex-wrap gap-1.5 mt-2.5">
            {profile.gotra && (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-md bg-[#FAF3E3] text-[#7A5218] border border-[#EAD9B7]">
                <Sparkles className="w-3 h-3 text-[#9A6B26]" /> Gotra: {profile.gotra}
              </span>
            )}
            {profile.rashi && (
              <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-md bg-[#F6F2EC] text-[#4F3D3B]">
                {profile.rashi}
              </span>
            )}
            {profile.sub_caste && (
              <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-md bg-[#F6F2EC] text-[#4F3D3B]">
                {profile.sub_caste}
              </span>
            )}
          </div>

          {/* Career & Location */}
          <div className="mt-3.5 space-y-1.5 text-xs text-[#594644]">
            {profile.education && (
              <div className="flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-[#9A6B26] shrink-0" />
                <span className="truncate">{profile.education}</span>
              </div>
            )}
            {profile.profession && (
              <div className="flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-[#9A6B26] shrink-0" />
                <span className="truncate">{profile.profession}</span>
              </div>
            )}
            {profile.work_location && (
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#9A6B26] shrink-0" />
                <span className="truncate">
                  {profile.work_location}
                  {profile.native_place ? ` • Native: ${profile.native_place}` : ''}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="pt-3.5 border-t border-[#EFE6D6] flex items-center gap-2">
          <Link
            href={`/profile/${profile.id}`}
            className="px-3.5 py-2.5 text-xs font-semibold text-[#2B181A] bg-[#F5EFE4] hover:bg-[#EAE0CE] rounded-xl transition shrink-0"
          >
            Biodata
          </Link>

          <div className="flex-1">
            {interestStatus === 'accepted' ? (
              <div className="w-full py-2.5 text-center text-xs font-bold text-[#196B42] bg-[#EAF6EF] rounded-xl">
                Connected
              </div>
            ) : interestStatus === 'pending' ? (
              <button
                disabled
                className="w-full py-2.5 flex items-center justify-center gap-1.5 text-xs font-semibold text-[#8A5A14] bg-[#FDF3DF] rounded-xl"
              >
                <Check className="w-4 h-4" /> Interest Sent
              </button>
            ) : (
              <button
                onClick={handleSendInterest}
                disabled={sending}
                className="w-full py-2.5 flex items-center justify-center gap-1.5 text-xs font-semibold text-white bg-[#8B1E2B] hover:bg-[#701621] rounded-xl shadow-xs transition disabled:opacity-60"
              >
                <Heart className="w-4 h-4" />
                {sending ? 'Sending...' : 'Send Interest'}
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
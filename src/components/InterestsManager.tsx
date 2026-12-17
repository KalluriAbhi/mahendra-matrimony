'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/components/ToastProvider';
import {
  Check,
  X,
  Phone,
  MessageCircle,
  Clock,
  CheckCircle2,
  UserCheck,
  Lock,
  ExternalLink,
} from 'lucide-react';

export interface InterestRecord {
  id: string;
  sender_id: string;
  receiver_id: string;
  status: 'pending' | 'accepted' | 'declined';
  created_at: string;
  other_profile: {
    id: string;
    profile_code: string;
    full_name: string;
    gender: string;
    dob: string;
    gotra: string | null;
    profession: string | null;
    work_location: string | null;
    avatar_url: string | null;
  };
  contact?: {
    phone_number: string;
    whatsapp_number: string | null;
  } | null;
}

interface InterestsManagerProps {
  currentUserId: string;
  initialInterests: InterestRecord[];
}

function getAge(dob: string): number {
  const birth = new Date(dob);
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
  return age;
}

export default function InterestsManager({
  currentUserId,
  initialInterests,
}: InterestsManagerProps) {
  const supabase = createClient();
  const toast = useToast();
  const [interests, setInterests] = useState<InterestRecord[]>(initialInterests);
  const [activeTab, setActiveTab] = useState<'received' | 'accepted' | 'sent'>(
    'received'
  );
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const handleAction = async (
    interestId: string,
    otherProfileId: string,
    otherProfileName: string,
    newStatus: 'accepted' | 'declined'
  ) => {
    setUpdatingId(interestId);

    const { error } = await supabase
      .from('interests')
      .update({ status: newStatus })
      .eq('id', interestId);

    if (!error) {
      let unlockedContact = null;

      // If accepted, RLS now permits fetching the other member's private_contacts
      if (newStatus === 'accepted') {
        const { data: contactData } = await supabase
          .from('private_contacts')
          .select('phone_number, whatsapp_number')
          .eq('profile_id', otherProfileId)
          .maybeSingle();

        unlockedContact = contactData || null;
      }

      setInterests((prev) =>
        prev.map((item) =>
          item.id === interestId
            ? { ...item, status: newStatus, contact: unlockedContact }
            : item
        )
      );

      if (newStatus === 'accepted') {
        setActiveTab('accepted');
        toast.success(
          `Connected with ${otherProfileName}! Contact details are now unlocked.`
        );
      } else {
        toast.info(`Interest from ${otherProfileName} declined.`);
      }
    } else {
      toast.error(error.message || 'Could not update interest status.');
    }

    setUpdatingId(null);
  };

  const receivedPending = interests.filter(
    (i) => i.receiver_id === currentUserId && i.status === 'pending'
  );
  const acceptedList = interests.filter((i) => i.status === 'accepted');
  const sentList = interests.filter(
    (i) => i.sender_id === currentUserId && i.status !== 'accepted'
  );

  const displayedList =
    activeTab === 'received'
      ? receivedPending
      : activeTab === 'accepted'
      ? acceptedList
      : sentList;

  return (
    <div className="space-y-6">
      {/* Heritage Tabs */}
      <div className="flex flex-wrap gap-2.5 border-b border-[#E5D8C0] pb-4">
        <button
          type="button"
          onClick={() => setActiveTab('received')}
          className={`px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition ${
            activeTab === 'received'
              ? 'bg-[#8B1E2B] text-white shadow-xs'
              : 'bg-[#FFFDF9] text-[#4F3D3B] border border-[#E3D8C3] hover:border-[#8B1E2B] hover:text-[#8B1E2B]'
          }`}
        >
          Received ({receivedPending.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('accepted')}
          className={`px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition ${
            activeTab === 'accepted'
              ? 'bg-[#196B42] text-white shadow-xs'
              : 'bg-[#FFFDF9] text-[#4F3D3B] border border-[#E3D8C3] hover:border-[#196B42] hover:text-[#196B42]'
          }`}
        >
          Accepted & Contacts ({acceptedList.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('sent')}
          className={`px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition ${
            activeTab === 'sent'
              ? 'bg-[#241315] text-[#F5E4C3] shadow-xs'
              : 'bg-[#FFFDF9] text-[#4F3D3B] border border-[#E3D8C3] hover:border-[#241315]'
          }`}
        >
          Sent ({sentList.length})
        </button>
      </div>

      {/* List */}
      {displayedList.length === 0 ? (
        <div className="bg-[#FFFDF9] rounded-2xl border border-[#E5D8C0] p-10 text-center text-sm text-[#6E5956]">
          No profiles in this section yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {displayedList.map((item) => {
            const p = item.other_profile;
            const waNumber = (
              item.contact?.whatsapp_number ||
              item.contact?.phone_number ||
              ''
            ).replace(/[^0-9]/g, '');

            return (
              <div
                key={item.id}
                className="bg-[#FFFDF9] rounded-2xl border border-[#E5D8C0] p-4 sm:p-5 flex gap-4 items-start shadow-[0_12px_30px_-18px_rgba(36,19,21,0.14)]"
              >
                {/* Avatar (Unblurred once accepted) */}
                <div className="relative w-20 h-24 rounded-xl bg-[#F3ECE0] border border-[#E6D8BE] overflow-hidden shrink-0">
                  {p.avatar_url ? (
                    <img
                      src={p.avatar_url}
                      alt={p.full_name}
                      className={`w-full h-full object-cover ${
                        item.status !== 'accepted' ? 'blur-sm scale-105' : ''
                      }`}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center font-editorial text-xl font-bold text-[#8B1E2B]/60">
                      {p.full_name?.charAt(0)?.toUpperCase() || 'M'}
                    </div>
                  )}

                  {item.status !== 'accepted' && p.avatar_url && (
                    <div className="absolute inset-0 bg-[#1E1412]/25 flex items-center justify-center text-white">
                      <Lock className="w-3.5 h-3.5" />
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold tracking-wider text-[#9A6B26] uppercase">
                      {p.profile_code}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {item.status === 'accepted' && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#196B42] bg-[#EAF6EF] px-2.5 py-0.5 rounded-full">
                          <UserCheck className="w-3 h-3" /> Connected
                        </span>
                      )}
                      <Link
                        href={`/profile/${p.id}`}
                        aria-label={`View ${p.full_name} biodata`}
                        className="text-[#735D5A] hover:text-[#8B1E2B] transition"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>

                  <h3 className="font-editorial text-xl font-bold text-[#1E1412] truncate mt-0.5">
                    {p.full_name}, {getAge(p.dob)} yrs
                  </h3>
                  <p className="text-xs text-[#594644] truncate">
                    {p.profession || 'Professional'} • {p.work_location || 'India'}
                  </p>
                  {p.gotra && (
                    <p className="text-xs text-[#735D5A] mt-0.5">
                      Gotra: <span className="font-medium text-[#3A2326]">{p.gotra}</span>
                    </p>
                  )}

                  {/* Tab-specific Actions */}
                  {activeTab === 'received' && (
                    <div className="flex items-center gap-2 mt-3.5">
                      <button
                        type="button"
                        onClick={() =>
                          handleAction(item.id, p.id, p.full_name, 'accepted')
                        }
                        disabled={updatingId === item.id}
                        className="flex-1 py-2 px-3 bg-[#196B42] hover:bg-[#145534] text-white text-xs font-semibold rounded-full flex items-center justify-center gap-1 transition disabled:opacity-60"
                      >
                        <Check className="w-3.5 h-3.5" /> Accept
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleAction(item.id, p.id, p.full_name, 'declined')
                        }
                        disabled={updatingId === item.id}
                        className="py-2 px-3.5 bg-[#FAF5EB] border border-[#E3D8C3] hover:bg-[#FDF2F3] hover:border-[#F2CFD3] hover:text-[#8B1E2B] text-[#4F3D3B] text-xs font-semibold rounded-full flex items-center justify-center gap-1 transition disabled:opacity-60"
                      >
                        <X className="w-3.5 h-3.5" /> Decline
                      </button>
                    </div>
                  )}

                  {activeTab === 'accepted' && item.contact && (
                    <div className="mt-3.5 pt-3 border-t border-[#EFE6D6] space-y-2">
                      <div className="text-xs font-medium text-[#3A2326]">
                        Phone:{' '}
                        <span className="font-bold text-[#1E1412]">
                          {item.contact.phone_number}
                        </span>
                      </div>
                      <div className="flex gap-2">
                        <a
                          href={`tel:${item.contact.phone_number}`}
                          className="flex-1 py-2 px-3 bg-[#241315] hover:bg-[#3A2023] text-[#FFFDF9] text-xs font-semibold rounded-full flex items-center justify-center gap-1.5 transition"
                        >
                          <Phone className="w-3.5 h-3.5 text-[#E5C27A]" /> Call
                        </a>
                        {waNumber && (
                          <a
                            href={`https://wa.me/${waNumber}?text=${encodeURIComponent(
                              `Namaste, we connected on Mahindra Matrimony (${p.profile_code}).`
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex-1 py-2 px-3 bg-[#196B42] hover:bg-[#145534] text-white text-xs font-semibold rounded-full flex items-center justify-center gap-1.5 transition"
                          >
                            <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                          </a>
                        )}
                      </div>
                    </div>
                  )}

                  {activeTab === 'sent' && (
                    <div className="mt-3.5">
                      {item.status === 'pending' ? (
                        <span className="inline-flex items-center gap-1 text-xs text-[#7A5218] bg-[#FAF3E3] border border-[#E5D2AA] px-3 py-1 rounded-full font-semibold">
                          <Clock className="w-3.5 h-3.5" /> Awaiting Response
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs text-[#8B1E2B] bg-[#FDF2F3] border border-[#F2CFD3] px-3 py-1 rounded-full font-semibold">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Declined
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

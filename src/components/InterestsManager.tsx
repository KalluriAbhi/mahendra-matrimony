'use client';

import React, { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import {
  Check,
  X,
  Phone,
  MessageCircle,
  Clock,
  CheckCircle2,
  UserCheck,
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
  const [interests, setInterests] = useState<InterestRecord[]>(initialInterests);
  const [activeTab, setActiveTab] = useState<'received' | 'accepted' | 'sent'>(
    'received'
  );
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const handleAction = async (
    interestId: string,
    otherProfileId: string,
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
          .single();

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
      }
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
      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-gray-200 pb-3">
        <button
          onClick={() => setActiveTab('received')}
          className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${
            activeTab === 'received'
              ? 'bg-rose-600 text-white'
              : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
          }`}
        >
          Received ({receivedPending.length})
        </button>

        <button
          onClick={() => setActiveTab('accepted')}
          className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${
            activeTab === 'accepted'
              ? 'bg-emerald-600 text-white'
              : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
          }`}
        >
          Accepted & Contacts ({acceptedList.length})
        </button>

        <button
          onClick={() => setActiveTab('sent')}
          className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${
            activeTab === 'sent'
              ? 'bg-gray-900 text-white'
              : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
          }`}
        >
          Sent ({sentList.length})
        </button>
      </div>

      {/* List */}
      {displayedList.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-10 text-center text-sm text-gray-500">
          No profiles in this section yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                className="bg-white rounded-2xl border border-gray-200 p-4 flex gap-4 items-start shadow-sm"
              >
                {/* Avatar (Unblurred once accepted) */}
                <div className="w-20 h-24 rounded-xl bg-gray-100 overflow-hidden shrink-0">
                  {p.avatar_url ? (
                    <img
                      src={p.avatar_url}
                      alt={p.full_name}
                      className={`w-full h-full object-cover ${
                        item.status !== 'accepted' ? 'blur-sm' : ''
                      }`}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[11px] text-gray-400">
                      No Photo
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-rose-600">
                      {p.profile_code}
                    </span>
                    {item.status === 'accepted' && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                        <UserCheck className="w-3 h-3" /> Connected
                      </span>
                    )}
                  </div>

                  <h3 className="font-bold text-gray-900 truncate mt-0.5">
                    {p.full_name}, {getAge(p.dob)} yrs
                  </h3>
                  <p className="text-xs text-gray-600 truncate">
                    {p.profession || 'Professional'} • {p.work_location || 'India'}
                  </p>
                  {p.gotra && (
                    <p className="text-xs text-gray-500 mt-0.5">
                      Gotra: {p.gotra}
                    </p>
                  )}

                  {/* Tab-specific Actions */}
                  {activeTab === 'received' && (
                    <div className="flex items-center gap-2 mt-3">
                      <button
                        onClick={() => handleAction(item.id, p.id, 'accepted')}
                        disabled={updatingId === item.id}
                        className="flex-1 py-1.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg flex items-center justify-center gap-1"
                      >
                        <Check className="w-3.5 h-3.5" /> Accept
                      </button>
                      <button
                        onClick={() => handleAction(item.id, p.id, 'declined')}
                        disabled={updatingId === item.id}
                        className="py-1.5 px-3 bg-gray-100 hover:bg-red-50 hover:text-red-600 text-gray-700 text-xs font-semibold rounded-lg flex items-center justify-center gap-1"
                      >
                        <X className="w-3.5 h-3.5" /> Decline
                      </button>
                    </div>
                  )}

                  {activeTab === 'accepted' && item.contact && (
                    <div className="mt-3 pt-2.5 border-t border-gray-100 space-y-2">
                      <div className="text-xs font-medium text-gray-800">
                        Phone: <span className="font-bold">{item.contact.phone_number}</span>
                      </div>
                      <div className="flex gap-2">
                        <a
                          href={`tel:${item.contact.phone_number}`}
                          className="flex-1 py-1.5 px-2.5 bg-gray-900 text-white text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 hover:bg-gray-800"
                        >
                          <Phone className="w-3.5 h-3.5" /> Call
                        </a>
                        {waNumber && (
                          <a
                            href={`https://wa.me/${waNumber}?text=${encodeURIComponent(
                              `Namaste, we connected on Mahindra Matrimony (${p.profile_code}).`
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex-1 py-1.5 px-2.5 bg-emerald-600 text-white text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 hover:bg-emerald-700"
                          >
                            <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                          </a>
                        )}
                      </div>
                    </div>
                  )}

                  {activeTab === 'sent' && (
                    <div className="mt-3">
                      {item.status === 'pending' ? (
                        <span className="inline-flex items-center gap-1 text-xs text-amber-700 bg-amber-50 px-2.5 py-1 rounded-md font-medium">
                          <Clock className="w-3.5 h-3.5" /> Awaiting Response
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs text-red-600 bg-red-50 px-2.5 py-1 rounded-md font-medium">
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
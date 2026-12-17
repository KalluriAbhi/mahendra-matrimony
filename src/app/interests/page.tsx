'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import Navbar from '@/components/Navbar';
import {
  Check,
  X,
  Phone,
  MessageCircle,
  Loader2,
  HeartHandshake,
  Send,
  Inbox,
} from 'lucide-react';

interface InterestProfile {
  id: string;
  profile_code: string;
  full_name: string;
  gotra: string | null;
  education: string | null;
  profession: string | null;
  work_location: string | null;
  avatar_url: string | null;
}

interface ContactInfo {
  phone_number: string;
  whatsapp_number: string | null;
}

interface InterestRecord {
  id: string;
  sender_id: string;
  receiver_id: string;
  status: 'pending' | 'accepted' | 'declined';
  created_at: string;
  otherProfile?: InterestProfile;
  contact?: ContactInfo | null;
}

export default function InterestsPage() {
  const supabase = createClient();
  const router = useRouter();

  const [userId, setUserId] = useState<string | null>(null);
  const [myProfile, setMyProfile] = useState<{
    full_name: string;
    profile_code: string;
    is_admin: boolean;
  } | null>(null);
  const [received, setReceived] = useState<InterestRecord[]>([]);
  const [sent, setSent] = useState<InterestRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      router.push('/login');
      return;
    }

    setUserId(user.id);

    const { data: me } = await supabase
      .from('profiles')
      .select('full_name, profile_code, is_admin')
      .eq('id', user.id)
      .single();

    if (me) setMyProfile(me);

    const { data: rows } = await supabase
      .from('interests')
      .select('*')
      .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`)
      .order('created_at', { ascending: false });

    const allRows = rows || [];
    const otherIds = Array.from(
      new Set(
        allRows.map((r) =>
          r.sender_id === user.id ? r.receiver_id : r.sender_id
        )
      )
    );

    let profileMap = new Map<string, InterestProfile>();
    if (otherIds.length > 0) {
      const { data: profilesData } = await supabase
        .from('profiles')
        .select(
          'id, profile_code, full_name, gotra, education, profession, work_location, avatar_url'
        )
        .in('id', otherIds);

      (profilesData || []).forEach((p) => profileMap.set(p.id, p));
    }

    const acceptedIds = allRows
      .filter((r) => r.status === 'accepted')
      .map((r) => (r.sender_id === user.id ? r.receiver_id : r.sender_id));

    let contactMap = new Map<string, ContactInfo>();
    if (acceptedIds.length > 0) {
      const { data: contactsData } = await supabase
        .from('private_contacts')
        .select('profile_id, phone_number, whatsapp_number')
        .in('profile_id', acceptedIds);

      (contactsData || []).forEach((c) =>
        contactMap.set(c.profile_id, {
          phone_number: c.phone_number,
          whatsapp_number: c.whatsapp_number,
        })
      );
    }

    const enriched: InterestRecord[] = allRows.map((r) => {
      const otherId = r.sender_id === user.id ? r.receiver_id : r.sender_id;
      return {
        ...r,
        otherProfile: profileMap.get(otherId),
        contact:
          r.status === 'accepted' ? contactMap.get(otherId) || null : null,
      };
    });

    setReceived(enriched.filter((r) => r.receiver_id === user.id));
    setSent(enriched.filter((r) => r.sender_id === user.id));
    setLoading(false);
  }, [router, supabase]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleDecision = async (
    interestId: string,
    decision: 'accepted' | 'declined'
  ) => {
    setUpdatingId(interestId);
    const { error } = await supabase
      .from('interests')
      .update({ status: decision, updated_at: new Date().toISOString() })
      .eq('id', interestId);

    if (!error) {
      await loadData();
    }
    setUpdatingId(null);
  };

  if (loading || !userId) {
    return (
      <div className="min-h-screen heritage-hero-bg flex items-center justify-center">
        <Loader2 className="w-7 h-7 animate-spin text-[#8B1E2B]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen heritage-hero-bg">
      <Navbar
        profileName={myProfile?.full_name || 'Member'}
        profileCode={myProfile?.profile_code || ''}
        isAdmin={!!myProfile?.is_admin}
      />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-10">
        <div>
          <span className="text-[11px] uppercase tracking-[0.2em] font-bold text-[#9A6B26]">
            Mutual Introductions
          </span>
          <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#1E1412] mt-0.5">
            Interests & Family Connections
          </h1>
          <p className="text-sm text-[#5E4B49] mt-1">
            Accepting an interest reveals portraits and unlocks direct Phone and
            WhatsApp contact details.
          </p>
        </div>

        {/* Received Interests */}
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <Inbox className="w-4 h-4 text-[#8B1E2B]" />
            <h2 className="font-editorial text-2xl font-bold text-[#1E1412]">
              Received Requests ({received.length})
            </h2>
          </div>

          {received.length === 0 ? (
            <div className="bg-[#FFFDF9] rounded-2xl border border-[#E8DEC8] p-8 text-center text-sm text-[#6E5956]">
              No incoming interest requests yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {received.map((item) => {
                const p = item.otherProfile;
                const waNum = (
                  item.contact?.whatsapp_number ||
                  item.contact?.phone_number ||
                  ''
                ).replace(/[^0-9]/g, '');

                return (
                  <div
                    key={item.id}
                    className="bg-[#FFFDF9] rounded-2xl border border-[#E8DEC8] p-5 space-y-4 shadow-2xs"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="text-[11px] font-bold text-[#8B1E2B] bg-[#FBECEF] px-2.5 py-0.5 rounded-full">
                          {p?.profile_code}
                        </span>
                        <h3 className="font-editorial text-2xl font-bold text-[#1E1412] mt-1.5">
                          {p?.full_name || 'Member'}
                        </h3>
                        <p className="text-xs text-[#6E5956]">
                          Gotra: {p?.gotra || 'N/A'} • {p?.education || '-'}
                        </p>
                        <p className="text-xs text-[#6E5956]">
                          {p?.profession || '-'} • {p?.work_location || '-'}
                        </p>
                      </div>

                      {p && (
                        <Link
                          href={`/profile/${p.id}`}
                          className="text-xs font-semibold text-[#8B1E2B] hover:underline shrink-0"
                        >
                          Biodata →
                        </Link>
                      )}
                    </div>

                    {item.status === 'pending' && (
                      <div className="flex gap-2.5 pt-2 border-t border-[#F0E7D6]">
                        <button
                          onClick={() => handleDecision(item.id, 'accepted')}
                          disabled={updatingId === item.id}
                          className="flex-1 py-2 bg-[#196B42] hover:bg-[#145534] text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-1 transition"
                        >
                          <Check className="w-4 h-4" /> Accept & Unlock
                        </button>
                        <button
                          onClick={() => handleDecision(item.id, 'declined')}
                          disabled={updatingId === item.id}
                          className="px-4 py-2 bg-[#F5EFE4] hover:bg-[#EAE0CE] text-[#3A2326] text-xs font-semibold rounded-xl flex items-center justify-center gap-1 transition"
                        >
                          <X className="w-4 h-4" /> Decline
                        </button>
                      </div>
                    )}

                    {item.status === 'accepted' && item.contact && (
                      <div className="p-3.5 rounded-xl bg-[#EAF6EF] border border-[#C6E6D4] space-y-2.5">
                        <p className="text-xs font-bold text-[#196B42] flex items-center gap-1.5">
                          <HeartHandshake className="w-4 h-4" /> Connected •{' '}
                          {item.contact.phone_number}
                        </p>
                        <div className="flex gap-2">
                          <a
                            href={`tel:${item.contact.phone_number}`}
                            className="flex-1 py-2 bg-[#241315] text-[#FFFDF9] text-xs font-semibold rounded-lg flex items-center justify-center gap-1"
                          >
                            <Phone className="w-3.5 h-3.5 text-[#E5C27A]" /> Call
                          </a>
                          {waNum && (
                            <a
                              href={`https://wa.me/${waNum}?text=${encodeURIComponent(
                                `Namaste, we connected on Mahindra Matrimony (${p?.profile_code}).`
                              )}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex-1 py-2 bg-[#196B42] text-white text-xs font-semibold rounded-lg flex items-center justify-center gap-1"
                            >
                              <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                            </a>
                          )}
                        </div>
                      </div>
                    )}

                    {item.status === 'declined' && (
                      <p className="text-xs text-[#8B7672] italic pt-1">
                        Request declined
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Sent Interests */}
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <Send className="w-4 h-4 text-[#9A6B26]" />
            <h2 className="font-editorial text-2xl font-bold text-[#1E1412]">
              Sent Requests ({sent.length})
            </h2>
          </div>

          {sent.length === 0 ? (
            <div className="bg-[#FFFDF9] rounded-2xl border border-[#E8DEC8] p-8 text-center text-sm text-[#6E5956]">
              You haven&apos;t sent any interest requests yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {sent.map((item) => {
                const p = item.otherProfile;
                const waNum = (
                  item.contact?.whatsapp_number ||
                  item.contact?.phone_number ||
                  ''
                ).replace(/[^0-9]/g, '');

                return (
                  <div
                    key={item.id}
                    className="bg-[#FFFDF9] rounded-2xl border border-[#E8DEC8] p-5 space-y-4 shadow-2xs"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="text-[11px] font-bold text-[#8B1E2B] bg-[#FBECEF] px-2.5 py-0.5 rounded-full">
                          {p?.profile_code}
                        </span>
                        <h3 className="font-editorial text-2xl font-bold text-[#1E1412] mt-1.5">
                          {p?.full_name || 'Member'}
                        </h3>
                        <p className="text-xs text-[#6E5956]">
                          Gotra: {p?.gotra || 'N/A'} • {p?.work_location || '-'}
                        </p>
                      </div>

                      <div className="flex flex-col items-end gap-1.5">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[11px] font-bold capitalize ${
                            item.status === 'accepted'
                              ? 'bg-[#EAF6EF] text-[#196B42]'
                              : item.status === 'declined'
                              ? 'bg-red-50 text-red-700'
                              : 'bg-[#FDF3DF] text-[#8A5A14]'
                          }`}
                        >
                          {item.status}
                        </span>
                        {p && (
                          <Link
                            href={`/profile/${p.id}`}
                            className="text-xs font-semibold text-[#8B1E2B] hover:underline"
                          >
                            Biodata →
                          </Link>
                        )}
                      </div>
                    </div>

                    {item.status === 'accepted' && item.contact && (
                      <div className="p-3.5 rounded-xl bg-[#EAF6EF] border border-[#C6E6D4] space-y-2.5">
                        <p className="text-xs font-bold text-[#196B42]">
                          Accepted • Phone: {item.contact.phone_number}
                        </p>
                        <div className="flex gap-2">
                          <a
                            href={`tel:${item.contact.phone_number}`}
                            className="flex-1 py-2 bg-[#241315] text-[#FFFDF9] text-xs font-semibold rounded-lg flex items-center justify-center gap-1"
                          >
                            <Phone className="w-3.5 h-3.5 text-[#E5C27A]" /> Call
                          </a>
                          {waNum && (
                            <a
                              href={`https://wa.me/${waNum}?text=${encodeURIComponent(
                                `Namaste, we connected on Mahindra Matrimony (${p?.profile_code}).`
                              )}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex-1 py-2 bg-[#196B42] text-white text-xs font-semibold rounded-lg flex items-center justify-center gap-1"
                            >
                              <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                            </a>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
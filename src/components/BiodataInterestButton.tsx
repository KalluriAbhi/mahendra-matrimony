'use client';

import React, { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/components/ToastProvider';
import { Heart, Check, HeartHandshake } from 'lucide-react';

interface BiodataInterestButtonProps {
  currentUserId: string;
  targetProfileId: string;
  targetName: string;
  initialStatus: 'pending' | 'accepted' | 'declined' | null;
}

export default function BiodataInterestButton({
  currentUserId,
  targetProfileId,
  targetName,
  initialStatus,
}: BiodataInterestButtonProps) {
  const supabase = createClient();
  const toast = useToast();
  const [status, setStatus] = useState(initialStatus);
  const [sending, setSending] = useState(false);

  const handleSend = async () => {
    setSending(true);
    const { error } = await supabase.from('interests').insert({
      sender_id: currentUserId,
      receiver_id: targetProfileId,
      status: 'pending',
    });

    if (!error) {
      setStatus('pending');
      toast.success(`Interest request sent to ${targetName.split(' ')[0]}!`);
    } else {
      toast.error(error.message || 'Could not send interest request.');
    }
    setSending(false);
  };

  if (status === 'accepted') {
    return (
      <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#EAF6EF] text-[#196B42] text-xs font-bold">
        <HeartHandshake className="w-4 h-4" /> Interest Accepted
      </span>
    );
  }

  if (status === 'pending') {
    return (
      <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FDF3DF] text-[#8A5A14] text-xs font-semibold">
        <Check className="w-4 h-4" /> Interest Sent
      </span>
    );
  }

  if (status === 'declined') {
    return (
      <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#F5EFE4] text-[#6E5956] text-xs font-semibold">
        Interest Declined
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={handleSend}
      disabled={sending}
      className="no-print inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#8B1E2B] hover:bg-[#701621] text-white text-xs font-semibold shadow-sm transition disabled:opacity-60"
    >
      <Heart className="w-4 h-4" />
      {sending ? 'Sending...' : `Send Interest to ${targetName.split(' ')[0]}`}
    </button>
  );
}

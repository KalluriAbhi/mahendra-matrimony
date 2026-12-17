'use client';

import React, { useEffect, useState, useCallback, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import Navbar from '@/components/Navbar';
import { useToast } from '@/components/ToastProvider';
import {
  CheckCircle2,
  XCircle,
  Loader2,
  ArrowLeft,
  ShieldCheck,
  Search,
  Users,
  Clock,
  BadgeCheck,
} from 'lucide-react';

interface AdminProfileRow {
  id: string;
  profile_code: string;
  full_name: string;
  gender: string;
  gotra: string | null;
  profession: string | null;
  work_location: string | null;
  status: 'pending_approval' | 'active' | 'rejected' | 'suspended';
  is_verified: boolean;
  created_at: string;
}

export default function AdminDashboardPage() {
  const supabase = createClient();
  const router = useRouter();
  const toast = useToast();

  const [adminUser, setAdminUser] = useState<{
    full_name: string;
    profile_code: string;
    is_admin: boolean;
  } | null>(null);
  const [profiles, setProfiles] = useState<AdminProfileRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const loadAdminData = useCallback(async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      router.push('/login');
      return;
    }

    const { data: me } = await supabase
      .from('profiles')
      .select('full_name, profile_code, is_admin')
      .eq('id', user.id)
      .single();

    if (!me?.is_admin) {
      router.push('/matches');
      return;
    }

    setAdminUser(me);

    const { data, error } = await supabase
      .from('profiles')
      .select(
        'id, profile_code, full_name, gender, gotra, profession, work_location, status, is_verified, created_at'
      )
      .order('created_at', { ascending: false });

    if (error) {
      toast.error(error.message || 'Failed to load profiles.');
    }

    setProfiles((data || []) as AdminProfileRow[]);
    setLoading(false);
  }, [router, supabase, toast]);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  const handleStatusChange = async (
    id: string,
    fullName: string,
    profileCode: string,
    newStatus: 'active' | 'rejected'
  ) => {
    setActionId(id);
    const { error } = await supabase
      .from('profiles')
      .update({
        status: newStatus,
        is_verified: newStatus === 'active',
        updated_at: new Date().toISOString(),
      })
      .eq('id', id);

    if (!error) {
      await loadAdminData();
      if (newStatus === 'active') {
        toast.success(`${fullName} (${profileCode}) approved and verified!`);
      } else {
        toast.info(`${fullName} (${profileCode}) marked as rejected.`);
      }
    } else {
      toast.error(error.message || 'Could not update profile status.');
    }
    setActionId(null);
  };

  const counts = useMemo(() => {
    const total = profiles.length;
    const pending = profiles.filter((p) => p.status === 'pending_approval').length;
    const active = profiles.filter((p) => p.status === 'active').length;
    const rejected = profiles.filter((p) => p.status === 'rejected').length;
    return { total, pending, active, rejected };
  }, [profiles]);

  const filteredProfiles = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return profiles.filter((p) => {
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;
      if (!q) return true;
      return [
        p.profile_code,
        p.full_name,
        p.gender,
        p.gotra,
        p.profession,
        p.work_location,
        p.status,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [profiles, searchTerm, statusFilter]);

  if (loading) {
    return (
      <div className="min-h-screen heritage-hero-bg flex items-center justify-center">
        <Loader2 className="w-7 h-7 animate-spin text-[#8B1E2B]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen heritage-hero-bg">
      <Navbar
        profileName={adminUser?.full_name || 'Admin'}
        profileCode={adminUser?.profile_code || 'ADMIN'}
        isAdmin={true}
      />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Back Link + Title */}
        <div>
          <Link
            href="/matches"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5E4B49] hover:text-[#8B1E2B] mb-3 transition"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Matches
          </Link>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] font-bold text-[#9A6B26]">
                <ShieldCheck className="w-3.5 h-3.5" /> Moderator Console
              </span>
              <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#1E1412] mt-0.5">
                Community Profile Approvals
              </h1>
            </div>
            <p className="text-xs font-semibold text-[#6E5956] bg-[#FFFDF9] border border-[#E8DEC8] px-3.5 py-1.5 rounded-full self-start sm:self-auto">
              Showing {filteredProfiles.length} of {profiles.length} members
            </p>
          </div>
        </div>

        {/* Summary Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-[#FFFDF9] rounded-2xl border border-[#E8DEC8] p-4 flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#FAF3E3] text-[#9A6B26] flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <p className="font-editorial text-2xl font-bold text-[#1E1412] leading-none">
                {counts.total}
              </p>
              <p className="text-[11px] font-semibold text-[#6E5956] mt-1">
                Total Profiles
              </p>
            </div>
          </div>

          <div className="bg-[#FFFDF9] rounded-2xl border border-[#E8DEC8] p-4 flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#FDF3DF] text-[#8A5A14] flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <p className="font-editorial text-2xl font-bold text-[#8A5A14] leading-none">
                {counts.pending}
              </p>
              <p className="text-[11px] font-semibold text-[#6E5956] mt-1">
                Pending Review
              </p>
            </div>
          </div>

          <div className="bg-[#FFFDF9] rounded-2xl border border-[#E8DEC8] p-4 flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#EAF6EF] text-[#196B42] flex items-center justify-center shrink-0">
              <BadgeCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="font-editorial text-2xl font-bold text-[#196B42] leading-none">
                {counts.active}
              </p>
              <p className="text-[11px] font-semibold text-[#6E5956] mt-1">
                Active & Verified
              </p>
            </div>
          </div>

          <div className="bg-[#FFFDF9] rounded-2xl border border-[#E8DEC8] p-4 flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#FBECEF] text-[#8B1E2B] flex items-center justify-center shrink-0">
              <XCircle className="w-5 h-5" />
            </div>
            <div>
              <p className="font-editorial text-2xl font-bold text-[#8B1E2B] leading-none">
                {counts.rejected}
              </p>
              <p className="text-[11px] font-semibold text-[#6E5956] mt-1">
                Rejected
              </p>
            </div>
          </div>
        </div>

        {/* Search & Filter Bar */}
        <div className="bg-[#FFFDF9] rounded-2xl border border-[#E8DEC8] p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#8B7672] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search MAT ID, name, Gotra, profession, city..."
              className="w-full pl-9 pr-3 py-2 text-sm rounded-xl bg-[#FAF7F2] border border-[#E3D8C3] text-[#1E1412] focus:outline-none focus:border-[#8B1E2B]"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {[
              { key: 'all', label: 'All' },
              { key: 'pending_approval', label: 'Pending' },
              { key: 'active', label: 'Active' },
              { key: 'rejected', label: 'Rejected' },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStatusFilter(tab.key)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition ${
                  statusFilter === tab.key
                    ? 'bg-[#8B1E2B] text-white shadow-2xs'
                    : 'bg-[#FAF7F2] text-[#4F3D3B] border border-[#E3D8C3] hover:border-[#C9A25B]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Approvals Table */}
        <div className="bg-[#FFFDF9] rounded-3xl border border-[#E5D8C0] shadow-[0_14px_35px_-16px_rgba(36,19,21,0.12)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#EAE0CE] bg-[#FAF5EB] text-[11px] font-bold uppercase tracking-wider text-[#6E5956]">
                  <th className="py-3.5 px-5">MAT ID</th>
                  <th className="py-3.5 px-5">Name & Details</th>
                  <th className="py-3.5 px-5">Gotra & Location</th>
                  <th className="py-3.5 px-5">Status</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0E7D6] text-sm">
                {filteredProfiles.map((p) => (
                  <tr
                    key={p.id}
                    className="hover:bg-[#FAF7F2]/80 transition-colors"
                  >
                    <td className="py-4 px-5 whitespace-nowrap">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-[#241315] text-[#F5E4C3] text-xs font-bold tracking-wider">
                        {p.profile_code}
                      </span>
                    </td>

                    <td className="py-4 px-5">
                      <div className="flex items-center gap-2">
                        <p className="font-editorial text-lg font-bold text-[#1E1412]">
                          {p.full_name}
                        </p>
                        {p.is_verified && (
                          <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-[#196B42] bg-[#EAF6EF] px-2 py-0.5 rounded-full">
                            <BadgeCheck className="w-3 h-3" /> Verified
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#6E5956] capitalize">
                        {p.gender}
                        {p.profession ? ` • ${p.profession}` : ''}
                      </p>
                    </td>

                    <td className="py-4 px-5 text-xs text-[#4F3D3B]">
                      <p>
                        Gotra:{' '}
                        <span className="font-semibold text-[#1E1412]">
                          {p.gotra || '-'}
                        </span>
                      </p>
                      <p className="text-[#6E5956] mt-0.5">
                        {p.work_location || '-'}
                      </p>
                    </td>

                    <td className="py-4 px-5 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold capitalize ${
                          p.status === 'active'
                            ? 'bg-[#EAF6EF] text-[#196B42]'
                            : p.status === 'rejected'
                            ? 'bg-red-50 text-red-700'
                            : 'bg-[#FDF3DF] text-[#8A5A14]'
                        }`}
                      >
                        {p.status.replace('_', ' ')}
                      </span>
                    </td>

                    <td className="py-4 px-5 whitespace-nowrap text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            handleStatusChange(
                              p.id,
                              p.full_name,
                              p.profile_code,
                              'active'
                            )
                          }
                          disabled={actionId === p.id || p.status === 'active'}
                          className="px-3.5 py-1.5 bg-[#196B42] hover:bg-[#145534] text-white text-xs font-semibold rounded-full inline-flex items-center gap-1 transition disabled:opacity-40"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleStatusChange(
                              p.id,
                              p.full_name,
                              p.profile_code,
                              'rejected'
                            )
                          }
                          disabled={
                            actionId === p.id || p.status === 'rejected'
                          }
                          className="px-3.5 py-1.5 bg-[#FBECEF] hover:bg-[#F7D9DF] text-[#8B1E2B] text-xs font-semibold rounded-full inline-flex items-center gap-1 transition disabled:opacity-40"
                        >
                          <XCircle className="w-3.5 h-3.5" /> Reject
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {filteredProfiles.length === 0 && (
                  <tr>
                    <td
                      colSpan={5}
                      className="py-10 px-6 text-center text-sm text-[#6E5956]"
                    >
                      No community profiles match your current search or filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}

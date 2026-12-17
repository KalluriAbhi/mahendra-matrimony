'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import Navbar from '@/components/Navbar';
import PhotoUploader from '@/components/PhotoUploader';
import { useToast } from '@/components/ToastProvider';
import { Loader2, Save, CheckCircle2, Lock } from 'lucide-react';

export default function MyProfilePage() {
  const supabase = createClient();
  const router = useRouter();
  const toast = useToast();

  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({
    profile_code: '',
    is_admin: false,
    full_name: '',
    gender: 'male',
    dob: '',
    height_cm: '',
    sub_caste: '',
    gotra: '',
    rashi: '',
    nakshatra: '',
    manglik_status: 'no',
    education: '',
    profession: '',
    work_location: '',
    native_place: '',
    father_occupation: '',
    mother_occupation: '',
    siblings_info: '',
    avatar_url: '',
    blur_photos_by_default: true,
    phone_number: '',
    whatsapp_number: '',
  });

  useEffect(() => {
    const loadMyProfile = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.push('/login');
        return;
      }

      setUserId(user.id);

      const [{ data: profile }, { data: contact }] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', user.id).single(),
        supabase
          .from('private_contacts')
          .select('*')
          .eq('profile_id', user.id)
          .single(),
      ]);

      if (!profile) {
        router.push('/register');
        return;
      }

      setForm({
        profile_code: profile.profile_code || '',
        is_admin: !!profile.is_admin,
        full_name: profile.full_name || '',
        gender: profile.gender || 'male',
        dob: profile.dob || '',
        height_cm: profile.height_cm ? String(profile.height_cm) : '',
        sub_caste: profile.sub_caste || '',
        gotra: profile.gotra || '',
        rashi: profile.rashi || '',
        nakshatra: profile.nakshatra || '',
        manglik_status: profile.manglik_status || 'no',
        education: profile.education || '',
        profession: profile.profession || '',
        work_location: profile.work_location || '',
        native_place: profile.native_place || '',
        father_occupation: profile.father_occupation || '',
        mother_occupation: profile.mother_occupation || '',
        siblings_info: profile.siblings_info || '',
        avatar_url: profile.avatar_url || '',
        blur_photos_by_default: profile.blur_photos_by_default ?? true,
        phone_number: contact?.phone_number || '',
        whatsapp_number: contact?.whatsapp_number || '',
      });

      setLoading(false);
    };

    loadMyProfile();
  }, [router, supabase]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]:
        type === 'checkbox' ? (e.target as HTMLInputElement).checked : value,
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) return;

    setSaving(true);
    setError(null);
    setSavedMsg(false);

    try {
      const { error: pErr } = await supabase
        .from('profiles')
        .update({
          full_name: form.full_name.trim(),
          gender: form.gender,
          dob: form.dob,
          height_cm: parseInt(form.height_cm, 10) || null,
          sub_caste: form.sub_caste || null,
          gotra: form.gotra || null,
          rashi: form.rashi || null,
          nakshatra: form.nakshatra || null,
          manglik_status: form.manglik_status,
          education: form.education || null,
          profession: form.profession || null,
          work_location: form.work_location || null,
          native_place: form.native_place || null,
          father_occupation: form.father_occupation || null,
          mother_occupation: form.mother_occupation || null,
          siblings_info: form.siblings_info || null,
          avatar_url: form.avatar_url || null,
          blur_photos_by_default: form.blur_photos_by_default,
          updated_at: new Date().toISOString(),
        })
        .eq('id', userId);

      if (pErr) throw pErr;

      const { error: cErr } = await supabase.from('private_contacts').upsert({
        profile_id: userId,
        phone_number: form.phone_number,
        whatsapp_number: form.whatsapp_number || form.phone_number,
        updated_at: new Date().toISOString(),
      });

      if (cErr) throw cErr;

      setSavedMsg(true);
      toast.success('Profile updated successfully!');
      setTimeout(() => setSavedMsg(false), 3000);
    } catch (err: any) {
      const errMsg = err.message || 'Failed to update profile.';
      setError(errMsg);
      toast.error(errMsg);
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    'w-full rounded-xl bg-[#FAF7F2] border border-[#E3D8C3] px-3.5 py-2.5 text-sm text-[#1E1412] focus:outline-none focus:border-[#8B1E2B] transition';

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
        profileName={form.full_name}
        profileCode={form.profile_code}
        isAdmin={form.is_admin}
      />

      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
        <div className="mb-6">
          <span className="text-[11px] uppercase tracking-[0.2em] font-bold text-[#9A6B26]">
            Member Biodata & Privacy
          </span>
          <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#1E1412] mt-0.5">
            Edit My Profile ({form.profile_code})
          </h1>
          <p className="text-sm text-[#5E4B49] mt-1">
            Update your biodata, portrait, or contact visibility settings anytime.
          </p>
        </div>

        <form
          onSubmit={handleSave}
          className="bg-[#FFFDF9] rounded-3xl border border-[#E5D8C0] p-6 sm:p-8 space-y-6 shadow-[0_14px_35px_-16px_rgba(36,19,21,0.12)]"
        >
          <div className="p-4 sm:p-5 rounded-2xl bg-[#FAF7F2] border border-[#EAE0CE] space-y-4">
            <PhotoUploader
              userId={userId!}
              existingUrl={form.avatar_url}
              onUploadComplete={(url) =>
                setForm((prev) => ({ ...prev, avatar_url: url }))
              }
            />

            <label className="flex items-start gap-3 p-3.5 rounded-xl bg-[#FAF3E3] border border-[#E5D2AA] text-xs text-[#3A2326] cursor-pointer">
              <input
                type="checkbox"
                name="blur_photos_by_default"
                checked={form.blur_photos_by_default}
                onChange={handleChange}
                className="mt-0.5 accent-[#8B1E2B]"
              />
              <span className="flex items-start gap-2">
                <Lock className="w-4 h-4 text-[#8B1E2B] shrink-0 mt-0.5" />
                <span>
                  <strong>Blur photo until interest is accepted</strong> — keeps your portrait protected until a connection is mutual.
                </span>
              </span>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#4F3D3B] mb-1.5">
                Full Name *
              </label>
              <input
                type="text"
                name="full_name"
                required
                value={form.full_name}
                onChange={handleChange}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#4F3D3B] mb-1.5">
                Date of Birth *
              </label>
              <input
                type="date"
                name="dob"
                required
                value={form.dob}
                onChange={handleChange}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#4F3D3B] mb-1.5">
                Gotra / Gothram *
              </label>
              <input
                type="text"
                name="gotra"
                required
                value={form.gotra}
                onChange={handleChange}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#4F3D3B] mb-1.5">
                Sub-Caste
              </label>
              <input
                type="text"
                name="sub_caste"
                value={form.sub_caste}
                onChange={handleChange}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#4F3D3B] mb-1.5">
                Education
              </label>
              <input
                type="text"
                name="education"
                value={form.education}
                onChange={handleChange}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#4F3D3B] mb-1.5">
                Profession
              </label>
              <input
                type="text"
                name="profession"
                value={form.profession}
                onChange={handleChange}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#4F3D3B] mb-1.5">
                Work Location
              </label>
              <input
                type="text"
                name="work_location"
                value={form.work_location}
                onChange={handleChange}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#4F3D3B] mb-1.5">
                Native Place
              </label>
              <input
                type="text"
                name="native_place"
                value={form.native_place}
                onChange={handleChange}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#4F3D3B] mb-1.5">
                Phone Number *
              </label>
              <input
                type="tel"
                name="phone_number"
                required
                value={form.phone_number}
                onChange={handleChange}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#4F3D3B] mb-1.5">
                WhatsApp Number
              </label>
              <input
                type="tel"
                name="whatsapp_number"
                value={form.whatsapp_number}
                onChange={handleChange}
                className={inputClass}
              />
            </div>
          </div>

          {error && (
            <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 p-3 rounded-xl">
              {error}
            </p>
          )}

          {savedMsg && (
            <div className="flex items-center gap-2 text-xs font-semibold text-[#196B42] bg-[#EAF6EF] border border-[#C6E6D4] p-3 rounded-xl">
              <CheckCircle2 className="w-4 h-4" /> Profile updated successfully!
            </div>
          )}

          <button
            type="submit"
            disabled={saving}
            className="w-full py-3 px-5 bg-[#8B1E2B] hover:bg-[#701621] text-white text-sm font-semibold rounded-full shadow-sm flex items-center justify-center gap-2 transition disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            {saving ? 'Saving Changes...' : 'Save Profile'}
          </button>
        </form>
      </main>
    </div>
  );
}

'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/components/ToastProvider';
import PhotoUploader from './PhotoUploader';
import { ChevronLeft, ChevronRight, Loader2, ShieldCheck } from 'lucide-react';

interface RegistrationWizardProps {
  userId: string;
  userEmail?: string;
}

export default function RegistrationWizard({
  userId,
  userEmail = '',
}: RegistrationWizardProps) {
  const router = useRouter();
  const supabase = createClient();
  const toast = useToast();

  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({
    managed_by: 'self',
    full_name: '',
    gender: 'male',
    dob: '',
    height_cm: '170',
    marital_status: 'never_married',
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
    phone_number: '',
    whatsapp_number: '',
    avatar_url: '',
    blur_photos_by_default: true,
  });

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    if (!form.full_name.trim()) {
      const msg = 'Please enter the Full Name.';
      setStep(1);
      setError(msg);
      toast.error(msg);
      setSubmitting(false);
      return;
    }

    if (!form.dob) {
      const msg = 'Please select a Date of Birth.';
      setStep(1);
      setError(msg);
      toast.error(msg);
      setSubmitting(false);
      return;
    }

    try {
      const { error: profileError } = await supabase.from('profiles').upsert({
        id: userId,
        managed_by: form.managed_by,
        full_name: form.full_name.trim(),
        gender: form.gender,
        dob: form.dob,
        height_cm: parseInt(form.height_cm, 10) || null,
        marital_status: form.marital_status,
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
        status: 'pending_approval',
      });

      if (profileError) throw profileError;

      const { error: contactError } = await supabase
        .from('private_contacts')
        .upsert({
          profile_id: userId,
          phone_number: form.phone_number,
          whatsapp_number: form.whatsapp_number || form.phone_number,
          email: userEmail,
        });

      if (contactError) throw contactError;

      toast.success('Profile submitted! Awaiting admin verification.');
      router.push('/matches');
      router.refresh();
    } catch (err: any) {
      const errMsg = err.message || 'Failed to save profile.';
      setError(errMsg);
      toast.error(errMsg);
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    'w-full rounded-xl bg-[#FAF7F2] border border-[#E3D8C3] px-3.5 py-2.5 text-sm text-[#1E1412] focus:outline-none focus:border-[#8B1E2B] transition';

  const labelClass =
    'block text-xs font-bold uppercase tracking-wider text-[#4F3D3B] mb-1.5';

  return (
    <div className="max-w-xl mx-auto bg-[#FFFDF9] rounded-3xl shadow-[0_14px_35px_-16px_rgba(36,19,21,0.14)] border border-[#E5D8C0] p-6 sm:p-8">
      <div className="mb-6">
        <div className="flex justify-between text-xs font-medium text-[#735D5A] mb-2">
          {['1. Basic', '2. Community', '3. Family', '4. Photo & Contact'].map(
            (label, i) => (
              <span
                key={label}
                className={
                  step >= i + 1 ? 'text-[#8B1E2B] font-bold' : ''
                }
              >
                {label}
              </span>
            )
          )}
        </div>
        <div className="w-full bg-[#EFE6D6] h-2 rounded-full overflow-hidden">
          <div
            className="bg-gradient-to-r from-[#8B1E2B] to-[#9A6B26] h-full transition-all duration-300"
            style={{ width: `${(step / 4) * 100}%` }}
          />
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {step === 1 && (
          <>
            <h2 className="font-editorial text-2xl font-bold text-[#1E1412]">
              Basic Details
            </h2>
            <div>
              <label className={labelClass}>Profile Created By</label>
              <select
                name="managed_by"
                value={form.managed_by}
                onChange={handleChange}
                className={inputClass}
              >
                <option value="self">Self</option>
                <option value="parent">Parents</option>
                <option value="sibling">Sibling</option>
                <option value="relative">Relative</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Full Name *</label>
              <input
                type="text"
                name="full_name"
                required
                value={form.full_name}
                onChange={handleChange}
                className={inputClass}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Gender *</label>
                <select
                  name="gender"
                  value={form.gender}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option value="male">Groom (Male)</option>
                  <option value="female">Bride (Female)</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>Date of Birth *</label>
                <input
                  type="date"
                  name="dob"
                  required
                  value={form.dob}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Height (cm)</label>
                <input
                  type="number"
                  name="height_cm"
                  value={form.height_cm}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Marital Status</label>
                <select
                  name="marital_status"
                  value={form.marital_status}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option value="never_married">Never Married</option>
                  <option value="divorced">Divorced</option>
                  <option value="widowed">Widowed</option>
                </select>
              </div>
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <h2 className="font-editorial text-2xl font-bold text-[#1E1412]">
              Community & Horoscope
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Sub-Caste</label>
                <input
                  type="text"
                  name="sub_caste"
                  value={form.sub_caste}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Gotra / Gothram *</label>
                <input
                  type="text"
                  name="gotra"
                  required
                  value={form.gotra}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Rashi</label>
                <input
                  type="text"
                  name="rashi"
                  value={form.rashi}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Nakshatra</label>
                <input
                  type="text"
                  name="nakshatra"
                  value={form.nakshatra}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>
            </div>
            <div>
              <label className={labelClass}>Manglik / Kuja Dosha</label>
              <select
                name="manglik_status"
                value={form.manglik_status}
                onChange={handleChange}
                className={inputClass}
              >
                <option value="no">No</option>
                <option value="yes">Yes</option>
                <option value="partial">Partial</option>
                <option value="dont_know">Don&apos;t Know</option>
              </select>
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <h2 className="font-editorial text-2xl font-bold text-[#1E1412]">
              Education, Career & Family
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Education *</label>
                <input
                  type="text"
                  name="education"
                  required
                  value={form.education}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Profession *</label>
                <input
                  type="text"
                  name="profession"
                  required
                  value={form.profession}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Work City *</label>
                <input
                  type="text"
                  name="work_location"
                  required
                  value={form.work_location}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Native Place</label>
                <input
                  type="text"
                  name="native_place"
                  value={form.native_place}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Father&apos;s Occupation</label>
                <input
                  type="text"
                  name="father_occupation"
                  value={form.father_occupation}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Mother&apos;s Occupation</label>
                <input
                  type="text"
                  name="mother_occupation"
                  value={form.mother_occupation}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>
            </div>
            <div>
              <label className={labelClass}>Siblings</label>
              <input
                type="text"
                name="siblings_info"
                value={form.siblings_info}
                onChange={handleChange}
                className={inputClass}
              />
            </div>
          </>
        )}

        {step === 4 && (
          <>
            <h2 className="font-editorial text-2xl font-bold text-[#1E1412]">
              Photo & Contact Privacy
            </h2>
            <PhotoUploader
              userId={userId}
              existingUrl={form.avatar_url}
              onUploadComplete={(url) =>
                setForm((prev) => ({ ...prev, avatar_url: url }))
              }
            />
            <label className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#FAF3E3] border border-[#E5D2AA] text-xs text-[#3A2326] cursor-pointer">
              <input
                type="checkbox"
                name="blur_photos_by_default"
                checked={form.blur_photos_by_default}
                onChange={handleChange}
                className="mt-0.5 accent-[#8B1E2B]"
              />
              <span>
                <strong>Blur photo until interest is accepted</strong> (recommended)
              </span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Phone Number *</label>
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
                <label className={labelClass}>WhatsApp Number</label>
                <input
                  type="tel"
                  name="whatsapp_number"
                  value={form.whatsapp_number}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>
            </div>
            <div className="flex items-center gap-2 text-xs text-[#6E5956]">
              <ShieldCheck className="w-4 h-4 text-[#196B42] shrink-0" />
              <span>
                Contact numbers stay hidden until an interest request is accepted.
              </span>
            </div>
          </>
        )}

        {error && (
          <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 p-3 rounded-xl">
            {error}
          </p>
        )}

        <div className="flex justify-between pt-4 border-t border-[#EFE6D6]">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s - 1)}
              className="flex items-center gap-1 px-4 py-2 text-sm font-semibold text-[#4F3D3B] bg-[#FAF5EB] border border-[#E3D8C3] hover:border-[#8B1E2B] rounded-full transition"
            >
              <ChevronLeft className="w-4 h-4" /> Back
            </button>
          ) : (
            <div />
          )}

          {step < 4 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s + 1)}
              className="flex items-center gap-1 px-5 py-2 text-sm font-semibold text-white bg-[#8B1E2B] hover:bg-[#701621] rounded-full transition"
            >
              Next <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={submitting}
              className="flex items-center gap-2 px-5 py-2 text-sm font-semibold text-white bg-[#196B42] hover:bg-[#145534] rounded-full transition disabled:opacity-60"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              {submitting ? 'Saving...' : 'Submit Profile'}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

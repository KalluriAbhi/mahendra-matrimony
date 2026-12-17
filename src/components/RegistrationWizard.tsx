'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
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
      setStep(1);
      setError('Please enter the Full Name.');
      setSubmitting(false);
      return;
    }

    if (!form.dob) {
      setStep(1);
      setError('Please select a Date of Birth.');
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

      router.push('/matches');
      router.refresh();
    } catch (err: any) {
      setError(err.message || 'Failed to save profile.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sm:p-8">
      <div className="mb-6">
        <div className="flex justify-between text-xs font-medium text-gray-500 mb-2">
          {['1. Basic', '2. Community', '3. Family', '4. Photo & Contact'].map(
            (label, i) => (
              <span
                key={label}
                className={step >= i + 1 ? 'text-rose-600 font-semibold' : ''}
              >
                {label}
              </span>
            )
          )}
        </div>
        <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden">
          <div
            className="bg-rose-600 h-full transition-all"
            style={{ width: `${(step / 4) * 100}%` }}
          />
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {step === 1 && (
          <>
            <h2 className="text-lg font-bold text-gray-900">Basic Details</h2>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Profile Created By
              </label>
              <select
                name="managed_by"
                value={form.managed_by}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
              >
                <option value="self">Self</option>
                <option value="parent">Parents</option>
                <option value="sibling">Sibling</option>
                <option value="relative">Relative</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Full Name *
              </label>
              <input
                type="text"
                name="full_name"
                required
                value={form.full_name}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Gender *
                </label>
                <select
                  name="gender"
                  value={form.gender}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                >
                  <option value="male">Groom (Male)</option>
                  <option value="female">Bride (Female)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Date of Birth *
                </label>
                <input
                  type="date"
                  name="dob"
                  required
                  value={form.dob}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Height (cm)
                </label>
                <input
                  type="number"
                  name="height_cm"
                  value={form.height_cm}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Marital Status
                </label>
                <select
                  name="marital_status"
                  value={form.marital_status}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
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
            <h2 className="text-lg font-bold text-gray-900">
              Community & Horoscope
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Sub-Caste
                </label>
                <input
                  type="text"
                  name="sub_caste"
                  value={form.sub_caste}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Gotra / Gothram *
                </label>
                <input
                  type="text"
                  name="gotra"
                  required
                  value={form.gotra}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Rashi
                </label>
                <input
                  type="text"
                  name="rashi"
                  value={form.rashi}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nakshatra
                </label>
                <input
                  type="text"
                  name="nakshatra"
                  value={form.nakshatra}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Manglik / Kuja Dosha
              </label>
              <select
                name="manglik_status"
                value={form.manglik_status}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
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
            <h2 className="text-lg font-bold text-gray-900">
              Education, Career & Family
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Education *
                </label>
                <input
                  type="text"
                  name="education"
                  required
                  value={form.education}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Profession *
                </label>
                <input
                  type="text"
                  name="profession"
                  required
                  value={form.profession}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Work City *
                </label>
                <input
                  type="text"
                  name="work_location"
                  required
                  value={form.work_location}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Native Place
                </label>
                <input
                  type="text"
                  name="native_place"
                  value={form.native_place}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Father&apos;s Occupation
                </label>
                <input
                  type="text"
                  name="father_occupation"
                  value={form.father_occupation}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Mother&apos;s Occupation
                </label>
                <input
                  type="text"
                  name="mother_occupation"
                  value={form.mother_occupation}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Siblings
              </label>
              <input
                type="text"
                name="siblings_info"
                value={form.siblings_info}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
              />
            </div>
          </>
        )}

        {step === 4 && (
          <>
            <h2 className="text-lg font-bold text-gray-900">
              Photo & Contact Privacy
            </h2>
            <PhotoUploader
              userId={userId}
              existingUrl={form.avatar_url}
              onUploadComplete={(url) =>
                setForm((prev) => ({ ...prev, avatar_url: url }))
              }
            />
            <label className="flex items-start gap-2.5 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-gray-700">
              <input
                type="checkbox"
                name="blur_photos_by_default"
                checked={form.blur_photos_by_default}
                onChange={handleChange}
                className="mt-0.5"
              />
              <span>
                <strong>Blur photo until interest is accepted</strong> (recommended)
              </span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  name="phone_number"
                  required
                  value={form.phone_number}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  WhatsApp Number
                </label>
                <input
                  type="tel"
                  name="whatsapp_number"
                  value={form.whatsapp_number}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                Contact numbers stay hidden until an interest request is accepted.
              </span>
            </div>
          </>
        )}

        {error && (
          <p className="text-xs text-red-600 bg-red-50 p-2.5 rounded-lg">
            {error}
          </p>
        )}

        <div className="flex justify-between pt-4 border-t border-gray-100">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s - 1)}
              className="flex items-center gap-1 px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg"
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
              className="flex items-center gap-1 px-5 py-2 text-sm font-semibold text-white bg-rose-600 rounded-lg"
            >
              Next <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={submitting}
              className="flex items-center gap-2 px-5 py-2 text-sm font-semibold text-white bg-emerald-600 rounded-lg disabled:opacity-60"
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
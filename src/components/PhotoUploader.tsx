'use client';

import React, { useState } from 'react';
import imageCompression from 'browser-image-compression';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/components/ToastProvider';
import { Upload, X, Loader2, CheckCircle2 } from 'lucide-react';

interface PhotoUploaderProps {
  userId: string;
  onUploadComplete: (publicUrl: string) => void;
  existingUrl?: string;
}

export default function PhotoUploader({
  userId,
  onUploadComplete,
  existingUrl,
}: PhotoUploaderProps) {
  const supabase = createClient();
  const toast = useToast();
  const [preview, setPreview] = useState<string | null>(existingUrl || null);
  const [uploading, setUploading] = useState(false);
  const [statusText, setStatusText] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);
    setUploading(true);
    setStatusText('Compressing photo...');

    try {
      const compressedFile = await imageCompression(file, {
        maxSizeMB: 0.15,
        maxWidthOrHeight: 800,
        useWebWorker: true,
        fileType: 'image/webp',
      });

      setStatusText('Uploading photo...');
      const fileName = `${userId}/avatar-${Date.now()}.webp`;

      const { error: uploadError } = await supabase.storage
        .from('profile-photos')
        .upload(fileName, compressedFile, {
          cacheControl: '3600',
          upsert: true,
          contentType: 'image/webp',
        });

      if (uploadError) throw uploadError;

      const { data } = supabase.storage
        .from('profile-photos')
        .getPublicUrl(fileName);

      setPreview(data.publicUrl);
      onUploadComplete(data.publicUrl);
      setStatusText('Uploaded');
      toast.success('Profile photo uploaded and compressed!');
    } catch (err: any) {
      const errMsg = err.message || 'Photo upload failed.';
      setError(errMsg);
      toast.error(errMsg);
    } finally {
      setUploading(false);
    }
  };

  const handleRemove = () => {
    setPreview(null);
    onUploadComplete('');
    toast.info('Photo removed. Click Save Profile to apply.');
  };

  return (
    <div className="w-full">
      <label className="block text-xs font-bold uppercase tracking-wider text-[#4F3D3B] mb-2">
        Profile Photo (Auto-compressed to ~150 KB)
      </label>

      {preview ? (
        <div className="relative w-40 h-48 mx-auto rounded-xl overflow-hidden border-2 border-[#8B1E2B] shadow-xs">
          <img
            src={preview}
            alt="Profile preview"
            className="w-full h-full object-cover"
          />
          <button
            type="button"
            onClick={handleRemove}
            aria-label="Remove photo"
            className="absolute top-2 right-2 bg-[#241315]/80 hover:bg-[#8B1E2B] text-white p-1 rounded-full transition"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="absolute bottom-0 inset-x-0 bg-[#196B42] text-white text-xs py-1 flex items-center justify-center gap-1 font-semibold">
            <CheckCircle2 className="w-3.5 h-3.5" /> Ready
          </div>
        </div>
      ) : (
        <label className="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed border-[#DFD3BE] rounded-xl cursor-pointer bg-[#FFFDF9] hover:border-[#8B1E2B] transition">
          {uploading ? (
            <div className="flex flex-col items-center">
              <Loader2 className="w-7 h-7 text-[#8B1E2B] animate-spin mb-2" />
              <span className="text-sm font-medium text-[#3A2326]">
                {statusText}
              </span>
            </div>
          ) : (
            <div className="flex flex-col items-center text-center px-4">
              <Upload className="w-7 h-7 text-[#8B1E2B] mb-2" />
              <span className="text-sm font-semibold text-[#1E1412]">
                Click to choose a photo
              </span>
              <span className="text-xs text-[#6E5956] mt-1">
                JPG, PNG, or WebP
              </span>
            </div>
          )}
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileChange}
            disabled={uploading}
          />
        </label>
      )}

      {error && (
        <p className="text-xs font-medium text-red-700 mt-2">{error}</p>
      )}
    </div>
  );
}

'use client';

import React, { useState } from 'react';
import imageCompression from 'browser-image-compression';
import { createClient } from '@/lib/supabase/client';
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
    } catch (err: any) {
      setError(err.message || 'Photo upload failed.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="w-full">
      <label className="block text-sm font-medium text-gray-700 mb-2">
        Profile Photo (Auto-compressed to ~150 KB)
      </label>

      {preview ? (
        <div className="relative w-40 h-48 mx-auto rounded-xl overflow-hidden border-2 border-rose-500">
          <img
            src={preview}
            alt="Profile preview"
            className="w-full h-full object-cover"
          />
          <button
            type="button"
            onClick={() => {
              setPreview(null);
              onUploadComplete('');
            }}
            className="absolute top-2 right-2 bg-black/70 text-white p-1 rounded-full"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="absolute bottom-0 inset-x-0 bg-emerald-600 text-white text-xs py-1 flex items-center justify-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" /> Ready
          </div>
        </div>
      ) : (
        <label className="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer bg-gray-50 hover:border-rose-400">
          {uploading ? (
            <div className="flex flex-col items-center">
              <Loader2 className="w-7 h-7 text-rose-600 animate-spin mb-2" />
              <span className="text-sm text-gray-700">{statusText}</span>
            </div>
          ) : (
            <div className="flex flex-col items-center text-center px-4">
              <Upload className="w-7 h-7 text-rose-500 mb-2" />
              <span className="text-sm font-medium text-gray-700">
                Click to choose a photo
              </span>
              <span className="text-xs text-gray-500 mt-1">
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

      {error && <p className="text-xs text-red-600 mt-2">{error}</p>}
    </div>
  );
}
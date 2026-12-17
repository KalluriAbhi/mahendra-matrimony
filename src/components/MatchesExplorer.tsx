'use client';

import React, { useMemo, useState } from 'react';
import ProfileCard, { ProfileItem } from '@/components/ProfileCard';
import { Search, SlidersHorizontal, RotateCcw } from 'lucide-react';

interface MatchesExplorerProps {
  matches: ProfileItem[];
  currentUserId: string;
  targetGender: 'male' | 'female';
  interestEntries: [string, string][];
}

export default function MatchesExplorer({
  matches,
  currentUserId,
  targetGender,
  interestEntries,
}: MatchesExplorerProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGotra, setSelectedGotra] = useState('all');
  const [cityQuery, setCityQuery] = useState('');

  const interestMap = useMemo(
    () => new Map<string, string>(interestEntries),
    [interestEntries]
  );

  const gotraOptions = useMemo(() => {
    const unique = new Set<string>();
    matches.forEach((m) => {
      if (m.gotra && m.gotra.trim()) {
        unique.add(m.gotra.trim());
      }
    });
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  }, [matches]);

  const filteredMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const city = cityQuery.trim().toLowerCase();

    return matches.filter((m) => {
      if (selectedGotra !== 'all' && (m.gotra || '').trim() !== selectedGotra) {
        return false;
      }

      if (city) {
        const locMatch =
          (m.work_location || '').toLowerCase().includes(city) ||
          (m.native_place || '').toLowerCase().includes(city);
        if (!locMatch) return false;
      }

      if (q) {
        const hay = [
          m.full_name,
          m.profile_code,
          m.gotra,
          m.rashi,
          m.education,
          m.profession,
          m.work_location,
          m.native_place,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }

      return true;
    });
  }, [matches, searchQuery, selectedGotra, cityQuery]);

  const hasFilters =
    searchQuery.trim() !== '' ||
    selectedGotra !== 'all' ||
    cityQuery.trim() !== '';

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedGotra('all');
    setCityQuery('');
  };

  return (
    <div className="space-y-6">
      {/* Header + Count */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <span className="text-[11px] uppercase tracking-[0.2em] font-bold text-[#9A6B26]">
            Curated Community Feed
          </span>
          <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#1E1412] mt-0.5">
            Recommended {targetGender === 'female' ? 'Brides' : 'Grooms'}
          </h1>
        </div>
        <p className="text-xs font-semibold text-[#6E5956] bg-[#FFFDF9] border border-[#E8DEC8] px-3.5 py-1.5 rounded-full self-start sm:self-auto">
          Showing {filteredMatches.length} of {matches.length} verified profiles
        </p>
      </div>

      {/* Filter Bar */}
      <div className="bg-[#FFFDF9] rounded-2xl border border-[#E8DEC8] p-4 shadow-2xs">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-[#8B7672] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name, MAT ID, profession, Rashi..."
              className="w-full pl-9 pr-3 py-2 text-sm rounded-xl bg-[#FAF7F2] border border-[#E3D8C3] focus:outline-none focus:border-[#8B1E2B]"
            />
          </div>

          <div className="md:col-span-3 relative">
            <SlidersHorizontal className="w-4 h-4 text-[#8B7672] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={selectedGotra}
              onChange={(e) => setSelectedGotra(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm rounded-xl bg-[#FAF7F2] border border-[#E3D8C3] focus:outline-none focus:border-[#8B1E2B]"
            >
              <option value="all">All Gotras</option>
              {gotraOptions.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <input
              type="text"
              value={cityQuery}
              onChange={(e) => setCityQuery(e.target.value)}
              placeholder="Work or native city..."
              className="w-full px-3.5 py-2 text-sm rounded-xl bg-[#FAF7F2] border border-[#E3D8C3] focus:outline-none focus:border-[#8B1E2B]"
            />
          </div>

          <div className="md:col-span-1 flex justify-end">
            {hasFilters && (
              <button
                type="button"
                onClick={resetFilters}
                title="Reset filters"
                className="p-2 rounded-xl border border-[#E3D8C3] text-[#6E5956] hover:text-[#8B1E2B] hover:bg-[#FAF7F2] transition"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Results Grid */}
      {filteredMatches.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredMatches.map((profile) => (
            <ProfileCard
              key={profile.id}
              profile={profile}
              currentUserId={currentUserId}
              initialInterestStatus={
                (interestMap.get(profile.id) as any) || null
              }
            />
          ))}
        </div>
      ) : (
        <div className="bg-[#FFFDF9] rounded-3xl border border-[#E8DEC8] p-12 text-center space-y-3">
          <p className="font-editorial text-2xl font-bold text-[#1E1412]">
            {hasFilters
              ? 'No matching profiles for this filter'
              : `No active ${targetGender === 'female' ? 'bride' : 'groom'} profiles yet`}
          </p>
          <p className="text-sm text-[#6E5956] max-w-md mx-auto">
            {hasFilters
              ? 'Try clearing your search term or selecting another Gotra.'
              : 'Once opposite-gender profiles are registered and approved in the Admin Panel, they will appear here.'}
          </p>
          {hasFilters && (
            <button
              onClick={resetFilters}
              className="mt-2 px-4 py-2 rounded-full bg-[#8B1E2B] text-white text-xs font-semibold"
            >
              Clear All Filters
            </button>
          )}
        </div>
      )}
    </div>
  );
}
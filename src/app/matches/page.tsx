import { redirect } from 'next/navigation';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { ProfileItem } from '@/components/ProfileCard';
import MatchesExplorer from '@/components/MatchesExplorer';
import Navbar from '@/components/Navbar';
import { ShieldAlert } from 'lucide-react';

export default async function MatchesPage() {
  const cookieStore = await cookies();

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  const { data: myProfile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  if (!myProfile) redirect('/register');

  const targetGender: 'male' | 'female' =
    myProfile.gender === 'male' ? 'female' : 'male';

  const { data: matches } = await supabase
    .from('profiles')
    .select('*')
    .eq('status', 'active')
    .eq('gender', targetGender)
    .neq('id', user.id)
    .order('created_at', { ascending: false });

  const { data: sentInterests } = await supabase
    .from('interests')
    .select('receiver_id, status')
    .eq('sender_id', user.id);

  const interestEntries: [string, string][] = (sentInterests || []).map(
    (item) => [item.receiver_id, item.status]
  );

  return (
    <div className="min-h-screen heritage-hero-bg">
      <Navbar
        profileName={myProfile.full_name}
        profileCode={myProfile.profile_code}
        isAdmin={myProfile.is_admin}
      />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        {myProfile.status === 'pending_approval' && (
          <div className="mb-6 p-4 rounded-2xl bg-[#FDF3DF] border border-[#E7C98B] flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-[#9A6B26] shrink-0 mt-0.5" />
            <div className="text-sm text-[#4D340E]">
              <p className="font-semibold">
                Your profile ({myProfile.profile_code}) is pending admin verification.
              </p>
              <p className="text-xs mt-0.5 text-[#6E4C17]">
                Once approved by the community admin, your profile becomes visible to eligible members.
              </p>
            </div>
          </div>
        )}

        <MatchesExplorer
          matches={(matches || []) as ProfileItem[]}
          currentUserId={user.id}
          targetGender={targetGender}
          interestEntries={interestEntries}
        />
      </main>
    </div>
  );
}
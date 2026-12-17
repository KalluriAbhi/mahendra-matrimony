import { redirect } from 'next/navigation';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import RegistrationWizard from '@/components/RegistrationWizard';

export default async function RegisterPage() {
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

  if (!user) {
    redirect('/login');
  }

  return (
    <main className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-xl mx-auto text-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">
          Create Matrimony Profile
        </h1>
        <p className="text-sm text-gray-600 mt-1">
          Fill in your details to join the community directory.
        </p>
      </div>
      <RegistrationWizard userId={user.id} userEmail={user.email} />
    </main>
  );
}
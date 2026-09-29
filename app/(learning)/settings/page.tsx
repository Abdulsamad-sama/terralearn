import { redirect } from "next/navigation";
import { headers } from "next/headers";
import Link from "next/link";
import Image from "next/image";

import { auth } from "@/lib/auth";
import { UserMenu } from "@/components/UserMenu";
import { DeleteAccountButton } from "@/components/delete-account-button";
import { User, Mail } from "lucide-react";

export default async function SettingsPage() {
  const headersList = await headers();
  const session = await auth.api.getSession({
    headers: headersList,
  });

  if (!session) {
    redirect("/login");
  }

  const { user } = session;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center">
            <Image src="/logo-transparent.png" alt="TerraLearn" width={320} height={85} className="h-12 md:h-16 w-auto" priority />
          </Link>
          <div className="flex items-center gap-4">
            <UserMenu />
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Account Settings</h1>

        <div className="space-y-6">
          {/* Profile Information Section */}
          <section className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="px-6 py-5 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">Profile Information</h2>
              <p className="text-sm text-gray-500 mt-1">Your basic account details.</p>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-teal-50 flex items-center justify-center shrink-0">
                  <User className="w-6 h-6 text-teal-700" />
                </div>
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-500">Full Name</label>
                  <div className="mt-1 text-base font-medium text-gray-900">{user.name}</div>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center shrink-0">
                  <Mail className="w-6 h-6 text-blue-700" />
                </div>
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-500">Email Address</label>
                  <div className="mt-1 text-base font-medium text-gray-900">{user.email}</div>
                </div>
              </div>
            </div>
          </section>

          {/* Danger Zone Section */}
          <section className="bg-white rounded-2xl shadow-sm border border-red-200 overflow-hidden">
            <div className="px-6 py-5 border-b border-red-100 bg-red-50/30">
              <h2 className="text-lg font-semibold text-red-700">Danger Zone</h2>
              <p className="text-sm text-red-600/80 mt-1">Irreversible and destructive actions.</p>
            </div>
            <div className="p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="text-base font-semibold text-gray-900">Delete Account</h3>
                  <p className="text-sm text-gray-500 mt-1 max-w-md">
                    Once you delete your account, there is no going back. Please be certain.
                  </p>
                </div>
                <div className="shrink-0">
                  <DeleteAccountButton />
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

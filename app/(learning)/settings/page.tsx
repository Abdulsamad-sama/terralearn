import { redirect } from "next/navigation";
import { headers } from "next/headers";
import Link from "next/link";
import Image from "next/image";

import { auth } from "@/lib/auth";
import { UserMenu } from "@/components/UserMenu";
import { DeleteAccountButton } from "@/components/delete-account-button";
import { User, Mail, AlertCircle } from "lucide-react";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";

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
          {!user.emailVerified && (
            <Alert variant="destructive" className="bg-amber-50 text-amber-900 border-amber-200">
              <AlertCircle className="h-4 w-4 text-amber-600" />
              <AlertTitle className="text-amber-800">Email not verified</AlertTitle>
              <AlertDescription className="text-amber-700">
                Your email address has not been verified. Please{" "}
                <Link
                  href={`/verify-email?email=${encodeURIComponent(user.email)}&callbackUrl=/settings`}
                  className="font-semibold underline hover:text-amber-900"
                >
                  verify your email
                </Link>{" "}
                to secure your account.
              </AlertDescription>
            </Alert>
          )}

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

        </div>

        {/* Delete Account at the bottom */}
        <div className=" absolute bottom-12  right-12 mt-16 pt-8 border-t border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-xs font-medium text-gray-600">
            Do you want to delete this account?
          </p>
          <div className="shrink-0">
            <DeleteAccountButton />
          </div>
        </div>
      </main>
    </div>
  );
}

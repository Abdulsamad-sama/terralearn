import Link from "next/link";
import Image from "next/image";
import { FrontendRootLayout } from "@/components/frontend-root-layout";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <FrontendRootLayout>
      <div className="min-h-screen flex items-center justify-center bg-slate-50/80 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full bg-white p-8 sm:p-10 rounded-2xl shadow-sm border border-gray-100">
          <div className="text-center flex justify-center mb-6">
            <Link href="/">
              <Image
                src="/logo-transparent.png"
                alt="TerraLearn"
                width={160}
                height={45}
                className="h-9 w-auto object-contain"
                priority
              />
            </Link>
          </div>
          {children}
        </div>
      </div>
    </FrontendRootLayout>
  );
}

import Link from "next/link";
import Image from "next/image";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
        <div className="text-center flex justify-center">
          <Link href="/">
            <Image 
              src="/logo-transparent.png" 
              alt="TerraLearn" 
              width={320} 
              height={85} 
              className="h-20 w-auto object-contain" 
              priority 
            />
          </Link>
        </div>
        {children}
      </div>
    </div>
  );
}

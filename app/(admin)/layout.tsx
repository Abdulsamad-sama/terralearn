import { FrontendRootLayout } from "@/components/frontend-root-layout";

export default function AdminRootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <FrontendRootLayout>{children}</FrontendRootLayout>;
}
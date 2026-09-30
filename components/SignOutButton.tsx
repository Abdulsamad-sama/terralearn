"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { LogOut, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export function SignOutButton({ className, showIcon = true, text = "Sign out" }: { className?: string, showIcon?: boolean, text?: string }) {
  const router = useRouter();
  const [isSigningOut, setIsSigningOut] = useState(false);

  const handleSignOut = async () => {
    try {
      setIsSigningOut(true);
      await authClient.signOut();
      toast.success("Signed out successfully");
      router.push("/");
      router.refresh();
    } catch (error) {
      console.error("Failed to sign out:", error);
      toast.error("Failed to sign out");
      setIsSigningOut(false);
    }
  };

  return (
    <button
      onClick={handleSignOut}
      disabled={isSigningOut}
      className={`${className || "flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900"} ${isSigningOut ? "opacity-70 cursor-not-allowed" : ""}`}
    >
      {isSigningOut ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : (
        showIcon && <LogOut className="w-4 h-4" />
      )}
      {isSigningOut ? "Signing out..." : text}
    </button>
  );
}

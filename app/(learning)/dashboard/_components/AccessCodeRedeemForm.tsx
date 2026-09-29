"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { redeemAccessCode } from "@/actions/access-code";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Loader2, KeyRound } from "lucide-react";

export function AccessCodeRedeemForm() {
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;

    setLoading(true);
    setError("");
    setSuccess(false);

    const result = await redeemAccessCode(code.trim());

    if (result.success) {
      setSuccess(true);
      setCode("");
      router.refresh();
    } else {
      setError(result.error || "Failed to redeem code.");
    }
    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="flex w-full max-w-sm items-center space-x-2 relative">
      <div className="relative flex-1">
        <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <Input 
          type="text" 
          placeholder="Enter school access code" 
          value={code}
          onChange={(e) => setCode(e.target.value)}
          className="pl-9 pr-4 bg-white"
          disabled={loading || success}
        />
      </div>
      <Button type="submit" disabled={!code.trim() || loading || success}>
        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Redeem"}
      </Button>
      
      {error && (
        <p className="absolute -bottom-6 left-0 text-xs text-red-600 font-medium">
          {error}
        </p>
      )}
      {success && (
        <p className="absolute -bottom-6 left-0 text-xs text-teal-600 font-medium">
          Code redeemed successfully!
        </p>
      )}
    </form>
  );
}

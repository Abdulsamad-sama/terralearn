"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { AlertTriangle, Loader2 } from "lucide-react";

export function DeleteAccountButton() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showConfirm, setShowConfirm] = useState(false);
  const router = useRouter();

  const handleDelete = async () => {
    setLoading(true);
    setError("");

    try {
      const { error: deleteError } = await authClient.deleteUser({
        callbackURL: "/"
      });

      if (deleteError) {
        setError(deleteError.message || "Failed to delete account");
        setLoading(false);
      } else {
        router.push("/");
        router.refresh();
      }
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred");
      setLoading(false);
    }
  };

  if (!showConfirm) {
    return (
      <button
        onClick={() => setShowConfirm(true)}
        className="px-4 py-2 text-sm font-semibold text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors flex items-center gap-2"
      >
        <AlertTriangle className="w-4 h-4" />
        Delete Account
      </button>
    );
  }

  return (
    <div className="space-y-3 p-4 bg-red-50 border border-red-100 rounded-xl">
      <div className="flex gap-3">
        <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
        <div>
          <h3 className="text-sm font-bold text-red-900">Are you absolutely sure?</h3>
          <p className="text-sm text-red-700 mt-1">
            This action cannot be undone. This will permanently delete your account and remove your data from our servers.
          </p>
        </div>
      </div>
      
      {error && (
        <div className="text-sm text-red-600 font-medium">
          {error}
        </div>
      )}

      <div className="flex gap-3 mt-4">
        <button
          onClick={() => setShowConfirm(false)}
          disabled={loading}
          className="px-4 py-2 text-sm font-semibold text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 rounded-lg transition-colors disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          onClick={handleDelete}
          disabled={loading}
          className="px-4 py-2 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors disabled:opacity-50 flex items-center gap-2"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
          {loading ? "Deleting..." : "Yes, delete my account"}
        </button>
      </div>
    </div>
  );
}

"use server";

import { redirect } from "next/navigation";
import { requireAccount } from "@/lib/account";
import { storeEmailPreferences } from "@/lib/email-preferences";

export async function saveEmailPreferences(formData: FormData) {
  const account = await requireAccount();
  // The address always comes from the session, never from the form.
  const types = formData.get("all") === "off" ? [] : formData.getAll("types").map(String);
  const saved = account.actor.role !== "LEARNER" && (await storeEmailPreferences(account.email, types));
  redirect(`/profile?result=${saved ? "saved" : "error"}`);
}


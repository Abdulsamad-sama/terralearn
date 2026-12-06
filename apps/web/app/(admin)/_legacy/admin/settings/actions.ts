"use server";

import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/_legacy/auth-check";
import { settingsSchema, ALLOWED_SETTING_KEYS } from "@/lib/validations/content";
import { revalidatePath } from "next/cache";

export async function saveSettings(data: Record<string, string>) {
  await requireAdmin();

  // 1. Strip any keys not in the allowlist before parsing (defence in depth)
  const filtered: Record<string, string> = {};
  for (const key of ALLOWED_SETTING_KEYS) {
    const val = data[key];
    if (val !== undefined) {
      filtered[key] = val;
    }
  }

  // 2. Validate the allowlisted values with Zod
  const parsed = settingsSchema.safeParse(filtered);
  if (!parsed.success) {
    const firstError = parsed.error.issues[0];
    return {
      success: false,
      error: firstError?.message ?? "Validation failed",
      details: parsed.error.flatten(),
    };
  }

  try {
    // 3. Only write what passed validation
    for (const [key, value] of Object.entries(parsed.data)) {
      if (value === undefined) continue;
      await prisma.setting.upsert({
        where: { key },
        update: { value: String(value) },
        create: { key, value: String(value) },
      });
    }

    revalidatePath("/", "layout");

    return { success: true };
  } catch (err: unknown) {
    console.error("Save settings error:", err);
    return { success: false, error: "Database error occurred" };
  }
}

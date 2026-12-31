"use server";

import { z } from "zod";
import {
  markChallengeDone,
  recordEpisodeProgress,
  setAvatarCharacter,
  setAvatarPhoto,
  toggleFavouriteEpisode,
} from "@terralearn/lms";
import { requireLmsActor } from "./auth-helper";
import { toActionError, validationError, type ActionResult } from "./types";

/** Messages a child can act on (wrong picture type, too big) pass through as they are. */
const PICTURE_PROBLEM = /too big|JPEG, PNG or WebP|TerraLearn characters/;

function failure<T>(error: unknown): ActionResult<T> {
  if (error instanceof z.ZodError) return validationError("Something about that didn’t look right. Please try again.");
  if (error instanceof Error && PICTURE_PROBLEM.test(error.message)) return validationError(error.message);
  return toActionError(error);
}

const progressSchema = z.object({
  episodeId: z.number().int().positive(),
  subjectSlug: z.string().trim().min(1).max(120),
  percent: z.number().min(0).max(100),
});

export async function saveEpisodeProgress(input: z.input<typeof progressSchema>): Promise<ActionResult<{ percent: number; watched: boolean }>> {
  try {
    const data = progressSchema.parse(input);
    return { ok: true, data: await recordEpisodeProgress(await requireLmsActor(), data) };
  } catch (error) {
    return failure(error);
  }
}

export async function toggleFavourite(episodeId: number): Promise<ActionResult<{ favourite: boolean }>> {
  try {
    const id = z.number().int().positive().parse(episodeId);
    return { ok: true, data: { favourite: await toggleFavouriteEpisode(await requireLmsActor(), id) } };
  } catch (error) {
    return failure(error);
  }
}

export async function completeChallenge(prompt: string): Promise<ActionResult<null>> {
  try {
    await markChallengeDone(await requireLmsActor(), z.string().trim().min(1).max(400).parse(prompt));
    return { ok: true, data: null };
  } catch (error) {
    return failure(error);
  }
}

export async function chooseCharacter(character: string): Promise<ActionResult<null>> {
  try {
    await setAvatarCharacter(await requireLmsActor(), z.string().max(20).parse(character));
    return { ok: true, data: null };
  } catch (error) {
    return failure(error);
  }
}

export async function uploadPicture(form: FormData): Promise<ActionResult<null>> {
  try {
    const file = form.get("picture");
    if (!(file instanceof Blob)) return validationError("Choose a picture first.");
    await setAvatarPhoto(await requireLmsActor(), new Uint8Array(await file.arrayBuffer()));
    return { ok: true, data: null };
  } catch (error) {
    return failure(error);
  }
}

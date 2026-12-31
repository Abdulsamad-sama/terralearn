"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AVATAR_CHARACTERS } from "@terralearn/lms/journey";
import { chooseCharacter, uploadPicture } from "@/lib/actions/learner-home";
import { Icon } from "./learner-icons";
import { characterSrc, type LearnerPicture } from "./picture";

/** Shrinks a chosen picture to a 320 × 320 JPEG in the browser, so uploads stay small. */
async function shrink(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const size = 320;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("This browser can’t prepare pictures.");
  const scale = Math.max(size / bitmap.width, size / bitmap.height);
  const w = bitmap.width * scale;
  const h = bitmap.height * scale;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, size, size);
  ctx.drawImage(bitmap, (size - w) / 2, (size - h) / 2, w, h);
  return new Promise((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Couldn’t read that picture."))), "image/jpeg", 0.85));
}

type Draft = { kind: "character"; character: string } | { kind: "upload"; blob: Blob; preview: string };

export function PictureDialog({ current, onClose }: { current: LearnerPicture; onClose: () => void }) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const [draft, setDraft] = useState<Draft | null>(current.kind === "character" ? { kind: "character", character: current.character } : null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const el = dialog.current;
    el?.showModal();
    return () => el?.close();
  }, []);

  useEffect(() => () => { if (draft?.kind === "upload") URL.revokeObjectURL(draft.preview); }, [draft]);

  async function pick(file: File | undefined) {
    if (!file) return;
    setError("");
    try {
      const blob = await shrink(file);
      setDraft({ kind: "upload", blob, preview: URL.createObjectURL(blob) });
    } catch {
      setError("That picture couldn’t be opened. Try a JPEG or PNG.");
    }
  }

  async function save() {
    if (!draft) return onClose();
    setSaving(true);
    setError("");
    let result;
    if (draft.kind === "character") {
      result = await chooseCharacter(draft.character);
    } else {
      const form = new FormData();
      form.set("picture", draft.blob, "picture.jpg");
      result = await uploadPicture(form);
    }
    setSaving(false);
    if (!result.ok) return setError(result.message);
    router.refresh();
    onClose();
  }

  const uploadPreview = draft?.kind === "upload" ? draft.preview : current.kind === "photo" ? current.src : null;

  return (
    <dialog ref={dialog} className="ldlg" aria-labelledby="pic-h" onClose={onClose} onCancel={onClose}>
      <div className="ldlg-in">
        <button type="button" className="ldlg-x" onClick={onClose} aria-label="Close"><Icon name="close" /></button>
        <h2 id="pic-h">Choose your picture</h2>
        <p>Pick a TerraLearn friend, or upload a photo or drawing of your own.</p>
        <div className="lpicks">
          {AVATAR_CHARACTERS.map((c) => (
            <button key={c} type="button" className="lpick" aria-pressed={draft?.kind === "character" && draft.character === c} aria-label={`Character ${c}`} onClick={() => setDraft({ kind: "character", character: c })}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={characterSrc(c)} alt="" />
            </button>
          ))}
          <label className="lpick up" aria-pressed={draft?.kind === "upload" || (draft === null && current.kind === "photo")}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {uploadPreview ? <img src={uploadPreview} alt="Your picture" /> : <Icon name="upload" />}
            {uploadPreview ? "Change photo" : "Upload my own"}
            <input type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => pick(e.target.files?.[0])} />
          </label>
        </div>
        <p className="lnote">Only you, your grown-ups and your teacher can see your picture.</p>
        {error ? <p className="err" role="alert">{error}</p> : null}
        <div className="ldlg-row">
          <button type="button" className="btn sec" onClick={onClose}>Cancel</button>
          <button type="button" className="btn pri" onClick={save} disabled={saving}>{saving ? "Saving…" : "Use this picture"}</button>
        </div>
      </div>
    </dialog>
  );
}

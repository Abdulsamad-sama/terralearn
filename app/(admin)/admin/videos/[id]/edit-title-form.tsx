"use client";

import { useState } from "react";
import { updateVideoTitle } from "../actions";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export function EditTitleForm({ videoId, initialTitle }: { videoId: string, initialTitle: string }) {
  const [title, setTitle] = useState(initialTitle);
  const [loading, setLoading] = useState(false);

  async function handleSave() {
    setLoading(true);
    const res = await updateVideoTitle(videoId, title);
    if (!res.success) {
      alert(res.error);
    }
    setLoading(false);
  }

  return (
    <div className="flex gap-2">
      <Input 
        value={title} 
        onChange={(e) => setTitle(e.target.value)} 
        className="max-w-sm"
      />
      <Button 
        onClick={handleSave} 
        disabled={loading || title === initialTitle}
      >
        Save
      </Button>
    </div>
  );
}

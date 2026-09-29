"use client";

import { useState } from "react";
import { updateInquiryStatus } from "./actions";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";

export function StatusSelect({ inquiryId, currentStatus }: { inquiryId: string, currentStatus: string }) {
  const [loading, setLoading] = useState(false);
  const [value, setValue] = useState(currentStatus);

  async function handleChange(newStatus: string | null) {
    if (!newStatus) return;
    setLoading(true);
    setValue(newStatus);
    const result = await updateInquiryStatus(inquiryId, newStatus);
    setLoading(false);
    if (!result.success) {
      alert(result.error);
      setValue(currentStatus);
    }
  }

  return (
    <Select value={value} onValueChange={handleChange} disabled={loading}>
      <SelectTrigger className="w-[130px] h-8 text-xs">
        <SelectValue placeholder="Status" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="PENDING">Pending</SelectItem>
        <SelectItem value="RESPONDED">Responded</SelectItem>
        <SelectItem value="CLOSED">Closed</SelectItem>
      </SelectContent>
    </Select>
  );
}

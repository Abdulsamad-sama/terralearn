"use client";

import { useState } from "react";
import { updateUserRole } from "./actions";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import type { UserRole } from "@prisma/client";

export function RoleSelect({ userId, currentRole, isSelf }: { userId: string, currentRole: string | null, isSelf: boolean }) {
  const [loading, setLoading] = useState(false);
  const [value, setValue] = useState(currentRole || "NONE");

  async function handleChange(newRole: string | null) {
    if (!newRole) return;
    if (isSelf && newRole !== "ADMIN") {
      alert("You cannot demote yourself.");
      return;
    }
    setLoading(true);
    setValue(newRole);
    const roleValue = newRole === "NONE" ? null : (newRole as UserRole);
    const result = await updateUserRole(userId, roleValue);
    setLoading(false);
    if (!result.success) {
      alert(result.error);
      setValue(currentRole || "NONE");
    }
  }

  return (
    <Select value={value} onValueChange={handleChange} disabled={loading || isSelf}>
      <SelectTrigger className="w-35 h-8 text-xs">
        <SelectValue placeholder="Role" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="NONE">No CMS Role</SelectItem>
        <SelectItem value="EDITOR">Editor</SelectItem>
        <SelectItem value="ADMIN">Admin</SelectItem>
      </SelectContent>
    </Select>
  );
}

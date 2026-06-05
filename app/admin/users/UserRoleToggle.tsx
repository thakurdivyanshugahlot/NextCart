"use client";

import { useState } from "react";
import { toggleAdminRoleAction } from "@/lib/actions";

export default function UserRoleToggle({ userId, currentRole }: { userId: string, currentRole: string }) {
  const [role, setRole] = useState(currentRole);
  const [loading, setLoading] = useState(false);

  const handleToggle = async (newRole: any) => {
    setLoading(true);
    const result = await toggleAdminRoleAction(userId, newRole);
    setLoading(false);

    if (result.success) {
      setRole(newRole);
    } else {
      alert(result.message);
    }
  };

  return (
    <select
      disabled={loading}
      value={role}
      onChange={(e) => handleToggle(e.target.value)}
      className="text-xs font-bold uppercase bg-background border border-border rounded-lg px-2 py-1 outline-none"
    >
      <option value="user">User</option>
      <option value="admin">Admin</option>
    </select>
  );
}

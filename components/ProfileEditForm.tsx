"use client";

import { useState } from "react";
import { updateProfileAction } from "@/lib/actions";

interface ProfileEditFormProps {
  initialName: string;
  initialIcon: string | null;
}

export default function ProfileEditForm({ initialName, initialIcon }: ProfileEditFormProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(initialName);
  const [icon, setIcon] = useState(initialIcon || "");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const result = await updateProfileAction({ name, profileIcon: icon });
      if (result.success) {
        setIsEditing(false);
      } else {
        alert(result.message);
      }
    } catch (error) {
      alert("An error occurred");
    } finally {
      setLoading(false);
    }
  };

  if (!isEditing) {
    return (
      <div className="mt-8 flex gap-4">
        <button 
          onClick={() => setIsEditing(true)}
          className="flex-1 bg-primary text-primary-foreground py-2 px-4 rounded-lg font-medium hover:opacity-90 transition-colors"
        >
          Edit Profile
        </button>
        <button className="flex-1 bg-card text-foreground border border-border py-2 px-4 rounded-lg font-medium hover:bg-accent transition-colors">
          Account Settings
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mt-8 space-y-4 p-4 border border-border rounded-xl bg-muted/50">
      <div className="space-y-2">
        <label className="text-sm font-medium text-muted-foreground">Name</label>
        <input
          required
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full px-3 py-2 bg-background border border-border rounded-lg outline-none focus:ring-2 focus:ring-primary/20"
        />
      </div>
      <div className="space-y-2">
        <label className="text-sm font-medium text-muted-foreground">Profile Icon URL</label>
        <input
          type="text"
          value={icon}
          onChange={(e) => setIcon(e.target.value)}
          className="w-full px-3 py-2 bg-background border border-border rounded-lg outline-none focus:ring-2 focus:ring-primary/20"
          placeholder="https://example.com/icon.png"
        />
      </div>
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={loading}
          className="flex-1 bg-primary text-primary-foreground py-2 rounded-lg font-medium hover:opacity-90 transition-colors disabled:opacity-50"
        >
          {loading ? "Saving..." : "Save Changes"}
        </button>
        <button
          type="button"
          onClick={() => setIsEditing(false)}
          className="flex-1 bg-background text-foreground border border-border py-2 rounded-lg font-medium hover:bg-accent transition-colors"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

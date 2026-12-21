"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";

interface ProfileData {
  name: string | null;
  email: string | null;
  role: string;
  status: string;
  phone: string | null;
  dateOfBirth: string | null;
  createdAt: string;
}

export function ProfileDetailsForm() {
  const { showToast } = useToast();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [dob, setDob] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/profile")
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((data) => {
        const p = data.profile as ProfileData;
        setProfile(p);
        setName(p.name ?? "");
        setPhone(p.phone ?? "");
        setDob(p.dateOfBirth ?? "");
      })
      .catch(() => showToast("Could not load profile", "info"))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onSave = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: name.trim() || undefined,
          phone: phone.trim(),
          dateOfBirth: dob || "",
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "Could not save profile");
      showToast("Profile updated");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not save profile", "info");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p className="text-sm text-warm-grey">Loading profile…</p>;
  }
  if (!profile) return null;

  return (
    <div className="rounded-md border border-border bg-surface p-6">
      <h3 className="font-serif text-xl font-medium text-espresso">Account details</h3>
      <p className="mt-1 text-xs text-warm-grey">
        Member since{" "}
        {new Date(profile.createdAt).toLocaleDateString("en-IN", {
          day: "numeric",
          month: "long",
          year: "numeric",
        })}{" "}
        · status: {profile.status}
      </p>
      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input label="Full name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
        <Input label="Email (Google account)" value={profile.email ?? ""} disabled />
        <Input
          label="Phone"
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="+91 …"
          autoComplete="tel"
        />
        <Input
          label="Date of birth"
          type="date"
          value={dob}
          onChange={(e) => setDob(e.target.value)}
        />
      </div>
      <div className="mt-5">
        <Button size="sm" onClick={onSave} disabled={saving}>
          {saving ? "Saving…" : "Save changes"}
        </Button>
      </div>
    </div>
  );
}

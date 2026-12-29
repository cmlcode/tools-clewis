// src/features/admin/components/AddManagerForm.tsx
import { useState, type FormEvent } from "react";
import { PASSWORD_MAX, PASSWORD_MIN } from "@/shared/auth";
import { createManager } from "../api";
import type { Message } from "@/lib/message";

type Props = {
  onMessage: (m: Message) => void;
  onCreated: () => void;
};

export function AddManagerForm({ onMessage, onCreated }: Props) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    const cleanEmail = email.trim();
    const r = await createManager(cleanEmail, password);
    setBusy(false);

    if (r.ok) {
      onMessage({ kind: "ok", text: `Manager account created for ${cleanEmail}.` });
      setEmail("");
      setPassword("");
      onCreated();
    } else {
      onMessage({ kind: "error", text: r.error });
    }
  }

  return (
    <form onSubmit={onSubmit}>
      <h2>Add manager</h2>
      <label>
        Email
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="off"
          required
        />
      </label>

      <label>
        Password
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="new-password"
          minLength={PASSWORD_MIN}
          maxLength={PASSWORD_MAX}
          required
        />
      </label>

      <button type="submit" disabled={busy}>
        {busy ? "Creating…" : "Create manager"}
      </button>
    </form>
  );
}

// src/features/admin/components/UserRow.tsx
import { useState, type FormEvent } from "react";
import type { ApiResult } from "@/lib/http";
import { PASSWORD_MAX, PASSWORD_MIN } from "@/shared/auth";
import type { UserDto } from "@/shared/user";
import { deleteUser, updateUser } from "../api";
import type { Message } from "@/lib/message";

type Props = {
  user: UserDto;
  onMessage: (m: Message) => void;
  onChanged: () => void;
};

export function UserRow({ user, onMessage, onChanged }: Props) {
  const [busy, setBusy] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [newPassword, setNewPassword] = useState("");

  async function run(action: () => Promise<ApiResult<unknown>>, okText: string): Promise<boolean> {
    setBusy(true);
    const r = await action();
    setBusy(false);

    if (r.ok) {
      onMessage({ kind: "ok", text: okText });
      onChanged();
    } else {
      onMessage({ kind: "error", text: r.error });
    }
    return r.ok;
  }

  async function onReset(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const ok = await run(
      () => updateUser(user.id, { password: newPassword }),
      `Password reset for ${user.email}. They have been signed out everywhere.`
    );
    if (ok) {
      setResetting(false);
      setNewPassword("");
    }
  }

  return (
    <li>
      <span>{user.email}</span>{" "}
      <small>
        ({user.role}
        {user.disabled ? ", disabled" : ""})
      </small>{" "}
      <button
        type="button"
        disabled={busy}
        onClick={() =>
          void run(
            () => updateUser(user.id, { disabled: !user.disabled }),
            user.disabled ? `${user.email} enabled.` : `${user.email} disabled and signed out.`
          )
        }
      >
        {user.disabled ? "Enable" : "Disable"}
      </button>{" "}
      <button type="button" disabled={busy} onClick={() => setResetting((r) => !r)}>
        Reset password
      </button>{" "}
      <button
        type="button"
        disabled={busy}
        onClick={() => {
          if (window.confirm(`Remove ${user.email}? This cannot be undone.`)) {
            void run(() => deleteUser(user.id), `${user.email} removed.`);
          }
        }}
      >
        Remove
      </button>

      {resetting && (
        <form onSubmit={onReset}>
          <label>
            New password
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              autoComplete="new-password"
              minLength={PASSWORD_MIN}
              maxLength={PASSWORD_MAX}
              required
            />
          </label>
          <button type="submit" disabled={busy}>
            Save
          </button>
        </form>
      )}
    </li>
  );
}

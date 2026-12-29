// src/features/admin/AdminPage.tsx
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { paths } from "@/routes/paths";
import type { UserDto } from "@/shared/user";
import { listUsers } from "./api";
import { AddManagerForm } from "./components/AddManagerForm";
import { UserRow } from "./components/UserRow";
import type { Message } from "@/lib/message";

export function AdminPage() {
  const [users, setUsers] = useState<UserDto[] | null>(null);
  const [message, setMessage] = useState<Message | null>(null);

  const refresh = useCallback(async () => {
    const r = await listUsers();
    if (r.ok) setUsers(r.data);
    else setMessage({ kind: "error", text: r.error });
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return (
    <main>
      <p>
        <Link to={paths.launcher}>← Back</Link>
      </p>

      <h1>Users</h1>

      <AddManagerForm onMessage={setMessage} onCreated={refresh} />

      {message && <p role={message.kind === "error" ? "alert" : "status"}>{message.text}</p>}

      <h2>Accounts</h2>
      {users === null ? (
        <p>Loading…</p>
      ) : users.length === 0 ? (
        <p>No accounts yet.</p>
      ) : (
        <ul>
          {users.map((u) => (
            <UserRow key={u.id} user={u} onMessage={setMessage} onChanged={refresh} />
          ))}
        </ul>
      )}
    </main>
  );
}

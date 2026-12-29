// src/features/auth/LoginPage.tsx
import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { paths } from "@/routes/paths";
import { login } from "./api";
import { refreshAuth } from "./hooks/useAuth";

export function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

	async function onSubmit(e: FormEvent<HTMLFormElement>) {
		e.preventDefault();
		setBusy(true);
		setError(null);

		try {
			const result = await login(email.trim(), password);
			if (!result.ok) {
				setError(result.error);
				setPassword("");
				return;
			}
			await refreshAuth();
			navigate(paths.launcher, { replace: true });
		} catch {
			setError("Couldn't reach the server. Please try again.");
		} finally {
			setBusy(false);
		}
	}

  return (
    <main>
      <h1>Log in</h1>

      <form onSubmit={onSubmit}>
        <label>
          Email
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="username"
            required
          />
        </label>

        <label>
          Password
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />
        </label>

        <button type="submit" disabled={busy}>
          {busy ? "Logging in…" : "Log in"}
        </button>
      </form>

      {error && <p role="alert">{error}</p>}
    </main>
  );
}

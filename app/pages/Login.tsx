import { useState } from "react";
import type { User } from "../types";
import { login, signup } from "../api";

export default function Login({ onLogin }: { onLogin: (u: User) => void }) {
  const [isNew, setIsNew] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function submit() {
    setError("");
    try {
      onLogin(await (isNew ? signup : login)(username, password));
    } catch (e) {
      setError((e as Error).message);
    }
  }

  return (
    <div>
      <h1>{isNew ? "Create account" : "Log in"}</h1>
      <input placeholder="Username" value={username} onChange={e => setUsername(e.target.value)} />
      <input placeholder="Password" type="password" value={password} onChange={e => setPassword(e.target.value)} />
      <button onClick={submit}>{isNew ? "Create account" : "Log in"}</button>
      <p>{error}</p>
      <button onClick={() => setIsNew(!isNew)}>
        {isNew ? "I already have an account" : "Create an account"}
      </button>
    </div>
  );
}
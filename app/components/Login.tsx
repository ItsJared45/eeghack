import { useState } from "react";
import { login, signup } from "../api";

export default function Login() {
  const [isNew, setIsNew] = useState(false);
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function submit() {
    setError("");
    try {
      if (isNew) await signup(email, password, username.trim());
      else await login(email, password);
    } catch (e) {
      setError((e as Error).message);
    }
  }

  return (
    <div className="grid min-h-screen place-items-center p-5">
      <form className="flex w-full max-w-md flex-col gap-3 rounded-3xl border border-[#211C1B]/15 bg-white/60 p-8"
        onSubmit={e => { e.preventDefault(); submit(); }}>
        <p className="eyebrow">Collections.</p>
        <h1 className="font-display mb-4 text-5xl">{isNew ? "Create account" : "Welcome back"}</h1>
        <input className="field" placeholder="Email" type="email" required value={email} onChange={e => setEmail(e.target.value)} />
        {isNew && <input className="field" placeholder="Username" required value={username} onChange={e => setUsername(e.target.value)} />}
        <input className="field" placeholder="Password" type="password" required value={password} onChange={e => setPassword(e.target.value)} />
        <button className="btn">{isNew ? "Create account" : "Log in"}</button>
        <p className="text-sm text-[#EF6A4C]">{error}</p>
        <button type="button" className="text-sm font-semibold underline underline-offset-4" onClick={() => setIsNew(!isNew)}>
          {isNew ? "I already have an account" : "Create an account"}
        </button>
      </form>
    </div>
  );
}
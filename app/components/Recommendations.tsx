import { useState } from "react";
import { supabase } from "../supabaseClient";

export default function Recommendations({ name, onPick }: { name: string; onPick: (title: string) => void }) {
  const [items, setItems] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  const [details, setDetails] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  async function load() {
    setLoading(true);
    setMessage("");
    setDetails([]);
    try {
      const { data } = await supabase.auth.getSession();
      const res = await fetch("/api/recommendations", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${data.session?.access_token}` },
        body: JSON.stringify({ name }),
      });
      // If the server ran out of time the reply isn't JSON, so handle that too
      const body = await res.json().catch(() => ({ message: "The server took too long. Try again." }));
      if (!res.ok) {
        setDetails(body.details ?? []);
        throw new Error(body.message);
      }
      setItems(body.items);
      setMessage(`From: ${body.source}`);
    } catch (e) {
      setMessage((e as Error).message);
    }
    setLoading(false);
  }

  return (
    <div className="mt-4">
      <button className="text-sm font-semibold underline underline-offset-4" onClick={load} disabled={loading}>
        {loading ? "Searching the web..." : "✦ Get recommendations"}
      </button>
      <div className="mt-3 flex flex-wrap gap-2">
        {items.map(title => (
          <button key={title} className="field" onClick={() => onPick(title)}>+ {title}</button>
        ))}
      </div>
      <p className="mt-2 text-xs text-[#746c67]">{message}</p>
      {details.length > 0 && (
        <ul className="mt-1 list-disc pl-5 text-xs text-[#746c67]">
          {details.slice(0, 5).map((d, i) => <li key={i}>{d}</li>)}
        </ul>
      )}
    </div>
  );
}
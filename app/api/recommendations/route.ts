// Runs on the server, so your String API key stays secret. Netlify deploys it as a function.
import { createClient } from "@supabase/supabase-js";
import { findItems, type Call } from "./findItems";

const string: Call = async (path, body, timeoutMs) => {
  const res = await fetch(`https://request.usestring.ai/v1/${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.STRING_API_KEY}` },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!res.ok) throw new Error(`String ${path} returned ${res.status}: ${(await res.text()).slice(0, 100)}`);
  return res.json();
};

export async function POST(req: Request) {
  // Only logged-in users, so strangers can't use up your String credits
  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!);
  const token = req.headers.get("authorization")?.replace("Bearer ", "");
  const { data } = await supabase.auth.getUser(token ?? "");
  if (!data.user) return Response.json({ message: "Log in first" }, { status: 401 });

  if (!process.env.STRING_API_KEY)
    return Response.json({ message: "STRING_API_KEY is missing on the server" }, { status: 500 });

  const { name } = await req.json();
  if (typeof name !== "string" || !name.trim() || name.length > 80)
    return Response.json({ message: "Bad collection name" }, { status: 400 });

  const { items, source, problems } = await findItems(name.trim(), string);
  if (problems.length) console.error("Recommendations for", name, problems);

  if (items.length) return Response.json({ items, source });
  return Response.json({ message: `Couldn't find a list for "${name}"`, details: problems }, { status: 404 });
}
// Runs on the server, so your String API key stays secret. Netlify deploys it as a function.
import { createClient } from "@supabase/supabase-js";

// Preferred sites for common collection names. Anything else searches the whole web.
const sources: [RegExp, string][] = [
  [/book|novel|read/i, "Barnes and Noble best selling books"],
  [/anime/i, "MyAnimeList most popular anime"],
  [/movie|film/i, "IMDb most popular movies"],
];

async function string(path: string, body: object) {
  const res = await fetch(`https://request.usestring.ai/v1/${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.STRING_API_KEY}` },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(25000),
  });
  if (!res.ok) throw new Error(`String ${path} failed: ${res.status} ${await res.text()}`);
  return res.json();
}

export async function POST(req: Request) {
  // Only logged-in users, so strangers can't use up your String credits
  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!);
  const token = req.headers.get("authorization")?.replace("Bearer ", "");
  const { data } = await supabase.auth.getUser(token ?? "");
  if (!data.user) return Response.json({ message: "Log in first" }, { status: 401 });

  const { name } = await req.json();
  if (typeof name !== "string" || !name.trim() || name.length > 80)
    return Response.json({ message: "Bad collection name" }, { status: 400 });

  try {
    // 1. Find a page that lists popular things
    const query = sources.find(([pattern]) => pattern.test(name))?.[1] ?? `most popular ${name} list`;
    const search = await string("search", { query });

    // 2. Read the first pages until one gives us a list
    for (const result of search.results.filter((r: any) => r.url).slice(0, 2)) {
      try {
        const page = await string("fetch", {
          url: result.url,
          jsonSchema: {
            type: "object",
            properties: {
              items: {
                type: "array",
                description: `Up to 8 specific popular things that belong in a collection called "${name}"`,
                items: { type: "string" },
              },
            },
            required: ["items"],
          },
        });
        if (page.extracted !== false && page.items?.length)
          return Response.json({ items: page.items.slice(0, 8), source: result.title });
      } catch (e) {
        console.error(e); // try the next page
      }
    }
    return Response.json({ message: "Nothing found for this collection" }, { status: 404 });
  } catch (e) {
    console.error(e);
    return Response.json({ message: "Recommendations are unavailable right now" }, { status: 502 });
  }
}
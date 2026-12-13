// The searching logic, kept separate from the route so it is easy to test.

export type Call = (path: "search" | "fetch", body: object, timeoutMs: number) => Promise<any>;

// Preferred places to look for common collection names. Anything else just searches the web.
const preferred: [RegExp, string][] = [
  [/book|novel|read/i, "Barnes and Noble best selling books"],
  [/anime/i, "MyAnimeList most popular anime"],
  [/movie|film/i, "IMDb most popular movies"],
];

const schema = (name: string) => ({
  type: "object",
  properties: {
    items: {
      type: "array",
      description: `Up to 8 specific popular things that belong in a collection called "${name}"`,
      items: { type: "string" },
    },
  },
  required: ["items"],
});

const why = (e: unknown) => (e instanceof Error ? e.message : String(e)).slice(0, 160);

export async function findItems(name: string, call: Call) {
  const problems: string[] = [];

  // 1. Search the preferred site AND the whole web at the same time
  const queries = [`most popular ${name} list`];
  const first = preferred.find(([pattern]) => pattern.test(name))?.[1];
  if (first) queries.unshift(first);

  const searches = await Promise.all(
    queries.map(query =>
      call("search", { query }, 8000).catch(e => {
        problems.push(`Search for "${query}" failed: ${why(e)}`);
        return { results: [] };
      })
    )
  );

  // Top 2 results from each search, best-first, no duplicates
  const seen = new Set<string>();
  const pages = searches
    .flatMap(s => (s.results ?? []).filter((r: any) => r.url).slice(0, 2))
    .filter((r: any) => !seen.has(r.url) && seen.add(r.url));

  // 2. Read all of those pages at once, so one blocked site doesn't slow the others down
  const attempts = pages.map((page: any) =>
    call("fetch", { url: page.url, jsonSchema: schema(name) }, 13000).then(
      (data): { ok: true; items: string[]; source: string } | { ok: false; error: string } => {
        if (data.extracted === false) return { ok: false, error: `no list found on the page (${data.reason})` };
        const items = (data.items ?? []).filter((i: unknown) => typeof i === "string" && i.trim()).map((i: string) => i.trim());
        return items.length ? { ok: true, items: items.slice(0, 8), source: page.title } : { ok: false, error: "no items found" };
      },
      e => ({ ok: false as const, error: why(e) })
    )
  );

  // 3. Use the first page, in order of preference, that gave a list
  for (let i = 0; i < attempts.length; i++) {
    const result = await attempts[i];
    if (result.ok) return { items: result.items, source: result.source, problems };
    problems.push(`${pages[i].title}: ${result.error}`);
  }
  return { items: [], source: "", problems };
}
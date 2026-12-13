import { useEffect, useState } from "react";
import type { User, Collection } from "../types";
import Cover from "./Cover";
import Recommendations from "./Recommendations";
import { getCollections, createCollection, addItem, getFriends, deleteItem, deleteCollection, uploadCover } from "../api";

export default function Profile({ user }: { user: User }) {
  const [collections, setCollections] = useState<Collection[]>([]);
  const [friendCount, setFriendCount] = useState(0);
  const [name, setName] = useState("");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("Recently added");

  useEffect(() => {
    getCollections().then(setCollections).catch(console.error);
    getFriends().then(d => setFriendCount(d.friends.length)).catch(console.error);
  }, []);

  async function create() {
    if (!name.trim()) return;
    const c = await createCollection(name);
    setCollections(prev => [...prev, c]);
    setName("");
  }

  // Updating the list here keeps the "collected" count correct
  function added(id: string, item: Collection["items"][number]) {
    setCollections(prev => prev.map(c => (c.id === id ? { ...c, items: [...c.items, item] } : c)));
  }

  async function removeItem(collectionId: string, itemId: string) {
    if (!confirm("Delete this item?")) return;
    try {
      await deleteItem(collectionId, itemId);
      setCollections(prev => prev.map(c =>
        c.id === collectionId ? { ...c, items: c.items.filter(i => i.id !== itemId) } : c));
    } catch (e) {
      alert((e as Error).message);
    }
  }

  async function removeCollection(c: Collection) {
    if (!confirm(`Delete "${c.name}" and everything in it?`)) return;
    try {
      await deleteCollection(c.id);
      setCollections(prev => prev.filter(x => x.id !== c.id));
    } catch (e) {
      alert((e as Error).message);
    }
  }

  // Apply the search and sort to what's on screen
  function visible(items: Collection["items"]) {
    const list = items
      .filter(i => i.title.toLowerCase().includes(query.toLowerCase()))
      .reverse(); // newest first
    if (sort === "Highest rated") list.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
    if (sort === "Alphabetical") list.sort((a, b) => a.title.localeCompare(b.title));
    return list;
  }

  const stats = [
    [collections.reduce((n, c) => n + c.items.length, 0), "collected"],
    [collections.length, "lists"],
    [friendCount, "friends"],
  ];

  return (
    <>
      <section className="relative overflow-hidden border-b border-[#211C1B]/15">
        <div className="pointer-events-none absolute -right-24 -top-44 h-[500px] w-[500px] rounded-full border-[72px] border-[#D9FF73]/80" />
        <div className="page relative">
          <div className="flex items-center gap-5">
            <div className="grid h-24 w-24 shrink-0 place-items-center rounded-full bg-[#5D3A70] text-3xl font-semibold uppercase text-white">
              {user.username.slice(0, 2)}
            </div>
            <h1 className="font-display break-all text-5xl sm:text-7xl">{user.username}</h1>
          </div>
          <div className="mt-8 flex gap-8">
            {stats.map(([value, label]) => (
              <p key={label}><strong className="font-display text-3xl">{value}</strong> <span className="text-sm text-[#746c67]">{label}</span></p>
            ))}
          </div>
        </div>
      </section>

      <section className="page">
        <p className="eyebrow mb-3">The collection</p>
        <h2 className="font-display mb-6 text-4xl sm:text-5xl">Things I keep close</h2>
        <div className="mb-10 flex max-w-md gap-2">
          <input className="field flex-1" placeholder="New collection name" value={name} onChange={e => setName(e.target.value)} />
          <button className="btn" onClick={create}>Create</button>
        </div>
        <div className="mb-10 flex flex-wrap items-center gap-2">
          <input className="field" placeholder="Search collection" value={query} onChange={e => setQuery(e.target.value)} />
          <select className="field" value={sort} onChange={e => setSort(e.target.value)}>
            <option>Recently added</option>
            <option>Highest rated</option>
            <option>Alphabetical</option>
          </select>
        </div>
        {collections.map(c => (
          <CollectionView key={c.id} collection={c} items={visible(c.items)} onAdd={added}
            onDeleteItem={removeItem} onDeleteCollection={removeCollection} />
        ))}
      </section>
    </>
  );
}

function CollectionView({ collection, items, onAdd, onDeleteItem, onDeleteCollection }: {
  collection: Collection;
  items: Collection["items"];
  onAdd: (id: string, item: Collection["items"][number]) => void;
  onDeleteItem: (collectionId: string, itemId: string) => void;
  onDeleteCollection: (c: Collection) => void;
}) {
  const [title, setTitle] = useState("");
  const [review, setReview] = useState("");
  const [rating, setRating] = useState(5);
  const [file, setFile] = useState<File | null>(null);
  const [fileKey, setFileKey] = useState(0); // changing this empties the file picker
  const [busy, setBusy] = useState(false);

  async function add() {
    if (!title.trim() || busy) return;
    setBusy(true);
    try {
      // The image is optional: with no file, the cover is drawn from the title
      const cover = file ? await uploadCover(file) : null;
      onAdd(collection.id, await addItem(collection.id, title, review, rating, cover));
      setTitle("");
      setReview("");
      setFile(null);
      setFileKey(k => k + 1);
    } catch (e) {
      alert((e as Error).message);
    }
    setBusy(false);
  }

  return (
    <section className="mb-12 border-t border-[#211C1B]/15 pt-6">
      <div className="mb-4 flex items-center justify-between gap-4">
        <h3 className="font-display text-3xl">{collection.name}</h3>
        <button className="text-sm font-semibold text-[#EF6A4C] underline underline-offset-4"
          onClick={() => onDeleteCollection(collection)}>Delete collection</button>
      </div>
      <div className="mb-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {items.map(i => (
          <article key={i.id} className="group">
            <div className="relative">
              <Cover title={i.title} rating={i.rating} image={i.cover} />
              <button aria-label={`Delete ${i.title}`} onClick={() => onDeleteItem(collection.id, i.id)}
                className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full bg-[#F1EFE8]/90 text-sm font-bold hover:bg-white">✕</button>
            </div>
            <p className="mt-3 text-sm text-[#746c67]">{i.review}</p>
          </article>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        <select className="field" value={rating} onChange={e => setRating(Number(e.target.value))}>
          {[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n} ★</option>)}
        </select>
        <input className="field" placeholder="Title" value={title} onChange={e => setTitle(e.target.value)} />
        <input className="field flex-1" placeholder="Review" value={review} onChange={e => setReview(e.target.value)} />
        <label className="field cursor-pointer">
          {file ? `🖼 ${file.name.slice(0, 18)}` : "🖼 Image (optional)"}
          <input key={fileKey} type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="hidden"
            onChange={e => setFile(e.target.files?.[0] ?? null)} />
        </label>
        {file && <button className="text-sm underline" onClick={() => { setFile(null); setFileKey(k => k + 1); }}>Remove image</button>}
        <button className="btn" onClick={add} disabled={busy}>{busy ? "Adding..." : "+ Add media"}</button>
      </div>
      <Recommendations name={collection.name} onPick={setTitle} />
    </section>
  );
}
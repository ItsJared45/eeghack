import { useEffect, useState } from "react";
import type { User, Collection } from "../types";
import { getCollections, createCollection, addItem } from "../api";

export default function Profile({ user }: { user: User }) {
  const [collections, setCollections] = useState<Collection[]>([]);
  const [name, setName] = useState("");

  useEffect(() => { getCollections().then(setCollections); }, []);

  async function create() {
    if (!name.trim()) return;
    const c = await createCollection(name);
    setCollections(prev => [...prev, c]);
    setName("");
  }

  return (
    <div>
      <h1>{user.username}</h1>
      <input placeholder="New collection name" value={name} onChange={e => setName(e.target.value)} />
      <button onClick={create}>Create</button>
      {collections.map(c => <CollectionView key={c.id} collection={c} />)}
    </div>
  );
}

function CollectionView({ collection }: { collection: Collection }) {
  const [items, setItems] = useState(collection.items);
  const [title, setTitle] = useState("");
  const [review, setReview] = useState("");

  async function add() {
    if (!title.trim()) return;
    const item = await addItem(collection.id, title, review);
    setItems([...items, item]);
    setTitle("");
    setReview("");
  }

  return (
    <section>
      <h2>{collection.name}</h2>
      {items.map(i => <p key={i.id}>{i.title}: {i.review}</p>)}
      <input placeholder="Title" value={title} onChange={e => setTitle(e.target.value)} />
      <input placeholder="Review" value={review} onChange={e => setReview(e.target.value)} />
      <button onClick={add}>Add</button>
    </section>
  );
}
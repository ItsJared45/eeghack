import { useEffect, useState } from "react";
import type { Post } from "../types";
import { getFeed, addComment } from "../api";
import Cover from "./Cover";

function PostCard({ post }: { post: Post }) {
  const [comments, setComments] = useState(post.comments);
  const [text, setText] = useState("");

  async function submit() {
    if (!text.trim()) return;
    const comment = await addComment(post.id, text);
    setComments([...comments, comment]);
    setText("");
  }

  return (
    <article className="flex flex-col gap-3">
      <Cover title={post.title} rating={post.rating} image={post.cover} />
      <p className="text-xs font-semibold uppercase tracking-wider text-[#5D3A70]">{post.collectionName}</p>
      <p className="text-sm text-[#746c67]"><b className="text-[#211C1B]">{post.username}</b> added this</p>
      <p>{post.review}</p>
      {comments.map(c => <p key={c.id} className="text-sm"><b>{c.username}:</b> {c.text}</p>)}
      <div className="flex gap-2">
        <input className="field flex-1" placeholder="Comment" value={text} onChange={e => setText(e.target.value)} />
        <button className="btn" onClick={submit}>Send</button>
      </div>
    </article>
  );
}

export default function Feed() {
  const [posts, setPosts] = useState<Post[]>([]);

  useEffect(() => { getFeed().then(setPosts).catch(console.error); }, []);

  return (
    <section className="page">
      <p className="eyebrow mb-3">From you and your friends</p>
      <h1 className="font-display mb-10 text-5xl">Your Feed</h1>
      {posts.length === 0 && <p className="font-display text-2xl">Nothing tucked away here yet.</p>}
      <div className="grid items-start gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map(post => <PostCard key={post.id} post={post} />)}
      </div>
    </section>
  );
}
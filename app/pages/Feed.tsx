import { useEffect, useState } from "react";
import type { Post } from "../types";
import { getFeed, addComment } from "../api";

// The template for ONE post. It gets reused for every post.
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
    <article>
      <h3>{post.username} added {post.title} to {post.collectionName}</h3>
      <p>{post.review}</p>
      {comments.map(c => <p key={c.id}><b>{c.username}:</b> {c.text}</p>)}
      <input placeholder="Comment" value={text} onChange={e => setText(e.target.value)} />
      <button onClick={submit}>Send</button>
    </article>
  );
}

export default function Feed() {
  const [posts, setPosts] = useState<Post[]>([]);

  // Load the posts once when the page opens
  useEffect(() => {
    getFeed().then(setPosts).catch(console.error);
  }, []);

  return (
    <div>
      <h1>Feed</h1>
      {posts.length === 0 && <p>Nothing here yet.</p>}
      {posts.map(post => <PostCard key={post.id} post={post} />)}
    </div>
  );
}
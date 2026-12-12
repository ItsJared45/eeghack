// Every database call lives here. React can't talk to the database directly,
// so each of these should fetch() a Netlify Function, and the function runs the SQL.
import type { User, Post, Collection, Comment } from "./types";

async function auth(action: string, username: string, password: string): Promise<User> {
  const res = await fetch(`/api/auth/${action}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message);
  return data;
}

export const login = (u: string, p: string) => auth("login", u, p);
export const signup = (u: string, p: string) => auth("signup", u, p);

export async function getMe(): Promise<User | null> {
  const res = await fetch("/api/auth/me");
  return res.ok ? res.json() : null;
}

export async function getFeed(): Promise<Post[]> {
  // This one is wired to netlify/functions/feed.mts as an example
  const res = await fetch("/api/feed");
  if (!res.ok) throw new Error("Could not load feed");
  return res.json();
}

export async function addComment(postId: string, text: string): Promise<Comment> {
  // TODO: POST /api/comments -> INSERT INTO comments
  return { id: crypto.randomUUID(), username: "me", text };
}

export async function getCollections(): Promise<Collection[]> {
  // TODO: GET /api/collections -> SELECT my collections and their items
  return [{ id: "1", name: "Books I've read", items: [] }];
}

export async function createCollection(name: string): Promise<Collection> {
  // TODO: POST /api/collections -> INSERT INTO collections
  return { id: crypto.randomUUID(), name, items: [] };
}

export async function addItem(collectionId: string, title: string, review: string) {
  // TODO: POST /api/items -> INSERT INTO items (this is what shows up in friends' feeds)
  return { id: crypto.randomUUID(), title, review };
}

export async function getFriends(): Promise<{ friends: User[]; requests: User[] }> {
  // TODO: GET /api/friends -> SELECT friends and pending requests
  return { friends: [], requests: [{ id: "2", username: "sam" }] };
}

export async function sendRequest(username: string) {
  // TODO: POST /api/friend-requests -> INSERT INTO friend_requests
}

export async function acceptRequest(userId: string) {
  // TODO: POST /api/friend-requests/accept -> INSERT into friendships (both directions), DELETE the request
}
export type User = { id: string; username: string };

export type Notice = { id: string; text: string; createdAt: string; read: boolean };

export type Comment = { id: string; username: string; text: string };

export type Collection = { id: string; name: string; items: Item[] };

export type Item = { id: string; title: string; review: string; type: string; rating: number | null; cover: string | null };

// One post in the feed = one item a friend added to a list
export type Post = {
  id: string;
  username: string;
  collectionName: string;
  title: string;
  type: string;
  rating: number | null;
  cover: string | null;
  review: string;
  createdAt: string;
  comments: Comment[];
};
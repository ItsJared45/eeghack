export type User = { id: string; username: string };

export type Comment = { id: string; username: string; text: string };

export type Collection = { id: string; name: string; items: { id: string; title: string; review: string }[] };

// One post in the feed = one item a friend added to a list
export type Post = {
  id: string;
  username: string;
  collectionName: string;
  title: string;
  review: string;
  createdAt: string;
  comments: Comment[];
};
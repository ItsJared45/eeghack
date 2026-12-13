import { supabase } from "./supabaseClient";
import type { User, Post, Collection, Comment, Notice } from "./types";

// Returns the data, or throws if Supabase sent back an error
function check<T>({ data, error }: { data: T; error: { message: string } | null }): T {
  if (error) throw new Error(error.message);
  return data;
}

export async function login(email: string, password: string) {
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw new Error(error.message);
}

export async function signup(email: string, password: string, username: string) {
  const data = check(await supabase.auth.signUp({ email, password, options: { data: { username } } }));
  if (!data.session) throw new Error("Check your email to confirm, then log in.");
}

export const logout = () => supabase.auth.signOut();

// Each of these calls a database function from supabase/setup.sql
async function call<T>(name: string, args?: Record<string, unknown>): Promise<T> {
  return check(await supabase.rpc(name, args)) as T;
}

export const getProfile = (_id: string) => call<User>("get_me");
export const getFeed = () => call<Post[]>("get_feed");
export const getCollections = () => call<Collection[]>("get_collections");
export const createCollection = (name: string) => call<Collection>("create_collection", { p_name: name });

export const addItem = (collectionId: string, title: string, review: string, rating: number, cover: string | null = null) =>
  call<Collection["items"][number]>("add_item", {
    p_collection: Number(collectionId), p_title: title, p_review: review, p_type: "other", p_rating: rating, p_cover: cover,
  });

// Uploads a picture and returns its public address
export async function uploadCover(file: File): Promise<string> {
  if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.type))
    throw new Error("Choose a JPG, PNG, WebP or GIF image");
  if (file.size > 5 * 1024 * 1024) throw new Error("The image must be under 5 MB");
  const { data } = await supabase.auth.getSession();
  if (!data.session) throw new Error("Not logged in");
  const ext = file.type.split("/")[1];
  const path = `${data.session.user.id}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from("covers").upload(path, file, { contentType: file.type });
  if (error) throw new Error(error.message);
  return supabase.storage.from("covers").getPublicUrl(path).data.publicUrl;
}

export function addComment(postId: string, text: string) {
  const [collection, item] = postId.split("-").map(Number);
  return call<Comment>("add_comment", { p_collection: collection, p_item: item, p_text: text });
}

export const getFriends = () => call<{ friends: User[]; requests: User[] }>("get_friends");
export const sendRequest = (username: string) => call<void>("send_request", { p_username: username });
export const acceptRequest = (userId: string) => call<void>("accept_request", { p_user: Number(userId) });

export const deleteItem = (collectionId: string, itemId: string) =>
  call<void>("delete_item", { p_collection: Number(collectionId), p_item: Number(itemId) });
export const deleteCollection = (collectionId: string) =>
  call<void>("delete_collection", { p_collection: Number(collectionId) });

export const getNotifications = () => call<Notice[]>("get_notifications");
export const markNotificationsRead = () => call<void>("mark_notifications_read");
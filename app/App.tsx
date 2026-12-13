"use client";
import { useEffect, useState } from "react";
import type { User } from "./types";
import { getProfile, logout } from "./api";
import { supabase } from "./supabaseClient";
import Login from "./components/Login";
import Feed from "./components/Feed";
import Profile from "./components/Profile";
import Friends from "./components/Friends";
import Notifications from "./components/Notifications";

const tabs = [
  { id: "feed", label: "Discover" },
  { id: "profile", label: "Collections" },
  { id: "friends", label: "People" },
] as const;

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [page, setPage] = useState<"feed" | "profile" | "friends">("feed");
  const [userId, setUserId] = useState<string | null | undefined>(undefined);

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserId(session?.user.id ?? null);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (userId) getProfile(userId).then(setUser).catch(console.error);
    else setUser(null);
  }, [userId]);

  if (userId === undefined || (userId && !user)) return <p className="page">Loading...</p>;
  if (!user) return <Login />;

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-50 border-b border-[#211C1B]/15 bg-[#F1EFE8]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-8 lg:px-12">
          <span className="text-lg font-semibold">Collections.</span>
          <nav className="flex gap-6 text-sm">
            {tabs.map(t => (
              <button key={t.id} onClick={() => setPage(t.id)} className={page === t.id ? "font-semibold" : "text-[#6B6460]"}>
                {t.label}
              </button>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <Notifications />
            <button className="btn" onClick={() => logout()}>Log out</button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {page === "feed" && <Feed />}
        {page === "profile" && <Profile user={user} />}
        {page === "friends" && <Friends />}
      </main>

      <footer className="flex flex-wrap justify-between gap-3 bg-[#211C1B] px-5 py-8 text-sm text-white/55 sm:px-8 lg:px-12">
        <span className="font-semibold text-white">Collections.</span>
        <span>A home for the things that shape you.</span>
      </footer>
    </div>
  );
}
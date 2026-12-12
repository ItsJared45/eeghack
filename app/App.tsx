import { useEffect, useState } from "react";
import type { User } from "./types";
import { getMe } from "./api";
import Login from "./pages/Login";
import Feed from "./pages/Feed";
import Profile from "./pages/Profile";
import Friends from "./pages/Friends";

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [page, setPage] = useState<"feed" | "profile" | "friends">("feed");

  const [loading, setLoading] = useState(true);

  // On first open, check whether they're already logged in
  useEffect(() => {
    getMe().then(setUser).finally(() => setLoading(false));
  }, []);

  if (loading) return <p>Loading...</p>;
  if (!user) return <Login onLogin={setUser} />;

  return (
    <div>
      <nav>
        <button onClick={() => setPage("feed")}>Feed</button>
        <button onClick={() => setPage("profile")}>Profile</button>
        <button onClick={() => setPage("friends")}>Friends</button>
      </nav>
      {page === "feed" && <Feed />}
      {page === "profile" && <Profile user={user} />}
      {page === "friends" && <Friends />}
    </div>
  );
}
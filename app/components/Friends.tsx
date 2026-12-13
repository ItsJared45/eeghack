import { useEffect, useState } from "react";
import type { User } from "../types";
import { getFriends, sendRequest, acceptRequest } from "../api";

export default function Friends() {
  const [friends, setFriends] = useState<User[]>([]);
  const [requests, setRequests] = useState<User[]>([]);
  const [username, setUsername] = useState("");

  useEffect(() => {
    getFriends().then(data => {
      setFriends(data.friends);
      setRequests(data.requests);
    }).catch(console.error);
  }, []);

  async function send() {
    try {
      await sendRequest(username);
      setUsername("");
      alert("Request sent");
    } catch (e) {
      alert((e as Error).message);
    }
  }

  async function accept(u: User) {
    await acceptRequest(u.id);
    setFriends([...friends, u]);
    setRequests(requests.filter(r => r.id !== u.id));
  }

  const row = "flex items-center justify-between border-b border-[#211C1B]/15 py-4 font-semibold";

  return (
    <section className="page max-w-2xl">
      <p className="eyebrow mb-3">People</p>
      <h1 className="font-display mb-6 text-5xl">Your circle</h1>
      <div className="mb-10 flex gap-2">
        <input className="field flex-1" placeholder="Username" value={username} onChange={e => setUsername(e.target.value)} />
        <button className="btn" onClick={send}>Send request</button>
      </div>

      <h2 className="font-display text-3xl">Requests</h2>
      {requests.map(r => (
        <div key={r.id} className={row}>{r.username}<button className="btn" onClick={() => accept(r)}>Accept</button></div>
      ))}

      <h2 className="font-display mt-10 text-3xl">My friends</h2>
      {friends.map(f => <div key={f.id} className={row}>{f.username}</div>)}
    </section>
  );
}
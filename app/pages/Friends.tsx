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
    });
  }, []);

  async function send() {
    await sendRequest(username);
    setUsername("");
  }

  async function accept(u: User) {
    await acceptRequest(u.id);
    setFriends([...friends, u]);
    setRequests(requests.filter(r => r.id !== u.id));
  }

  return (
    <div>
      <h1>Friends</h1>
      <input placeholder="Username" value={username} onChange={e => setUsername(e.target.value)} />
      <button onClick={send}>Send request</button>

      <h2>Requests</h2>
      {requests.map(r => (
        <p key={r.id}>{r.username} <button onClick={() => accept(r)}>Accept</button></p>
      ))}

      <h2>My friends</h2>
      {friends.map(f => <p key={f.id}>{f.username}</p>)}
    </div>
  );
}
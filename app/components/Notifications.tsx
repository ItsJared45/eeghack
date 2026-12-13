import { useEffect, useState } from "react";
import type { Notice } from "../types";
import { getNotifications, markNotificationsRead } from "../api";

export default function Notifications() {
  const [items, setItems] = useState<Notice[]>([]);
  const [open, setOpen] = useState(false);
  const [fresh, setFresh] = useState<Set<string>>(new Set()); // the ones that were new when you opened

  async function load() {
    try {
      setItems(await getNotifications());
    } catch (e) {
      console.error(e);
    }
  }

  // Check when the page opens, then every 30 seconds
  useEffect(() => {
    load();
    const timer = setInterval(load, 30000);
    return () => clearInterval(timer);
  }, []);

  const unread = items.filter(i => !i.read).length;

  async function toggle() {
    if (open) return setOpen(false);
    await load();
    setOpen(true);
    setFresh(new Set(items.filter(i => !i.read).map(i => i.id)));
    if (unread > 0) {
      try {
        await markNotificationsRead();
        setItems(prev => prev.map(i => ({ ...i, read: true })));
      } catch (e) {
        console.error(e);
      }
    }
  }

  return (
    <div className="relative">
      <button onClick={toggle} aria-label={`Notifications${unread ? `, ${unread} new` : ""}`}
        className="relative grid h-10 w-10 place-items-center rounded-full border border-[#211C1B]/20 hover:bg-[#211C1B]/5">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"
          strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
          <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
        </svg>
        {unread > 0 && (
          <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-[#EF6A4C] px-1 text-[11px] font-bold text-white">
            {unread}
          </span>
        )}
      </button>

      {open && (
        <>
          <button aria-label="Close notifications" className="fixed inset-0 z-40 cursor-default" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-12 z-50 max-h-96 w-80 overflow-auto rounded-2xl border border-[#211C1B]/15 bg-[#F1EFE8] p-2 shadow-xl">
            {items.length === 0 && <p className="p-4 text-sm text-[#746c67]">No notifications yet. You'll see it here when someone comments on your post.</p>}
            {items.map(n => (
              <div key={n.id} className={`rounded-xl p-3 text-sm ${fresh.has(n.id) || !n.read ? "bg-[#D9FF73]/50" : ""}`}>
                <p>{n.text}</p>
                <p className="mt-1 text-xs text-[#746c67]">{new Date(n.createdAt).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}</p>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
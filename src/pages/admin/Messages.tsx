import { useEffect, useMemo, useState } from "react";
import { Mail } from "lucide-react";
import { supabase } from "../../lib/supabaseClient";

type Status = "new" | "replied" | "closed";

interface ContactMessage {
  id: string;
  name: string;
  email: string;
  topic: string | null;
  message: string;
  status: Status;
  created_at: string;
}

const STATUS_LABEL: Record<Status, string> = { new: "New", replied: "Replied", closed: "Closed" };
const STATUS_CHIP: Record<Status, string> = {
  new: "adm-chip adm-chip-amber",
  replied: "adm-chip adm-chip-sage",
  closed: "adm-chip adm-chip-plain",
};

const when = (iso: string) =>
  new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });

/** Tells AdminLayout to refresh the unread badge after a status change. */
export const MESSAGES_CHANGED = "admin:messages-changed";

const Messages = () => {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | Status>("new");
  const [openId, setOpenId] = useState<string | null>(null);
  const [saving, setSaving] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    const { data, error } = await supabase
      .from("contact_messages")
      .select("id, name, email, topic, message, status, created_at")
      .order("created_at", { ascending: false });
    if (error) setError("Could not load messages. Please refresh the page.");
    else setMessages((data as ContactMessage[]) || []);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const counts = useMemo(
    () => ({
      all: messages.length,
      new: messages.filter((m) => m.status === "new").length,
      replied: messages.filter((m) => m.status === "replied").length,
      closed: messages.filter((m) => m.status === "closed").length,
    }),
    [messages]
  );
  const shown = filter === "all" ? messages : messages.filter((m) => m.status === filter);

  const setStatus = async (id: string, status: Status) => {
    setSaving(id);
    const { error } = await supabase.from("contact_messages").update({ status }).eq("id", id);
    setSaving(null);
    if (error) {
      setError("Could not update the message. Please try again.");
      return;
    }
    setMessages((list) => list.map((m) => (m.id === id ? { ...m, status } : m)));
    window.dispatchEvent(new Event(MESSAGES_CHANGED));
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-8 lg:py-10">
      <h1 className="adm-title">
        <em>Messages</em>
      </h1>
      <p className="adm-lede">What customers send from the Contact page. Reply by email or phone, then mark it replied.</p>

      <div role="tablist" aria-label="Filter messages" className="mt-6 flex flex-wrap gap-2">
        {(["new", "replied", "closed", "all"] as const).map((f) => (
          <button
            key={f}
            role="tab"
            aria-selected={filter === f}
            onClick={() => setFilter(f)}
            className={`rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors ${
              filter === f ? "bg-adm-forest text-adm-paper" : "bg-adm-sunk text-adm-ink-2 hover:bg-adm-rule-soft"
            }`}
          >
            {f === "all" ? "All" : STATUS_LABEL[f]} <span className="adm-num opacity-80">{counts[f]}</span>
          </button>
        ))}
      </div>

      {error && (
        <p role="alert" className="mt-5 rounded-lg bg-adm-brick-wash px-4 py-3 text-sm font-semibold text-adm-brick-ink">
          {error}
        </p>
      )}

      <div className="adm-panel mt-5 divide-y divide-adm-rule-soft">
        {loading ? (
          <p className="px-5 py-10 text-center text-sm text-adm-ink-3">Loading messages…</p>
        ) : shown.length === 0 ? (
          <p className="px-5 py-10 text-center text-sm text-adm-ink-3">
            {filter === "new" ? "No new messages. You're all caught up." : "No messages here."}
          </p>
        ) : (
          shown.map((m) => {
            const open = openId === m.id;
            return (
              <article key={m.id} className={m.status === "new" ? "bg-adm-raised" : ""}>
                <button
                  type="button"
                  onClick={() => setOpenId(open ? null : m.id)}
                  aria-expanded={open}
                  className="flex w-full items-start gap-4 px-5 py-4 text-left hover:bg-adm-sunk/60"
                >
                  <span
                    aria-hidden="true"
                    className={`mt-2 h-2 w-2 shrink-0 rounded-full ${m.status === "new" ? "bg-adm-gold" : "bg-transparent"}`}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className={`text-[15px] ${m.status === "new" ? "font-bold" : "font-semibold"} text-adm-ink`}>{m.name}</span>
                      {m.topic && <span className="adm-chip adm-chip-plain">{m.topic}</span>}
                      <span className={STATUS_CHIP[m.status]}>{STATUS_LABEL[m.status]}</span>
                    </span>
                    <span className={`mt-1 block text-sm text-adm-ink-2 ${open ? "" : "truncate"}`}>{m.message}</span>
                  </span>
                  <span className="shrink-0 pt-0.5 text-[13px] text-adm-ink-3">{when(m.created_at)}</span>
                </button>

                {open && (
                  <div className="flex flex-wrap items-center gap-3 px-5 pb-5 pl-11">
                    <a
                      href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: your message to Sree Shivani Foods${m.topic ? ` (${m.topic})` : ""}`)}`}
                      className="adm-btn"
                    >
                      <Mail size={16} /> Reply to {m.email}
                    </a>
                    {m.status !== "replied" && (
                      <button className="adm-btn-ghost" disabled={saving === m.id} onClick={() => setStatus(m.id, "replied")}>
                        Mark replied
                      </button>
                    )}
                    {m.status !== "closed" && (
                      <button className="adm-btn-ghost" disabled={saving === m.id} onClick={() => setStatus(m.id, "closed")}>
                        Close
                      </button>
                    )}
                    {m.status !== "new" && (
                      <button className="adm-link text-sm" disabled={saving === m.id} onClick={() => setStatus(m.id, "new")}>
                        Mark as new
                      </button>
                    )}
                  </div>
                )}
              </article>
            );
          })
        )}
      </div>

    </div>
  );
};

export default Messages;

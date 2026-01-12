import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

interface User {
  id: string;
  username: string;
  headline?: string;
}

interface Message {
  id: string;
  content: string;
  timestamp: string;
  is_Me: boolean;
}

interface Thread {
  id: string;
  other: User;
  lastMessage?: Message;
}

export default function MessageBox() {
  const [threads, setThreads] = useState<Thread[]>([]);
  const [activeThread, setActiveThread] = useState<Thread | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [messageInput, setMessageInput] = useState("");
  const chatBodyRef = useRef<HTMLDivElement>(null);

  const [searchParams] = useSearchParams();
  const activeThreadId = searchParams.get("thread");

  // Fetch threads
  // Fetch threads once on mount
  // Fetch threads once on mount
  useEffect(() => {
    const fetchThreads = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) return;

        const res = await fetch("http://localhost:8000/messages/threads", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error("Failed to fetch threads");

        const data: Thread[] = await res.json();
        setThreads(data);
        // const data1 : Message[] = await res.json();
        // setMessages(data1)

        // Set active thread from URL query param
        const threadParam = searchParams.get("thread");
        if (threadParam) {
          const thread = data.find((t) => t.id === threadParam);
          if (thread) setActiveThread(thread);
        } else if (data.length > 0) {
          // Optional: set first thread as default active
          setActiveThread(data[0]);
        }
      } catch (err) {
        console.error("Error fetching threads:", err);
      }
    };

    fetchThreads();
  }, [searchParams]); // <-- listen to searchParams

  useEffect(() => {
    const fetchMessages = async () => {
      if (!activeThread) return;
      const token = localStorage.getItem("token");
      if (!token) return;
      console.log("dfdfdf")
      try {
        const res = await fetch(`http://localhost:8000/messages/${activeThread.id}`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
            "Content-Type": "application/json",
          },
        });

        const json = await res.json();
        const data: Message[] = json.messages; // <- adjust if your backend returns { messages: [...] }
        setMessages(data);
      } catch (err) {
        console.error("Failed to fetch messages:", err);
      }
    };

    fetchMessages();
  }, [activeThread]);



  // Scroll to bottom whenever messages change
  useEffect(() => {
    if (chatBodyRef.current) {
      setTimeout(() => {
        chatBodyRef.current!.scrollTop = chatBodyRef.current!.scrollHeight;
      }, 0);
    }
  }, [messages]);


  // Send message
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem("token");
    if (!token) return;
    if (!messageInput.trim() || !activeThread) return;

    const newMsg: Message = {
      id: Date.now().toString(),
      content: messageInput,
      timestamp: new Date().toISOString(),
      is_Me: true,
    };
    setMessages((prev) => [...prev, newMsg]);
    setMessageInput("");
    // Send to backend
    await fetch(`http://localhost:8000/messages/${activeThread.id}/send`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ content: newMsg.content }),
    });
  };

  return (
    <main className="h-[calc(100vh-90px)] px-4 py-6 overflow-hidden">
      <div className="grid h-full min-h-0 gap-4 rounded-3xl border border-slate-200 bg-white/80 backdrop-blur lg:grid-cols-[320px_1fr]">

        {/* Sidebar */}
        <aside className="flex min-h-0 flex-col gap-4 border-b border-slate-200 p-4 lg:border-b-0 lg:border-r">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold">Messages</h2>
            <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
              {threads.length} active
            </span>
          </div>
          <input
            type="text"
            placeholder="Search conversations..."
            className="w-full border border-slate-200 bg-white px-4 py-2.5 text-sm shadow-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 focus:outline-none"
          />
          <div className="flex-1 space-y-2 overflow-auto pr-1 soft-scrollbar">
            {threads.length ? (
              threads.map((thread) => {
                const other = thread.other;
                const last = thread.lastMessage;
                const isActive = activeThread?.id === thread.id;
                console.log(other);
                if (!other) return null;
                return (
                  <div
                    key={thread.id}
                    className={`flex gap-3 px-3 py-3 transition hover:bg-emerald-50 ${isActive ? "bg-emerald-50 border border-emerald-200" : ""
                      }`}
                    onClick={() => setActiveThread(thread)}
                  >
                    {other ? (
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-400 text-white font-semibold">
                        {other.username?.[0]?.toUpperCase() || "?"}
                      </div>
                    ) : (
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-300 text-white font-semibold">
                        ?
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="truncate font-semibold text-sm">{other.username}</span>
                        {last && (
                          <span className="text-xs text-slate-400">
                            {new Date(last.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                          </span>
                        )}
                      </div>
                      <div className="truncate text-xs text-slate-500">
                        {last?.content || "Start the conversation"}
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="text-sm text-slate-500">No conversations yet.</p>
            )}
          </div>
        </aside>

        {/* Chat Area */}
        <section className="grid h-full min-h-0 grid-rows-[auto_1fr_auto]">
          {/* Header */}
          <div className="flex items-center gap-3 border-b border-slate-200 bg-white px-6 py-4">
            {activeThread?.other ? (
              <>
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-400 text-white font-semibold">
                  {activeThread.other.username[0].toUpperCase()}
                </div>
                <div>
                  <div className="font-semibold text-sm">{activeThread.other.username}</div>
                  <div className="text-xs text-slate-500">
                    {activeThread.other.headline || "Online"}
                  </div>
                </div>
              </>
            ) : (
              <div className="text-sm text-slate-500">No active thread</div>
            )}
          </div>

          {/* Messages */}
          <div className="relative min-h-0">
            <div
              ref={chatBodyRef}
              className="h-full overflow-y-auto px-6 py-6 pb-24 space-y-3 soft-scrollbar"
            >
              {messages.map((msg) => (
                <div key={msg.id} className={`flex ${msg.is_Me ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[70%] rounded-2xl px-4 py-2 text-sm ${msg.is_Me ? "bg-emerald-500 text-white rounded-br-sm" : "bg-slate-100 text-slate-800 rounded-bl-sm"
                      }`}
                  >
                    <div>{msg.content}</div>
                    <div className="mt-1 text-[10px] opacity-70 text-right">
                      {new Date(msg.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Input */}
          <form onSubmit={handleSendMessage} className="flex gap-3 border-t border-slate-200 bg-white px-6 py-4">
            <input
              type="text"
              value={messageInput}
              onChange={(e) => setMessageInput(e.target.value)}
              placeholder="Type a message..."
              className="flex-1 rounded-full border px-4 py-3 text-sm focus:ring-emerald-200"
              disabled={!activeThread}
            />
            <button type="submit" className="rounded-full bg-emerald-500 px-4 py-3 text-white" disabled={!activeThread}>
              ➤
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}

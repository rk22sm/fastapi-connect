import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
// Types
interface UserProfile {
  profile_picture?: string;
  headline?: string;
  location?: string;
  skills?: string;
  bio?: string;
  experience?: any;
  goals?: string;
}
const PLANS = ["free", "plus", "pro"];
interface DiscoverItem {
  id: string;
  username: string;
  role: string;
  profile: UserProfile;
  existing_connection?: {
    id?: string;
    status: "none" | "pending" | "accepted";
    direction?: "sent" | "received";
  };
}

// Backend response type
interface DiscoverResponse {
  users: DiscoverItem[];
  remaining: number;
  limit: number;
  membershipPlan: string;
  activeConnections: DiscoverItem[];
}

export default function DiscoverPage() {
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState("");
  const [users, setUsers] = useState<DiscoverItem[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<DiscoverItem[]>([]);
  const [remaining, setRemaining] = useState<number>(0);
  const [limit, setLimit] = useState<number>(0);
  const [membershipPlan, setMembershipPlan] = useState<string>("");
  const [activeConnections, setActiveConnections] = useState<DiscoverItem[]>([]);

  // Fetch discover data
  useEffect(() => {
    const fetchDiscoverData = async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        navigate("/login");
        return;
      }

      try {
        const res = await fetch("http://localhost:8000/users/discover", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error("Failed to fetch discover data");
        const data: DiscoverResponse = await res.json();

        setUsers(data.users);
        setFilteredUsers(data.users);
        setRemaining(data.remaining);
        setLimit(data.limit);
        setMembershipPlan(data.membershipPlan);
        setActiveConnections(data.activeConnections || []);
      } catch (err: any) {
        console.error(err);
        alert(err.message || "Failed to load discover data");
      }
    };

    fetchDiscoverData();
  }, [navigate]);

  // Filter users by search
  useEffect(() => {
    if (!searchQuery) {
      setFilteredUsers(users);
      return;
    }
    const q = searchQuery.toLowerCase();
    setFilteredUsers(
      users.filter(
        (u) =>
          u.username.toLowerCase().includes(q) ||
          u.profile.headline?.toLowerCase().includes(q) ||
          u.profile.location?.toLowerCase().includes(q) ||
          (u.profile.skills || "").toLowerCase().includes(q)
      )
    );
  }, [searchQuery, users]);

  // Send connection request
  const handleConnect = async (userId: string) => {
    const token = localStorage.getItem("token");
    if (!token) return;

    try {
      const res = await fetch(`http://localhost:8000/connections/send/${userId}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => null);
        throw new Error(errData?.detail || "Failed to send connection request");
      }

      alert("Connection request sent!");
      setUsers((prev) =>
        prev.map((u) =>
          u.id === userId ? { ...u, existing_connection: { status: "pending", direction: "sent" } } : u
        )
      );
      setRemaining((prev) => prev - 1);
    } catch (err) {
      console.error(err);
      alert("Failed to connect");
    }
  };

  // Accept or decline incoming connection
  const handleConnectionResponse = async (connectionId: string, action: "accept" | "decline") => {
    const token = localStorage.getItem("token");
    if (!token) return;

    try {
      const url =
        action === "accept"
          ? `http://localhost:8000/connections/accept/${connectionId}`
          : `http://localhost:8000/connections/decline/${connectionId}`;

      const res = await fetch(url, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error(`Failed to ${action} connection`);

      setUsers((prev) =>
        prev.map((u) =>
          u.existing_connection?.id === connectionId
            ? { ...u, existing_connection: { ...u.existing_connection, status: action === "accept" ? "accepted" : "none" } }
            : u
        )
      );

      if (action === "accept") {
        const acceptedUser = users.find((u) => u.existing_connection?.id === connectionId);
        if (acceptedUser) setActiveConnections((prev) => [...prev, acceptedUser]);
      }
    } catch (err) {
      console.error(err);
      alert(`Failed to ${action} connection`);
    }
  };
  // Upgrade plan via PayPal
  const handleUpgradePlan = async (plan: string) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        alert("Please login first");
        return;
      }

      const res = await fetch(`http://localhost:8000/membership/subscribe/${plan}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();

      if (plan === "free") {
        alert(data.message);
        setMembershipPlan("free");
        return;
      }

      // Paid plan: redirect to PayPal approval
      if (data.approval_url) {
        window.location.href = data.approval_url;
      } else {
        throw new Error("Failed to get PayPal approval URL");
      }
    } catch (err: any) {
      console.error(err);
      alert(err.message || "Failed to upgrade plan");
    }
  };

  return (
    <main className="ml-3 py-6 overflow-hidden">
      {/* Daily Connection Limit */}
      <div className="flex items-center justify-between rounded-2xl border border-emerald-100 bg-green-500/10 px-6 py-4 shadow-sm shadow-emerald-50">
        <div>
          <p className="text-sm font-semibold text-slate-900">Daily Connection Limit</p>
          <p className="text-sm text-slate-600">
            {remaining === null || limit === null
              ? "Unlimited connections"
              : `You have ${remaining} of ${limit} connections remaining today`}
          </p>
        </div>
        <div className="flex gap-2">
          {PLANS.map((plan) => (
            <button
              key={plan}
              className={`px-4 py-2 rounded-full text-sm font-semibold ${membershipPlan === plan
                  ? "bg-emerald-500 text-white"
                  : "bg-white border border-emerald-500 text-emerald-500"
                }`}
              onClick={() => handleUpgradePlan(plan)}
            >
              {plan.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      <div className="grid h-full gap-6 mt-6 lg:grid-cols-[1.1fr_0.65fr]">
        {/* Users list */}
        <div className="flex h-full min-h-0 flex-col space-y-5">
          <form className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
            <span className="text-lg text-slate-400">🔍</span>
            <input
              className="w-full border-0 bg-transparent text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
              type="text"
              placeholder="Search by name, skills, or location..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </form>

          <div className="discover-scroll soft-scrollbar space-y-4 overflow-y-auto flex-1 min-h-0">
            {filteredUsers.length ? (
              filteredUsers.map((person) => (
                <article key={person.id} className="rounded-2xl border border-slate-200 bg-white/90 p-5 shadow-sm transition">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <div className="h-14 w-14 overflow-hidden rounded-2xl bg-slate-100">
                        {person.profile.profile_picture ? (
                          <img src={person.profile.profile_picture} alt={person.username} className="h-full w-full object-cover" />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-lg font-semibold text-slate-500">
                            {person.username ? person.username[0].toUpperCase() : "?"}
                          </div>
                        )}
                      </div>
                      <div>
                        <div className="text-base font-semibold text-slate-900">{person.users.username}</div>
                        <div className="text-sm text-slate-600">{person.profile.headline || "No headline yet"}</div>
                        {person.profile.location && <div className="text-sm text-slate-500">📍 {person.profile.location}</div>}
                      </div>
                    </div>
                    <span className="rounded-full border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-700">{person.users.role}</span>
                  </div>

                  {person.profile.skills && (
                    <div className="mt-3 flex gap-1">
                      {person.profile.skills.split(",").map((skill, idx) => (
                        <span key={idx} className="text-xs font-semibold text-gray-500">{skill.trim()}</span>
                      ))}
                    </div>
                  )}

                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    {/* Connection buttons */}
                    {person.existing_connection?.status === "accepted" ? (
                      <>
                        <span className="px-4 py-2 rounded-full text-sm font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">Connected</span>
                        <button
                          onClick={() => navigate(`/messages/${person.users.id}`)}
                          className="px-4 py-2 rounded-full border text-emerald-700 border-emerald-200 text-sm font-semibold"
                        >
                          Message
                        </button>
                      </>
                    ) : person.existing_connection?.status === "pending" && person.existing_connection.direction === "received" ? (
                      <>
                        <button onClick={() => handleConnectionResponse(person.existing_connection!.id!, "accept")} className="px-4 py-2 bg-emerald-500 text-white rounded-full text-sm font-semibold">Accept</button>
                        <button onClick={() => handleConnectionResponse(person.existing_connection!.id!, "decline")} className="px-4 py-2 rounded-full border text-gray-700 text-sm font-semibold">Decline</button>
                      </>
                    ) : (
                      <button
                        className="px-4 py-2 bg-emerald-500 text-white rounded-full text-sm font-semibold disabled:bg-gray-300 disabled:text-gray-500"
                        disabled={person.existing_connection?.status === "pending" || remaining <= 0}
                        onClick={() => handleConnect(person.users.id)}
                      >
                        {person.existing_connection?.status === "none" ? "Connect" : person.existing_connection?.status}
                      </button>
                    )}

                    <Link to={`/users/${person.users.id}`} className="px-4 py-2 rounded-full border text-slate-700 text-sm font-semibold">View Profile</Link>
                  </div>
                </article>
              ))
            ) : (
              <article className="rounded-2xl border border-slate-200 bg-white/80 p-5 text-slate-500">No people found for this search.</article>
            )}
          </div>
        </div>

        {/* Right sidebar */}
        <aside className="h-full space-y-4 overflow-y-auto pr-2 soft-scrollbar">
          <div className="rounded-2xl border border-slate-200 bg-white/80 p-5 shadow-sm">
            <div className="text-sm font-semibold text-slate-900">My Connections ({activeConnections.length})</div>
            <div className="mt-4 space-y-3">
              {activeConnections.length ? (
                activeConnections.map((conn) => (
                  <div key={conn.id} className="flex items-center justify-between rounded-xl border border-slate-100 px-3 py-2">
                    <div>
                      <div className="text-sm font-semibold text-slate-800">{conn.username}</div>
                      <div className="text-xs text-slate-500">{conn.profile.headline || conn.role}</div>
                    </div>
                    <Link to={`/messages/${conn.id}`} className="text-lg">💬</Link>
                  </div>
                ))
              ) : (
                <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-500">No connections yet.</div>
              )}
            </div>
          </div>
        </aside>
      </div>
    </main >
  );
}


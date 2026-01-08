import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

type User = {
  id: string;
  fullName: string;
  avatar?: string;
};

type Notification = {
  id: string;
  message: string;
  created_at: string;
};

export default function Header() {
  const [user, setUser] = useState<User | null>(null);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [open, setOpen] = useState(false); // dropdown toggle
  const [loading, setLoading] = useState(true);

  // Load user + notifications on page load
  useEffect(() => {
    async function loadData() {
      try {
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
          setUser(JSON.parse(storedUser));
        }

        // Load notifications from your FastAPI/Django API
        const res = await fetch("/api/notifications", {
          credentials: "include",
        });
        const data = await res.json();
        setNotifications(data);
      } catch (err) {
        console.error("Error loading header data:", err);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  if (loading) return <div className="p-4">Loading...</div>;

  return (
    <header className="w-full bg-white shadow-md p-4 flex justify-between items-center">
      <Link to="/" className="text-2xl font-bold">
        FastAPI Connect
      </Link>

      <div className="flex items-center gap-6">
        {/* Notification Bell */}
        <div className="relative">
          <button
            className="relative"
            onClick={() => setOpen((prev) => !prev)}
          >
            🔔
            {notifications.length > 0 && (
              <span className="absolute -top-2 -right-2 bg-red-600 text-white text-xs px-2 rounded-full">
                {notifications.length}
              </span>
            )}
          </button>

          {/* Notification Dropdown */}
          {open && (
            <div className="absolute right-0 mt-2 w-72 bg-white border rounded shadow-lg p-2 z-50">
              {notifications.length === 0 ? (
                <div className="p-2 text-gray-500">No notifications</div>
              ) : (
                notifications.map((n, i) => (
                  <div
                    key={n.id || i}
                    className="p-2 border-b last:border-none hover:bg-gray-100"
                  >
                    <div className="font-medium">{n.message}</div>
                    <div className="text-xs text-gray-500">
                      {new Date(n.created_at).toLocaleString()}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* User Menu */}
        {!user ? (
          <Link to="/login" className="text-blue-600 font-semibold">
            Login
          </Link>
        ) : (
          <div className="flex items-center gap-3">
            <img
              src={user.avatar || "/default-avatar.png"}
              alt="avatar"
              className="w-10 h-10 rounded-full border"
            />
            <span className="font-semibold">{user.fullName}</span>
          </div>
        )}
      </div>
    </header>
  );
}

import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

interface User { username: string; role: string; }
interface Notification { id: number; actor: string; verb: string; target?: string; }
interface Profile {
  username?:string;
}
export default function Header() {
    const navigate = useNavigate();
    const [user, setUSer] = useState<User>({ username: "JohnDoe", role: "Member" });
    const [profile, setProfile] = useState<Profile>({});
    const [notifList, setNotifList] = useState<Notification[]>([]);
    const [notifCount, setNotifCount] = useState(0);
    const [openNotif, setOpenNotif] = useState(false);

    const handleLogout = () => {
        localStorage.removeItem("token"); // clear token
        navigate("/login");                // go to login page
    };
    useEffect(() => {
        //user-info
        const fetchProfile = async () => {
            const token = localStorage.getItem("token");
            if (!token) {
                console.log("No token, redirecting to login");
                // optionally redirect to login page
                return;
            }

            try {
                const res = await fetch("http://localhost:8000/users/me", {
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`, // <-- this is essential
                    },
                });

                if (!res.ok) {
                    if (res.status === 401) {
                        console.log("Unauthorized, token might be invalid");
                    }
                    throw new Error("Failed to fetch profile");
                }
                const data = await res.json();
                setUSer(data.user || {})
                setProfile(data.profile || {});
            } catch (err) {
                console.error(err);
            }
        };
        fetchProfile();

        //websocket
        const wsScheme = window.location.protocol === "https:" ? "wss" : "ws";
        const socket = new WebSocket(`${wsScheme}://${window.location.host}/ws/notifications/`);

        socket.onmessage = (e) => {
            const data = JSON.parse(e.data) as Notification;
            setNotifList((prev) => [data, ...prev]);
            setNotifCount((prev) => prev + 1);
        };
        return () => socket.close();
    }, []);

    return (
        <header className="border border-green-500/30 sticky top-0 bg-background/95 backdrop-blur z-50">
            <div className="container mx-auto h-16 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-[#1dc9c9] flex items-center justify-center">
                        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                            <circle cx="9" cy="7" r="4" />
                            <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                            <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                        </svg>
                    </div>
                    <span className="text-xl font-bold text-left">ConnectPro</span>
                </div>

                <div className="hidden md:flex items-center gap-6">
                    <Link to="/discover" className="inline-flex items-center gap-1 hover:text-primary">Discover</Link>
                    <Link to="/message" className="inline-flex items-center gap-1 hover:text-primary">Messages</Link>
                    <Link to="/users" className="inline-flex items-center gap-1 hover:text-primary">Profile</Link>
                </div>

                <div className="flex items-center gap-3">
                    <div className="flex flex-col">
                        <p className="font-semibold">{profile.username}</p>
                        <p className="text-xs text-gray-500">{user.role}</p>
                    </div>

                    {/* Notifications */}
                    <div className="relative">
                        <button className="relative px-3 py-2 rounded bg-gray-200 hover:bg-gray-300" onClick={() => setOpenNotif(!openNotif)}>
                            🔔
                            {notifCount > 0 && (
                                <span className="absolute -top-1 -right-1 bg-red-600 text-white rounded-full text-xs px-1">
                                    {notifCount}
                                </span>
                            )}
                        </button>

                        {openNotif && (
                            <div className="absolute right-0 mt-2 w-80 bg-white border border-gray-200 shadow-lg rounded-lg max-h-96 overflow-y-auto z-50">
                                <ul className="divide-y divide-gray-200 p-2">
                                    {notifList.length ? notifList.map((n) => (
                                        <li key={n.id} className="px-4 py-2 hover:bg-gray-100">
                                            <strong>{n.actor}</strong> {n.verb}
                                            <br />
                                            <small>{n.target}</small>
                                        </li>
                                    )) : (
                                        <li className="px-4 py-2 text-gray-400">No unread notifications</li>
                                    )}
                                </ul>
                            </div>
                        )}
                    </div>

                    <button onClick={handleLogout}>
                        Logout
                    </button>
                </div>
            </div>
        </header>
    );
}

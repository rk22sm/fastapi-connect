import { useEffect, useState } from "react";
import api from "../api/api";
import { supabase } from "../api/supabase";
/* -------------------- Types -------------------- */
interface Profile {
  id?: string;
  profile_picture?: string;
  location?: string;
  created_at?: string;
  bio?: string;
  experience?: string;
  skills?: string;
  profile_views?: number;
  headline?: string;
  goals?: string[];
  username?: string;
}

interface User {
  role?: string;
  email?: string;
}

/* -------------------- Main Component -------------------- */
export default function ProfilePage() {
  const [profile, setProfile] = useState<Profile>({});
  const [profileUser, setProfileUser] = useState<User>({});
  const [activeConnections, setActiveConnections] = useState<number>(0);
  const [remaining, setRemaining] = useState<number>(0);
  const [limit, setLimit] = useState<number>(0);
  const [tab, setTab] = useState<"about" | "experience" | "skills">("about");
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  /* -------------------- Fetch Profile -------------------- */
  useEffect(() => {
    const fetchProfile = async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        setError("No token found, please login.");
        setLoading(false);
        return;
      }

      try {
        api.defaults.headers.common["Authorization"] = `Bearer ${token}`;

        const res = await api.get("/users/me"); // GET /users/me
        const data = res.data;

        setProfile(data.profile || {});
        setProfileUser(data.user || {});
        setActiveConnections(data.active_connections || 0);
        setRemaining(data.remaining || 0);
        setLimit(data.limit || 0);
      } catch (err: any) {
        console.error(err);
        setError(err?.response?.data?.detail || "Failed to fetch profile.");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  if (loading) return <div className="text-center py-10">Loading...</div>;
  if (error) return <div className="text-center py-10 text-red-500">{error}</div>;

  return (
    <div className="container mx-auto py-6">
      {/* Profile Card */}
      <div className="bg-white shadow-lg rounded-lg p-6 mb-6 flex flex-col md:flex-row gap-6">
        {/* Profile Picture */}
        <div className="w-32 h-32 rounded-full overflow-hidden bg-gray-200 flex items-center justify-center">
          {profile.profile_picture ? (
            <img
              src={profile.profile_picture}
              alt="Profile"
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="text-3xl font-bold text-gray-500">
              {profile.username?.[0]?.toUpperCase() || "U"}
            </span>
          )}
        </div>

        {/* Info */}
        <div className="flex-1 space-y-3">
          <div className="flex justify-between items-start">
            <h1 className="text-3xl font-bold">{profile.username || "Username"}</h1>
            <span className="px-2 py-1 rounded-full bg-green-500 text-white text-sm font-semibold">
              {profileUser.role?.toUpperCase() || "User"}
            </span>
          </div>

          <div className="flex flex-wrap gap-4 text-gray-500 text-sm">
            <div>📍 {profile.location || "Not set"}</div>
            <div>✉️ {profileUser.email || "No email"}</div>
            <div>
              📅 Joined:{" "}
              {profile.created_at
                ? new Date(profile.created_at).toLocaleDateString()
                : "-"}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 mt-3">
            <button
              className="bg-green-500 text-white px-4 py-2 rounded-md hover:bg-green-600"
              onClick={() => setModalOpen(true)}
            >
              Edit Profile
            </button>
            <button className="border px-4 py-2 rounded-md hover:border-gray-400">
              Share Profile
            </button>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid md:grid-cols-3 gap-6 mb-6">
        <StatCard title="Active Connections" value={activeConnections} icon="👥" />
        <StatCard title="Remaining Today" value={`${remaining}/${limit}`} icon="💬" />
        <StatCard title="Profile Views" value={profile.profile_views || 0} icon="👁️" />
      </div>

      {/* Tabs */}
      <div className="space-y-4">
        <div className="flex gap-2 bg-gray-200 rounded-md p-1">
          <TabButton label="About" tab={tab} setTab={setTab} id="about" />
          <TabButton label="Experience" tab={tab} setTab={setTab} id="experience" />
          <TabButton label="Skills" tab={tab} setTab={setTab} id="skills" />
        </div>

        {tab === "about" && <Panel title="About" content={profile.bio || "No bio yet"} />}
        {tab === "experience" && (
          <Panel title="Experience" content={profile.experience || "No experience yet"} />
        )}
        {tab === "skills" && (
          <Panel title="Skills" content={profile.skills || "No experience yet"} />
        )}
      </div>

      {/* Edit Profile Modal */}
      {modalOpen && (
        <EditProfileModal
          profile={profile}
          onClose={() => setModalOpen(false)}
          onSave={(updatedProfile) => setProfile(updatedProfile)}
        />
      )}
    </div>
  );
}

/* -------------------- Components -------------------- */
function StatCard({ title, value, icon }: { title: string; value: string | number; icon: string }) {
  return (
    <div className="bg-white shadow rounded-lg p-5 flex justify-between items-center">
      <div>
        <p className="text-sm text-gray-500">{title}</p>
        <p className="text-2xl font-bold">{value}</p>
      </div>
      <div className="text-3xl">{icon}</div>
    </div>
  );
}

function TabButton({
  label,
  tab,
  setTab,
  id,
}: {
  label: string;
  tab: string;
  setTab: (tab: "about" | "experience" | "skills") => void;
  id: "about" | "experience" | "skills";
}) {
  const active = tab === id;
  return (
    <button
      onClick={() => setTab(id)}
      className={`px-3 py-1 rounded text-sm font-medium transition-all ${active ? "bg-white shadow text-gray-700" : "text-gray-500"
        }`}
    >
      {label}
    </button>
  );
}

function Panel({ title, content }: { title: string; content: string }) {
  return (
    <div className="bg-white shadow rounded-lg p-5">
      <h2 className="text-xl font-semibold mb-2">{title}</h2>
      <p className="text-gray-600">{content}</p>
    </div>
  );
}

/* -------------------- Edit Profile Modal -------------------- */
function EditProfileModal({
  profile,
  onClose,
  onSave,
}: {
  profile: Profile;
  onClose: () => void;
  onSave: (updatedProfile: Profile) => void;
}) {
  const [username, setUsername] = useState(profile.username || "");
  const [bio, setBio] = useState(profile.bio || "");
  const [headline, setHeadline] = useState(profile.headline || "");
  const [location, setLocation] = useState(profile.location || "");
  const [skills, setSkills] = useState(profile.skills || "");
  const [goals, setGoals] = useState(profile.goals || "");
  const [experience, setExperience] = useState(profile.experience || "");

  const [profilePicFile, setProfilePicFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState(profile.profile_picture || "");
  const [saving, setSaving] = useState(false);

  // Preview image before upload
  useEffect(() => {
    if (!profilePicFile) return;
    const url = URL.createObjectURL(profilePicFile);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [profilePicFile]);

  const handleSave = async () => {
    setSaving(true);

    const token = localStorage.getItem("token");
    if (!token) {
      alert("Please login again");
      setSaving(false);
      return;
    }

    try {
      // Start with existing profile picture
      let profile_picture_url = profile.profile_picture;

      // Upload changed image if a new file is selected
      if (profilePicFile && profile.id) {
        const ext = profilePicFile.name.split(".").pop();
        const fileName = `${profile.id}.${ext}`;

        // Upload to Supabase public bucket
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from("profile_picture")
          .upload(fileName, profilePicFile, {
            cacheControl: '3600',
            upsert: true,
            contentType: profilePicFile.type,  
          });

         

        if (uploadError) {
          console.error("Upload failed:", uploadError);
          alert("Failed to upload profile picture");
          setSaving(false);
          return;
        }


        // Get public URL of uploaded file
        const { data: publicUrlData } = supabase.storage
          .from("profile_picture")
          .getPublicUrl(fileName);

        // Validate URL
        if (!publicUrlData?.publicUrl) {
          console.error("Failed to get public URL");
          profile_picture_url = profile.profile_picture || "";
        } else {
          profile_picture_url = publicUrlData.publicUrl;
        }
      }

      console.log("Final profile_picture_url:", profile_picture_url);



      // Set Authorization header for backend API
      api.defaults.headers.common["Authorization"] = `Bearer ${token}`;

      // Send updated profile to backend
      const res = await api.post("/users/me", {
        username,
        bio,
        headline,
        location,
        skills: skills,
        goals: goals,
        experience: experience.split(",").map((s) => s.trim()),
        profile_picture: profile_picture_url,
      });

      // Notify parent component
      onSave(res.data);
      onClose();
    } catch (err) {
      console.error("Error saving profile:", err);
      alert("Failed to update profile");
    } finally {
      setSaving(false);
    }
  };


  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-lg max-w-lg w-full relative">
        <button onClick={onClose} className="absolute right-3 top-3">✕</button>
        <h2 className="text-xl font-bold mb-4">Edit Profile</h2>

        {/* Profile Picture */}
        <div className="mb-3">
          <label className="block text-gray-600">Profile Picture</label>
          {previewUrl && (
            <img src={previewUrl} className="w-24 h-24 rounded-full object-cover mb-2" />
          )}
          <input type="file" accept="image/*" onChange={(e) => setProfilePicFile(e.target.files?.[0] || null)} />
        </div>

        {/* All Fields */}
        <div className="space-y-3">
          <input className="w-full border rounded px-3 py-2" placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)} />
          <input className="w-full border rounded px-3 py-2" placeholder="Bio" value={bio} onChange={(e) => setBio(e.target.value)} />
          <input className="w-full border rounded px-3 py-2" placeholder="Headline" value={headline} onChange={(e) => setHeadline(e.target.value)} />
          <input className="w-full border rounded px-3 py-2" placeholder="Location" value={location} onChange={(e) => setLocation(e.target.value)} />

          <input className="w-full border rounded px-3 py-2" placeholder="Skills (comma separated)" value={skills} onChange={(e) => setSkills(e.target.value)} />
          <input className="w-full border rounded px-3 py-2" placeholder="Goals (comma separated)" value={goals} onChange={(e) => setGoals(e.target.value)} />
          <input className="w-full border rounded px-3 py-2" placeholder="Experience (comma separated)" value={experience} onChange={(e) => setExperience(e.target.value)} />
        </div>

        <button className="mt-4 w-full bg-green-500 text-white py-2 rounded" onClick={handleSave}>
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </div>
  );
}

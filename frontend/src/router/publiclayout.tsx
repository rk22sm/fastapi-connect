import { Outlet } from "react-router-dom";

export default function PublicLayout() {
  return (
    <div>
      {/* Public Navbar etc */}
      <Outlet />
    </div>
  );
}

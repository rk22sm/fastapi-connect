
import Header from "../components/header";
import { Outlet } from "react-router-dom";

export default function PrivateLayout() {
  return (
    <div>
      {/* Private Navbar / Sidebar */}
      <Header />
      <Outlet />
    </div>
  );
}

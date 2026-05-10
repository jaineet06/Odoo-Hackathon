import { Outlet } from "react-router-dom";
import { Sidebar } from "./Sidebar.jsx";
import { Navbar } from "./Navbar.jsx";
import { ChatBot } from "../chat";

export function Layout() {
  return (
    <div className="min-h-screen bg-page">
      <Sidebar />
      <div className="flex min-h-screen flex-col pl-[272px]">
        <Navbar />
        <main className="flex-1 overflow-auto px-5 py-8 lg:px-10">
          <Outlet />
        </main>
      </div>
      <ChatBot />
    </div>
  );
}

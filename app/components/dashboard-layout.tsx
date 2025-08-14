import { type ReactNode, useContext } from "react";
import { AppSidebar } from "./app-sidebar";
import { SidebarProvider } from "./ui/sidebar";
import { Button } from "~/components/ui/button";
import { useNavigate, Link } from "react-router-dom";
import { AuthContext } from "../api/context/AuthContext";
import { Outlet } from "react-router-dom";
import { ModeToggle } from "./mode-toggle";
interface DashboardLayoutProps {
  children?: ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <SidebarProvider>
      <div className="flex flex-col w-full h-screen min-h-screen bg-background">
        {/* Header */}
        <header className="sticky top-0 z-30 w-full border-b bg-background h-16 flex items-center justify-between px-6">
          <div className="flex items-center gap-4">
            <Link to="/dashboard" className="font-bold text-xl text-primary">
              ComedyStage
            </Link>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground hidden md:inline">
              {user?.first_name} {user?.second_name}
            </span>
            <ModeToggle />
            <Button
              variant="destructive"
              size="sm"
              className="ml-2"
              onClick={handleLogout}
            >
              Log Out
            </Button>
          </div>
        </header>

        <div className="flex flex-1 h-[calc(100vh-4rem)]">
          {/* Sidebar */}
          <aside className="hidden md:flex w-64 flex-shrink-0 border-r border-border bg-sidebar">
            <AppSidebar username={user?.username || "Guest"} />
          </aside>

          {/* Main content */}
          <main className="flex-1 overflow-y-auto bg-background p-6">
            <div className="max-w-7xl mx-auto">
              <Outlet />
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

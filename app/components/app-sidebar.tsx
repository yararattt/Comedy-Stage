// components/AppSidebar.tsx
import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarSeparator,
} from "./ui/sidebar";
import {
  User2,
  Ticket,
  Calendar,
  Building2,
  Settings,
  LogOut as LogoutIcon,
} from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";

type MenuItem = { to: string; label: string; icon: React.ElementType };

const menu: MenuItem[] = [
  { to: "/dashboard/tickets", label: "My tickets", icon: Ticket },
  { to: "/dashboard/events", label: "My events", icon: Calendar },
  { to: "/dashboard/venues", label: "My venues", icon: Building2 },
];

interface AppSidebarProps {
  username: string;
}

export function AppSidebar({ username }: AppSidebarProps) {
  const location = useLocation();
  return (
    <Sidebar className="w-64 flex-shrink-0 border-r border-gray-200 dark:border-gray-700">
      <SidebarHeader>
        <div className="font-bold text-lg px-4 py-2">Comedy Club</div>
      </SidebarHeader>
      <SidebarSeparator />
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {menu.map((item) => (
                <SidebarMenuItem key={item.to}>
                  <SidebarMenuButton
                    asChild
                    isActive={location.pathname.startsWith(item.to)}
                  >
                    <Link to={item.to} className="flex items-center">
                      <item.icon className="mr-2 h-5 w-5" />
                      <span>{item.label}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <div className="flex items-center px-4 py-2 border-t border-gray-200 dark:border-gray-700">
          <User2 className="mr-2 h-5 w-5" />
          <span>{username}</span>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}

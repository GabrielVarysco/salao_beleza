
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { 
  Calendar, 
  UserRound, 
  BarChart3, 
  Settings, 
  LogOut
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";

export function AdminSidebar() {
  const location = useLocation();
  const pathname = location.pathname;
  const { user } = useAuth();
  const [role, setRole] = useState<"admin" | "staff" | null>(null);

  useEffect(() => {
    const fetchRole = async () => {
      if (!user || !user.id) return;
      const { data } = await supabase
        .from("admin_staffs")
        .select("papel")
        .eq("id", user.id)
        .single();
      setRole(data?.papel || null);
    };
    fetchRole();
  }, [user]);

  const isActive = (path: string) => {
    return pathname.startsWith(path);
  };

  return (
    <div className="min-h-screen w-64 bg-sidebar border-r flex flex-col bg-[#fbf7f9] border-[#eedde7]">
      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          <li>
            <Link to="/admin">
              <Button
                variant="ghost"
                className={cn(
                  "w-full justify-start",
                  isActive("/admin") && !isActive("/admin/") && "bg-sidebar-accent text-sidebar-accent-foreground"
                )}
              >
                <Calendar className="mr-2 h-4 w-4" />
                Appointments
              </Button>
            </Link>
          </li>
          <li>
            <Link to="/admin/analytics">
              <Button
                variant="ghost"
                className={cn(
                  "w-full justify-start",
                  isActive("/admin/analytics") && "bg-sidebar-accent text-sidebar-accent-foreground"
                )}
              >
                <BarChart3 className="mr-2 h-4 w-4" />
                Analytics
              </Button>
            </Link>
          </li>
          {role === "admin" && (
            <li>
              <Link to="/admin/settings">
                <Button
                  variant="ghost"
                  className={cn(
                    "w-full justify-start",
                    isActive("/admin/settings") && "bg-sidebar-accent text-sidebar-accent-foreground"
                  )}
                >
                  <Settings className="mr-2 h-4 w-4" />
                  Settings
                </Button>
              </Link>
            </li>
          )}
        </ul>
      </nav>
      
      <div className="p-4 border-t mt-auto border-[#eedde7]">
        <Link to="/">
          <Button variant="ghost" className="w-full justify-start text-muted-foreground">
            <LogOut className="mr-2 h-4 w-4 " />
            Logout
          </Button>
        </Link>
      </div>
    </div>
  );
}

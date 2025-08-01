import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: ("admin" | "staff")[];
  adminOnlyRedirectToAdmin?: boolean;
}

export function ProtectedRoute({ children, allowedRoles, adminOnlyRedirectToAdmin }: ProtectedRouteProps) {
  const { user, loading } = useAuth();
  const location = useLocation();

  const [role, setRole] = React.useState<"admin" | "staff" | "user" | null>(null);
  const [roleLoading, setRoleLoading] = React.useState(true);
  const [delayedReady, setDelayedReady] = React.useState(false);

  React.useEffect(() => {
    const fetchRole = async () => {
      if (!user) {
        setRole(null);
        setRoleLoading(false);
        return;
      }
      // Busca papel do usuário
      const { data } = await supabase
        .from("admin_staffs")
        .select("papel")
        .eq("id", user.id)
        .single();
      setRole(data?.papel || "user");
      setRoleLoading(false);
    };
    fetchRole();
  }, [user]);

  // Delay para garantir que role foi carregado
  React.useEffect(() => {
    const isAdminRoute = location.pathname.startsWith('/admin');
    if (!loading && !roleLoading) {
      if (isAdminRoute) {
        const timeout = setTimeout(() => setDelayedReady(true), 500); // delay só para /admin
        return () => clearTimeout(timeout);
      } else {
        setDelayedReady(true); // sem delay para outras rotas
      }
    } else {
      setDelayedReady(false);
    }
  }, [loading, roleLoading, location.pathname]);

  if (loading || roleLoading || !delayedReady) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-pink-500"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/entrar" state={{ from: location }} replace />;
  }

  if (allowedRoles && (!role || !(role === "admin" || role === "staff") || !allowedRoles.includes(role))) {
    if (adminOnlyRedirectToAdmin && role === "staff") {
      return <Navigate to="/admin" replace />;
    }
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}

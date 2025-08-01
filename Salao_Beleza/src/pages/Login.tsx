import { AuthForm } from "@/components/forms/auth/AuthForm";
import { useAuth } from "@/contexts/AuthContext";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

const Login = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && user) {
      navigate("/", { replace: true });
    }
  }, [user, loading, navigate]);

  return (
    <div className="flex flex-col bg-[#F3E7EE80] xl:min-h-[calc(100vh-343px)] md:min-h-[calc(100vh-367px)] ">
      <main className="flex-1 flex items-center justify-center p-4 ">
        <div className="w-full max-w-md">
          <AuthForm defaultMode="login" />
        </div>
      </main>
    </div>
  );
}

export default Login;
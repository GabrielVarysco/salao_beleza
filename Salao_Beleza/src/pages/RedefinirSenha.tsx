import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { supabase } from "@/lib/supabase";
import { toast } from "react-toastify";

export default function RedefinirSenha() {
  const location = useLocation();
  const navigate = useNavigate();
  const [showRecovery, setShowRecovery] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [recoveryLoading, setRecoveryLoading] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get("type") === "recovery") {
      setShowRecovery(true);
    } else {
      setShowRecovery(false);
      navigate("/entrar", { replace: true });
    }
  }, [location.search, navigate]);

  const handleRecovery = async (e: { preventDefault: () => void; }) => {
    e.preventDefault();
    setRecoveryLoading(true);
    if (!newPassword || newPassword.length < 8) {
      toast.error("A nova senha deve ter pelo menos 8 caracteres.");
      setRecoveryLoading(false);
      return;
    }
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Senha redefinida com sucesso! Faça login com sua nova senha.");
      setShowRecovery(false);
      setNewPassword("");
      navigate("/entrar", { replace: true });
    }
    setRecoveryLoading(false);
  };

  if (!showRecovery) return null;

  return (
    <div className="flex flex-col bg-[#F3E7EE80] min-h-screen">
      <main className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <form onSubmit={handleRecovery} className="bg-white p-8 rounded shadow-md space-y-6">
            <h2 className="text-2xl font-semibold text-[#824A6D] mb-2">Redefinir senha</h2>
            <p className="text-[#824A6D] text-sm mb-4">Digite sua nova senha abaixo.</p>
            <input
              type="password"
              className="w-full border border-[#eedde7] rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#C85691]"
              placeholder="Nova senha"
              value={newPassword}
              onChange={e => setNewPassword(e.target.value)}
              minLength={8}
              required
            />
            <button
              type="submit"
              className="w-full bg-[#C85691] text-white py-2 rounded hover:bg-[#C85691]/90"
              disabled={recoveryLoading}
            >
              {recoveryLoading ? "Salvando..." : "Salvar nova senha"}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
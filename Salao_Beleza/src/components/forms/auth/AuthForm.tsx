import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { z } from "zod";
import { LoginForm } from "../LoginForm";
import { supabase } from "@/lib/supabase";
import { toast } from "react-toastify";

type AuthMode = "login" | "signup";

interface AuthFormProps {
  defaultMode?: AuthMode;
}

export function AuthForm({ defaultMode = "login" }: AuthFormProps) {
  const [mode, setMode] = useState<AuthMode>(defaultMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showReset, setShowReset] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetLoading, setResetLoading] = useState(false);
  const navigate = useNavigate();

  const toggleMode = () => {
    setMode(mode === "login" ? "signup" : "login");
    setShowReset(false);
  };

  const validateForm = () => {
    try {
      const emailSchema = z.string().email("Coloque um email válido");
      const passwordSchema = z.string().min(8, "A senha deve ter no mínimo 8 caracteres");

      emailSchema.parse(email);
      passwordSchema.parse(password);

      if (mode === "signup") {
        const nameSchema = z.string().min(2, "O nome deve ter no mínimo 2 caracteres");
        nameSchema.parse(name);
      }

      return true;
    } catch (error) {
      if (error instanceof z.ZodError) {
        toast.error(error.errors[0].message);
      }
      return false;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsLoading(true);

    try {
      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });

        if (error) {
          toast.error(error.message || "Email ou senha inválido.");
        } else {
          toast.success("Bem vindo ao salão Rosy Carrão!");
          navigate("/agendamento");
        }
      } else {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              name,
            },
          },
        });

        if (error) {
          toast.error(error.message);
        } else {
          toast.success("Sua conta foi criada com sucesso!");
          navigate("/agendamento");
        }
      }
    } catch (error: any) {
      toast.error(error.message);
    }

    setIsLoading(false);
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetLoading(true);
    try {
      const emailSchema = z.string().email("Coloque um email válido");
      emailSchema.parse(resetEmail);
      const { error } = await supabase.auth.resetPasswordForEmail(resetEmail, {
        redirectTo: window.location.origin + "/redefinir-senha?type=recovery"
      });
      if (error) {
        toast.error(error.message);
      } else {
        toast.success("Se o email estiver cadastrado, você receberá um link para redefinir sua senha.");
        setShowReset(false);
        setResetEmail("");
      }
    } catch (error) {
      if (error instanceof z.ZodError) {
        toast.error(error.errors[0].message);
      } else {
        toast.error("Erro ao enviar email de recuperação.");
      }
    }
    setResetLoading(false);
  };

  return (
    <LoginForm
      mode={mode}
      isLoading={isLoading}
      name={name}
      email={email}
      password={password}
      onNameChange={setName}
      onEmailChange={setEmail}
      onPasswordChange={setPassword}
      onSubmit={handleSubmit}
      toggleMode={toggleMode}
      showReset={showReset}
      setShowReset={setShowReset}
      resetEmail={resetEmail}
      setResetEmail={setResetEmail}
      resetLoading={resetLoading}
      onResetPassword={handleResetPassword}
    />
  );
}
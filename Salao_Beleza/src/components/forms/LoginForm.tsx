import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface LoginFormProps {
  mode: "login" | "signup";
  isLoading: boolean;
  name: string;
  email: string;
  password: string;
  onNameChange: (value: string) => void;
  onEmailChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  toggleMode: () => void;
  showReset?: boolean;
  setShowReset?: (show: boolean) => void;
  resetEmail?: string;
  setResetEmail?: (email: string) => void;
  resetLoading?: boolean;
  onResetPassword?: (e: React.FormEvent) => void;
}

export function LoginForm({
  mode,
  isLoading,
  name,
  email,
  password,
  onNameChange,
  onEmailChange,
  onPasswordChange,
  onSubmit,
  toggleMode,
  showReset = false,
  setShowReset,
  resetEmail = "",
  setResetEmail,
  resetLoading = false,
  onResetPassword
}: LoginFormProps) {
  if (showReset) {
    return (
      <Card className="w-full max-w-sm mx-auto bg-[#FFF]">
        <CardHeader>
          <CardTitle className="text-2xl font-semibold">Recuperar senha</CardTitle>
          <CardDescription>
            Digite seu email para receber um link de redefinição de senha.
          </CardDescription>
        </CardHeader>
        <form onSubmit={onResetPassword}>
          <CardContent className="space-y-4 mb-6">
            <div className="space-y-2">
              <Label htmlFor="reset-email">Email</Label>
              <Input
                id="reset-email"
                type="email"
                value={resetEmail}
                onChange={e => setResetEmail && setResetEmail(e.target.value)}
                placeholder="Digite seu email"
                required
              />
            </div>
          </CardContent>
          <CardFooter className="flex flex-col gap-4">
            <Button type="submit" className="w-full bg-[#C85691] text-[#FFF] hover:bg-[#C85691]/90" disabled={resetLoading}>
              {resetLoading ? "Enviando..." : "Enviar link de recuperação"}
            </Button>
            <button
              type="button"
              className="text-sm text-[#d356ad] hover:underline"
              onClick={() => setShowReset && setShowReset(false)}
            >
              Voltar para o login
            </button>
          </CardFooter>
        </form>
      </Card>
    );
  }
  return (
    <Card className="w-full max-w-sm mx-auto bg-[#FFF]">
      <CardHeader>
        <CardTitle className="text-2xl font-semibold">{mode === "login" ? "Login" : "Crie uma conta"}</CardTitle>
        <CardDescription>
          {mode === "login" 
            ? "Insira suas credenciais para acessar sua conta." 
            : "Preencha o formulário abaixo para criar sua conta."}
        </CardDescription>
      </CardHeader>
      <form onSubmit={onSubmit} className="">
        <CardContent className="space-y-4 mb-6">
          {mode === "signup" && (
            <div className="space-y-2">
              <Label htmlFor="name">Nome Completo</Label>
              <Input 
                id="name" 
                value={name}
                onChange={(e) => onNameChange(e.target.value)}
                placeholder="Digite seu nome"
                required
              />
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input 
              id="email" 
              type="email"
              value={email}
              onChange={(e) => onEmailChange(e.target.value)}
              placeholder="Digite seu email"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Senha</Label>
            <Input 
              id="password" 
              type="password"
              value={password}
              onChange={(e) => onPasswordChange(e.target.value)}
              placeholder="Digite sua senha"
              required
            />
          </div>
          {mode === "login" && (
            <div className="text-sm">
              <button
                type="button"
                className="text-[#d356ad] hover:underline"
                onClick={() => setShowReset && setShowReset(true)}
              >
                Esqueceu a senha?
              </button>
            </div>
          )}
        </CardContent>
        <CardFooter className="flex flex-col gap-4">
          <Button type="submit" className="w-full bg-[#C85691] text-[#FFF] hover:bg-[#C85691]/90" disabled={isLoading}>
            {isLoading ? "Aguarde, processando..." : mode === "login" ? "Login" : "Cadastrar"}
          </Button>
          <p className="text-sm text-center">
            {mode === "login" ? "Não tem uma conta?" : "Já tem uma conta?"}{" "}
            <button 
              type="button"
              onClick={toggleMode} 
              className="hover:underline text-[#d356ad]"
            >
              {mode === "login" ? "Cadastrar" : "Login"}
            </button>
          </p>
        </CardFooter>
      </form>
    </Card>
  );
}
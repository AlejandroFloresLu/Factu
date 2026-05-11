import { useState } from "react";
import { useLogin } from "@workspace/api-client-react";
import { useLocation } from "wouter";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { User, Lock, ArrowRight, AlertCircle, Calculator } from "lucide-react";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [, setLocation] = useLocation();
  const { setUser, user } = useAuth();

  const loginMutation = useLogin({
    mutation: {
      onSuccess: (data) => {
        setUser(data);
        setLocation("/dashboard");
      },
      onError: (err) => {
        setErrorMsg(err.error || "Error al iniciar sesión");
      }
    }
  });

  if (user) {
    setLocation("/dashboard");
    return null;
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    loginMutation.mutate({ data: { username, password } });
  };

  return (
    <div className="min-h-screen flex w-full">
      <div className="hidden lg:flex flex-1 bg-[#0b4182] items-center justify-center p-12">
        <div className="bg-white/10 backdrop-blur-md border border-white/20 p-12 rounded-3xl text-white text-center max-w-lg w-full flex flex-col items-center">
          <div className="bg-white/20 p-6 rounded-2xl mb-8">
            <Calculator size={80} className="text-white drop-shadow-md" />
          </div>
          <h1 className="text-5xl font-bold mb-4 tracking-tight">Facturador</h1>
          <p className="text-blue-200 text-xl font-medium">Sistema de gestión contable profesional para agencias de viaje.</p>
        </div>
      </div>
      <div className="flex-1 flex items-center justify-center bg-background p-6">
        <div className="w-full max-w-[400px] bg-card p-8 rounded-[15px] shadow-lg border border-border">
          <div className="lg:hidden flex items-center justify-center mb-8 gap-3">
            <div className="bg-[#0b4182] text-white p-3 rounded-xl">
              <Calculator size={32} />
            </div>
            <span className="font-bold text-3xl text-[#0b4182]">FACTU</span>
          </div>
          
          <h2 className="text-2xl font-bold text-foreground mb-8 text-center lg:text-left">Bienvenido</h2>
          
          {errorMsg && (
            <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-xl flex items-start gap-3 border border-red-200 dark:bg-red-900/20 dark:border-red-900/50">
              <AlertCircle size={20} className="shrink-0 mt-0.5" />
              <p className="text-sm font-medium">{errorMsg}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Usuario</label>
              <div className="relative">
                <User size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input 
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  placeholder="Ingrese su usuario" 
                  className="pl-10 h-12 rounded-xl"
                  required
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Contraseña</label>
              <div className="relative">
                <Lock size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input 
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••" 
                  className="pl-10 h-12 rounded-xl"
                  required
                />
              </div>
            </div>

            <Button 
              type="submit" 
              className="w-full h-12 btn-factu text-base rounded-xl mt-4"
              disabled={loginMutation.isPending}
            >
              {loginMutation.isPending ? "Ingresando..." : (
                <span className="flex items-center gap-2">
                  Ingresar al sistema <ArrowRight size={18} />
                </span>
              )}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}

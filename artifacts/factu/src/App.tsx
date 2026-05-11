import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/lib/auth";
import { ProtectedRoute } from "@/components/layout/ProtectedRoute";
import NotFound from "@/pages/not-found";

import Login from "@/pages/login";
import Dashboard from "@/pages/dashboard";
import Clientes from "@/pages/clientes";
import Productos from "@/pages/productos";
import Facturas from "@/pages/facturas";
import Factura from "@/pages/factura";
import CargaMasiva from "@/pages/carga-masiva";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/login" component={Login} />
      <Route path="/">
        <ProtectedRoute>
          <Dashboard />
        </ProtectedRoute>
      </Route>
      <Route path="/dashboard">
        <ProtectedRoute>
          <Dashboard />
        </ProtectedRoute>
      </Route>
      <Route path="/clientes">
        <ProtectedRoute>
          <Clientes />
        </ProtectedRoute>
      </Route>
      <Route path="/productos">
        <ProtectedRoute>
          <Productos />
        </ProtectedRoute>
      </Route>
      <Route path="/facturas">
        <ProtectedRoute>
          <Facturas />
        </ProtectedRoute>
      </Route>
      <Route path="/factura">
        <ProtectedRoute>
          <Factura />
        </ProtectedRoute>
      </Route>
      <Route path="/carga-masiva">
        <ProtectedRoute>
          <CargaMasiva />
        </ProtectedRoute>
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <AuthProvider>
            <Router />
          </AuthProvider>
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;

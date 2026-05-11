import { useGetDashboardStats, useGetRecentFacturas } from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Calculator, Users, Package, FileText, DollarSign } from "lucide-react";
import { useAuth } from "@/lib/auth";

export default function Dashboard() {
  const { user } = useAuth();
  const { data: stats, isLoading: isLoadingStats } = useGetDashboardStats();
  const { data: recent, isLoading: isLoadingRecent } = useGetRecentFacturas();

  return (
    <AppLayout>
      <div className="flex flex-col gap-6 h-full min-h-[calc(100vh-100px)]">
        
        {/* Welcome Section */}
        <div className="bg-[#0b4182] dark:bg-[#1e293b] rounded-[15px] p-8 text-white flex flex-col items-center justify-center text-center relative overflow-hidden shadow-lg border border-transparent dark:border-[#3b82f6]/20">
          <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] mix-blend-overlay"></div>
          <Calculator size={80} className="mb-6 opacity-80" />
          <h1 className="text-4xl font-bold mb-2">FACTU</h1>
          <p className="text-blue-200 dark:text-blue-300 text-lg font-medium opacity-80 max-w-md">Bienvenido al sistema contable. Organiza y gestiona tu facturación de manera precisa.</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Facturas Totales" value={stats?.totalFacturas || 0} icon={FileText} loading={isLoadingStats} color="blue" />
          <StatCard title="Clientes" value={stats?.totalClientes || 0} icon={Users} loading={isLoadingStats} color="green" />
          <StatCard title="Productos" value={stats?.totalProductos || 0} icon={Package} loading={isLoadingStats} color="purple" />
          <StatCard title="Ingresos (Mes)" value={`$${(stats?.revenueMes || 0).toFixed(2)}`} icon={DollarSign} loading={isLoadingStats} color="amber" />
        </div>

        {/* Recent Activity */}
        <div className="mt-4 flex-1">
          <Card className="h-full rounded-[15px] shadow-sm border-border overflow-hidden">
            <div className="p-5 border-b border-border bg-muted/30">
              <h2 className="text-lg font-bold text-foreground">Actividad Reciente</h2>
            </div>
            <CardContent className="p-0">
              {isLoadingRecent ? (
                <div className="p-8 text-center text-muted-foreground">Cargando actividad...</div>
              ) : recent?.data && recent.data.length > 0 ? (
                <div className="divide-y divide-border">
                  {recent.data.slice(0, 5).map(factura => (
                    <div key={factura.id} className="p-4 flex items-center justify-between hover:bg-muted/50 transition-colors">
                      <div>
                        <p className="font-semibold text-foreground">{factura.clienteName}</p>
                        <p className="text-sm text-muted-foreground">{factura.number} • {new Date(factura.emissionDate).toLocaleDateString()}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-foreground">${factura.total.toFixed(2)}</p>
                        <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                          factura.status === 'APROBADO' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400'
                        }`}>
                          {factura.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-12 flex flex-col items-center justify-center text-muted-foreground">
                  <FileText size={48} className="mb-4 opacity-20" />
                  <p>No hay facturas recientes</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

      </div>
    </AppLayout>
  );
}

function StatCard({ title, value, icon: Icon, loading, color }: { title: string, value: string | number, icon: any, loading: boolean, color: string }) {
  const colorMap: Record<string, string> = {
    blue: 'bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400',
    green: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20 dark:text-emerald-400',
    purple: 'bg-purple-50 text-purple-600 dark:bg-purple-900/20 dark:text-purple-400',
    amber: 'bg-amber-50 text-amber-600 dark:bg-amber-900/20 dark:text-amber-400',
  };

  return (
    <Card className="rounded-[15px] shadow-sm border-border">
      <CardContent className="p-6 flex items-center gap-4">
        <div className={`p-4 rounded-2xl ${colorMap[color]}`}>
          <Icon size={24} />
        </div>
        <div>
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          {loading ? (
            <div className="h-8 w-24 bg-muted animate-pulse rounded mt-1"></div>
          ) : (
            <p className="text-2xl font-bold text-foreground mt-1">{value}</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

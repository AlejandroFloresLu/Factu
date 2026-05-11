import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useListFacturas } from "@workspace/api-client-react";
import { List, Search, Printer, Eye } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function Facturas() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("TODOS");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [page, setPage] = useState(1);
  const limit = 5;
  
  const { data, isLoading } = useListFacturas({ 
    params: { 
      search, 
      status: status === "TODOS" ? undefined : status, 
      dateFrom: dateFrom || undefined, 
      dateTo: dateTo || undefined, 
      page, 
      limit 
    } 
  });

  return (
    <AppLayout>
      <div className="flex flex-col gap-6">
        <div className="flex items-center gap-3">
          <div className="bg-[#0b4182] text-white p-2 rounded-xl">
            <List size={24} />
          </div>
          <h1 className="text-2xl font-bold text-foreground">Historial de Facturas</h1>
        </div>

        <Card className="rounded-[15px] border-border shadow-sm">
          <div className="p-4 border-b border-border flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
              <Input 
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                placeholder="Buscar por Nº factura, cliente..." 
                className="pl-10 rounded-xl"
              />
            </div>
            <div className="flex gap-4">
              <Select value={status} onValueChange={(v) => { setStatus(v); setPage(1); }}>
                <SelectTrigger className="w-[150px] rounded-xl">
                  <SelectValue placeholder="Estado" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="TODOS">Todos</SelectItem>
                  <SelectItem value="APROBADO">Aprobado</SelectItem>
                  <SelectItem value="ANULADO">Anulado</SelectItem>
                </SelectContent>
              </Select>
              <Input 
                type="date" 
                value={dateFrom} 
                onChange={(e) => { setDateFrom(e.target.value); setPage(1); }} 
                className="w-auto rounded-xl"
              />
              <Input 
                type="date" 
                value={dateTo} 
                onChange={(e) => { setDateTo(e.target.value); setPage(1); }} 
                className="w-auto rounded-xl"
              />
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-muted/30 text-muted-foreground">
                <tr>
                  <th className="px-6 py-4 font-medium">No. Factura</th>
                  <th className="px-6 py-4 font-medium">Fecha</th>
                  <th className="px-6 py-4 font-medium">Cliente</th>
                  <th className="px-6 py-4 font-medium">Estado</th>
                  <th className="px-6 py-4 font-medium">Total</th>
                  <th className="px-6 py-4 font-medium text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {isLoading ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center text-muted-foreground">Cargando facturas...</td>
                  </tr>
                ) : data?.data?.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center text-muted-foreground">No se encontraron facturas.</td>
                  </tr>
                ) : (
                  data?.data?.map((factura: any) => (
                    <tr key={factura.id} className="hover:bg-muted/30 transition-colors">
                      <td className="px-6 py-4 font-medium">
                        <span className={factura.status === "APROBADO" ? "text-[#0b4182] dark:text-[#60a5fa]" : "text-muted-foreground"}>
                          {factura.number}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-muted-foreground">
                        {new Date(factura.emissionDate).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-medium text-foreground">{factura.clienteName}</div>
                        <div className="text-xs text-muted-foreground">{factura.clienteIdentification}</div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex px-2 py-1 rounded-md text-xs font-medium border ${
                          factura.status === 'APROBADO' 
                            ? 'bg-blue-50 text-blue-700 border-blue-100 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-900/50' 
                            : 'bg-gray-50 text-gray-600 border-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-700'
                        }`}>
                          {factura.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-bold text-foreground">
                        <span className={factura.status === "ANULADO" ? "line-through text-muted-foreground" : ""}>
                          ${factura.total.toFixed(2)}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex justify-end gap-2">
                          <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-[#0b4182]">
                            <Eye size={16} />
                          </Button>
                          <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-[#0b4182]">
                            <Printer size={16} />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          
          {data && data.total > limit && (
            <div className="p-4 border-t border-border flex justify-between items-center bg-muted/10">
              <span className="text-sm text-muted-foreground">
                Mostrando {((page - 1) * limit) + 1} a {Math.min(page * limit, data.total)} de {data.total}
              </span>
              <div className="flex gap-2">
                <Button variant="outline" disabled={page === 1} onClick={() => setPage(p => p - 1)} className="rounded-xl">Anterior</Button>
                <Button variant="outline" disabled={page * limit >= data.total} onClick={() => setPage(p => p + 1)} className="rounded-xl">Siguiente</Button>
              </div>
            </div>
          )}
        </Card>
      </div>
    </AppLayout>
  );
}

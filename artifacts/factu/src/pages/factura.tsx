import { useState, useMemo } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useSearchCliente, useCreateCliente, useListProductos, useCreateFactura, useGetMe } from "@workspace/api-client-react";
import { Calculator, Search, Plus, Trash2, Inbox, AlertCircle, FileText } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";

export default function Factura() {
  const { data: user } = useGetMe();
  const { toast } = useToast();

  const [type, setType] = useState("FACTURA");
  const [originalInvoiceNumber, setOriginalInvoiceNumber] = useState("");
  
  // Cliente search
  const [clientIdSearch, setClientIdSearch] = useState("");
  const [clientSearchedId, setClientSearchedId] = useState("");
  const [selectedClient, setSelectedClient] = useState<any>(null);
  const [isClientNotFound, setIsClientNotFound] = useState(false);
  
  const searchClientQuery = useSearchCliente(
    { identification: clientSearchedId },
    { query: { enabled: !!clientSearchedId, retry: false } }
  );

  // Handle client search effect manually to control state
  useMemo(() => {
    if (clientSearchedId && searchClientQuery.isSuccess) {
      setSelectedClient(searchClientQuery.data);
      setIsClientNotFound(false);
    } else if (clientSearchedId && searchClientQuery.isError) {
      setSelectedClient(null);
      setIsClientNotFound(true);
    }
  }, [clientSearchedId, searchClientQuery.data, searchClientQuery.isSuccess, searchClientQuery.isError]);

  const handleSearchClient = () => {
    if (clientIdSearch.length >= 10) {
      setClientSearchedId(clientIdSearch);
    }
  };

  // Products
  const [productSearch, setProductSearch] = useState("");
  const productsQuery = useListProductos({ params: { search: productSearch, limit: 5 } }, { query: { enabled: productSearch.length > 2 } });
  
  const [items, setItems] = useState<any[]>([]);

  const addItem = (product: any) => {
    const exists = items.find(i => i.productId === product.id);
    if (exists) {
      setItems(items.map(i => i.productId === product.id ? { ...i, quantity: i.quantity + 1, total: (i.quantity + 1) * i.unitPrice } : i));
    } else {
      setItems([...items, { productId: product.id, description: product.description, quantity: 1, unitPrice: product.price, total: product.price }]);
    }
    setProductSearch("");
  };

  const updateItemQuantity = (index: number, quantity: number) => {
    if (quantity < 1) return;
    const newItems = [...items];
    newItems[index].quantity = quantity;
    newItems[index].total = quantity * newItems[index].unitPrice;
    setItems(newItems);
  };

  const removeItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  // Payments
  const [payments, setPayments] = useState<any[]>([]);
  const [paymentMethod, setPaymentMethod] = useState("Efectivo");
  const [paymentAmount, setPaymentAmount] = useState("");

  const addPayment = () => {
    if (Number(paymentAmount) > 0) {
      setPayments([...payments, { method: paymentMethod, amount: Number(paymentAmount) }]);
      setPaymentAmount("");
    }
  };

  const removePayment = (index: number) => {
    setPayments(payments.filter((_, i) => i !== index));
  };

  // Totals
  const subtotal = items.reduce((acc, item) => acc + item.total, 0);
  const iva = subtotal * 0.15;
  const total = subtotal + iva;
  const totalPagado = payments.reduce((acc, p) => acc + p.amount, 0);
  const saldoRestante = total - totalPagado;

  // New Client Modal
  const [isNewClientModalOpen, setIsNewClientModalOpen] = useState(false);
  const [ncFirstName, setNcFirstName] = useState("");
  const [ncLastName, setNcLastName] = useState("");
  const [ncAddress, setNcAddress] = useState("");
  const [ncPhone, setNcPhone] = useState("+593");
  const [ncEmail, setNcEmail] = useState("");

  const createClientMutation = useCreateCliente({
    mutation: {
      onSuccess: (data) => {
        setSelectedClient(data);
        setIsClientNotFound(false);
        setIsNewClientModalOpen(false);
      }
    }
  });

  const onSaveNewClient = (e: React.FormEvent) => {
    e.preventDefault();
    createClientMutation.mutate({ data: { firstName: ncFirstName, lastName: ncLastName, identification: clientSearchedId, address: ncAddress, phone: ncPhone, email: ncEmail } });
  };

  // Create Invoice
  const createFacturaMutation = useCreateFactura({
    mutation: {
      onSuccess: (data) => {
        toast({
          description: `Factura ${data.number} creada exitosamente.`,
          className: "bg-[#0f172a] text-[#4ade80] border-l-4 border-l-[#22c55e]",
        });
        resetAll();
      },
      onError: (err) => {
        toast({
          description: err.error || "Error al crear la factura",
          className: "bg-[#0f172a] text-[#f87171] border-l-4 border-l-[#ef4444]",
        });
      }
    }
  });

  const resetAll = () => {
    setSelectedClient(null);
    setClientIdSearch("");
    setClientSearchedId("");
    setIsClientNotFound(false);
    setItems([]);
    setPayments([]);
    setType("FACTURA");
    setOriginalInvoiceNumber("");
  };

  const isAprobarDisabled = !selectedClient || items.length === 0 || (type === "FACTURA" && saldoRestante > 0.01);

  const handleAprobar = () => {
    createFacturaMutation.mutate({
      data: {
        type,
        clienteId: selectedClient.id,
        originalInvoiceNumber: type === "NOTA_CREDITO" ? originalInvoiceNumber : undefined,
        items: items.map(i => ({ productId: i.productId, description: i.description, quantity: i.quantity, unitPrice: i.unitPrice })),
        pagos: payments
      }
    });
  };

  return (
    <AppLayout>
      <div className="flex flex-col gap-6 max-w-[1200px] mx-auto pb-24">
        
        {/* Header Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Card className="rounded-[15px] border-border shadow-sm flex items-center p-6 gap-6">
            <Avatar className="h-16 w-16 bg-[#0b4182] text-white shrink-0">
              <AvatarFallback className="text-xl">FT</AvatarFallback>
            </Avatar>
            <div>
              <h2 className="text-lg font-bold text-foreground">Agencia de Viajes FACTU S.A.</h2>
              <div className="text-sm text-muted-foreground mt-1">
                <p>Av. Principal y Secundaria, Edificio Empresarial</p>
                <p>Tel: +593 2 234 5678 • RUC: 1790000000001</p>
              </div>
            </div>
          </Card>

          <Card className="rounded-[15px] shadow-sm bg-blue-50/50 border-blue-100 dark:bg-[#1e293b]/50 dark:border-blue-900/30 p-6 flex flex-col justify-center">
            <div className="flex items-center justify-between mb-4">
              <RadioGroup value={type} onValueChange={setType} className="flex gap-4">
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="FACTURA" id="r1" />
                  <Label htmlFor="r1" className="font-bold text-[#0b4182] dark:text-[#60a5fa]">FACTURA</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="NOTA_CREDITO" id="r2" />
                  <Label htmlFor="r2" className="font-bold text-[#0b4182] dark:text-[#60a5fa]">NOTA DE CRÉDITO</Label>
                </div>
              </RadioGroup>
            </div>
            
            <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              <span className="text-muted-foreground">Nº Documento:</span>
              <span className="font-bold text-foreground text-right">Autogenerado</span>
              
              <span className="text-muted-foreground">Fecha Emisión:</span>
              <span className="font-medium text-foreground text-right">{new Date().toLocaleDateString()}</span>
              
              <span className="text-muted-foreground">Cajero:</span>
              <span className="font-medium text-foreground text-right">{user?.name}</span>
            </div>
          </Card>
        </div>

        {/* Client Section */}
        <Card className="rounded-[15px] border-border shadow-sm">
          <CardHeader className="py-4 px-6 border-b border-border bg-muted/20">
            <h3 className="font-bold text-foreground flex items-center gap-2">
              <Search size={18} className="text-[#0b4182] dark:text-[#60a5fa]" />
              Datos del Cliente
            </h3>
          </CardHeader>
          <CardContent className="p-6">
            {!selectedClient ? (
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                  <Label className="mb-2 block">Identificación (Cédula/RUC)</Label>
                  <div className="flex gap-2">
                    <Input 
                      value={clientIdSearch}
                      onChange={e => setClientIdSearch(e.target.value)}
                      placeholder="10 o 13 dígitos"
                      className="rounded-xl flex-1"
                      onKeyDown={e => e.key === 'Enter' && handleSearchClient()}
                    />
                    <Button onClick={handleSearchClient} disabled={searchClientQuery.isLoading} className="btn-factu rounded-xl px-6">
                      Buscar
                    </Button>
                  </div>
                </div>
                
                {isClientNotFound && (
                  <div className="mt-4 sm:mt-0 sm:ml-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-900/50 p-4 rounded-xl flex-1 flex flex-col items-center justify-center text-center">
                    <AlertCircle size={24} className="text-amber-500 mb-2" />
                    <p className="text-sm font-medium text-amber-800 dark:text-amber-400 mb-3">
                      No se encontró cliente con ID: {clientSearchedId}
                    </p>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => setIsClientNotFound(false)} className="rounded-xl border-amber-300 text-amber-700 hover:bg-amber-100">
                        Limpiar
                      </Button>
                      <Button size="sm" onClick={() => setIsNewClientModalOpen(true)} className="rounded-xl bg-amber-500 text-white hover:bg-amber-600">
                        Crear Nuevo
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center justify-between p-4 border border-blue-100 dark:border-blue-900/30 bg-blue-50/30 dark:bg-[#1e293b]/30 rounded-xl">
                <div className="flex items-center gap-4">
                  <Avatar className="h-12 w-12 bg-[#0b4182] text-white">
                    <AvatarFallback>{selectedClient.firstName[0]}{selectedClient.lastName[0]}</AvatarFallback>
                  </Avatar>
                  <div>
                    <h4 className="font-bold text-foreground text-lg">{selectedClient.firstName} {selectedClient.lastName}</h4>
                    <div className="text-sm text-muted-foreground flex gap-4">
                      <span>ID: {selectedClient.identification}</span>
                      <span>{selectedClient.email}</span>
                    </div>
                  </div>
                </div>
                <Button variant="outline" onClick={() => setSelectedClient(null)} className="rounded-xl text-muted-foreground">
                  Cambiar
                </Button>
              </div>
            )}
            
            {type === "NOTA_CREDITO" && (
              <div className="mt-6 pt-6 border-t border-border">
                <Label className="mb-2 block text-[#0b4182] font-bold">Número de Factura Original</Label>
                <Input 
                  value={originalInvoiceNumber}
                  onChange={e => setOriginalInvoiceNumber(e.target.value)}
                  placeholder="Ej: Nº 001-002-000000104"
                  className="rounded-xl max-w-md border-[#c7d2fe] bg-[#eef2ff]/50"
                  required
                />
              </div>
            )}
          </CardContent>
        </Card>

        {/* Products Table */}
        <Card className="rounded-[15px] border-border shadow-sm">
          <CardHeader className="py-4 px-6 border-b border-border bg-muted/20 flex flex-row items-center justify-between">
            <h3 className="font-bold text-foreground flex items-center gap-2">
              <FileText size={18} className="text-[#0b4182] dark:text-[#60a5fa]" />
              Detalle de Factura
            </h3>
          </CardHeader>
          <CardContent className="p-0">
            <div className="p-4 border-b border-border flex gap-4">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                <Input 
                  value={productSearch}
                  onChange={e => setProductSearch(e.target.value)}
                  placeholder="Buscar producto por nombre..."
                  className="pl-10 rounded-xl"
                />
                
                {/* Autocomplete dropdown */}
                {productSearch.length > 2 && productsQuery.data?.data && (
                  <div className="absolute top-full mt-1 w-full bg-popover border border-border rounded-xl shadow-lg z-50 overflow-hidden">
                    {productsQuery.data.data.map((p: any) => (
                      <button 
                        key={p.id}
                        className="w-full text-left px-4 py-3 hover:bg-muted transition-colors flex justify-between items-center border-b border-border last:border-0"
                        onClick={() => addItem(p)}
                      >
                        <span className="font-medium">{p.description}</span>
                        <span className="text-[#0b4182] dark:text-[#60a5fa] font-bold">${p.price.toFixed(2)}</span>
                      </button>
                    ))}
                    {productsQuery.data.data.length === 0 && (
                      <div className="px-4 py-3 text-muted-foreground text-sm text-center">No se encontraron productos</div>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="overflow-auto max-h-[350px]">
              {items.length === 0 ? (
                <div className="py-16 flex flex-col items-center justify-center text-muted-foreground">
                  <div className="bg-muted/50 p-4 rounded-full mb-4">
                    <Inbox size={32} className="opacity-50" />
                  </div>
                  <p>No hay productos añadidos</p>
                  <p className="text-sm opacity-70">Busque y seleccione productos arriba</p>
                </div>
              ) : (
                <table className="w-full text-sm text-left">
                  <thead className="bg-muted/30 text-muted-foreground sticky top-0">
                    <tr>
                      <th className="px-6 py-3 font-medium">Descripción</th>
                      <th className="px-6 py-3 font-medium w-32">Cantidad</th>
                      <th className="px-6 py-3 font-medium text-right">P. Unitario</th>
                      <th className="px-6 py-3 font-medium text-right">Total</th>
                      <th className="px-6 py-3 font-medium text-center w-16"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {items.map((item, idx) => (
                      <tr key={idx} className="hover:bg-muted/10">
                        <td className="px-6 py-4 font-medium">{item.description}</td>
                        <td className="px-6 py-4">
                          <Input 
                            type="number" 
                            min="1"
                            value={item.quantity}
                            onChange={(e) => updateItemQuantity(idx, Number(e.target.value))}
                            className="w-20 h-8 rounded-lg text-center"
                            onKeyDown={e => ['e', 'E', '+', '-'].includes(e.key) && e.preventDefault()}
                          />
                        </td>
                        <td className="px-6 py-4 text-right text-muted-foreground">${item.unitPrice.toFixed(2)}</td>
                        <td className="px-6 py-4 text-right font-bold">${item.total.toFixed(2)}</td>
                        <td className="px-6 py-4 text-center">
                          <Button variant="ghost" size="icon" onClick={() => removeItem(idx)} className="h-8 w-8 text-muted-foreground hover:text-red-500">
                            <Trash2 size={14} />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Payments and Totals */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="rounded-[15px] border-border shadow-sm h-full">
            <CardHeader className="py-4 px-6 border-b border-border bg-muted/20">
              <h3 className="font-bold text-foreground">Formas de Pago</h3>
            </CardHeader>
            <CardContent className="p-6">
              <div className="flex gap-2 mb-6">
                <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                  <SelectTrigger className="flex-1 rounded-xl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Efectivo">Efectivo</SelectItem>
                    <SelectItem value="Transferencia">Transferencia</SelectItem>
                    <SelectItem value="Tarjeta Crédito">Tarjeta Crédito</SelectItem>
                    <SelectItem value="Tarjeta Débito">Tarjeta Débito</SelectItem>
                    <SelectItem value="Cheque">Cheque</SelectItem>
                    <SelectItem value="Depósito">Depósito</SelectItem>
                  </SelectContent>
                </Select>
                <Input 
                  type="number" 
                  placeholder="0.00" 
                  value={paymentAmount}
                  onChange={e => setPaymentAmount(e.target.value)}
                  className="w-32 rounded-xl"
                  onKeyDown={e => ['e', 'E', '+', '-'].includes(e.key) && e.preventDefault()}
                />
                <Button onClick={addPayment} variant="outline" className="rounded-xl px-4">
                  <Plus size={16} />
                </Button>
              </div>

              <div className="space-y-2">
                {payments.map((p, idx) => (
                  <div key={idx} className="flex justify-between items-center p-3 rounded-xl border border-border bg-muted/20">
                    <span className="font-medium">{p.method}</span>
                    <div className="flex items-center gap-4">
                      <span className="font-bold">${p.amount.toFixed(2)}</span>
                      <Button variant="ghost" size="icon" onClick={() => removePayment(idx)} className="h-6 w-6 text-muted-foreground hover:text-red-500">
                        <Trash2 size={14} />
                      </Button>
                    </div>
                  </div>
                ))}
                {payments.length === 0 && (
                  <div className="text-center py-6 text-muted-foreground text-sm">
                    No se han registrado pagos
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-[15px] border-border shadow-sm h-full bg-[#0b4182] text-white dark:bg-[#1e293b]">
            <CardContent className="p-8 flex flex-col justify-between h-full">
              <div className="space-y-4 text-blue-100 dark:text-blue-200">
                <div className="flex justify-between text-lg">
                  <span>Subtotal:</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-lg">
                  <span>IVA 15%:</span>
                  <span>${iva.toFixed(2)}</span>
                </div>
                <div className="border-t border-blue-400/30 my-4"></div>
                <div className="flex justify-between text-3xl font-bold text-white">
                  <span>TOTAL:</span>
                  <span>${total.toFixed(2)}</span>
                </div>
                
                <div className="flex justify-between text-lg mt-8 text-blue-200 dark:text-[#60a5fa]">
                  <span>Pagado:</span>
                  <span>${totalPagado.toFixed(2)}</span>
                </div>
                <div className={`flex justify-between text-xl font-bold p-3 rounded-xl ${saldoRestante > 0.01 ? 'bg-amber-500/20 text-amber-200' : 'bg-green-500/20 text-green-300'}`}>
                  <span>Saldo Restante:</span>
                  <span>${Math.max(0, saldoRestante).toFixed(2)}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Floating Action Bar */}
      <div className="fixed bottom-0 left-0 right-0 lg:left-[280px] bg-card border-t border-border p-4 shadow-[0_-4px_20px_rgba(0,0,0,0.05)] z-30">
        <div className="max-w-[1200px] mx-auto flex justify-end gap-4">
          <Button variant="outline" onClick={resetAll} className="btn-cancel rounded-xl px-8 h-12">
            Cancelar
          </Button>
          {type === "FACTURA" ? (
            <Button 
              onClick={handleAprobar} 
              disabled={isAprobarDisabled || createFacturaMutation.isPending}
              className="btn-factu rounded-xl px-12 h-12 text-lg font-bold"
            >
              {createFacturaMutation.isPending ? "Procesando..." : "Aprobar (F12)"}
            </Button>
          ) : (
            <Button 
              onClick={handleAprobar} 
              disabled={isAprobarDisabled || createFacturaMutation.isPending || !originalInvoiceNumber}
              className="bg-amber-600 hover:bg-amber-700 text-white rounded-xl px-12 h-12 text-lg font-bold"
            >
              Anular (Crear NC)
            </Button>
          )}
        </div>
      </div>

      {/* New Client Modal inside Factura */}
      <Dialog open={isNewClientModalOpen} onOpenChange={setIsNewClientModalOpen}>
        <DialogContent className="sm:max-w-[500px] rounded-[15px]">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">Crear Cliente Rápido</DialogTitle>
          </DialogHeader>
          <form onSubmit={onSaveNewClient} className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Identificación</Label>
              <Input value={clientSearchedId} readOnly disabled className="bg-muted" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Nombres</Label>
                <Input value={ncFirstName} onChange={e => setNcFirstName(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label>Apellidos</Label>
                <Input value={ncLastName} onChange={e => setNcLastName(e.target.value)} required />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Dirección</Label>
              <Input value={ncAddress} onChange={e => setNcAddress(e.target.value)} required />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Teléfono</Label>
                <Input value={ncPhone} onChange={e => setNcPhone(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input type="email" value={ncEmail} onChange={e => setNcEmail(e.target.value)} required />
              </div>
            </div>
            <DialogFooter className="pt-4">
              <Button type="button" onClick={() => setIsNewClientModalOpen(false)} className="btn-cancel rounded-xl">Cancelar</Button>
              <Button type="submit" disabled={createClientMutation.isPending} className="btn-factu rounded-xl">Guardar y Usar</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}

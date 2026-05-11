import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useListClientes, useCreateCliente, useUpdateCliente, useDeleteCliente, getListClientesQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Users, Plus, Search, Edit2, Trash2, Mail, Phone } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Label } from "@/components/ui/label";

export default function Clientes() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const limit = 5;
  
  const queryClient = useQueryClient();
  const { data, isLoading } = useListClientes({ params: { search, page, limit } });
  
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  
  const [selectedCliente, setSelectedCliente] = useState<any>(null);
  
  // Form states
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [identification, setIdentification] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");

  const createMutation = useCreateCliente({
    mutation: {
      onSuccess: () => {
        setIsNewModalOpen(false);
        queryClient.invalidateQueries({ queryKey: getListClientesQueryKey() });
        resetForm();
      }
    }
  });

  const updateMutation = useUpdateCliente({
    mutation: {
      onSuccess: () => {
        setIsEditModalOpen(false);
        queryClient.invalidateQueries({ queryKey: getListClientesQueryKey() });
      }
    }
  });

  const deleteMutation = useDeleteCliente({
    mutation: {
      onSuccess: () => {
        setIsDeleteModalOpen(false);
        queryClient.invalidateQueries({ queryKey: getListClientesQueryKey() });
      }
    }
  });

  const resetForm = () => {
    setFirstName("");
    setLastName("");
    setIdentification("");
    setAddress("");
    setPhone("");
    setEmail("");
  };

  const handleEdit = (cliente: any) => {
    setSelectedCliente(cliente);
    setFirstName(cliente.firstName);
    setLastName(cliente.lastName);
    setIdentification(cliente.identification);
    setAddress(cliente.address);
    setPhone(cliente.phone);
    setEmail(cliente.email);
    setIsEditModalOpen(true);
  };

  const handleDelete = (cliente: any) => {
    setSelectedCliente(cliente);
    setIsDeleteModalOpen(true);
  };

  const onSaveNew = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate({ data: { firstName, lastName, identification, address, phone, email } });
  };

  const onSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedCliente) {
      updateMutation.mutate({ id: selectedCliente.id, data: { firstName, lastName, address, phone, email } });
    }
  };

  const confirmDelete = () => {
    if (selectedCliente) {
      deleteMutation.mutate({ id: selectedCliente.id });
    }
  };

  const getInitials = (f: string, l: string) => `${f?.[0]||''}${l?.[0]||''}`.toUpperCase() || 'C';

  return (
    <AppLayout>
      <div className="flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-[#0b4182] text-white p-2 rounded-xl">
              <Users size={24} />
            </div>
            <h1 className="text-2xl font-bold text-foreground">Directorio de Clientes</h1>
          </div>
          
          <Button onClick={() => { resetForm(); setIsNewModalOpen(true); }} className="btn-factu rounded-xl h-11 px-6">
            <Plus size={18} className="mr-2" /> Nuevo Cliente
          </Button>
        </div>

        <Card className="rounded-[15px] border-border shadow-sm">
          <div className="p-4 border-b border-border flex items-center gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
              <Input 
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                placeholder="Buscar por nombre, identificación..." 
                className="pl-10 rounded-xl"
              />
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-muted/30 text-muted-foreground">
                <tr>
                  <th className="px-6 py-4 font-medium">Cliente</th>
                  <th className="px-6 py-4 font-medium">Identificación</th>
                  <th className="px-6 py-4 font-medium">Contacto</th>
                  <th className="px-6 py-4 font-medium">Última Compra</th>
                  <th className="px-6 py-4 font-medium text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {isLoading ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-muted-foreground">Cargando clientes...</td>
                  </tr>
                ) : data?.data?.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-muted-foreground">No se encontraron clientes.</td>
                  </tr>
                ) : (
                  data?.data?.map((cliente: any) => (
                    <tr key={cliente.id} className="hover:bg-muted/30 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-9 w-9 bg-[#0b4182] text-white">
                            <AvatarFallback className="bg-[#0b4182] text-white">{getInitials(cliente.firstName, cliente.lastName)}</AvatarFallback>
                          </Avatar>
                          <span className="font-semibold text-foreground">{cliente.firstName} {cliente.lastName}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-muted-foreground">{cliente.identification}</td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col gap-1 text-muted-foreground">
                          <div className="flex items-center gap-2"><Phone size={14} /> {cliente.phone}</div>
                          <div className="flex items-center gap-2"><Mail size={14} /> {cliente.email}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        {cliente.lastPurchase ? (
                          <span className="inline-flex px-2 py-1 bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400 rounded-md text-xs font-medium border border-blue-100 dark:border-blue-900/50">
                            {new Date(cliente.lastPurchase).toLocaleDateString()}
                          </span>
                        ) : (
                          <span className="text-muted-foreground text-xs">-</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex justify-end gap-2">
                          <Button variant="ghost" size="icon" onClick={() => handleEdit(cliente)} className="text-muted-foreground hover:text-[#0b4182]">
                            <Edit2 size={16} />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => handleDelete(cliente)} className="text-muted-foreground hover:text-red-500">
                            <Trash2 size={16} />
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

        {/* New Client Modal */}
        <Dialog open={isNewModalOpen} onOpenChange={setIsNewModalOpen}>
          <DialogContent className="sm:max-w-[500px] rounded-[15px]">
            <DialogHeader>
              <DialogTitle className="text-xl font-bold">Nuevo Cliente</DialogTitle>
            </DialogHeader>
            <form onSubmit={onSaveNew} className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Nombres</Label>
                  <Input value={firstName} onChange={e => setFirstName(e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <Label>Apellidos</Label>
                  <Input value={lastName} onChange={e => setLastName(e.target.value)} required />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Identificación (10 o 13 dígitos)</Label>
                <Input value={identification} onChange={e => setIdentification(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label>Dirección</Label>
                <Input value={address} onChange={e => setAddress(e.target.value)} required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Teléfono</Label>
                  <Input value={phone} onChange={e => setPhone(e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <Label>Email</Label>
                  <Input type="email" value={email} onChange={e => setEmail(e.target.value)} required />
                </div>
              </div>
              <DialogFooter className="pt-4">
                <Button type="button" onClick={() => setIsNewModalOpen(false)} className="btn-cancel rounded-xl">Cancelar</Button>
                <Button type="submit" disabled={createMutation.isPending} className="btn-factu rounded-xl">Guardar y Usar</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        {/* Edit Client Modal */}
        <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
          <DialogContent className="sm:max-w-[500px] rounded-[15px]">
            <DialogHeader>
              <DialogTitle className="text-xl font-bold">Editar Cliente</DialogTitle>
            </DialogHeader>
            <form onSubmit={onSaveEdit} className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Nombres</Label>
                  <Input value={firstName} onChange={e => setFirstName(e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <Label>Apellidos</Label>
                  <Input value={lastName} onChange={e => setLastName(e.target.value)} required />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Identificación (Solo lectura)</Label>
                <Input value={identification} readOnly disabled className="bg-muted" />
              </div>
              <div className="space-y-2">
                <Label>Dirección</Label>
                <Input value={address} onChange={e => setAddress(e.target.value)} required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Teléfono</Label>
                  <Input value={phone} onChange={e => setPhone(e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <Label>Email</Label>
                  <Input type="email" value={email} onChange={e => setEmail(e.target.value)} required />
                </div>
              </div>
              <DialogFooter className="pt-4">
                <Button type="button" onClick={() => setIsEditModalOpen(false)} className="btn-cancel rounded-xl">Cancelar</Button>
                <Button type="submit" disabled={updateMutation.isPending} className="btn-factu rounded-xl">Guardar Cambios</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        {/* Delete Modal */}
        <Dialog open={isDeleteModalOpen} onOpenChange={setIsDeleteModalOpen}>
          <DialogContent className="sm:max-w-[400px] rounded-[15px]">
            <DialogHeader>
              <DialogTitle className="text-xl font-bold">Eliminar Cliente</DialogTitle>
            </DialogHeader>
            <div className="py-4">
              <p className="text-muted-foreground">¿Está seguro que desea eliminar a {selectedCliente?.firstName} {selectedCliente?.lastName}? Esta acción no se puede deshacer.</p>
            </div>
            <DialogFooter>
              <Button type="button" onClick={() => setIsDeleteModalOpen(false)} className="btn-cancel rounded-xl">Cancelar</Button>
              <Button type="button" onClick={confirmDelete} disabled={deleteMutation.isPending} className="btn-confirm-delete rounded-xl">Sí, eliminar</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </AppLayout>
  );
}

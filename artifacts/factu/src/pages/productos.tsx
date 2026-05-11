import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useListProductos, useCreateProducto, useUpdateProducto, useDeleteProducto, getListProductosQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Package, Plus, Search, Edit2, Trash2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";

const CATEGORIES = ["ALL", "VUE", "ALO", "TRA", "TOU", "PAQ", "CRU", "SEG", "ADM"];

const CATEGORY_COLORS: Record<string, string> = {
  VUE: "#0b4182",
  ALO: "#15803d",
  TRA: "#92400e",
  PAQ: "#6d28d9",
  CRU: "#0e7490",
  SEG: "#b45309",
  TOU: "#065f46",
  ADM: "#991b1b"
};

export default function Productos() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("ALL");
  const [page, setPage] = useState(1);
  const limit = 10;
  
  const queryClient = useQueryClient();
  const { data, isLoading } = useListProductos({ params: { search, category: category === "ALL" ? undefined : category, page, limit } });
  
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  
  const [selectedProducto, setSelectedProducto] = useState<any>(null);
  
  const [code, setCode] = useState("");
  const [cat, setCat] = useState("VUE");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");

  const createMutation = useCreateProducto({
    mutation: {
      onSuccess: () => {
        setIsNewModalOpen(false);
        queryClient.invalidateQueries({ queryKey: getListProductosQueryKey() });
        resetForm();
      }
    }
  });

  const updateMutation = useUpdateProducto({
    mutation: {
      onSuccess: () => {
        setIsEditModalOpen(false);
        queryClient.invalidateQueries({ queryKey: getListProductosQueryKey() });
      }
    }
  });

  const deleteMutation = useDeleteProducto({
    mutation: {
      onSuccess: () => {
        setIsDeleteModalOpen(false);
        queryClient.invalidateQueries({ queryKey: getListProductosQueryKey() });
      }
    }
  });

  const resetForm = () => {
    setCode("");
    setCat("VUE");
    setDescription("");
    setPrice("");
  };

  const handleEdit = (prod: any) => {
    setSelectedProducto(prod);
    setCode(prod.code);
    setCat(prod.category);
    setDescription(prod.description);
    setPrice(prod.price.toString());
    setIsEditModalOpen(true);
  };

  const handleDelete = (prod: any) => {
    setSelectedProducto(prod);
    setIsDeleteModalOpen(true);
  };

  const onSaveNew = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate({ data: { category: cat, code: code || undefined, description, price: Number(price) } });
  };

  const onSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedProducto) {
      updateMutation.mutate({ id: selectedProducto.id, data: { description, price: Number(price) } });
    }
  };

  const confirmDelete = () => {
    if (selectedProducto) {
      deleteMutation.mutate({ id: selectedProducto.id });
    }
  };

  return (
    <AppLayout>
      <div className="flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-[#0b4182] text-white p-2 rounded-xl">
              <Package size={24} />
            </div>
            <h1 className="text-2xl font-bold text-foreground">Inventario Comercial</h1>
          </div>
          
          <Button onClick={() => { resetForm(); setIsNewModalOpen(true); }} className="btn-factu rounded-xl h-11 px-6">
            <Plus size={18} className="mr-2" /> Añadir Producto
          </Button>
        </div>

        <Card className="rounded-[15px] border-border shadow-sm">
          <div className="p-4 border-b border-border flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
              <Input 
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                placeholder="Buscar productos..." 
                className="pl-10 rounded-xl"
              />
            </div>
            <div className="flex gap-2 overflow-x-auto pb-2 sm:pb-0">
              {CATEGORIES.map(c => (
                <button
                  key={c}
                  onClick={() => { setCategory(c); setPage(1); }}
                  className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-colors ${
                    category === c 
                      ? 'bg-[#0b4182] text-white' 
                      : 'bg-muted text-muted-foreground hover:bg-muted/80'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-muted/30 text-muted-foreground">
                <tr>
                  <th className="px-6 py-4 font-medium">Código</th>
                  <th className="px-6 py-4 font-medium">Descripción</th>
                  <th className="px-6 py-4 font-medium">Precio Unit.</th>
                  <th className="px-6 py-4 font-medium text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {isLoading ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-8 text-center text-muted-foreground">Cargando productos...</td>
                  </tr>
                ) : data?.data?.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-8 text-center text-muted-foreground">No se encontraron productos.</td>
                  </tr>
                ) : (
                  data?.data?.map((prod: any) => (
                    <tr key={prod.id} className="hover:bg-muted/30 transition-colors">
                      <td className="px-6 py-4">
                        <span 
                          className="px-2 py-1 rounded text-white text-xs font-bold"
                          style={{ backgroundColor: CATEGORY_COLORS[prod.category] || "#1e293b" }}
                        >
                          {prod.code}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-medium text-foreground">{prod.description}</td>
                      <td className="px-6 py-4 text-foreground font-semibold">${prod.price.toFixed(2)}</td>
                      <td className="px-6 py-4">
                        <div className="flex justify-end gap-2">
                          <Button variant="ghost" size="icon" onClick={() => handleEdit(prod)} className="text-muted-foreground hover:text-[#0b4182]">
                            <Edit2 size={16} />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => handleDelete(prod)} className="text-muted-foreground hover:text-red-500">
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

        {/* New Product Modal */}
        <Dialog open={isNewModalOpen} onOpenChange={setIsNewModalOpen}>
          <DialogContent className="sm:max-w-[425px] rounded-[15px]">
            <DialogHeader>
              <DialogTitle className="text-xl font-bold">Añadir Producto</DialogTitle>
            </DialogHeader>
            <form onSubmit={onSaveNew} className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Categoría</Label>
                  <Select value={cat} onValueChange={setCat}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {CATEGORIES.filter(c => c !== "ALL").map(c => (
                        <SelectItem key={c} value={c}>{c}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Código (Opcional)</Label>
                  <Input value={code} onChange={e => setCode(e.target.value)} placeholder="Auto-generado" />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Descripción</Label>
                <Input value={description} onChange={e => setDescription(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label>Precio Unitario</Label>
                <Input 
                  type="number" 
                  step="0.01" 
                  min="0"
                  value={price} 
                  onChange={e => setPrice(e.target.value)} 
                  required 
                  onKeyDown={e => ['e', 'E', '+', '-'].includes(e.key) && e.preventDefault()}
                />
              </div>
              <DialogFooter className="pt-4">
                <Button type="button" onClick={() => setIsNewModalOpen(false)} className="btn-cancel rounded-xl">Cancelar</Button>
                <Button type="submit" disabled={createMutation.isPending} className="btn-factu rounded-xl">Guardar</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        {/* Edit Product Modal */}
        <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
          <DialogContent className="sm:max-w-[425px] rounded-[15px] p-0 overflow-hidden">
            <div className="bg-gradient-to-r from-[#0b4182] to-[#1d4ed8] p-6 text-white">
              <DialogHeader>
                <DialogTitle className="text-xl font-bold text-white">Editar Producto</DialogTitle>
              </DialogHeader>
            </div>
            <form onSubmit={onSaveEdit} className="space-y-4 p-6">
              <div className="space-y-2">
                <Label>Código</Label>
                <Input value={code} readOnly disabled className="bg-muted" />
              </div>
              <div className="space-y-2">
                <Label>Descripción</Label>
                <Input value={description} onChange={e => setDescription(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label>Precio Unitario</Label>
                <Input 
                  type="number" 
                  step="0.01" 
                  min="0"
                  value={price} 
                  onChange={e => setPrice(e.target.value)} 
                  required 
                  onKeyDown={e => ['e', 'E', '+', '-'].includes(e.key) && e.preventDefault()}
                />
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
              <DialogTitle className="text-xl font-bold">Eliminar Producto</DialogTitle>
            </DialogHeader>
            <div className="py-4">
              <p className="text-muted-foreground">¿Está seguro que desea eliminar "{selectedProducto?.description}"?</p>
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

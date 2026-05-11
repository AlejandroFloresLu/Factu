import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { UploadCloud, FileSpreadsheet, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function CargaMasiva() {
  const [isDragging, setIsDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [imported, setImported] = useState(false);

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const onDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      setFile(e.dataTransfer.files[0]);
    }
  };

  const handleImport = () => {
    setTimeout(() => {
      setImported(true);
      setFile(null);
    }, 1000);
  };

  return (
    <AppLayout>
      <div className="flex flex-col gap-6 max-w-4xl mx-auto">
        <div className="flex items-center gap-3">
          <div className="bg-[#0b4182] text-white p-2 rounded-xl">
            <UploadCloud size={24} />
          </div>
          <h1 className="text-2xl font-bold text-foreground">Carga Masiva</h1>
        </div>

        <Card className="rounded-[15px] border-border shadow-sm">
          <CardContent className="p-8">
            {imported ? (
              <div className="text-center py-12">
                <CheckCircle2 size={64} className="text-green-500 mx-auto mb-4" />
                <h2 className="text-2xl font-bold text-foreground mb-2">¡Importación Exitosa!</h2>
                <p className="text-muted-foreground mb-6">Los datos han sido procesados y cargados en el sistema.</p>
                <Button onClick={() => setImported(false)} className="btn-factu rounded-xl">Cargar otro archivo</Button>
              </div>
            ) : (
              <>
                <div 
                  onDragOver={onDragOver}
                  onDragLeave={onDragLeave}
                  onDrop={onDrop}
                  className={`border-2 border-dashed rounded-2xl p-12 text-center transition-all ${
                    isDragging 
                      ? 'border-[#0b4182] bg-blue-50/50 scale-[1.02] dark:bg-[#0b4182]/10' 
                      : 'border-border bg-muted/10'
                  }`}
                >
                  <FileSpreadsheet size={48} className="mx-auto mb-4 text-muted-foreground opacity-50" />
                  <h3 className="text-lg font-semibold text-foreground mb-2">Arrastra tu archivo CSV o XLSX aquí</h3>
                  <p className="text-muted-foreground text-sm mb-6">O haz clic para seleccionar desde tu ordenador</p>
                  
                  <input 
                    type="file" 
                    id="file-upload" 
                    className="hidden" 
                    accept=".csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
                    onChange={(e) => e.target.files && setFile(e.target.files[0])}
                  />
                  <label htmlFor="file-upload">
                    <Button asChild variant="outline" className="rounded-xl cursor-pointer">
                      <span>Examinar archivos</span>
                    </Button>
                  </label>
                </div>

                {file && (
                  <div className="mt-8 border border-border rounded-xl p-4 flex items-center justify-between bg-muted/30">
                    <div className="flex items-center gap-3">
                      <FileSpreadsheet size={24} className="text-[#0b4182]" />
                      <div>
                        <p className="font-medium text-foreground">{file.name}</p>
                        <p className="text-xs text-muted-foreground">{(file.size / 1024).toFixed(2)} KB</p>
                      </div>
                    </div>
                    <Button onClick={handleImport} className="btn-factu rounded-xl">
                      Confirmar e Importar
                    </Button>
                  </div>
                )}
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}

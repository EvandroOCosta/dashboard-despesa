import { useState, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Upload, AlertCircle, CheckCircle, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

interface CSVUploadProps {
  onDataLoaded: (data: any[]) => void;
}

export function CSVUpload({ onDataLoaded }: CSVUploadProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const parseCSV = (text: string) => {
    const lines = text.trim().split('\n');
    if (lines.length < 2) {
      throw new Error('Arquivo CSV vazio ou inválido');
    }

    // Detectar delimitador (vírgula ou ponto-e-vírgula)
    const firstLine = lines[0];
    const delimiter = firstLine.includes(';') ? ';' : ',';

    // Parse header
    const headers = firstLine.split(delimiter).map(h => h.trim().replace(/"/g, ''));

    // Validar colunas obrigatórias
    const requiredColumns = ['Documento', 'Baixa', 'Nome Fornecedor', 'Valor Pago'];
    const hasRequiredColumns = requiredColumns.every(col => 
      headers.some(h => h.toLowerCase().includes(col.toLowerCase()))
    );

    if (!hasRequiredColumns) {
      throw new Error(`Arquivo deve conter as colunas: ${requiredColumns.join(', ')}`);
    }

    // Parse rows
    const data = [];
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;

      const values = line.split(delimiter).map(v => v.trim().replace(/"/g, ''));
      const row: any = {};

      headers.forEach((header, index) => {
        row[header] = values[index] || '';
      });

      data.push(row);
    }

    if (data.length === 0) {
      throw new Error('Nenhum dado encontrado no arquivo');
    }

    return data;
  };

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validar tipo de arquivo
    if (!file.name.endsWith('.csv')) {
      toast.error('Por favor, selecione um arquivo CSV válido');
      setUploadStatus('error');
      return;
    }

    setIsLoading(true);
    setUploadStatus('idle');

    try {
      const text = await file.text();
      const parsedData = parseCSV(text);

      setFileName(file.name);
      setUploadStatus('success');
      onDataLoaded(parsedData);

      toast.success(`Arquivo carregado com sucesso! ${parsedData.length} registros importados.`);

      // Reset input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (error) {
      console.error('Erro ao processar arquivo:', error);
      setUploadStatus('error');
      toast.error(`Erro ao processar arquivo: ${error instanceof Error ? error.message : 'Erro desconhecido'}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <Card className="shadow-sm border-l-4 border-l-primary bg-gradient-to-r from-card to-muted/30">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Upload className="h-5 w-5" />
          Carregar Nova Base de Dados
        </CardTitle>
        <CardDescription>
          Importe um arquivo CSV para atualizar os dados do dashboard em tempo real
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Upload Area */}
          <div
            onClick={handleClick}
            className="border-2 border-dashed border-border rounded-lg p-8 text-center cursor-pointer hover:border-primary hover:bg-primary/5 transition-all"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv"
              onChange={handleFileSelect}
              disabled={isLoading}
              className="hidden"
            />

            {isLoading ? (
              <div className="flex flex-col items-center gap-2">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <p className="text-sm text-muted-foreground">Processando arquivo...</p>
              </div>
            ) : uploadStatus === 'success' && fileName ? (
              <div className="flex flex-col items-center gap-2">
                <CheckCircle className="h-8 w-8 text-green-500" />
                <p className="text-sm font-medium text-foreground">{fileName}</p>
                <p className="text-xs text-muted-foreground">Arquivo carregado com sucesso</p>
              </div>
            ) : uploadStatus === 'error' ? (
              <div className="flex flex-col items-center gap-2">
                <AlertCircle className="h-8 w-8 text-destructive" />
                <p className="text-sm text-destructive">Erro ao carregar arquivo</p>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2">
                <Upload className="h-8 w-8 text-muted-foreground" />
                <p className="text-sm font-medium text-foreground">
                  Clique para selecionar ou arraste um arquivo CSV
                </p>
                <p className="text-xs text-muted-foreground">
                  Colunas obrigatórias: Documento, Baixa, Nome Fornecedor, Valor Pago
                </p>
              </div>
            )}
          </div>

          {/* Button */}
          <Button
            onClick={handleClick}
            disabled={isLoading}
            className="w-full"
            variant="outline"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Processando...
              </>
            ) : (
              <>
                <Upload className="h-4 w-4 mr-2" />
                Selecionar Arquivo CSV
              </>
            )}
          </Button>

          {/* Info */}
          <div className="bg-muted/50 rounded-lg p-3 text-xs text-muted-foreground space-y-1">
            <p className="font-medium text-foreground">Formato esperado:</p>
            <ul className="list-disc list-inside space-y-0.5">
              <li>Arquivo CSV com delimitador de vírgula (,) ou ponto-e-vírgula (;)</li>
              <li>Colunas: Documento, Baixa, Nome Fornecedor, Valor Pago</li>
              <li>Codificação: UTF-8 ou Latin-1</li>
            </ul>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

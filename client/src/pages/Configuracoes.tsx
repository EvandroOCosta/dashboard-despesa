import { useState, useEffect } from 'react';
import { useData } from '@/contexts/DataContext';
import { DashboardLayout } from '@/components/DashboardLayout';
import { CSVUpload } from '@/components/CSVUpload';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { processUploadedCSV, loadSupplierClassifications } from '@/lib/data';
import { AlertCircle, Download } from 'lucide-react';
import { toast } from 'sonner';

export default function Configuracoes() {
  const { updateExpenses } = useData();
  const [uploadedData, setUploadedData] = useState<any[] | null>(null);
  const [recordCount, setRecordCount] = useState(0);

  useEffect(() => {
    loadSupplierClassifications();
  }, []);

  const handleDataLoaded = async (csvData: any[]) => {
    try {
      // Processar dados do CSV
      const processedData = processUploadedCSV(csvData);
      setUploadedData(processedData);
      setRecordCount(processedData.length);

      // Atualizar dados no contexto global - isso vai disparar atualizações em tempo real
      updateExpenses(processedData);

      // Salvar no localStorage para persistir durante a sessão
      localStorage.setItem('uploadedExpenses', JSON.stringify(processedData));

      // Disparar evento customizado para atualizar outras páginas
      window.dispatchEvent(
        new CustomEvent('dataUpdated', { detail: { expenses: processedData } })
      );
      
      toast.success(`${processedData.length} registros carregados! Os gráficos foram atualizados automaticamente.`);
    } catch (error) {
      console.error('Erro ao processar dados:', error);
      toast.error('Erro ao processar dados do arquivo');
    }
  };

  const handleDownloadTemplate = () => {
    const template = `Documento,Baixa,Nome Fornecedor,Valor Pago
000000010524,01/01/2024,PERFIL X CONSTRUTORA SA,1575.25
000000010755,01/01/2024,C V C LIMA DISTRIBUIDORA,592.35
000000031098,02/01/2024,RECEITA FEDERAL,1373.71`;

    const blob = new Blob([template], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', 'template_despesas.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast.success('Template baixado com sucesso!');
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Configurações</h1>
          <p className="text-muted-foreground mt-2">
            Gerencie seus dados e configurações do dashboard.
          </p>
        </div>

        {/* Upload Section */}
        <CSVUpload onDataLoaded={handleDataLoaded} />

        {/* Status Section */}
        {uploadedData && (
          <Card className="shadow-sm border-l-4 border-l-green-500 bg-gradient-to-r from-green-50/50 to-transparent">
            <CardHeader>
              <CardTitle className="text-green-700">Dados Carregados com Sucesso</CardTitle>
              <CardDescription>
                Os dados foram processados e estão sendo utilizados no dashboard
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-3">
                <div className="bg-card rounded-lg p-4">
                  <p className="text-sm text-muted-foreground">Total de Registros</p>
                  <p className="text-2xl font-bold text-foreground">{recordCount.toLocaleString('pt-BR')}</p>
                </div>
                <div className="bg-card rounded-lg p-4">
                  <p className="text-sm text-muted-foreground">Status</p>
                  <p className="text-2xl font-bold text-green-600">Ativo</p>
                </div>
                <div className="bg-card rounded-lg p-4">
                  <p className="text-sm text-muted-foreground">Persistência</p>
                  <p className="text-2xl font-bold text-foreground">Sessão</p>
                </div>
              </div>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 flex gap-3">
                <AlertCircle className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-blue-800">
                  <p className="font-medium">Nota:</p>
                  <p>Os dados carregados são mantidos apenas durante esta sessão. Ao recarregar a página, os dados originais serão restaurados.</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Help Section */}
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle>Formato de Arquivo</CardTitle>
            <CardDescription>
              Instruções para preparar seu arquivo CSV
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div>
                <h4 className="font-semibold text-foreground mb-2">Colunas Obrigatórias:</h4>
                <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                  <li><strong>Documento:</strong> Número do documento/nota fiscal</li>
                  <li><strong>Baixa:</strong> Data de pagamento (formato: DD/MM/YYYY)</li>
                  <li><strong>Nome Fornecedor:</strong> Nome completo do fornecedor</li>
                  <li><strong>Valor Pago:</strong> Valor em reais (use vírgula como separador decimal)</li>
                </ul>
              </div>

              <div>
                <h4 className="font-semibold text-foreground mb-2">Características do Arquivo:</h4>
                <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                  <li>Delimitador: Vírgula (,) ou Ponto-e-vírgula (;)</li>
                  <li>Codificação: UTF-8 ou Latin-1</li>
                  <li>Extensão: .csv</li>
                  <li>Primeira linha: Nomes das colunas</li>
                </ul>
              </div>

              <div>
                <h4 className="font-semibold text-foreground mb-2">Exemplo:</h4>
                <div className="bg-muted rounded-lg p-3 text-xs font-mono overflow-x-auto">
                  <pre>{`Documento,Baixa,Nome Fornecedor,Valor Pago
000000010524,01/01/2024,PERFIL X CONSTRUTORA SA,1575.25
000000010755,01/01/2024,C V C LIMA DISTRIBUIDORA,592.35
000000031098,02/01/2024,RECEITA FEDERAL,1373.71`}</pre>
                </div>
              </div>
            </div>

            <Button onClick={handleDownloadTemplate} className="w-full" variant="outline">
              <Download className="h-4 w-4 mr-2" />
              Baixar Template de Exemplo
            </Button>
          </CardContent>
        </Card>

        {/* Info Section */}
        <Card className="shadow-sm bg-muted/50">
          <CardHeader>
            <CardTitle>Informações Importantes</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-muted-foreground">
            <p>
              • Os dados carregados são processados localmente no seu navegador
            </p>
            <p>
              • Nenhum dado é enviado para servidores externos
            </p>
            <p>
              • Os dados são mantidos apenas durante a sessão atual
            </p>
            <p>
              • Para usar dados permanentemente, considere fazer upgrade para a versão com backend
            </p>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}

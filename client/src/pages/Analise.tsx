import { useEffect, useState } from 'react';
import { useData } from '@/contexts/DataContext';
import { DashboardLayout } from '@/components/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { 
  formatCurrency, 
  formatNumber, 
  Expense,
  loadSupplierClassifications
} from '@/lib/data';
import { Loader2 } from 'lucide-react';
import { 
  BarChart, Bar, Cell, Tooltip, ResponsiveContainer, XAxis, YAxis, CartesianGrid,
  ScatterChart, Scatter
} from 'recharts';

export default function Analise() {
  const { expenses: allExpenses, isLoading } = useData();
  const [topSuppliers, setTopSuppliers] = useState<any[]>([]);
  const [scatterData, setScatterData] = useState<any[]>([]);

  useEffect(() => {
    loadSupplierClassifications();
  }, []);

  useEffect(() => {
    if (!allExpenses || allExpenses.length === 0) return;

    // Calcular top 10 fornecedores
    const supplierMap = new Map<string, { value: number; count: number }>();
    
    allExpenses.forEach(e => {
      const current = supplierMap.get(e.fornecedor) || { value: 0, count: 0 };
      current.value += e.valor;
      current.count += 1;
      supplierMap.set(e.fornecedor, current);
    });

    const sorted = Array.from(supplierMap.entries())
      .map(([name, data]) => ({
        name,
        value: data.value,
        count: data.count
      }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 10);

    setTopSuppliers(sorted);

    // Dados para gráfico de dispersão
    const scatter = Array.from(supplierMap.entries())
      .map(([name, data]) => ({
        x: data.count,
        y: data.value,
        name
      }));

    setScatterData(scatter);
  }, [allExpenses]);

  if (isLoading || topSuppliers.length === 0) {
    return (
      <DashboardLayout>
        <div className="h-[80vh] flex items-center justify-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    );
  }

  const colors = [
    'var(--chart-1)',
    'var(--chart-2)',
    'var(--chart-3)',
    'var(--chart-4)',
    'var(--chart-5)',
    'var(--primary)',
    'var(--secondary)',
    'var(--accent)',
    'var(--muted)',
    'var(--destructive)'
  ];

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Análise Detalhada</h1>
          <p className="text-muted-foreground mt-2">
            Exploração profunda da distribuição de gastos e padrões de despesa.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {/* Top 10 Fornecedores - Barras Horizontais */}
          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle>Top 10 Fornecedores</CardTitle>
              <CardDescription>
                Maiores gastos ordenados decrescente
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[400px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={topSuppliers}
                    layout="vertical"
                    margin={{ top: 5, right: 30, left: 250, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                    <XAxis type="number" stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis dataKey="name" type="category" stroke="var(--muted-foreground)" fontSize={10} tickLine={false} axisLine={false} width={240} />
                    <Tooltip 
                      cursor={{ fill: 'var(--muted)' }}
                      contentStyle={{ 
                        backgroundColor: 'var(--card)', 
                        borderColor: 'var(--border)',
                        borderRadius: 'var(--radius)'
                      }}
                      formatter={(value: number) => formatCurrency(value)}
                    />
                    <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                      {topSuppliers.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Gráfico de Dispersão */}
          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle>Volume vs. Quantidade</CardTitle>
              <CardDescription>
                Relação entre número de documentos e valor total
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[400px]">
                <ResponsiveContainer width="100%" height="100%">
                  <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                    <XAxis 
                      dataKey="x" 
                      name="Quantidade de Documentos" 
                      stroke="var(--muted-foreground)" 
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis 
                      dataKey="y" 
                      name="Valor Total" 
                      stroke="var(--muted-foreground)" 
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(value) => `R$ ${(value / 1000000).toFixed(0)}M`}
                    />
                    <Tooltip 
                      cursor={{ strokeDasharray: '3 3' }}
                      contentStyle={{ 
                        backgroundColor: 'var(--card)', 
                        borderColor: 'var(--border)',
                        borderRadius: 'var(--radius)'
                      }}
                      formatter={(value: number, name: string) => {
                        if (name === 'y') return [formatCurrency(value), 'Valor'];
                        return [value, 'Documentos'];
                      }}
                    />
                    <Scatter name="Fornecedores" data={scatterData} fill="var(--primary)" />
                  </ScatterChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabela de Detalhes */}
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle>Detalhamento dos Top 10</CardTitle>
            <CardDescription>
              Análise completa dos maiores fornecedores
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-border bg-muted/50">
                  <tr>
                    <th className="text-left py-3 px-4 font-semibold text-foreground">Posição</th>
                    <th className="text-left py-3 px-4 font-semibold text-foreground">Fornecedor</th>
                    <th className="text-right py-3 px-4 font-semibold text-foreground">Total</th>
                    <th className="text-right py-3 px-4 font-semibold text-foreground">Documentos</th>
                    <th className="text-right py-3 px-4 font-semibold text-foreground">Ticket Médio</th>
                    <th className="text-right py-3 px-4 font-semibold text-foreground">% do Total</th>
                  </tr>
                </thead>
                <tbody>
                  {topSuppliers.map((supplier, index) => {
                    const totalExpenses = topSuppliers.reduce((acc, s) => acc + s.value, 0);
                    const percentage = ((supplier.value / totalExpenses) * 100).toFixed(1);
                    const avgTicket = supplier.value / supplier.count;
                    
                    return (
                      <tr key={supplier.name} className="border-b border-border hover:bg-muted/50 transition-colors">
                        <td className="py-3 px-4 font-bold text-foreground">{index + 1}º</td>
                        <td className="py-3 px-4 text-foreground">{supplier.name}</td>
                        <td className="text-right py-3 px-4 font-semibold text-foreground">
                          {formatCurrency(supplier.value)}
                        </td>
                        <td className="text-right py-3 px-4 text-foreground">
                          {formatNumber(supplier.count)}
                        </td>
                        <td className="text-right py-3 px-4 text-foreground">
                          {formatCurrency(avgTicket)}
                        </td>
                        <td className="text-right py-3 px-4 text-muted-foreground">
                          {percentage}%
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}

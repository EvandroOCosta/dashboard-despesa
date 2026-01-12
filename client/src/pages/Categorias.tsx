import { useEffect, useState } from 'react';
import { useData } from '@/contexts/DataContext';
import { DashboardLayout } from '@/components/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { 
  fetchAndProcessData, 
  formatCurrency, 
  formatNumber, 
  Expense,
  loadSupplierClassifications,
  calculateCategoryMetrics,
  CategoryMetrics
} from '@/lib/data';
import { Loader2 } from 'lucide-react';
import { 
  BarChart, Bar, Cell, Tooltip, ResponsiveContainer, Legend, XAxis, YAxis, CartesianGrid,
  PieChart, Pie, LineChart, Line
} from 'recharts';

export default function Categorias() {
  const { expenses: allExpenses, isLoading } = useData();
  const [categoryMetrics, setCategoryMetrics] = useState<CategoryMetrics[]>([]);

  useEffect(() => {
    loadSupplierClassifications();
  }, []);

  useEffect(() => {
    if (!allExpenses || allExpenses.length === 0) return;
    
    const metrics = calculateCategoryMetrics(allExpenses);
    setCategoryMetrics(metrics);
  }, [allExpenses]);

  if (isLoading || categoryMetrics.length === 0) {
    return (
      <DashboardLayout>
        <div className="h-[80vh] flex items-center justify-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    );
  }

  // Preparar dados para gráficos
  const barData = categoryMetrics.map(m => ({
    name: m.category,
    value: m.totalValue,
    documents: m.totalDocuments,
    suppliers: m.supplierCount
  }));

  const pieData = categoryMetrics.map(m => ({
    name: m.category,
    value: m.totalValue
  }));

  // Cores para as categorias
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
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Análise por Categoria</h1>
          <p className="text-muted-foreground mt-2">
            Classificação automática de fornecedores por grupos de despesa utilizando ML.
          </p>
        </div>

        {/* Tabela de Categorias */}
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle>Resumo por Categoria</CardTitle>
            <CardDescription>
              Métricas consolidadas de cada grupo de fornecedores
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-border bg-muted/50">
                  <tr>
                    <th className="text-left py-3 px-4 font-semibold text-foreground">Categoria</th>
                    <th className="text-right py-3 px-4 font-semibold text-foreground">Total de Despesas</th>
                    <th className="text-right py-3 px-4 font-semibold text-foreground">% do Total</th>
                    <th className="text-right py-3 px-4 font-semibold text-foreground">Documentos</th>
                    <th className="text-right py-3 px-4 font-semibold text-foreground">Fornecedores</th>
                    <th className="text-right py-3 px-4 font-semibold text-foreground">Ticket Médio</th>
                  </tr>
                </thead>
                <tbody>
                  {categoryMetrics.map((metric, index) => {
                    const totalExpenses = categoryMetrics.reduce((acc, m) => acc + m.totalValue, 0);
                    const percentage = ((metric.totalValue / totalExpenses) * 100).toFixed(1);
                    
                    return (
                      <tr key={metric.category} className="border-b border-border hover:bg-muted/50 transition-colors">
                        <td className="py-3 px-4 font-medium text-foreground">
                          <div className="flex items-center gap-2">
                            <div 
                              className="w-3 h-3 rounded-full" 
                              style={{ backgroundColor: colors[index % colors.length] }}
                            />
                            {metric.category}
                          </div>
                        </td>
                        <td className="text-right py-3 px-4 text-foreground font-semibold">
                          {formatCurrency(metric.totalValue)}
                        </td>
                        <td className="text-right py-3 px-4 text-muted-foreground">
                          {percentage}%
                        </td>
                        <td className="text-right py-3 px-4 text-foreground">
                          {formatNumber(metric.totalDocuments)}
                        </td>
                        <td className="text-right py-3 px-4 text-foreground">
                          {formatNumber(metric.supplierCount)}
                        </td>
                        <td className="text-right py-3 px-4 text-foreground font-medium">
                          {formatCurrency(metric.averageTicket)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Gráficos */}
        <div className="grid gap-4 md:grid-cols-2">
          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle>Distribuição por Categoria</CardTitle>
              <CardDescription>
                Proporção de gastos em cada grupo
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      formatter={(value: number) => formatCurrency(value as number)}
                      contentStyle={{ 
                        backgroundColor: 'var(--card)', 
                        borderColor: 'var(--border)',
                        borderRadius: 'var(--radius)'
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle>Valor Total por Categoria</CardTitle>
              <CardDescription>
                Comparação de despesas entre grupos
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={barData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                    <XAxis 
                      dataKey="name" 
                      stroke="var(--muted-foreground)" 
                      fontSize={10} 
                      tickLine={false} 
                      axisLine={false}
                      angle={-45}
                      textAnchor="end"
                      height={80}
                    />
                    <YAxis 
                      stroke="var(--muted-foreground)" 
                      fontSize={12} 
                      tickLine={false} 
                      axisLine={false}
                      tickFormatter={(value) => `R$ ${(value / 1000000).toFixed(0)}M`}
                    />
                    <Tooltip 
                      cursor={{ fill: 'var(--muted)' }}
                      contentStyle={{ 
                        backgroundColor: 'var(--card)', 
                        borderColor: 'var(--border)',
                        borderRadius: 'var(--radius)'
                      }}
                      formatter={(value: number) => [formatCurrency(value), 'Total']}
                    />
                    <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                      {barData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Comparação de Métricas */}
        <div className="grid gap-4 md:grid-cols-3">
          {categoryMetrics.slice(0, 3).map((metric, index) => (
            <Card key={metric.category} className="shadow-sm border-l-4" style={{ borderLeftColor: colors[index % colors.length] }}>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">{metric.category}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div>
                  <p className="text-xs text-muted-foreground">Total de Despesas</p>
                  <p className="text-2xl font-bold text-foreground">{formatCurrency(metric.totalValue)}</p>
                </div>
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-border">
                  <div>
                    <p className="text-xs text-muted-foreground">Documentos</p>
                    <p className="text-lg font-semibold text-foreground">{formatNumber(metric.totalDocuments)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Fornecedores</p>
                    <p className="text-lg font-semibold text-foreground">{formatNumber(metric.supplierCount)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}

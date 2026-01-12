import { useEffect, useState } from 'react';
import { useData } from '@/contexts/DataContext';
import { DashboardLayout } from '@/components/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { 
  formatCurrency, 
  formatNumber, 
  DashboardMetrics, 
  Expense,
  filterExpenses,
  calculateFilteredMetrics,
  getUniqueYears,
  getUniqueMonths,
  getUniqueSuppliers,
  FilterOptions,
  loadSupplierClassifications
} from '@/lib/data';
import { Loader2, TrendingUp, Users, FileText, DollarSign, RotateCcw } from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  BarChart, Bar, Cell, PieChart, Pie
} from 'recharts';

export default function Home() {
  const { expenses: allExpenses, isLoading } = useData();
  const [data, setData] = useState<DashboardMetrics | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Filter states
  const [filters, setFilters] = useState<FilterOptions>({});
  const [years, setYears] = useState<string[]>([]);
  const [months, setMonths] = useState<string[]>([]);
  const [suppliers, setSuppliers] = useState<string[]>([]);

  // Carregar classificações
  useEffect(() => {
    loadSupplierClassifications();
  }, []);

  // Atualizar dados quando expenses mudam
  useEffect(() => {
    if (!allExpenses || allExpenses.length === 0) return;

    try {
      const filteredData = filterExpenses(allExpenses, filters);
      const metrics = calculateFilteredMetrics(filteredData);
      setData(metrics);
      setYears(getUniqueYears(allExpenses));
      setSuppliers(getUniqueSuppliers(allExpenses));
      setMonths(getUniqueMonths(allExpenses, filters.year));
      setError(null);
    } catch (err) {
      console.error(err);
      setError('Erro ao processar dados.');
    }
  }, [allExpenses, filters]);

  if (isLoading || !data) {
    return (
      <DashboardLayout>
        <div className="h-[80vh] flex items-center justify-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout>
        <div className="h-[80vh] flex items-center justify-center">
          <div className="text-center">
            <p className="text-destructive text-lg font-semibold">{error}</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const handleFilterChange = (key: string, value: string | undefined) => {
    setFilters(prev => ({
      ...prev,
      [key]: value === 'Todos os anos' || value === 'Todos os meses' || value === 'Todos os fornecedores' ? undefined : value
    }));
  };

  const handleClearFilters = () => {
    setFilters({});
  };

  const { 
    totalExpenses, 
    totalDocuments, 
    averageTicket, 
    monthlyExpenses, 
    topSuppliers, 
    yearlyDistribution 
  } = data;

  const colors = ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)', 'var(--chart-4)', 'var(--chart-5)'];

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Visão Geral - Despesas</h1>
          <p className="text-muted-foreground mt-2">
            Acompanhamento consolidado das despesas e pagamentos a fornecedores.
          </p>
        </div>

        {/* Filters */}
        <Card className="shadow-sm border-l-4 border-l-primary">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Filtros</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col md:flex-row gap-3 items-end">
              <div className="flex-1">
                <label className="text-sm font-medium text-muted-foreground mb-1 block">Ano</label>
                <Select value={filters.year || 'Todos os anos'} onValueChange={(v) => handleFilterChange('year', v)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Todos os anos">Todos os anos</SelectItem>
                    {years.map(year => (
                      <SelectItem key={year} value={year}>{year}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex-1">
                <label className="text-sm font-medium text-muted-foreground mb-1 block">Mês</label>
                <Select value={filters.month || 'Todos os meses'} onValueChange={(v) => handleFilterChange('month', v)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Todos os meses">Todos os meses</SelectItem>
                    {months.map(month => (
                      <SelectItem key={month} value={month}>{month}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex-1">
                <label className="text-sm font-medium text-muted-foreground mb-1 block">Fornecedor</label>
                <Select value={filters.supplier || 'Todos os fornecedores'} onValueChange={(v) => handleFilterChange('supplier', v)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Todos os fornecedores">Todos os fornecedores</SelectItem>
                    {suppliers.map(supplier => (
                      <SelectItem key={supplier} value={supplier}>{supplier}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <Button
                onClick={handleClearFilters}
                variant="outline"
                size="sm"
                className="gap-2"
              >
                <RotateCcw className="h-4 w-4" />
                Limpar Filtros
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* KPIs */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card className="shadow-sm border-l-4 border-l-blue-500">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <DollarSign className="h-4 w-4" />
                Total de Despesas
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">{formatCurrency(totalExpenses)}</div>
              <p className="text-xs text-muted-foreground mt-1">Valor acumulado no período</p>
            </CardContent>
          </Card>

          <Card className="shadow-sm border-l-4 border-l-cyan-500">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Users className="h-4 w-4" />
                Fornecedores Ativos
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">{suppliers.length}</div>
              <p className="text-xs text-muted-foreground mt-1">Base total de parceiros</p>
            </CardContent>
          </Card>

          <Card className="shadow-sm border-l-4 border-l-purple-500">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <FileText className="h-4 w-4" />
                Documentos Processados
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">{formatNumber(totalDocuments)}</div>
              <p className="text-xs text-muted-foreground mt-1">Notas e faturas lançadas</p>
            </CardContent>
          </Card>

          <Card className="shadow-sm border-l-4 border-l-orange-500">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <TrendingUp className="h-4 w-4" />
                Ticket Médio
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">{formatCurrency(averageTicket)}</div>
              <p className="text-xs text-muted-foreground mt-1">Média por documento</p>
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid gap-4 md:grid-cols-2">
          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle>Evolução Mensal de Despesas</CardTitle>
              <CardDescription>Histórico de pagamentos mês a mês</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={monthlyExpenses} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="var(--primary)" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                    <XAxis dataKey="month" stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
                    <Tooltip 
                      cursor={{ fill: 'var(--muted)' }}
                      contentStyle={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)', borderRadius: 'var(--radius)' }}
                      formatter={(value: number) => formatCurrency(value)}
                    />
                    <Area type="monotone" dataKey="value" stroke="var(--primary)" strokeWidth={2} fillOpacity={1} fill="url(#colorValue)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle>Distribuição Anual</CardTitle>
              <CardDescription>Volume financeiro por ano</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={yearlyDistribution} margin={{ top: 20, right: 30, left: 20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                    <XAxis dataKey="year" stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `R$ ${(value / 1000000).toFixed(0)}M`} />
                    <Tooltip 
                      cursor={{ fill: 'var(--muted)' }}
                      contentStyle={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)', borderRadius: 'var(--radius)' }}
                      formatter={(value: number) => formatCurrency(value)}
                    />
                    <Bar dataKey="value" radius={[4, 4, 0, 0]} fill="var(--primary)" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Top Suppliers */}
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle>Top 10 Fornecedores</CardTitle>
            <CardDescription>Maiores despesas por fornecedor</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {topSuppliers.slice(0, 10).map((supplier, index) => (
                <div key={supplier.name} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                  <div className="flex items-center gap-3 flex-1">
                    <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-sm font-semibold text-primary">
                      {index + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-foreground truncate">{supplier.name}</p>
                      <p className="text-xs text-muted-foreground">{formatNumber(supplier.count)} documentos</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-foreground">{formatCurrency(supplier.value)}</p>
                    <p className="text-xs text-muted-foreground">{((supplier.value / totalExpenses) * 100).toFixed(1)}%</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}

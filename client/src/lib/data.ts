import Papa from 'papaparse';
import { parse, format, isValid } from 'date-fns';

export interface Expense {
  id: string;
  documento: string;
  data: Date;
  fornecedor: string;
  valor: number;
}

export interface DashboardMetrics {
  totalExpenses: number;
  totalSuppliers: number;
  totalDocuments: number;
  averageTicket: number;
  monthlyExpenses: { name: string; value: number; count: number; date: Date }[];
  topSuppliers: { name: string; value: number; count: number }[];
  yearlyDistribution: { name: string; value: number }[];
}

export const fetchAndProcessData = async (): Promise<{ expenses: Expense[]; metrics: DashboardMetrics }> => {
  return new Promise((resolve, reject) => {
    Papa.parse('/data/despesas.csv', {
      download: true,
      header: false, // O arquivo não tem header padrão, vamos assumir as colunas baseadas na análise
      skipEmptyLines: true,
      complete: (results) => {
        try {
          const rawData = results.data as string[][];
          
          // Mapear dados brutos para objetos tipados
          // Colunas baseadas na análise: 0: Documento, 1: Data, 2: Fornecedor, 3: Valor
          const expenses: Expense[] = rawData
            .map((row, index) => {
              if (row.length < 4) return null;
              
              // Tentar parsear a data (formato dd-mm-yyyy)
              let date: Date;
              try {
                date = parse(row[1], 'dd-MM-yyyy', new Date());
                if (!isValid(date)) return null;
              } catch {
                return null;
              }

              return {
                id: `${index}`,
                documento: row[0],
                data: date,
                fornecedor: row[2],
                valor: parseFloat(row[3]) || 0
              };
            })
            .filter((item): item is Expense => item !== null);

          // Calcular métricas
          const totalExpenses = expenses.reduce((acc, curr) => acc + curr.valor, 0);
          const uniqueSuppliers = new Set(expenses.map(e => e.fornecedor)).size;
          const totalDocuments = expenses.length;
          const averageTicket = totalExpenses / totalDocuments;

          // Agrupamento por Mês (para gráfico de linha)
          const monthlyMap = new Map<string, { value: number; count: number; date: Date }>();
          expenses.forEach(e => {
            const key = format(e.data, 'yyyy-MM');
            const current = monthlyMap.get(key) || { value: 0, count: 0, date: e.data };
            monthlyMap.set(key, { 
              value: current.value + e.valor, 
              count: current.count + 1,
              date: e.data // Mantém uma data de referência para ordenação
            });
          });
          
          const monthlyExpenses = Array.from(monthlyMap.entries())
            .map(([key, val]) => ({
              name: format(val.date, 'MMM/yy'), // Ex: Jan/25
              value: val.value,
              count: val.count,
              date: val.date,
              sortKey: key
            }))
            .sort((a, b) => a.sortKey.localeCompare(b.sortKey))
            .map(({ name, value, count, date }) => ({ name, value, count, date }));

          // Top Fornecedores
          const supplierMap = new Map<string, { value: number; count: number }>();
          expenses.forEach(e => {
            const current = supplierMap.get(e.fornecedor) || { value: 0, count: 0 };
            supplierMap.set(e.fornecedor, { 
              value: current.value + e.valor, 
              count: current.count + 1 
            });
          });

          const topSuppliers = Array.from(supplierMap.entries())
            .map(([name, val]) => ({ name, value: val.value, count: val.count }))
            .sort((a, b) => b.value - a.value)
            .slice(0, 10);

          // Distribuição Anual
          const yearMap = new Map<string, number>();
          expenses.forEach(e => {
            const year = format(e.data, 'yyyy');
            yearMap.set(year, (yearMap.get(year) || 0) + e.valor);
          });

          const yearlyDistribution = Array.from(yearMap.entries())
            .map(([name, value]) => ({ name, value }))
            .sort((a, b) => a.name.localeCompare(b.name));

          resolve({
            expenses,
            metrics: {
              totalExpenses,
              totalSuppliers: uniqueSuppliers,
              totalDocuments,
              averageTicket,
              monthlyExpenses,
              topSuppliers,
              yearlyDistribution
            }
          });
        } catch (error) {
          reject(error);
        }
      },
      error: (error) => {
        reject(error);
      }
    });
  });
};

export const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(value);
};

export const formatNumber = (value: number) => {
  return new Intl.NumberFormat('pt-BR').format(value);
};

export interface FilterOptions {
  year?: string;
  month?: string;
  supplier?: string;
}

export const filterExpenses = (expenses: Expense[], filters: FilterOptions) => {
  return expenses.filter(expense => {
    if (filters.year) {
      const expenseYear = format(expense.data, 'yyyy');
      if (expenseYear !== filters.year) return false;
    }
    
    if (filters.month) {
      const expenseMonth = format(expense.data, 'yyyy-MM');
      if (expenseMonth !== filters.month) return false;
    }
    
    if (filters.supplier) {
      if (expense.fornecedor !== filters.supplier) return false;
    }
    
    return true;
  });
};

export const calculateFilteredMetrics = (expenses: Expense[]): DashboardMetrics => {
  const totalExpenses = expenses.reduce((acc, curr) => acc + curr.valor, 0);
  const uniqueSuppliers = new Set(expenses.map(e => e.fornecedor)).size;
  const totalDocuments = expenses.length;
  const averageTicket = totalDocuments > 0 ? totalExpenses / totalDocuments : 0;

  // Agrupamento por Mês
  const monthlyMap = new Map<string, { value: number; count: number; date: Date }>();
  expenses.forEach(e => {
    const key = format(e.data, 'yyyy-MM');
    const current = monthlyMap.get(key) || { value: 0, count: 0, date: e.data };
    monthlyMap.set(key, { 
      value: current.value + e.valor, 
      count: current.count + 1,
      date: e.data
    });
  });
  
  const monthlyExpenses = Array.from(monthlyMap.entries())
    .map(([key, val]) => ({
      name: format(val.date, 'MMM/yy'),
      value: val.value,
      count: val.count,
      date: val.date,
      sortKey: key
    }))
    .sort((a, b) => a.sortKey.localeCompare(b.sortKey))
    .map(({ name, value, count, date }) => ({ name, value, count, date }));

  // Top Fornecedores
  const supplierMap = new Map<string, { value: number; count: number }>();
  expenses.forEach(e => {
    const current = supplierMap.get(e.fornecedor) || { value: 0, count: 0 };
    supplierMap.set(e.fornecedor, { 
      value: current.value + e.valor, 
      count: current.count + 1 
    });
  });

  const topSuppliers = Array.from(supplierMap.entries())
    .map(([name, val]) => ({ name, value: val.value, count: val.count }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 10);

  // Distribuição Anual
  const yearMap = new Map<string, number>();
  expenses.forEach(e => {
    const year = format(e.data, 'yyyy');
    yearMap.set(year, (yearMap.get(year) || 0) + e.valor);
  });

  const yearlyDistribution = Array.from(yearMap.entries())
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => a.name.localeCompare(b.name));

  return {
    totalExpenses,
    totalSuppliers: uniqueSuppliers,
    totalDocuments,
    averageTicket,
    monthlyExpenses,
    topSuppliers,
    yearlyDistribution
  };
};

export const getUniqueYears = (expenses: Expense[]): string[] => {
  const years = new Set(expenses.map(e => format(e.data, 'yyyy')));
  return Array.from(years).sort().reverse();
};

export const getUniqueMonths = (expenses: Expense[], year?: string): string[] => {
  const filtered = year ? expenses.filter(e => format(e.data, 'yyyy') === year) : expenses;
  const months = new Set(filtered.map(e => format(e.data, 'yyyy-MM')));
  return Array.from(months).sort().reverse();
};

export const getUniqueSuppliers = (expenses: Expense[]): string[] => {
  const suppliers = new Set(expenses.map(e => e.fornecedor));
  return Array.from(suppliers).sort();
};

export interface SupplierClassifications {
  [supplier: string]: string;
}

let supplierClassifications: SupplierClassifications = {};

export const loadSupplierClassifications = async (): Promise<SupplierClassifications> => {
  if (Object.keys(supplierClassifications).length === 0) {
    try {
      const response = await fetch('/supplier_classifications.json');
      supplierClassifications = await response.json();
    } catch (error) {
      console.error('Erro ao carregar classificações de fornecedores:', error);
    }
  }
  return supplierClassifications;
};

export const getSupplierCategory = (supplier: string): string => {
  return supplierClassifications[supplier] || 'Outros';
};

export interface CategoryMetrics {
  category: string;
  totalValue: number;
  totalDocuments: number;
  supplierCount: number;
  averageTicket: number;
}

export const calculateCategoryMetrics = (expenses: Expense[]): CategoryMetrics[] => {
  const categoryMap = new Map<string, { value: number; count: number; suppliers: Set<string> }>();
  
  expenses.forEach(e => {
    const category = getSupplierCategory(e.fornecedor);
    const current = categoryMap.get(category) || { value: 0, count: 0, suppliers: new Set() };
    current.value += e.valor;
    current.count += 1;
    current.suppliers.add(e.fornecedor);
    categoryMap.set(category, current);
  });
  
  return Array.from(categoryMap.entries())
    .map(([category, data]) => ({
      category,
      totalValue: data.value,
      totalDocuments: data.count,
      supplierCount: data.suppliers.size,
      averageTicket: data.value / data.count
    }))
    .sort((a, b) => b.totalValue - a.totalValue);
};

export const processUploadedCSV = (csvData: any[]): Expense[] => {
  return csvData.map((row, index) => {
    // Encontrar as colunas corretas (case-insensitive)
    const documento = Object.entries(row).find(([key]) => key.toLowerCase().includes('documento'))?.[1] || '';
    const baixa = Object.entries(row).find(([key]) => key.toLowerCase().includes('baixa'))?.[1] || '';
    const fornecedor = Object.entries(row).find(([key]) => key.toLowerCase().includes('fornecedor'))?.[1] || '';
    const valorStr = Object.entries(row).find(([key]) => key.toLowerCase().includes('valor'))?.[1] || '0';

    // Converter valor para número
    const valor = parseFloat(
      String(valorStr)
        .replace(/[^0-9,.-]/g, '')
        .replace(/\./g, '')
        .replace(',', '.')
    ) || 0;

    // Converter data
    const dataParts = String(baixa).split('/');
    let data = new Date();
    if (dataParts.length === 3) {
      const [day, month, year] = dataParts;
      data = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
    }

    return {
      id: String(index),
      documento: String(documento),
      data,
      fornecedor: String(fornecedor).trim(),
      valor
    };
  }).filter(e => e.valor > 0); // Filtrar registros com valor inválido
};

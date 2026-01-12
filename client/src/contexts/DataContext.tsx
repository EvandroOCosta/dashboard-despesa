import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Expense, fetchAndProcessData } from '@/lib/data';

interface DataContextType {
  expenses: Expense[];
  isLoading: boolean;
  updateExpenses: (newExpenses: Expense[]) => void;
  resetExpenses: () => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export function DataProvider({ children }: { children: ReactNode }) {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Carregar dados iniciais
  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true);
        
        // Verificar se há dados no localStorage
        const storedExpenses = localStorage.getItem('uploadedExpenses');
        if (storedExpenses) {
          const parsed = JSON.parse(storedExpenses);
          setExpenses(parsed);
        } else {
          // Carregar dados padrão
          const { expenses: defaultExpenses } = await fetchAndProcessData();
          setExpenses(defaultExpenses);
        }
      } catch (error) {
        console.error('Erro ao carregar dados:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, []);

  // Ouvir por atualizações de dados
  useEffect(() => {
    const handleDataUpdate = (event: Event) => {
      const customEvent = event as CustomEvent;
      if (customEvent.detail?.expenses) {
        setExpenses(customEvent.detail.expenses);
      }
    };

    window.addEventListener('dataUpdated', handleDataUpdate);
    return () => window.removeEventListener('dataUpdated', handleDataUpdate);
  }, []);

  const updateExpenses = (newExpenses: Expense[]) => {
    setExpenses(newExpenses);
    localStorage.setItem('uploadedExpenses', JSON.stringify(newExpenses));
  };

  const resetExpenses = async () => {
    try {
      const { expenses: defaultExpenses } = await fetchAndProcessData();
      setExpenses(defaultExpenses);
      localStorage.removeItem('uploadedExpenses');
    } catch (error) {
      console.error('Erro ao resetar dados:', error);
    }
  };

  return (
    <DataContext.Provider value={{ expenses, isLoading, updateExpenses, resetExpenses }}>
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData deve ser usado dentro de DataProvider');
  }
  return context;
}

import { ReactNode } from 'react';
import { Link, useLocation } from 'wouter';
import { LayoutDashboard, PieChart, Table, Settings, Menu, Layers, Sliders } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { cn } from '@/lib/utils';

interface DashboardLayoutProps {
  children: ReactNode;
}

const navItems = [
  { href: '/', label: 'Visão Geral', icon: LayoutDashboard },
  { href: '/analise', label: 'Análise Detalhada', icon: PieChart },
  { href: '/categorias', label: 'Categorias', icon: Layers },
  { href: '/dados', label: 'Base de Dados', icon: Table },
  { href: '/configuracoes', label: 'Configurações', icon: Sliders },
];

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const [location] = useLocation();

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row">
      {/* Mobile Navigation */}
      <div className="md:hidden border-b p-4 flex items-center justify-between bg-card">
        <div className="font-bold text-lg text-primary">FinDash</div>
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon">
              <Menu className="h-6 w-6" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-64 p-0">
            <div className="p-6 border-b">
              <h2 className="font-bold text-xl text-primary">FinDash</h2>
              <p className="text-sm text-muted-foreground">Gestão de Despesas</p>
            </div>
            <nav className="flex flex-col p-4 gap-2">
              {navItems.map((item) => (
                <Link key={item.href} href={item.href}>
                  <Button
                    variant={location === item.href ? 'secondary' : 'ghost'}
                    className="w-full justify-start gap-3"
                  >
                    <item.icon className="h-4 w-4" />
                    {item.label}
                  </Button>
                </Link>
              ))}
            </nav>
          </SheetContent>
        </Sheet>
      </div>

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 flex-col border-r bg-card h-screen sticky top-0">
        <div className="p-6 border-b">
          <h2 className="font-bold text-xl text-primary flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-primary-foreground">
              D
            </div>
            FinDash
          </h2>
          <p className="text-xs text-muted-foreground mt-1">Gestão de Despesas</p>
        </div>
        
        <nav className="flex-1 flex flex-col p-4 gap-2 overflow-y-auto">
          <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 px-4">
            Menu Principal
          </div>
          {navItems.map((item) => (
            <Link key={item.href} href={item.href}>
              <Button
                variant={location === item.href ? 'secondary' : 'ghost'}
                className={cn(
                  "w-full justify-start gap-3 font-medium",
                  location === item.href && "bg-secondary text-secondary-foreground shadow-sm"
                )}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Button>
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t">
          <Button variant="ghost" className="w-full justify-start gap-3 text-muted-foreground">
            <Settings className="h-4 w-4" />
            Configurações
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto bg-muted/20">
        <div className="container py-8">
          {children}
        </div>
      </main>
    </div>
  );
}

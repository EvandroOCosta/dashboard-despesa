import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { DataProvider } from "./contexts/DataContext";
import Home from "./pages/Home";
import Analise from "./pages/Analise";
import Dados from "./pages/Dados";
import Categorias from "./pages/Categorias";
import Configuracoes from "./pages/Configuracoes";


function Router() {
  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path="/analise" component={Analise} />
      <Route path="/categorias" component={Categorias} />
      <Route path="/dados" component={Dados} />
      <Route path="/configuracoes" component={Configuracoes} />
      <Route path={"/404"} component={NotFound} />
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <DataProvider>
        <ThemeProvider defaultTheme="light">
          <TooltipProvider>
            <Toaster />
            <Router />
          </TooltipProvider>
        </ThemeProvider>
      </DataProvider>
    </ErrorBoundary>
  );
}

export default App;

import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";

import { AppSidebar } from "./components/AppSidebar";
import ClientsDogsPage from "./pages/ClientsDogsPage";
import LogActivityPage from "./pages/LogActivityPage";
import InvoicesPage from "./pages/InvoicesPage";
import NotFound from "./pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={ClientsDogsPage} />
      <Route path="/log-activity" component={LogActivityPage} />
      <Route path="/invoices" component={InvoicesPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <SidebarProvider style={{ "--sidebar-width": "16rem" } as React.CSSProperties}>
          <div className="flex h-screen w-full bg-slate-50/50 dark:bg-background overflow-hidden">
            <AppSidebar />
            <div className="flex-1 flex flex-col min-w-0 h-full">
              <header className="flex-none flex items-center p-4 border-b border-border/40 bg-card/60 backdrop-blur-md z-10 sticky top-0">
                <SidebarTrigger className="hover:bg-primary/10 hover:text-primary transition-colors" />
                <div className="ml-4 md:hidden font-display font-bold text-lg">Dog Walker Pro</div>
              </header>
              <main className="flex-1 overflow-y-auto p-4 md:p-8 lg:p-10">
                <Router />
              </main>
            </div>
          </div>
        </SidebarProvider>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;

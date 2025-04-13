import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import NotFound from "@/pages/not-found";
import AuthPage from "@/pages/auth-page";
import Dashboard from "@/pages/dashboard";
import LoanOrigination from "@/pages/loan-origination";
import LoanManagement from "@/pages/loan-management";
import CollateralManagement from "@/pages/collateral-management";
import Pricing from "@/pages/pricing";
import Borrowers from "@/pages/borrowers";
import WarehouseReceipts from "@/pages/warehouse-receipts";
import Disbursements from "@/pages/disbursements";
import Repayments from "@/pages/repayments";
import Reports from "@/pages/reports";
import AuditLogs from "@/pages/audit-logs";
import Settings from "@/pages/settings";
import { ProtectedRoute } from "./lib/protected-route";
import { AuthProvider } from "./hooks/use-auth";

function Router() {
  return (
    <Switch>
      {/* Public routes */}
      <Route path="/auth" component={AuthPage} />
      
      {/* Protected routes */}
      <ProtectedRoute path="/" component={Dashboard} />
      <ProtectedRoute path="/loan-origination" component={LoanOrigination} />
      <ProtectedRoute path="/loan-management" component={LoanManagement} />
      <ProtectedRoute path="/collateral-management" component={CollateralManagement} />
      <ProtectedRoute path="/pricing" component={Pricing} />
      <ProtectedRoute path="/borrowers" component={Borrowers} />
      <ProtectedRoute path="/warehouse-receipts" component={WarehouseReceipts} />
      <ProtectedRoute path="/disbursements" component={Disbursements} />
      <ProtectedRoute path="/repayments" component={Repayments} />
      <ProtectedRoute path="/reports" component={Reports} />
      <ProtectedRoute path="/audit-logs" component={AuditLogs} />
      <ProtectedRoute path="/settings" component={Settings} />
      
      {/* Fallback to 404 */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Router />
        <Toaster />
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;

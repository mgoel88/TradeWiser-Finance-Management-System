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
import LendingPartners from "@/pages/lending-partners";
import CoLendingArrangements from "@/pages/co-lending-arrangements";
import { ProtectedRoute } from "./lib/protected-route";
import { AuthProvider } from "./hooks/use-auth";

function Router() {
  return (
    <Switch>
      {/* Public routes */}
      <Route path="/auth" component={AuthPage} />
      
      {/* Protected routes with role-based access */}
      <ProtectedRoute path="/" component={Dashboard} />
      
      {/* Loan officer+ can access loan origination */}
      <ProtectedRoute path="/loan-origination" component={LoanOrigination} requiredRole="loan_officer" />
      
      {/* Loan officer+ can access loan management */}
      <ProtectedRoute path="/loan-management" component={LoanManagement} requiredRole="loan_officer" />
      
      {/* Underwriter+ can access collateral management */}
      <ProtectedRoute path="/collateral-management" component={CollateralManagement} requiredRole="underwriter" />
      
      {/* Underwriter+ can access pricing */}
      <ProtectedRoute path="/pricing" component={Pricing} requiredRole="underwriter" />
      
      {/* Loan officer+ can see borrowers */}
      <ProtectedRoute path="/borrowers" component={Borrowers} requiredRole="loan_officer" />
      
      {/* Underwriter+ can see warehouse receipts */}
      <ProtectedRoute path="/warehouse-receipts" component={WarehouseReceipts} requiredRole="underwriter" />
      
      {/* Loan officer+ can handle disbursements */}
      <ProtectedRoute path="/disbursements" component={Disbursements} requiredRole="loan_officer" />
      
      {/* Loan officer+ can handle repayments */}
      <ProtectedRoute path="/repayments" component={Repayments} requiredRole="loan_officer" />
      
      {/* Admin and underwriter can access reports */}
      <ProtectedRoute path="/reports" component={Reports} requiredRole="underwriter" />
      
      {/* Only admin can access audit logs */}
      <ProtectedRoute path="/audit-logs" component={AuditLogs} requiredRole="admin" />
      
      {/* Only admin can access settings */}
      <ProtectedRoute path="/settings" component={Settings} requiredRole="admin" />
      
      {/* Only admin can manage lending partners */}
      <ProtectedRoute path="/lending-partners" component={LendingPartners} requiredRole="admin" />
      
      {/* Only admin and treasury can manage co-lending arrangements */}
      <ProtectedRoute path="/co-lending-arrangements" component={CoLendingArrangements} requiredRole="admin" />
      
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

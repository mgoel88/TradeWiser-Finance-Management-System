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
import WarehouseReceipts from "@/pages/warehouse-receipts-new";
import Disbursements from "@/pages/disbursements";
import Repayments from "@/pages/repayments";
import Reports from "@/pages/reports";
import AuditLogs from "@/pages/audit-logs";
import Settings from "@/pages/settings";
import LendingPartners from "@/pages/lending-partners";
import CoLendingArrangements from "@/pages/co-lending-arrangements";
import WebhookManagement from "@/pages/webhook-management";
import RegulatoryCompliance from "@/pages/regulatory-compliance";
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
      
      {/* Reports - Access for admin, underwriter, loan_officer, operations */}
      <ProtectedRoute path="/reports" component={Reports} requiredRole="loan_officer" />
      
      {/* Audit logs - Admin and compliance_officer only */}
      <ProtectedRoute path="/audit-logs" component={AuditLogs} requiredRole="compliance_officer" />
      
      {/* Settings - Admin only */}
      <ProtectedRoute path="/settings" component={Settings} requiredRole="admin" />
      
      {/* Lending partners - Admin and treasury */}
      <ProtectedRoute path="/lending-partners" component={LendingPartners} requiredRole="treasury" />
      
      {/* Co-lending arrangements - Admin, treasury, and risk_manager */}
      <ProtectedRoute path="/co-lending-arrangements" component={CoLendingArrangements} requiredRole="treasury" />
      
      {/* Webhook management - Admin only */}
      <ProtectedRoute path="/webhook-management" component={WebhookManagement} requiredRole="admin" />
      
      {/* Regulatory compliance - Admin and compliance_officer only */}
      <ProtectedRoute path="/regulatory-compliance" component={RegulatoryCompliance} requiredRole="compliance_officer" />
      
      {/* These sections will be implemented later */}
      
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

import { useAuth } from "@/hooks/use-auth";
import { Loader2 } from "lucide-react";
import { Redirect, Route } from "wouter";
import { AlertTriangle } from "lucide-react";

// Define the role levels for access control
const roleHierarchy = {
  admin: 6,             // Highest access level
  compliance_officer: 5,
  treasury: 4,
  underwriter: 3, 
  loan_officer: 2,
  borrower: 1           // Lowest access level
};

type UserRole = keyof typeof roleHierarchy;

// Check if user has required role level
function hasRequiredRole(userRole: string, requiredRole?: UserRole): boolean {
  // If no required role, any authenticated user can access
  if (!requiredRole) return true;
  
  // Get the user's role level
  const userRoleLevel = roleHierarchy[userRole as UserRole] || 0;
  
  // Get the required role level
  const requiredRoleLevel = roleHierarchy[requiredRole];
  
  // User can access if their role level is >= required level
  return userRoleLevel >= requiredRoleLevel;
}

export function ProtectedRoute({
  path,
  component: Component,
  requiredRole,
}: {
  path: string;
  component: () => React.JSX.Element;
  requiredRole?: UserRole;
}) {
  const { user, isLoading, logoutMutation } = useAuth();

  // Show loading screen while checking authentication
  if (isLoading) {
    return (
      <Route path={path}>
        <div className="flex items-center justify-center min-h-screen bg-neutral-50">
          <Loader2 className="h-8 w-8 animate-spin text-primary-500" />
        </div>
      </Route>
    );
  }

  // Redirect to auth page if not logged in
  if (!user) {
    return (
      <Route path={path}>
        <Redirect to="/auth" />
      </Route>
    );
  }

  // Check role-based access if required
  if (requiredRole && !hasRequiredRole(user.role, requiredRole)) {
    return (
      <Route path={path}>
        <div className="flex flex-col items-center justify-center min-h-screen bg-neutral-50">
          <AlertTriangle className="h-12 w-12 text-red-500 mb-4" />
          <h1 className="text-2xl font-bold text-gray-800 mb-2">Access Denied</h1>
          <p className="text-gray-600 mb-6">You don't have permission to access this page.</p>
          <div className="flex space-x-4">
            <button 
              onClick={() => window.location.href = '/'}
              className="px-4 py-2 bg-primary-600 text-white rounded hover:bg-primary-700"
            >
              Go to Dashboard
            </button>
            <button 
              onClick={() => logoutMutation.mutate()}
              className="px-4 py-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300"
            >
              Logout
            </button>
          </div>
        </div>
      </Route>
    );
  }

  // User is authenticated and has required role, render the component
  return <Route path={path} component={Component} />;
}

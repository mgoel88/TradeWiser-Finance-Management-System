import { Link } from 'wouter';

type SidebarProps = {
  className?: string;
  onLogout: () => void;
  userInitials: string;
  userName: string;
  userRole: string;
  currentPath: string;
  onNavigate?: () => void;
};

const Sidebar = ({ 
  className = '', 
  onLogout, 
  userInitials,
  userName,
  userRole,
  currentPath,
  onNavigate 
}: SidebarProps) => {
  
  // Role-based access control for navigation
  const roleLevel = {
    admin: 4,
    underwriter: 3,
    loan_officer: 2,
    borrower: 1,
  }[userRole as string] || 0;
  
  // Navigation items with icon names and paths and required role level
  const mainNavItems = [
    { name: 'Dashboard', icon: 'dashboard', path: '/', minRoleLevel: 1 },
    { name: 'Loan Origination', icon: 'account_balance_wallet', path: '/loan-origination', minRoleLevel: 2 },
    { name: 'Loan Management', icon: 'description', path: '/loan-management', minRoleLevel: 2 },
    { name: 'Collateral Management', icon: 'inventory_2', path: '/collateral-management', minRoleLevel: 3 },
    { name: 'Pricing & MTM', icon: 'price_change', path: '/pricing', minRoleLevel: 3 },
  ].filter(item => roleLevel >= item.minRoleLevel);

  const operationsNavItems = [
    { name: 'Borrowers', icon: 'people', path: '/borrowers', minRoleLevel: 2 },
    { name: 'Warehouse Receipts', icon: 'warehouse', path: '/warehouse-receipts', minRoleLevel: 3 },
    { name: 'Disbursements', icon: 'payments', path: '/disbursements', minRoleLevel: 2 },
    { name: 'Repayments', icon: 'receipt_long', path: '/repayments', minRoleLevel: 2 },
  ].filter(item => roleLevel >= item.minRoleLevel);

  const financeNavItems = [
    { name: 'Lending Partners', icon: 'handshake', path: '/lending-partners', minRoleLevel: 4 },
    { name: 'Co-Lending Arrangements', icon: 'groups', path: '/co-lending-arrangements', minRoleLevel: 4 },
  ].filter(item => roleLevel >= item.minRoleLevel);

  const complianceNavItems = [
    { name: 'Reports', icon: 'summarize', path: '/reports', minRoleLevel: 3 },
    { name: 'Audit Logs', icon: 'fact_check', path: '/audit-logs', minRoleLevel: 4 },
    { name: 'Settings', icon: 'settings', path: '/settings', minRoleLevel: 4 },
  ].filter(item => roleLevel >= item.minRoleLevel);
  
  const integrationsNavItems = [
    { name: 'Webhook Management', icon: 'sync', path: '/webhook-management', minRoleLevel: 4 },
  ].filter(item => roleLevel >= item.minRoleLevel);

  // Check if path is active
  const isActive = (path: string) => {
    if (path === '/' && currentPath === '/') return true;
    if (path !== '/' && currentPath.startsWith(path)) return true;
    return false;
  };

  // Navigation link component
  const NavLink = ({ name, icon, path }: { name: string, icon: string, path: string }) => {
    const active = isActive(path);
    return (
      <Link href={path}>
        <div 
          onClick={onNavigate} 
          className={`flex items-center px-4 py-2 text-primary-100 ${active ? 'bg-primary-700' : 'hover:bg-primary-700'} cursor-pointer`}
        >
          <span className="material-icons mr-3 text-primary-300">{icon}</span>
          {name}
        </div>
      </Link>
    );
  };

  return (
    <aside className={`flex-col w-64 bg-primary-800 text-white ${className}`}>
      <div className="p-4 border-b border-primary-700">
        <h1 className="text-xl font-semibold flex items-center">
          <span className="material-icons mr-2">account_balance</span>
          FinLend Pro
        </h1>
        <p className="text-xs text-primary-100 mt-1">Digital Lending Platform</p>
      </div>
      
      <nav className="flex-1 overflow-y-auto py-4">
        <div className="px-4 mb-2 text-xs font-semibold text-primary-300 uppercase">Main</div>
        {mainNavItems.map((item) => (
          <NavLink key={item.path} name={item.name} icon={item.icon} path={item.path} />
        ))}
        
        {operationsNavItems.length > 0 && (
          <>
            <div className="px-4 mt-6 mb-2 text-xs font-semibold text-primary-300 uppercase">Operations</div>
            {operationsNavItems.map((item) => (
              <NavLink key={item.path} name={item.name} icon={item.icon} path={item.path} />
            ))}
          </>
        )}
        
        {financeNavItems.length > 0 && (
          <>
            <div className="px-4 mt-6 mb-2 text-xs font-semibold text-primary-300 uppercase">Finance</div>
            {financeNavItems.map((item) => (
              <NavLink key={item.path} name={item.name} icon={item.icon} path={item.path} />
            ))}
          </>
        )}
        
        {complianceNavItems.length > 0 && (
          <>
            <div className="px-4 mt-6 mb-2 text-xs font-semibold text-primary-300 uppercase">Compliance</div>
            {complianceNavItems.map((item) => (
              <NavLink key={item.path} name={item.name} icon={item.icon} path={item.path} />
            ))}
          </>
        )}
        
        {integrationsNavItems.length > 0 && (
          <>
            <div className="px-4 mt-6 mb-2 text-xs font-semibold text-primary-300 uppercase">Integrations</div>
            {integrationsNavItems.map((item) => (
              <NavLink key={item.path} name={item.name} icon={item.icon} path={item.path} />
            ))}
          </>
        )}
      </nav>
      
      <div className="p-4 border-t border-primary-700">
        <div className="flex items-center">
          <div className="w-8 h-8 rounded-full bg-primary-600 flex items-center justify-center">
            <span>{userInitials}</span>
          </div>
          <div className="ml-3">
            <p className="text-sm font-medium">{userName}</p>
            <p className="text-xs text-primary-300 capitalize">{userRole}</p>
          </div>
          <button 
            className="ml-auto text-primary-300 hover:text-white"
            onClick={onLogout}
            aria-label="Logout"
          >
            <span className="material-icons">logout</span>
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;

import React, { useState } from 'react';
import Sidebar from './sidebar';
import { useAuth } from '@/hooks/use-auth';
import { useLocation } from 'wouter';
import { Bell, HelpCircle, Search } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';

type MainLayoutProps = {
  children: React.ReactNode;
  title: string;
};

const MainLayout = ({ children, title }: MainLayoutProps) => {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const { user, logoutMutation } = useAuth();
  const [location] = useLocation();

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  const toggleMobileSidebar = () => {
    setMobileSidebarOpen(!mobileSidebarOpen);
  };

  const closeMobileSidebar = () => {
    setMobileSidebarOpen(false);
  };

  // Extract initials from user's full name
  const getInitials = () => {
    if (!user || !user.fullName) return 'U';
    return user.fullName
      .split(' ')
      .map(name => name.charAt(0))
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Desktop Sidebar */}
      <Sidebar 
        className="hidden lg:flex" 
        onLogout={handleLogout}
        userInitials={getInitials()}
        userName={user?.fullName || user?.username || ''}
        userRole={user?.role || ''}
        currentPath={location}
      />

      {/* Mobile Menu Button & Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 bg-primary-800 text-white p-4 flex items-center justify-between z-20">
        <div className="flex items-center">
          <button className="mr-2" onClick={toggleMobileSidebar}>
            <span className="material-icons">menu</span>
          </button>
          <h1 className="text-xl font-semibold">FinLend Pro</h1>
        </div>
        <div className="flex items-center">
          <button className="ml-2">
            <span className="material-icons">notifications</span>
          </button>
          <button className="ml-2 flex items-center" onClick={handleLogout}>
            <span className="material-icons">logout</span>
          </button>
        </div>
      </div>

      {/* Mobile Sidebar */}
      {mobileSidebarOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-50"
          onClick={closeMobileSidebar}
        >
          <div 
            className="w-64 h-full bg-primary-800 text-white overflow-y-auto" 
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 border-b border-primary-700 flex items-center justify-between">
              <h1 className="text-xl font-semibold">FinLend Pro</h1>
              <button onClick={closeMobileSidebar}>
                <span className="material-icons">close</span>
              </button>
            </div>
            <Sidebar 
              className="" 
              onLogout={handleLogout}
              userInitials={getInitials()}
              userName={user?.fullName || user?.username || ''}
              userRole={user?.role || ''}
              currentPath={location}
              onNavigate={closeMobileSidebar}
            />
          </div>
        </div>
      )}
      
      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Navigation Bar */}
        <div className="hidden lg:flex items-center justify-between bg-white border-b border-neutral-200 p-4">
          <div className="flex items-center">
            <h2 className="text-xl font-semibold text-neutral-800">{title}</h2>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 h-4 w-4" />
              <Input 
                type="text" 
                placeholder="Search..." 
                className="pl-10 pr-4 py-2 border border-neutral-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 w-64"
              />
            </div>
            
            <button className="relative p-2 text-neutral-500 hover:bg-neutral-100 rounded-full">
              <Bell className="h-5 w-5" />
              <Badge className="absolute top-0 right-0 h-5 w-5 flex items-center justify-center bg-red-500 text-white p-0">3</Badge>
            </button>
            
            <button className="p-2 text-neutral-500 hover:bg-neutral-100 rounded-full">
              <HelpCircle className="h-5 w-5" />
            </button>
            
            <button 
              onClick={handleLogout}
              className="p-2 text-neutral-500 hover:bg-neutral-100 rounded-full flex items-center"
            >
              <span className="material-icons mr-1">logout</span>
              <span>Logout</span>
            </button>
          </div>
        </div>
        
        {/* Main Content with padding for mobile header */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-6 bg-neutral-50 mt-14 lg:mt-0">
          {children}
        </main>
      </div>
    </div>
  );
};

export default MainLayout;

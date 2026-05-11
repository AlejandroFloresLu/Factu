import React, { useState } from 'react';
import { Link, useLocation } from 'wouter';
import { Calculator, Zap, List, Users, Package, UploadCloud, Menu, Settings, LogOut } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';

export function AppLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { user, logoutUser } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  };

  const navItems = [
    { icon: Zap, label: 'Nueva Factura', href: '/factura', alwaysHighlight: true },
    { icon: List, label: 'Ver Facturas', href: '/facturas' },
    { icon: Users, label: 'Clientes', href: '/clientes' },
    { icon: Package, label: 'Productos', href: '/productos' },
    { icon: UploadCloud, label: 'Carga Masiva', href: '/carga-masiva' },
  ];

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-card border-r border-border">
      <div className="p-6 flex items-center gap-3">
        <div className="bg-[#0b4182] text-white p-2 rounded-lg">
          <Calculator size={24} />
        </div>
        <span className="font-bold text-xl text-foreground">FACTU</span>
      </div>

      <nav className="flex-1 px-4 space-y-2">
        {navItems.map((item) => {
          const isActive = location === item.href;
          const isHighlight = item.alwaysHighlight;
          
          return (
            <Link 
              key={item.href} 
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                isHighlight 
                  ? 'bg-[#eef2ff] border border-[#c7d2fe] text-[#0b4182] font-bold dark:bg-[#1e293b] dark:border-[#3b82f6] dark:text-[#60a5fa]' 
                  : isActive 
                    ? 'bg-muted text-[#0b4182] font-bold dark:text-[#60a5fa]' 
                    : 'text-muted-foreground hover:bg-muted hover:text-[#0b4182] dark:hover:text-[#60a5fa]'
              }`}
              onClick={() => setIsMobileMenuOpen(false)}
            >
              <item.icon size={20} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-border mt-auto">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex items-center gap-3 w-full p-2 hover:bg-muted rounded-xl transition-colors">
              <Avatar className="h-10 w-10 bg-[#0b4182] text-white">
                <AvatarFallback className="bg-[#0b4182] text-white">
                  {user ? getInitials(user.name) : 'U'}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-col items-start flex-1 overflow-hidden">
                <span className="font-bold text-sm text-foreground truncate w-full">{user?.name || 'Usuario'}</span>
                <span className="text-xs text-muted-foreground truncate w-full">{user?.role || 'Admin'}</span>
              </div>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuItem onClick={() => logoutUser()} className="text-destructive cursor-pointer flex items-center gap-2">
              <LogOut size={16} />
              <span>Cerrar Sesión</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-[280px] fixed inset-y-0 z-50">
        <SidebarContent />
      </aside>

      {/* Main Content */}
      <div className="flex-1 lg:pl-[280px] flex flex-col min-h-screen">
        {/* Mobile Topbar */}
        <header className="lg:hidden sticky top-0 z-40 bg-card border-b border-border flex items-center justify-between p-4">
          <div className="flex items-center gap-3">
            <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="text-foreground">
                  <Menu size={24} />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="p-0 w-[280px]">
                <SidebarContent />
              </SheetContent>
            </Sheet>
            <span className="font-bold text-[#0b4182] dark:text-[#60a5fa] text-xl">FACTU</span>
          </div>
          <Button variant="ghost" size="icon" className="text-muted-foreground">
            <Settings size={20} />
          </Button>
        </header>

        <main className="flex-1 p-[0.875rem] lg:p-5">
          {children}
        </main>
      </div>
    </div>
  );
}

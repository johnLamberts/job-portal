// Header.tsx

import React from 'react';
import { SidebarTrigger } from "./ui/sidebar";
import { ModeToggle } from "./mode-toggle";
// Define the props type if you want to customize it
interface HeaderProps {
  title?: string; // Optional title prop
}

const Header: React.FC<HeaderProps> = ({ title }) => {
  return (
    <header className="flex justify-between h-16 shrink-0 items-center gap-2 px-4 border-b border-border">      
        <div className="flex items-center gap-2">
          <SidebarTrigger className="-ml-1" />
          {title && <h1 className="text-xl font-bold">{title}</h1>} {/* Optional title display */}
      
         
      </div>
      <div className="ml-auto">
          <ModeToggle />
        </div>  
      
      
    </header>
  );
};

export default Header;

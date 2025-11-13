import { useState, useEffect } from "react";
import Header from "../shared/Header";
import SideBarNav from "../shared/SideBarNav";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Outlet } from "react-router-dom";
import clsx from "clsx";

const AdminLayout = () => {
  const [isSidebarVisible, setIsSidebarVisible] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const handleResize = () => {
      const isLgDown = window.innerWidth < 768;
      setIsMobile(isLgDown);

      if (isLgDown) {
        setIsSidebarVisible(false);
        console.log("Sidebar hidden (md down)");
      } else {
        setIsSidebarVisible(true);
        console.log("Sidebar visible (md up)");
      }
    };

    handleResize(); // run on mount
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  console.log(isSidebarVisible, !isMobile);
  return (
    <div className="admin-layout h-screen w-full bg-background flex overflow-hidden relative">
      {/* Sidebar */}
      <div className={clsx("sidebar", isSidebarVisible && "open")}>
        <ScrollArea
          className={isSidebarVisible ? "h-screen border-gray-300" : "w-0"}
          viewportRef={null}
        >
          <SideBarNav isOpen={isSidebarVisible} />
        </ScrollArea>
      </div>

      {/* Main Content */}
      <div
        className={clsx(
          "main-content flex flex-col flex-1 h-full",
          isSidebarVisible && !isMobile && "with-sidebar"
        )}
      >
        {/* Header */}
        <header className="header sticky top-0 z-50 w-full">
          <Header
            onToggleSidebar={() => setIsSidebarVisible((prev) => !prev)}
            isSidebarVisible={isSidebarVisible}
          />
        </header>

        {/* Main */}
        <main className="flex-1 overflow-auto sm:px-6 admin__layout">
          <div className="w-full overflow-y-hidden">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;

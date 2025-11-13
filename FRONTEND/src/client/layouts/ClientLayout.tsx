import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "../shared/app-sidebar";
import Header from "../shared/Header";
import { Outlet } from "react-router-dom";

type Props = {};

const ClientLayout = (props: Props) => {
  return (
    <SidebarProvider>
      <div className="flex h-screen w-screen overflow-hidden">
        <div className="h-full">
          <AppSidebar />
        </div>

        <SidebarInset className="flex flex-col flex-1 min-h-0 min-w-0">
          <div className="sticky top-0 z-10">
            <Header />
          </div>

          <div className="flex-1 min-h-0 overflow-auto">
            <Outlet />
          </div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
};

export default ClientLayout;

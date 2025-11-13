import Header from "./Header";
import SideBarNav from "./SideBarNav";
import { ScrollArea } from "../ui/scroll-area";
import { Outlet } from "react-router-dom";

const Layout = () => {
  return (
    <div className="h-screen w-full bg-background flex flex-row">
      <SideBarNav />
      {/* Right Panel */}
      <div className="w-full h-full flex-grow border-none">
        <Header />
        {/* <main className="h-[calc(100vh-63px)] w-full bg-background pl-4 pt-3 "> */}
          <ScrollArea className="h-[calc(100vh-63px)] w-full bg-background border border-border py-4 px-4">
            <Outlet/>
          </ScrollArea>
        {/* </main> */}
      </div>
    </div>
  );
};

export default Layout;

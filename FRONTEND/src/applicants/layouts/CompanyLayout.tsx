import { Outlet } from "react-router-dom";
import useMediaQuery from "@/hooks/use-media-query";
import { ScrollArea } from "@/components/ui/scroll-area";

type Props = {};

const CompanyLayout = (props: Props) => {
  const isDesktop = useMediaQuery("(min-width: 1300px)");
  if (isDesktop)
    return (
      // <div className="h-screen">
      <>
        {/* <Header /> */}
        <ScrollArea className="h-[calc(100vh-129px)]" viewportRef={null}>
          <div className="container mx-auto">
            <main>
              <Outlet />
            </main>
          </div>
        </ScrollArea>
      </>
    );
  return (
    <>
      <ScrollArea className="h-[calc(100vh-390px)]" viewportRef={null}>
        <div className="container mx-auto overflow-auto">
          <main>
            <Outlet />
          </main>
        </div>
      </ScrollArea>
    </>
  );
};

export default CompanyLayout;

import { Outlet } from "react-router-dom";
import ProfileSidebarLayout from "./ProfileSidebarLayout";
import { ScrollArea } from "@/components/ui/scroll-area";

type Props = {};

const ProfileLayout = (props: Props) => {
  return (
    // <div className="h-screen">
    <>
      {/* <Header /> */}
      <div className="h-[calc(100vh-85px)]">
        <div className="container mx-auto">
          <div className="flex flex-col md:grid md:grid-cols-grid-cols-profile-grid gap-2 mt-3">
            {/* This is rendered only in desktop view */}
            <ProfileSidebarLayout />
            <main>
              <Outlet />
            </main>
          </div>
        </div>
      </div>
    </>
  );
};

export default ProfileLayout;

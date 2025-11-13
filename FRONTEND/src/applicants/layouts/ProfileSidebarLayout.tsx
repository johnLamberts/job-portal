import { User, Bolt, FileSliders } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TabsContent } from "@radix-ui/react-tabs";
import { useMediaQuery } from "react-responsive";

type Props = {};

const ProfileSidebarLayout = (props: Props) => {
  const [activeNavItem, setActiveNavItem] = useState("/");
  const navigate = useNavigate();

  const isMediumScreen = useMediaQuery({ minWidth: 768 });

  const location = useLocation();

  useEffect(() => {
    if (location.pathname.includes("/profile")) {
      setActiveNavItem("/profile");
    } else if (location.pathname.includes("/preferences")) {
      setActiveNavItem("/preferences");
    } else if (location.pathname.includes("/settings")) {
      setActiveNavItem("/settings");
    }
  }, [location.pathname]);

  const handleProfileClick = (e: any) => {
    e.preventDefault();
    navigate("/profile");
  };
  const handlePreferenceClick = (e: any) => {
    e.preventDefault();
    navigate("/preferences");
  };
  const handleSettingsClick = (e: any) => {
    e.preventDefault();
    navigate("/settings");
  };

  if (!isMediumScreen)
    return (
      <Tabs>
        <TabsList className="grid grid-cols-3">
          <TabsTrigger
            onClick={handleProfileClick}
            value=""
            data-state={activeNavItem === "/profile" ? "active" : "inactive"}
          >
            My Profile
          </TabsTrigger>
          <TabsTrigger
            onClick={handlePreferenceClick}
            value=""
            data-state={
              activeNavItem === "/preferences" ? "active" : "inactive"
            }
          >
            Work Preferences
          </TabsTrigger>
          <TabsTrigger
            onClick={handleSettingsClick}
            value=""
            data-state={activeNavItem === "/settings" ? "active" : "inactive"}
          >
            Settings
          </TabsTrigger>
        </TabsList>
      </Tabs>
    );

  return (
    <div className="hidden md:block h-[calc(100vh-400px)] bg-background text-foreground ">
      <Link
        to={"/profile"}
        className={`group ${
          activeNavItem === "/profile"
            ? "bg-primary-gradient text-primary-foreground"
            : "text-foreground"
        }  hover:underline transition-colors flex items-center gap-2 px-3 py-3 font-medium rounded`}
      >
        <User
          size={20}
          className={`${
            activeNavItem === "/profile" ? "text-primary-foreground" : ""
          } `}
        />
        My Profile
      </Link>

      <Link
        to={"/preferences"}
        className={`group ${
          activeNavItem === "/preferences"
            ? "bg-primary-gradient text-primary-foreground"
            : "text-foreground"
        }  hover:underline transition-colors flex items-center gap-2 px-3 py-3 font-medium rounded`}
      >
        <FileSliders
          size={20}
          className={`${
            activeNavItem === "/preferences" ? "text-primary-foreground" : ""
          } `}
        />
        My Work Preferences
      </Link>

      <Link
        to={"/settings"}
        className={`group ${
          activeNavItem === "/settings"
            ? "bg-primary-gradient text-primary-foreground"
            : "text-foreground"
        }  hover:underline transition-colors flex items-center gap-2 px-3 py-3 font-medium rounded`}
      >
        <Bolt
          size={20}
          className={`${
            activeNavItem === "/settings" ? "text-primary-foreground" : ""
          } `}
        />
        Settings
      </Link>
    </div>
  );
};

export default ProfileSidebarLayout;

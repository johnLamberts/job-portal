// type Props = {}

import {
  LayoutDashboard,
  ChevronDown,
  Dot,
  Users,
  User,
  Package,
  CircleDollarSign,
  SquareUser,
  Waypoints,
  Megaphone,
  HandCoins,
  FlagTriangleRight,
  Landmark,
  FileLock,
} from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "../ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "../ui/collapsible";
import { ScrollArea } from "../ui/scroll-area";
import { Separator } from "../ui/separator";
import { useEffect, useState } from "react";

const SideBarNav = () => {
  const [activeNavItem, setActiveNavItem] = useState("/");

  const location = useLocation();
  useEffect(() => {
    if (location.pathname === "/") {
      setActiveNavItem("/");
    } else if (location.pathname.startsWith("/client")) {
      setActiveNavItem("/clients");
    } else if (location.pathname.startsWith("/account-verification")) {
      setActiveNavItem("/account-verification");
    }
     else if (location.pathname.startsWith("/applicant")) {
      setActiveNavItem("/applicant");
    } else if (location.pathname.startsWith("/users")) {
      setActiveNavItem("/users");
    } else if (location.pathname.startsWith("/packages-price-master")) {
      setActiveNavItem("/packages-price-master");
    }else if (location.pathname.startsWith("/credit-authorization")) {
      setActiveNavItem("/credit-authorization");
    }    
     else if (location.pathname.startsWith("/payments")) {
      setActiveNavItem("/payments");
    }    
    else if (location.pathname.startsWith("/promos")) {
      setActiveNavItem("/promos");
    } else if (location.pathname.startsWith("/subscription-price-master")) {
      setActiveNavItem("/subscription-price-master");
    } else if (location.pathname.startsWith("/single-purchase-price-master")) {
      setActiveNavItem("/single-purchase-price-master");
    } else if (location.pathname.startsWith("/reported-reviews")) {
      setActiveNavItem("/reported-reviews");
    } else if (location.pathname.startsWith("/price")) {
      setActiveNavItem("/price");
    } else if (location.pathname.startsWith("/announcements")) {
      setActiveNavItem("/announcements");
    } else if (location.pathname.startsWith("/faqs")) {
      setActiveNavItem("/faqs");
    }
    else if (location.pathname.startsWith("/terms-and-condition")) {
      setActiveNavItem("/terms-and-condition");
    }
  }, [location.pathname]);

  return (
    <div className="w-80 h-screen bg-background  text-primary-foreground border-r border-border shadow-sm">
      <div className="mt-4 mb-10 flex justify-center items-center space-x-3">
        <Waypoints size={24} className="text-secondary-foreground" />
        <h3 className="text-secondary-foreground text-2xl font-medium text-center mx-0">
          BJP
        </h3>
      </div>

      {/* <Separator className="my-4"/> */}

      <ScrollArea className="h-[calc(100vh-120px)] pl-4  pr-4">
        <div className="text-foreground">
          <Link
            to={"/"}
            className={`group ${
              activeNavItem === "/" ? "bg-primary text-primary-foreground" : ""
            }text-foreground hover:underline transition-colors flex items-center gap-2 px-3 py-3 font-medium rounded`}
          >
            <LayoutDashboard
              size={20}
          
            />
            Dashboard
          </Link>

          <p className="text-base text-muted-foreground font-medium mt-6 mb-2">
            Profiles
          </p>

          {/* <Collapsible className=" w-full ">
          <CollapsibleTrigger className="group w-full text-foreground hover:text-primary transition-colors flex items-center justify-between px-3 py-3  font-medium rounded [&[data-state=open]>svg]:rotate-180 mb-1">
            <div className="flex gap-2">
              <Users size={20} className="text-primary group-hover:text-primary"/>
              Clients
            </div>

            <ChevronDown
              size={20}
              className="transition-transform duration-200"
            />
          </CollapsibleTrigger>
          <CollapsibleContent>
          <Link to={"/clients"}>
            <Button
                variant="ghost"
                className={`group ${activeNavItem === '/client' ? 'bg-primary text-primary-foreground' : 'text-foreground'} hover:text-primary-foreground hover:underline transition-colors w-full justify-start gap-2 h-10 font-medium rounded`}
              >
                <Dot size={20} className={`${activeNavItem === '/client' ? 'text-primary-foreground' : 'text-primary'} group-hover:text-primary-foreground`}/> Client Accounts
              </Button>
          </Link>
          
          </CollapsibleContent>
        </Collapsible> */}
        </div>

        <Collapsible className=" w-full ">
          <CollapsibleTrigger className="group w-full text-foreground hover:underline transition-colors flex items-center justify-between px-3 py-3  font-medium rounded [&[data-state=open]>svg]:rotate-180 mb-1">
            <div className="flex items-center gap-2">
              <Users
                size={20}                
              />
              Clients
            </div>

            <ChevronDown
              size={20}
              className="transition-transform duration-200"
            />
          </CollapsibleTrigger>
          <CollapsibleContent>
            <Link to={"/clients"}>
              <Button
                variant="ghost"
                className={`group ${
                  activeNavItem === "/clients"
                    ? "bg-primary text-primary-foreground"
                    : ""
                } text-foreground hover:underline transition-colors w-full justify-start gap-2 h-10 font-medium rounded`}
              >
                <Dot
                  size={20}
                  
                />{" "}
                Client Profiles
              </Button>
            </Link>

            <Link to={"/account-verification"}>
              <Button
                variant="ghost"
                className={`group ${
                  activeNavItem === "/account-verification"
                    ? "bg-primary text-primary-foreground"
                    : ""
                } text-foreground hover:underline transition-colors w-full justify-start gap-2 h-10 font-medium rounded`}
              >
                <Dot
                  size={20}                  
                />{" "}
                Account Verification
              </Button>
            </Link>
            
          </CollapsibleContent>
        </Collapsible>
{/* 
        <Link
          to={"/clients"}
          className={`group ${
            activeNavItem === "/clients" ? "bg-primary text-primary-foreground" : ""
          } text-foreground hover:underline transition-colors flex items-center gap-2 px-3 py-3 font-medium rounded`}
        >
          <Users
            size={20}           
          />
          Clients
        </Link> */}

        <Link
          to={"/applicants"}
          className={`group ${
            activeNavItem === "/applicant"
              ? "bg-primary text-primary-foreground"
              : ""
          } text-foreground hover:underline transition-colors flex items-center gap-2 px-3 py-3 font-medium rounded`}
        >
          <User
            size={20}
          
          />
          Applicants
        </Link>

        {/* Manage Nav Section Group  */}
        <p className="text-base text-muted-foreground font-medium mt-6 mb-2">Manage</p>

        {/* <Link
          to={"/packages"}
          className={`group ${activeNavItem === '/package' ? 'bg-primary text-primary-foreground' : ''} text-foreground hover:text-primary-foreground hover:underline flex items-center gap-2 px-3 py-3 font-medium rounded`}
        >
          <Package size={20} className={`${activeNavItem === '/package' ? 'text-primary-foreground' : 'text-primary'} group-hover:text-primary-foreground`}/>
          Package
      </Link> */}
      
      <Link
          to={"/credit-authorization"}
          className={`group ${
            activeNavItem === "/credit-authorization"
              ? "bg-primary text-primary-foreground"
              : ""
          } text-foreground hover:underline transition-colors flex items-center gap-2 px-3 py-3 font-medium rounded`}
        >
          <FileLock
            size={20}
            
          />
          Credit Authorization
        </Link>

        {/* <Link
          to={"/payments"}
          className={`group ${
            activeNavItem === "/payments"
              ? "bg-primary text-primary-foreground"
              : ""
          } text-foreground hover:underline transition-colors flex items-center gap-2 px-3 py-3 font-medium rounded`}
        >
          <Landmark
            size={20}
            
          />
          Payments
        </Link>

        <Link
          to={"/promos"}
          className={`group ${
            activeNavItem === "/promos"
              ? "bg-primary text-primary-foreground"
              : ""
          } text-foreground hover:underline transition-colors flex items-center gap-2 px-3 py-3 font-medium rounded`}
        >
          <HandCoins
            size={20}
          
          />
          Promos
        </Link> */}

        <Collapsible className=" w-full ">
          <CollapsibleTrigger className="group w-full text-foreground hover:underline transition-colors flex items-center justify-between px-3 py-3  font-medium rounded [&[data-state=open]>svg]:rotate-180 mb-1">
            <div className="flex items-center gap-2">
              <CircleDollarSign
                size={20}                
              />
              Base Price Master
            </div>

            <ChevronDown
              size={20}
              className="transition-transform duration-200"
            />
          </CollapsibleTrigger>
          <CollapsibleContent>
            <Link to={"/packages-price-master"}>
              <Button
                variant="ghost"
                className={`group ${
                  activeNavItem === "/packages-price-master"
                    ? "bg-primary text-primary-foreground"
                    : ""
                } text-foreground hover:underline transition-colors w-full justify-start gap-2 h-10 font-medium rounded`}
              >
                <Dot
                  size={20}
                  
                />{" "}
                Package Prices
              </Button>
            </Link>

            <Link to={"/subscription-price-master"}>
              <Button
                variant="ghost"
                className={`group ${
                  activeNavItem === "/subscription-price-master"
                    ? "bg-primary text-primary-foreground"
                    : ""
                } text-foreground hover:underline transition-colors w-full justify-start gap-2 h-10 font-medium rounded`}
              >
                <Dot
                  size={20}                  
                />{" "}
                Subscription Prices
              </Button>
            </Link>

            <Link to={"/single-purchase-price-master"}>
              <Button
                variant="ghost"
                className={`group ${
                  activeNavItem === "/single-purchase-price-master"
                    ? "bg-primary text-primary-foreground"
                    : "text-foreground"
                } hover:text-primary-foreground hover:underline transition-colors w-full justify-start gap-2 h-10 font-medium rounded`}
              >
                <Dot
                  size={20}
                  
                    
                />{" "}
                Single Purchase Prices
              </Button>
            </Link>
          </CollapsibleContent>
        </Collapsible>

        <Link
          to={"/users"}
          className={`group ${
            activeNavItem === "/users"
              ? "bg-primary text-primary-foreground"
              : ""
          } text-foreground hover:underline flex items-center gap-2 px-3 py-3 font-medium rounded`}
        >
          <SquareUser
            size={20}
            
          />
          User Accounts
        </Link>

        <Link
          to={"/reported-reviews"}
          className={`group ${
            activeNavItem === "/reported-reviews"
              ? "bg-primary text-primary-foreground"
              : ""
          } text-foreground hover:underline flex items-center gap-2 px-3 py-3 font-medium rounded`}
        >
          <FlagTriangleRight
            size={20}
            
          />
          Reported Reviews
        </Link>

        {/* <Collapsible className=" w-full ">
          <CollapsibleTrigger className="group w-full text-foreground hover:text-primary transition-colors flex items-center justify-between px-3 py-3  font-medium rounded [&[data-state=open]>svg]:rotate-180 mb-1">
            <div className="flex items-center gap-2">
              <SquareUser size={20} className="text-primary group-hover:text-primary"/>
              User Accounts
            </div>

            <ChevronDown
              size={20}
              className="transition-transform duration-200"
            />
          </CollapsibleTrigger>
          <CollapsibleContent>
            
            <Link to={"/moderators"}>
            <Button
              variant="ghost"
              className={`group ${activeNavItem === '/moderators' ? 'bg-primary text-primary-foreground' : 'text-foreground'} hover:text-primary-foreground hover:underline transition-colors w-full justify-start gap-2 h-10 font-medium rounded`}
            >
              <Dot size={20} className={`${activeNavItem === '/moderators' ? 'text-primary-foreground' : 'text-primary'} group-hover:text-primary-foreground`} /> Manage Moderator Accounts
            </Button>
            </Link>
            
          </CollapsibleContent>
        </Collapsible>       */}

        <Collapsible className=" w-full ">
          <CollapsibleTrigger className="group w-full text-foreground hover:underline transition-colors flex items-center justify-between px-3 py-3  font-medium rounded [&[data-state=open]>svg]:rotate-180 mb-1">
            <div className="flex items-center gap-2">
              <Megaphone
                size={20}                
              />
              Content
            </div>

            <ChevronDown
              size={20}
              className="transition-transform duration-200"
            />
          </CollapsibleTrigger>
          <CollapsibleContent>
            <Link to={"/announcements"}>
              <Button
                variant="ghost"
                className={`group ${
                  activeNavItem === "/announcements"
                    ? "bg-primary text-primary-foreground"
                    : "text-foreground"
                } hover:underline transition-colors w-full justify-start gap-2 h-10 font-medium rounded`}
              >
                <Dot
                  size={20}
                  
                />{" "}
                Announcement
              </Button>
            </Link>

            <Link to={"/faqs"}>
              <Button
                variant="ghost"
                className={`group ${
                  activeNavItem === "/faqs"
                    ? "bg-primary text-primary-foreground"
                    : "text-foreground"
                } hover:underline transition-colors w-full justify-start gap-2 h-10 font-medium rounded`}
              >
                <Dot
                  size={20}
                  
                />{" "}
                FAQ
              </Button>
            </Link>

            <Link to={"/terms-and-condition"}>
              <Button
                variant="ghost"
                className={`group ${
                  activeNavItem === "/terms-and-condition"
                    ? "bg-primary text-primary-foreground"
                    : "text-foreground"
                } hover:underline transition-colors w-full justify-start gap-2 h-10 font-medium rounded`}
              >
                <Dot
                  size={20}
                  
                />{" "}
                Terms and Condition
              </Button>
            </Link>
          </CollapsibleContent>
        </Collapsible>
      </ScrollArea>
    </div>
  );
};

export default SideBarNav;

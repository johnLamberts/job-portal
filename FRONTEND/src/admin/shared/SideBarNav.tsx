import {
  ChevronDown,
  Users,
  Waypoints,
  FileLock,
  PackageOpen,
  MessageCircle,
  LayoutDashboard,
  Receipt,
  CircleDollarSign,
  UserCog,
  Building,
  Building2,
  BadgeCheck,
  ShieldCheck,
  BadgeX,
  Handshake,
  Megaphone,
  MessageCircleQuestion,
  Boxes,
  AudioLines,
  TicketCheck,
  BookMarked,
  MailSearch,
  TicketSlash,
  SquarePlay,
  ImagePlus,
  PanelsTopLeft,
  Gem,
  Star,
  GitGraph,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useSelector } from "react-redux";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { useEffect, useState } from "react";
import { IPageMaster } from "@/models/adminModels/pagemaster";
import React from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { useQuery } from "@tanstack/react-query";
import { authorizePage } from "@/services/admin/auth";

import BadgeMessage from "@/components/badge_message";
import SignalRService from "@/services/signalRService";
import { ports_userrole } from "@/helpers/signalr_ports";
import clsx from "clsx";

interface SidebarProps {
  pages: IPageMaster[];
}

const SideBarNav = ({ isOpen }: { isOpen: boolean }) => {
  const sidebarCls = clsx(
    "top-0 left-0 h-full w-auto bg-background border-r shadow transition-transform duration-300 ease-in-out z-40",
    {
      "-translate-x-full": !isOpen, // hidden
      "translate-x-0": isOpen, // visible
    }
  );

  const [activeNavItem, setActiveNavItem] = useState("/");

  const token = localStorage.getItem("accessToken");

  const { data, isLoading } = useQuery({
    queryKey: ["authorizedPages"],
    queryFn: authorizePage,
    staleTime: 1000,
    refetchIntervalInBackground: true,
    enabled: !!token,
  });

  console.log(data, "YOWWWWWWW");
  const icons: Record<string, JSX.Element> = {
    Dashboard: <LayoutDashboard size={15} />,
    // Client: <Users size={15} />,
    // Master: <CogIcon size={15} />,
    // Applicants: <UserCircle size={15} />,
    "Reports & Analytics": <GitGraph size={15} />,
    // "Plan & Packages": <Package2 size={15} />,
    // "Content Management": <NotebookText size={15} />,
    // Chat: <MessageCircle size={15} />,
    // Campaigns: <Speech size={15} />,
    // "Single Purchase": <ShoppingCart size={15} />,
    // Membership: <BadgeInfo size={15} />,
  };

  const subpageicons: Record<string, JSX.Element> = {
    Messages: <MessageCircle size={15} />,
    "Reported Reviews": <Star size={15} />,
    "Exciting News!": <Megaphone size={15} />,
    "Access Authorization": <FileLock size={15} />,
    "Order Management": <Receipt size={15} />,
    "Premium Members": <Gem size={15} />,
    "My Income": <CircleDollarSign size={15} />,
    "Standard Packages": <Boxes size={15} />,
    "Customized Packages": <PackageOpen size={15} />,
    "Limited Time Offers!": <AudioLines size={15} />,
    "Voucher & Promocode": <TicketCheck size={15} />,
    "User Master": <UserCog size={15} />,
    "Position Master": <Users size={15} />,
    "Hiring Companies": <Building size={15} />,
    "Recruitment Firms": <Building2 size={15} />,
    "Account Verification": <ShieldCheck size={15} />,
    "Verified Applicants": <BadgeCheck size={15} />,
    "Unverified Applicants": <BadgeX size={15} />,
    "Terms and Conditions": <Handshake size={15} />,
    "ChatBot FAQ's": <MessageCircleQuestion size={15} />,
    "Job Ad": <BookMarked size={15} />,
    "Scout Email": <MailSearch size={15} />,
    "Banner Ad": <TicketSlash size={15} />,
    "Video Ad": <SquarePlay size={15} />,
    "Membership Plan": <ImagePlus size={15} />,
    Webhook: <PanelsTopLeft size={15} />,
    Blog: <PanelsTopLeft size={15} />,
  };
  const navigate = useNavigate();
  const [hasNewMsg, setHasNewMsg] = useState(false);
  const userRole = useSelector((state: RootState) => state.auth.role);
  const user = useSelector((state: RootState) => state.auth.user);
  const [openMap, setOpenMap] = useState<{ [key: number]: boolean }>({});

  useEffect(() => {
    SignalRService.startConnection(
      "send-message",
      ports_userrole(String(userRole)).role
    ).then(() => {
      SignalRService.connectToUser(
        "msgBadgeConnection",
        "bullet-msg-badge-" + user.id
      );
    });
    SignalRService.receivesendBulletBadge((newArr) => {
      const _newNotif = JSON.parse(newArr);
      setHasNewMsg(_newNotif.hasNewMsg);
    });
  }, [userRole]);
  const handleClick_msgLink = (sTitle: string, urlPath: string) => {
    if (sTitle == "chat") {
      setHasNewMsg(false);
    }
    navigate(urlPath);
  };

  // toggle handler
  const handleToggle = (id: number, isOpen: boolean) => {
    setOpenMap((prev) => ({
      ...prev,
      [id]: isOpen,
    }));
  };
  return (
    <div className={sidebarCls}>
      {/* <div className="h-screen bg-background text-primary-foreground border-auto border-border shadow-sm"> */}
      <div className="mt-4 mb-5 flex justify-center items-center space-x-3">
        <Waypoints size={24} className="text-secondary-foreground" />
        <h3 className="text-secondary-foreground text-2xl font-medium text-center mx-0">
          BJP
        </h3>
      </div>
      <div>
        {/* Skeleton loader while data is loading */}
        {isLoading ? (
          <div className="space-y-4">
            {/* Skeleton for the entire sidebar item */}
            <Skeleton className="h-10 w-full bg-slate-400 rounded-md" />
            <Skeleton className="h-10 w-full bg-slate-400 rounded-md" />
            <Skeleton className="h-10 w-full bg-slate-400 rounded-md" />
          </div>
        ) : (
          // Content is loaded

          data
            ?.filter((page) => {
              if (page.hasSubModule) {
                // Check if at least one subPage is accessible
                return page.responseSubPageMasterDtos?.some(
                  (sub) => sub.subPageAccess
                );
              }
              // If no subModule, just check main page access
              return page.pageAccess;
            })
            .map((page) => (
              <React.Fragment key={page.pageMasterId}>
                {page.hasSubModule ? (
                  <Collapsible
                    key={page.pageMasterId}
                    open={openMap[page.pageMasterId] ?? true}
                    onOpenChange={(isOpen) =>
                      handleToggle(page.pageMasterId, isOpen)
                    }
                    className="text-sm"
                  >
                    <CollapsibleTrigger className="group w-full text-secondary-foreground hover:text-yellow-500 transition-colors flex items-center justify-between p-3 py-2 font-medium [&[data-state=open]>svg]:rotate-180 ">
                      <div className="flex gap-2 ml-2 items-center">
                        <div className="text-secondary-foreground flex items-center gap-2">
                          {icons[page.pageName] || null}
                          <span>{page.pageName}</span>
                        </div>
                      </div>
                      <ChevronDown
                        size={20}
                        className="transition-transform duration-200"
                      />
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      {page.responseSubPageMasterDtos.map((subPage) =>
                        subPage.subPageAccess ? (
                          <Link
                            to={subPage.subPageUrl}
                            key={subPage.subPageMasterId}
                          >
                            <Button
                              variant="ghost"
                              className={`group ${
                                activeNavItem === subPage.subPageUrl
                                  ? "bg-primary-gradient text-secondary-foreground text-xs h-8"
                                  : "text-secondary-foreground text-xs h-8"
                              } hover:underline transition-colors w-[full] justify-start gap-2 h-8 font-medium ml-6 border-l border-black rounded-none`}
                            >
                              {/* <Dot
                                size={20}
                                className={`${
                                  activeNavItem === subPage.subPageUrl
                                    ? "bg-primary-gradient text-secondary-foreground text-sm py-1"
                                    : "text-secondary-foreground text-sm py-1"
                                } group-hover:text-primary-foreground`}
                              /> */}
                              {subpageicons[subPage.subPageName] || null}
                              {subPage.subPageName}
                            </Button>
                          </Link>
                        ) : null
                      )}
                    </CollapsibleContent>
                  </Collapsible>
                ) : (
                  <button
                    className={`
                  text-secondary-foreground

                  hover:underline transition-colors flex items-center gap-2 px-3 py-2 font-medium rounded ml-2 text-sm
                `}
                    onClick={() =>
                      handleClick_msgLink(
                        page.pageName.toLowerCase(),
                        page.pageUrl
                      )
                    }
                  >
                    {icons[page.pageName] || null}
                    <span>{page.pageName}</span>
                    {page.pageName.toLowerCase() == "chat" && (
                      <BadgeMessage
                        setClassName={"left-[92px] "}
                        hasNewMsg={hasNewMsg}
                      />
                    )}
                  </button>
                )}
              </React.Fragment>
            ))
        )}
      </div>
      {/* </div> */}
    </div>
  );
};

export default SideBarNav;

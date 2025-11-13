"use client";

import { ChevronRight, type LucideIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  SidebarGroup,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar";
import { Link, useNavigate } from "react-router-dom";
import BadgeMessage from "@/components/badge_message";
import SignalRService from "@/services/signalRService";
import { ports_userrole } from "@/helpers/signalr_ports";
import { RootState } from "@/redux/store";
import { useBadgeStore } from "../hooks/useBadgeStore";
export function NavMain({
  items,
}: {
  items: {
    title: string;
    url: string;
    icon: LucideIcon;
    isActive?: boolean;
    items?: {
      title: string;
      url: string;
    }[];
  }[];
}) {
  const { afterRegisterBadge, setAfterRegisterBadge } = useBadgeStore();
  const [hasNewMsg, setHasNewMsg] = useState(false);
  const navigate = useNavigate();
  const userRole = useSelector((state: RootState) => state.auth.role);
  const user = useSelector((state: RootState) => state.auth.user);
  useEffect(() => {
    SignalRService.startConnection(
      "send-message",
      ports_userrole(String(userRole)).role
    ).then(() => {
      SignalRService.connectToUser(
        "msgBadgeConnection",
        "bullet-msg-badge-" + user.id
      );
      // SignalRService.connectToUserClient(
      //   "msgBadgeConnection",
      //   "bullet-msg-badge-" + user.id
      // );
      // console.log("bullet-msg-badge-" + user.id);
    });
    SignalRService.receivesendBulletBadge((newArr) => {
      const _newNotif = JSON.parse(newArr);
      console.log("badge-me");
      // setAfterRegisterBadge(_newNotif.hasNewMsg);
      setHasNewMsg(_newNotif.hasNewMsg);
    }); 
  }, [userRole]);
  const handleClick_msgLink = (sTitle: string, urlPath: string) => {
    if (sTitle == "messages") {
      console.log("sTitle", sTitle);
      setHasNewMsg(false);
      setAfterRegisterBadge(false);
    }
    navigate(urlPath);
  };
  console.log("usebadgestore", afterRegisterBadge);
  return (
    <SidebarGroup>
      {/* <SidebarGroupLabel>Platform</SidebarGroupLabel> */}
      <SidebarMenu>
        {items.map((item) => (
          <Collapsible key={item.title} asChild defaultOpen={true}>
            <>
              <CollapsibleTrigger asChild>
                <SidebarMenuItem className="group">
                  <SidebarMenuButton asChild tooltip={item.title}>
                    <button
                      onClick={() =>
                        handleClick_msgLink(item.title.toLowerCase(), item.url)
                      }
                      className={`${
                        item.title.toLowerCase() == "messages" ? "relative" : ""
                      }`}
                    >
                      <item.icon />

                      <span className="text-foreground">{item.title}</span>
                      {item.title.toLowerCase() == "messages" && (
                        <BadgeMessage
                          setClassName={
                            " top-[13px] left-[105px]"
                          }
                          hasNewMsg={hasNewMsg || afterRegisterBadge}
                        />
                      )}
                    </button>
                  </SidebarMenuButton>
                  {item.items?.length ? (
                    <>
                      <SidebarMenuAction className="group-data-[state=open]:rotate-90 transition-transform duration-200">
                        <ChevronRight />
                        <span className="sr-only">Toggle</span>
                      </SidebarMenuAction>
                      <CollapsibleContent>
                        <SidebarMenuSub>
                          {item.items?.map((subItem) => (
                            <SidebarMenuSubItem key={subItem.title}>
                              <SidebarMenuSubButton asChild>
                                <Link to={subItem.url}>
                                  <span>{subItem.title}</span>
                                </Link>
                              </SidebarMenuSubButton>
                            </SidebarMenuSubItem>
                          ))}
                        </SidebarMenuSub>
                      </CollapsibleContent>
                    </>
                  ) : null}
                </SidebarMenuItem>
              </CollapsibleTrigger>
            </>
          </Collapsible>
        ))}
      </SidebarMenu>
    </SidebarGroup>
  );
}

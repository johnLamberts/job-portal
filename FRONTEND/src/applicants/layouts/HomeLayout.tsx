import { useEffect, useRef, useState } from "react";
import { Outlet, useParams } from "react-router-dom";

import { ScrollArea } from "@/components/ui/scroll-area";
import { _applicantAuthService } from "@/services/applicant/AuthService";
import ChatBot from "@/components/ChatBot/ChatBot";
import {
  blogPageRouteParams,
  SearchArticleType,
} from "@/models/adminModels/IBlog";
type Props = {};

const HomeLayout = () => {
  const [Question, setQuestion] = useState("");
  const [Category, setCategory] = useState("");
  const [CategoryID, setCategoryID] = useState(0);

  const TargetUser = localStorage.getItem("role") || "";

  const { category, country, articleId, searchVal } =
    useParams<blogPageRouteParams>();

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollTop = 0;
  }, [country, category, articleId, searchVal, scrollRef.current]);

  return (
    // <div className="h-screen">
    <>
      {/* <Header /> */}
      <ScrollArea className="h-[calc(100vh)] " viewportRef={scrollRef}>
        <div className="scroll-content">
          <Outlet />
        </div>
      </ScrollArea>
      <ChatBot />
    </>
  );
};

export default HomeLayout;

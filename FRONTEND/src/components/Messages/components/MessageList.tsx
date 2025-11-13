/*******************************************************************************
     VERSION     ROUND    DATE           PIC          DESCRIPTION
		 100-00-01   1     2025.04.25     OFFSHORE-ARMAND       Initial Draft
*******************************************************************************/
/*OTHERS*/
import { useState, useEffect, useRef } from "react";

import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Separator } from "@/components/ui/separator";
import {
  MailWarning,
  Send,
  SquareCheckBigIcon,
  Star,
  ThumbsUp,
  ThumbsDown,
  MessageCircleQuestion,
  MessageCircleMore,
  CircleCheck,
  CircleX,
  Trash2,
} from "lucide-react";
import { Editor, EditorProvider } from "react-simple-wysiwyg";
import DOMPurify from "dompurify";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { UpdateSetUnread } from "@/services/common/messages-service";
import { toast } from "sonner";
import { IContactInfo } from "@/models/clientModels/Messages/IMessages";

/*HELPERS*/
// Decode HTML entities before sanitizing
// function decodeEntities(encodedString) {
//   const parser = new DOMParser();
//   const dom = parser.parseFromString(encodedString, "text/html");
//   return dom.documentElement.textContent;
// }

type Props = {
  messageList: Array<object>;
  setmessageList: (data: Array<object>) => void;
  channel_key: string;
  setchannel_key: (data: string) => void;
  sender: string;
  receiver: string;
  contactsSelected: IContactInfo;
  setcontactInfo: (data: Array<object>) => void;
  onSubmitMessage: () => void;
  isInterested: boolean;
  isNotInterested: boolean;
  isAskQuestion: boolean;
  isScoutMessage: boolean;
  isScoutMsgIsLock: boolean;
  setisScoutMsgIsLock: (data: boolean) => void;

  setIsScoutMessage: (data: boolean) => void;
  apMessageType: string;
  setApMessageType: (data: string) => void;

  privProfilePic: string;
  prvName: string;
  privCompany: string;
  privAppId: string;
  updateScoutStatus: () => void;
  clickSelectedDelete: () => void;

  isStarred: boolean;
  setisStarred: (key: boolean) => void;

  isUnread: boolean;
  setIsUnread: (key: boolean) => void;

  btnUpdateStarred: () => void;
  btnUpdateUnread: () => void;

  isShowHeadStarred: boolean;
  isShowHeadUndread: boolean;
  isShowHeadDone: boolean;
  isShowHeadDelete: boolean;

  userType: string;

  openPrivateMessage: () => void;
  hideChatBox: boolean;
  ScoutLockConvo: boolean;
};
const MessageList = ({
  messageList,
  setmessageList,
  channel_key,
  setchannel_key,
  sender,
  receiver,
  contactsSelected,
  setcontactInfo,
  onSubmitMessage,
  isInterested,
  isNotInterested,
  isAskQuestion,
  isScoutMessage,
  setIsScoutMessage,
  apMessageType,
  setApMessageType,
  isScoutMsgIsLock,
  setisScoutMsgIsLock,

  privProfilePic,
  prvName,
  privCompany,
  privAppId,
  updateScoutStatus,
  clickSelectedDelete,

  isStarred,
  setisStarred,

  isUnread,
  setIsUnread,

  btnUpdateStarred,
  btnUpdateUnread,

  isShowHeadStarred,
  isShowHeadUndread,
  isShowHeadDone,
  isShowHeadDelete,

  userType,
  openPrivateMessage,
  hideChatBox,
  ScoutLockConvo,
}: Props) => {
  /*USE STATE*/
  const cardRef = useRef(null);
  const [input, setInput] = useState<string>("");

  const queryClient = useQueryClient();
  const updateMutation = useMutation({
    mutationFn: UpdateSetUnread,
    onMutate: () => {},
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["messages"],
      });
      await queryClient.refetchQueries({
        queryKey: ["messages"],
      });
    },
    onError: (error: Error) => {
      console.error("Error viewing message:", error);
      toast.error("An error occurred. Please try again.");
      toast.dismiss("messages");
    },
  });

  useEffect(() => {
    if (isScoutMessage) {
      console.log("isInterested : ", isInterested);
      console.log("isNotInterested : ", isNotInterested);
      console.log("isAskQuestion : ", isAskQuestion);
    }
  }, [isScoutMessage]);
  useEffect(() => {
    if (messageList.length > 0) {
      cardRef.current.scrollIntoView({ behavior: "smooth" }); //Use scrollIntoView to automatically scroll to my ref
    }
  }, [messageList]);
  const scrollToBottom = () => {
    if (cardRef.current) {
      cardRef.current.scrollTop = cardRef.current.scrollHeight;
    }
  };
  const submitMessage = () => {
    if (input) {
      console.log("Submitted message", input);
      onSubmitMessage(input);
      updateMutation.mutate({ channel_key: channel_key });
      setInput("");
    }
  };
  const clickInterested = () => {
    updateScoutStatus(2);
  };
  const clickNotInterested = () => {
    updateScoutStatus(3);
  };
  const clickAskQuestion = () => {
    updateScoutStatus(4);
  };

  useEffect(() => {
    if (contactsSelected) {
      const toolbar = document.querySelector(".rsw-toolbar");
      const editor = document.querySelector(".rsw-editor");
      const content = document.querySelector(".rsw-ce");

      if (toolbar) {
        toolbar.classList.add(
          "sticky",
          "top-0",
          "z-10",
          "bg-white",
          "border-b",
          "border-border"
        );
      }

      if (editor) {
        editor.classList.add("flex", "flex-col", "h-full", "w-full");
      }

      if (content) {
        content.classList.add("flex-1", "overflow-y-auto", "p-2");
      }
    }
  }, [contactsSelected]);

  console.log(contactsSelected, "contactsSelected");
  return (
    <Card className="rounded  bg-background p-1 ">
      <CardContent className="p-1">
        <div className="flex justify-between items-start">
          <div className="flex items-start mb-2 space-x-1">
            <Avatar style={{ width: "32px", height: "32px" }}>
              <AvatarImage
                src={contactsSelected.profilePictureUrl}
                alt="@shadcn"
              />
              <AvatarFallback>AD</AvatarFallback>
            </Avatar>
            <div className="space-y-1">
              <CardTitle
                className={
                  (contactsSelected.userType == "applicant" &&
                    contactsSelected.company == "") ||
                  contactsSelected.name == "Bilingual Job Portal"
                    ? "font-medium hover:underline cursor-pointer mt-2"
                    : "font-medium hover:underline cursor-pointer"
                }
              >
                {contactsSelected?.name}
              </CardTitle>
              <CardDescription>
                {contactsSelected?.position}{" "}
                {contactsSelected?.userType == "applicant"
                  ? ""
                  : contactsSelected?.name == "Bilingual Job Portal"
                  ? ""
                  : "at"}{" "}
                {contactsSelected?.company == "Bilingual Job Portal" &&
                contactsSelected?.name == "Bilingual Job Portal"
                  ? ""
                  : contactsSelected?.company}
              </CardDescription>
            </div>
          </div>
          <div className="flex items-center gap-2 mb-3">
            {userType == "applicant" && isScoutMessage && isAskQuestion && (
              <>
                <button
                  className="flex items-center gap-2 text-white font-bold py-2 px-4 rounded-md bg-[#55efc4] hover:bg-[#00b894]"
                  onClick={clickInterested}
                >
                  <ThumbsUp className="w-5 h-5" /> Interested
                </button>
                <button
                  className="flex items-center gap-2 text-white font-bold py-2 px-4 rounded-md bg-[#ff7675] hover:bg-[#d63031]"
                  onClick={clickNotInterested}
                >
                  <ThumbsDown className="w-5 h-5" /> Not Interested
                </button>
              </>
            )}
            {apMessageType == "private-message" && (
              <>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => btnUpdateStarred()}
                        className={isShowHeadStarred ? "" : "hidden"}
                      >
                        <Star
                          color={isStarred ? "gold" : "currentColor"}
                          fill={isStarred ? "gold" : "none"}
                        />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent className="bg-search-btn-gradient">
                      <p className="font-semibold">Starred</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>

                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        onClick={() => btnUpdateUnread()}
                        variant="outline"
                        size="icon"
                        style={{ color: isUnread ? "gold" : "black" }}
                        className={isShowHeadUndread ? "" : "hidden"}
                      >
                        <MailWarning />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p className="font-semibold">Unread</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>

                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="outline"
                        size="icon"
                        className={isShowHeadDone ? "" : "hidden"}
                      >
                        <SquareCheckBigIcon />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent className="bg-search-btn-gradient">
                      <p className="font-semibold">Done</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>

                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={clickSelectedDelete}
                        className={isShowHeadDelete ? "" : "hidden"}
                      >
                        <Trash2 />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent className="bg-search-btn-gradient">
                      <p className="font-semibold">Delete Conversion</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </>
            )}
          </div>
        </div>
        <Separator />
        <ScrollArea className="h-[calc(100vh-310px)] pt-4" viewportRef={null}>
          {messageList.map((msg, index, row) => {
            return (
              <Card
                key={index} // <- FIXED: use msg.id or fallback to index
                className="bg-transparent border-none shadow-none"
                ref={index + 1 === row.length ? cardRef : null}
              >
                <div className="space-y-2">
                  {msg.senderCode == sender ? (
                    // SENDER MESSAGE BOX
                    <div className="flex justify-end ml-[28%] w-[70%]">
                      <CardDescription className="w-auto text-white rounded-xl font-medium my-2 bg-green-500 max-w-[100%] p-2 pr-1">
                        {/* <div
                          className="w-full text-white pl-1 pr-3 whitespace-pre-wrap list-inside [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_li]:mb-1"
                          dangerouslySetInnerHTML={{
                            __html: DOMPurify.sanitize(msg.strmessage),
                          }}
                        />*/}
                        <div
                          className="w-full text-white pl-1 pr-1 whitespace-pre-wrap break-words list-inside
             [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_li]:mb-1"
                          dangerouslySetInnerHTML={{
                            __html: DOMPurify.sanitize(msg.strmessage),
                          }}
                        />
                      </CardDescription>

                      <CardDescription className="text-muted-foreground">
                        {/* {msg.getTimeAgo} */}
                      </CardDescription>
                    </div>
                  ) : (
                    // RECEIVER MESSAGE BOX
                    <div className="flex flex-col items-start w-[70%]">
                      <CardDescription className="p-2 text-foreground w-fit rounded-xl font-medium my-2 bg-gray-200 max-w-[100%]">
                        {/* <div
                          className="pl-1 pr-2 dark:text-black whitespace-pre-wrap list-inside [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_li]:mb-1"
                          dangerouslySetInnerHTML={{
                            __html: DOMPurify.sanitize(msg.strmessage),
                          }}
                        /> */}
                        <div
                          className="pl-1 pr-2 dark:text-black whitespace-pre-wrap break-words list-inside
             [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_li]:mb-1"
                          dangerouslySetInnerHTML={{
                            __html: DOMPurify.sanitize(msg.strmessage),
                          }}
                        />
                      </CardDescription>
                      <CardDescription className="text-muted-foreground">
                        {/* {msg.getTimeAgo} */}
                      </CardDescription>
                    </div>
                  )}
                </div>
              </Card>
            );
          })}
        </ScrollArea>

        {/* FOR SCOUT MESSAGE */}
        {isScoutMessage && (
          <>
            {isScoutMessage && (isInterested || isNotInterested) && (
              <>
                <CardDescription className="flex justify-center items-center text-muted-foreground ml-4 mt-4">
                  <i>Your response would be greatly appreciated</i>
                </CardDescription>
              </>
            )}

            <CardDescription
              className={`flex justify-center items-center text-muted-foreground ml-4 space-x-3 mb-7 ${
                ScoutLockConvo ? "hidden" : ""
              }`}
            >
              {userType == "applicant" &&
                isScoutMessage &&
                isInterested === false &&
                isNotInterested === false &&
                isAskQuestion === false && (
                  <>
                    <button
                      className="flex items-center gap-2 text-white font-bold py-2 px-4 rounded-md bg-[#55efc4] hover:bg-[#00b894]"
                      onClick={clickInterested}
                    >
                      <ThumbsUp className="w-5 h-5" /> Interested
                    </button>
                    <button
                      className="flex items-center gap-2 text-white font-bold py-2 px-4 rounded-md bg-[#ff7675] hover:bg-[#d63031]"
                      onClick={clickNotInterested}
                    >
                      <ThumbsDown className="w-5 h-5" /> Not Interested
                    </button>
                    <button
                      className="flex items-center gap-2 text-white font-bold py-2 px-4 rounded-md bg-[#a29bfe] hover:bg-[#6c5ce7]"
                      onClick={clickAskQuestion}
                    >
                      <MessageCircleQuestion className="w-5 h-5" /> Ask a
                      Question
                    </button>
                  </>
                )}
            </CardDescription>

            {isScoutMessage && (
              <>
                <CardDescription className="flex justify-end items-end text-muted-foreground ml-4 space-x-3 mb-7">
                  {isInterested && (
                    <span className="flex items-center gap-2 text-white font-bold py-2 px-4 rounded-md bg-[#2ecc71]">
                      <CircleCheck className="w-5 h-5" /> Interested
                    </span>
                  )}

                  {isNotInterested && (
                    <span className="flex items-center gap-2 text-white font-bold py-2 px-4 rounded-md bg-[#e74c3c]">
                      <CircleX className="w-5 h-5" /> Not Interested
                    </span>
                  )}

                  {isAskQuestion && (
                    <span className="flex items-center gap-2 text-white font-bold py-2 px-4 rounded-md bg-[#9b59b6]">
                      <CircleCheck className="w-5 h-5" /> Ask a Question
                    </span>
                  )}
                </CardDescription>
              </>
            )}

            {userType == "applicant" && isScoutMessage && isInterested && (
              <>
                <div
                  className={`flex flex-col w-fit items-end ${
                    ScoutLockConvo ? "hidden" : ""
                  }`}
                >
                  <CardDescription className="p-3 text-foreground w-fit rounded-md font-medium my-2 bg-gray-200">
                    Click "Private Message" to proceed.
                  </CardDescription>
                </div>
              </>
            )}
            {isScoutMessage && isNotInterested && (
              <>
                <div className="flex flex-col w-fit items-end">
                  <CardDescription className="p-3 text-foreground w-fit rounded-md font-medium my-2 bg-gray-200">
                    No problem! If you change your mind, feel free to reach out
                    anytime. Let us know if there's anything else we can assist
                    you with!
                  </CardDescription>
                </div>
              </>
            )}
            {userType == "applicant" && isScoutMessage && isInterested && (
              <>
                <CardDescription
                  className={`w-fit mx-auto text-muted-foreground border-2 border-solid border-blue-300 rounded-md p-5 mb-5 ${
                    ScoutLockConvo ? "hidden" : ""
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <img
                      className="w-10 h-10 rounded-full"
                      src={privProfilePic}
                    />
                    <div className="font-medium dark:text-white">
                      <div>{prvName}</div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        {privCompany}
                      </div>
                    </div>
                    <button
                      onClick={openPrivateMessage}
                      className="flex items-center gap-2 text-white font-bold py-2 px-4 rounded-md bg-[#74b9ff] hover:bg-[#0984e3]"
                    >
                      <MessageCircleMore className="w-5 h-5" /> Private Message
                    </button>
                  </div>
                </CardDescription>
              </>
            )}
          </>
        )}
      </CardContent>
      <CardFooter
        className={`flex justify-between items-center gap-2 w-full mb-0 pl-6 pr-6 ${
          hideChatBox ? "hidden" : ""
        }`}
      >
        {/* <Textarea
          placeholder={`Reply to ${
            contactsSelected?.name ? contactsSelected?.name : ""
          } ...`}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault(); // Prevents newline
              submitMessage();
            }
          }}
          value={input}
          rows={3}
        /> */}
        <EditorProvider>
          <ScrollArea
            className="max-h-[110px] w-full overflow-y-auto pr-1"
            viewportRef={null}
          >
            <Editor
              className="whitespace-pre-wrap break-all w-full"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onPaste={(e) => {
                const clipboardItems = Array.from(e.clipboardData?.items ?? []);
                const hasImageFile = clipboardItems.some((item) =>
                  item.type.startsWith("image/")
                );
                const html = e.clipboardData?.getData("text/html") || "";
                const hasImageTag =
                  /<img\s+[^>]*src=["']data:image\/|<img\s/i.test(html);

                if (hasImageFile || hasImageTag) {
                  e.preventDefault();
                  toast.info("Pasting images is not allowed!");
                }
              }}
            />
          </ScrollArea>
        </EditorProvider>

        <Button onClick={() => submitMessage()}>
          Send <Send />
        </Button>
      </CardFooter>
    </Card>
  );
};

export default MessageList;

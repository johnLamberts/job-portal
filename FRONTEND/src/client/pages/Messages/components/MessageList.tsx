/*******************************************************************************
     VERSION     ROUND    DATE           PIC          DESCRIPTION
     100-00-01   1     2024.12.10     OFFSHORE-ARMAND       Initial Draft
     100-00-02   1     2025.04.11     OFFSHORE-ARMAND       for Scout message
		 100-00-02   2     2025.04.15     OFFSHORE-ARMAND       for Scout message
		 100-00-02   1     2025.04.24     OFFSHORE-ARMAND       for Scout message
*******************************************************************************/
/*OTHERS*/
import { useState, useEffect, useRef } from "react";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardTitle,
} from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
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
  X,
  CircleCheck,
  CircleX
  
  } from "lucide-react";
/*MODEL*/
import {
  IContactInfo
} from '@/models/clientModels/Messages'
type Props = {
  messageList: Array<object>;
  channel_key : string;
  sender : string;
  receiver: string;
  contactsSelected: IContactInfo;
  onSubmitMessage: () => void;

  isScoutMessage : boolean;
  isInterested : boolean;
  isNotInterested : boolean;
  isAskQuestion : boolean;
  apMessageType : string;

  isStarred: boolean;
  setisStarred: (key: boolean) => void;

  isUnread: boolean;
  setIsUnread: (key: boolean) => void;

  btnUpdateStarred: () => void;
  btnUpdateUnread: () => void;
};
/*HELPERS*/
import { getTimeAgo } from "@/helpers/dateFormatter";

const MessageList = ({
    messageList,
    channel_key,
    sender,
    receiver,
    contactsSelected,
    onSubmitMessage,  
    isScoutMessage,
    isInterested,
    isNotInterested,
    isAskQuestion,
    apMessageType,

    isStarred,
    setisStarred,

    isUnread,
    setIsUnread,

    btnUpdateStarred,
    btnUpdateUnread
  } : Props) => {
  /*USE STATE*/
  const cardRef = useRef(null);
  const [input, setInput] = useState<string>("");

  /*USE EFFECT*/
  useEffect(() => {
    setInput("");
  }, [channel_key]);
  useEffect(() => {
    if (messageList.length > 0) {
      cardRef.current.scrollIntoView({ behavior: "smooth" }); //Use scrollIntoView to automatically scroll to my ref
    }
  }, [messageList]);

  /*METHODS*/
  
  const scrollToBottom = () => {
    if (cardRef.current) {
      cardRef.current.scrollTop = cardRef.current.scrollHeight;
    }
  };
  const submitMessage = () => {
    if(input) {
      onSubmitMessage(input)
      setInput("");
    }
  }
    return (
      <Card className="rounded  bg-background p-3 ">
        <CardContent className="p-3">
        <div className="flex justify-between items-start">
            <div className="flex items-start mb-2 space-x-2">
              <Avatar style={{ width: "32px", height: "32px" }}>
                <AvatarImage src={contactsSelected.profilePictureUrl} alt="@shadcn" />
                <AvatarFallback>AD</AvatarFallback>
              </Avatar>
              <div className="space-y-1">
                <CardTitle className="font-medium hover:underline cursor-pointer">
                  {contactsSelected?.name}
                </CardTitle>
                <CardDescription>{contactsSelected?.position} at {contactsSelected?.company}</CardDescription>
              </div>
            </div>

            <div className="flex items-center gap-2">
            <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => btnUpdateStarred()}
                        >
                          <Star
                                    color={(isStarred) ? "gold" : "currentColor"}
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
                                style={{  color: (isUnread) ? "gold" : "black" }}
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
                        <Button variant="outline" size="icon">
                          <SquareCheckBigIcon />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent className="bg-search-btn-gradient">
                        <p className="font-semibold">Done</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
            </div>
          </div>
          <Separator />
          {isScoutMessage && (
              <>
                <CardDescription className="flex justify-end items-end text-muted-foreground ml-4 space-x-3 mb-7 mt-7">
                  {isInterested && (
                      <>
                        <span 
                          className="flex items-center gap-2 text-white font-bold py-2 px-4 rounded-md bg-[#2ecc71]" 
                        >
                        <CircleCheck className="w-5 h-5"/> Interested
                        </span>
                      </>
                  )}
                  {isNotInterested && (
                      <>
                        <span 
                          className="flex items-center gap-2 text-white font-bold py-2 px-4 rounded-md bg-[#e74c3c]" 
                        >
                            <CircleX className="w-5 h-5"/> Not Interested
                        </span>
                      </>
                  )}
                  {isAskQuestion && (
                      <>
                      <span 
                        className="flex items-center gap-2 text-white font-bold py-2 px-4 rounded-md bg-[#9b59b6]" 
                      >
                      <CircleCheck className="w-5 h-5"/> Ask a Question
                      </span>   
                      </>
                  )}

                </CardDescription>
              </>
          )}
          
          <ScrollArea className="h-[calc(100vh-310px)] pt-4" viewportRef={null}>
            {messageList.map((msg, index, row) => {
              return (
                <Card
                  className="bg-transparent border-none shadow-none"
                  ref={index + 1 === row.length ? cardRef : null}
                >
                  <div key={index} className="space-y-2">
                    {msg.senderCode == sender ? (
                      //SENDER MESSAGE BOX
                      <div className="flex justify-end">
                        <div className="flex flex-col w-fit items-end">
                          <CardDescription className="p-3 text-white w-fit rounded-md font-medium my-2 bg-green-500">
                            {msg.strmessage}{" "}
                            {/* Use msg.apMessage instead of hardcoded value */}
                          </CardDescription>
                          <CardDescription className="text-muted-foreground">
                            {getTimeAgo(msg.getTimeAgo)}
                          </CardDescription>
                        </div>
                      </div>
                    ) : (
                      //RECEIVER MESSAGE BOX
                      <div className="flex flex-col w-fit items-end">
                        <CardDescription className="p-3 text-foreground w-fit rounded-md font-medium my-2 bg-gray-200">
                          {msg.strmessage}
                        </CardDescription>
                        <CardDescription className="text-muted-foreground">
                          {getTimeAgo(msg.getTimeAgo)}
                        </CardDescription>
                      </div>
                    )}
                  </div>
                </Card>
              );
            })}
          </ScrollArea>
        </CardContent>
        {(apMessageType == "private-message" || (apMessageType == "scout-message" && isAskQuestion)) && (
            <>
              <CardFooter className="flex justify-between items-center gap-2 w-full">
                <Textarea
                  placeholder={`Reply to ${contactsSelected?.name ? contactsSelected?.name : ''} ...`}
                  onChange={(e) => setInput(e.target.value)}
                  value={input}
                  rows={3}
                />
                <Button
                  onClick={() => 
                    submitMessage()
                }
                >
                  Send <Send />
              </Button>
              
            </CardFooter>
            </>
        )}
        
      </Card>
    );
  };
  
  export default MessageList;
  
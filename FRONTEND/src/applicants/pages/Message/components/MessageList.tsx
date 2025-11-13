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
    ThumbsUp,
    ThumbsDown,
    MessageCircleQuestion,
    MessageCircleMore,
    CircleCheck,
    CircleX,
    Trash2,
    CopyCheck} from "lucide-react";
/*MODEL*/
import {
  IContactInfo
} from '@/models/clientModels/Messages'
type Props = {
    messageList: Array<object>;
    setmessageList: (data: Array<object>) => void;
    channel_key : string;
    setchannel_key: (data: string) => void;
    sender : string;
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
};
/*HELPERS*/
import { getTimeAgo } from "@/helpers/dateFormatter";

const MessageList = (
    {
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
            btnUpdateUnread
        }
     : Props) => {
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
  const openPrivateMessage = () => {
      setmessageList([]);
      setIsScoutMessage(false);
      setApMessageType("private-message");
      setchannel_key("private-message"+"-"+sender+receiver);   
  }
  const clickInterested = () => {
        updateScoutStatus(2);
  }
  const clickNotInterested = () => {
        updateScoutStatus(3);
  }
  const clickAskQuestion = () => {
        updateScoutStatus(4);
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

            <div className="flex items-center gap-2 mb-3">
                {(isScoutMessage && isAskQuestion) && (
                    <>
                        <button 
                        className="flex items-center gap-2 text-white font-bold py-2 px-4 rounded-md bg-[#55efc4] hover:bg-[#00b894]" 
                        onClick={clickInterested}
                        >
                        <ThumbsUp className="w-5 h-5"/> Interested
                        </button>
                        <button 
                            className="flex items-center gap-2 text-white font-bold py-2 px-4 rounded-md bg-[#ff7675] hover:bg-[#d63031]" 
                            onClick={clickNotInterested}
                        >
                            <ThumbsDown className="w-5 h-5"/> Not Interested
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

                        <TooltipProvider>
                        <Tooltip>
                        <TooltipTrigger asChild>
                            <Button variant="outline" size="icon" 
                                onClick={clickSelectedDelete}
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
          
            {/* FOR SCOUT MESSAGE */}
            {isScoutMessage && (
                <>
                    {(isScoutMessage && (isInterested || isNotInterested)) && (
                        <>
                            <CardDescription className="flex justify-center items-center text-muted-foreground ml-4 mt-4">
                                <i>Your response would be greatly appreciated</i>
                            </CardDescription>
                        </>
                    )}
                    
                    <CardDescription className={`flex justify-center items-center text-muted-foreground ml-4 space-x-3 mb-7 ${apMessageType == "scout-message" && isScoutMsgIsLock ? 'hidden' : ''}`}>
                    
                    {(isScoutMessage && isInterested === false && isNotInterested === false && isAskQuestion === false) && (
                        <>
                            <button 
                                className="flex items-center gap-2 text-white font-bold py-2 px-4 rounded-md bg-[#55efc4] hover:bg-[#00b894]" 
                                onClick={clickInterested}
                            >
                                <ThumbsUp className="w-5 h-5"/> Interested
                            </button>
                            <button 
                                className="flex items-center gap-2 text-white font-bold py-2 px-4 rounded-md bg-[#ff7675] hover:bg-[#d63031]" 
                                onClick={clickNotInterested}
                            >
                                <ThumbsDown className="w-5 h-5"/> Not Interested
                            </button>
                            <button 
                                className="flex items-center gap-2 text-white font-bold py-2 px-4 rounded-md bg-[#a29bfe] hover:bg-[#6c5ce7]"
                                onClick={clickAskQuestion}
                            >
                                <MessageCircleQuestion className="w-5 h-5"/> Ask a Question
                            </button>
                        </>
                    )}
                    
                    </CardDescription>

                    {isScoutMessage && (
                        <>
                        <CardDescription className="flex justify-end items-end text-muted-foreground ml-4 space-x-3 mb-7">
                            {isInterested && (
                            <span 
                            className="flex items-center gap-2 text-white font-bold py-2 px-4 rounded-md bg-[#2ecc71]" 
                            >
                            <CircleCheck className="w-5 h-5"/> Interested
                            </span>
                            )}

                            {isNotInterested && (
                            <span 
                                className="flex items-center gap-2 text-white font-bold py-2 px-4 rounded-md bg-[#e74c3c]" 
                            >
                                <CircleX className="w-5 h-5"/> Not Interested
                            </span>
                            )}
                        
                            {isAskQuestion && (
                                <span 
                                className="flex items-center gap-2 text-white font-bold py-2 px-4 rounded-md bg-[#9b59b6]" 
                                >
                                <CircleCheck className="w-5 h-5"/> Ask a Question
                                </span>
                            )}      
                        
                        </CardDescription>
                        </>
                    )}

                    {(isScoutMessage && isInterested) && (
                        <>
                            <div className={`flex flex-col w-fit items-end ${apMessageType == "scout-message" && isScoutMsgIsLock ? 'hidden' : ''}`}>
                            <CardDescription 
                                className="p-3 text-foreground w-fit rounded-md font-medium my-2 bg-gray-200">
                                Click "Private Message" to proceed.
                            </CardDescription>
                            </div>
                        </>
                    )}
                    {(isScoutMessage && isNotInterested) && (
                        <>
                            <div className="flex flex-col w-fit items-end">
                                <CardDescription className="p-3 text-foreground w-fit rounded-md font-medium my-2 bg-gray-200">
                                    No problem! If you change your mind, feel free to reach out anytime.
                                    Let us know if there's anything else we can assist you with!
                                </CardDescription>
                            </div>
                        </>
                    )}
                    {(isScoutMessage && isInterested) && (
                        <>
                            <CardDescription className={`w-fit mx-auto text-muted-foreground border-2 border-solid border-blue-300 rounded-md p-5 mb-5 ${apMessageType == "scout-message" && isScoutMsgIsLock ? 'hidden' : ''}`}>
                            <div className="flex items-center gap-4">
                                <img
                                    className="w-10 h-10 rounded-full"
                                    src={privProfilePic}
                                />
                                <div className="font-medium dark:text-white">
                                <div>{prvName}</div>
                                <div className="text-sm text-gray-500 dark:text-gray-400">{privCompany}</div>
                                </div>
                                <button 
                                onClick={openPrivateMessage}
                                className="flex items-center gap-2 text-white font-bold py-2 px-4 rounded-md bg-[#74b9ff] hover:bg-[#0984e3]" 
                                >
                                <MessageCircleMore 
                                className="w-5 h-5"/> Private Message
                                </button>
                            </div>
                            </CardDescription>
                        </>
                    )}
                    
                </>
            )}
        </CardContent>
        <CardFooter className={`flex justify-between items-center gap-2 w-full ${apMessageType == "scout-message" && isScoutMsgIsLock ? 'hidden' : ''}`}>
            {(apMessageType == "private-message" || apMessageType == "scout-message" && isAskQuestion) && (
                <>
                    <Textarea
                    placeholder={`Reply to ${contactsSelected?.name ? contactsSelected?.name : ''} ...`}
                    onChange={(e) => setInput(e.target.value)}
                    value={input}
                    rows={3}
                    />
                    <Button
                    onClick={() => 
                        submitMessage()}
                    >
                    Send <Send />
                </Button>
                </>
            )}
        </CardFooter>
      </Card>
    );
  };
  
  export default MessageList;
  
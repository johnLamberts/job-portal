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
import { Checkbox } from "@/components/ui/checkbox";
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
    import DeleteConfirmationModal from "@/components/AlertDialogs/DialogConfirmation1";
/*MODEL*/
import {
    IContactList
  } from '@/models/clientModels/Messages'
/*SERVICES*/
/*HELPERS*/
import { getTimeAgo } from "@/helpers/dateFormatter";
type Props = {
    contacts: IContactList[];
    channel_key: string;
    setchannel_key: (key: string) => void;
    setreceiver: (key: string) => void;
    setContacts: () => void;
    arrDelete: any[];
    setarrDelete: (key: any[]) => void;
    handleconfirmDelete: () => void;

    isActiveInbox : number;
    isActiveUnread : number;
    isActiveStarred : number;
    contactInputQuery : string;
    

    setIsActiveInbox: (key: number) => void;
    setIsActiveUnread: (key: number) => void;
    setIsActiveStarred: (key: number) => void;
    setContactInputQuery: (key: string) => void;
    
    inputFind : string;
    setinputFind: (key: string) => void;

    isSearchState : boolean;
    setisSearchState: (key: boolean) => void;
};
const Contacts = ({
        contacts,channel_key,
        setchannel_key,
        setreceiver,
        setContacts,
        arrDelete,
        setarrDelete,
        handleconfirmDelete,

        isActiveInbox,
        isActiveUnread,
        isActiveStarred,
        contactInputQuery,

        setIsActiveInbox,
        setIsActiveUnread,
        setIsActiveStarred,
        setContactInputQuery,

        inputFind,
        setinputFind,

        isSearchState,
        setisSearchState
    }: Props) => {
    /*STATES*/
    const [deletedId, setdeletedId] = useState<number>(0);
    //const [arrDelete, setarrDelete] = useState<[]>([]);
    const [isHideMutlDelete, setisHideMutlDelete] = useState(false);
    const [isMutlDelete, setisMutlDelete] = useState(false);
    const [isMutlChecked, setisMutlChecked] = useState(false);
    const [isSingleDelete, setisSingleDelete] = useState<boolean>(true);
    const [deleteDescMsg, setdeleteDescMsg] = useState<string>("");

    const [isDeleteConfirmationOpen, setIsDeleteConfirmationOpen] =useState(false);


    /*USE EFFECT*/
    useEffect(() => {
        if(inputFind == "" || inputFind == null) {
            clickClearMessage();
        }
    }, [inputFind]);


    /*METHODS*/
    
    const confirmDelete = () => {
        handleconfirmDelete();
        
        // mutSaveDeleteMessage.mutate({
        //   ids: (isSingleDelete ? String(deletedId) : arrDelete.join(',')),
        //   path: "delete",
        //   userRole: LOGINROLE,
        // });
      };
      
    const truncateText = (text, maxLength = 90) => {
        if (text.length > maxLength) {
          return text.substring(0, maxLength) + "...";
        }
        return text;
    };
    
    const selectedContact = (v) => {
        let setDeleted = false;
        if(isMutlDelete) {
            //v.setDeleted = true
            if(v.setDeleted == false) {
                setDeleted = true
                addMultDeletedItem(v.channel_key);
            }else {
                removeMultDeletedItem(v.channel_key);
            }
            var _index = contacts.indexOf(v);
            const updated = contacts.map((item, i) =>
                i === _index ? { ...item, setDeleted: setDeleted } : item
            );
            setContacts(updated);
        }else {
            setchannel_key(v.channel_key)
            setreceiver(v.receiverCode)
        }
    }
    const clickOffMutlDelete = () => {
        setarrDelete([]);
        setisMutlDelete(false);
        setContacts(prevContacts =>
          prevContacts.map(contact => ({ ...contact, setDeleted: false }))
        );
      };
      const addMultDeletedItem = (v) => {
        setarrDelete(prev => (prev.includes(v) ? prev : [...prev, v]));
      };
      const removeMultDeletedItem = (v) => {
        setarrDelete(prev => prev.filter(item => item !== v));
      };
      const clickOnMutlDelete = () => {
        setisMutlDelete(true);
      };
      const clickMultipleDelete = () => {
        if(arrDelete.length > 0) {
          setisSingleDelete(false);
          setdeleteDescMsg(`Are you sure you want to delete the selected items(${arrDelete.length})?`);
          setIsDeleteConfirmationOpen(true);
        }
      };
      

      /*filter*/
      const clickClearMessage = () => {

        setisSearchState(false);
        setIsActiveInbox(1);
        setIsActiveUnread(0);
        setIsActiveStarred(0);
        setContactInputQuery("");
        setinputFind("");
      }
      const clickInbox = () => {
        setIsActiveInbox(1);
        setIsActiveUnread(0);
        setIsActiveStarred(0);
      };
      const clickUnread = () => {
        setIsActiveInbox(0);
        setIsActiveUnread((prev) => (prev === 0 ? 1 : 0));
        setIsActiveStarred(0);
      };
      const clickStarred = () => {
        setIsActiveInbox(0);
        setIsActiveUnread(0);
        setIsActiveStarred((prev) => (prev === 0 ? 1 : 0));
      };
      const btnSearchUser = () => {
        setisSearchState(true);
        setContactInputQuery(inputFind);
      };
      
    return (
      <div className="h-[calc(100vh-85px)] p-5 pr-0 bg-background border border-border rounded-lg">
        <h3 className="text-xl font-bold ">Chat</h3>
        <div className="flex items-center gap-2 my-3 pr-5">
          <Input
            className="flex-1"
            placeholder="Search contact..."
            onChange={(e) => setinputFind(e.target.value)}
            value={inputFind}
          />
          <div className="flex items-center gap-2">
            <Button onClick={btnSearchUser}>Search</Button>
            <Button
              variant="outline"
              className={` ${inputFind ? "" : "hidden"}`}
              onClick={() => clickClearMessage()}
            >
              Clear
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>
        {!isSearchState && (
            <>
                {isHideMutlDelete ? (
                null
                ) : (
                <div className="flex justify-between gap-2 mb-3 mr-6">
                <div className="flex justify-start gap-2 mb-3">
                    {isMutlDelete ? (
                    <>
                        <X onClick={() => clickOffMutlDelete()} className="cursor-pointer"/>
                        {arrDelete.length > 0 ? `${arrDelete.length} Item Selected` : "None Selected"}
                        {arrDelete.length > 0 ? <Trash2 size={16} className="cursor-pointer mt-1" onClick={clickMultipleDelete}/> : null}
                    </>
                    ) : null}
                </div>
                <div className="flex justify-start gap-2 mb-3">
                    {isMutlDelete ? (
                    <Checkbox 
                        className="border-black border-[2px] data-[state=checked]:bg-blue-500"
                        checked={isMutlChecked}
                        onCheckedChange={(checked) => {
                            setContacts(prevContacts =>
                            prevContacts.map(contact => ({ ...contact, setDeleted: checked }))
                        );
                        setisMutlChecked(checked);
                        if(checked) {
                            for (let index = 0; index < contacts.length; index++) {
                            const element = contacts[index];
                            addMultDeletedItem(element.id);
                            }
                            
                        }else {
                            setarrDelete([]);
                        }
                        }}
                        />
                    ) : (
                    <CopyCheck onClick={() => clickOnMutlDelete()} className="cursor-pointer"/>
                    )}
                </div>
                </div>
            )}
            </>
        )}
        
        <div className="flex items-center gap-2 mb-3">
            {!isSearchState && (
                <>
                    <Badge
                        variant="outline"
                        className={`${
                        isActiveInbox == 0
                            ? "hover:bg-gray-300 border border-gray-500 duration-75 ease-in-out transition-all cursor-pointer"
                            : "cursor-pointer bg-gray-400 rounded-t-lg active dark:bg-gray-800 dark:text-blue-500"
                        }`}
                        onClick={() => clickInbox()}
                    >
                        Inbox
                    </Badge>

                    <Badge
                        variant="outline"
                        className={`${
                        isActiveUnread == 0
                            ? "hover:bg-gray-300 border border-gray-500 duration-75 ease-in-out transition-all cursor-pointer"
                            : "cursor-pointer bg-gray-400 rounded-t-lg active dark:bg-gray-800 dark:text-blue-500"
                        }`}
                        onClick={() => clickUnread()}
                    >
                        Unread
                    </Badge>

                    <Badge
                        variant="outline"
                        className={`${
                        isActiveStarred == 0
                            ? "hover:bg-gray-300 border border-gray-500 duration-75 ease-in-out transition-all cursor-pointer"
                            : "cursor-pointer bg-gray-400 rounded-t-lg active dark:bg-gray-800 dark:text-blue-500"
                        }`}
                        onClick={() => clickStarred()}
                    >
                        Starred
                    </Badge>
                </>
            )}
            
        </div>
        <ScrollArea
          className="h-[calc(100vh-230px)] bg-background pr-5 rounded"
          viewportRef={null}
        >
          {/*START LOOP CONTACT CARD*/}
          {contacts
            .slice()
            .reverse()
            .map((contact) => {
              return (
                <Card
                className={`${
                    contact.setDeleted
                      ? "bg-red-100 border-primary"
                      : contact.channel_key === channel_key
                      ? "bg-active-card border-primary"
                      : "bg-card hover:bg-yellow-50"
                  } text-foreground hover:border-primary hover:shadow-md transition-shadow duration-200 rounded-sm max-h-36`}
                  onClick={() => selectedContact(contact)}
                >
                  <CardContent className="p-3">
                    <div className="flex justify-between items-start">
                      <div className="flex items-start mb-2 space-x-2">
                        <Avatar style={{ width: "32px", height: "32px" }}>
                          <AvatarImage
                            src={contact.profilePictureUrl}
                            alt="@shadcn"
                          />
                          <AvatarFallback>AD</AvatarFallback>
                        </Avatar>
                        <div className="space-y-1">
                          <CardTitle className="text-foreground font-medium hover:underline cursor-pointer">
                            {contact.name}
                          </CardTitle>
                          <CardDescription>
                            {contact.position}
                          </CardDescription>
                        </div>
                      </div>
                      {contact.unreadCount > 0 ? (
                        <Badge variant="destructive">
                          {contact.unreadCount}
                        </Badge>
                      ) : (
                        ""
                      )}
                    </div>

                    <CardDescription className={`text-foreground font-medium`}>
                    {truncateText(contact.lastMessage)}
                    </CardDescription>
                    <div className="flex justify-end">
                      <CardDescription className="text-muted-foreground">
                        {getTimeAgo(contact.getTimeAgo)}
                      </CardDescription>
                    </div>
                  </CardContent>
                </Card>
              );
            })}

          {/*END LOOP CONTACT CARD*/}
          <div className="flex justify-center mt-4">
            <Button variant="default">Next</Button>
          </div>
        </ScrollArea>
        <DeleteConfirmationModal
        title={"Delete Message"}
        description={deleteDescMsg}
        isOpen={isDeleteConfirmationOpen}
        onOpenChange={setIsDeleteConfirmationOpen}
        onConfirm={confirmDelete}
        confirmString={"Delete"}
        />
      </div>
      
    );
  };
  
  export default Contacts;
  
/*******************************************************************************
     VERSION     ROUND    DATE           PIC          DESCRIPTION
		 100-00-01   1     2025.04.25     OFFSHORE-ARMAND       Initial Draft
*******************************************************************************/
/*OTHERS*/
import { useState, useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Card,
  CardContent,
  CardDescription,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { X, Trash2, CopyCheck } from "lucide-react";
import DeleteConfirmationModal from "@/components/AlertDialogs/DialogConfirmation1";
import { IContactList } from "@/models/clientModels/Messages/IMessages";
import DOMPurify from "dompurify";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { UpdateSetUnread } from "@/services/common/messages-service";

/*HELPERS*/
type Props = {
  contacts: IContactList[];
  channel_key: string;
  setchannel_key: (key: string) => void;
  setreceiver: (key: string) => void;
  setContacts: () => void;
  arrDelete: any[];
  setarrDelete: (key: any[]) => void;
  handleconfirmDelete: () => void;

  isActiveInbox: number;
  isActiveUnread: number;
  isActiveStarred: number;
  contactInputQuery: string;

  setIsActiveInbox: (key: number) => void;
  setIsActiveUnread: (key: number) => void;
  setIsActiveStarred: (key: number) => void;
  setContactInputQuery: (key: string) => void;

  inputFind: string;
  setinputFind: (key: string) => void;

  isSearchState: boolean;
  setisSearchState: (key: boolean) => void;

  userType: string;
  setHasUserSelectedContact: React.Dispatch<React.SetStateAction<boolean>>;
};
const ContactList = ({
  contacts,
  channel_key,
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
  setisSearchState,

  userType,
  setHasUserSelectedContact,
}: Props) => {
  /*STATES*/
  const [deletedId, setdeletedId] = useState<number>(0);
  //const [arrDelete, setarrDelete] = useState<[]>([]);
  const [isHideMutlDelete, setisHideMutlDelete] = useState(false);
  const [isMutlDelete, setisMutlDelete] = useState(false);
  const [isMutlChecked, setisMutlChecked] = useState(false);
  const [isSingleDelete, setisSingleDelete] = useState<boolean>(true);
  const [deleteDescMsg, setdeleteDescMsg] = useState<string>("");
  const [isActive, setisActive] = useState(false);
  const [isDeleteConfirmationOpen, setIsDeleteConfirmationOpen] =
    useState(false);
  const [now, setNow] = useState(new Date());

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

  /*USE EFFECT*/
  useEffect(() => {
    const interval = setInterval(() => {
      setNow(new Date());
    }, 100); // 1 second

    return () => clearInterval(interval); // cleanup
  }, []);
  useEffect(() => {
    if (inputFind == "" || inputFind == null) {
      clickClearMessage();
    }
  }, [inputFind]);
  const confirmDelete = () => {
    handleconfirmDelete();
  };
  const truncateText = (text, maxLength = 90) => {
    if (text.length > maxLength) {
      return text.substring(0, maxLength) + "...";
    }
    return text;
  };
  const selectedContact = (v) => {
    let setDeleted = false;
    if (isMutlDelete) {
      //v.setDeleted = true
      if (v.setDeleted == false) {
        setDeleted = true;
        addMultDeletedItem(v.channel_key);
      } else {
        removeMultDeletedItem(v.channel_key);
      }
      var _index = contacts.indexOf(v);
      const updated = contacts.map((item, i) =>
        i === _index ? { ...item, setDeleted: setDeleted } : item
      );
      setContacts(updated);
    } else {
      var _index = contacts.indexOf(v);
      const updated = contacts.map((item, i) =>
        i === _index ? { ...item, unreadCount: 0 } : item
      );
      setContacts(updated);
      if (v.unreadCount > 0) {
        updateMutation.mutate({ channel_key: v.channel_key });
      }
      setchannel_key(v.channel_key);
      setreceiver(v.receiverCode);
    }
  };

  /*deletion*/
  const clickOffMutlDelete = () => {
    setarrDelete([]);
    setisMutlDelete(false);
    setContacts((prevContacts) =>
      prevContacts.map((contact) => ({ ...contact, setDeleted: false }))
    );
  };
  const addMultDeletedItem = (v) => {
    setarrDelete((prev) => (prev.includes(v) ? prev : [...prev, v]));
  };
  const removeMultDeletedItem = (v) => {
    setarrDelete((prev) => prev.filter((item) => item !== v));
  };
  const clickOnMutlDelete = () => {
    setisMutlDelete(true);
  };
  const clickMultipleDelete = () => {
    if (arrDelete.length > 0) {
      setisSingleDelete(false);
      setdeleteDescMsg(
        `Are you sure you want to delete the selected items(${arrDelete.length})?`
      );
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
  };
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
      <h3 className="text-xl font-bold ">Inbox</h3>
      <div className="flex items-center gap-2 my-3 pr-5">
        <Input
          className="flex-1"
          placeholder="Search inbox..."
          onChange={(e) => setinputFind(e.target.value)}
          onKeyDown={btnSearchUser}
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
      {!isSearchState && userType == "applicant" && (
        <>
          {isHideMutlDelete ? null : (
            <div className="flex justify-between gap-2 mb-3 mr-6">
              <div className="flex justify-start gap-2 mb-3">
                {isMutlDelete ? (
                  <>
                    <X
                      onClick={() => clickOffMutlDelete()}
                      className="cursor-pointer"
                    />
                    {arrDelete.length > 0
                      ? `${arrDelete.length} Item Selected`
                      : "None Selected"}
                    {arrDelete.length > 0 ? (
                      <Trash2
                        size={16}
                        className="cursor-pointer mt-1"
                        onClick={clickMultipleDelete}
                      />
                    ) : null}
                  </>
                ) : null}
              </div>
              <div className="flex justify-start gap-2 mb-3">
                {isMutlDelete ? (
                  <Checkbox
                    className="border-black border-[2px] data-[state=checked]:bg-blue-500"
                    checked={isMutlChecked}
                    onCheckedChange={(checked) => {
                      setContacts((prevContacts) =>
                        prevContacts.map((contact) => ({
                          ...contact,
                          setDeleted: checked,
                        }))
                      );
                      setisMutlChecked(checked);
                      if (checked) {
                        for (let index = 0; index < contacts.length; index++) {
                          const element = contacts[index];
                          addMultDeletedItem(element.id);
                        }
                      } else {
                        setarrDelete([]);
                      }
                    }}
                  />
                ) : (
                  <CopyCheck
                    onClick={() => clickOnMutlDelete()}
                    className="cursor-pointer"
                  />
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
        {contacts.slice().map((contact) => {
          return (
            <Card
              key={contact.channel_key}
              className={`${
                contact.setDeleted
                  ? "bg-red-100 border-primary "
                  : contact.channel_key === channel_key && isActive == true
                  ? "bg-active-card border-primary "
                  : "bg-card hover:bg-yellow-50 "
              }dark:text-white dark:hover:text-black text-foreground hover:border-primary hover:shadow-md transition-shadow duration-200 rounded-sm max-h-36`}
              onClick={() => {
                selectedContact(contact);
                setHasUserSelectedContact(true);
                setisActive(true);
              }}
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
                      <CardTitle className=" text-foreground font-medium hover:underline cursor-pointer">
                        {contact.name}
                      </CardTitle>
                      <CardDescription>{contact.position}</CardDescription>
                    </div>
                  </div>
                  {contact.unreadCount > 0 ? (
                    <Badge variant="destructive">{contact.unreadCount}</Badge>
                  ) : (
                    ""
                  )}
                </div>

                <CardDescription className={`text-foreground font-medium`}>
                  {/* {truncateText(contact.lastMessage)} */}
                  {truncateText(
                    <div
                      className="pl-2 pr-2 list-inside [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_li]:mb-1 max-w-[400px] max-h-[20px] overflow-hidden whitespace-nowrap"
                      dangerouslySetInnerHTML={{
                        __html: DOMPurify.sanitize(contact.lastMessage),
                      }}
                    />
                  )}
                </CardDescription>
                <div className="flex justify-end">
                  <CardDescription className="text-muted-foreground">
                    {contact.getTimeAgo}
                  </CardDescription>
                </div>
              </CardContent>
            </Card>
          );
        })}

        {/*END LOOP CONTACT CARD*/}
        {/* <div className="flex justify-center mt-4">
          <Button variant="default">Next</Button>
        </div> */}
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

export default ContactList;

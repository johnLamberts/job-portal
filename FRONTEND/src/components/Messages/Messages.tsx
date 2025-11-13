/*******************************************************************************
     VERSION     ROUND    DATE           PIC          DESCRIPTION
		 100-00-01   1     2025.04.25     OFFSHORE-ARMAND       Initial Draft
     100-00-02   2     2025.11.03     RESPONSIVE UPDATE     Made fully responsive
*******************************************************************************/
/*OTHERS*/
import { useMutation, useQuery } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import DeleteConfirmationModal from "@/components/AlertDialogs/DialogConfirmation1";
import * as signalR from "@microsoft/signalr";
/*MODEL*/
import {
  IContactList,
  IContactInfo,
  IMessageList,
} from "@/models/clientModels/Messages/IMessages";

import UIContactList from "./components/ContactList";
import UIMessageList from "./components/MessageList";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Menu, ArrowLeft } from "lucide-react";
/*SERVICES*/
import {
  getContactList,
  getPrivateMessage,
  saveNewMessage,
  saveStarredUnread,
  saveScoutStatus,
  deleteMessage,
  requestError,
} from "@/services/common/messages-service";
import SignalRService from "@/services/signalRService";
import { useQueryClient } from "@tanstack/react-query";
import { Spinner } from "../ui/spinner";

type Props = {
  userType: string;
};

const Messages = ({ userType }: Props) => {
  const [searchParams] = useSearchParams();

  const [contacts, setContacts] = useState<IContactList[]>([]);
  const [contactInfo, setcontactInfo] = useState<IContactInfo | null>({});
  const [messageList, setmessageList] = useState<IMessageList[]>([]);

  const [historyId, setHistoryId] = useState<number>(0);
  const [sender, setsender] = useState<string>("");

  const [receiver, setreceiver] = useState<string>("");
  const [channel_key, setchannel_key] = useState<string>("");
  const [input, setInput] = useState<string>("");
  const [newReceiveMessage, setnewReceiveMessage] = useState<object>({});

  const [arrDelete, setarrDelete] = useState<[]>([]);
  const [isForDeletion, setisForDeletion] = useState<boolean>(false);
  const [hideChatBox, sethideChatBox] = useState<boolean>(false);
  const [ScoutLockConvo, setScoutLockConvo] = useState<boolean>(false);

  // Mobile responsive states
  const [isMobileContactsOpen, setIsMobileContactsOpen] = useState(false);
  const [showMobileChat, setShowMobileChat] = useState(false);

  const MESSAGE_TYPES = {
    DEFAULT: "",
    PRIVATE: "private-message",
    SCOUT: "scout-message",
    EMAIL: "email-sent",
  };
  const [apMessageType, setApMessageType] = useState(MESSAGE_TYPES.PRIVATE);
  const [isScoutMessage, setIsScoutMessage] = useState<boolean>(false);
  const [isInterested, setIsInterested] = useState<boolean>(false);
  const [isNotInterested, setIsNotInterested] = useState<boolean>(false);
  const [isAskQuestion, setIsAskQuestion] = useState<boolean>(false);
  const [intScoutStatus, setIntScoutStatus] = useState<number>(0);
  const [isSeen, setisSeen] = useState<boolean>(true);

  const [privProfilePic, setprivProfilePic] = useState<string>("");
  const [prvName, setprvName] = useState<string>("");
  const [privCompany, setprivCompany] = useState<string>("");
  const [privAppId, setprivAppId] = useState<string>("");

  const [inputFind, setinputFind] = useState<string>("");
  const [isActiveInbox, setIsActiveInbox] = useState<number>(1);
  const [isActiveUnread, setIsActiveUnread] = useState<number>(0);
  const [isActiveStarred, setIsActiveStarred] = useState<number>(0);
  const [contactInputQuery, setContactInputQuery] = useState("");
  const [isSearchState, setisSearchState] = useState<boolean>(false);

  const [isStarred, setisStarred] = useState<boolean>(false);
  const [isUnread, setIsUnread] = useState<boolean>(false);
  const [headerSaveStatus, setheaderSaveStatus] = useState<string>("");

  const [receiverSrcParams, setReceiverSrcParams] = useState<string>("");

  const [isShowHeadStarred, setisShowHeadStarred] = useState<boolean>(false);
  const [isShowHeadUndread, setisShowHeadUndread] = useState<boolean>(false);
  const [isShowHeadDone, setisShowHeadDone] = useState<boolean>(false);
  const [isShowHeadDelete, setisShowHeadDelete] = useState<boolean>(false);
  const [hasUserSelectedContact, setHasUserSelectedContact] = useState(false);

  const [isDeleteConfirmationOpen, setIsDeleteConfirmationOpen] =
    useState(false);
  const [deleteDescMsg, setdeleteDescMsg] = useState<string>("");

  //#region USE EFFECT
  /*save Starred and Unread*/

  //for seen
  useEffect(() => {
    if (apMessageType == MESSAGE_TYPES.SCOUT && isSeen == false) {
      setUserSeen(historyId);
    }
  }, [historyId, channel_key]);

  useEffect(() => {
    if (headerSaveStatus != "" && channel_key != "") {
      if (headerSaveStatus == "starred") {
        mutSaveStarredUnread.mutate({
          channel_key: channel_key,
          saveStatus: isStarred ? 1 : 0,
          saveType: headerSaveStatus,
        });
      } else if (headerSaveStatus == "unread") {
        mutSaveStarredUnread.mutate({
          channel_key: channel_key,
          saveStatus: isUnread ? 1 : 0,
          saveType: headerSaveStatus,
        });
      }
    }
  }, [channel_key, headerSaveStatus]);

  useEffect(() => {
    if (isForDeletion) {
      setisForDeletion(false);
      if (arrDelete.length == 1 && arrDelete[0] == channel_key) {
        //single delete from chat
        setmessageList([]);
        setcontactInfo({
          name: "",
          company: "",
          profilePictureUrl: "",
          isStarred: false,
          isUnread: false,
        });
        setchannel_key("");
        viewStateForPrivateMessage();
        setIsScoutMessage(false);
        setShowMobileChat(false); // Return to contacts on mobile
      }
      chunkDelete();
    }
  }, [arrDelete, isForDeletion]);

  //RECEIVE NEW MESSAGE
  useEffect(() => {
    if (newReceiveMessage.message) {
      const _info = newReceiveMessage.info;
      const _msg = newReceiveMessage.message;
      const _receivedChannelKey = _info.channel_key;
      const _newMessage = _msg.strmessage;
      if (contacts.length > 0) {
        const findContact = contacts.find(
          (x) => x.channel_key == _receivedChannelKey
        );
        if (findContact != "" && findContact !== undefined) {
          if (findContact !== undefined) {
            setContacts((prevContacts) => {
              const updatedContacts = prevContacts.map((contact) =>
                contact.channel_key === _receivedChannelKey
                  ? {
                      ...contact,
                      unreadCount: parseInt(contact.unreadCount + 1),
                      lastMessage: _newMessage,
                    }
                  : contact
              );
              return updatedContacts.sort((a, b) =>
                a.channel_key === _receivedChannelKey
                  ? -1
                  : b.channel_key === _receivedChannelKey
                  ? 1
                  : 0
              );
            });
          }
        } else {
          _info.unreadCount = _info.unreadCount + 1;
          setContacts((prevNotifications) => [...prevNotifications, _info]);
        }
      } else {
        _info.unreadCount = _info.unreadCount + 1;
        setContacts((prevNotifications) => [...prevNotifications, _info]);
      }
      if (channel_key != "" && channel_key == _info.channel_key) {
        setmessageList((prevMessages) => [...prevMessages, _msg]);
      }
    } else if (newReceiveMessage.apMessageType == MESSAGE_TYPES.SCOUT) {
      const _info = newReceiveMessage.info;
      const _newMessage = _info.lastMessage;
      const _receivedChannelKey = _info.channel_key;
      const _intScoutStatus = newReceiveMessage.intScoutStatus;
      const _setName = _intScoutStatus == 2 ? _info.name : "******";

      if (contacts.length > 0) {
        const findContact = contacts.find(
          (x) => x.channel_key == _receivedChannelKey
        );
        if (findContact != "" && findContact !== undefined) {
          if (findContact !== undefined) {
            setContacts((prevContacts) => {
              const updatedContacts = prevContacts.map((contact) =>
                contact.channel_key === _receivedChannelKey
                  ? {
                      ...contact,
                      unreadCount: parseInt(contact.unreadCount + 1),
                      lastMessage: _newMessage,
                    }
                  : contact
              );
              return updatedContacts.sort((a, b) =>
                a.channel_key === _receivedChannelKey
                  ? -1
                  : b.channel_key === _receivedChannelKey
                  ? 1
                  : 0
              );
            });
          }
          if (channel_key == _receivedChannelKey) {
            const dContactInfo: IContactInfo = {
              messageType: _info.messageType,
              scoutStatus: _intScoutStatus,
              userType: _info.userType,
              profilePictureUrl: _info.profilePictureUrl,
              name: _info.name,
              company: _info.company,
              isStarred: 0,
              isUnread: 0,
            };
            setcontactInfo(dContactInfo);
            setApMessageType(MESSAGE_TYPES.SCOUT);
            resetScoutViewState();
            setIsScoutMessage(true);
            scoutMessageViewState(_intScoutStatus);
            scoutMessageStrState(_intScoutStatus);
          }
        } else {
          _info.unreadCount = _info.unreadCount + 1;
          setContacts((prevNotifications) => [...prevNotifications, _info]);
        }
      } else {
        _info.unreadCount = _info.unreadCount + 1;
        setContacts((prevNotifications) => [...prevNotifications, _info]);
      }
    }
  }, [newReceiveMessage]);

  useEffect(() => {
    if (sender == "") return;
    
    SignalRService.startConnection("send-message", "applicant").then(() => {
      SignalRService.connectToUser("myChannel", sender);
      SignalRService.newMessage((newArr) => {
        console.log(JSON.parse(newArr))
        setnewReceiveMessage(JSON.parse(newArr));
      });
    });
  }, [sender]);

  useEffect(() => {
    const userId = searchParams.get("a");
    if (userId) {
      setReceiverSrcParams(userId);
    }
  }, [searchParams]);

  useEffect(() => {
    if (channel_key && receiver) {
      resetScoutViewState();
      setHasUserSelectedContact(true);
      setShowMobileChat(true); // Show chat on mobile when contact selected
      mutgetPrivateMessage.mutate({ channel_key });
      console.log(channel_key, receiver, hasUserSelectedContact, "🚀 OPENED");
    }
  }, [channel_key, receiver]);

  useEffect(() => {
    console.log(apMessageType);

    if (MESSAGE_TYPES.SCOUT == apMessageType) {
      chatBoxViewState();
    }
  }, [
    apMessageType,
    isInterested,
    isNotInterested,
    isNotInterested,
    isAskQuestion,
  ]);
  //#endregion

  //#region CLICK METHOD
  const viewStateForPrivateMessage = () => {
    setIsInterested(false);
    setIsNotInterested(false);
    setIsAskQuestion(false);
  };

  const handleSubmitMessage = (sendNewMessage: string) => {
    mutSaveNewMessage.mutate({
      message: sendNewMessage,
      receiver: receiver,
      apMessageType: apMessageType,
      channel_key: channel_key,
    });
  };

  const showAllHeadButtonBox = () => {
    setisShowHeadStarred(true);
    setisShowHeadUndread(true);
    setisShowHeadDone(true);
    setisShowHeadDelete(userType == "applicant");
  };

  const updateScoutStatus = (v: number) => {
    setIntScoutStatus(v);
    mutSaveScoutStatus.mutate({
      historyId: historyId,
      scoutStatus: v,
      receiver: receiver,
      channel_key: channel_key,
    });
  };

  const btnUpdateStarred = () => {
    if (channel_key) {
      setisStarred((prev) => (prev === false ? true : false));
      setheaderSaveStatus("starred");
    }
  };

  const btnUpdateUnread = () => {
    if (channel_key) {
      setIsUnread((prev) => (prev === false ? true : false));
      setheaderSaveStatus("unread");
    }
  };

  const setUserSeen = (HistoryId: number) => {
    triggerHistoryLogs({
      id: HistoryId,
      responseStatus: "Seen",
    });
  };

  const makeChannel = (
    messageType: string,
    mSender: string,
    mReceiver: string
  ) => {
    return `${messageType}-${mSender}${mReceiver}`;
  };

  const resetScoutViewState = () => {
    setIsScoutMessage(false);
    setIsInterested(false);
    setIsNotInterested(false);
    setIsAskQuestion(false);
  };

  const scoutMessageViewState = (_status: number) => {
    if (_status == 2) {
      setIsInterested(true);
    } else if (_status == 3) {
      setIsNotInterested(true);
    } else if (_status == 4) {
      setIsAskQuestion(true);
    }
    setIsScoutMessage(true);
  };

  const scoutMessageStrState = (_status: number) => {
    if (_status == 1) {
      return "Seen";
    } else if (_status == 2) {
      return "Interested";
    } else if (_status == 3) {
      return "Not Interested";
    } else if (_status == 4) {
      return "Ask a Question";
    }
  };

  const chatBoxViewState = () => {
    if (apMessageType == MESSAGE_TYPES.SCOUT) {
      const cond1 =
        isScoutMessage == false &&
        isInterested == false &&
        isNotInterested == false &&
        isAskQuestion == false;
      const cond2 = isNotInterested || isInterested;
      if (isAskQuestion) {
        sethideChatBox(false);
      } else {
        sethideChatBox(cond1 || cond2);
      }
    }
  };

  const openPrivateMessage = () => {
    console.log({
      a: receiver,
      b: channel_key,
    });
    const chk1_new = `${MESSAGE_TYPES.PRIVATE}-${sender}${receiver}`;
    const chk2 = `${MESSAGE_TYPES.PRIVATE}-${receiver}${sender}`;

    const findInbox = contacts.find(
      (x) => x.channel_key == chk1_new || x.channel_key == chk2
    );
    if (findInbox != "" && findInbox !== undefined) {
      resetScoutViewState();
      setTimeout(() => {
        setreceiver(findInbox.receiverCode);
        setchannel_key(findInbox.channel_key);
        setApMessageType(MESSAGE_TYPES.PRIVATE);
        mutgetPrivateMessage.mutate({
          channel_key: findInbox.channel_key,
        });
      }, 100);
    } else {
      resetScoutViewState();
      setTimeout(() => {
        setreceiver(receiver);
        setchannel_key(chk1_new);
        setApMessageType(MESSAGE_TYPES.PRIVATE);
        mutgetPrivateMessage.mutate({
          channel_key: chk1_new,
        });
      }, 100);
    }
  };

  const clickSelectedDelete = () => {
    setdeleteDescMsg("Are you sure you want to delete this message?");
    setIsDeleteConfirmationOpen(true);
    setarrDelete((prev) =>
      prev.includes(channel_key) ? prev : [...prev, channel_key]
    );
  };

  const handleconfirmDelete = () => {
    setisForDeletion(true);
  };

  const chunkDelete = () => {
    for (let index = 0; index < arrDelete.length; index++) {
      deleteSingle(arrDelete[index]);
    }
  };

  const deleteSingle = (v: string) => {
    mutDeleteMessage.mutate({
      channel_key: v,
    });
  };

  const handleBackToContacts = () => {
    setShowMobileChat(false);
  };
  //#endregion

  //#region MUTATE
  const queryClient = useQueryClient();

  const {
    data: _contactList,
    isLoading: getContactListLoading,
    refetch: refetchContactList,
  } = useQuery({
    queryFn: () =>
      getContactList({
        inputFind: inputFind == "" || inputFind == null ? "empty" : inputFind,
        unread: isActiveUnread,
        starred: isActiveStarred,
        findState: isSearchState ? "0" : "1",
      }),
    queryKey: [
      "messages",
      contactInputQuery,
      isActiveUnread,
      isActiveStarred,
      isActiveInbox,
    ],
  });

  useEffect(() => {
    const init = async () => {
      await SignalRService.startConnection("send-message", "applicant");
      SignalRService.receiveMessage(() => {
        refetchContactList();
        console.log("Receive Message Signal R");
      });
      SignalRService.newMessage((newArr) => {
        setnewReceiveMessage(newArr);
        console.log("New Message Signal R");
      });
    };

    init();

    return () => {
      SignalRService.stopConnection();
    };
  }, []);

  useEffect(() => {
    if (_contactList) {
      const d = _contactList;
      if (isActiveUnread == 1 || isActiveStarred) {
        setcontactInfo({
          name: "",
          company: "",
          profilePictureUrl: "",
          isStarred: false,
          isUnread: false,
        });
        setchannel_key("");
        setmessageList([]);
        setisStarred(false);
        setIsUnread(false);
      }
      if (d.success) {
        setContacts(d.data);
        setTimeout(() => {
          setsender(d.sender);
          if (d.data.length > 0) {
            if (receiverSrcParams != "") {
              const findInbox = contacts.find(
                (c) => c.receiverCode == receiverSrcParams
              );
              if (findInbox != "" && findInbox !== undefined) {
                const dtrow = d.data[contacts.indexOf(findInbox)];
                setchannel_key(dtrow.channel_key);
                setreceiver(dtrow.receiverCode);
              } else {
                setisShowHeadStarred(false);
                setisShowHeadUndread(false);
                setisShowHeadDone(false);
                setisShowHeadDelete(false);
                setreceiver(receiverSrcParams);
                setchannel_key(
                  makeChannel(
                    MESSAGE_TYPES.PRIVATE,
                    d.sender,
                    receiverSrcParams
                  )
                );
              }
            } else {
              const dtrow = d.data[0];
              setchannel_key(dtrow.channel_key);
              setreceiver(dtrow.receiverCode);
            }
          } else {
            setreceiver(receiverSrcParams);
            setchannel_key(
              makeChannel(MESSAGE_TYPES.PRIVATE, d.sender, receiverSrcParams)
            );
          }
        }, 400);
      } else {
        requestError(d.msg);
      }
    }
  }, [_contactList]);

  const mutgetPrivateMessage = useMutation({
    mutationFn: getPrivateMessage,
    onSuccess: (d) => {
      sethideChatBox(false);
      setIsScoutMessage(false);
      if (d.success) {
        if (d.data.length == 0) {
          setHasUserSelectedContact(true);
        }
        const contact = d.contactInfo ?? {
          messageType: apMessageType,
          scoutStatus: 0,
          userType: d.privateMsgInfo.userType,
          profilePictureUrl: d.privateMsgInfo.profilePictureUrl,
          name: d.privateMsgInfo.name,
          company: d.privateMsgInfo.companyName,
          isStarred: false,
          isUnread: false,
        };
        const dt: IContactInfo = {
          messageType: contact.messageType,
          scoutStatus: contact.scoutStatus,
          userType: contact.userType,
          profilePictureUrl: contact.profilePictureUrl,
          name: contact.name,
          company: contact.company,
          isStarred: contact.isStarred === 1 || contact.isStarred === true,
          isUnread: contact.isUnread === 1 || contact.isUnread === true,
        };
        setApMessageType(dt.messageType);
        if (dt.messageType == MESSAGE_TYPES.SCOUT) {
          scoutMessageViewState(dt.scoutStatus);
          setIntScoutStatus(dt.scoutStatus);
          setprivProfilePic(dt.profilePictureUrl);
          setprvName(dt.name);
          setprivCompany(dt.company);
          setprivAppId(d.privateMsgInfo.appUserId);
          setHistoryId(d.contactInfo.historyId);
          setisSeen(d.isSeen);
        }
        setcontactInfo(dt);
        setIsUnread(dt.isUnread);
        setisStarred(dt.isStarred);
        setmessageList(d.data);
        if (apMessageType == MESSAGE_TYPES.PRIVATE && d.data.length > 0) {
          showAllHeadButtonBox();
        }
      }
    },
    onError: (error: object) => {},
  });

  const mutSaveNewMessage = useMutation({
    mutationFn: saveNewMessage,
    onSuccess: (dt) => {
      if (dt.success) {
        const sendNewMessage = dt.sendNewMessage;
        const fromDBInfo = dt.details;
        const db_userType = fromDBInfo.userType;
        const mine: IMessageList = {
          channel_key: channel_key,
          messageType: db_userType,
          senderCode: sender,
          receiverCode: receiver,
          strmessage: sendNewMessage,
          getTimeAgo: fromDBInfo.getTimeAgo,
          profilePictureUrl: fromDBInfo.profilePictureUrl,
          name: fromDBInfo.name,
        };

        const setUserInfo: IContactList = {
          channel_key: channel_key,
          messageType: contactInfo.messageType,
          receiverCode: sender,
          userType: db_userType,
          lastMessage: sendNewMessage,
          getTimeAgo: fromDBInfo.getTimeAgo,
          profilePictureUrl: contactInfo.profilePictureUrl,
          name: contactInfo.name,
          unreadCount: 0,
          isSeen: 0,
          company: contactInfo.company,
        };

        setmessageList((prevMessages) => [...prevMessages, mine]);
        SignalRService.startConnection("send-message", db_userType).then(() => {
          SignalRService.connectToUser("myChannel", receiver);
          SignalRService.sendMessage(
            "SendMessageToNewUser",
            receiver,
            JSON.stringify({
              info: setUserInfo,
              message: mine,
            })
          );

          setTimeout(() => {
            const paramsbadge = {
              hasNewMsg: true,
              receiver: "bullet-msg-badge-" + receiver,
            };
            SignalRService.startConnection("send-message", db_userType).then(
              () => {
                SignalRService.connectToUser(
                  "msgBadgeConnection",
                  paramsbadge.receiver
                );
                SignalRService.sendMessage(
                  "sendBulletBadge",
                  paramsbadge.receiver,
                  JSON.stringify(paramsbadge)
                );
              }
            );

            const contactExists = contacts.some(
              (c) => c.channel_key === channel_key
            );
            if (contactExists) {
              setContacts((prevContacts) =>
                prevContacts.map((contact) =>
                  contact.channel_key === channel_key
                    ? {
                        ...contact,
                        unreadCount: 0,
                        lastMessage: "You : " + sendNewMessage,
                        getTimeAgo: fromDBInfo.getTimeAgo,
                      }
                    : contact
                )
              );
            } else {
              showAllHeadButtonBox();
              setContacts((prevNotifications) => [
                ...prevNotifications,
                setUserInfo,
              ]);
            }
          }, 300);
        });
      }
    },
    onError: (error: object) => {},
  });

  const mutSaveStarredUnread = useMutation({
    mutationFn: saveStarredUnread,
    onSuccess: (d) => {
      if (d.success) {
        console.log(headerSaveStatus);
        if (headerSaveStatus == "starred") {
          setisStarred(isStarred);
          setcontactInfo({
            ...contactInfo,
            isStarred: isStarred,
          });
        } else if (headerSaveStatus == "unread") {
          setcontactInfo({
            ...contactInfo,
            isUnread: isUnread,
          });
        }

        setheaderSaveStatus("");
      }
    },
    onError: (error: object) => {},
  });

  const mutSaveScoutStatus = useMutation({
    mutationFn: saveScoutStatus,
    onSuccess: (d) => {
      if (d.success) {
        const x1 = "client";
        SignalRService.startConnection("send-message", x1).then(() => {
          SignalRService.connectToUser("myChannel", receiver);
          const dt = d.data.contactInfo;
          const setUserInfo: IContactList = {
            channel_key: channel_key,
            messageType: MESSAGE_TYPES.SCOUT,
            receiverCode: sender,
            userType: dt.userType,
            lastMessage: scoutMessageStrState(intScoutStatus),
            getTimeAgo: d.data.getTimeAgo,
            profilePictureUrl: dt.profilePictureUrl,
            name: dt.name,
            unreadCount: 0,
            isSeen: 0,
            company: dt.company,
          };

          const objReceiveScoutMessage = {
            receiver: receiver,
            apMessageType: apMessageType,
            channel_key: channel_key,
            intScoutStatus: intScoutStatus,
            info: setUserInfo,
            applicantSender: sender,
          };

          SignalRService.sendMessage(
            "ReceiveScoutMessage",
            receiver,
            JSON.stringify(objReceiveScoutMessage)
          );
          triggerHistoryLogs({
            id: d.data.contactInfo.historyId,
            responseStatus: scoutMessageStrState(intScoutStatus),
          });
        });

        viewStateForPrivateMessage();
        scoutMessageViewState(parseInt(d.data.scoutStatus));
      }
    },
    onError: (error: object) => {},
  });

  const triggerHistoryLogs = (v: object) => {
    SignalRService.startConnection("send-message", "client").then(() => {
      SignalRService.connectToUser("scoutHistoryConnection", "scout-history");
      SignalRService.sendMessage(
        "SendscoutHistory",
        "scout-history",
        JSON.stringify(v)
      );
    });
  };

  const mutDeleteMessage = useMutation({
    mutationFn: deleteMessage,
    onSuccess: (d) => {
      if (d.success) {
        const xfind = contacts.find((x) => x.channel_key == d.ids);
        if (xfind != "" && xfind !== undefined) {
          setContacts((prev) =>
            prev.filter((item) => item.channel_key !== xfind.channel_key)
          );
        }
      }
    },
    onError: (error: object) => {},
  });
  //#endregion

  console.log(_contactList, "Data contact list");

  return (
    <>
      {/* Mobile Layout */}
      <div className="block md:hidden mt-3">
        {!showMobileChat ? (
          // Mobile Contacts View
          <div className="w-full">
            {getContactListLoading ? (
              <Card className="rounded h-[calc(100vh-120px)] bg-background p-4">
                <div className="h-full flex flex-col justify-center items-center">
                  <div>Loading</div>
                  <Spinner size={"large"} />
                </div>
              </Card>
            ) : (
              <UIContactList
                contacts={contacts}
                setContacts={setContacts}
                channel_key={channel_key}
                setreceiver={setreceiver}
                setchannel_key={setchannel_key}
                arrDelete={arrDelete}
                setarrDelete={setarrDelete}
                handleconfirmDelete={handleconfirmDelete}
                isActiveInbox={isActiveInbox}
                isActiveUnread={isActiveUnread}
                isActiveStarred={isActiveStarred}
                contactInputQuery={contactInputQuery}
                setIsActiveInbox={setIsActiveInbox}
                setIsActiveUnread={setIsActiveUnread}
                setIsActiveStarred={setIsActiveStarred}
                setContactInputQuery={setContactInputQuery}
                inputFind={inputFind}
                setinputFind={setinputFind}
                isSearchState={isSearchState}
                setisSearchState={setisSearchState}
                userType={userType}
                setHasUserSelectedContact={setHasUserSelectedContact}
              />
            )}
          </div>
        ) : (
          // Mobile Chat View with Back Button
          <div className="w-full">
            <div className="mb-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleBackToContacts}
                className="flex items-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Contacts
              </Button>
            </div>
            {mutgetPrivateMessage.isPending ? (
              <Card className="rounded h-[calc(100vh-180px)] bg-background p-4">
                <div className="h-full flex flex-col justify-center items-center">
                  <div>Loading</div>
                  <Spinner size={"large"} />
                </div>
              </Card>
            ) : (
              <UIMessageList
                messageList={messageList}
                setmessageList={setmessageList}
                sender={sender}
                receiver={receiver}
                contactsSelected={contactInfo}
                setcontactInfo={setcontactInfo}
                onSubmitMessage={handleSubmitMessage}
                channel_key={channel_key}
                setchannel_key={setchannel_key}
                isInterested={isInterested}
                isNotInterested={isNotInterested}
                isAskQuestion={isAskQuestion}
                isScoutMessage={isScoutMessage}
                setIsScoutMessage={setIsScoutMessage}
                apMessageType={apMessageType}
                setApMessageType={setApMessageType}
                privProfilePic={privProfilePic}
                prvName={prvName}
                privCompany={privCompany}
                privAppId={privAppId}
                updateScoutStatus={updateScoutStatus}
                clickSelectedDelete={clickSelectedDelete}
                isStarred={isStarred}
                setisStarred={setisStarred}
                isUnread={isUnread}
                setIsUnread={setIsUnread}
                btnUpdateStarred={btnUpdateStarred}
                btnUpdateUnread={btnUpdateUnread}
                isShowHeadStarred={isShowHeadStarred}
                isShowHeadUndread={isShowHeadUndread}
                isShowHeadDone={isShowHeadDone}
                isShowHeadDelete={isShowHeadDelete}
                userType={userType}
                openPrivateMessage={openPrivateMessage}
                hideChatBox={hideChatBox}
                ScoutLockConvo={ScoutLockConvo}
              />
            )}
          </div>
        )}
      </div>

      {/* Tablet/Desktop Layout */}
      <div className="hidden md:grid grid-cols-messages-grid h-auto gap-2 bg-background mt-3">
        {getContactListLoading ? (
          <div className="p-[2px] bg-primary-gradient rounded-lg h-fit">
            <Card className="rounded h-[calc(100vh-85px-129px)] bg-background p-4">
              <div className="h-full flex flex-col justify-center items-center">
                <div>Loading</div>
                <Spinner size={"large"} />
              </div>
            </Card>
          </div>
        ) : (
          <UIContactList
            contacts={contacts}
            setContacts={setContacts}
            channel_key={channel_key}
            setreceiver={setreceiver}
            setchannel_key={setchannel_key}
            arrDelete={arrDelete}
            setarrDelete={setarrDelete}
            handleconfirmDelete={handleconfirmDelete}
            isActiveInbox={isActiveInbox}
            isActiveUnread={isActiveUnread}
            isActiveStarred={isActiveStarred}
            contactInputQuery={contactInputQuery}
            setIsActiveInbox={setIsActiveInbox}
            setIsActiveUnread={setIsActiveUnread}
            setIsActiveStarred={setIsActiveStarred}
            setContactInputQuery={setContactInputQuery}
            inputFind={inputFind}
            setinputFind={setinputFind}
            isSearchState={isSearchState}
            setisSearchState={setisSearchState}
            userType={userType}
            setHasUserSelectedContact={setHasUserSelectedContact}
          />
        )}

        {mutgetPrivateMessage.isPending ? (
          <div className="p-[2px] bg-primary-gradient rounded-lg h-fit">
            <Card className="rounded h-[calc(100vh-85px-129px)] bg-background p-4">
              <div className="h-full flex flex-col justify-center items-center">
                <div>Loading</div>
                <Spinner size={"large"} />
              </div>
            </Card>
          </div>
        ) : (
          <UIMessageList
            messageList={messageList}
            setmessageList={setmessageList}
            sender={sender}
            receiver={receiver}
            contactsSelected={contactInfo}
            setcontactInfo={setcontactInfo}
            onSubmitMessage={handleSubmitMessage}
            channel_key={channel_key}
            setchannel_key={setchannel_key}
            isInterested={isInterested}
            isNotInterested={isNotInterested}
            isAskQuestion={isAskQuestion}
            isScoutMessage={isScoutMessage}
            setIsScoutMessage={setIsScoutMessage}
            apMessageType={apMessageType}
            setApMessageType={setApMessageType}
            privProfilePic={privProfilePic}
            prvName={prvName}
            privCompany={privCompany}
            privAppId={privAppId}
            updateScoutStatus={updateScoutStatus}
            clickSelectedDelete={clickSelectedDelete}
            isStarred={isStarred}
            setisStarred={setisStarred}
            isUnread={isUnread}
            setIsUnread={setIsUnread}
            btnUpdateStarred={btnUpdateStarred}
            btnUpdateUnread={btnUpdateUnread}
            isShowHeadStarred={isShowHeadStarred}
            isShowHeadUndread={isShowHeadUndread}
            isShowHeadDone={isShowHeadDone}
            isShowHeadDelete={isShowHeadDelete}
            userType={userType}
            openPrivateMessage={openPrivateMessage}
            hideChatBox={hideChatBox}
            ScoutLockConvo={ScoutLockConvo}
          />
        )}
      </div>

      <DeleteConfirmationModal
        title={"Delete Message"}
        description={deleteDescMsg}
        isOpen={isDeleteConfirmationOpen}
        onOpenChange={setIsDeleteConfirmationOpen}
        onConfirm={handleconfirmDelete}
        confirmString={"Delete"}
      />
    </>
  );
};

export default Messages;

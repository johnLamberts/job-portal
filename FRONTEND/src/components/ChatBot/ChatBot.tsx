import { useEffect, useState } from "react";
import ChatBot from "react-chatbotify";
import { _applicantAuthService } from "@/services/applicant/AuthService";
import { useSearchParams } from "react-router-dom";

// Functional component using props
type Props = {};

const ChatBotify = (props: Props) => {
  const [Question, setQuestion] = useState("");
  const [Category, setCategory] = useState("");
  const [CategoryID, setCategoryID] = useState(0);
  const [TargetUser, setTargetUser] = useState("");
  const [QuestionList, setQuestionList] = useState<any[]>([]);
  const [searchParams] = useSearchParams();
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [optionResponse, setoptionResponse] = useState<any[]>([]);
  const [autoUser, setAutoUser] = useState(false);

  useEffect(() => {
    const initParams = async () => {
      const filename = searchParams.get("redirect");
      const idParam = searchParams.get("id");
      const user = searchParams.get("user");

      if (filename === "true") {
        setIsOpen(true);
      }
      if (user) {
        const userType = user === "Employer" ? "Client" : user;
        setTargetUser(userType);
        setCategory(user);
        setAutoUser(true);
        setCategoryID(Number(idParam));

        const response = await getCategoryOptions(userType);
        setoptionResponse(response);
      }
    };

    initParams();
  }, [searchParams]);

  const request = {
    TargetUser,
    Question,
    CategoryID,
  };

  const getCategoryOptions = async (TargetUser: string) => {
    const response = await _applicantAuthService.getCategoryOptions(TargetUser);

    return response;
  };

  const handleGetAnswer = async () => {
    console.log(request, "UYYYYYYYYYYYYYYY");
    const result = await _applicantAuthService.getQuestionAnswer(request);
    return String(result);
  };

  const getQuestionList = async (req: any) => {
    const result = await _applicantAuthService.getQuestionList(req);
    const questionsList = Object.values(result);
    setQuestionList(questionsList);
    return questionsList;
  };

  const flow = {
    start: {
      message: async (params: any) => {
        await params.injectMessage("Hi! I’m FAQBot, here to assist you.");
        console.log(autoUser, TargetUser, CategoryID);
        if (autoUser && TargetUser && CategoryID) {
          const response = await getCategoryOptions(TargetUser);
          setoptionResponse(response);

          const req = {
            TargetUser,
            CategoryID,
          };
          const result = await getQuestionList(req);
          if (result.length === 0) {
            params.goToPath("ask_choice2");
          } else if (result.length == 1) {
            const res = await _applicantAuthService.getQuestionAnswer({
              TargetUser,
              CategoryID,
              Question: result[0].toString(),
            });

            let rawAnswer = "";

            if (typeof res === "string") {
              rawAnswer = res;
            } else if (res?.answer) {
              rawAnswer = res.answer;
            }
            if (!rawAnswer) {
              await params.injectMessage("Sorry, I couldn't find an answer.");
              params.goToPath("next");
              return;
            }

            // clean HTML
            const plainAnswer = rawAnswer
              .replace(/<div>/g, "\n")
              .replace(/<br\s*\/?>/g, "\n")
              .replace(/<[^>]*>/g, "") // remove HTML tags
              .replace(/&nbsp;/g, " ") // replace non-breaking spaces
              .replace(/&amp;/g, "&") // decode &
              .replace(/&lt;/g, "<") // decode <
              .replace(/&gt;/g, ">") // decode >
              .replace(/\s+\n/g, "\n") // clean spaces before newlines
              .trim();

            await params.injectMessage(result[0].toString(), "user");
            await params.injectMessage(plainAnswer);
            params.goToPath("loop");
          } else {
            params.goToPath("loop");
          }
          return;
        }
        return "Please choose user type below.";
      },
      options: ["Applicant", "Employer"],
      function: async (params: any) => {
        let userType = params.userInput;
        if (userType === "Employer") {
          userType = "Client";
        }

        setTargetUser(userType);
        setCategory(params.userInput);

        const response = await getCategoryOptions(userType);
        setoptionResponse(response);
      },
      path: "next",
      chatDisabled: true,
    },

    next: {
      message: async (params: any) => {
        if (!autoUser || !CategoryID) {
          await params.injectMessage("Please select a category");
          return;
        }
      },
      options: async (params: any) => {
        if (!autoUser || !CategoryID) {
          return optionResponse.map((u: any) => u.categoryName);
        }
        return [];
      },
      function: async (params: any) => {
        let categoryID = CategoryID;
        const constID = optionResponse.find(
          (u: any) => u.categoryName === params.userInput
        );

        if (!autoUser && constID) {
          categoryID = constID.categoryID;
          setCategoryID(categoryID);
        }

        const req = {
          TargetUser,
          CategoryID: categoryID,
        };

        const result = await getQuestionList(req);
        if (result.length === 0) {
          params.goToPath("ask_choice2");
        } else {
          params.goToPath("ask_choice1");
        }
      },
      chatDisabled: true,
    },

    ask_choice1: {
      message: async (params: any) => {
        await params.injectMessage(
          "Choose a question from the list below or type your own"
        );
      },
      checkboxes: {
        items: QuestionList,
        max: 1,
      },
      chatDisabled: false,
      function: (params: any) => setQuestion(params.userInput),
      path: "loop",
    },

    ask_choice2: {
      message: async (params: any) => {
        await params.injectMessage("No available Question found.");
        await params.injectMessage("Do you need any other help?");
        params.goToPath("next");
      },
      chatDisabled: true,
    },

    loop: {
      message: async (params: any) => {
        const result = await handleGetAnswer();
        await params.injectMessage(result);
        await params.injectMessage("Do you need any other help?");
        params.goToPath("next");
      },
      chatDisabled: true,
    },
  };

  return (
    <div>
      <ChatBot
        settings={{
          chatWindow: { defaultOpen: isOpen },
          botBubble: { simStream: true },
        }}
        styles={{
          headerStyle: {
            fontWeight: "bold",
            fontSize: "20px",
          },
          userBubbleStyle: {
            textAlign: "left",
          },
          emojiButtonStyle: {
            display: "none",
          },
          fileAttachmentButtonStyle: {
            display: "none",
          },
          notificationButtonStyle: {
            display: "none",
          },
        }}
        flow={flow}
      />
    </div>
  );
};

export default ChatBotify;
function setOpen(arg0: boolean) {
  throw new Error("Function not implemented.");
}

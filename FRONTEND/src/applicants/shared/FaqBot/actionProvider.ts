import { createChatBotMessage } from "react-chatbot-kit";
import { Faq } from "./types";

class ActionProvider {
  private createMessage: typeof createChatBotMessage;
  private setState: React.Dispatch<React.SetStateAction<any>>;

  constructor(
    createChatBotMessageParam: typeof createChatBotMessage,
    setStateFunc: React.Dispatch<React.SetStateAction<any>>
  ) {
    this.createMessage = createChatBotMessage;
    this.setState = setStateFunc;
  }

  handleCategory = (category: string) => {
    const faqs: Faq[] = [
      {
        id: 1,
        question: "How do I create a new account?",
        answer:
          "To create a new account, click on the 'Sign Up' button on the homepage and follow the instructions to register.",
        category: "Account",
      },
      {
        id: 2,
        question: "What payment methods are available?",
        answer: "We accept payments via credit card, debit card, and PayPal.",
        category: "Payments",
      },
      // Add other FAQs here
    ];

    const filteredFaqs = faqs.filter((faq) => faq.category === category);

    const messages = filteredFaqs.map((faq) =>
      this.createMessage(`Q: ${faq.question}\nA: ${faq.answer}`)
    );

    this.setState((prev: any) => ({
      ...prev,
      messages: [...prev.messages, ...messages],
    }));
  };

  handleDefault = () => {
    const message = this.createChatBotMessage(
      "Sorry, I didn't understand that. Please type a category like 'Account' or 'Payments'."
    );

    this.setState((prev: any) => ({
      ...prev,
      messages: [...prev.messages, message],
    }));
  };
}

export default ActionProvider;

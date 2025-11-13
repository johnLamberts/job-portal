import { createChatBotMessage } from "react-chatbot-kit";

const config = {
  botName: "FAQBot",
  initialMessages: [
    createChatBotMessage(
      "Hi! I’m FAQBot. How can I help you? Type a category like 'Account' or 'Payments'."
    ),
  ],
  customStyles: {
    botMessageBox: {
      backgroundColor: "#376B7E",
    },
    chatButton: {
      backgroundColor: "#5ccc9d",
    },
  },
};

export default config;

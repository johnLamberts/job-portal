import { ActionProviderType } from "./types";

class MessageParser {
  private actionProvider: ActionProviderType;

  constructor(actionProvider: ActionProviderType) {
    this.actionProvider = actionProvider;
  }

  parse(message: string) {
    const lowerCaseMessage = message.toLowerCase();

    if (lowerCaseMessage.includes("account")) {
      this.actionProvider.handleCategory("Account");
    } else if (lowerCaseMessage.includes("payment")) {
      this.actionProvider.handleCategory("Payments");
    } else if (lowerCaseMessage.includes("subscription")) {
      this.actionProvider.handleCategory("Subscription");
    } else if (lowerCaseMessage.includes("security")) {
      this.actionProvider.handleCategory("Security");
    } else if (lowerCaseMessage.includes("support")) {
      this.actionProvider.handleCategory("Support");
    } else if (lowerCaseMessage.includes("job posting")) {
      this.actionProvider.handleCategory("Job Posting");
    } else {
      this.actionProvider.handleDefault();
    }
  }
}

export default MessageParser;

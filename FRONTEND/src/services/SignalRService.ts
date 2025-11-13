import * as signalR from "@microsoft/signalr";
import { ports_userrole } from "@/helpers/signalr_ports";
class SignalRService {
  private connection: signalR.HubConnection;
  private waitForConnectedState = async () => {
    const delay = (ms: number) => new Promise((res) => setTimeout(res, ms));
    let retries = 10;

    while (retries-- > 0) {
      if (this.connection?.state === signalR.HubConnectionState.Connected)
        return;
      await delay(100);
    }

    throw new Error("SignalR did not reach Connected state.");
  };

  startConnection = async (habName: string, userRoles: string = "client") => {
    let self = this;
    self.connection = new signalR.HubConnectionBuilder()
      .withUrl(`${self.getPorts(userRoles)}/${habName}`, {
        skipNegotiation: true,
        transport: signalR.HttpTransportType.WebSockets,
      })
      .withAutomaticReconnect()
      .build();
      await self.connection
      .start()
      .then(function () {
        // console.log(
        //   `Connected to SignalR Hub to : ${self.getPorts(userRoles)}/${habName}`
        // );
        // console.log(`Port from : ${userRoles}`);
      })
      .catch(function (err) {
        return console.error(err.toString());
      });
  };

  getPorts = (userRoles: string) => {
    return ports_userrole(userRoles).ports;
  };

  stopConnection = async () => {
    if (this.connection) {
      await this.connection.stop();
      //console.log("SignalR Disconnected.");
    }
  };

  sendNotifyAnnouncement = async (eventName: string, _announceParams: obj) => {
    if (this.connection.state !== signalR.HubConnectionState.Connected) {
      //console.warn("Cannot send banner, SignalR is not connected.");
      return;
    }
    try {
      await this.connection.invoke(eventName, _announceParams);
    } catch (error) {
      //console.error("Error sending banner:", error);
    }
  };
  receiveNotifyAnnouncement = async () => {};
  subscribeToEvent = async (eventName: string, callback: obj) => {
    if (this.connection) {
      this.connection.on(eventName, callback);
    }
  };

  //#region
  leaveChannel = async (userID: string) => {
    //this.connection.invoke(eventName); // Replace with the actual user ID
    await this.connection.invoke("Leave", userID);
  };
  // connectToUser = async (eventName: string, userID: int) => {
  //   this.connection.invoke(eventName, userID); // Replace with the actual user ID
  // };
  // sendMessage = async (eventName: string, userID: int, message: string) => {
  //   await this.connection.invoke(eventName, userID, message);
  // };

  // connectToUser = async (eventName: string, userID: number) => {
  //   await this.waitForConnectedState();
  //   //should be string to connect channel name lol
  //   await this.connection.invoke(eventName, String(userID));
  // };
  connectToUser = async (eventName: string, userID: string) => {
    //await this.waitForConnectedState();
    //should be string to connect channel name lol
    await this.connection.invoke(eventName, userID);
  };
  connectChannel = async (userID: string) => {
    //await this.waitForConnectedState();
    await this.connection.invoke("ConnectChannel", userID);
  };

  // sendMessage = async (eventName: string, userID: number, message: string) => {
  //   console.log("eventName", eventName);
  //   await this.waitForConnectedState();
  //   await this.connection.invoke(eventName, String(userID), message);
  // };

  sendMessage = async (eventName: string, userID: string, message: string) => {
    console.log("eventName", eventName);
    await this.waitForConnectedState();
    await this.connection.invoke(eventName, userID, message);
  };

  receiveMessage = (callback: (message: any) => void) => {
    this.connection.on("addMessage", (message) => {
      callback(message);
    });
  };
  newMessage = (callback: (message: any) => void) => {
    this.connection.on("newMessage", (message) => {
      callback(message);
    });
  };
  receiveScoutMessage = (callback: (message: any) => void) => {
    this.connection.on("receiveScoutMessage", (message) => {
      callback(message);
    });
  };
  getScoutMessage = (callback: (message: any) => void) => {
    this.connection.on("getScoutMessage", (message) => {
      callback(message);
    });
  };
  receiveScoutHistoryStatus = (callback: (message: string) => void) => {
    this.connection.on("receiveScoutHistoryStatus", (message) => {
      callback(message);
    });
  };
  // receiveNotHeader = async (): Promise<any> => {
  //     this.connection.on("receiveNotHeader", (message) => {
  //         return message;
  //     });
  // };
  receiveNotHeader = (callback: (message: any) => void) => {
    this.connection.on("receiveNotHeader", (message) => {
      callback(message);
    });
  };
  receivesendBulletBadge = (callback: (message: any) => void) => {
    this.connection.on("receivesendBulletBadge", (message) => {
      callback(message);
    });
  };

  // contactListUpdated = (callback: () => void) => {
  //   this.connection.on("contactListUpdated", () => {
  //     callback();
  //   });
  // };

  //#endregion
}

export default new SignalRService();

import { RootState } from "@/redux/store";
import { useEffect } from "react";
import { useSelector } from "react-redux";
import * as signalR from "@microsoft/signalr";
import { notificationApiBaseUrl } from "@/services/axiosInstance";

export type Subscriptions = Array<{
  stateUpdate: (response: any) => void;
  methodName: string;
}>;

export const useReactQuerySubscriptionMultiple = (
  subscriptions: Subscriptions,
) => {
  const accessToken = useSelector((state: RootState) => state.auth.accessToken);

  useEffect(() => {
    if (!accessToken) return; // Don't connect if no access token

    const connection = new signalR.HubConnectionBuilder()
      .withUrl(`${notificationApiBaseUrl}/chathub`, {
        skipNegotiation: true,
        transport: signalR.HttpTransportType.WebSockets,
      })
      .withAutomaticReconnect()
      .build();

    connection
      .start()
      .then(() => console.log("Connected to signal R!"))
      .catch((err: any) => console.error("SignalR Connection Error: ", err));

    subscriptions.forEach(({ methodName, stateUpdate }) => {
      connection.on(methodName, (res) => {
        console.log("After Receiving    from signal R: ", res);
        // Do the state update here
        stateUpdate(res);
      });
    });

    return () => {
      console.log("Disconnecting SignalR...");
      connection.stop();
    };
  }, [accessToken]);
};

export const useReactQuerySubscription = <T extends any>(options: {
  stateUpdate: (response: T) => void;
  methodName: string;
}) => {
  const accessToken = useSelector((state: RootState) => state.auth.accessToken);

  const { stateUpdate, methodName } = options;

  useEffect(() => {
    if (!accessToken) return; // Don't connect if no access token

    const connection = new signalR.HubConnectionBuilder()
      .withUrl(`${notificationApiBaseUrl}/chathub`, {
        skipNegotiation: true,
        transport: signalR.HttpTransportType.WebSockets,
      })
      .withAutomaticReconnect()
      .build();

    connection
      .start()
      .then(() => console.log("Connected to signal R!"))
      .catch((err: any) => console.error("SignalR Connection Error: ", err));

    connection.on(methodName, (res: T) => {
      console.log("After Receiving    from signal R: ", res);
      // Do the state update here
      stateUpdate(res);
    });

    return () => {
      console.log("Disconnecting SignalR...");
      connection.stop();
    };
  }, [accessToken]);
};

/*******************************************************************************
     VERSION     ROUND    DATE           PIC          DESCRIPTION
     100-00-01   1     2024.12.10     OFFSHORE-ARMAND       Initial Draft
     100-00-02   1     2025.04.11     OFFSHORE-ARMAND       for Scout message
		 100-00-02   2     2025.04.15     OFFSHORE-ARMAND       for Scout message
		 100-00-02   1     2025.04.24     OFFSHORE-ARMAND       for Scout message
*******************************************************************************/

import { adminApi } from "@/services/axiosInstance";

const _path = "/api/messages";

//#region GET
export const getContactList = async ({
  inputFind,
  unread,
  starred,
  findState,
}: {
  inputFind: string;
  unread: number;
  starred: number;
  findState: string;
}): Promise<any> => {
  try {
    const response = await adminApi.get(
      `${_path}/contact-list/${inputFind}/${unread}/${starred}/${findState}`
    );
    console.log(response.data, "Contact List");
    return response.data;
  } catch (error) {
    throw new Error("Unable to fetch subaccounts");
  }
};
export const getPrivateMessage = async ({
  channel_key,
}: {
  channel_key: string;
}): Promise<any> => {
  try {
    const response = await adminApi.get(
      `${_path}/private-message/${channel_key}`
    );
    return response.data;
  } catch (error) {
    throw new Error("Unable to fetch subaccounts");
  }
};
//#endregion

//#region POST
export const saveNewMessage = async ({
  apMessageType,
  receiver,
  message,
  channel_key,
}: {
  apMessageType: string;
  receiver: string;
  message: string;
  channel_key: string;
}): Promise<any> => {
  try {
    console.log("Message receive in the services", message);
    //OLD
    // const response = await adminApi.post(
    //   `${_path}/save-newmessage/${receiver}/${message}/${apMessageType}/${channel_key}`
    // );
    //OLD
    const response = await adminApi.post(`${_path}/save-newmessage`, {
      receiver,
      message,
      apMessageType,
      channel_key,
    });

    return response.data;
  } catch (error) {
    throw new Error("Unable to fetch subaccounts");
  }
};
//#endregion

//#region PUT
export const saveStarredUnread = async ({
  channel_key,
  saveStatus,
  saveType,
}: {
  channel_key: string;
  saveStatus: number;
  saveType: string;
}): Promise<any> => {
  try {
    const response = await adminApi.put(
      `${_path}/save-starredunread/${channel_key}/${saveStatus}/${saveType}`
    );
    return response.data;
  } catch (error) {
    throw new Error("Unable to fetch subaccounts");
  }
};
export const saveScoutStatus = async ({
  historyId,
  scoutStatus,
  receiver,
  channel_key,
}: {
  historyId: number;
  scoutStatus: number;
  receiver: string;
  channel_key: string;
}): Promise<any> => {
  try {
    const response = await adminApi.put(
      `${_path}/save-scout/${historyId}/${scoutStatus}/${receiver}/${channel_key}`
    );
    return response.data;
  } catch (error) {
    throw new Error("Unable to fetch subaccounts");
  }
};
//#endregion

//#region DELETE
export const deleteMessage = async ({
  channel_key,
}: {
  channel_key: string;
}): Promise<any> => {
  try {
    const response = await adminApi.delete(
      `${_path}/message-delete/${channel_key}`
    );
    return response.data;
  } catch (error) {
    throw new Error("Unable to fetch subaccounts");
  }
};

export const requestError = (errMsg: string) => {
  console.log(errMsg);
  //alert(errMsg);
};
//#endregion

//#region UPDATE
export const UpdateSetUnread = async ({
  channel_key,
}: {
  channel_key: string;
}): Promise<any> => {
  try {
    const response = await adminApi.post(
      `${_path}/message-update/${channel_key}`
    );
    return response.data;
  } catch (error) {
    throw new Error("Unable to fetch subaccounts");
  }
};
//#endRegion

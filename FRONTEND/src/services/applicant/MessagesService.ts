import { applicantApi } from "../axiosInstance";


export const userPrivateMessage = async (channel_key : string): Promise<any> => {
    try {
        const response = await applicantApi.get(`/api/appl-messages/b/${channel_key}`);
        return response.data;
    } catch (error) {
        throw new Error("Unable to fetch subaccounts");
    }
};
export const userContactList = async (
        {
            inputFind,
            unread,
            starred 
        } : {
                inputFind: string, 
                unread: number, 
                starred: number, 
            }): Promise<any> => {
    try {
        const response = await applicantApi.get(`/api/appl-messages/a/${inputFind}/${unread}/${starred}/`);
        return response.data;
    } catch (error) {
        throw new Error("Unable to fetch subaccounts");
    }
};
export const sendPrivateMessage = async ({ _receiver,message }: { _receiver: string,message: string }): Promise<any> => {
    try {
        const response = await applicantApi.post(`/api/appl-messages/c/${_receiver}/${message}`);
        return response.data;
    } catch (error) {
        throw new Error("Unable to fetch subaccounts");
    }
};
export const saveStarred = async ({ channel_key,setisStarred }: { channel_key: string,setisStarred: number }): Promise<any> => {
    try {
        const response = await applicantApi.post(`/api/appl-messages/d/${channel_key}/${setisStarred}`);
        return response.data;
    } catch (error) {
        throw new Error("Unable to fetch subaccounts");
    }
};
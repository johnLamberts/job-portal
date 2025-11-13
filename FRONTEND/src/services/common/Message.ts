import { toast } from "sonner";

class Message {
    requestSuccess = async (msg : string) => {
        toast.success(msg);
    };
    requestError = async (msg : string) => {
        toast.error(msg);
    };
    requestInvalid = async (msg : string) => {
        toast.warning(msg);
    };
}

export default new Message();
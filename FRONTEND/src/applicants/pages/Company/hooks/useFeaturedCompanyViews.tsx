import { clientApi } from "@/services/axiosInstance";
import { useMutation } from "@tanstack/react-query";

export default function useIncrementFeatureViewCount() {
    // Define proper typing for clarity
    const mutation = useMutation<
        { success: boolean; counted: boolean; message: string },
        Error,            // error type
        string | undefined
    >({
        mutationFn: async (bannerId) => {
            if (!bannerId) throw new Error("Banner ID is required");


            const { data } = await clientApi.put(
                `/api/Banner/${bannerId}/increment-view`,
                null
            );
            return data;
        },
        onSuccess: (data) => {

            console.log(data);
            if (data.counted) {
                console.log('View counted successfully');
            } else {
                console.log('View already counted (duplicate blocked)');
            }
        },
        onError: (error: any) => {
            console.error('Failed to track view:', error.response?.data || error.message);
        }
    });

    return mutation;
}

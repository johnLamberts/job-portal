import { PaginatedResponse } from "@/models/adminModels/IPaginatedResponse";
import { IOrderDetailsWithPaymentResponse } from "@/models/clientModels/Orders/IOrder";
import { IPaginatedQueryParams } from "@/models/clientModels/queryModel/IPaginatedQueryModel";
import { adminApi } from "@/services/axiosInstance";

export class OrderService {
  getAllPaidOrders = async (query: IPaginatedQueryParams) => {
    const response = await adminApi.get<
      PaginatedResponse<IOrderDetailsWithPaymentResponse>
    >("/api/orders", {
      params: query,
    });

    return response.data;
  };

  getPaidOrderDetailsById = async (orderId?: string) => {
    try {
      const response = await adminApi.get<IOrderDetailsWithPaymentResponse[]>(
        `/api/orders/payments/${orderId}`
      );

      return response.data;
    } catch (err: any) {
      if (err.response && err.response.status == 404) {
        throw new Error("NotFound");
      }

      throw err;
    }
  };

  downloadOrderDetail = async (orderId: string) => {
    try {
      const response = await adminApi.get(`/api/orders/${orderId}/download`, {
        responseType: "blob",
      });

      const contentDisposition = response.headers["content-disposition"] || "";
      let extractedFileName = "downloaded-file";

      const match = contentDisposition.match(
        /filename\*?=(?:UTF-8''|")?([^";]+)/
      );
      if (match && match[1]) {
        extractedFileName = decodeURIComponent(match[1]);
      }

      const blob = new Blob([response.data]);
      const url = window.URL.createObjectURL(blob); // window url object creation

      const link = document.createElement("a");
      link.href = url;

      const fileName = `${extractedFileName}.pdf`;
      link.setAttribute("download", fileName); // file name assignment
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link); // remove the temporary element
      window.URL.revokeObjectURL(url); // release the object URL
    } catch (error) {
      console.error("Error downloading file", error);
    }
  };
}

export const _orderService = new OrderService();

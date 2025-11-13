import { IInvoiceCount, IInvoiceResponse } from "@/models/adminModels/IInvoice";
import { QueryParams } from "@/models/adminModels/queryparams";

import { IPaginatedResponse } from "@/models/clientModels/IPaginatedResponse";
import { adminApi } from "@/services/axiosInstance";

export class InvoiceService {
  getInvoices = async (queryParams: QueryParams) => {
    console.log("IInvoiceQueryParams", queryParams);
    try {
      console.log("IInvoiceQueryParams", queryParams);
      const response = await adminApi.post<
        IPaginatedResponse<IInvoiceResponse>
      >("/api/invoices", queryParams);
      console.log("Get Invoice", response.data);
      return response.data;
    } catch (error: any) {
      throw error.response ? error.response.data : error;
    }
  };

  confirmPayment = async (invoiceNumber: string) => {
    const response = await adminApi.patch<IInvoiceResponse>(
      `api/invoices/confirm-payment/${invoiceNumber}`
    );
    return response.data;
  };

  generateInvoice = async (invoiceNumber: string) => {
    let url = `api/invoices/download-invoice/${invoiceNumber}`;
    const response = await adminApi.post<ArrayBuffer>(url, null, {
      responseType: "arraybuffer",
    });
    return response;
  };

  voidPayment = async (invoiceNumber: string) => {
    const response = await adminApi.patch<IInvoiceResponse>(
      `api/invoices/void-payment/${invoiceNumber}`
    );
    return response.data;
  };

  getInvoiceCount = async () => {
    const response = await adminApi.get<IInvoiceCount>("api/invoices/count");
    return response.data.data;
  };
}
export const _invoiceService = new InvoiceService();

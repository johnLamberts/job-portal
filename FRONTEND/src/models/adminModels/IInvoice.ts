export interface IInvoiceQueryParams {
  companyName?: string;
  invoiceNumber?: string;
  dateOrderedFrom?: Date | string | undefined;
  dateOrderedTo?: Date | string | undefined;
  dueDateFrom?: Date | string | undefined;
  dueDateTo?: Date | string | undefined;
  status?: string;
}

export interface IInvoiceResponse {
  dateOrdered: Date;
  invoiceNumber: string;
  itemDescription: string;
  companyName: string;
  amount: number;
  currency: string;
  status: string;
  dateIssued: Date;
  dueDate: Date;
  admin_update?: Date;
}

export interface IInvoiceCount {
  paid: number;
  unpaid: number;
  void: number;
  pending: number;
  total: number;
}

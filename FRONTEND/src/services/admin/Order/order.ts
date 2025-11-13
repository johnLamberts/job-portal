import {
  IAddToCart,
  ICartList,
  InvoiceInfo,
  InvoiceOrder,
  PaypalInfo,
  Coupon,
  PackageCheckoutInvoice,
} from "@/models/adminModels/IOrder";
import { adminApi } from "@/services/axiosInstance";

class OrderServiice {
  getMembershipDiscount = async () => {
    try {
      const response = await adminApi.get(
        "/api/orders/get-membership-discount"
      );
      return response.data;
    } catch (error: any) {
      throw error.response ? error.response.data : error;
    }
  };
  addToCart = async (data: IAddToCart) => {
    try {
      const response = await adminApi.post("/api/orders/cart", data);
      return response.data;
    } catch (error: any) {
      throw error.response ? error.response.data : error;
    }
  };
  CartCount = async () => {
    try {
      const response = await adminApi.get("/api/orders/cart/count");
      return response.data;
    } catch (error: any) {
      throw error.response ? error.response.data : error;
    }
  };
  getCartList = async () => {
    try {
      const response = await adminApi.get<ICartList[]>("/api/orders/cart");
      return response.data;
    } catch (error: any) {
      throw error.response ? error.response.data : error;
    }
  };

  getCouponList = async () => {
    try {
      const response = await adminApi.get<Coupon[]>("/api/orders/get-voucher");
      return response.data;
    } catch (error: any) {
      throw error.response ? error.response.data : error;
    }
  };

  updateCartQuantity = async (cartId: string, quantity: number) => {
    try {
      const response = await adminApi.put(`/api/orders/cart/${cartId}`, {
        quantity,
      });
      return response.data;
    } catch (error: any) {
      throw error.response ? error.response.data : error;
    }
  };

  //Invoice Checkout
  checkoutInvoice = async (data: InvoiceOrder) => {
    try {
      const response = await adminApi.post(
        "/api/orders/checkout-invoice",
        data
      );
      return response.data;
    } catch (error: any) {
      throw error.response ? error.response.data : error;
    }
  };

  packageCheckout = async (data: PackageCheckoutInvoice) => {
    try {
      const response = await adminApi.post(
        "/api/orders/package-plan-invoice",
        data
      );
      return response.data;
    } catch (error: any) {
      throw error.response ? error.response.data : error;
    }
  };

  async getInvoiceInfo(invoiceNo: string): Promise<InvoiceInfo> {
    const response = await adminApi.get(`api/orders/success/${invoiceNo}`);
    const data = response.data;
    return {
      orderId: data.orderId,
      createDate: new Date(data.createDate),
      paymentMethod: data.paymentMethod,
      amount: data.amount,
    };
  }

  async getPaypalInfo(orderId: string): Promise<PaypalInfo> {
    const response = await adminApi.get(`api/orders/success/${orderId}`);
    const data = response.data;
    return {
      orderId: data.orderId,
      createDate: new Date(data.createDate),
      paymentMethod: data.paymentMethod,
      amount: data.amount,
    };
  }

  removeItemCart = async (id: string | null) => {
    const response = await adminApi.delete<ICartList>(
      `/api/orders/remove-cart-items/${id}`
    );
    return response.data;
  };

  applyPromoCode = async (code: string) => {
    try {
      const response = await adminApi.post("/api/orders/apply-promo", { code });
      return response.data;
    } catch (error: any) {
      throw error.response ? error.response.data : error;
    }
  };
}

export const _adminOrderService = new OrderServiice();

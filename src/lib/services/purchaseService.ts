import { getAdminPurchases } from "@/lib/admin";
import {
  confirmPurchase,
  createPurchaseOrder,
  getPurchaseById,
  getUserPaidPurchases,
  hasPurchasedBatch,
} from "@/lib/edtech";

export const purchaseService = {
  createOrder: createPurchaseOrder,
  confirm: confirmPurchase,
  getById: getPurchaseById,
  getUserPaid: getUserPaidPurchases,
  hasAccess: hasPurchasedBatch,
  getAdminAll: getAdminPurchases,
};

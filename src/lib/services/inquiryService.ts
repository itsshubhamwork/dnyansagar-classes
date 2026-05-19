import {
  createInquiry,
  deleteInquiry,
  getAdminInquiries,
  markInquiryResolved,
} from "@/lib/admin";

export const inquiryService = {
  create: createInquiry,
  getAdminAll: getAdminInquiries,
  markResolved: markInquiryResolved,
  delete: deleteInquiry,
};

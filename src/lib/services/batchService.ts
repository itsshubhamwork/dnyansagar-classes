import {
  deleteAdminBatch,
  getAdminBatch,
  getAdminBatches,
  getBatchLectures,
  getBatchModules,
  setBatchPublishState,
  updateAdminBatch,
} from "@/lib/admin";
import { getAllBatches, getBatchById, getPurchasedBatches } from "@/lib/edtech";

export const batchService = {
  getPublished: getAllBatches,
  getPublishedById: getBatchById,
  getPurchased: getPurchasedBatches,
  getAdminAll: getAdminBatches,
  getAdminById: getAdminBatch,
  getModules: getBatchModules,
  getLectures: getBatchLectures,
  update: updateAdminBatch,
  setPublishState: setBatchPublishState,
  delete: deleteAdminBatch,
};

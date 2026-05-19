import {
  Timestamp,
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";
import { BatchType, ExamCategory } from "@/data/batches";
import { db } from "@/lib/firebase";
import { requireCurrentAdmin } from "@/lib/permissions";

export type AdminStatus = "draft" | "published" | "archived";
export type PaymentStatus = "pending" | "paid" | "failed" | "refunded";
export type InquiryStatus = "open" | "resolved";

export type AdminBatch = {
  id: string;
  title: string;
  description: string;
  price: number;
  discountedPrice: number;
  category: ExamCategory;
  type: BatchType;
  duration: string;
  faculty: string[];
  subjects: string[];
  features: string[];
  syllabus: string[];
  thumbnailUrl: string;
  bannerUrl: string;
  status: AdminStatus;
  enrolledCount: number;
  createdBy?: string | null;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
};

export type AdminModule = {
  id: string;
  batchId: string;
  title: string;
  description: string;
  order: number;
  completionPercent?: number;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
};

export type AdminLecture = {
  id: string;
  batchId: string;
  moduleId: string;
  title: string;
  description: string;
  videoUrl: string;
  pdfUrl?: string | null;
  notesUrl?: string | null;
  imageUrl?: string | null;
  dppUrl?: string | null;
  thumbnailUrl?: string | null;
  duration?: string;
  isPreview?: boolean;
  status?: AdminStatus;
  dripAt?: Timestamp | null;
  order: number;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
};

export type AdminStudent = {
  uid: string;
  name: string;
  email: string;
  phone?: string;
  role?: "student" | "admin";
  purchasedBatches: string[];
  joinDate?: Timestamp;
  createdAt?: Timestamp;
};

export type AdminPurchase = {
  id: string;
  userId: string;
  studentName?: string;
  studentEmail?: string;
  batchId: string;
  batchTitle: string;
  amount: number;
  status: PaymentStatus;
  method?: string;
  orderId?: string;
  paymentId?: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
};

export type AdminAnnouncement = {
  id: string;
  title: string;
  body: string;
  audience: "all" | ExamCategory;
  status: "draft" | "published";
  createdBy?: string | null;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
};

export type AdminInquiry = {
  id: string;
  name: string;
  phone: string;
  email: string;
  message: string;
  courseInterest: string;
  status: InquiryStatus;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
  resolvedAt?: Timestamp;
};

export type CreateAdminBatchInput = {
  title: string;
  description: string;
  price: number;
  discountedPrice: number;
  category: ExamCategory;
  type: BatchType;
  duration: string;
  faculty: string[];
  subjects: string[];
  features: string[];
  syllabus: string[];
  thumbnailUrl: string;
  bannerUrl: string;
  createdBy?: string | null;
};

export type UpdateAdminBatchInput = Partial<
  Omit<AdminBatch, "id" | "createdAt" | "updatedAt">
>;

export type CreateModuleInput = {
  batchId: string;
  title: string;
  description: string;
};

export type CreateLectureInput = {
  batchId: string;
  moduleId: string;
  title: string;
  description: string;
  videoUrl: string;
  pdfUrl?: string | null;
  notesUrl?: string | null;
  imageUrl?: string | null;
  dppUrl?: string | null;
  thumbnailUrl?: string | null;
  duration?: string;
  isPreview?: boolean;
  status?: AdminStatus;
  dripAt?: Date | null;
};

export type UpdateModuleInput = Partial<Pick<AdminModule, "title" | "description" | "order">>;
export type UpdateLectureInput = Partial<
  Pick<
    AdminLecture,
    | "title"
    | "description"
    | "videoUrl"
    | "pdfUrl"
    | "notesUrl"
    | "imageUrl"
    | "dppUrl"
    | "thumbnailUrl"
    | "duration"
    | "isPreview"
    | "status"
    | "order"
  >
> & {
  dripAt?: Date | null;
};

export type CreateInquiryInput = {
  name: string;
  phone: string;
  email: string;
  message: string;
  courseInterest: string;
};

const ADMIN_LIST_LIMIT = 100;
const ADMIN_NESTED_LIMIT = 300;

function makeId(prefix: string) {
  const random =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

  return `${prefix}-${random}`;
}

function cleanList(items: string[]) {
  return items.map((item) => item.trim()).filter(Boolean);
}

export function listFromText(value: string) {
  return value
    .split(/\n|,/)
    .map((item) => item.trim())
    .filter(Boolean);
}

export function formatAdminDate(value?: Timestamp) {
  if (!value) return "Not available";
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(value.toDate());
}

function cleanUrl(value: string, fieldName: string) {
  const url = value.trim();
  if (!url) throw new Error(`${fieldName} is required.`);
  return url;
}

function convertYoutubeUrl(url: string) {
  const match = url.match(/^.*(youtu\.be\/|v\/|u\/\w\/|embed\/|watch\?v=)([^#&?]*).*/);
  return match?.[2] ? `https://www.youtube.com/embed/${match[2]}` : url;
}

export async function isAdminUser(uid: string) {
  const userSnap = await getDoc(doc(db, "users", uid));
  return userSnap.exists() && userSnap.data().role === "admin";
}

export async function createAdminBatch(input: CreateAdminBatchInput) {
  await requireCurrentAdmin();

  const batchId = makeId("batch");

  const payload: Omit<AdminBatch, "createdAt" | "updatedAt"> = {
    id: batchId,
    title: input.title.trim(),
    description: input.description.trim(),
    price: input.price,
    discountedPrice: input.discountedPrice,
    category: input.category,
    type: input.type,
    duration: input.duration.trim(),
    faculty: cleanList(input.faculty),
    subjects: cleanList(input.subjects),
    features: cleanList(input.features),
    syllabus: cleanList(input.syllabus),
    thumbnailUrl: cleanUrl(input.thumbnailUrl, "Thumbnail URL"),
    bannerUrl: cleanUrl(input.bannerUrl, "Banner URL"),
    status: "draft",
    enrolledCount: 0,
    createdBy: input.createdBy ?? null,
  };

  await setDoc(doc(db, "batches", batchId), {
    ...payload,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  const subjects = payload.subjects.length ? payload.subjects : ["Physics", "Chemistry", "Mathematics"];
  const batchWrite = writeBatch(db);
  subjects.forEach((subject, index) => {
    const moduleRef = doc(collection(db, "batches", batchId, "modules"));
    batchWrite.set(moduleRef, {
      id: moduleRef.id,
      batchId,
      title: subject,
      description: "",
      order: index + 1,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  });
  await batchWrite.commit();

  return batchId;
}

export async function updateAdminBatch(batchId: string, input: UpdateAdminBatchInput) {
  await requireCurrentAdmin();

  const updates: Record<string, unknown> = {
    ...input,
    updatedAt: serverTimestamp(),
  };

  if (typeof input.thumbnailUrl === "string") updates.thumbnailUrl = cleanUrl(input.thumbnailUrl, "Thumbnail URL");
  if (typeof input.bannerUrl === "string") updates.bannerUrl = cleanUrl(input.bannerUrl, "Banner URL");

  await updateDoc(doc(db, "batches", batchId), updates);
}

export async function setBatchPublishState(batchId: string, published: boolean) {
  await requireCurrentAdmin();

  await updateDoc(doc(db, "batches", batchId), {
    status: published ? "published" : "draft",
    updatedAt: serverTimestamp(),
  });
}

export async function deleteAdminBatch(batchId: string) {
  await requireCurrentAdmin();

  const batch = writeBatch(db);
  const [moduleDocs, lectureDocs] = await Promise.all([
    getDocs(query(collection(db, "batches", batchId, "modules"), limit(ADMIN_NESTED_LIMIT))),
    getDocs(query(collection(db, "batches", batchId, "lectures"), limit(ADMIN_NESTED_LIMIT))),
  ]);

  moduleDocs.docs.forEach((moduleDoc) => batch.delete(moduleDoc.ref));
  lectureDocs.docs.forEach((lectureDoc) => batch.delete(lectureDoc.ref));
  batch.delete(doc(db, "batches", batchId));
  await batch.commit();
}

export async function getAdminBatches() {
  try {
    const batchDocs = await getDocs(query(collection(db, "batches"), limit(50)));
    return batchDocs.docs
      .map((batchDoc) => ({
        id: batchDoc.id,
        ...(batchDoc.data() as Omit<AdminBatch, "id">),
      }))
      .sort((a, b) => (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0));
  } catch (error) {
    console.error("Unable to load admin batches", error);
    return [];
  }
}

export async function getAdminBatch(batchId: string) {
  const batchSnap = await getDoc(doc(db, "batches", batchId));
  if (!batchSnap.exists()) return null;
  return { id: batchSnap.id, ...(batchSnap.data() as Omit<AdminBatch, "id">) };
}

export async function createBatchModule(input: CreateModuleInput) {
  await requireCurrentAdmin();

  const existing = await getDocs(query(collection(db, "batches", input.batchId, "modules"), limit(ADMIN_NESTED_LIMIT)));
  const moduleRef = await addDoc(collection(db, "batches", input.batchId, "modules"), {
    batchId: input.batchId,
    title: input.title.trim(),
    description: input.description.trim(),
    order: existing.size + 1,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return moduleRef.id;
}

export async function createModule(batchId: string, title: string) {
  await requireCurrentAdmin();

  return addDoc(collection(db, "batches", batchId, "modules"), {
    title: title.trim(),
    createdAt: serverTimestamp(),
  });
}

export async function ensureBatchContentSubcollections(batchId: string) {
  await requireCurrentAdmin();

  const [batchSnap, moduleDocs, lectureDocs] = await Promise.all([
    getDoc(doc(db, "batches", batchId)),
    getDocs(query(collection(db, "batches", batchId, "modules"), limit(ADMIN_NESTED_LIMIT))),
    getDocs(query(collection(db, "batches", batchId, "lectures"), limit(ADMIN_NESTED_LIMIT))),
  ]);

  if (!batchSnap.exists() || !moduleDocs.empty) return;

  const batchData = batchSnap.data();
  const rawModules = batchData.modules;
  const subjects = Array.isArray(batchData.subjects) ? batchData.subjects.filter(Boolean) : [];

  const batchWrite = writeBatch(db);
  if (Array.isArray(rawModules) && rawModules.length) {
    rawModules.forEach((rawModule, moduleIndex) => {
    const moduleId = String(rawModule?.id || `${batchId}-module-${moduleIndex + 1}`);
    batchWrite.set(doc(db, "batches", batchId, "modules", moduleId), {
      batchId,
      title: String(rawModule?.title || `Module ${moduleIndex + 1}`),
      description: String(rawModule?.description || ""),
      order: Number(rawModule?.order ?? moduleIndex + 1),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    if (!lectureDocs.empty || !Array.isArray(rawModule?.lectures)) return;

    rawModule.lectures.forEach((rawLecture: Record<string, unknown>, lectureIndex: number) => {
      const lectureId = String(rawLecture?.id || `${moduleId}-lecture-${lectureIndex + 1}`);
      batchWrite.set(doc(db, "batches", batchId, "lectures", lectureId), {
        batchId,
        moduleId,
        title: String(rawLecture?.title || `Lecture ${lectureIndex + 1}`),
        description: String(rawLecture?.description || ""),
        videoUrl: String(rawLecture?.videoUrl || ""),
        duration: String(rawLecture?.duration || "45 min"),
        notesUrl: rawLecture?.notesUrl || null,
        imageUrl: rawLecture?.imageUrl || null,
        isPreview: Boolean(rawLecture?.isPreview),
        status: "published",
        order: lectureIndex + 1,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });
  });
  } else {
    const moduleTitles = subjects.length ? subjects : ["Physics", "Chemistry", "Mathematics"];
    moduleTitles.forEach((subject, index) => {
      const moduleRef = doc(collection(db, "batches", batchId, "modules"));
      batchWrite.set(moduleRef, {
        id: moduleRef.id,
        batchId,
        title: String(subject),
        description: "",
        order: index + 1,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });
  }

  await batchWrite.commit();
}

export async function getBatchModules(batchId: string) {
  const moduleDocs = await getDocs(query(collection(db, "batches", batchId, "modules"), limit(ADMIN_NESTED_LIMIT)));
  return moduleDocs.docs
    .map((moduleDoc) => ({
      id: moduleDoc.id,
      ...(moduleDoc.data() as Omit<AdminModule, "id">),
    }))
    .sort((a, b) => a.order - b.order);
}

export async function updateBatchModule(batchId: string, moduleId: string, input: UpdateModuleInput) {
  await requireCurrentAdmin();

  await updateDoc(doc(db, "batches", batchId, "modules", moduleId), {
    ...input,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteBatchModule(batchId: string, moduleId: string) {
  await requireCurrentAdmin();

  const batch = writeBatch(db);
  const lectureDocs = await getDocs(query(collection(db, "batches", batchId, "lectures"), where("moduleId", "==", moduleId), limit(ADMIN_NESTED_LIMIT)));
  lectureDocs.docs.forEach((lectureDoc) => batch.delete(lectureDoc.ref));
  batch.delete(doc(db, "batches", batchId, "modules", moduleId));
  await batch.commit();
}

export async function reorderBatchModules(batchId: string, modules: AdminModule[]) {
  await requireCurrentAdmin();

  const batch = writeBatch(db);
  modules.forEach((module, index) => {
    batch.update(doc(db, "batches", batchId, "modules", module.id), {
      order: index + 1,
      updatedAt: serverTimestamp(),
    });
  });
  await batch.commit();
}

export async function createModuleLecture(input: CreateLectureInput) {
  await requireCurrentAdmin();
  const moduleId = input.moduleId.trim();

  if (!moduleId) {
    throw new Error("Please select a module");
  }

  const existing = await getDocs(
    query(collection(db, "batches", input.batchId, "lectures"), where("moduleId", "==", moduleId), limit(ADMIN_NESTED_LIMIT)),
  );
  const pdfUrl = input.pdfUrl?.trim() || null;
  const notesUrl = input.notesUrl?.trim() || null;
  const imageUrl = input.imageUrl?.trim() || null;
  const dppUrl = input.dppUrl?.trim() || null;
  const thumbnailUrl = input.thumbnailUrl?.trim() || null;

  const lectureRef = await addDoc(collection(db, "batches", input.batchId, "lectures"), {
    batchId: input.batchId,
    moduleId,
    title: input.title.trim(),
    description: input.description.trim(),
    videoUrl: convertYoutubeUrl(input.videoUrl.trim()),
    pdfUrl,
    notesUrl,
    imageUrl,
    dppUrl,
    thumbnailUrl,
    duration: input.duration?.trim() || "45 min",
    isPreview: Boolean(input.isPreview),
    status: input.status ?? "draft",
    dripAt: input.dripAt ? Timestamp.fromDate(input.dripAt) : null,
    order: existing.size + 1,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return lectureRef.id;
}

export async function getBatchLectures(batchId: string) {
  const lectureDocs = await getDocs(query(collection(db, "batches", batchId, "lectures"), limit(ADMIN_NESTED_LIMIT)));
  return lectureDocs.docs
    .map((lectureDoc) => ({
      id: lectureDoc.id,
      ...(lectureDoc.data() as Omit<AdminLecture, "id">),
    }))
    .sort((a, b) => a.order - b.order);
}

export async function updateModuleLecture(batchId: string, moduleId: string, lectureId: string, input: UpdateLectureInput) {
  await requireCurrentAdmin();

  const updates: Record<string, unknown> = {
    ...input,
    updatedAt: serverTimestamp(),
  };
  if (typeof input.videoUrl === "string") updates.videoUrl = convertYoutubeUrl(input.videoUrl.trim());
  if ("dripAt" in input) updates.dripAt = input.dripAt ? Timestamp.fromDate(input.dripAt) : null;
  await updateDoc(doc(db, "batches", batchId, "lectures", lectureId), updates);
}

export async function reorderModuleLectures(batchId: string, moduleId: string, lectures: AdminLecture[]) {
  await requireCurrentAdmin();

  const batch = writeBatch(db);
  lectures.forEach((lecture, index) => {
    batch.update(doc(db, "batches", batchId, "lectures", lecture.id), {
      order: index + 1,
      updatedAt: serverTimestamp(),
    });
  });
  await batch.commit();
}

export async function deleteLecture(lectureId: string, batchId?: string, moduleId?: string) {
  await requireCurrentAdmin();

  if (batchId && moduleId) {
    await deleteDoc(doc(db, "batches", batchId, "lectures", lectureId));
    return;
  }
}

export async function getAdminPurchases() {
  try {
    const purchaseDocs = await getDocs(query(collection(db, "purchases"), limit(100)));
    return purchaseDocs.docs
      .map((purchaseDoc) => ({
        id: purchaseDoc.id,
        ...(purchaseDoc.data() as Omit<AdminPurchase, "id">),
      }))
      .sort((a, b) => (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0));
  } catch (error) {
    console.error("Unable to load admin purchases", error);
    return [];
  }
}

export async function createInquiry(input: CreateInquiryInput) {
  await addDoc(collection(db, "inquiries"), {
    name: input.name.trim(),
    phone: input.phone.trim(),
    email: input.email.trim(),
    message: input.message.trim(),
    courseInterest: input.courseInterest.trim(),
    status: "open" satisfies InquiryStatus,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function getAdminInquiries() {
  try {
    const inquiryDocs = await getDocs(query(collection(db, "inquiries"), limit(50)));
    return inquiryDocs.docs
      .map((inquiryDoc) => ({
        id: inquiryDoc.id,
        ...(inquiryDoc.data() as Omit<AdminInquiry, "id">),
      }))
      .sort((a, b) => (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0));
  } catch (error) {
    console.error("Unable to load admin inquiries", error);
    return [];
  }
}

export async function markInquiryResolved(inquiryId: string) {
  await requireCurrentAdmin();

  await updateDoc(doc(db, "inquiries", inquiryId), {
    status: "resolved" satisfies InquiryStatus,
    resolvedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function deleteInquiry(inquiryId: string) {
  await requireCurrentAdmin();

  await deleteDoc(doc(db, "inquiries", inquiryId));
}

export async function getAdminStudents() {
  try {
    const [userDocs, purchaseDocs] = await Promise.all([
      getDocs(query(collection(db, "users"), limit(ADMIN_LIST_LIMIT))),
      getDocs(query(collection(db, "purchases"), limit(ADMIN_LIST_LIMIT))),
    ]);

    const purchasesByUser = new Map<string, string[]>();
    purchaseDocs.docs.forEach((purchaseDoc) => {
      const purchase = purchaseDoc.data() as AdminPurchase;
      if (purchase.status !== "paid") return;
      purchasesByUser.set(purchase.userId, [
        ...(purchasesByUser.get(purchase.userId) ?? []),
        purchase.batchTitle,
      ]);
    });

    return userDocs.docs.map((userDoc) => {
      const user = userDoc.data() as Omit<AdminStudent, "uid" | "purchasedBatches">;
      return {
        uid: userDoc.id,
        ...user,
        purchasedBatches: purchasesByUser.get(userDoc.id) ?? [],
        joinDate: user.createdAt,
      };
    });
  } catch (error) {
    console.error("Unable to load admin students", error);
    return [];
  }
}

export async function getEnrolledStudents(batchId: string) {
  const purchaseDocs = await getDocs(
    query(collection(db, "purchases"), where("batchId", "==", batchId), limit(ADMIN_LIST_LIMIT)),
  );
  const userIds = purchaseDocs.docs
    .map((purchaseDoc) => purchaseDoc.data() as AdminPurchase)
    .filter((purchase) => purchase.status === "paid")
    .map((purchase) => purchase.userId);
  const students = await Promise.all(
    userIds.map(async (uid) => {
      const userSnap = await getDoc(doc(db, "users", uid));
      return userSnap.exists()
        ? ({ uid, ...(userSnap.data() as Omit<AdminStudent, "uid" | "purchasedBatches">), purchasedBatches: [] } as AdminStudent)
        : null;
    }),
  );

  return students.filter((student): student is AdminStudent => Boolean(student));
}

export async function getDashboardAnalytics() {
  const [batches, purchases, students] = await Promise.all([
    getAdminBatches(),
    getAdminPurchases(),
    getAdminStudents(),
  ]);
  const paidPurchases = purchases.filter((purchase) => purchase.status === "paid");
  const revenue = paidPurchases.reduce((total, purchase) => total + Number(purchase.amount ?? 0), 0);

  return {
    batches,
    purchases,
    students,
    totalStudents: students.filter((student) => student.role !== "admin").length,
    totalRevenue: revenue,
    totalBatches: batches.length,
    activeCourses: batches.filter((batch) => batch.status === "published").length,
  };
}

export async function getRecentAnnouncements() {
  try {
    const announcementDocs = await getDocs(query(collection(db, "announcements"), limit(20)));
    return announcementDocs.docs
      .map((announcementDoc) => ({
        id: announcementDoc.id,
        ...(announcementDoc.data() as Omit<AdminAnnouncement, "id">),
      }))
      .sort((a, b) => (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0));
  } catch (error) {
    console.error("Unable to load announcements", error);
    return [];
  }
}

export async function createAnnouncement(input: Omit<AdminAnnouncement, "id" | "createdAt" | "updatedAt">) {
  await requireCurrentAdmin();

  await addDoc(collection(db, "announcements"), {
    ...input,
    title: input.title.trim(),
    body: input.body.trim(),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

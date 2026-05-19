import {
  Timestamp,
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import { BatchType, ExamCategory } from "@/data/batches";
import { db } from "@/lib/firebase";
import { getFirestoreErrorMessage, isPermissionError, requireCurrentAdmin } from "@/lib/permissions";

export type Lecture = {
  id: string;
  title: string;
  videoUrl: string;
  duration: string;
  notesTitle?: string;
  notesUrl?: string;
  imageUrl?: string;
  isPreview?: boolean;
};

export type BatchModule = {
  id: string;
  title: string;
  lectures: Lecture[];
};

export type EdtechBatch = {
  id: string;
  title: string;
  description: string;
  thumbnailUrl: string;
  type: BatchType;
  category: ExamCategory;
  price: number;
  subjects: string[];
  faculty: string[];
  duration: string;
  features: string[];
  modules: BatchModule[];
  status: "draft" | "published";
  createdBy?: string | null;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
};

export type PurchaseOrder = {
  id: string;
  userId: string;
  batchId: string;
  batchTitle: string;
  amount: number;
  status: "pending" | "paid" | "failed";
  provider: "cashfree-sandbox";
  method: "cashfree" | "qr";
  orderId: string;
  paymentId: string;
  paymentSessionId: string;
  studentName?: string;
  studentEmail?: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
};

export type LectureProgress = {
  userId: string;
  batchId: string;
  moduleId?: string;
  lectureId: string;
  completed: boolean;
  watchSeconds?: number;
  lastWatchedAt?: Timestamp;
  updatedAt?: Timestamp;
};

export type CreateLectureInput = {
  title: string;
  videoUrl: string;
  duration: string;
  notesUrl?: string | null;
};

export type CreateBatchInput = {
  title: string;
  description: string;
  thumbnailUrl: string;
  type: BatchType;
  category: ExamCategory;
  price: number;
  subjects: string[];
  faculty: string[];
  duration: string;
  features: string[];
  modules: Array<{
    title: string;
    lectures: CreateLectureInput[];
  }>;
  createdBy?: string | null;
};

function makeId(prefix: string) {
  const random =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

  return `${prefix}-${random}`;
}

function listFromString(value: string) {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function normalizeLegacyBatch(raw: Record<string, unknown>, id: string): EdtechBatch {
  const modules = Array.isArray(raw.modules) ? (raw.modules as BatchModule[]) : [];
  const legacyVideoUrl = typeof raw.videoUrl === "string" ? raw.videoUrl : "";
  const legacyPdfUrl = typeof raw.pdfUrl === "string" ? raw.pdfUrl : "";

  return {
    id,
    title: String(raw.title ?? "Untitled batch"),
    description: String(raw.description ?? ""),
    thumbnailUrl: String(raw.thumbnailUrl ?? ""),
    type: (raw.type as BatchType) ?? "Online",
    category: (raw.category as ExamCategory) ?? "IIT JEE",
    price: Number(raw.price ?? 0),
    subjects: Array.isArray(raw.subjects) ? (raw.subjects as string[]) : [],
    faculty: Array.isArray(raw.faculty)
      ? (raw.faculty as string[])
      : Array.isArray(raw.teachers)
        ? (raw.teachers as string[])
        : [],
    duration: String(raw.duration ?? "6 months"),
    features: Array.isArray(raw.features) ? (raw.features as string[]) : [],
    modules:
      modules.length > 0
        ? modules
        : [
            {
              id: `${id}-module-1`,
              title: "Getting started",
              lectures: legacyVideoUrl
                ? [
                    {
                      id: `${id}-lecture-1`,
                      title: "Introductory lecture",
                      videoUrl: legacyVideoUrl,
                      duration: "45 min",
                      notesTitle: legacyPdfUrl ? "Batch notes" : undefined,
                      notesUrl: legacyPdfUrl,
                    },
                  ]
                : [],
            },
          ],
    status: (raw.status as "draft" | "published") ?? "published",
    createdBy: typeof raw.createdBy === "string" ? raw.createdBy : null,
    createdAt: raw.createdAt as Timestamp | undefined,
    updatedAt: raw.updatedAt as Timestamp | undefined,
  };
}

const PUBLIC_MODULE_LIMIT = 30;
const PUBLIC_LECTURE_LIMIT = 200;
const USER_QUERY_LIMIT = 100;
const ADMIN_QUERY_LIMIT = 100;

async function hydrateBatchContent(batch: EdtechBatch, lectureLimit = PUBLIC_LECTURE_LIMIT) {
  let moduleDocs;
  try {
    moduleDocs = await getDocs(query(collection(db, "batches", batch.id, "modules"), limit(PUBLIC_MODULE_LIMIT)));
  } catch (error) {
    if (isPermissionError(error)) {
      console.warn(`Public read denied for modules in batch ${batch.id}. Returning batch without hydrated modules.`);
      return batch;
    }
    throw error;
  }

  const modules = moduleDocs.docs
    .map((moduleDoc) => {
      const moduleData = moduleDoc.data() as {
        title?: string;
        description?: string;
        order?: number;
      };

      return {
        id: moduleDoc.id,
        title: moduleData.title ?? "Untitled module",
        order: moduleData.order ?? 999,
        lectures: [] as Lecture[],
      };
    })
    .sort((a, b) => a.order - b.order);

  if (!modules.length) return batch;

  let lectureDocs;
  try {
    lectureDocs = await getDocs(query(collection(db, "batches", batch.id, "lectures"), limit(lectureLimit)));
  } catch (error) {
    if (isPermissionError(error)) {
      return {
        ...batch,
        modules: modules.map((batchModule) => ({
          id: batchModule.id,
          title: batchModule.title,
          lectures: [],
        })),
      };
    }
    throw error;
  }

  const lectures = lectureDocs.docs
    .map((lectureDoc) => {
      const lectureData = lectureDoc.data() as {
        moduleId?: string;
        title?: string;
        description?: string;
        videoUrl?: string;
        pdfUrl?: string | null;
        notesUrl?: string | null;
        imageUrl?: string | null;
        duration?: string;
        isPreview?: boolean;
        status?: "draft" | "published" | "archived";
        order?: number;
      };
      const notesUrl = lectureData.notesUrl || lectureData.pdfUrl || undefined;

      return {
        moduleId: lectureData.moduleId ?? "",
        order: lectureData.order ?? 999,
        lecture: {
          id: lectureDoc.id,
          title: lectureData.title ?? "Untitled lecture",
          videoUrl: lectureData.videoUrl ?? "",
          duration: lectureData.duration ?? "45 min",
          notesTitle: notesUrl ? `${lectureData.title ?? "Lecture"} notes` : undefined,
          notesUrl,
          imageUrl: lectureData.imageUrl ?? undefined,
          isPreview: Boolean(lectureData.isPreview),
        } satisfies Lecture,
      };
    })
    .sort((a, b) => a.order - b.order);

  const hydratedModules: BatchModule[] = modules.map((batchModule) => ({
    id: batchModule.id,
    title: batchModule.title,
    lectures: lectures
      .filter((lecture) => lecture.moduleId === batchModule.id)
      .map((lecture, index) => ({
        ...lecture.lecture,
        isPreview: lecture.lecture.isPreview || (batchModule.order === 1 && index === 0),
      })),
  }));

  return {
    ...batch,
    modules: hydratedModules,
  };
}

export async function createBatch(input: CreateBatchInput) {
  await requireCurrentAdmin();

  const batchId = makeId("batch");

  const modules: BatchModule[] = [];
  for (const [moduleIndex, moduleInput] of input.modules.entries()) {
    const moduleId = `${batchId}-module-${moduleIndex + 1}`;
    const lectures: Lecture[] = [];

    for (const [lectureIndex, lectureInput] of moduleInput.lectures.entries()) {
      const lectureId = `${batchId}-m${moduleIndex + 1}-l${lectureIndex + 1}`;
      const notesUrl = lectureInput.notesUrl?.trim() || undefined;

      lectures.push({
        id: lectureId,
        title: lectureInput.title.trim(),
        videoUrl: lectureInput.videoUrl.trim(),
        duration: lectureInput.duration.trim() || "45 min",
        notesTitle: notesUrl ? `${lectureInput.title.trim()} notes` : undefined,
        notesUrl,
        isPreview: moduleIndex === 0 && lectureIndex === 0,
      });
    }

    modules.push({
      id: moduleId,
      title: moduleInput.title.trim(),
      lectures,
    });
  }

  const batch: Omit<EdtechBatch, "createdAt" | "updatedAt"> = {
    id: batchId,
    title: input.title.trim(),
    description: input.description.trim(),
    thumbnailUrl: input.thumbnailUrl.trim(),
    type: input.type,
    category: input.category,
    price: input.price,
    subjects: input.subjects,
    faculty: input.faculty,
    duration: input.duration.trim(),
    features: input.features,
    modules,
    status: "published",
    createdBy: input.createdBy ?? null,
  };

  await setDoc(doc(db, "batches", batchId), {
    ...batch,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return batchId;
}

const publicBatchCache = new Map<string, Promise<EdtechBatch[]>>();

export async function getFirestoreBatches(maxItems = 24) {
  const cacheKey = `${maxItems}:first`;
  const cached = publicBatchCache.get(cacheKey);
  if (cached) return cached;

  const request = (async () => {
    try {
      const batchQuery = query(collection(db, "batches"), limit(Math.max(maxItems * 3, maxItems)));
      const batchDocs = await getDocs(batchQuery);
      const newBatches = await Promise.all(
        batchDocs.docs
          .map((batchDoc) => normalizeLegacyBatch(batchDoc.data(), batchDoc.id))
          .sort((a, b) => (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0))
          .slice(0, maxItems)
          .map((batch) => hydrateBatchContent(batch)),
      );

      return newBatches.filter((batch) => batch.status === "published");
    } catch (error) {
      console.error("Unable to load Firestore batches", error);
      throw new Error(getFirestoreErrorMessage(error, "Unable to load batches."));
    }
  })();

  publicBatchCache.set(cacheKey, request);
  return request;
}

export async function getAllBatches() {
  return getFirestoreBatches();
}

export async function getBatchById(id: string) {
  try {
    const batchRef = doc(db, "batches", id);
    const batchSnap = await getDoc(batchRef);

    if (batchSnap.exists()) {
      return hydrateBatchContent(normalizeLegacyBatch(batchSnap.data(), batchSnap.id));
    }
  } catch (error) {
    console.error(`Unable to load batch ${id}`, error);
  }

  return null;
}

export async function createPurchaseOrder(input: {
  userId: string;
  userEmail?: string | null;
  userName?: string | null;
  batch: EdtechBatch;
  method: "cashfree" | "qr";
}) {
  const orderId = `cf_sandbox_${Date.now()}_${input.batch.id}`;
  let paymentSessionId = `sandbox_session_${orderId}`;

  if (input.method === "cashfree") {
    const response = await fetch("/api/cashfree/order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        orderId,
        amount: input.batch.price,
        customerId: input.userId,
        customerEmail: input.userEmail,
        customerName: input.userName,
        batchTitle: input.batch.title,
      }),
    });

    if (!response.ok) {
      const error = (await response.json().catch(() => null)) as { error?: string } | null;
      throw new Error(error?.error ?? "Unable to create Cashfree sandbox order.");
    }

    const order = (await response.json()) as { paymentSessionId?: string };
    paymentSessionId = order.paymentSessionId || paymentSessionId;
  }

  const purchaseRef = await addDoc(collection(db, "purchases"), {
    userId: input.userId,
    studentName: input.userName ?? "",
    studentEmail: input.userEmail ?? "",
    batchId: input.batch.id,
    batchTitle: input.batch.title,
    amount: input.batch.price,
    status: "pending",
    provider: "cashfree-sandbox",
    paymentProvider: "cashfree-sandbox",
    method: input.method,
    orderId,
    paymentId: "",
    paymentSessionId,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return { purchaseId: purchaseRef.id, orderId, paymentSessionId };
}

export async function confirmPurchase(purchaseId: string) {
  const purchase = await getPurchaseById(purchaseId);
  if (!purchase || purchase.status === "paid") return;

  const paymentId = `pay_sandbox_${Date.now()}_${purchaseId}`;
  await Promise.all([
    updateDoc(doc(db, "purchases", purchaseId), {
      status: "paid",
      paymentId,
      updatedAt: serverTimestamp(),
    }),
    updateDoc(doc(db, "batches", purchase.batchId), {
      enrolledCount: increment(1),
      updatedAt: serverTimestamp(),
    }).catch(() => undefined),
  ]);
}

export async function getPurchaseById(purchaseId: string) {
  const purchaseSnap = await getDoc(doc(db, "purchases", purchaseId));

  if (!purchaseSnap.exists()) return null;

  return {
    id: purchaseSnap.id,
    ...(purchaseSnap.data() as Omit<PurchaseOrder, "id">),
  };
}

export async function getUserPaidPurchases(userId: string) {
  const purchaseQuery = query(
    collection(db, "purchases"),
    where("userId", "==", userId),
    limit(USER_QUERY_LIMIT),
  );
  const purchaseDocs = await getDocs(purchaseQuery);

  return purchaseDocs.docs
    .map((purchaseDoc) => ({
      id: purchaseDoc.id,
      ...(purchaseDoc.data() as Omit<PurchaseOrder, "id">),
    }))
    .filter((purchase) => purchase.status === "paid");
}

export async function hasPurchasedBatch(userId: string, batchId: string) {
  const purchaseQuery = query(
    collection(db, "purchases"),
    where("userId", "==", userId),
    limit(USER_QUERY_LIMIT),
  );
  const purchaseDocs = await getDocs(purchaseQuery);

  return purchaseDocs.docs.some((purchaseDoc) => {
    const purchase = purchaseDoc.data() as PurchaseOrder;
    return purchase.batchId === batchId && purchase.status === "paid";
  });
}

export async function getPurchasedBatches(userId: string) {
  const purchases = await getUserPaidPurchases(userId);
  const resolved = await Promise.all(
    purchases.map(async (purchase) => ({
      purchase,
      batch: await getBatchById(purchase.batchId),
    })),
  );

  return resolved.filter((item): item is { purchase: PurchaseOrder; batch: EdtechBatch } =>
    Boolean(item.batch),
  );
}

export async function getAllPurchasesForAdmin() {
  try {
    const purchaseDocs = await getDocs(query(collection(db, "purchases"), limit(ADMIN_QUERY_LIMIT)));

    return purchaseDocs.docs
      .map((purchaseDoc) => ({
        id: purchaseDoc.id,
        ...(purchaseDoc.data() as Omit<PurchaseOrder, "id">),
      }))
      .sort((a, b) => (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0));
  } catch (error) {
    console.error("Unable to load admin purchases", error);
    return [];
  }
}

export async function getTotalStudents() {
  const users = await getDocs(query(collection(db, "users"), limit(ADMIN_QUERY_LIMIT)));
  return users.size;
}

export async function getLectureById(lectureId: string) {
  const allBatches = await getAllBatches();

  for (const batch of allBatches) {
    for (const batchModule of batch.modules) {
      const lecture = batchModule.lectures.find((item) => item.id === lectureId);
      if (lecture) return { batch, module: batchModule, lecture };
    }
  }

  return null;
}

export async function getLectureProgress(userId: string) {
  const progressQuery = query(collection(db, "progress"), where("userId", "==", userId), limit(USER_QUERY_LIMIT));
  const progressDocs = await getDocs(progressQuery);

  return progressDocs.docs.map((progressDoc) => progressDoc.data() as LectureProgress);
}

export async function getBatchProgress(userId: string, batchId: string) {
  const progressQuery = query(collection(db, "progress"), where("userId", "==", userId), limit(USER_QUERY_LIMIT));
  const progressDocs = await getDocs(progressQuery);

  return progressDocs.docs
    .map((progressDoc) => progressDoc.data() as LectureProgress)
    .filter((progress) => progress.batchId === batchId);
}

export async function getLastWatchedLecture(userId: string, batchId?: string) {
  const progressQuery = query(collection(db, "progress"), where("userId", "==", userId), limit(USER_QUERY_LIMIT));
  const progressDocs = await getDocs(progressQuery);
  const progress = progressDocs.docs
    .map((progressDoc) => progressDoc.data() as LectureProgress)
    .filter((item) => !batchId || item.batchId === batchId)
    .filter((item) => item.lastWatchedAt)
    .sort((a, b) => (b.lastWatchedAt?.toMillis() ?? 0) - (a.lastWatchedAt?.toMillis() ?? 0));

  return progress[0] ?? null;
}

export async function markLectureCompleted(input: {
  userId: string;
  batchId: string;
  moduleId?: string;
  lectureId: string;
  completed: boolean;
  watchSeconds?: number;
}) {
  const progressId = `${input.userId}_${input.lectureId}`;
  await setDoc(
    doc(db, "progress", progressId),
    {
      ...input,
      lastWatchedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  );
}

export { listFromString };

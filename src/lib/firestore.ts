import { User } from "firebase/auth";
import {
  Timestamp,
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { requireCurrentAdmin } from "@/lib/permissions";
import { BatchType, ExamCategory } from "@/data/batches";

export type UserProfile = {
  uid: string;
  name: string;
  email: string;
  phone: string;
  role: "student" | "admin";
  theme?: "dark" | "blue" | "white";
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
};

export type CourseInput = {
  title: string;
  description: string;
  price: number;
  category: string;
  type?: BatchType;
  duration?: string;
  subjects?: string;
  teachers?: string;
  features?: string;
  videoUrl: string;
  pdfUrl?: string | null;
  thumbnailUrl: string;
  createdBy?: string;
};

export type Purchase = {
  id: string;
  userId: string;
  batchId: string;
  batchTitle: string;
  amount: number;
  status: "pending" | "paid" | "failed";
  paymentProvider: "cashfree-sandbox";
  orderId: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
};

export type BatchRecord = {
  id: string;
  title: string;
  description: string;
  price: number;
  category: ExamCategory | string;
  type: BatchType | string;
  duration: string;
  subjects: string[];
  teachers: string[];
  features: string[];
  videoUrl: string;
  thumbnailUrl: string;
  pdfUrl?: string;
  createdBy?: string | null;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
};

export async function getUserProfile(uid: string) {
  const profileRef = doc(db, "users", uid);
  const profileSnap = await getDoc(profileRef);

  return profileSnap.exists() ? (profileSnap.data() as UserProfile) : null;
}

export async function createUserProfile({
  user,
  name,
  phone,
}: {
  user: User;
  name: string;
  phone: string;
}) {
  const profile: UserProfile = {
    uid: user.uid,
    name,
    email: user.email ?? "",
    phone,
    role: "student",
  };

  await setDoc(doc(db, "users", user.uid), {
    ...profile,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return profile;
}

export async function updateUserTheme(uid: string, theme: NonNullable<UserProfile["theme"]>) {
  await updateDoc(doc(db, "users", uid), {
    theme,
    updatedAt: serverTimestamp(),
  });
}

function toList(value?: string) {
  return (value ?? "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export async function createCourse(input: CourseInput) {
  await requireCurrentAdmin();

  const cleanTitle = input.title.trim();

  const courseRef = await addDoc(collection(db, "courses"), {
    title: cleanTitle,
    description: input.description.trim(),
    price: input.price,
    category: input.category,
    type: input.type ?? "Online",
    duration: input.duration?.trim() || "6 months",
    subjects: toList(input.subjects),
    teachers: toList(input.teachers),
    features: toList(input.features),
    videoUrl: input.videoUrl.trim(),
    thumbnailUrl: input.thumbnailUrl.trim(),
    pdfUrl: input.pdfUrl?.trim() || null,
    createdBy: input.createdBy ?? null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return courseRef.id;
}

export async function getCourses() {
  const courses = await getDocs(collection(db, "courses"));

  return courses.docs.map((courseDoc) => ({
    id: courseDoc.id,
    ...(courseDoc.data() as Omit<BatchRecord, "id">),
  }));
}

export async function markCourseDeleted(courseId: string) {
  await requireCurrentAdmin();

  await updateDoc(doc(db, "courses", courseId), {
    deletedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function createPendingPurchase(input: {
  userId: string;
  batchId: string;
  batchTitle: string;
  amount: number;
}) {
  const orderId = `cf_sandbox_${Date.now()}_${input.batchId}`;
  const purchaseRef = await addDoc(collection(db, "purchases"), {
    ...input,
    orderId,
    status: "pending",
    paymentProvider: "cashfree-sandbox",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return { purchaseId: purchaseRef.id, orderId };
}

export async function confirmSandboxPurchase(purchaseId: string) {
  await updateDoc(doc(db, "purchases", purchaseId), {
    status: "paid",
    updatedAt: serverTimestamp(),
  });
}

export async function getUserPurchases(userId: string) {
  const purchasesQuery = query(
    collection(db, "purchases"),
    where("userId", "==", userId),
  );
  const purchaseDocs = await getDocs(purchasesQuery);

  return purchaseDocs.docs
    .map((purchaseDoc) => ({
      id: purchaseDoc.id,
      ...(purchaseDoc.data() as Omit<Purchase, "id">),
    }))
    .filter((purchase) => purchase.status === "paid");
}

export async function getAllPurchases() {
  const purchaseDocs = await getDocs(collection(db, "purchases"));

  return purchaseDocs.docs.map((purchaseDoc) => ({
    id: purchaseDoc.id,
    ...(purchaseDoc.data() as Omit<Purchase, "id">),
  }));
}

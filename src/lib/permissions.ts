import { FirebaseError } from "firebase/app";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";

export function getFirestoreErrorMessage(error: unknown, fallback = "Unable to load data right now.") {
  if (error instanceof FirebaseError && error.code === "permission-denied") {
    return "You do not have permission to access this data.";
  }

  if (error instanceof Error) return error.message;

  return fallback;
}

export function isPermissionError(error: unknown) {
  return error instanceof FirebaseError && error.code === "permission-denied";
}

export async function requireCurrentAdmin() {
  const currentUser = auth.currentUser;

  if (!currentUser) {
    throw new Error("Please log in as an admin to manage this content.");
  }

  const userSnap = await getDoc(doc(db, "users", currentUser.uid));
  if (!userSnap.exists() || userSnap.data().role !== "admin") {
    throw new Error("Only admins can manage this content.");
  }

  return currentUser;
}

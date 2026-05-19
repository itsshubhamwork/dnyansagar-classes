import { getAdminBatches, getAdminPurchases, getAdminStudents } from "@/lib/admin";

export async function getRealAnalytics() {
  const [batches, purchases, students] = await Promise.all([
    getAdminBatches(),
    getAdminPurchases(),
    getAdminStudents(),
  ]);
  const paidPurchases = purchases.filter((purchase) => purchase.status === "paid");
  const totalRevenue = paidPurchases.reduce(
    (sum, purchase) => sum + Number(purchase.amount ?? 0),
    0,
  );
  const activeWindow = Date.now() - 30 * 24 * 60 * 60 * 1000;
  const activeStudentIds = new Set(
    paidPurchases
      .filter((purchase) => (purchase.updatedAt?.toMillis() ?? purchase.createdAt?.toMillis() ?? 0) >= activeWindow)
      .map((purchase) => purchase.userId),
  );

  return {
    batches,
    purchases,
    students,
    totalStudents: students.filter((student) => student.role !== "admin").length,
    totalRevenue,
    totalPurchases: purchases.length,
    totalBatches: batches.length,
    activeStudents: activeStudentIds.size,
    activeCourses: batches.filter((batch) => batch.status === "published").length,
    recentPurchases: purchases.slice(0, 10),
  };
}

"use client";

import Link from "next/link";
import Image from "next/image";
import dynamic from "next/dynamic";
import { useParams, useRouter } from "next/navigation";
import { ChangeEvent, DragEvent, FormEvent, ReactNode, memo, useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  BarChart3,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Clock3,
  CreditCard,
  Download,
  Eye,
  FileText,
  GripVertical,
  IndianRupee,
  LayoutDashboard,
  Loader2,
  MessageCircle,
  Pencil,
  Plus,
  Settings,
  Sparkles,
  Trash2,
  Users,
  Video,
} from "lucide-react";

const Area = dynamic(() => import("recharts").then((module) => module.Area), { ssr: false });
const AreaChart = dynamic(() => import("recharts").then((module) => module.AreaChart), { ssr: false });
const Bar = dynamic(() => import("recharts").then((module) => module.Bar), { ssr: false });
const BarChart = dynamic(() => import("recharts").then((module) => module.BarChart), { ssr: false });
const CartesianGrid = dynamic(() => import("recharts").then((module) => module.CartesianGrid), { ssr: false });
const ResponsiveContainer = dynamic(() => import("recharts").then((module) => module.ResponsiveContainer), { ssr: false });
const Tooltip = dynamic(() => import("recharts").then((module) => module.Tooltip), { ssr: false });
const XAxis = dynamic(() => import("recharts").then((module) => module.XAxis), { ssr: false });
const YAxis = dynamic(() => import("recharts").then((module) => module.YAxis), { ssr: false });
import { ErrorMessage } from "@/components/ErrorMessage";
import { AdminGuard } from "@/components/admin/AdminGuard";
import { AdminShell } from "@/components/admin/AdminShell";
import { CloudinaryUpload } from "@/components/admin/CloudinaryUpload";
import { useAuth } from "@/context/AuthContext";
import {
  AdminEmptyState,
  AdminModal,
  AdminSearchBar,
  AdminStatCard,
  AdminTable,
  AdminTabs,
  Field,
  TableSkeleton,
  buttonClass,
} from "@/components/admin/AdminUi";
import { BatchType, ExamCategory } from "@/data/batches";
import {
  AdminBatch,
  AdminLecture,
  AdminModule,
  AdminPurchase,
  AdminStudent,
  createBatchModule,
  createModuleLecture,
  deleteAdminBatch,
  deleteBatchModule,
  deleteLecture,
  ensureBatchContentSubcollections,
  formatAdminDate,
  getAdminBatch,
  getBatchLectures,
  getBatchModules,
  getEnrolledStudents,
  listFromText,
  reorderBatchModules,
  reorderModuleLectures,
  setBatchPublishState,
  updateAdminBatch,
  updateBatchModule,
  updateModuleLecture,
} from "@/lib/admin";
import { db } from "@/lib/firebase";
import { getYoutubeThumbnail, optimizeCloudinaryUrl } from "@/lib/media";
import { Timestamp, collection, doc, getDocs, limit, query, serverTimestamp, updateDoc, where } from "firebase/firestore";

type TabId = "overview" | "modules" | "lectures" | "students" | "payments" | "analytics" | "settings";
type LectureFilter = "all" | "published" | "draft" | "free" | "paid";
type Toast = { id: number; message: string; tone: "success" | "error" };
type ProgressRecord = {
  userId: string;
  batchId: string;
  lectureId: string;
  completed?: boolean;
  watchSeconds?: number;
  lastWatchedAt?: Timestamp;
};

const categories: ExamCategory[] = ["IIT JEE", "NEET", "MHT CET"];
const batchTypes: BatchType[] = ["Online", "Offline", "Hybrid"];

const tabs: Array<{ id: TabId; label: string; icon: ReactNode }> = [
  { id: "overview", label: "Overview", icon: <LayoutDashboard className="size-4" /> },
  { id: "modules", label: "Modules", icon: <BookOpen className="size-4" /> },
  { id: "lectures", label: "Lectures", icon: <Video className="size-4" /> },
  { id: "students", label: "Students", icon: <Users className="size-4" /> },
  { id: "payments", label: "Payments", icon: <CreditCard className="size-4" /> },
  { id: "analytics", label: "Analytics", icon: <BarChart3 className="size-4" /> },
  { id: "settings", label: "Settings", icon: <Settings className="size-4" /> },
];

const darkInput =
  "w-full rounded-2xl border border-white/10 bg-white/[0.08] px-4 py-3 text-sm font-bold text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-300 focus:ring-4 focus:ring-cyan-300/10";

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);
}

function dayKey(value?: Timestamp) {
  if (!value) return "Unknown";
  return new Intl.DateTimeFormat("en-IN", { day: "2-digit", month: "short" }).format(value.toDate());
}

function durationMinutes(value?: string) {
  if (!value) return 0;
  const hours = value.match(/(\d+(?:\.\d+)?)\s*h/i)?.[1];
  const minutes = value.match(/(\d+(?:\.\d+)?)\s*m/i)?.[1] ?? value.match(/^(\d+)$/)?.[1];
  return Math.round(Number(hours ?? 0) * 60 + Number(minutes ?? 0));
}

function formatDurationTotal(lectures: AdminLecture[]) {
  const total = lectures.reduce((sum, lecture) => sum + durationMinutes(lecture.duration), 0);
  if (!total) return "Duration pending";
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  return hours ? `${hours}h ${minutes}m` : `${minutes}m`;
}

function csvEscape(value: unknown) {
  return `"${String(value ?? "").replaceAll('"', '""')}"`;
}

function getVideoPreview(url: string) {
  if (!url.trim()) return { type: "empty" as const, src: "" };

  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes("youtube.com")) {
      const videoId = parsed.searchParams.get("v") || parsed.pathname.match(/\/embed\/([^/?#]+)/)?.[1];
      return videoId ? { type: "embed" as const, src: `https://www.youtube.com/embed/${videoId}` } : { type: "link" as const, src: url };
    }
    if (parsed.hostname.includes("youtu.be")) {
      const videoId = parsed.pathname.replace("/", "");
      return videoId ? { type: "embed" as const, src: `https://www.youtube.com/embed/${videoId}` } : { type: "link" as const, src: url };
    }
    if (parsed.hostname.includes("vimeo.com")) {
      const videoId = parsed.pathname.replace("/", "");
      return videoId ? { type: "embed" as const, src: `https://player.vimeo.com/video/${videoId}` } : { type: "link" as const, src: url };
    }
    if (parsed.hostname.includes("cloudinary.com") || /\.(mp4|webm|ogg)(\?|$)/i.test(parsed.pathname)) {
      return { type: "video" as const, src: url };
    }
  } catch {
    return { type: "link" as const, src: url };
  }

  return { type: "link" as const, src: url };
}

function ToastStack({ toasts }: { toasts: Toast[] }) {
  return (
    <div className="fixed right-4 top-4 z-[100] space-y-2">
      {toasts.map((toast) => (
        <motion.div
          key={toast.id}
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          className={`rounded-2xl px-4 py-3 text-sm font-black text-white shadow-xl ${
            toast.tone === "success" ? "bg-emerald-500" : "bg-rose-500"
          }`}
        >
          {toast.message}
        </motion.div>
      ))}
    </div>
  );
}

function SectionCard({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-3xl border border-white/10 bg-white/[0.07] p-5 text-white shadow-xl shadow-black/20 backdrop-blur-2xl"
    >
      <div className="mb-5 flex items-center justify-between gap-3">
        <h2 className="text-lg font-black">{title}</h2>
        {action}
      </div>
      {children}
    </motion.section>
  );
}

function useDebouncedValue<T>(value: T, delay = 180) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timeout = window.setTimeout(() => setDebounced(value), delay);
    return () => window.clearTimeout(timeout);
  }, [delay, value]);

  return debounced;
}

export default function AdminBatchDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { user, profile, loading: authLoading } = useAuth();
  const batchId = params.id;
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [batch, setBatch] = useState<AdminBatch | null>(null);
  const [modules, setModules] = useState<AdminModule[]>([]);
  const [lectures, setLectures] = useState<AdminLecture[]>([]);
  const [students, setStudents] = useState<AdminStudent[]>([]);
  const [purchases, setPurchases] = useState<AdminPurchase[]>([]);
  const [progress, setProgress] = useState<ProgressRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [moduleSearch, setModuleSearch] = useState("");
  const [lectureSearch, setLectureSearch] = useState("");
  const [lectureFilter, setLectureFilter] = useState<LectureFilter>("all");
  const [selectedModule, setSelectedModule] = useState("");
  const [selectedLecture, setSelectedLecture] = useState("");
  const [expandedModules, setExpandedModules] = useState<Set<string>>(new Set());
  const [visibleLectureCount, setVisibleLectureCount] = useState(40);
  const [moduleModalOpen, setModuleModalOpen] = useState(false);
  const [editingModule, setEditingModule] = useState<AdminModule | null>(null);
  const [lectureModalOpen, setLectureModalOpen] = useState(false);
  const [editingLecture, setEditingLecture] = useState<AdminLecture | null>(null);
  const [studentModal, setStudentModal] = useState<AdminStudent | null>(null);
  const [dragModuleId, setDragModuleId] = useState("");
  const [dragLectureId, setDragLectureId] = useState("");
  const [paymentSearch, setPaymentSearch] = useState("");
  const [studentSearch, setStudentSearch] = useState("");
  const [overview, setOverview] = useState({
    title: "",
    description: "",
    price: 0,
    discountedPrice: 0,
    category: "IIT JEE" as ExamCategory,
    type: "Online" as BatchType,
    duration: "",
    faculty: "",
    subjects: "",
    features: "",
    syllabus: "",
    thumbnailUrl: "",
    bannerUrl: "",
  });
  const debouncedModuleSearch = useDebouncedValue(moduleSearch);
  const debouncedLectureSearch = useDebouncedValue(lectureSearch);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tab = params.get("tab") as TabId | null;
    const moduleId = params.get("module");
    const lectureId = params.get("lecture");
    if (tab && tabs.some((item) => item.id === tab)) setActiveTab(tab);
    if (moduleId) {
      setSelectedModule(moduleId);
      setExpandedModules((current) => new Set(current).add(moduleId));
    }
    if (lectureId) setSelectedLecture(lectureId);
  }, []);

  function pushToast(message: string, tone: Toast["tone"] = "success") {
    const id = Date.now();
    setToasts((items) => [...items, { id, message, tone }]);
    window.setTimeout(() => setToasts((items) => items.filter((item) => item.id !== id)), 3200);
  }

  const refreshBatchContent = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      await ensureBatchContentSubcollections(batchId);

      const [nextBatch, nextModules, nextLectures, purchaseDocs, nextStudents, progressDocs] = await Promise.all([
        getAdminBatch(batchId),
        getBatchModules(batchId),
        getBatchLectures(batchId),
        getDocs(query(collection(db, "purchases"), where("batchId", "==", batchId), limit(100))),
        getEnrolledStudents(batchId),
        getDocs(query(collection(db, "progress"), where("batchId", "==", batchId), limit(500))),
      ]);

      setBatch(nextBatch);
      if (nextBatch) {
        setOverview({
          title: nextBatch.title,
          description: nextBatch.description,
          price: nextBatch.price,
          discountedPrice: nextBatch.discountedPrice,
          category: nextBatch.category,
          type: nextBatch.type,
          duration: nextBatch.duration,
          faculty: nextBatch.faculty.join("\n"),
          subjects: nextBatch.subjects.join("\n"),
          features: nextBatch.features.join("\n"),
          syllabus: nextBatch.syllabus.join("\n"),
          thumbnailUrl: nextBatch.thumbnailUrl,
          bannerUrl: nextBatch.bannerUrl,
        });
      }

      setModules(nextModules);
      setLectures(nextLectures);
      setPurchases(
        purchaseDocs.docs
          .map((purchaseDoc) => ({ id: purchaseDoc.id, ...(purchaseDoc.data() as Omit<AdminPurchase, "id">) }))
          .sort((a, b) => (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0)),
      );
      setStudents(nextStudents);
      setProgress(progressDocs.docs.map((progressDoc) => progressDoc.data() as ProgressRecord));

      if (nextModules.length) {
        setSelectedModule((current) => current || nextModules[0].id);
        setExpandedModules((current) => (current.size ? current : new Set(nextModules.slice(0, 3).map((item) => item.id))));
      } else {
        setSelectedModule("");
      }
    } catch (loadError) {
      const message = loadError instanceof Error ? loadError.message : "Unable to load batch content.";
      setError(message);
      pushToast(message, "error");
    } finally {
      setLoading(false);
    }
  }, [batchId]);

  useEffect(() => {
    const isAdmin = Boolean(user && profile?.role === "admin");
    if (authLoading || !isAdmin) {
      setLoading(authLoading);
      setBatch(null);
      setModules([]);
      setLectures([]);
      setPurchases([]);
      setStudents([]);
      setProgress([]);
      return;
    }

    refreshBatchContent();
  }, [authLoading, batchId, profile?.role, refreshBatchContent, user]);

  const paidPurchases = useMemo(() => purchases.filter((purchase) => purchase.status === "paid"), [purchases]);
  const revenue = useMemo(() => paidPurchases.reduce((total, purchase) => total + Number(purchase.amount ?? 0), 0), [paidPurchases]);
  const refunds = useMemo(() => purchases.filter((purchase) => purchase.status === "refunded"), [purchases]);
  const lecturesByModule = useMemo(() => {
    const grouped = new Map<string, AdminLecture[]>();
    lectures.forEach((lecture) => grouped.set(lecture.moduleId, [...(grouped.get(lecture.moduleId) ?? []), lecture].sort((a, b) => (a.order ?? 0) - (b.order ?? 0))));
    return grouped;
  }, [lectures]);
  const filteredModules = useMemo(
    () => modules.filter((module) => module.title.toLowerCase().includes(debouncedModuleSearch.toLowerCase())),
    [debouncedModuleSearch, modules],
  );
  const activeModule = modules.find((module) => module.id === selectedModule) ?? modules[0];
  const filteredLectures = useMemo(() => {
    const source = activeModule ? lecturesByModule.get(activeModule.id) ?? [] : lectures;
    return source.filter((lecture) => {
      const matchesSearch = `${lecture.title} ${lecture.description}`.toLowerCase().includes(debouncedLectureSearch.toLowerCase());
      const matchesFilter =
        lectureFilter === "all" ||
        (lectureFilter === "published" && lecture.status === "published") ||
        (lectureFilter === "draft" && lecture.status !== "published") ||
        (lectureFilter === "free" && lecture.isPreview) ||
        (lectureFilter === "paid" && !lecture.isPreview);
      return matchesSearch && matchesFilter;
    });
  }, [activeModule, debouncedLectureSearch, lectureFilter, lectures, lecturesByModule]);
  const selectedLectureDetails = selectedLecture ? lectures.find((lecture) => lecture.id === selectedLecture) ?? null : null;
  const visibleLectures = filteredLectures.slice(0, visibleLectureCount);
  const completionRate = useMemo(() => {
    const possible = Math.max(1, paidPurchases.length * Math.max(1, lectures.length));
    const completed = progress.filter((item) => item.completed).length;
    return Math.min(100, Math.round((completed / possible) * 100));
  }, [lectures.length, paidPurchases.length, progress]);
  const mostWatchedLecture = useMemo(() => {
    const counts = new Map<string, number>();
    progress.forEach((item) => counts.set(item.lectureId, (counts.get(item.lectureId) ?? 0) + 1));
    const top = Array.from(counts.entries()).sort((a, b) => b[1] - a[1])[0];
    return lectures.find((lecture) => lecture.id === top?.[0]);
  }, [lectures, progress]);
  const chartData = useMemo(() => {
    const days = new Map<string, { date: string; revenue: number; enrollments: number }>();
    purchases.forEach((purchase) => {
      const key = dayKey(purchase.createdAt);
      const row = days.get(key) ?? { date: key, revenue: 0, enrollments: 0 };
      row.revenue += purchase.status === "paid" ? Number(purchase.amount ?? 0) : 0;
      row.enrollments += purchase.status === "paid" ? 1 : 0;
      days.set(key, row);
    });
    return Array.from(days.values()).slice(-14);
  }, [purchases]);
  const engagementData = useMemo(
    () =>
      lectures.slice(0, 12).map((lecture) => ({
        name: lecture.title.slice(0, 16),
        watches: progress.filter((item) => item.lectureId === lecture.id).length,
      })),
    [lectures, progress],
  );

  useEffect(() => {
    if (!selectedModule && modules[0]) {
      setSelectedModule(modules[0].id);
      setExpandedModules((current) => new Set(current).add(modules[0].id));
    }
  }, [selectedModule, modules]);

  useEffect(() => {
    if (!selectedLecture || !lectures.length) return;
    const matchingLecture = lectures.find((lecture) => lecture.id === selectedLecture);
    if (matchingLecture) {
      setSelectedModule(matchingLecture.moduleId);
      setExpandedModules((current) => new Set(current).add(matchingLecture.moduleId));
      return;
    }
    if (activeModule) {
      setSelectedLecture("");
    }
  }, [activeModule, lectures, selectedLecture]);

  function syncLectureUrl(moduleId: string, lectureId?: string) {
    const params = new URLSearchParams(window.location.search);
    params.set("tab", "lectures");
    params.set("module", moduleId);
    if (lectureId) params.set("lecture", lectureId);
    else params.delete("lecture");
    window.history.replaceState(null, "", `${window.location.pathname}?${params.toString()}`);
  }

  function selectModule(moduleId: string) {
    setActiveTab("lectures");
    setSelectedModule(moduleId);
    setExpandedModules((current) => new Set(current).add(moduleId));
    const firstLecture = (lecturesByModule.get(moduleId) ?? [])[0];
    setSelectedLecture(firstLecture?.id ?? "");
    syncLectureUrl(moduleId, firstLecture?.id);
    window.setTimeout(() => document.getElementById(`admin-module-${moduleId}`)?.scrollIntoView({ block: "nearest", behavior: "smooth" }), 50);
  }

  function selectLecture(lecture: AdminLecture) {
    setActiveTab("lectures");
    setSelectedModule(lecture.moduleId);
    setSelectedLecture(lecture.id);
    setExpandedModules((current) => new Set(current).add(lecture.moduleId));
    syncLectureUrl(lecture.moduleId, lecture.id);
  }

  async function saveOverview(showToast = true) {
    if (!batch) return;
    setSaving(true);
    setError("");
    try {
      await updateAdminBatch(batch.id, {
        title: overview.title,
        description: overview.description,
        price: Number(overview.price),
        discountedPrice: Number(overview.discountedPrice),
        category: overview.category,
        type: overview.type,
        duration: overview.duration,
        faculty: listFromText(overview.faculty),
        subjects: listFromText(overview.subjects),
        features: listFromText(overview.features),
        syllabus: listFromText(overview.syllabus),
        thumbnailUrl: overview.thumbnailUrl,
        bannerUrl: overview.bannerUrl,
      });
      if (showToast) pushToast("Batch saved");
    } catch (saveError) {
      const message = saveError instanceof Error ? saveError.message : "Unable to save batch.";
      setError(message);
      pushToast(message, "error");
    } finally {
      setSaving(false);
    }
  }

  async function handlePublish(published: boolean) {
    if (!batch) return;
    await setBatchPublishState(batch.id, published);
    pushToast(published ? "Batch published" : "Batch moved to draft");
  }

  async function handleDeleteBatch() {
    if (!batch || !window.confirm(`Delete ${batch.title}? This removes modules and lectures too.`)) return;
    await deleteAdminBatch(batch.id);
    pushToast("Batch deleted");
    router.push("/admin/batches");
  }

  async function handleDropModule(event: DragEvent<HTMLDivElement>, targetModuleId: string) {
    event.preventDefault();
    if (!dragModuleId || dragModuleId === targetModuleId) return;
    const current = [...modules];
    const from = current.findIndex((module) => module.id === dragModuleId);
    const to = current.findIndex((module) => module.id === targetModuleId);
    const [moved] = current.splice(from, 1);
    current.splice(to, 0, moved);
    setModules(current);
    await reorderBatchModules(batchId, current);
    pushToast("Module order updated");
  }

  async function handleDropLecture(event: DragEvent<HTMLDivElement>, targetLectureId: string) {
    event.preventDefault();
    if (!activeModule || !dragLectureId || dragLectureId === targetLectureId) return;
    const current = [...(lecturesByModule.get(activeModule.id) ?? [])];
    const from = current.findIndex((lecture) => lecture.id === dragLectureId);
    const to = current.findIndex((lecture) => lecture.id === targetLectureId);
    const [moved] = current.splice(from, 1);
    current.splice(to, 0, moved);
    setLectures((items) => [...items.filter((item) => item.moduleId !== activeModule.id), ...current]);
    await reorderModuleLectures(batchId, activeModule.id, current);
    pushToast("Lecture order updated");
  }

  async function exportPayments() {
    const rows = [
      ["Student", "Email", "Batch", "Amount", "Status", "Transaction ID", "Date"],
      ...purchases.map((purchase) => [
        purchase.studentName ?? "",
        purchase.studentEmail ?? "",
        purchase.batchTitle,
        purchase.amount,
        purchase.status,
        purchase.paymentId || purchase.orderId || purchase.id,
        purchase.createdAt ? formatAdminDate(purchase.createdAt) : "",
      ]),
    ];
    const blob = new Blob([rows.map((row) => row.map(csvEscape).join(",")).join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${batch?.title ?? "batch"}-payments.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  async function removeStudentAccess(student: AdminStudent) {
    const matches = purchases.filter((purchase) => purchase.userId === student.uid && purchase.status === "paid");
    await Promise.all(matches.map((purchase) => updateDoc(doc(db, "purchases", purchase.id), { status: "refunded", updatedAt: serverTimestamp() })));
    pushToast("Student access removed");
  }

  async function extendStudentValidity(student: AdminStudent) {
    const validUntil = Timestamp.fromDate(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000));
    const matches = purchases.filter((purchase) => purchase.userId === student.uid && purchase.status === "paid");
    await Promise.all(matches.map((purchase) => updateDoc(doc(db, "purchases", purchase.id), { validUntil, updatedAt: serverTimestamp() })));
    pushToast("Validity extended by 30 days");
  }

  if (loading) {
    return (
      <AdminGuard>
        <AdminShell title="Batch">
          <div className="bg-slate-950 p-6">
            <TableSkeleton rows={8} />
          </div>
        </AdminShell>
      </AdminGuard>
    );
  }

  if (!batch) {
    return (
      <AdminGuard>
        <AdminShell title="Batch not found">
          <div className="min-h-screen bg-slate-950 p-6 text-white">
            <AdminEmptyState title="Batch not found" description="This batch may have been deleted or moved." />
          </div>
        </AdminShell>
      </AdminGuard>
    );
  }

  return (
    <AdminGuard>
      <AdminShell title={batch.title}>
        <ToastStack toasts={toasts} />
        <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,#0e7490_0,#071225_32%,#020617_72%)] px-4 py-6 text-white sm:px-6 lg:px-8">
          <ErrorMessage message={error} />

          <section className="overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.07] shadow-2xl shadow-black/30 backdrop-blur-2xl">
            <div className="relative min-h-[280px]">
              {batch.bannerUrl || batch.thumbnailUrl ? <Image src={batch.bannerUrl || batch.thumbnailUrl} alt={batch.title} fill priority sizes="100vw" className="absolute inset-0 object-cover opacity-35" /> : null}
              <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/80 to-slate-950/30" />
              <div className="relative grid gap-6 p-5 lg:grid-cols-[160px_1fr_auto] lg:items-end lg:p-8">
                <div className="relative aspect-square overflow-hidden rounded-3xl border border-white/15 bg-white/10">
                  {batch.thumbnailUrl ? <Image src={batch.thumbnailUrl} alt={batch.title} fill sizes="160px" className="object-cover" /> : null}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-cyan-400/15 px-3 py-1 text-xs font-black uppercase tracking-[0.16em] text-cyan-200">{batch.category}</span>
                    <span className={`rounded-full px-3 py-1 text-xs font-black uppercase tracking-[0.16em] ${batch.status === "published" ? "bg-emerald-400/15 text-emerald-200" : "bg-amber-400/15 text-amber-200"}`}>
                      {batch.status}
                    </span>
                  </div>
                  <h1 className="mt-4 max-w-4xl text-3xl font-black tracking-tight sm:text-5xl">{batch.title}</h1>
                  <p className="mt-3 max-w-3xl text-sm font-semibold leading-6 text-slate-300">{batch.description}</p>
                  <div className="mt-5 grid gap-3 sm:grid-cols-3">
                    <AdminStatCard label="Students" value={String(students.length)} icon={<Users className="size-5" />} />
                    <AdminStatCard label="Revenue" value={formatCurrency(revenue)} icon={<IndianRupee className="size-5" />} />
                    <AdminStatCard label="Lectures" value={String(lectures.length)} icon={<Video className="size-5" />} />
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 lg:flex-col">
                  <button type="button" onClick={() => handlePublish(batch.status !== "published")} className="rounded-2xl bg-white px-4 py-3 text-sm font-black text-slate-950">
                    {batch.status === "published" ? "Unpublish" : "Publish"}
                  </button>
                  <Link href={`/batch/${batch.id}`} className="rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-center text-sm font-black text-white">
                    Preview Website
                  </Link>
                  <button type="button" onClick={handleDeleteBatch} className="rounded-2xl bg-rose-500 px-4 py-3 text-sm font-black text-white">
                    Delete
                  </button>
                </div>
              </div>
            </div>
          </section>

          <div className="sticky top-[73px] z-20 mt-5">
            <AdminTabs tabs={tabs} active={activeTab} onChange={setActiveTab} />
          </div>

          <div className="mt-6">
            {activeTab === "overview" ? (
              <OverviewTab overview={overview} setOverview={setOverview} saving={saving} onSave={() => saveOverview()} />
            ) : null}
            {activeTab === "modules" ? (
              <ModulesTab
                modules={filteredModules}
                lecturesByModule={lecturesByModule}
                activeModule={activeModule}
                expandedModules={expandedModules}
                moduleSearch={moduleSearch}
                setModuleSearch={setModuleSearch}
                setExpandedModules={setExpandedModules}
                onSelectModule={selectModule}
                onAdd={() => {
                  setEditingModule(null);
                  setModuleModalOpen(true);
                }}
                onEdit={(module) => {
                  setEditingModule(module);
                  setModuleModalOpen(true);
                }}
                onDelete={async (module) => {
                  if (!window.confirm(`Delete ${module.title} and its lectures?`)) return;
                  await deleteBatchModule(batchId, module.id);
                  pushToast("Module deleted");
                }}
                onDragStart={setDragModuleId}
                onDrop={handleDropModule}
              />
            ) : null}
            {activeTab === "lectures" ? (
              <LecturesTab
                modules={modules}
                activeModule={activeModule}
                expandedModules={expandedModules}
                lecturesByModule={lecturesByModule}
                selectedLecture={selectedLectureDetails}
                progress={progress}
                onSelectModule={selectModule}
                onToggleModule={(moduleId) =>
                  setExpandedModules((current) => {
                    const next = new Set(current);
                    if (next.has(moduleId)) next.delete(moduleId);
                    else next.add(moduleId);
                    return next;
                  })
                }
                onSelectLecture={selectLecture}
                onCloseDetails={() => {
                  setSelectedLecture("");
                  if (activeModule) syncLectureUrl(activeModule.id);
                }}
                onCreateModule={() => {
                  setEditingModule(null);
                  setModuleModalOpen(true);
                }}
                search={lectureSearch}
                setSearch={setLectureSearch}
                filter={lectureFilter}
                setFilter={setLectureFilter}
                lectures={visibleLectures}
                total={filteredLectures.length}
                onLoadMore={() => setVisibleLectureCount((count) => count + 40)}
                onAdd={() => {
                  setEditingLecture(null);
                  setLectureModalOpen(true);
                }}
                onEdit={(lecture) => {
                  setEditingLecture(lecture);
                  setSelectedModule(lecture.moduleId);
                  setLectureModalOpen(true);
                }}
                onDelete={async (lecture) => {
                  if (!window.confirm(`Delete ${lecture.title}?`)) return;
                  await deleteLecture(lecture.id, batchId, lecture.moduleId);
                  pushToast("Lecture deleted");
                }}
                onPublish={async (lecture, published) => {
                  await updateModuleLecture(batchId, lecture.moduleId, lecture.id, { status: published ? "published" : "draft" });
                  pushToast(published ? "Lecture published" : "Lecture moved to draft");
                }}
                onDragStart={setDragLectureId}
                onDrop={handleDropLecture}
              />
            ) : null}
            {activeTab === "students" ? (
              <StudentsTab
                students={students}
                progress={progress}
                lecturesCount={lectures.length}
                search={studentSearch}
                setSearch={setStudentSearch}
                onOpen={setStudentModal}
                onRemove={removeStudentAccess}
                onExtend={extendStudentValidity}
              />
            ) : null}
            {activeTab === "payments" ? (
              <PaymentsTab purchases={purchases} search={paymentSearch} setSearch={setPaymentSearch} revenue={revenue} refunds={refunds.length} onExport={exportPayments} />
            ) : null}
            {activeTab === "analytics" ? (
              <AnalyticsTab
                revenue={revenue}
                students={students.length}
                refunds={refunds.length}
                completionRate={completionRate}
                mostWatchedLecture={mostWatchedLecture?.title ?? "No watches yet"}
                chartData={chartData}
                engagementData={engagementData}
                purchases={purchases}
              />
            ) : null}
            {activeTab === "settings" ? (
              <SettingsTab batch={batch} onPublish={handlePublish} onDelete={handleDeleteBatch} />
            ) : null}
          </div>
        </main>

        <ModuleModal
          open={moduleModalOpen}
          module={editingModule}
          onClose={() => setModuleModalOpen(false)}
          onSave={async (data) => {
            if (!data.title?.trim()) {
              pushToast("Module title is required", "error");
              return;
            }
            if (editingModule) {
              await updateBatchModule(batchId, editingModule.id, data);
              pushToast("Module updated");
            } else {
              await createBatchModule({ batchId, title: data.title ?? "", description: data.description ?? "" });
              pushToast("Module created");
            }
            await refreshBatchContent();
            setModuleModalOpen(false);
          }}
        />
        <LectureModal
          open={lectureModalOpen}
          lecture={editingLecture}
          modules={modules}
          defaultModuleId={activeModule?.id ?? ""}
          onClose={() => setLectureModalOpen(false)}
          onSave={async (data) => {
            if (!data.moduleId || data.moduleId.trim() === "") {
              pushToast("Please select module", "error");
              return;
            }
            if (!data.title.trim() || !data.videoUrl.trim()) {
              pushToast("Lecture title and video URL are required", "error");
              return;
            }
            if (editingLecture) {
              await updateModuleLecture(batchId, data.moduleId, editingLecture.id, data);
              pushToast("Lecture updated");
            } else {
              await createModuleLecture({ batchId, ...data });
              pushToast("Lecture created");
            }
            setEditingLecture(null);
            await refreshBatchContent();
            setLectureModalOpen(false);
          }}
        />
        <StudentProfileModal student={studentModal} progress={progress} lecturesCount={lectures.length} onClose={() => setStudentModal(null)} />
      </AdminShell>
    </AdminGuard>
  );
}

function OverviewTab({
  overview,
  setOverview,
  saving,
  onSave,
}: {
  overview: {
    title: string;
    description: string;
    price: number;
    discountedPrice: number;
    category: ExamCategory;
    type: BatchType;
    duration: string;
    faculty: string;
    subjects: string;
    features: string;
    syllabus: string;
    thumbnailUrl: string;
    bannerUrl: string;
  };
  setOverview: (updater: typeof overview | ((value: typeof overview) => typeof overview)) => void;
  saving: boolean;
  onSave: () => void;
}) {
  const patch = (key: keyof typeof overview, value: string | number) => setOverview((current) => ({ ...current, [key]: value }));

  return (
    <div className="grid gap-5 xl:grid-cols-[1fr_360px]">
      <div className="grid gap-5 md:grid-cols-2">
        <SectionCard title="Batch information">
          <div className="space-y-4">
            <Field label="Title"><input className={darkInput} value={overview.title} onChange={(event) => patch("title", event.target.value)} /></Field>
            <Field label="Description"><textarea className={darkInput} rows={5} value={overview.description} onChange={(event) => patch("description", event.target.value)} /></Field>
          </div>
        </SectionCard>
        <SectionCard title="Pricing">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Price"><input className={darkInput} type="number" value={overview.price} onChange={(event) => patch("price", Number(event.target.value))} /></Field>
            <Field label="Discount"><input className={darkInput} type="number" value={overview.discountedPrice} onChange={(event) => patch("discountedPrice", Number(event.target.value))} /></Field>
            <Field label="Duration"><input className={darkInput} value={overview.duration} onChange={(event) => patch("duration", event.target.value)} /></Field>
            <Field label="Category">
              <select className={darkInput} value={overview.category} onChange={(event) => patch("category", event.target.value as ExamCategory)}>
                {categories.map((item) => <option key={item} className="text-slate-950">{item}</option>)}
              </select>
            </Field>
            <Field label="Type">
              <select className={darkInput} value={overview.type} onChange={(event) => patch("type", event.target.value as BatchType)}>
                {batchTypes.map((item) => <option key={item} className="text-slate-950">{item}</option>)}
              </select>
            </Field>
          </div>
        </SectionCard>
        <SectionCard title="People and subjects">
          <div className="grid gap-4">
            <Field label="Faculty"><textarea className={darkInput} rows={4} value={overview.faculty} onChange={(event) => patch("faculty", event.target.value)} /></Field>
            <Field label="Subjects"><textarea className={darkInput} rows={4} value={overview.subjects} onChange={(event) => patch("subjects", event.target.value)} /></Field>
          </div>
        </SectionCard>
        <SectionCard title="Curriculum">
          <div className="grid gap-4">
            <Field label="Features"><textarea className={darkInput} rows={4} value={overview.features} onChange={(event) => patch("features", event.target.value)} /></Field>
            <Field label="Syllabus"><textarea className={darkInput} rows={5} value={overview.syllabus} onChange={(event) => patch("syllabus", event.target.value)} /></Field>
          </div>
        </SectionCard>
      </div>
      <aside className="space-y-5 xl:sticky xl:top-40 xl:self-start">
        <SectionCard title="Media">
          <div className="space-y-4">
            <CloudinaryUpload label="Thumbnail" value={overview.thumbnailUrl} onChange={(url) => patch("thumbnailUrl", url)} imagesOnly />
            <CloudinaryUpload label="Banner" value={overview.bannerUrl} onChange={(url) => patch("bannerUrl", url)} imagesOnly />
          </div>
        </SectionCard>
        <button type="button" onClick={onSave} disabled={saving} className={`${buttonClass} w-full rounded-2xl bg-cyan-400 text-slate-950 hover:bg-cyan-300`}>
          {saving ? <Loader2 className="mr-2 size-4 animate-spin" /> : <CheckCircle2 className="mr-2 size-4" />}
          {saving ? "Saving..." : "Save batch"}
        </button>
      </aside>
    </div>
  );
}

function ModulesTab(props: {
  modules: AdminModule[];
  lecturesByModule: Map<string, AdminLecture[]>;
  activeModule?: AdminModule;
  expandedModules: Set<string>;
  moduleSearch: string;
  setModuleSearch: (value: string) => void;
  setExpandedModules: (value: Set<string> | ((current: Set<string>) => Set<string>)) => void;
  onSelectModule: (id: string) => void;
  onAdd: () => void;
  onEdit: (module: AdminModule) => void;
  onDelete: (module: AdminModule) => void;
  onDragStart: (id: string) => void;
  onDrop: (event: DragEvent<HTMLDivElement>, id: string) => void;
}) {
  return (
    <div className="grid gap-5 lg:grid-cols-[340px_1fr]">
      <SectionCard title="Module library" action={<button type="button" onClick={props.onAdd} className="rounded-2xl bg-cyan-400 px-4 py-2 text-sm font-black text-slate-950"><Plus className="mr-1 inline size-4" /> Add</button>}>
        <AdminSearchBar value={props.moduleSearch} onChange={props.setModuleSearch} placeholder="Search modules" />
        <div className="mt-4 max-h-[560px] space-y-3 overflow-y-auto pr-1">
          {props.modules.map((module) => {
            const lectureCount = props.lecturesByModule.get(module.id)?.length ?? 0;
            const active = props.activeModule?.id === module.id;
            return (
              <motion.div
                key={module.id}
                role="button"
                tabIndex={0}
                draggable
                whileHover={{ x: 4 }}
                onClick={() => props.onSelectModule(module.id)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    props.onSelectModule(module.id);
                  }
                }}
                onDragStart={() => props.onDragStart(module.id)}
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) => props.onDrop(event, module.id)}
                className={`w-full rounded-2xl border p-4 text-left transition ${
                  active ? "border-cyan-300/70 bg-cyan-300/10 shadow-lg shadow-cyan-950/50" : "border-white/10 bg-white/[0.07] hover:border-cyan-300/30 hover:bg-[#082038]"
                }`}
              >
                <div className="flex items-start gap-3">
                  <GripVertical className="mt-1 size-4 text-slate-500" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-black">{module.order}. {module.title}</p>
                    <p className="mt-1 text-xs font-bold text-slate-400">{lectureCount} lectures | {formatDurationTotal(props.lecturesByModule.get(module.id) ?? [])}</p>
                  </div>
                  <span
                    role="button"
                    tabIndex={0}
                    onClick={(event) => {
                      event.stopPropagation();
                      props.onEdit(module);
                    }}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        event.stopPropagation();
                        props.onEdit(module);
                      }
                    }}
                    className="rounded-xl bg-white/10 p-2"
                  >
                    <Pencil className="size-4" />
                  </span>
                </div>
              </motion.div>
            );
          })}
          {!props.modules.length ? (
            <AdminEmptyState
              title="Create your first module"
              description="Add a module before uploading lectures."
              action={<button type="button" onClick={props.onAdd} className="rounded-2xl bg-cyan-400 px-4 py-3 text-sm font-black text-slate-950">Create module</button>}
            />
          ) : null}
        </div>
      </SectionCard>
      <SectionCard title="Accordion view">
        <div className="space-y-3">
          {props.modules.map((module) => {
            const open = props.expandedModules.has(module.id);
            const active = props.activeModule?.id === module.id;
            return (
              <motion.div
                id={`admin-module-${module.id}`}
                key={module.id}
                layout
                className={`rounded-2xl border transition ${
                  active ? "border-cyan-300/70 bg-cyan-300/10 shadow-lg shadow-cyan-950/50" : "border-white/10 bg-white/[0.05]"
                }`}
              >
                <button
                  type="button"
                  onClick={() => props.onSelectModule(module.id)}
                  className="flex w-full items-center justify-between gap-4 p-4 text-left"
                >
                  <span>
                    <span className="block font-black">{module.title}</span>
                    <span className="text-xs font-bold text-slate-400">
                      {(props.lecturesByModule.get(module.id) ?? []).length} lectures | {formatDurationTotal(props.lecturesByModule.get(module.id) ?? [])}
                    </span>
                  </span>
                  <ChevronDown className={`size-5 transition ${open ? "rotate-180" : ""}`} />
                </button>
                <motion.div initial={false} animate={{ height: open ? "auto" : 0, opacity: open ? 1 : 0 }} className="overflow-hidden">
                  <div className="border-t border-white/10 p-4">
                    <p className="text-sm font-semibold leading-6 text-slate-300">{module.description || "No description added."}</p>
                    <div className="mt-4 flex gap-2">
                      <button type="button" onClick={() => props.onEdit(module)} className="rounded-xl bg-white px-3 py-2 text-xs font-black text-slate-950">Edit</button>
                      <button type="button" onClick={() => props.onDelete(module)} className="rounded-xl bg-rose-500 px-3 py-2 text-xs font-black text-white">Delete</button>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            );
          })}
        </div>
      </SectionCard>
    </div>
  );
}

function LecturesTab(props: {
  modules: AdminModule[];
  activeModule?: AdminModule;
  expandedModules: Set<string>;
  lecturesByModule: Map<string, AdminLecture[]>;
  selectedLecture: AdminLecture | null;
  progress: ProgressRecord[];
  onSelectModule: (id: string) => void;
  onToggleModule: (id: string) => void;
  onSelectLecture: (lecture: AdminLecture) => void;
  onCloseDetails: () => void;
  onCreateModule: () => void;
  search: string;
  setSearch: (value: string) => void;
  filter: LectureFilter;
  setFilter: (value: LectureFilter) => void;
  lectures: AdminLecture[];
  total: number;
  onLoadMore: () => void;
  onAdd: () => void;
  onEdit: (lecture: AdminLecture) => void;
  onDelete: (lecture: AdminLecture) => void;
  onPublish: (lecture: AdminLecture, published: boolean) => void;
  onDragStart: (id: string) => void;
  onDrop: (event: DragEvent<HTMLDivElement>, id: string) => void;
}) {
  const selectedCompleted = props.selectedLecture
    ? props.progress.some((item) => item.lectureId === props.selectedLecture?.id && item.completed)
    : false;

  return (
    <div className="grid gap-5 xl:grid-cols-[360px_minmax(0,1fr)_420px]">
      <SectionCard title="Modules">
        <div className="space-y-3">
          {!props.modules.length ? (
            <AdminEmptyState
              title="Create your first module"
              description="Modules keep lectures organized as your batch grows."
              action={<button type="button" onClick={props.onCreateModule} className="rounded-2xl bg-cyan-400 px-4 py-3 text-sm font-black text-slate-950">Create module</button>}
            />
          ) : null}
          {props.modules.map((module) => {
            const open = props.expandedModules.has(module.id);
            const active = props.activeModule?.id === module.id;
            const moduleLectures = props.lecturesByModule.get(module.id) ?? [];
            return (
              <motion.div
                id={`admin-module-${module.id}`}
                layout
                key={module.id}
                onClick={() => props.onSelectModule(module.id)}
                className={`rounded-3xl border p-2 transition ${
                  active ? "border-cyan-300/70 bg-cyan-300/10 shadow-lg shadow-cyan-950/40" : "border-white/10 bg-white/[0.05]"
                }`}
              >
                <div className="flex w-full items-center justify-between gap-3 rounded-2xl px-3 py-3">
                  <button type="button" className="min-w-0 flex-1 text-left">
                    <span className="block truncate text-sm font-black">{module.title}</span>
                    <span className="mt-1 block text-xs font-bold text-slate-400">{moduleLectures.length} lectures</span>
                  </button>
                  <span className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={(event) => {
                        event.stopPropagation();
                        props.onToggleModule(module.id);
                      }}
                      className="grid size-8 place-items-center rounded-xl bg-white/10"
                    >
                      <ChevronDown className={`size-4 transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
                    </button>
                  </span>
                </div>
                <motion.div
                  initial={false}
                  animate={{ height: open ? "auto" : 0, opacity: open ? 1 : 0 }}
                  className="overflow-hidden"
                >
                  <div className="space-y-1 px-2 pb-2">
                    {moduleLectures.slice(0, 8).map((lecture) => (
                      <button
                        key={lecture.id}
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation();
                          props.onSelectLecture(lecture);
                        }}
                        className={`w-full truncate rounded-xl px-3 py-2 text-left text-xs font-bold transition ${
                          props.selectedLecture?.id === lecture.id ? "bg-cyan-400 text-slate-950" : "text-slate-300 hover:bg-white/10"
                        }`}
                      >
                        {lecture.title}
                      </button>
                    ))}
                    {!moduleLectures.length ? <p className="rounded-xl bg-white/5 px-3 py-2 text-xs font-bold text-slate-500">No lectures inside this module</p> : null}
                  </div>
                </motion.div>
              </motion.div>
            );
          })}
        </div>
      </SectionCard>

      <SectionCard title={props.activeModule ? `${props.activeModule.title} lectures` : "Lectures"} action={<button type="button" onClick={props.onAdd} className="rounded-2xl bg-cyan-400 px-4 py-2 text-sm font-black text-slate-950"><Plus className="mr-1 inline size-4" /> Add lecture</button>}>
        <div className="grid gap-3">
          <AdminSearchBar value={props.search} onChange={props.setSearch} placeholder="Search by lecture title" />
          <div className="flex flex-wrap gap-2">
            {(["all", "published", "draft", "free", "paid"] as LectureFilter[]).map((item) => (
              <button key={item} type="button" onClick={() => props.setFilter(item)} className={`rounded-2xl px-3 py-2 text-xs font-black uppercase ${props.filter === item ? "bg-white text-slate-950" : "bg-white/10 text-slate-300"}`}>{item}</button>
            ))}
          </div>
        </div>
        <div className="mt-5 max-h-[calc(100vh-280px)] space-y-3 overflow-y-auto pr-1">
          {props.lectures.map((lecture) => {
            const active = props.selectedLecture?.id === lecture.id;
            const completed = props.progress.some((item) => item.lectureId === lecture.id && item.completed);
            return (
              <motion.div
                key={lecture.id}
                layout
                draggable
                onClick={() => props.onSelectLecture(lecture)}
                onDragStart={() => props.onDragStart(lecture.id)}
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) => props.onDrop(event, lecture.id)}
                whileHover={{ x: 4 }}
                className={`grid cursor-pointer gap-4 rounded-3xl border p-4 transition md:grid-cols-[96px_1fr_auto] ${
                  active ? "border-cyan-300/70 bg-cyan-300/10 shadow-lg shadow-cyan-950/50" : "border-white/10 bg-white/[0.06] hover:border-cyan-300/30 hover:bg-[#082038]"
                }`}
              >
                <div className="relative aspect-video overflow-hidden rounded-2xl bg-slate-900">
                  {lecture.thumbnailUrl || lecture.imageUrl ? <Image src={lecture.thumbnailUrl || lecture.imageUrl || ""} alt={lecture.title} fill sizes="96px" className="object-cover" /> : <div className="grid h-full place-items-center text-slate-500"><Video className="size-6" /></div>}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-black">{lecture.title}</p>
                    <span className={`rounded-full px-2.5 py-1 text-[10px] font-black uppercase ${lecture.isPreview ? "bg-emerald-400/15 text-emerald-200" : "bg-slate-400/15 text-slate-300"}`}>{lecture.isPreview ? "Free" : "Paid"}</span>
                    <span className={`rounded-full px-2.5 py-1 text-[10px] font-black uppercase ${lecture.status === "published" ? "bg-cyan-400/15 text-cyan-200" : "bg-amber-400/15 text-amber-200"}`}>{lecture.status ?? "draft"}</span>
                    {completed ? <CheckCircle2 className="size-4 text-emerald-300" /> : null}
                  </div>
                  <p className="mt-1 line-clamp-2 text-sm font-semibold text-slate-400">{lecture.description || "No description added."}</p>
                  <div className="mt-3 flex flex-wrap gap-2 text-xs font-black text-slate-300">
                    <span><Clock3 className="mr-1 inline size-3" />{lecture.duration ?? "45 min"}</span>
                    <span><FileText className="mr-1 inline size-3" />Notes {lecture.notesUrl || lecture.pdfUrl ? "yes" : "no"}</span>
                    <span><Video className="mr-1 inline size-3" />Video {lecture.videoUrl ? "yes" : "no"}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2" onClick={(event) => event.stopPropagation()}>
                  <GripVertical className="size-4 text-slate-500" />
                  <button type="button" onClick={() => props.onEdit(lecture)} className="rounded-xl bg-white/10 p-2"><Pencil className="size-4" /></button>
                  <Link href={`/lecture/${lecture.id}`} className="rounded-xl bg-white/10 p-2"><Eye className="size-4" /></Link>
                  <button type="button" onClick={() => props.onDelete(lecture)} className="rounded-xl bg-rose-500/90 p-2"><Trash2 className="size-4" /></button>
                </div>
              </motion.div>
            );
          })}
          {!props.lectures.length ? <AdminEmptyState title="No lectures inside this module" description="Create a lecture or change your search/filter." /> : null}
          {props.lectures.length < props.total ? <button type="button" onClick={props.onLoadMore} className="w-full rounded-2xl bg-white/10 px-4 py-3 text-sm font-black">Load more lectures</button> : null}
        </div>
      </SectionCard>

      <MemoizedLectureDetailsPanel
        lecture={props.selectedLecture}
        completed={selectedCompleted}
        onEdit={props.onEdit}
        onDelete={props.onDelete}
        onPublish={props.onPublish}
        onCloseMobile={props.onCloseDetails}
      />
    </div>
  );
}

function LectureDetailsPanel({
  lecture,
  completed,
  onEdit,
  onDelete,
  onPublish,
  onCloseMobile,
}: {
  lecture: AdminLecture | null;
  completed: boolean;
  onEdit: (lecture: AdminLecture) => void;
  onDelete: (lecture: AdminLecture) => void;
  onPublish: (lecture: AdminLecture, published: boolean) => void;
  onCloseMobile: () => void;
}) {
  const preview = lecture ? getVideoPreview(lecture.videoUrl) : { type: "empty" as const, src: "" };
  const [showPreview, setShowPreview] = useState(false);
  const previewImage = lecture
    ? getYoutubeThumbnail(lecture.videoUrl) || optimizeCloudinaryUrl(lecture.thumbnailUrl) || optimizeCloudinaryUrl(lecture.imageUrl)
    : "";

  useEffect(() => {
    setShowPreview(false);
  }, [lecture?.id]);

  return (
    <motion.aside
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      className={`${
        lecture ? "fixed inset-0 z-[70] overflow-y-auto bg-slate-950 p-4 xl:static xl:z-auto xl:block xl:overflow-visible xl:bg-transparent xl:p-0" : "hidden xl:block"
      }`}
    >
      <div className="sticky top-24 rounded-3xl border border-white/10 bg-white/[0.07] p-5 text-white shadow-2xl shadow-black/30 backdrop-blur-2xl">
        <div className="mb-4 flex items-center justify-between gap-3 xl:hidden">
          <p className="text-sm font-black uppercase tracking-[0.16em] text-cyan-200">Lecture preview</p>
          <button type="button" onClick={onCloseMobile} className="rounded-2xl bg-white/10 px-4 py-2 text-sm font-black">
            Close
          </button>
        </div>

        {!lecture ? (
          <AdminEmptyState title="Select a lecture" description="Click any lecture to open its details, preview video, and manage publishing." />
        ) : (
          <div className="space-y-5">
            <div className="overflow-hidden rounded-3xl border border-white/10 bg-slate-950">
              {preview.type === "embed" ? (
                showPreview ? (
                  <iframe
                    title={lecture.title}
                    src={preview.src}
                    className="aspect-video w-full"
                    loading="lazy"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <button type="button" onClick={() => setShowPreview(true)} className="relative block aspect-video w-full overflow-hidden text-left">
                    {previewImage ? <Image src={previewImage} alt={`${lecture.title} video thumbnail`} fill sizes="(min-width: 1280px) 420px, 100vw" className="object-cover opacity-80" /> : null}
                    <span className="absolute inset-0 bg-black/35" />
                    <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white px-5 py-3 text-sm font-black text-slate-950">
                      Load preview
                    </span>
                  </button>
                )
              ) : preview.type === "video" ? (
                <video src={preview.src} className="aspect-video w-full bg-black" controls />
              ) : preview.type === "link" ? (
                <div className="grid aspect-video place-items-center p-6 text-center">
                  <Video className="mx-auto size-10 text-cyan-200" />
                  <a href={preview.src} target="_blank" rel="noreferrer" className="mt-4 rounded-2xl bg-white px-4 py-2 text-sm font-black text-slate-950">
                    Open video URL
                  </a>
                </div>
              ) : (
                <div className="grid aspect-video place-items-center p-6 text-center">
                  <Video className="mx-auto size-10 text-slate-500" />
                  <p className="mt-4 text-sm font-black text-slate-300">Premium preview empty state</p>
                  <p className="mt-1 text-xs font-bold text-slate-500">Add a YouTube or Cloudinary video URL to enable playback.</p>
                </div>
              )}
            </div>

            <div>
              <div className="mb-4 flex items-center gap-3 rounded-2xl bg-white/5 p-3">
                <div className="relative aspect-video w-24 shrink-0 overflow-hidden rounded-xl bg-slate-900">
                  {lecture.thumbnailUrl || lecture.imageUrl ? (
                    <Image src={optimizeCloudinaryUrl(lecture.thumbnailUrl || lecture.imageUrl || "")} alt={`${lecture.title} thumbnail`} fill sizes="96px" className="object-cover" />
                  ) : (
                    <div className="grid h-full place-items-center text-slate-500"><Video className="size-5" /></div>
                  )}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-black">Lecture thumbnail</p>
                  <p className="mt-1 truncate text-xs font-bold text-slate-500">{lecture.thumbnailUrl || lecture.imageUrl ? "Custom image attached" : "No thumbnail uploaded"}</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <span className={`rounded-full px-3 py-1 text-xs font-black uppercase ${lecture.status === "published" ? "bg-cyan-400/15 text-cyan-200" : "bg-amber-400/15 text-amber-200"}`}>
                  {lecture.status ?? "draft"}
                </span>
                <span className={`rounded-full px-3 py-1 text-xs font-black uppercase ${lecture.isPreview ? "bg-emerald-400/15 text-emerald-200" : "bg-slate-400/15 text-slate-300"}`}>
                  {lecture.isPreview ? "Free preview" : "Paid"}
                </span>
                {completed ? <span className="rounded-full bg-emerald-400/15 px-3 py-1 text-xs font-black uppercase text-emerald-200">Completed by students</span> : null}
              </div>
              <h2 className="mt-4 text-2xl font-black">{lecture.title}</h2>
              <p className="mt-2 text-sm font-semibold leading-6 text-slate-400">{lecture.description || "No description added."}</p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl bg-white/10 p-4">
                <p className="text-xs font-black uppercase tracking-[0.14em] text-slate-500">Duration</p>
                <p className="mt-2 font-black">{lecture.duration ?? "45 min"}</p>
              </div>
              <div className="rounded-2xl bg-white/10 p-4">
                <p className="text-xs font-black uppercase tracking-[0.14em] text-slate-500">Updated</p>
                <p className="mt-2 font-black">{formatAdminDate(lecture.updatedAt)}</p>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-black uppercase tracking-[0.16em] text-slate-500">Resources</p>
              {lecture.notesUrl || lecture.pdfUrl ? (
                <a href={lecture.notesUrl || lecture.pdfUrl || ""} target="_blank" rel="noreferrer" className="flex items-center justify-between rounded-2xl bg-white/10 px-4 py-3 text-sm font-black">
                  Notes PDF <FileText className="size-4" />
                </a>
              ) : (
                <p className="rounded-2xl bg-white/5 px-4 py-3 text-sm font-bold text-slate-500">No notes PDF uploaded.</p>
              )}
              {lecture.dppUrl ? (
                <a href={lecture.dppUrl} target="_blank" rel="noreferrer" className="flex items-center justify-between rounded-2xl bg-white/10 px-4 py-3 text-sm font-black">
                  DPP resource <FileText className="size-4" />
                </a>
              ) : null}
            </div>

            <div className="grid gap-2 sm:grid-cols-2">
              <button type="button" onClick={() => onEdit(lecture)} className="rounded-2xl bg-white px-4 py-3 text-sm font-black text-slate-950">
                <Pencil className="mr-2 inline size-4" /> Edit lecture
              </button>
              <button type="button" onClick={() => onPublish(lecture, lecture.status !== "published")} className="rounded-2xl bg-cyan-400 px-4 py-3 text-sm font-black text-slate-950">
                {lecture.status === "published" ? "Unpublish" : "Publish"}
              </button>
              <Link href={`/lecture/${lecture.id}`} className="rounded-2xl border border-white/15 px-4 py-3 text-center text-sm font-black">
                <Eye className="mr-2 inline size-4" /> Preview lecture
              </Link>
              <button type="button" onClick={() => onDelete(lecture)} className="rounded-2xl bg-rose-500 px-4 py-3 text-sm font-black text-white">
                <Trash2 className="mr-2 inline size-4" /> Delete lecture
              </button>
            </div>
          </div>
        )}
      </div>
    </motion.aside>
  );
}

const MemoizedLectureDetailsPanel = memo(LectureDetailsPanel);

function StudentsTab(props: {
  students: AdminStudent[];
  progress: ProgressRecord[];
  lecturesCount: number;
  search: string;
  setSearch: (value: string) => void;
  onOpen: (student: AdminStudent) => void;
  onRemove: (student: AdminStudent) => void;
  onExtend: (student: AdminStudent) => void;
}) {
  const progressByUser = useMemo(() => {
    const grouped = new Map<string, number>();
    props.progress.forEach((item) => {
      if (item.completed) grouped.set(item.userId, (grouped.get(item.userId) ?? 0) + 1);
    });
    return grouped;
  }, [props.progress]);
  const filtered = useMemo(
    () => props.students.filter((student) => `${student.name} ${student.email}`.toLowerCase().includes(props.search.toLowerCase())),
    [props.search, props.students],
  );
  const progressFor = useCallback(
    (student: AdminStudent) => Math.round(((progressByUser.get(student.uid) ?? 0) / Math.max(1, props.lecturesCount)) * 100),
    [progressByUser, props.lecturesCount],
  );

  return (
    <SectionCard title="Student management">
      <AdminSearchBar value={props.search} onChange={props.setSearch} placeholder="Search students" />
      <AdminTable>
        <div className="mt-5 divide-y divide-white/10">
          {filtered.map((student) => (
            <div key={student.uid} className="grid gap-3 p-4 md:grid-cols-[1fr_120px_auto] md:items-center">
              <button type="button" onClick={() => props.onOpen(student)} className="text-left">
                <p className="font-black">{student.name || student.email}</p>
                <p className="text-sm font-semibold text-slate-400">{student.email}</p>
              </button>
              <p className="text-sm font-black text-cyan-200">{progressFor(student)}% progress</p>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => props.onExtend(student)} className="rounded-xl bg-white/10 px-3 py-2 text-xs font-black">Extend</button>
                <a href={`mailto:${student.email}`} className="rounded-xl bg-white/10 px-3 py-2 text-xs font-black"><MessageCircle className="inline size-3" /> Message</a>
                <button type="button" onClick={() => props.onRemove(student)} className="rounded-xl bg-rose-500 px-3 py-2 text-xs font-black">Remove</button>
              </div>
            </div>
          ))}
        </div>
      </AdminTable>
    </SectionCard>
  );
}

function PaymentsTab(props: { purchases: AdminPurchase[]; search: string; setSearch: (value: string) => void; revenue: number; refunds: number; onExport: () => void }) {
  const filtered = props.purchases.filter((purchase) => `${purchase.studentName} ${purchase.studentEmail} ${purchase.status} ${purchase.orderId}`.toLowerCase().includes(props.search.toLowerCase()));
  return (
    <div className="space-y-5">
      <div className="grid gap-4 md:grid-cols-3">
        <AdminStatCard label="Revenue" value={formatCurrency(props.revenue)} icon={<IndianRupee className="size-5" />} />
        <AdminStatCard label="Transactions" value={String(props.purchases.length)} icon={<CreditCard className="size-5" />} />
        <AdminStatCard label="Refunds" value={String(props.refunds)} icon={<Trash2 className="size-5" />} />
      </div>
      <SectionCard title="Payments" action={<button type="button" onClick={props.onExport} className="rounded-2xl bg-white px-4 py-2 text-sm font-black text-slate-950"><Download className="mr-1 inline size-4" /> Export CSV</button>}>
        <AdminSearchBar value={props.search} onChange={props.setSearch} placeholder="Filter payments" />
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="text-xs uppercase tracking-[0.14em] text-slate-500">
              <tr><th className="p-3">Student</th><th className="p-3">Batch</th><th className="p-3">Amount</th><th className="p-3">Status</th><th className="p-3">Transaction</th><th className="p-3">Date</th></tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {filtered.map((purchase) => (
                <tr key={purchase.id}>
                  <td className="p-3 font-bold">{purchase.studentName || purchase.studentEmail}</td>
                  <td className="p-3 text-slate-300">{purchase.batchTitle}</td>
                  <td className="p-3 font-black">{formatCurrency(Number(purchase.amount ?? 0))}</td>
                  <td className="p-3"><span className="rounded-full bg-white/10 px-2 py-1 text-xs font-black">{purchase.status}</span></td>
                  <td className="p-3 text-slate-400">{purchase.paymentId || purchase.orderId || purchase.id}</td>
                  <td className="p-3 text-slate-400">{formatAdminDate(purchase.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>
    </div>
  );
}

function AnalyticsTab(props: {
  revenue: number;
  students: number;
  refunds: number;
  completionRate: number;
  mostWatchedLecture: string;
  chartData: Array<{ date: string; revenue: number; enrollments: number }>;
  engagementData: Array<{ name: string; watches: number }>;
  purchases: AdminPurchase[];
}) {
  return (
    <div className="space-y-5">
      <div className="grid gap-4 md:grid-cols-5">
        <AdminStatCard label="Revenue" value={formatCurrency(props.revenue)} />
        <AdminStatCard label="Students" value={String(props.students)} />
        <AdminStatCard label="Active" value={String(new Set(props.purchases.filter((p) => p.status === "paid").map((p) => p.userId)).size)} />
        <AdminStatCard label="Refunds" value={String(props.refunds)} />
        <AdminStatCard label="Completion" value={`${props.completionRate}%`} />
      </div>
      <div className="grid gap-5 xl:grid-cols-2">
        <SectionCard title="Revenue graph">
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={props.chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.1)" />
                <XAxis dataKey="date" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip />
                <Area type="monotone" dataKey="revenue" stroke="#22d3ee" fill="#22d3ee55" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>
        <SectionCard title="Enrollment graph">
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={props.chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.1)" />
                <XAxis dataKey="date" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip />
                <Bar dataKey="enrollments" fill="#38bdf8" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>
        <SectionCard title="Lecture engagement">
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={props.engagementData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.1)" />
                <XAxis dataKey="name" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip />
                <Bar dataKey="watches" fill="#34d399" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>
        <SectionCard title="Most watched lecture">
          <div className="rounded-3xl bg-white/10 p-6">
            <Sparkles className="size-10 text-cyan-200" />
            <p className="mt-4 text-2xl font-black">{props.mostWatchedLecture}</p>
            <p className="mt-2 text-sm font-semibold text-slate-400">Calculated from realtime progress records.</p>
          </div>
        </SectionCard>
      </div>
    </div>
  );
}

function SettingsTab({ batch, onPublish, onDelete }: { batch: AdminBatch; onPublish: (published: boolean) => void; onDelete: () => void }) {
  return (
    <SectionCard title="Batch controls">
      <div className="grid gap-4 md:grid-cols-3">
        <button type="button" onClick={() => onPublish(batch.status !== "published")} className="rounded-3xl bg-white p-5 text-left text-slate-950">
          <p className="font-black">{batch.status === "published" ? "Unpublish batch" : "Publish batch"}</p>
          <p className="mt-2 text-sm font-semibold text-slate-500">Control website visibility instantly.</p>
        </button>
        <Link href={`/batch/${batch.id}`} className="rounded-3xl bg-white/10 p-5 text-left text-white">
          <p className="font-black">Preview website</p>
          <p className="mt-2 text-sm font-semibold text-slate-400">Open student-facing batch page.</p>
        </Link>
        <button type="button" onClick={onDelete} className="rounded-3xl bg-rose-500 p-5 text-left text-white">
          <p className="font-black">Delete batch</p>
          <p className="mt-2 text-sm font-semibold text-rose-100">Remove batch, modules, and lectures.</p>
        </button>
      </div>
    </SectionCard>
  );
}

function ModuleModal({ open, module, onClose, onSave }: { open: boolean; module: AdminModule | null; onClose: () => void; onSave: (data: { title?: string; description?: string }) => void }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    setTitle(module?.title ?? "");
    setDescription(module?.description ?? "");
    setError("");
  }, [module, open]);
  const valid = title.trim().length >= 2;
  return (
    <AdminModal
      title={module ? "Edit module" : "Add module"}
      open={open}
      onClose={onClose}
      footer={
        <button
          type="button"
          disabled={!valid}
          onClick={() => {
            if (!valid) {
              setError("Module title must be at least 2 characters.");
              return;
            }
            onSave({ title: title.trim(), description: description.trim() });
          }}
          className={`${buttonClass} w-full`}
        >
          Save module
        </button>
      }
    >
      <div className="space-y-4">
        <Field label="Module title">
          <input
            className={darkInput}
            value={title}
            onChange={(event) => {
              setTitle(event.target.value);
              setError("");
            }}
            placeholder="Physics: Mechanics"
            aria-invalid={Boolean(error)}
          />
          {error ? <p className="mt-2 text-sm font-bold text-rose-300">{error}</p> : null}
        </Field>
        <Field label="Description"><textarea className={darkInput} rows={5} value={description} onChange={(event) => setDescription(event.target.value)} /></Field>
      </div>
    </AdminModal>
  );
}

type LectureForm = {
  moduleId: string;
  title: string;
  description: string;
  duration: string;
  videoUrl: string;
  pdfUrl: string;
  notesUrl: string;
  dppUrl: string;
  thumbnailUrl: string;
  imageUrl: string;
  isPreview: boolean;
  status: "draft" | "published";
  dripAt: Date | null;
};

function LectureModal({
  open,
  lecture,
  modules,
  defaultModuleId,
  onClose,
  onSave,
}: {
  open: boolean;
  lecture: AdminLecture | null;
  modules: AdminModule[];
  defaultModuleId: string;
  onClose: () => void;
  onSave: (data: LectureForm) => void;
}) {
  const [form, setForm] = useState<LectureForm>({
    moduleId: defaultModuleId,
    title: "",
    description: "",
    duration: "45 min",
    videoUrl: "",
    pdfUrl: "",
    notesUrl: "",
    dppUrl: "",
    thumbnailUrl: "",
    imageUrl: "",
    isPreview: false,
    status: "draft",
    dripAt: null,
  });
  const [errors, setErrors] = useState<Partial<Record<keyof LectureForm, string>>>({});
  useEffect(() => {
    setForm({
      moduleId: lecture?.moduleId ?? defaultModuleId,
      title: lecture?.title ?? "",
      description: lecture?.description ?? "",
      duration: lecture?.duration ?? "45 min",
      videoUrl: lecture?.videoUrl ?? "",
      pdfUrl: lecture?.pdfUrl ?? "",
      notesUrl: lecture?.notesUrl ?? "",
      dppUrl: lecture?.dppUrl ?? "",
      thumbnailUrl: lecture?.thumbnailUrl ?? "",
      imageUrl: lecture?.imageUrl ?? "",
      isPreview: Boolean(lecture?.isPreview),
      status: lecture?.status === "published" ? "published" : "draft",
      dripAt: null,
    });
    setErrors({});
  }, [defaultModuleId, lecture, open]);

  useEffect(() => {
    if (!open || lecture || form.moduleId || !modules.length) return;
    setForm((current) => ({
      ...current,
      moduleId: String(modules[0].id),
    }));
  }, [form.moduleId, lecture, modules, open]);

  const patch = (key: keyof LectureForm, value: LectureForm[keyof LectureForm]) => {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  };
  const handleDate = (event: ChangeEvent<HTMLInputElement>) => patch("dripAt", event.target.value ? new Date(event.target.value) : null);
  const validateLecture = () => {
    const nextErrors: Partial<Record<keyof LectureForm, string>> = {};
    if (!form.moduleId) nextErrors.moduleId = "Select a module.";
    if (form.title.trim().length < 2) nextErrors.title = "Lecture title is required.";
    if (!form.videoUrl.trim()) nextErrors.videoUrl = "Video URL is required.";
    if (!form.duration.trim()) nextErrors.duration = "Duration is required.";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  return (
    <AdminModal
      title={lecture ? "Edit lecture" : "Add lecture"}
      open={open}
      onClose={onClose}
      footer={
        <button
          type="button"
          onClick={() => {
            if (!validateLecture()) return;
            onSave({
              ...form,
              title: form.title.trim(),
              description: form.description.trim(),
              videoUrl: form.videoUrl.trim(),
              duration: form.duration.trim(),
            });
          }}
          className={`${buttonClass} w-full`}
        >
          Save lecture
        </button>
      }
    >
      <form className="space-y-6" onSubmit={(event: FormEvent) => event.preventDefault()}>
        <SectionCard title="Basic info">
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Module">
              <select
                className={darkInput}
                value={form.moduleId}
                onChange={(event) => {
                  patch("moduleId", event.target.value);
                }}
              >
                <option value="" className="bg-slate-950 text-white">{modules.length ? "Select module" : "No modules found"}</option>
                {modules.map((item) => <option key={item.id} value={String(item.id)} className="bg-slate-950 text-white">{item.title || "Untitled Module"}</option>)}
              </select>
              {errors.moduleId ? <p className="mt-2 text-sm font-bold text-rose-300">{errors.moduleId}</p> : null}
              {!modules.length ? <p className="mt-2 rounded-xl bg-white/5 px-3 py-2 text-sm font-bold text-slate-400">No modules found</p> : null}
            </Field>
            <Field label="Duration">
              <input className={darkInput} value={form.duration} onChange={(event) => patch("duration", event.target.value)} placeholder="45 min" />
              {errors.duration ? <p className="mt-2 text-sm font-bold text-rose-300">{errors.duration}</p> : null}
            </Field>
            <div className="md:col-span-2">
              <Field label="Title">
                <input className={darkInput} value={form.title} onChange={(event) => patch("title", event.target.value)} placeholder="Limits and continuity" />
                {errors.title ? <p className="mt-2 text-sm font-bold text-rose-300">{errors.title}</p> : null}
              </Field>
            </div>
            <div className="md:col-span-2"><Field label="Description"><textarea className={darkInput} rows={4} value={form.description} onChange={(event) => patch("description", event.target.value)} /></Field></div>
          </div>
        </SectionCard>
        <SectionCard title="Video">
          <Field label="YouTube / Vimeo / Cloudinary video URL">
            <input className={darkInput} value={form.videoUrl} onChange={(event) => patch("videoUrl", event.target.value)} placeholder="https://youtube.com/watch?v=..." />
            {errors.videoUrl ? <p className="mt-2 text-sm font-bold text-rose-300">{errors.videoUrl}</p> : null}
          </Field>
        </SectionCard>
        <SectionCard title="Resources">
          <div className="grid gap-4 md:grid-cols-2">
            <CloudinaryUpload label="Notes PDF" value={form.notesUrl || form.pdfUrl} onChange={(url) => { patch("notesUrl", url); patch("pdfUrl", url); }} />
            <CloudinaryUpload label="DPP upload" value={form.dppUrl} onChange={(url) => patch("dppUrl", url)} />
            <CloudinaryUpload label="Thumbnail" value={form.thumbnailUrl} onChange={(url) => patch("thumbnailUrl", url)} imagesOnly />
            <CloudinaryUpload label="Image resource" value={form.imageUrl} onChange={(url) => patch("imageUrl", url)} imagesOnly />
          </div>
        </SectionCard>
        <SectionCard title="Settings">
          <div className="grid gap-4 md:grid-cols-3">
            <label className="flex items-center justify-between rounded-2xl bg-white/10 p-4 text-sm font-black"><span>Free preview</span><input type="checkbox" checked={form.isPreview} onChange={(event) => patch("isPreview", event.target.checked)} /></label>
            <label className="flex items-center justify-between rounded-2xl bg-white/10 p-4 text-sm font-black"><span>Published</span><input type="checkbox" checked={form.status === "published"} onChange={(event) => patch("status", event.target.checked ? "published" : "draft")} /></label>
            <Field label="Drip schedule"><input className={darkInput} type="datetime-local" onChange={handleDate} /></Field>
          </div>
        </SectionCard>
      </form>
    </AdminModal>
  );
}

function StudentProfileModal({ student, progress, lecturesCount, onClose }: { student: AdminStudent | null; progress: ProgressRecord[]; lecturesCount: number; onClose: () => void }) {
  const studentProgress = student ? progress.filter((item) => item.userId === student.uid) : [];
  const percent = Math.round((studentProgress.filter((item) => item.completed).length / Math.max(1, lecturesCount)) * 100);
  const lastActive = studentProgress.sort((a, b) => (b.lastWatchedAt?.toMillis() ?? 0) - (a.lastWatchedAt?.toMillis() ?? 0))[0]?.lastWatchedAt;
  return (
    <AdminModal title="Student profile" open={Boolean(student)} onClose={onClose}>
      {student ? (
        <div className="space-y-4">
          <div className="rounded-3xl bg-white/10 p-5">
            <p className="text-2xl font-black">{student.name || student.email}</p>
            <p className="mt-1 text-sm font-semibold text-slate-400">{student.email}</p>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            <AdminStatCard label="Progress" value={`${percent}%`} />
            <AdminStatCard label="Purchased" value={String(student.purchasedBatches.length)} />
            <AdminStatCard label="Last active" value={lastActive ? formatAdminDate(lastActive) : "NA"} />
          </div>
        </div>
      ) : null}
    </AdminModal>
  );
}

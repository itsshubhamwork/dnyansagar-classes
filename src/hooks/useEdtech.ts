"use client";

import { useEffect, useMemo, useState } from "react";
import {
  EdtechBatch,
  LectureProgress,
  PurchaseOrder,
  getFirestoreBatches,
  getLectureProgress,
  getPurchasedBatches,
  getUserPaidPurchases,
} from "@/lib/edtech";
import { getFirestoreErrorMessage } from "@/lib/permissions";

type CacheEntry<T> = {
  promise?: Promise<T>;
  data?: T;
  error?: string;
  expiresAt: number;
};

const CACHE_TTL = 60_000;
const clientCache = new Map<string, CacheEntry<unknown>>();

function readClientCache<T>(key: string) {
  const cached = clientCache.get(key) as CacheEntry<T> | undefined;
  if (!cached || cached.expiresAt < Date.now()) {
    clientCache.delete(key);
    return undefined;
  }
  return cached;
}

function writeClientCache<T>(key: string, patch: Partial<CacheEntry<T>>) {
  const current = readClientCache<T>(key) ?? { expiresAt: Date.now() + CACHE_TTL };
  clientCache.set(key, { ...current, ...patch, expiresAt: Date.now() + CACHE_TTL });
}

function getCachedPromise<T>(key: string, loader: () => Promise<T>) {
  const cached = readClientCache<T>(key);
  if (cached?.data) return Promise.resolve(cached.data);
  if (cached?.promise) return cached.promise;

  const promise = loader()
    .then((data) => {
      writeClientCache(key, { data, promise: undefined, error: undefined });
      return data;
    })
    .catch((error) => {
      const message = getFirestoreErrorMessage(error, "Unable to load data.");
      writeClientCache(key, { error: message, promise: undefined });
      throw error;
    });

  writeClientCache(key, { promise });
  return promise;
}

export function useBatches(initialBatches?: EdtechBatch[], maxItems = 24) {
  const cacheKey = `batches:${maxItems}`;
  const initial = useMemo(() => initialBatches ?? readClientCache<EdtechBatch[]>(cacheKey)?.data ?? [], [cacheKey, initialBatches]);
  const [batches, setBatches] = useState<EdtechBatch[]>(initial);
  const [loading, setLoading] = useState(!initial.length);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    if (!initial.length) setLoading(true);
    setError("");

    if (initialBatches?.length) {
      writeClientCache(cacheKey, { data: initialBatches });
    }

    getCachedPromise(cacheKey, () => getFirestoreBatches(maxItems))
      .then((items) => {
        if (active) setBatches(items);
      })
      .catch((fetchError) => {
        if (!active) return;
        setError(getFirestoreErrorMessage(fetchError, "Unable to load batches."));
        setBatches([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [cacheKey, initial.length, initialBatches, maxItems]);

  return { batches, loading, error };
}

export type LearningCourse = {
  purchase: PurchaseOrder;
  batch: EdtechBatch;
  progress: LectureProgress[];
  completedLectures: number;
  totalLectures: number;
  progressPercent: number;
  resumeLectureId?: string;
  recentLectureTitle?: string;
};

export function usePurchasedBatches(userId?: string) {
  const [items, setItems] = useState<Array<{ purchase: PurchaseOrder; batch: EdtechBatch }>>([]);
  const [purchases, setPurchases] = useState<PurchaseOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    if (!userId) {
      setItems([]);
      setPurchases([]);
      setLoading(false);
      return () => {
        active = false;
      };
    }

    Promise.all([
      getCachedPromise(`purchased-batches:${userId}`, () => getPurchasedBatches(userId)),
      getCachedPromise(`paid-purchases:${userId}`, () => getUserPaidPurchases(userId)),
    ])
      .then(([batchItems, purchaseItems]) => {
        if (!active) return;
        setItems(batchItems);
        setPurchases(purchaseItems);
      })
      .catch((fetchError) => {
        if (!active) return;
        setError(getFirestoreErrorMessage(fetchError, "Unable to load purchases."));
        setItems([]);
        setPurchases([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [userId]);

  return { items, purchases, loading, error };
}

export function useLearningDashboard(userId?: string) {
  const [courses, setCourses] = useState<LearningCourse[]>([]);
  const [recentLectures, setRecentLectures] = useState<
    Array<{ progress: LectureProgress; title: string; batchTitle: string }>
  >([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    if (!userId) {
      setCourses([]);
      setRecentLectures([]);
      setLoading(false);
      return () => {
        active = false;
      };
    }
    const uid = userId;

    async function loadLearning() {
      setLoading(true);
      try {
        const [items, allProgress] = await Promise.all([
          getCachedPromise(`purchased-batches:${uid}`, () => getPurchasedBatches(uid)),
          getCachedPromise(`lecture-progress:${uid}`, () => getLectureProgress(uid)),
        ]);

        const mapped = items.map((item) => {
            const batchProgress = allProgress.filter((progress) => progress.batchId === item.batch.id);
            const totalLectures = item.batch.modules.reduce(
              (total, batchModule) => total + batchModule.lectures.length,
              0,
            );
            const completedLectures = batchProgress.filter((progress) => progress.completed).length;
            const lastWatched = batchProgress
              .filter((progress) => progress.lastWatchedAt)
              .sort((a, b) => (b.lastWatchedAt?.toMillis() ?? 0) - (a.lastWatchedAt?.toMillis() ?? 0))[0];
            const firstLecture = item.batch.modules[0]?.lectures[0];
            const resumeLectureId = lastWatched?.lectureId ?? firstLecture?.id;
            const recentLecture = resumeLectureId
              ? item.batch.modules.flatMap((batchModule) => batchModule.lectures).find((lecture) => lecture.id === resumeLectureId)
              : null;

            return {
              ...item,
              progress: batchProgress,
              completedLectures,
              totalLectures,
              progressPercent: totalLectures ? Math.round((completedLectures / totalLectures) * 100) : 0,
              resumeLectureId,
              recentLectureTitle: recentLecture?.title,
            };
          });

        const lectureIndex = new Map(
          items.flatMap((item) =>
            item.batch.modules.flatMap((batchModule) =>
              batchModule.lectures.map((lecture) => [
                lecture.id,
                { title: lecture.title, batchTitle: item.batch.title },
              ] as const),
            ),
          ),
        );
        const recent = allProgress
          .filter((progress) => progress.lastWatchedAt)
          .sort((a, b) => (b.lastWatchedAt?.toMillis() ?? 0) - (a.lastWatchedAt?.toMillis() ?? 0))
          .slice(0, 6)
          .map((progress) => {
            const resolved = lectureIndex.get(progress.lectureId);
            return resolved ? { progress, ...resolved } : null;
          });

        if (!active) return;
        setCourses(mapped);
        setRecentLectures(recent.filter((item): item is NonNullable<typeof item> => Boolean(item)));
      } catch (fetchError) {
        if (!active) return;
        setError(getFirestoreErrorMessage(fetchError, "Unable to load learning dashboard."));
        setCourses([]);
        setRecentLectures([]);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadLearning();

    return () => {
      active = false;
    };
  }, [userId]);

  return { courses, recentLectures, loading, error };
}

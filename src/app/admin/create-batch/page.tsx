"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { ErrorMessage } from "@/components/ErrorMessage";
import { AdminGuard } from "@/components/admin/AdminGuard";
import { AdminShell } from "@/components/admin/AdminShell";
import { CloudinaryUpload } from "@/components/admin/CloudinaryUpload";
import { AdminCard, Field, buttonClass, inputClass } from "@/components/admin/AdminUi";
import { BatchType, ExamCategory } from "@/data/batches";
import { useAuth } from "@/context/AuthContext";
import { createAdminBatch, listFromText } from "@/lib/admin";

const categories: ExamCategory[] = ["IIT JEE", "NEET", "MHT CET"];
const batchTypes: BatchType[] = ["Online", "Offline", "Hybrid"];

export default function CreateBatchPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [discountedPrice, setDiscountedPrice] = useState("");
  const [category, setCategory] = useState<ExamCategory>("IIT JEE");
  const [type, setType] = useState<BatchType>("Online");
  const [duration, setDuration] = useState("6 months");
  const [faculty, setFaculty] = useState("Prof. Aniket Patil, Ms. Kavya Joshi");
  const [subjects, setSubjects] = useState("Physics, Chemistry, Mathematics");
  const [features, setFeatures] = useState("Live classes, Recorded lectures, PDF notes, Tests");
  const [syllabus, setSyllabus] = useState("Mechanics\nChemical bonding\nCalculus fundamentals");
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [bannerUrl, setBannerUrl] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSaving(true);

    try {
      if (!thumbnailUrl || !bannerUrl) {
        throw new Error("Upload both thumbnail and banner images before creating the batch.");
      }

      const batchId = await createAdminBatch({
        title,
        description,
        price: Number(price),
        discountedPrice: Number(discountedPrice || price),
        category,
        type,
        duration,
        faculty: listFromText(faculty),
        subjects: listFromText(subjects),
        features: listFromText(features),
        syllabus: listFromText(syllabus),
        thumbnailUrl,
        bannerUrl,
        createdBy: user?.uid,
      });

      router.push(`/admin/batches/${batchId}`);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Unable to create batch.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminGuard>
      <AdminShell title="Create Batch">
        <form className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 lg:px-8" onSubmit={handleSubmit}>
          <ErrorMessage message={error} />
          <AdminCard>
            <div className="flex flex-col gap-2 border-b border-slate-100 pb-5">
              <p className="text-xs font-black uppercase tracking-[0.18em] text-cyan-700">Firestore batch creation</p>
              <h2 className="text-2xl font-black">Batch details</h2>
            </div>
            <div className="mt-6 grid gap-5 md:grid-cols-2">
              <Field label="Batch title">
                <input className={inputClass} value={title} onChange={(event) => setTitle(event.target.value)} required />
              </Field>
              <Field label="Duration">
                <input className={inputClass} value={duration} onChange={(event) => setDuration(event.target.value)} required />
              </Field>
              <Field label="Price">
                <input className={inputClass} type="number" min="0" value={price} onChange={(event) => setPrice(event.target.value)} required />
              </Field>
              <Field label="Discounted price">
                <input className={inputClass} type="number" min="0" value={discountedPrice} onChange={(event) => setDiscountedPrice(event.target.value)} required />
              </Field>
              <Field label="Category">
                <select className={inputClass} value={category} onChange={(event) => setCategory(event.target.value as ExamCategory)}>
                  {categories.map((item) => <option key={item}>{item}</option>)}
                </select>
              </Field>
              <Field label="Batch type">
                <select className={inputClass} value={type} onChange={(event) => setType(event.target.value as BatchType)}>
                  {batchTypes.map((item) => <option key={item}>{item}</option>)}
                </select>
              </Field>
              <CloudinaryUpload label="Thumbnail image" value={thumbnailUrl} onChange={setThumbnailUrl} required imagesOnly />
              <CloudinaryUpload label="Banner image" value={bannerUrl} onChange={setBannerUrl} required imagesOnly />
              <Field label="Faculty names">
                <textarea className={inputClass} rows={3} value={faculty} onChange={(event) => setFaculty(event.target.value)} />
              </Field>
              <Field label="Subjects">
                <textarea className={inputClass} rows={3} value={subjects} onChange={(event) => setSubjects(event.target.value)} />
              </Field>
              <Field label="Features list">
                <textarea className={inputClass} rows={5} value={features} onChange={(event) => setFeatures(event.target.value)} />
              </Field>
              <Field label="Syllabus list">
                <textarea className={inputClass} rows={5} value={syllabus} onChange={(event) => setSyllabus(event.target.value)} />
              </Field>
              <div className="md:col-span-2">
                <Field label="Description">
                  <textarea className={inputClass} rows={6} value={description} onChange={(event) => setDescription(event.target.value)} required />
                </Field>
              </div>
            </div>
          </AdminCard>

          <button disabled={saving} className={buttonClass}>
            {saving ? "Creating batch..." : "Create Batch"}
          </button>
        </form>
      </AdminShell>
    </AdminGuard>
  );
}

import { Batch, batches } from "@/data/batches";
import type { EdtechBatch } from "@/lib/edtech";

function starterToEdtechBatch(batch: Batch): EdtechBatch {
  const modules = batch.syllabus.map((module, moduleIndex) => ({
    id: `${batch.id}-module-${moduleIndex + 1}`,
    title: module.module,
    lectures: module.topics.map((topic, lectureIndex) => ({
      id: `${batch.id}-m${moduleIndex + 1}-l${lectureIndex + 1}`,
      title: topic,
      videoUrl: batch.demoVideos[lectureIndex % batch.demoVideos.length]?.url ?? "",
      duration: `${35 + lectureIndex * 8} min`,
      notesTitle: `${topic} notes`,
      notesUrl: "",
      isPreview: lectureIndex === 0,
    })),
  }));

  return {
    id: batch.id,
    title: batch.title,
    description: batch.description,
    thumbnailUrl: batch.thumbnail,
    type: batch.type,
    category: batch.category,
    price: batch.price,
    subjects: batch.subjects,
    faculty: batch.teachers.map((teacher) => teacher.name),
    duration: batch.duration,
    features: batch.features,
    modules,
    status: "published",
    createdBy: "starter-catalogue",
  };
}

export const starterEdtechBatches = batches.map(starterToEdtechBatch);

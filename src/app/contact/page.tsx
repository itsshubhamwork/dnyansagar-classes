"use client";

import Link from "next/link";
import { FormEvent, useMemo, useState } from "react";
import { Mail, MapPin, MessageCircle, Phone, Send, Sparkles } from "lucide-react";
import { Footer } from "@/components/edtech/Footer";
import { WhatsAppWidget } from "@/components/edtech/WhatsAppWidget";
import { Navbar } from "@/components/Navbar";
import { Button, Card, FieldShell, inputClass } from "@/components/ui/AppUi";
import { inquiryService } from "@/lib/services/inquiryService";

const initialForm = {
  name: "",
  phone: "",
  email: "",
  courseInterest: "",
  message: "",
};

const faqs = [
  ["Can I join a hybrid batch?", "Yes. You can combine classroom discipline with online recordings and notes."],
  ["When does access unlock?", "Student access unlocks after login and successful purchase confirmation."],
  ["Do you provide notes?", "Faculty-uploaded PDFs and resources appear inside your purchased batch."],
];

type FormErrors = Partial<Record<keyof typeof initialForm, string>>;

export default function ContactPage() {
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<{ tone: "success" | "error"; message: string } | null>(null);
  const [errors, setErrors] = useState<FormErrors>({});

  const contactCards = useMemo(
    () => [
      { icon: <Phone className="size-5" />, label: "Admissions", value: "+91 98765 43210", href: "tel:+919876543210" },
      { icon: <Mail className="size-5" />, label: "Email", value: "admissions@dnyansagar.com", href: "mailto:admissions@dnyansagar.com" },
      { icon: <MapPin className="size-5" />, label: "Campus", value: "Main Road, Pune", href: "https://www.google.com/maps?q=Pune%20Maharashtra" },
    ],
    [],
  );

  function updateField(field: keyof typeof initialForm, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setToast(null);
  }

  function validate() {
    const nextErrors: FormErrors = {};
    if (form.name.trim().length < 2) nextErrors.name = "Enter the student's name.";
    if (!/^[0-9+\-\s]{8,15}$/.test(form.phone.trim())) nextErrors.phone = "Enter a valid phone number.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) nextErrors.email = "Enter a valid email address.";
    if (!form.courseInterest) nextErrors.courseInterest = "Select a course.";
    if (form.message.trim().length < 10) nextErrors.message = "Tell us a little more about your requirement.";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setToast(null);

    try {
      await inquiryService.create({
        name: form.name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        courseInterest: form.courseInterest,
        message: form.message.trim(),
      });
      setForm(initialForm);
      setToast({ tone: "success", message: "Inquiry submitted. Our academic counsellor will contact you shortly." });
    } catch {
      setToast({ tone: "error", message: "Inquiry could not be submitted. Please try again or message us on WhatsApp." });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="premium-shell text-white">
      <Navbar />
      {toast ? (
        <div className="fixed right-4 top-24 z-[90] max-w-sm rounded-2xl border border-white/10 bg-[#0b1020] p-4 text-sm font-bold shadow-2xl shadow-black/40">
          <p className={toast.tone === "success" ? "text-emerald-200" : "text-rose-200"}>{toast.message}</p>
        </div>
      ) : null}

      <section className="px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.07] px-4 py-2 text-sm font-bold text-cyan-200">
              <Sparkles className="size-4" />
              Academic counselling
            </div>
            <h1 className="mt-6 text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
              Find the right batch before you enroll.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-zinc-400 sm:text-lg">
              Talk to our counselling team about IIT JEE, NEET, MHT CET, online, offline, and hybrid learning paths.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="https://wa.me/919876543210" target="_blank"><Button><MessageCircle className="size-4" /> WhatsApp Now</Button></Link>
              <Link href="/batches"><Button tone="secondary">Explore Batches</Button></Link>
            </div>
          </div>

          <Card className="p-5 sm:p-6">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid gap-5 md:grid-cols-2">
                <FieldShell label="Student name" error={errors.name}>
                  <input className={inputClass} value={form.name} onChange={(event) => updateField("name", event.target.value)} placeholder="Aarav Sharma" />
                </FieldShell>
                <FieldShell label="Phone number" error={errors.phone}>
                  <input className={inputClass} value={form.phone} onChange={(event) => updateField("phone", event.target.value)} inputMode="tel" placeholder="+91 98765 43210" />
                </FieldShell>
                <FieldShell label="Email" error={errors.email}>
                  <input className={inputClass} value={form.email} onChange={(event) => updateField("email", event.target.value)} type="email" placeholder="student@example.com" />
                </FieldShell>
                <FieldShell label="Course interest" error={errors.courseInterest}>
                  <select className={`${inputClass} bg-[#0b1020]`} value={form.courseInterest} onChange={(event) => updateField("courseInterest", event.target.value)}>
                    <option value="">Select course</option>
                    <option value="NEET">NEET</option>
                    <option value="JEE">JEE</option>
                    <option value="MHT-CET">MHT-CET</option>
                    <option value="Foundation">Foundation</option>
                    <option value="Offline batch">Offline batch</option>
                    <option value="Online batch">Online batch</option>
                  </select>
                </FieldShell>
                <div className="md:col-span-2">
                  <FieldShell label="Inquiry" error={errors.message}>
                    <textarea className={`${inputClass} min-h-36 resize-y`} value={form.message} onChange={(event) => updateField("message", event.target.value)} placeholder="Tell us your class, target exam, and preferred batch mode." />
                  </FieldShell>
                </div>
              </div>
              <Button type="submit" loading={submitting} className="w-full sm:w-auto">
                <Send className="size-4" />
                Submit Inquiry
              </Button>
            </form>
          </Card>
        </div>
      </section>

      <section className="px-4 pb-16 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl gap-5 md:grid-cols-3">
          {contactCards.map((card) => (
            <Link key={card.label} href={card.href} target={card.href.startsWith("http") ? "_blank" : undefined} className="rounded-2xl border border-white/10 bg-white/[0.055] p-5 shadow-xl shadow-black/20 backdrop-blur-2xl transition hover:-translate-y-1 hover:bg-white/[0.09]">
              <span className="grid size-12 place-items-center rounded-2xl bg-white/[0.08] text-cyan-200">{card.icon}</span>
              <p className="mt-5 text-xs font-bold uppercase tracking-[0.16em] text-zinc-500">{card.label}</p>
              <p className="mt-2 text-lg font-bold text-white">{card.value}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="px-4 pb-16 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-[1fr_0.9fr]">
          <Card className="overflow-hidden">
            <iframe title="Dnyansagar Classes map" src="https://www.google.com/maps?q=Pune%20Maharashtra&output=embed" className="h-80 w-full border-0" loading="lazy" />
          </Card>
          <Card className="p-6">
            <h2 className="text-2xl font-bold">Frequently asked questions</h2>
            <div className="mt-5 space-y-4">
              {faqs.map(([question, answer]) => (
                <div key={question} className="rounded-2xl border border-white/10 bg-white/[0.045] p-4">
                  <p className="font-bold text-white">{question}</p>
                  <p className="mt-2 text-sm leading-6 text-zinc-400">{answer}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </section>

      <Footer />
      <WhatsAppWidget />
    </main>
  );
}

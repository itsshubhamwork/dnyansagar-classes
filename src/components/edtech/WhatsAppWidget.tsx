"use client";

import { useState } from "react";

export function WhatsAppWidget() {
  const [open, setOpen] = useState(false);
  const message = encodeURIComponent(
    "Hi Dnyansagar Classes, I want help choosing a batch.",
  );

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {open ? (
        <div className="mb-3 w-[min(22rem,calc(100vw-2rem))] rounded-3xl border border-white/70 bg-white/95 p-4 shadow-2xl shadow-slate-900/20 backdrop-blur">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-black uppercase tracking-[0.18em] text-emerald-600">
                Support
              </p>
              <h3 className="mt-1 text-xl font-black text-slate-950">
                Need batch guidance?
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="grid size-8 place-items-center rounded-full bg-slate-100 text-sm font-black text-slate-600"
              aria-label="Close WhatsApp support"
            >
              x
            </button>
          </div>
          <label className="mt-4 block">
            <span className="text-xs font-black uppercase tracking-[0.16em] text-slate-500">
              Inquiry
            </span>
            <textarea
              className="mt-2 min-h-24 w-full resize-none rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold outline-none focus:border-emerald-500 focus:bg-white"
              defaultValue="I am preparing for NEET/JEE/CET and want batch details."
            />
          </label>
          <a
            href={`https://wa.me/919876543210?text=${message}`}
            target="_blank"
            rel="noreferrer"
            className="mt-3 block rounded-2xl bg-emerald-600 px-4 py-3 text-center text-sm font-black text-white shadow-lg shadow-emerald-600/25"
          >
            Chat on WhatsApp
          </a>
        </div>
      ) : null}

      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="flex items-center gap-3 rounded-full bg-emerald-600 px-5 py-4 text-sm font-black text-white shadow-2xl shadow-emerald-600/30 transition hover:-translate-y-1 hover:bg-emerald-700"
      >
        <span className="grid size-7 place-items-center rounded-full bg-white text-emerald-600">
          W
        </span>
        WhatsApp
      </button>
    </div>
  );
}

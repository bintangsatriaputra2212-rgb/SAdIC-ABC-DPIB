"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  addDoc,
  collection,
  onSnapshot,
  serverTimestamp,
  type Timestamp,
} from "firebase/firestore";
import { db, isFirebaseConfigured } from "@/lib/firebase";
import { moderateAspirationText } from "@/lib/aspiration-moderation";
import {
  AVATAR_CATALOG,
  AVATAR_CATEGORIES,
  DEFAULT_AVATAR_ID,
  DEFAULT_FRAME_ID,
  MOBA_FRAME_CATALOG,
  getAvatarById,
  getMobaFrameById,
  type AvatarCategory,
} from "@/lib/avatar-catalog";
import HeroParticles, {
  triggerParticleRipple,
} from "@/components/HeroParticles";
import SkyBackdrop from "@/components/SkyBackdrop";
import InteractiveStudioScene from "@/components/InteractiveStudioScene";
import UserAvatarBadge from "@/components/UserAvatarBadge";

interface AspirationItem {
  id: string;
  ticket_code: string;
  raw_message: string;
  handling_status: string;
  sender_name: string;
  avatar_id: string;
  frame_id: string;
  operator_reply?: string | null;
  replied_by?: string | null;
  created_at?: Timestamp | null;
}

const ASPIRATION_TOPICS = [
  { label: "Studio Gambar", accent: "bg-sky-500" },
  { label: "Maket & Alat", accent: "bg-amber-500" },
  { label: "Event Ekskul", accent: "bg-indigo-500" },
  { label: "Kinerja Pengurus", accent: "bg-emerald-500" },
  { label: "Fasilitas", accent: "bg-rose-500" },
  { label: "Software CAD & BIM", accent: "bg-cyan-500" },
  { label: "Jadwal Latihan", accent: "bg-violet-500" },
];

function generateTicketCode(): string {
  const randomDigits = Math.floor(100 + Math.random() * 900);
  return `ABC-${randomDigits}`;
}

function getTicketStatusLabel(status: string): string {
  switch (status) {
    case "new":
      return "Baru";
    case "in_review":
      return "Ditinjau";
    case "resolved":
      return "Selesai";
    default:
      return status;
  }
}

function getTicketStatusBadgeStyle(status: string, isNight: boolean): string {
  switch (status) {
    case "new":
      return isNight
        ? "bg-amber-500/20 text-amber-300 ring-1 ring-amber-400/40"
        : "bg-amber-100 text-amber-800 ring-1 ring-amber-300/80";
    case "in_review":
      return isNight
        ? "bg-blue-500/20 text-blue-300 ring-1 ring-blue-400/45"
        : "bg-blue-100 text-blue-800 ring-1 ring-blue-300/80";
    case "resolved":
      return isNight
        ? "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/40"
        : "bg-emerald-100 text-emerald-800 ring-1 ring-emerald-300/80";
    default:
      return isNight
        ? "bg-slate-800 text-slate-300 ring-1 ring-slate-700"
        : "bg-slate-100 text-slate-700 ring-1 ring-slate-300/80";
  }
}

export default function HomePage() {
  const [isNight, setIsNight] = useState(false);

  const [formExpanded, setFormExpanded] = useState(true);
  const [senderName, setSenderName] = useState("");
  const [selectedAvatarId, setSelectedAvatarId] = useState(DEFAULT_AVATAR_ID);
  const [selectedFrameId, setSelectedFrameId] = useState(DEFAULT_FRAME_ID);
  const [avatarTab, setAvatarTab] = useState<AvatarCategory>("hewan");
  const [frameFilter, setFrameFilter] = useState<"all" | "static" | "animated">(
    "all"
  );
  const [showCatalogPicker, setShowCatalogPicker] = useState(false);

  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const [aspirations, setAspirations] = useState<AspirationItem[]>([]);
  const [loadingList, setLoadingList] = useState(true);
  const [dbError, setDbError] = useState<string | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const submitButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!isFirebaseConfigured) {
      setLoadingList(false);
      setDbError(
        "Konfigurasi Firebase belum diisi. Tempel firebaseConfig milikmu di src/lib/firebase.ts."
      );
      return;
    }

    const aspirationsRef = collection(db, "aspirations");
    const unsubscribe = onSnapshot(
      aspirationsRef,
      (snapshot) => {
        const items: AspirationItem[] = snapshot.docs.map((doc) => {
          const data = doc.data();
          return {
            id: doc.id,
            ticket_code: String(data.ticket_code ?? "-"),
            raw_message: String(data.raw_message ?? ""),
            handling_status: String(data.handling_status ?? "new"),
            sender_name:
              typeof data.sender_name === "string" && data.sender_name.trim()
                ? data.sender_name.trim()
                : "someone",
            avatar_id:
              typeof data.avatar_id === "string" && data.avatar_id.trim()
                ? data.avatar_id.trim()
                : DEFAULT_AVATAR_ID,
            frame_id:
              typeof data.frame_id === "string" && data.frame_id.trim()
                ? data.frame_id.trim()
                : DEFAULT_FRAME_ID,
            operator_reply:
              typeof data.operator_reply === "string" &&
              data.operator_reply.trim()
                ? data.operator_reply.trim()
                : null,
            replied_by:
              typeof data.replied_by === "string" && data.replied_by.trim()
                ? data.replied_by.trim()
                : null,
            created_at: (data.created_at as Timestamp | undefined) ?? null,
          };
        });

        // Urutkan terbaru di atas secara aman (termasuk dokumen tanpa created_at)
        items.sort((a, b) => {
          const timeA = a.created_at?.toMillis?.() ?? 0;
          const timeB = b.created_at?.toMillis?.() ?? 0;
          return timeB - timeA;
        });

        setAspirations(items);
        setDbError(null);
        setLoadingList(false);
      },
      (error) => {
        setDbError(`Gagal terhubung ke Firestore: ${error.message}`);
        setLoadingList(false);
      }
    );

    return () => unsubscribe();
  }, []);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = message.trim();
    if (!trimmed) {
      setSubmitSuccess(null);
      setSubmitError("Pesan aspirasi tidak boleh kosong.");
      return;
    }

    const moderation = moderateAspirationText(trimmed);
    if (!moderation.allowed) {
      setSubmitSuccess(null);
      setSubmitError(
        moderation.reason ??
          "Aspirasi mengandung kata kasar atau tidak pantas. Mohon perbaiki pesan sebelum mengirim."
      );
      textareaRef.current?.focus();
      return;
    }

    if (!isFirebaseConfigured) {
      setSubmitError(
        "Konfigurasi Firebase belum diisi di src/lib/firebase.ts."
      );
      return;
    }

    if (submitButtonRef.current) {
      const rect = submitButtonRef.current.getBoundingClientRect();
      triggerParticleRipple(
        rect.left + rect.width / 2,
        rect.top + rect.height / 2,
        true
      );
    }

    setSubmitting(true);
    setSubmitError(null);
    setSubmitSuccess(null);

    const finalSenderName = senderName.trim() || "someone";
    const senderModeration = moderateAspirationText(finalSenderName);
    if (!senderModeration.allowed) {
      setSubmitSuccess(null);
      setSubmitError(
        "Nama pengirim mengandung kata yang tidak pantas. Gunakan nama yang sopan atau kosongkan agar tampil sebagai someone."
      );
      return;
    }

    const ticketCode = generateTicketCode();

    try {
      await addDoc(collection(db, "aspirations"), {
        raw_message: trimmed,
        ticket_code: ticketCode,
        handling_status: "new",
        sender_name: finalSenderName,
        avatar_id: selectedAvatarId,
        frame_id: selectedFrameId,
        created_at: serverTimestamp(),
      });

      setMessage("");
      setSubmitSuccess(
        `Aspirasi dari "${finalSenderName}" berhasil dikirim dengan kode tiket ${ticketCode}.`
      );
    } catch (error) {
      const errMessage =
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat menyimpan.";
      setSubmitError(`Gagal mengirim aspirasi: ${errMessage}`);
    } finally {
      setSubmitting(false);
    }
  }

  function handleTopicClick() {
    setFormExpanded(true);
    window.setTimeout(() => {
      textareaRef.current?.focus();
      textareaRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }, 80);
  }

  const activeAvatar = getAvatarById(selectedAvatarId);
  const activeFrame = getMobaFrameById(selectedFrameId);
  const filteredAvatars = AVATAR_CATALOG.filter(
    (item) => item.category === avatarTab
  );
  const filteredFrames = MOBA_FRAME_CATALOG.filter((item) => {
    if (frameFilter === "static") return !item.animated;
    if (frameFilter === "animated") return item.animated;
    return true;
  });

  return (
    <div
      className={`relative min-h-screen overflow-x-hidden transition-colors duration-700 ${
        isNight ? "bg-slate-950 text-slate-100" : "bg-slate-50 text-slate-900"
      }`}
    >
      {/* Latar Langit Siang (Matahari) / Malam (Bulan & Aurora Borealis) */}
      <SkyBackdrop isNight={isNight} />

      {/* Kanvas Partikel Interaktif (Siang) / Bintang Bersinar (Malam) */}
      <HeroParticles isNight={isNight} />

      {/* Header Navigasi Mengambang */}
      <header
        className={`sticky top-0 z-30 border-b backdrop-blur-md transition-colors duration-500 ${
          isNight
            ? "border-slate-800/80 bg-slate-950/75"
            : "border-slate-200/75 bg-white/80"
        }`}
      >
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full bg-white ring-2 ring-sky-500/25 shadow-xs">
              <Image
                src="/logo-abc.png"
                alt="Logo Art Of Building Community - DPIB"
                width={40}
                height={40}
                className="h-full w-full object-cover"
                priority
              />
            </div>
            <div className="min-w-0">
              <p
                className={`truncate text-[11px] font-semibold tracking-wider uppercase ${
                  isNight ? "text-sky-400" : "text-sky-700"
                }`}
              >
                SMK Negeri 2 Kota Tasikmalaya
              </p>
              <p
                className={`truncate text-sm font-bold sm:text-base ${
                  isNight ? "text-slate-100" : "text-slate-900"
                }`}
              >
                Art Of Building Community - DPIB
              </p>
            </div>
          </div>

          <Link
            href="/login"
            className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold shadow-xs transition duration-200 hover:-translate-y-0.5 hover:shadow-sm sm:text-sm ${
              isNight
                ? "bg-sky-500 text-slate-950 hover:bg-sky-400"
                : "bg-slate-900 text-white hover:bg-slate-800"
            }`}
          >
            Login Pengurus
          </Link>
        </div>
      </header>

      {/* Area Hero Interaktif */}
      <section
        className={`relative overflow-hidden transition-colors duration-500 ${
          isNight
            ? "bg-gradient-to-b from-slate-950/35 via-slate-900/20 to-transparent"
            : "bg-gradient-to-b from-white/75 via-sky-50/40 to-transparent"
        }`}
      >
        {/* Pola Titik Blueprint Halus */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 [background-size:24px_24px] ${
            isNight
              ? "bg-[radial-gradient(#334155_1px,transparent_1px)] opacity-35"
              : "bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] opacity-40"
          }`}
        />

        <div className="relative z-10 mx-auto max-w-3xl px-4 pt-10 pb-8 text-center sm:px-6 sm:pt-14 sm:pb-9">
          <div className="animate-fade-up flex flex-col items-center">
            <div
              className={`relative mb-5 h-20 w-20 overflow-hidden rounded-full bg-white p-0.5 shadow-lg ring-4 sm:h-24 sm:w-24 ${
                isNight ? "ring-slate-800/90 shadow-sky-950/70" : "ring-white"
              }`}
            >
              <Image
                src="/logo-abc.png"
                alt="Logo Resmi Art Of Building Community DPIB SMKN 2 Kota Tasikmalaya"
                width={96}
                height={96}
                className="h-full w-full rounded-full object-cover"
                priority
              />
            </div>

            <span
              className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1 text-xs font-medium shadow-2xs backdrop-blur-xs transition-colors ${
                isNight
                  ? "border-sky-500/30 bg-slate-900/80 text-sky-300"
                  : "border-sky-200/80 bg-white/90 text-sky-800"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isNight ? "bg-emerald-400" : "bg-sky-500"
                }`}
              />
              Portal Aspirasi Ekstrakurikuler • SMKN 2 Kota Tasikmalaya
            </span>

            <h1
              className={`mt-4 text-3xl font-bold tracking-tight sm:text-4xl ${
                isNight ? "text-white" : "text-slate-900"
              }`}
            >
              Art Of Building Community - DPIB
            </h1>

            <p
              className={`mt-3 max-w-xl text-sm leading-relaxed sm:text-base ${
                isNight ? "text-slate-300" : "text-slate-600"
              }`}
            >
              Ruang aspirasi terbuka bagi warga DPIB untuk menyampaikan ide
              kegiatan, kebutuhan studio gambar, maupun masukan pengembangan
              ekstrakurikuler secara aman dan transparan.
            </p>
          </div>

          {/* Strip Kategori Bergerak Halus (Marquee) */}
          <div className="animate-fade-up-delay-1 marquee-wrapper marquee-mask mt-7 overflow-hidden py-1.5">
            <div className="animate-marquee gap-3">
              {[...ASPIRATION_TOPICS, ...ASPIRATION_TOPICS].map((topic, idx) => (
                <button
                  key={`${topic.label}-${idx}`}
                  type="button"
                  onClick={handleTopicClick}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-medium shadow-2xs backdrop-blur-xs transition duration-200 hover:-translate-y-0.5 ${
                    isNight
                      ? "border-slate-700/90 bg-slate-900/85 text-slate-200 hover:border-sky-400 hover:text-sky-300"
                      : "border-slate-200/90 bg-white/90 text-slate-700 hover:border-sky-300 hover:text-sky-700"
                  }`}
                >
                  <span className={`h-2 w-2 rounded-full ${topic.accent}`} />
                  {topic.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Scene Ruang Belajar / Studio Interaktif */}
      <InteractiveStudioScene
        isNight={isNight}
        onToggleNight={() => setIsNight((prev) => !prev)}
      />

      {/* Konten Utama Tengah */}
      <main className="relative z-10 mx-auto max-w-3xl space-y-8 px-4 py-8 sm:px-6 sm:py-10">
        {!isFirebaseConfigured && (
          <div className="animate-fade-up rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 shadow-xs">
            <p className="font-semibold">Konfigurasi Firebase Belum Diisi</p>
            <p className="mt-1">
              Buka{" "}
              <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-xs">
                src/lib/firebase.ts
              </code>{" "}
              lalu tempelkan{" "}
              <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-xs">
                firebaseConfig
              </code>{" "}
              dari Firebase Console agar form dan daftar tiket dapat terhubung
              ke Firestore.
            </p>
          </div>
        )}

        {/* Form Kirim Aspirasi */}
        <section
          className={`animate-fade-up-delay-2 rounded-3xl border p-6 shadow-sm backdrop-blur-md transition duration-300 hover:shadow-md sm:p-8 ${
            isNight
              ? "border-slate-700/80 bg-slate-900/85 text-slate-100"
              : "border-slate-200/90 bg-white/95 text-slate-900"
          }`}
        >
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <h2
                className={`text-lg font-semibold tracking-tight ${
                  isNight ? "text-white" : "text-slate-900"
                }`}
              >
                Kirim Aspirasi Baru
              </h2>
              <p
                className={`mt-1 text-sm ${
                  isNight ? "text-slate-300" : "text-slate-500"
                }`}
              >
                Tuliskan pesanmu dengan jelas. Setiap kiriman otomatis mendapat
                kode tiket unik.
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <span
                className={`hidden rounded-full px-3 py-1 font-mono text-[11px] font-medium sm:inline-flex ${
                  isNight
                    ? "bg-slate-800 text-slate-300"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                Format Tiket: ABC-XXX
              </span>
              <button
                type="button"
                onClick={() => setFormExpanded((prev) => !prev)}
                aria-expanded={formExpanded}
                aria-controls="aspiration-form-panel"
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                  isNight
                    ? "border-slate-700 bg-slate-800/90 text-slate-200 hover:border-sky-400 hover:text-sky-300"
                    : "border-slate-200 bg-slate-50 text-slate-700 hover:border-sky-300 hover:bg-sky-50"
                }`}
              >
                <span>{formExpanded ? "Tutup" : "Buka"}</span>
                <svg
                  viewBox="0 0 16 16"
                  fill="currentColor"
                  aria-hidden="true"
                  className={`h-3.5 w-3.5 transition-transform duration-300 ${
                    formExpanded ? "rotate-180" : "rotate-0"
                  }`}
                >
                  <polygon points="3,5 13,5 8,12" />
                </svg>
              </button>
            </div>
          </div>

          {formExpanded && (
            <form
              id="aspiration-form-panel"
              onSubmit={handleSubmit}
              className="mt-5 space-y-4"
            >
              {/* Input Nama Pengirim & Pratinjau Avatar + Frame MOBA */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="sender_name"
                    className={`block text-sm font-medium ${
                      isNight ? "text-slate-200" : "text-slate-700"
                    }`}
                  >
                    Nama Pengirim{" "}
                    <span className="text-xs font-normal opacity-70">
                      (opsional)
                    </span>
                  </label>
                  <input
                    id="sender_name"
                    type="text"
                    maxLength={40}
                    value={senderName}
                    onChange={(e) => {
                      setSenderName(e.target.value);
                      if (submitError) setSubmitError(null);
                    }}
                    placeholder="Kosongkan untuk tampil sebagai someone"
                    className={`mt-2 w-full rounded-2xl border px-4 py-2.5 text-sm transition focus:border-sky-500 focus:ring-4 focus:ring-sky-500/15 focus:outline-none ${
                      isNight
                        ? "border-slate-700 bg-slate-950/85 text-slate-100 placeholder:text-slate-500"
                        : "border-slate-300/90 bg-white text-slate-900 placeholder:text-slate-400"
                    }`}
                    disabled={submitting}
                  />
                </div>

                {/* Pratinjau Identitas Pengirim */}
                <div
                  className={`flex items-center justify-between gap-3 rounded-2xl border px-3.5 py-2.5 ${
                    isNight
                      ? "border-slate-700/80 bg-slate-950/70"
                      : "border-slate-200 bg-slate-50/80"
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <UserAvatarBadge
                      avatarId={selectedAvatarId}
                      frameId={selectedFrameId}
                      size="md"
                    />
                    <div className="min-w-0">
                      <p
                        className={`truncate text-sm font-semibold ${
                          isNight ? "text-white" : "text-slate-900"
                        }`}
                      >
                        {senderName.trim() || "someone"}
                      </p>
                      <p
                        className={`truncate text-[11px] ${
                          isNight ? "text-slate-400" : "text-slate-500"
                        }`}
                      >
                        {activeAvatar.name} • {activeFrame.name}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowCatalogPicker((prev) => !prev)}
                    className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                      isNight
                        ? "bg-sky-500/20 text-sky-300 ring-1 ring-sky-400/40 hover:bg-sky-500/30"
                        : "bg-sky-50 text-sky-700 ring-1 ring-sky-200 hover:bg-sky-100"
                    }`}
                  >
                    {showCatalogPicker ? "Selesai Pilih" : "Pilih Avatar & Frame"}
                  </button>
                </div>
              </div>

              {/* Katalog Pilihan 30 Avatar & 24 Frame MOBA */}
              {showCatalogPicker && (
                <div
                  className={`space-y-4 rounded-2xl border p-4 ${
                    isNight
                      ? "border-slate-700/80 bg-slate-950/75"
                      : "border-slate-200 bg-slate-50/90"
                  }`}
                >
                  {/* Pilihan Avatar */}
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p
                        className={`text-xs font-semibold tracking-wide uppercase ${
                          isNight ? "text-sky-300" : "text-sky-700"
                        }`}
                      >
                        Katalog Foto Profil ({AVATAR_CATALOG.length} Pilihan)
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {AVATAR_CATEGORIES.map((cat) => {
                          const active = avatarTab === cat.key;
                          return (
                            <button
                              key={cat.key}
                              type="button"
                              onClick={() => setAvatarTab(cat.key)}
                              className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                                active
                                  ? "bg-sky-500 text-white"
                                  : isNight
                                  ? "bg-slate-800 text-slate-300 hover:bg-slate-700"
                                  : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100"
                              }`}
                            >
                              {cat.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="mt-3 grid grid-cols-5 gap-2 sm:grid-cols-10">
                      {filteredAvatars.map((av) => {
                        const isSelected = selectedAvatarId === av.id;
                        return (
                          <button
                            key={av.id}
                            type="button"
                            onClick={() => setSelectedAvatarId(av.id)}
                            title={av.name}
                            className={`flex flex-col items-center gap-1 rounded-xl p-1.5 transition ${
                              isSelected
                                ? isNight
                                  ? "bg-sky-500/20 ring-2 ring-sky-400"
                                  : "bg-sky-50 ring-2 ring-sky-500"
                                : isNight
                                ? "hover:bg-slate-800/80"
                                : "hover:bg-white"
                            }`}
                          >
                            <UserAvatarBadge
                              avatarId={av.id}
                              frameId={selectedFrameId}
                              size="sm"
                            />
                            <span
                              className={`w-full truncate text-center text-[10px] font-medium ${
                                isNight ? "text-slate-300" : "text-slate-600"
                              }`}
                            >
                              {av.name.split(" ")[0]}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Pilihan Frame MOBA */}
                  <div
                    className={`border-t pt-3 ${
                      isNight ? "border-slate-800" : "border-slate-200"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p
                        className={`text-xs font-semibold tracking-wide uppercase ${
                          isNight ? "text-amber-300" : "text-amber-700"
                        }`}
                      >
                        Katalog Frame MOBA ({MOBA_FRAME_CATALOG.length} Bingkai)
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {[
                          { key: "all", label: "Semua (24)" },
                          { key: "static", label: "Statis (10)" },
                          { key: "animated", label: "Kilau & Animasi (14)" },
                        ].map((tab) => {
                          const active = frameFilter === tab.key;
                          return (
                            <button
                              key={tab.key}
                              type="button"
                              onClick={() =>
                                setFrameFilter(
                                  tab.key as "all" | "static" | "animated"
                                )
                              }
                              className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                                active
                                  ? "bg-amber-500 text-slate-950"
                                  : isNight
                                  ? "bg-slate-800 text-slate-300 hover:bg-slate-700"
                                  : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100"
                              }`}
                            >
                              {tab.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
                      {filteredFrames.map((frame) => {
                        const isSelected = selectedFrameId === frame.id;
                        return (
                          <button
                            key={frame.id}
                            type="button"
                            onClick={() => setSelectedFrameId(frame.id)}
                            className={`flex flex-col items-center gap-1 rounded-xl p-2 text-center transition ${
                              isSelected
                                ? isNight
                                  ? "bg-amber-500/20 ring-2 ring-amber-400"
                                  : "bg-amber-50 ring-2 ring-amber-500"
                                : isNight
                                ? "bg-slate-900/60 hover:bg-slate-800"
                                : "bg-white/80 ring-1 ring-slate-200/70 hover:bg-white"
                            }`}
                          >
                            <UserAvatarBadge
                              avatarId={selectedAvatarId}
                              frameId={frame.id}
                              size="sm"
                            />
                            <span
                              className={`w-full truncate text-[10px] font-semibold ${
                                isNight ? "text-slate-200" : "text-slate-700"
                              }`}
                            >
                              {frame.name}
                            </span>
                            <span
                              className={`rounded-full px-1.5 py-0.2 text-[9px] font-medium ${
                                frame.animated
                                  ? isNight
                                    ? "bg-amber-500/20 text-amber-300"
                                    : "bg-amber-100 text-amber-800"
                                  : isNight
                                  ? "bg-slate-800 text-slate-400"
                                  : "bg-slate-100 text-slate-500"
                              }`}
                            >
                              {frame.tier}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              <div>
                <label
                  htmlFor="raw_message"
                  className={`block text-sm font-medium ${
                    isNight ? "text-slate-200" : "text-slate-700"
                  }`}
                >
                  Pesan Aspirasi
                </label>
                <textarea
                  ref={textareaRef}
                  id="raw_message"
                  rows={4}
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    if (submitError) setSubmitError(null);
                  }}
                  placeholder="Contoh: Usul pengadaan meja gambar tambahan atau jadwal latihan maket minggu depan..."
                  className={`mt-2 w-full rounded-2xl border px-4 py-3 text-sm leading-relaxed transition focus:border-sky-500 focus:ring-4 focus:ring-sky-500/15 focus:outline-none ${
                    isNight
                      ? "border-slate-700 bg-slate-950/85 text-slate-100 placeholder:text-slate-500"
                      : "border-slate-300/90 bg-white text-slate-900 placeholder:text-slate-400"
                  }`}
                  disabled={submitting}
                />
              </div>

              {submitError && (
                <div
                  role="alert"
                  className={`rounded-xl border px-4 py-3 text-sm font-medium ${
                    isNight
                      ? "border-red-500/40 bg-red-950/60 text-red-200"
                      : "border-red-200 bg-red-50 text-red-700"
                  }`}
                >
                  {submitError}
                </div>
              )}

              {submitSuccess && (
                <div
                  className={`rounded-xl border px-4 py-3 text-sm font-medium ${
                    isNight
                      ? "border-emerald-500/40 bg-emerald-950/60 text-emerald-200"
                      : "border-emerald-200 bg-emerald-50 text-emerald-800"
                  }`}
                >
                  {submitSuccess}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <p
                  className={`text-xs ${
                    isNight ? "text-slate-400" : "text-slate-400"
                  }`}
                >
                  Tersimpan langsung ke koleksi{" "}
                  <code
                    className={`font-mono ${
                      isNight ? "text-slate-300" : "text-slate-500"
                    }`}
                  >
                    aspirations
                  </code>
                </p>
                <button
                  ref={submitButtonRef}
                  type="submit"
                  disabled={submitting}
                  className={`inline-flex items-center justify-center rounded-full px-6 py-2.5 text-sm font-semibold shadow-xs transition duration-200 hover:-translate-y-0.5 hover:shadow-sm disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 ${
                    isNight
                      ? "bg-sky-500 text-slate-950 hover:bg-sky-400"
                      : "bg-slate-900 text-white hover:bg-slate-800"
                  }`}
                >
                  {submitting ? "Mengirim..." : "Kirim Aspirasi"}
                </button>
              </div>
            </form>
          )}
        </section>

        {/* Daftar Tiket Aspirasi (Real-time Firestore) */}
        <section
          className={`animate-fade-up-delay-3 rounded-3xl border p-6 shadow-sm backdrop-blur-md sm:p-8 ${
            isNight
              ? "border-slate-700/80 bg-slate-900/85 text-slate-100"
              : "border-slate-200/90 bg-white/95 text-slate-900"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2
                className={`text-lg font-semibold tracking-tight ${
                  isNight ? "text-white" : "text-slate-900"
                }`}
              >
                Daftar Tiket Aspirasi
              </h2>
              <p
                className={`mt-0.5 text-sm ${
                  isNight ? "text-slate-300" : "text-slate-500"
                }`}
              >
                Pembaruan real-time dari koleksi{" "}
                <code
                  className={`rounded px-1.5 py-0.5 font-mono text-xs ${
                    isNight
                      ? "bg-slate-800 text-slate-200"
                      : "bg-slate-100 text-slate-700"
                  }`}
                >
                  aspirations
                </code>{" "}
                di Firestore.
              </p>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
                dbError
                  ? isNight
                    ? "bg-red-950/70 text-red-300 ring-1 ring-red-500/40"
                    : "bg-red-100 text-red-700"
                  : loadingList
                  ? isNight
                    ? "bg-slate-800 text-slate-300"
                    : "bg-slate-100 text-slate-600"
                  : isNight
                  ? "bg-emerald-950/60 text-emerald-300 ring-1 ring-emerald-500/30"
                  : "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  dbError
                    ? "bg-red-500"
                    : loadingList
                    ? "bg-slate-400"
                    : "bg-emerald-500"
                }`}
              />
              {dbError
                ? "Koneksi Terkendala"
                : loadingList
                ? "Memuat..."
                : `Terhubung (${aspirations.length} tiket)`}
            </span>
          </div>

          <div className="mt-5">
            {dbError ? (
              <div
                className={`rounded-2xl border p-4 text-sm ${
                  isNight
                    ? "border-red-500/40 bg-red-950/60 text-red-200"
                    : "border-red-200 bg-red-50 text-red-700"
                }`}
              >
                {dbError}
              </div>
            ) : loadingList ? (
              <p
                className={`py-8 text-center text-sm ${
                  isNight ? "text-slate-400" : "text-slate-500"
                }`}
              >
                Mengambil data dari Firestore...
              </p>
            ) : aspirations.length === 0 ? (
              <div
                className={`rounded-2xl border border-dashed p-8 text-center text-sm ${
                  isNight
                    ? "border-slate-700 bg-slate-950/50 text-slate-400"
                    : "border-slate-300 bg-slate-50/70 text-slate-500"
                }`}
              >
                Belum ada tiket aspirasi tersimpan. Coba kirim aspirasi pertama
                melalui form di atas.
              </div>
            ) : (
              <ul className="space-y-3">
                {aspirations.map((item) => (
                  <li
                    key={item.id}
                    className={`rounded-2xl border p-4 transition duration-200 hover:-translate-y-0.5 hover:shadow-xs ${
                      isNight
                        ? "border-slate-800 bg-slate-950/60 hover:border-sky-500/40 hover:bg-slate-900"
                        : "border-slate-200/80 bg-slate-50/70 hover:border-sky-200 hover:bg-white"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <UserAvatarBadge
                          avatarId={item.avatar_id}
                          frameId={item.frame_id}
                          size="sm"
                        />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className={`truncate text-xs font-semibold ${
                                isNight ? "text-slate-100" : "text-slate-800"
                              }`}
                            >
                              {item.sender_name}
                            </span>
                            <span
                              className={`inline-flex items-center rounded-md px-2 py-0.5 font-mono text-[11px] font-bold ring-1 ${
                                isNight
                                  ? "bg-slate-900 text-sky-300 ring-slate-700"
                                  : "bg-white text-slate-800 ring-slate-200"
                              }`}
                            >
                              {item.ticket_code}
                            </span>
                          </div>
                        </div>
                      </div>
                      <span
                        title={`Status: ${item.handling_status}`}
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${getTicketStatusBadgeStyle(
                          item.handling_status,
                          isNight
                        )}`}
                      >
                        {getTicketStatusLabel(item.handling_status)}
                      </span>
                    </div>
                    <p
                      className={`mt-2.5 whitespace-pre-wrap text-sm leading-relaxed ${
                        isNight ? "text-slate-200" : "text-slate-700"
                      }`}
                    >
                      {item.raw_message}
                    </p>

                    {item.operator_reply && (
                      <div
                        className={`mt-3 rounded-xl border px-3.5 py-2.5 text-xs leading-relaxed ${
                          isNight
                            ? "border-sky-500/30 bg-sky-950/35 text-sky-100"
                            : "border-sky-200/80 bg-sky-50/75 text-slate-700"
                        }`}
                      >
                        <p
                          className={`font-semibold ${
                            isNight ? "text-sky-300" : "text-sky-800"
                          }`}
                        >
                          Balasan Pengurus
                          {item.replied_by ? ` (${item.replied_by})` : ""}
                        </p>
                        <p className="mt-1 whitespace-pre-wrap">
                          {item.operator_reply}
                        </p>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </main>

      <footer
        className={`relative z-10 border-t py-6 text-center text-xs backdrop-blur-xs transition-colors duration-500 ${
          isNight
            ? "border-slate-800/80 bg-slate-950/70 text-slate-400"
            : "border-slate-200/70 bg-white/70 text-slate-500"
        }`}
      >
        Art Of Building Community - DPIB • SMK Negeri 2 Kota Tasikmalaya
      </footer>
    </div>
  );
}

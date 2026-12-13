"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { onAuthStateChanged, signOut, type User } from "firebase/auth";
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  updateDoc,
  type Timestamp,
} from "firebase/firestore";
import { auth, db, isFirebaseConfigured } from "@/lib/firebase";
import {
  normalizeAiAnalysis,
  type AspirationAiAnalysis,
} from "@/lib/ai-analysis";
import { classifyAspiration } from "@/lib/aspiration-classifier";
import { moderateAspirationText } from "@/lib/aspiration-moderation";
import { DEFAULT_AVATAR_ID, DEFAULT_FRAME_ID } from "@/lib/avatar-catalog";
import UserAvatarBadge from "@/components/UserAvatarBadge";

type HandlingStatus = "new" | "in_review" | "resolved";
type StatusFilter = "all" | HandlingStatus;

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
  replied_at?: Timestamp | null;
  created_at?: Timestamp | null;
  ai_analysis?: AspirationAiAnalysis | null;
}

const STATUS_OPTIONS: { value: HandlingStatus; label: string }[] = [
  { value: "new", label: "Baru (new)" },
  { value: "in_review", label: "Ditinjau (in_review)" },
  { value: "resolved", label: "Selesai (resolved)" },
];

const FILTER_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "Semua" },
  { value: "new", label: "Baru" },
  { value: "in_review", label: "Ditinjau" },
  { value: "resolved", label: "Selesai" },
];

function getStatusBadgeStyle(status: string): string {
  switch (status) {
    case "new":
      return "bg-amber-100/90 text-amber-800 ring-1 ring-amber-200";
    case "in_review":
      return "bg-blue-100/90 text-blue-800 ring-1 ring-blue-200";
    case "resolved":
      return "bg-emerald-100/90 text-emerald-800 ring-1 ring-emerald-200";
    default:
      return "bg-slate-100 text-slate-700 ring-1 ring-slate-200";
  }
}

function getStatusLabel(status: string): string {
  switch (status) {
    case "new":
      return "new • Baru";
    case "in_review":
      return "in_review • Ditinjau";
    case "resolved":
      return "resolved • Selesai";
    default:
      return status;
  }
}

function getEmotionBadgeStyle(emotion: AspirationAiAnalysis["nada_emosi"]): string {
  switch (emotion) {
    case "marah":
      return "bg-rose-100 text-rose-800 ring-1 ring-rose-200";
    case "senang":
      return "bg-emerald-100 text-emerald-800 ring-1 ring-emerald-200";
    default:
      return "bg-slate-100 text-slate-700 ring-1 ring-slate-200";
  }
}

function getUrgencyBadgeStyle(
  urgency: AspirationAiAnalysis["tingkat_urgensi"]
): string {
  switch (urgency) {
    case "tinggi":
      return "bg-red-100 text-red-800 ring-1 ring-red-200";
    case "sedang":
      return "bg-amber-100 text-amber-800 ring-1 ring-amber-200";
    default:
      return "bg-slate-100 text-slate-700 ring-1 ring-slate-200";
  }
}

function formatCreatedAt(ts?: Timestamp | null): string {
  if (!ts || typeof ts.toDate !== "function") {
    return "Waktu belum tercatat";
  }
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(ts.toDate());
}

export default function DashboardPage() {
  const router = useRouter();

  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);

  const [aspirations, setAspirations] = useState<AspirationItem[]>([]);
  const [loadingList, setLoadingList] = useState(true);
  const [dbError, setDbError] = useState<string | null>(null);

  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [analyzingIds, setAnalyzingIds] = useState<Record<string, boolean>>({});
  const [analyzeErrors, setAnalyzeErrors] = useState<Record<string, string>>(
    {}
  );
  const [openReplyIds, setOpenReplyIds] = useState<Record<string, boolean>>({});
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [replySavingIds, setReplySavingIds] = useState<Record<string, boolean>>(
    {}
  );
  const [replyErrors, setReplyErrors] = useState<Record<string, string>>({});
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [actionNotice, setActionNotice] = useState<{
    type: "success" | "error" | "info";
    text: string;
  } | null>(null);

  // Pantau status login pengurus (Firebase Auth)
  useEffect(() => {
    if (!isFirebaseConfigured) {
      setAuthLoading(false);
      setLoadingList(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Dengarkan koleksi aspirations secara real-time saat pengurus terautentikasi
  useEffect(() => {
    if (!isFirebaseConfigured || authLoading) return;

    if (!user) {
      setAspirations([]);
      setLoadingList(false);
      return;
    }

    setLoadingList(true);
    const aspirationsRef = collection(db, "aspirations");
    const unsubscribe = onSnapshot(
      aspirationsRef,
      (snapshot) => {
        const items: AspirationItem[] = snapshot.docs.map((snap) => {
          const data = snap.data();
          return {
            id: snap.id,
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
            replied_at: (data.replied_at as Timestamp | undefined) ?? null,
            created_at: (data.created_at as Timestamp | undefined) ?? null,
            ai_analysis: normalizeAiAnalysis(data.ai_analysis),
          };
        });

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
  }, [user, authLoading]);

  const counts = useMemo(() => {
    let newCount = 0;
    let inReviewCount = 0;
    let resolvedCount = 0;

    for (const item of aspirations) {
      if (item.handling_status === "new") newCount += 1;
      else if (item.handling_status === "in_review") inReviewCount += 1;
      else if (item.handling_status === "resolved") resolvedCount += 1;
    }

    return {
      all: aspirations.length,
      new: newCount,
      in_review: inReviewCount,
      resolved: resolvedCount,
    };
  }, [aspirations]);

  const filteredAspirations = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return aspirations.filter((item) => {
      const matchesStatus =
        statusFilter === "all" || item.handling_status === statusFilter;
      if (!matchesStatus) return false;

      if (!query) return true;
      const tagsText = item.ai_analysis?.tags.join(" ") ?? "";
      const targetText = item.ai_analysis?.target_tujuan ?? "";
      const replyText = item.operator_reply ?? "";
      return (
        item.ticket_code.toLowerCase().includes(query) ||
        item.sender_name.toLowerCase().includes(query) ||
        item.raw_message.toLowerCase().includes(query) ||
        tagsText.toLowerCase().includes(query) ||
        targetText.toLowerCase().includes(query) ||
        replyText.toLowerCase().includes(query)
      );
    });
  }, [aspirations, statusFilter, searchQuery]);

  async function handleStatusChange(item: AspirationItem, nextStatus: string) {
    if (nextStatus === item.handling_status) return;

    setUpdatingId(item.id);
    setActionNotice(null);

    try {
      await updateDoc(doc(db, "aspirations", item.id), {
        handling_status: nextStatus,
      });
      setActionNotice({
        type: "success",
        text: `Status tiket ${item.ticket_code} diperbarui menjadi "${nextStatus}".`,
      });
    } catch (error) {
      const errMessage =
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat memperbarui status.";
      setActionNotice({
        type: "error",
        text: `Gagal memperbarui ${item.ticket_code}: ${errMessage}`,
      });
    } finally {
      setUpdatingId(null);
    }
  }

  function clearAnalyzeError(id: string) {
    setAnalyzeErrors((prev) => {
      if (!prev[id]) return prev;
      const next = { ...prev };
      delete next[id];
      return next;
    });
  }

  async function analyzeSingleTicket(item: AspirationItem) {
    setAnalyzingIds((prev) => ({ ...prev, [item.id]: true }));
    clearAnalyzeError(item.id);

    try {
      let analysis: AspirationAiAnalysis | null = null;
      let fallbackNotice: string | null = null;

      try {
        const response = await fetch("/api/analyze-aspiration", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            raw_message: item.raw_message,
            aspirationId: item.id,
            ticket_code: item.ticket_code,
          }),
        });

        if (response.ok) {
          const payload = (await response.json()) as {
            ok?: boolean;
            notice?: string;
            analysis?: unknown;
          };
          if (payload.ok) {
            analysis = normalizeAiAnalysis(payload.analysis);
            if (typeof payload.notice === "string" && payload.notice.trim()) {
              fallbackNotice = payload.notice.trim();
            }
          }
        } else {
          fallbackNotice =
            "Layanan AI eksternal sedang terkendala — analisis diselesaikan dengan mesin kata kunci lokal.";
        }
      } catch {
        fallbackNotice =
          "Koneksi ke API analisis gagal — analisis diselesaikan otomatis dengan mesin kata kunci lokal.";
      }

      const finalAnalysis = analysis ?? classifyAspiration(item.raw_message);

      await updateDoc(doc(db, "aspirations", item.id), {
        ai_analysis: finalAnalysis,
      });

      if (fallbackNotice) {
        setActionNotice({
          type: "info",
          text: `${item.ticket_code}: ${fallbackNotice}`,
        });
      }
    } catch (error) {
      const errMessage =
        error instanceof Error
          ? error.message
          : "Gagal menyimpan hasil analisis ke Firestore.";
      setAnalyzeErrors((prev) => ({
        ...prev,
        [item.id]: `Gagal menyimpan hasil analisis: ${errMessage}`,
      }));
    } finally {
      setAnalyzingIds((prev) => {
        const next = { ...prev };
        delete next[item.id];
        return next;
      });
    }
  }

  function toggleReplyPanel(item: AspirationItem) {
    setOpenReplyIds((prev) => {
      const nextOpen = !prev[item.id];
      if (nextOpen && replyDrafts[item.id] === undefined) {
        setReplyDrafts((drafts) => ({
          ...drafts,
          [item.id]: item.operator_reply ?? "",
        }));
      }
      return { ...prev, [item.id]: nextOpen };
    });
    setReplyErrors((prev) => {
      if (!prev[item.id]) return prev;
      const next = { ...prev };
      delete next[item.id];
      return next;
    });
  }

  async function handleSaveReply(item: AspirationItem) {
    const trimmedReply = (replyDrafts[item.id] ?? "").trim();
    if (!trimmedReply) {
      setReplyErrors((prev) => ({
        ...prev,
        [item.id]: "Balasan pengurus tidak boleh kosong.",
      }));
      return;
    }

    const moderation = moderateAspirationText(trimmedReply);
    if (!moderation.allowed) {
      setReplyErrors((prev) => ({
        ...prev,
        [item.id]:
          moderation.reason ??
          "Balasan ditolak karena mengandung kata kasar/jorok. Gunakan pantun, jokes ringan, atau kalimat yang tetap sopan.",
      }));
      return;
    }

    setReplySavingIds((prev) => ({ ...prev, [item.id]: true }));
    setReplyErrors((prev) => {
      const next = { ...prev };
      delete next[item.id];
      return next;
    });

    try {
      const operatorLabel = user?.email?.split("@")[0] || "Pengurus ABC";
      await updateDoc(doc(db, "aspirations", item.id), {
        operator_reply: trimmedReply,
        replied_by: operatorLabel,
        replied_at: serverTimestamp(),
      });
      setOpenReplyIds((prev) => ({ ...prev, [item.id]: false }));
      setActionNotice({
        type: "success",
        text: `Balasan pengurus untuk tiket ${item.ticket_code} berhasil disimpan.`,
      });
    } catch (error) {
      const errMessage =
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat menyimpan balasan.";
      setReplyErrors((prev) => ({
        ...prev,
        [item.id]: `Gagal menyimpan balasan: ${errMessage}`,
      }));
    } finally {
      setReplySavingIds((prev) => {
        const next = { ...prev };
        delete next[item.id];
        return next;
      });
    }
  }

  async function handleDeleteTicket(item: AspirationItem) {
    setDeletingId(item.id);
    setActionNotice(null);

    try {
      await deleteDoc(doc(db, "aspirations", item.id));
      setConfirmDeleteId((prev) => (prev === item.id ? null : prev));
      setOpenReplyIds((prev) => {
        if (!prev[item.id]) return prev;
        const next = { ...prev };
        delete next[item.id];
        return next;
      });
      setReplyDrafts((prev) => {
        if (prev[item.id] === undefined) return prev;
        const next = { ...prev };
        delete next[item.id];
        return next;
      });
      clearAnalyzeError(item.id);
      setActionNotice({
        type: "success",
        text: `Tiket ${item.ticket_code} berhasil dihapus dari Firestore.`,
      });
    } catch (error) {
      const errMessage =
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat menghapus tiket.";
      setActionNotice({
        type: "error",
        text: `Gagal menghapus tiket ${item.ticket_code}: ${errMessage}`,
      });
    } finally {
      setDeletingId(null);
    }
  }

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await signOut(auth);
      router.push("/login");
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <div className="relative min-h-screen bg-slate-50 text-slate-900">
      {/* Latar blueprint halus di bagian atas */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-gradient-to-b from-white via-sky-50/40 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:24px_24px] opacity-35"
      />

      {/* Header Navigasi Pengurus */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full bg-white ring-2 ring-sky-500/20 shadow-xs">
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
              <p className="truncate text-[11px] font-semibold tracking-wider text-sky-700 uppercase">
                Dashboard Pengurus • SMKN 2 Kota Tasikmalaya
              </p>
              <h1 className="truncate text-sm font-bold text-slate-900 sm:text-base">
                Art Of Building Community - DPIB
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/"
              className="rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 sm:text-sm"
            >
              &larr; Portal Warga
            </Link>

            {user ? (
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="rounded-full bg-slate-900 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
              >
                {loggingOut ? "Keluar..." : "Logout"}
              </button>
            ) : (
              <Link
                href="/login"
                className="rounded-full bg-slate-900 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-slate-800 sm:text-sm"
              >
                Login Pengurus
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
        {!isFirebaseConfigured && (
          <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
            <p className="font-semibold">Konfigurasi Firebase Belum Diisi</p>
            <p className="mt-1">
              Lengkapi{" "}
              <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-xs">
                firebaseConfig
              </code>{" "}
              di{" "}
              <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-xs">
                src/lib/firebase.ts
              </code>{" "}
              terlebih dahulu.
            </p>
          </div>
        )}

        {authLoading ? (
          <section className="rounded-3xl border border-slate-200/90 bg-white p-10 text-center shadow-sm">
            <p className="text-sm text-slate-500">
              Memeriksa sesi login pengurus...
            </p>
          </section>
        ) : !user ? (
          <section className="mx-auto max-w-lg rounded-3xl border border-slate-200/90 bg-white p-8 text-center shadow-sm">
            <span className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
              Akses Khusus Pengurus
            </span>
            <h2 className="mt-4 text-xl font-bold text-slate-900">
              Silakan Login Terlebih Dahulu
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Halaman dashboard digunakan oleh pengurus Art Of Building
              Community (DPIB) untuk memantau, menganalisis, dan memperbarui
              status aspirasi.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/login"
                className="rounded-full bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                Login Pengurus
              </Link>
              <Link
                href="/"
                className="rounded-full border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
              >
                Kembali ke Portal Warga
              </Link>
            </div>
          </section>
        ) : (
          <>
            {/* Info Akun Pengurus & Status Koneksi */}
            <section className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-slate-200/90 bg-white/95 px-6 py-4 shadow-xs backdrop-blur-sm">
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-500">
                  Masuk sebagai pengurus
                </p>
                <p className="truncate text-sm font-semibold text-slate-900">
                  {user.email ?? user.uid}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
                    dbError
                      ? "bg-red-100 text-red-700"
                      : loadingList
                      ? "bg-slate-100 text-slate-600"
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
                    ? "Memuat data..."
                    : `Real-time Firestore (${aspirations.length} tiket)`}
                </span>
              </div>
            </section>

            {/* Kartu Ringkasan Status */}
            <section className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
              {FILTER_OPTIONS.map((opt) => {
                const count = counts[opt.value];
                const isActive = statusFilter === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setStatusFilter(opt.value)}
                    className={`rounded-2xl border p-4 text-left transition ${
                      isActive
                        ? "border-sky-400 bg-sky-50/70 ring-2 ring-sky-500/15"
                        : "border-slate-200/90 bg-white hover:border-slate-300"
                    }`}
                  >
                    <p className="text-xs font-medium text-slate-500">
                      {opt.label}
                    </p>
                    <p className="mt-1 text-2xl font-bold text-slate-900">
                      {count}
                    </p>
                  </button>
                );
              })}
            </section>

            {/* Panel Filter, Pencarian & Daftar Tiket */}
            <section className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-sm sm:p-7">
              <div className="flex flex-col gap-4 border-b border-slate-200/80 pb-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-2">
                  {FILTER_OPTIONS.map((opt) => {
                    const isActive = statusFilter === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setStatusFilter(opt.value)}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                          isActive
                            ? "bg-slate-900 text-white"
                            : "border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                        }`}
                      >
                        {opt.label} ({counts[opt.value]})
                      </button>
                    );
                  })}
                </div>

                <div className="w-full sm:w-64">
                  <label htmlFor="search-ticket" className="sr-only">
                    Cari tiket, tag, atau isi aspirasi
                  </label>
                  <input
                    id="search-ticket"
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari kode ABC-XXX, pengirim, tag, pesan..."
                    className="w-full rounded-full border border-slate-300/90 bg-slate-50/60 px-4 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:bg-white focus:ring-4 focus:ring-sky-500/10 focus:outline-none sm:text-sm"
                  />
                </div>
              </div>

              {actionNotice && (
                <div
                  className={`mt-4 rounded-xl border px-4 py-3 text-sm ${
                    actionNotice.type === "success"
                      ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                      : actionNotice.type === "info"
                      ? "border-sky-200 bg-sky-50 text-sky-800"
                      : "border-red-200 bg-red-50 text-red-700"
                  }`}
                >
                  {actionNotice.text}
                </div>
              )}

              <div className="mt-5">
                {dbError ? (
                  <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    {dbError}
                  </div>
                ) : loadingList ? (
                  <p className="py-10 text-center text-sm text-slate-500">
                    Mengambil data aspirasi dari Firestore...
                  </p>
                ) : filteredAspirations.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-8 text-center text-sm text-slate-500">
                    Tidak ada tiket aspirasi yang cocok dengan filter saat ini.
                  </div>
                ) : (
                  <ul className="space-y-4">
                    {filteredAspirations.map((item) => {
                      const isUpdating = updatingId === item.id;
                      const isAnalyzing = Boolean(analyzingIds[item.id]);
                      const analyzeError = analyzeErrors[item.id];
                      const isReplyOpen = Boolean(openReplyIds[item.id]);
                      const isSavingReply = Boolean(replySavingIds[item.id]);
                      const replyError = replyErrors[item.id];
                      const isConfirmingDelete = confirmDeleteId === item.id;
                      const isDeleting = deletingId === item.id;
                      const isKnownStatus = STATUS_OPTIONS.some(
                        (s) => s.value === item.handling_status
                      );
                      const ai = item.ai_analysis;

                      return (
                        <li
                          key={item.id}
                          className="rounded-2xl border border-slate-200/90 bg-slate-50/60 p-4 transition hover:border-sky-200 hover:bg-white sm:p-5"
                        >
                          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                            <div className="flex items-center gap-3">
                              <UserAvatarBadge
                                avatarId={item.avatar_id}
                                frameId={item.frame_id}
                                size="sm"
                              />
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-xs font-semibold text-slate-900">
                                  {item.sender_name}
                                </span>
                                <span className="inline-flex items-center rounded-md bg-white px-2.5 py-1 font-mono text-xs font-bold text-slate-800 ring-1 ring-slate-200">
                                  {item.ticket_code}
                                </span>
                                <span
                                  className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${getStatusBadgeStyle(
                                    item.handling_status
                                  )}`}
                                >
                                  {getStatusLabel(item.handling_status)}
                                </span>
                                <span className="text-xs text-slate-400">
                                  {formatCreatedAt(item.created_at)}
                                </span>
                              </div>
                            </div>

                            {/* Kontrol Analisis AI, Balas & Ubah Status Pengurus */}
                            <div className="flex flex-wrap items-center gap-2 self-start sm:shrink-0">
                              <button
                                type="button"
                                onClick={() => analyzeSingleTicket(item)}
                                disabled={isAnalyzing}
                                className="inline-flex items-center gap-1 rounded-xl border border-sky-200 bg-white px-3 py-1.5 text-xs font-semibold text-sky-700 shadow-2xs transition hover:border-sky-300 hover:bg-sky-50 disabled:cursor-not-allowed disabled:opacity-60"
                              >
                                <span aria-hidden="true">&#10024;</span>
                                {isAnalyzing
                                  ? "Menganalisis..."
                                  : ai
                                  ? "Analisis Ulang"
                                  : "Analisis AI"}
                              </button>

                              <button
                                type="button"
                                onClick={() => toggleReplyPanel(item)}
                                className="inline-flex items-center gap-1 rounded-xl border border-emerald-200 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-700 shadow-2xs transition hover:border-emerald-300 hover:bg-emerald-50"
                              >
                                {item.operator_reply
                                  ? isReplyOpen
                                    ? "Tutup Balasan"
                                    : "Edit Balasan"
                                  : isReplyOpen
                                  ? "Tutup"
                                  : "Balas"}
                              </button>

                              <label
                                htmlFor={`status-${item.id}`}
                                className="sr-only"
                              >
                                Status penanganan tiket {item.ticket_code}
                              </label>
                              <select
                                id={`status-${item.id}`}
                                value={item.handling_status}
                                disabled={isUpdating}
                                onChange={(e) =>
                                  handleStatusChange(item, e.target.value)
                                }
                                className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 transition focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
                              >
                                {!isKnownStatus && (
                                  <option value={item.handling_status}>
                                    {item.handling_status}
                                  </option>
                                )}
                                {STATUS_OPTIONS.map((opt) => (
                                  <option key={opt.value} value={opt.value}>
                                    {opt.label}
                                  </option>
                                ))}
                              </select>

                              <button
                                type="button"
                                onClick={() =>
                                  setConfirmDeleteId((prev) =>
                                    prev === item.id ? null : item.id
                                  )
                                }
                                disabled={isDeleting}
                                aria-label={`Hapus tiket ${item.ticket_code}`}
                                className={`inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-semibold shadow-2xs transition disabled:cursor-not-allowed disabled:opacity-60 ${
                                  isConfirmingDelete
                                    ? "border-red-300 bg-red-50 text-red-700"
                                    : "border-red-200 bg-white text-red-600 hover:border-red-300 hover:bg-red-50"
                                }`}
                              >
                                {isDeleting ? "Menghapus..." : "Hapus"}
                              </button>
                            </div>
                          </div>

                          {isConfirmingDelete && (
                            <div
                              role="alertdialog"
                              aria-label={`Konfirmasi hapus tiket ${item.ticket_code}`}
                              className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-red-200 bg-red-50/90 px-3.5 py-2.5 text-xs text-red-900"
                            >
                              <span className="font-medium">
                                Hapus permanen tiket{" "}
                                <strong className="font-mono">
                                  {item.ticket_code}
                                </strong>{" "}
                                dari Firestore? Tindakan ini tidak dapat
                                dibatalkan.
                              </span>
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  disabled={isDeleting}
                                  className="rounded-lg border border-slate-300 bg-white px-3 py-1 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                                >
                                  Batal
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteTicket(item)}
                                  disabled={isDeleting}
                                  className="rounded-lg bg-red-600 px-3 py-1 font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                  {isDeleting ? "Menghapus..." : "Ya, Hapus"}
                                </button>
                              </div>
                            </div>
                          )}

                          <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
                            {item.raw_message}
                          </p>

                          {analyzeError && (
                            <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50/90 px-3 py-2 text-xs text-amber-900">
                              <span>{analyzeError}</span>
                              <button
                                type="button"
                                onClick={() => clearAnalyzeError(item.id)}
                                className="shrink-0 font-semibold text-amber-800 hover:underline"
                              >
                                Tutup
                              </button>
                            </div>
                          )}

                          {/* Ringkasan Hasil Analisis Gemini AI */}
                          {ai && (
                            <div className="mt-4 rounded-2xl border border-sky-200/80 bg-sky-50/55 p-3.5">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-800 ring-1 ring-indigo-200">
                                  Jenis: {ai.jenis_pesan}
                                </span>
                                <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-[11px] font-semibold text-sky-800 ring-1 ring-sky-200">
                                  Topik: {ai.topik}
                                </span>
                                <span
                                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${getEmotionBadgeStyle(
                                    ai.nada_emosi
                                  )}`}
                                >
                                  Nada: {ai.nada_emosi}
                                </span>
                                <span
                                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${getUrgencyBadgeStyle(
                                    ai.tingkat_urgensi
                                  )}`}
                                >
                                  Urgensi: {ai.tingkat_urgensi}
                                </span>
                                <span className="rounded-full bg-violet-100 px-2.5 py-0.5 text-[11px] font-semibold text-violet-800 ring-1 ring-violet-200">
                                  Target: {ai.target_tujuan}
                                </span>
                              </div>

                              {ai.tags.length > 0 && (
                                <div className="mt-2.5 flex flex-wrap gap-1.5">
                                  {ai.tags.map((tag) => (
                                    <span
                                      key={tag}
                                      className="rounded-md bg-white/90 px-2 py-0.5 font-mono text-[11px] text-slate-600 ring-1 ring-slate-200/80"
                                    >
                                      #{tag}
                                    </span>
                                  ))}
                                </div>
                              )}

                              <p className="mt-2.5 text-xs leading-relaxed text-slate-700">
                                <span className="font-semibold text-sky-900">
                                  Saran AI:
                                </span>{" "}
                                {ai.saran_ai}
                              </p>
                            </div>
                          )}

                          {/* Balasan Pengurus / Operator Tersimpan */}
                          {item.operator_reply && !isReplyOpen && (
                            <div className="mt-3 rounded-2xl border border-emerald-200/80 bg-emerald-50/60 p-3.5 text-xs leading-relaxed text-slate-700">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="font-semibold text-emerald-900">
                                  Balasan Pengurus
                                  {item.replied_by
                                    ? ` (${item.replied_by})`
                                    : ""}
                                </span>
                                {item.replied_at && (
                                  <span className="text-[11px] text-emerald-700/80">
                                    {formatCreatedAt(item.replied_at)}
                                  </span>
                                )}
                              </div>
                              <p className="mt-1.5 whitespace-pre-wrap">
                                {item.operator_reply}
                              </p>
                            </div>
                          )}

                          {/* Kolom Input Balasan Operator (Difilter Kata Kasar/Jorok) */}
                          {isReplyOpen && (
                            <div className="mt-3 space-y-2.5 rounded-2xl border border-emerald-200 bg-white p-3.5">
                              <label
                                htmlFor={`reply-${item.id}`}
                                className="block text-xs font-semibold text-slate-700"
                              >
                                Balasan Pengurus / Operator (bebas pantun atau
                                jokes ringan selama tetap sopan)
                              </label>
                              <textarea
                                id={`reply-${item.id}`}
                                rows={3}
                                value={replyDrafts[item.id] ?? ""}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setReplyDrafts((prev) => ({
                                    ...prev,
                                    [item.id]: val,
                                  }));
                                  if (replyError) {
                                    setReplyErrors((prev) => {
                                      const next = { ...prev };
                                      delete next[item.id];
                                      return next;
                                    });
                                  }
                                }}
                                placeholder="Contoh: Jalan-jalan ke Tasikmalaya, beli jangka di toko baru. Terima kasih aspirasinya, besok langsung kami tinjau ya!"
                                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                                disabled={isSavingReply}
                              />
                              {replyError && (
                                <div
                                  role="alert"
                                  className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700"
                                >
                                  {replyError}
                                </div>
                              )}
                              <div className="flex flex-wrap items-center justify-end gap-2">
                                <button
                                  type="button"
                                  onClick={() => toggleReplyPanel(item)}
                                  disabled={isSavingReply}
                                  className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                                >
                                  Batal
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleSaveReply(item)}
                                  disabled={isSavingReply}
                                  className="rounded-xl bg-emerald-600 px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                  {isSavingReply
                                    ? "Menyimpan..."
                                    : "Simpan Balasan"}
                                </button>
                              </div>
                            </div>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}

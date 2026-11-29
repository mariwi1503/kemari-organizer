"use client";

import Image from "next/image";
import { useState } from "react";
import { CheckCircle2, MessageSquare, Plus, Send } from "lucide-react";
import { mutateProject } from "@/lib/store";
import { UNSPLASH_IMAGES } from "@/lib/seed";
import type {
  DiscussionMessage,
  MoodboardItem,
  WeddingProject,
} from "@/lib/types";

export function ClientMoodboardChatTab({ project }: { project: WeddingProject }) {
  // Moodboard form
  const [mbTitle, setMbTitle] = useState("");
  const [mbCat, setMbCat] = useState<MoodboardItem["category"]>("Dekorasi");
  const [mbUrl, setMbUrl] = useState(UNSPLASH_IMAGES.floralLights);
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});

  // Discussion form
  const [topic, setTopic] = useState("Dekorasi & Konsep");
  const [chatText, setChatText] = useState("");

  const handleAddMoodboard = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!mbTitle.trim() || !mbUrl.trim()) return;
    const item: MoodboardItem = {
      id: `mb-${Date.now().toString(36)}`,
      title: mbTitle.trim(),
      category: mbCat,
      imageUrl: mbUrl.trim(),
      approved: false,
      comments: [],
    };
    mutateProject(project.id, (p) => ({
      ...p,
      moodboard: [item, ...p.moodboard],
    }));
    setMbTitle("");
  };

  const toggleApprove = (id: string) => {
    mutateProject(project.id, (p) => ({
      ...p,
      moodboard: p.moodboard.map((m) =>
        m.id === id ? { ...m, approved: !m.approved } : m
      ),
    }));
  };

  const addMoodboardComment = (itemId: string) => {
    const text = (commentInputs[itemId] || "").trim();
    if (!text) return;
    mutateProject(project.id, (p) => ({
      ...p,
      moodboard: p.moodboard.map((m) =>
        m.id === itemId
          ? {
              ...m,
              comments: [
                ...m.comments,
                {
                  id: `mbc-${Date.now().toString(36)}`,
                  author: p.coupleDisplay,
                  role: "Klien",
                  text,
                  createdAt: new Date().toISOString().slice(0, 10),
                },
              ],
            }
          : m
      ),
    }));
    setCommentInputs((prev) => ({ ...prev, [itemId]: "" }));
  };

  const handleSendDiscussion = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!chatText.trim()) return;
    const msg: DiscussionMessage = {
      id: `dsc-${Date.now().toString(36)}`,
      topic,
      senderName: project.coupleDisplay,
      senderRole: "Klien",
      message: chatText.trim(),
      createdAt: new Date().toLocaleString("id-ID"),
    };
    mutateProject(project.id, (p) => ({
      ...p,
      discussions: [...p.discussions, msg],
    }));
    setChatText("");
  };

  return (
    <div className="space-y-10">
      {/* Moodboard Section */}
      <section className="space-y-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-espresso">
              Galeri Inspirasi &amp; Moodboard Bersama
            </h2>
            <p className="text-sm text-espresso-soft">
              Unggah referensi visual dekorasi, busana, makeup, atau palet warna
              dan diskusikan persetujuannya bersama planner Anda.
            </p>
          </div>
        </div>

        <form
          onSubmit={handleAddMoodboard}
          className="grid gap-3 rounded-2xl border border-border-warm bg-white p-5 sm:grid-cols-12"
        >
          <input
            type="text"
            required
            value={mbTitle}
            onChange={(e) => setMbTitle(e.target.value)}
            placeholder="Judul Referensi (mis. Bouquet Mawar Putih)"
            aria-label="Judul referensi moodboard"
            className="min-h-11 rounded-xl border border-border-warm bg-ivory px-3 text-sm sm:col-span-4"
          />
          <select
            value={mbCat}
            onChange={(e) => setMbCat(e.target.value as MoodboardItem["category"])}
            aria-label="Kategori moodboard"
            className="min-h-11 rounded-xl border border-border-warm bg-ivory px-3 text-sm sm:col-span-3"
          >
            <option value="Dekorasi">Dekorasi</option>
            <option value="Busana">Busana</option>
            <option value="Makeup">Makeup</option>
            <option value="Palet Warna">Palet Warna</option>
          </select>
          <input
            type="url"
            required
            value={mbUrl}
            onChange={(e) => setMbUrl(e.target.value)}
            placeholder="URL Gambar Unsplash"
            aria-label="URL gambar referensi"
            className="min-h-11 rounded-xl border border-border-warm bg-ivory px-3 text-sm sm:col-span-3"
          />
          <button
            type="submit"
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-gold-dark px-4 text-xs font-semibold uppercase tracking-wider text-white hover:bg-gold-deep sm:col-span-2"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Tambah
          </button>
        </form>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {project.moodboard.map((item) => (
            <article
              key={item.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-border-warm bg-white shadow-xs"
            >
              <div className="relative h-52 w-full bg-champagne">
                <Image
                  src={item.imageUrl}
                  alt={item.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover"
                />
                <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-gold-dark">
                  {item.category}
                </span>
              </div>
              <div className="flex flex-1 flex-col p-5 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-serif text-xl font-semibold text-espresso">
                    {item.title}
                  </h3>
                  <button
                    type="button"
                    onClick={() => toggleApprove(item.id)}
                    aria-pressed={item.approved}
                    className={`inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold ${
                      item.approved
                        ? "bg-emerald-100 text-emerald-800"
                        : "border border-border-warm bg-ivory text-espresso-soft hover:border-gold"
                    }`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    {item.approved ? "Disetujui" : "Setujui"}
                  </button>
                </div>

                <div className="space-y-2 border-t border-border-warm pt-3 text-xs">
                  {item.comments.map((c) => (
                    <div key={c.id} className="rounded-xl bg-ivory p-2.5">
                      <p className="font-semibold text-espresso">
                        {c.author}{" "}
                        <span className="text-[10px] text-gold-dark">({c.role})</span>
                      </p>
                      <p className="mt-0.5 text-espresso-soft">{c.text}</p>
                    </div>
                  ))}
                </div>

                <div className="mt-auto flex gap-2 pt-2">
                  <input
                    type="text"
                    value={commentInputs[item.id] || ""}
                    onChange={(e) =>
                      setCommentInputs((prev) => ({
                        ...prev,
                        [item.id]: e.target.value,
                      }))
                    }
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.nativeEvent.isComposing) {
                        e.preventDefault();
                        addMoodboardComment(item.id);
                      }
                    }}
                    placeholder="Tulis catatan konsep..."
                    aria-label={`Komentar untuk ${item.title}`}
                    className="min-h-9 flex-1 rounded-lg border border-border-warm bg-ivory px-3 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => addMoodboardComment(item.id)}
                    className="rounded-lg bg-gold-dark px-3 text-xs font-semibold text-white hover:bg-gold-deep"
                  >
                    Kirim
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Topic-based Discussion Room */}
      <section className="rounded-2xl border border-border-warm bg-white p-6 space-y-5">
        <div className="flex items-center gap-2">
          <MessageSquare className="h-5 w-5 text-gold-dark" aria-hidden="true" />
          <h2 className="font-serif text-2xl font-semibold text-espresso">
            Ruang Diskusi &amp; Komunikasi Terpusat
          </h2>
        </div>

        <div className="max-h-96 space-y-3 overflow-y-auto rounded-2xl bg-ivory p-4">
          {project.discussions.map((d) => (
            <div
              key={d.id}
              className={`rounded-xl border p-4 ${
                d.senderRole === "Klien"
                  ? "ml-auto max-w-2xl border-gold/50 bg-champagne"
                  : "mr-auto max-w-2xl border-border-warm bg-white"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-espresso">
                  {d.senderName}{" "}
                  <span className="rounded bg-ivory px-2 py-0.5 text-[10px] text-gold-dark border border-border-warm">
                    {d.senderRole}
                  </span>
                </span>
                <span className="text-[11px] font-medium text-muted">
                  Topik: {d.topic} • {d.createdAt}
                </span>
              </div>
              <p className="mt-2 text-sm text-espresso-soft">{d.message}</p>
            </div>
          ))}
        </div>

        <form onSubmit={handleSendDiscussion} className="grid gap-3 sm:grid-cols-12">
          <select
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            aria-label="Topik diskusi"
            className="min-h-11 rounded-xl border border-border-warm bg-ivory px-3 text-sm sm:col-span-3"
          >
            <option value="Dekorasi & Konsep">Dekorasi &amp; Konsep</option>
            <option value="Food Tasting & Menu VIP">Food Tasting &amp; Menu VIP</option>
            <option value="Musik & Kirab Resepsi">Musik &amp; Kirab Resepsi</option>
            <option value="Rundown & Teknis">Rundown &amp; Teknis</option>
            <option value="Keuangan & Termin">Keuangan &amp; Termin</option>
          </select>
          <input
            type="text"
            required
            value={chatText}
            onChange={(e) => setChatText(e.target.value)}
            placeholder="Tulis pesan untuk Wedding Planner Kemari..."
            aria-label="Pesan diskusi"
            className="min-h-11 rounded-xl border border-border-warm bg-ivory px-4 text-sm sm:col-span-7"
          />
          <button
            type="submit"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-gold-dark px-4 text-xs font-semibold uppercase tracking-wider text-white hover:bg-gold-deep sm:col-span-2"
          >
            <Send className="h-3.5 w-3.5" aria-hidden="true" />
            Kirim
          </button>
        </form>
      </section>
    </div>
  );
}

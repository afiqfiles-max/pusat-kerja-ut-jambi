"use client";

import { useEffect, useRef, useState } from "react";
import { ShieldAlert, Upload } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SelectNative } from "@/components/ui/select-native";
import { Textarea } from "@/components/ui/textarea";
import { WORK_CATEGORIES } from "@/lib/data";
import {
  ALLOWED_TYPES,
  isHoneypotFilled,
  isSubmittedTooFast,
  validateUploadFileBytes,
} from "@/lib/upload-validation";
import { formatBytes } from "@/lib/utils";

const ENDPOINT = process.env.NEXT_PUBLIC_UPLOAD_ENDPOINT;
// Opsional: bila sitekey diisi, widget Turnstile tampil dan tokennya
// diverifikasi server (secret di Script Property endpoint). Kosong =
// tanpa CAPTCHA, server juga harus tanpa secret. Lihat README endpoint.
const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

declare global {
  interface Window {
    turnstile?: {
      render: (
        el: HTMLElement,
        opts: {
          sitekey: string;
          callback: (token: string) => void;
          "expired-callback": () => void;
          "error-callback": () => void;
        },
      ) => string;
      reset: (widgetId?: string) => void;
    };
  }
}

type Status =
  | { kind: "idle" }
  | { kind: "error"; messages: string[] }
  | { kind: "sending" }
  | { kind: "sent" }
  | { kind: "no-endpoint" };

export function UploadForm() {
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  // Time-trap: waktu form dimuat, dikirim ke server dan dicek di sana.
  const formStartedAt = useRef(0);
  const [turnstileToken, setTurnstileToken] = useState("");
  const turnstileBox = useRef<HTMLDivElement>(null);
  const turnstileWidget = useRef<string | undefined>(undefined);
  // Guard sinkron anti double-submit: status React belum tentu ter-render
  // saat Enter/klik kedua masuk selama validasi async berjalan.
  const submitting = useRef(false);

  useEffect(() => {
    formStartedAt.current = Date.now();
  }, []);

  useEffect(() => {
    if (!TURNSTILE_SITE_KEY || !turnstileBox.current) return;
    const render = () => {
      if (!window.turnstile || !turnstileBox.current || turnstileWidget.current) return;
      turnstileWidget.current = window.turnstile.render(turnstileBox.current, {
        sitekey: TURNSTILE_SITE_KEY,
        callback: (token) => setTurnstileToken(token),
        "expired-callback": () => setTurnstileToken(""),
        "error-callback": () => setTurnstileToken(""),
      });
    };
    if (window.turnstile) {
      render();
      return;
    }
    const script = document.createElement("script");
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    script.async = true;
    script.onload = render;
    document.head.appendChild(script);
  }, []);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;
    submitting.current = true;
    try {
      await submitOnce(event);
    } finally {
      submitting.current = false;
    }
  }

  async function submitOnce(event: React.FormEvent<HTMLFormElement>) {
    const form = event.currentTarget;
    const data = new FormData(form);

    if (isHoneypotFilled(String(data.get("website") ?? ""))) {
      // Bot terdeteksi: jangan kirim apa pun, jangan beri sinyal rinci.
      setStatus({ kind: "error", messages: ["Upload ditolak. Coba lagi."] });
      return;
    }
    const fieldErrors: string[] = [];
    if (!String(data.get("title") ?? "").trim()) fieldErrors.push("Judul / nama kegiatan wajib diisi.");
    if (!String(data.get("category") ?? "").trim()) fieldErrors.push("Kategori wajib dipilih.");
    if (!file) fieldErrors.push("Pilih file dulu.");
    if (fieldErrors.length > 0) {
      setStatus({ kind: "error", messages: fieldErrors });
      return;
    }
    if (!file) return; // penyempitan tipe; sudah ditangani fieldErrors
    if (isSubmittedTooFast(formStartedAt.current)) {
      setStatus({
        kind: "error",
        messages: ["Form terkirim terlalu cepat. Tunggu sebentar lalu kirim lagi."],
      });
      return;
    }
    if (TURNSTILE_SITE_KEY && !turnstileToken) {
      setStatus({
        kind: "error",
        messages: ["Selesaikan verifikasi anti-bot dulu, lalu kirim lagi."],
      });
      return;
    }
    const validation = await validateUploadFileBytes(file);
    if (!validation.ok) {
      setStatus({ kind: "error", messages: validation.errors });
      return;
    }
    if (!ENDPOINT) {
      // Jujur: endpoint karantina belum terhubung, file TIDAK terkirim.
      setStatus({ kind: "no-endpoint" });
      return;
    }

    setStatus({ kind: "sending" });
    try {
      // Kontrak endpoint Apps Script karantina: JSON base64, Content-Type
      // text/plain agar tidak memicu CORS preflight. Respons selalu HTTP 200,
      // keberhasilan dicek dari field `ok`.
      const buffer = await file.arrayBuffer();
      let binary = "";
      const bytes = new Uint8Array(buffer);
      for (let i = 0; i < bytes.length; i += 0x8000) {
        binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
      }
      let clientId = "";
      try {
        clientId = window.localStorage.getItem("pusat-kerja-client-id") ?? "";
        if (!clientId) {
          clientId = crypto.randomUUID();
          window.localStorage.setItem("pusat-kerja-client-id", clientId);
        }
      } catch {
        // Storage diblokir: pakai ID efemeral, upload tetap jalan.
        clientId = crypto.randomUUID();
      }
      const note = [
        `Judul: ${String(data.get("title") ?? "")}`,
        `Tahap: ${String(data.get("stage") ?? "")}`,
        String(data.get("note") ?? ""),
      ]
        .filter(Boolean)
        .join("\n")
        .slice(0, 500);
      const response = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({
          fileName: file.name,
          mimeType: file.type,
          size: file.size,
          base64: btoa(binary),
          category: String(data.get("category") ?? "lainnya"),
          note,
          honeypot: String(data.get("website") ?? ""),
          formStartedAt: formStartedAt.current,
          turnstileToken: turnstileToken || undefined,
          clientId,
        }),
      });
      const result = (await response.json().catch(() => null)) as {
        ok?: boolean;
        error?: string;
      } | null;
      // Token Turnstile sekali pakai: reset widget setelah tiap kiriman
      // yang mencapai server, sukses maupun ditolak.
      if (window.turnstile && turnstileWidget.current) {
        window.turnstile.reset(turnstileWidget.current);
      }
      setTurnstileToken("");
      if (!response.ok || result?.ok !== true) {
        formStartedAt.current = Date.now();
        setStatus({
          kind: "error",
          messages: [
            result?.error ??
              "Endpoint karantina menolak upload. File belum masuk karantina.",
          ],
        });
        return;
      }
      setStatus({ kind: "sent" });
      form.reset();
      setFile(null);
      formStartedAt.current = Date.now();
    } catch {
      setStatus({
        kind: "error",
        messages: ["Gagal menghubungi endpoint upload. File belum masuk karantina."],
      });
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      {!ENDPOINT ? (
        <Alert>
          <ShieldAlert aria-hidden />
          <AlertTitle>Endpoint upload belum terhubung</AlertTitle>
          <AlertDescription>
            Form ini memvalidasi file di browser, tetapi{" "}
            <code className="font-mono text-xs">NEXT_PUBLIC_UPLOAD_ENDPOINT</code> belum
            diatur pada build ini, jadi file belum bisa dikirim ke karantina. Untuk
            sekarang kirim file ke Utari lewat chat.
          </AlertDescription>
        </Alert>
      ) : null}

      <div className="space-y-1.5">
        <Label htmlFor="upload-judul">Judul / nama kegiatan</Label>
        <Input id="upload-judul" name="title" required maxLength={160} placeholder="Contoh: Dokumentasi wisuda" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="upload-kategori">Kategori</Label>
          <SelectNative id="upload-kategori" name="category" required defaultValue="">
            <option value="" disabled>
              Pilih kategori
            </option>
            {Object.entries(WORK_CATEGORIES).map(([slug, label]) => (
              <option key={slug} value={slug}>
                {label}
              </option>
            ))}
          </SelectNative>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="upload-tahap">Tahap file</Label>
          <SelectNative id="upload-tahap" name="stage" required defaultValue="mentah">
            <option value="mentah">Mentah</option>
            <option value="final">Final</option>
            <option value="belum-tahu">Belum tahu — biar dicek Utari</option>
          </SelectNative>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="upload-file">File (maksimal 25 MB)</Label>
        <Input
          id="upload-file"
          name="file"
          type="file"
          required
          aria-describedby={file ? "upload-file-bantuan upload-file-terpilih" : "upload-file-bantuan"}
          accept={Object.keys(ALLOWED_TYPES).map((ext) => `.${ext}`).join(",")}
          onChange={(e) => {
            setFile(e.target.files?.[0] ?? null);
            setStatus({ kind: "idle" });
          }}
          className="h-auto py-2 file:mr-3 file:cursor-pointer file:rounded-md file:border-0 file:bg-primary file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-primary-foreground hover:file:bg-primary/90"
        />
        <p id="upload-file-bantuan" className="text-xs text-muted-foreground">
          Format diterima: {Object.keys(ALLOWED_TYPES).join(", ")}. Executable, script,
          HTML, dan SVG ditolak. Video/file di atas 25 MB dikirim lewat Drive atau chat
          ke Utari.
        </p>
        {file ? (
          <p id="upload-file-terpilih" role="status" className="text-sm text-muted-foreground">
            Terpilih: <span className="font-medium text-foreground">{file.name}</span> (
            {formatBytes(file.size)})
          </p>
        ) : null}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="upload-catatan">Catatan (opsional)</Label>
        <Textarea
          id="upload-catatan"
          name="note"
          maxLength={1000}
          placeholder="Konteks file, tanggal kegiatan, atau keterangan hak pakai."
        />
      </div>

      {TURNSTILE_SITE_KEY ? <div ref={turnstileBox} /> : null}

      {/* Honeypot anti-bot: tersembunyi dari manusia, jangan diisi. */}
      <div className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
        <label htmlFor="upload-website">Website</label>
        <input id="upload-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      {status.kind === "error" ? (
        <Alert variant="destructive" role="alert">
          <AlertTitle>Upload belum terkirim</AlertTitle>
          <AlertDescription>
            <ul className="list-disc pl-5">
              {status.messages.map((message) => (
                <li key={message}>{message}</li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      ) : null}
      {status.kind === "no-endpoint" ? (
        <Alert variant="destructive" role="alert">
          <AlertTitle>File valid, tetapi belum terkirim</AlertTitle>
          <AlertDescription>
            Validasi browser lolos, namun endpoint karantina belum terhubung pada build
            ini. File tidak tersimpan di mana pun. Kirim file ke Utari lewat chat untuk
            sementara.
          </AlertDescription>
        </Alert>
      ) : null}
      {status.kind === "sent" ? (
        <Alert role="status">
          <AlertTitle>Masuk karantina</AlertTitle>
          <AlertDescription>
            File diterima endpoint karantina. File baru tampil publik setelah validasi,
            klasifikasi, dan cek Afiq/Utari.
          </AlertDescription>
        </Alert>
      ) : null}

      <Button type="submit" disabled={status.kind === "sending"} className="w-full sm:w-auto">
        <Upload aria-hidden />
        {status.kind === "sending" ? "Mengirim…" : "Kirim ke karantina"}
      </Button>
    </form>
  );
}

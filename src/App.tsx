import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  Camera,
  ScanLine,
  LayoutDashboard,
  Printer,
  Settings,
  Database,
  LogOut,
  CheckCircle2,
  XCircle,
  Eye,
  EyeOff,
  Pencil,
  Trash2,
  FileSpreadsheet,
  School,
  Calendar,
  CreditCard,
  Upload,
  Download,
  RotateCcw,
  FileJson,
  Search,
  Volume2,
  VolumeX,
  QrCode,
  AlertCircle,
  Info,
  SwitchCamera,
  Clock,
} from "lucide-react";

/* ============================================================================
 * 0. UTILITAS MULTI-ENGINE DECODER BARCODE & QR + GENERATOR QR STANDAR ASLI
 * ========================================================================== */
const BARCODE_FORMATS = [
  "qr_code",
  "code_128",
  "code_39",
  "code_93",
  "ean_13",
  "ean_8",
  "upc_a",
  "upc_e",
  "codabar",
  "itf",
  "data_matrix",
  "aztec",
  "pdf417",
];

let qrLibLoaderPromise = null;
let jsQrLoaderPromise = null;
let zxingLoaderPromise = null;
let zxingLibraryLoaderPromise = null;

/**
 * Memuat library generator QR Code standar (`qrcode`) secara dinamis
 * agar kartu siswa menghasilkan QR Code asli yang terbaca kamera/scanner.
 */
function loadQrGenerator() {
  if (typeof window === "undefined") return Promise.resolve(null);
  if (window.__siabsenQrLib) return Promise.resolve(window.__siabsenQrLib);
  if (qrLibLoaderPromise) return qrLibLoaderPromise;

  qrLibLoaderPromise = (async () => {
    try {
      const mod = await import("https://esm.sh/qrcode@1.5.4");
      const api = mod?.default || mod;
      if (api && (typeof api.toDataURL === "function" || typeof api.toString === "function")) {
        window.__siabsenQrLib = api;
        return api;
      }
    } catch {
      // Lanjut ke CDN script fallback
    }
    return new Promise((resolve) => {
      try {
        const existing = document.querySelector('script[data-siabsen-qrcode="1"]');
        if (existing) {
          existing.addEventListener("load", () => resolve(window.QRCode || null), { once: true });
          existing.addEventListener("error", () => resolve(null), { once: true });
          return;
        }
        const script = document.createElement("script");
        script.src = "https://cdn.jsdelivr.net/npm/qrcode@1.5.4/build/qrcode.min.js";
        script.async = true;
        script.dataset.siabsenQrcode = "1";
        script.onload = () => {
          if (window.QRCode) window.__siabsenQrLib = window.QRCode;
          resolve(window.QRCode || null);
        };
        script.onerror = () => resolve(null);
        document.head.appendChild(script);
      } catch {
        resolve(null);
      }
    });
  })();
  return qrLibLoaderPromise;
}

function loadJsQrDecoder() {
  if (typeof window === "undefined") return Promise.resolve(null);
  if (typeof window.jsQR === "function") return Promise.resolve(window.jsQR);
  if (jsQrLoaderPromise) return jsQrLoaderPromise;

  jsQrLoaderPromise = (async () => {
    try {
      const mod = await import("https://esm.sh/jsqr@1.4.0");
      const fn = mod?.default || mod?.jsQR || window.jsQR;
      if (typeof fn === "function") {
        window.jsQR = fn;
        return fn;
      }
    } catch {
      // Lanjut ke script fallback
    }
    return new Promise((resolve) => {
      try {
        const existing = document.querySelector('script[data-siabsen-jsqr="1"]');
        if (existing) {
          existing.addEventListener("load", () => resolve(window.jsQR || null), { once: true });
          existing.addEventListener("error", () => resolve(null), { once: true });
          return;
        }
        const script = document.createElement("script");
        script.src = "https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.min.js";
        script.async = true;
        script.dataset.siabsenJsqr = "1";
        script.onload = () => resolve(typeof window.jsQR === "function" ? window.jsQR : null);
        script.onerror = () => resolve(null);
        document.head.appendChild(script);
      } catch {
        resolve(null);
      }
    });
  })();
  return jsQrLoaderPromise;
}

function loadZxingDecoder() {
  if (typeof window === "undefined") return Promise.resolve(null);
  if (window.__siabsenZxingReader) return Promise.resolve(window.__siabsenZxingReader);
  if (zxingLoaderPromise) return zxingLoaderPromise;

  zxingLoaderPromise = (async () => {
    try {
      const mod = await import("https://esm.sh/@zxing/browser@0.1.5");
      const ReaderCtor = mod?.BrowserMultiFormatReader;
      if (ReaderCtor) {
        const reader = new ReaderCtor();
        window.__siabsenZxingReader = reader;
        return { kind: "browser", reader };
      }
    } catch {
      // Lanjut ke @zxing/library
    }
    return null;
  })();
  return zxingLoaderPromise;
}

function loadZxingLibraryDecoder() {
  if (typeof window === "undefined") return Promise.resolve(null);
  if (window.__siabsenZxingLibReader) return Promise.resolve(window.__siabsenZxingLibReader);
  if (zxingLibraryLoaderPromise) return zxingLibraryLoaderPromise;

  zxingLibraryLoaderPromise = (async () => {
    try {
      const mod = await import("https://esm.sh/@zxing/library@0.21.3");
      const MultiFormatReader = mod?.MultiFormatReader;
      const DecodeHintType = mod?.DecodeHintType;
      const BarcodeFormat = mod?.BarcodeFormat;
      if (MultiFormatReader) {
        const reader = new MultiFormatReader();
        if (DecodeHintType && BarcodeFormat) {
          const hints = new Map();
          hints.set(DecodeHintType.TRY_HARDER, true);
          hints.set(DecodeHintType.POSSIBLE_FORMATS, [
            BarcodeFormat.QR_CODE,
            BarcodeFormat.CODE_128,
            BarcodeFormat.CODE_39,
            BarcodeFormat.CODE_93,
            BarcodeFormat.CODABAR,
            BarcodeFormat.EAN_13,
            BarcodeFormat.EAN_8,
            BarcodeFormat.UPC_A,
            BarcodeFormat.UPC_E,
            BarcodeFormat.ITF,
            BarcodeFormat.DATA_MATRIX,
            BarcodeFormat.AZTEC,
            BarcodeFormat.PDF_417,
          ]);
          reader.setHints(hints);
        }
        const wrapper = { kind: "library", reader, mod };
        window.__siabsenZxingLibReader = wrapper;
        return wrapper;
      }
    } catch {
      // Tidak tersedia
    }
    return null;
  })();
  return zxingLibraryLoaderPromise;
}

function extractCandidateTokensFromPayload(rawValue) {
  const raw = String(rawValue || "").trim();
  if (!raw) return [];
  const tokens = new Set([raw]);

  const prefixedMatch = raw.match(/(?:nisn|nis|rfid|kode|code|id)\s*[:=#-]\s*([a-zA-Z0-9._-]+)/i);
  if (prefixedMatch?.[1]) {
    tokens.add(prefixedMatch[1].trim());
  }

  if (raw.startsWith("{") && raw.endsWith("}")) {
    try {
      const obj = JSON.parse(raw);
      ["rfid", "nisn", "nis", "id", "code", "studentId"].forEach((k) => {
        if (obj?.[k]) tokens.add(String(obj[k]).trim());
      });
    } catch {
      // Abaikan JSON tidak valid
    }
  }

  if (/^https?:\/\//i.test(raw)) {
    try {
      const u = new URL(raw);
      ["nisn", "nis", "rfid", "id", "code"].forEach((k) => {
        const val = u.searchParams.get(k);
        if (val) tokens.add(val.trim());
      });
      const lastSeg = u.pathname.split("/").filter(Boolean).pop();
      if (lastSeg) tokens.add(lastSeg.trim());
    } catch {
      // Abaikan URL tidak valid
    }
  }

  raw.split(/[|,;\n\t]+/).forEach((part) => {
    const clean = part.trim();
    if (clean) tokens.add(clean);
  });

  Array.from(tokens).forEach((t) => {
    const digitsOnly = t.replace(/\D+/g, "");
    if (digitsOnly.length >= 4) tokens.add(digitsOnly);
  });

  return Array.from(tokens);
}

function findMatchingStudent(students, codeOrPayload) {
  const candidates = extractCandidateTokensFromPayload(codeOrPayload).map((t) => t.toLowerCase());
  const numericCandidates = new Set(
    candidates.map((c) => c.replace(/\D+/g, "")).filter((d) => d.length >= 4)
  );
  if (candidates.length === 0) return null;

  for (const field of ["rfid", "nisn", "nis", "id"]) {
    const exact = students.find((s) => {
      const val = String(s[field] || "").trim().toLowerCase();
      if (!val) return false;
      if (candidates.includes(val)) return true;
      const valDigits = val.replace(/\D+/g, "");
      return valDigits.length >= 4 && numericCandidates.has(valDigits);
    });
    if (exact) return exact;
  }

  const q = candidates[0];
  if (q.length >= 3) {
    return students.find((s) => String(s.name || "").toLowerCase().includes(q)) || null;
  }
  return null;
}

/**
 * Memproses frame kamera/gambar untuk multi-pass decoding.
 * Saat cropCenter=true, area yang dipotong berbentuk PERSEGI di tengah
 * agar selaras dengan kotak pemindai persegi (aspect-square) di UI.
 */
function buildProcessedCanvas(
  sourceEl,
  workCanvasRef,
  { cropCenter = false, mode = "normal", scaleFactor = 1 } = {}
) {
  const srcW = sourceEl.videoWidth || sourceEl.naturalWidth || sourceEl.width || 0;
  const srcH = sourceEl.videoHeight || sourceEl.naturalHeight || sourceEl.height || 0;
  if (!srcW || !srcH) return null;

  let sx = 0;
  let sy = 0;
  let sw = srcW;
  let sh = srcH;
  if (cropCenter) {
    const side = Math.round(Math.min(srcW, srcH) * 0.72);
    sw = side;
    sh = side;
    sx = Math.round((srcW - sw) / 2);
    sy = Math.round((srcH - sh) / 2);
  }

  const maxDim = 1280;
  const baseScale = Math.min(2, Math.max(0.5, scaleFactor) * Math.min(1.5, maxDim / Math.max(sw, sh)));
  const outW = Math.max(1, Math.round(sw * baseScale));
  const outH = Math.max(1, Math.round(sh * baseScale));

  const canvas = workCanvasRef.current || document.createElement("canvas");
  workCanvasRef.current = canvas;
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;

  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(sourceEl, sx, sy, sw, sh, 0, 0, outW, outH);

  if (mode === "contrast") {
    const imgData = ctx.getImageData(0, 0, outW, outH);
    const data = imgData.data;
    const contrast = 1.55;
    const intercept = 128 * (1 - contrast);
    for (let i = 0; i < data.length; i += 4) {
      const gray = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
      const val = Math.max(0, Math.min(255, gray * contrast + intercept));
      data[i] = val;
      data[i + 1] = val;
      data[i + 2] = val;
    }
    ctx.putImageData(imgData, 0, 0);
  }

  return canvas;
}

async function decodeBarcodeFromCanvasOrImage(sourceEl, workCanvasRef, nativeDetectorRef) {
  const passes = [
    { cropCenter: true, mode: "normal", scaleFactor: 1.35 },
    { cropCenter: false, mode: "normal", scaleFactor: 1.0 },
    { cropCenter: true, mode: "contrast", scaleFactor: 1.75 },
  ];

  // Engine 1: Native BarcodeDetector
  try {
    if (typeof window !== "undefined" && "BarcodeDetector" in window) {
      if (!nativeDetectorRef.current) {
        let supported = BARCODE_FORMATS;
        if (typeof window.BarcodeDetector.getSupportedFormats === "function") {
          const avail = await window.BarcodeDetector.getSupportedFormats();
          if (Array.isArray(avail) && avail.length > 0) supported = avail;
        }
        nativeDetectorRef.current = new window.BarcodeDetector({ formats: supported });
      }
      const directDetected = await nativeDetectorRef.current.detect(sourceEl);
      if (Array.isArray(directDetected) && directDetected.length > 0 && directDetected[0]?.rawValue) {
        return {
          rawValue: String(directDetected[0].rawValue).trim(),
          format: directDetected[0].format || "barcode",
          engine: "BarcodeDetector",
        };
      }
      for (const pass of passes) {
        const c = buildProcessedCanvas(sourceEl, workCanvasRef, pass);
        if (!c) continue;
        const det = await nativeDetectorRef.current.detect(c);
        if (Array.isArray(det) && det.length > 0 && det[0]?.rawValue) {
          return {
            rawValue: String(det[0].rawValue).trim(),
            format: det[0].format || "barcode",
            engine: `BarcodeDetector(${pass.mode})`,
          };
        }
      }
    }
  } catch {
    // Lanjut ke fallback JS
  }

  // Engine 2: jsQR
  try {
    const jsQR = await loadJsQrDecoder();
    if (jsQR) {
      for (const pass of [passes[0], passes[1], passes[2]]) {
        const c = buildProcessedCanvas(sourceEl, workCanvasRef, pass);
        if (!c) continue;
        const ctx = c.getContext("2d", { willReadFrequently: true });
        if (!ctx) continue;
        const imageData = ctx.getImageData(0, 0, c.width, c.height);
        const qrResult = jsQR(imageData.data, imageData.width, imageData.height, {
          inversionAttempts: "attemptBoth",
        });
        if (qrResult?.data) {
          return {
            rawValue: String(qrResult.data).trim(),
            format: "qr_code",
            engine: `jsQR(${pass.mode})`,
          };
        }
      }
    }
  } catch {
    // Lanjut ke ZXing
  }

  // Engine 3: @zxing/browser
  try {
    const zxingBrowser = await loadZxingDecoder();
    if (zxingBrowser?.reader) {
      for (const pass of [passes[0], passes[2]]) {
        const c = buildProcessedCanvas(sourceEl, workCanvasRef, pass);
        if (!c) continue;
        const dataUrl = c.toDataURL("image/png");
        const res = await zxingBrowser.reader.decodeFromImageUrl(dataUrl);
        const text = res?.getText?.() || res?.text || "";
        if (text) {
          return {
            rawValue: String(text).trim(),
            format: res?.getBarcodeFormat?.()?.toString?.() || "barcode_1d",
            engine: "ZXing-Browser",
          };
        }
      }
    }
  } catch {
    // Lanjut ke @zxing/library
  }

  // Engine 4: @zxing/library
  try {
    const zxingLib = await loadZxingLibraryDecoder();
    if (zxingLib?.reader && zxingLib?.mod) {
      const { HTMLCanvasElementLuminanceSource, BinaryBitmap, HybridBinarizer } = zxingLib.mod;
      for (const pass of [passes[0], passes[2], passes[1]]) {
        const c = buildProcessedCanvas(sourceEl, workCanvasRef, pass);
        if (!c) continue;
        const source = new HTMLCanvasElementLuminanceSource(c);
        const bitmap = new BinaryBitmap(new HybridBinarizer(source));
        const res = zxingLib.reader.decode(bitmap);
        const text = res?.getText?.() || "";
        if (text) {
          return {
            rawValue: String(text).trim(),
            format: res?.getBarcodeFormat?.()?.toString?.() || "barcode_1d",
            engine: "ZXing-Lib",
          };
        }
      }
    }
  } catch {
    // Tidak terdeteksi pada frame ini
  }

  return null;
}

/* ============================================================================
 * 1. KONFIGURASI & DATA BAWAAN
 * ========================================================================== */
const APP_CONFIG = {
  storageKey: "siabsen_sdn1_banjarwangunan_v3",
  defaultPeriod: "2026/2027-Ganjil",
  defaultPassword: "123456",
  backupFilename: "backup_sdn1_banjarwangunan_2026-12-30.xsp",
  statusOptions: ["Hadir", "Terlambat", "Sakit", "Izin", "Alfa"],
  holidayTypes: [
    "Hari Libur Nasional",
    "Libur Keagamaan",
    "Libur Semester",
    "Libur Cuti Bersama",
  ],
  monthsId: [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember",
  ],
  allClasses: [
    "Kelas 1A", "Kelas 1B", "Kelas 1C", "Kelas 1D",
    "Kelas 2A", "Kelas 2B", "Kelas 2C", "Kelas 2D",
    "Kelas 3A", "Kelas 3B", "Kelas 3C", "Kelas 3D",
    "Kelas 4A", "Kelas 4B", "Kelas 4C", "Kelas 4D",
    "Kelas 5A", "Kelas 5B", "Kelas 5C", "Kelas 5D",
    "Kelas 6A", "Kelas 6B", "Kelas 6C", "Kelas 6D",
  ],
};

const STATUS_STYLE = {
  Hadir: "bg-emerald-100 text-emerald-800 border-emerald-200",
  Terlambat: "bg-amber-100 text-amber-800 border-amber-200",
  Sakit: "bg-sky-100 text-sky-800 border-sky-200",
  Izin: "bg-indigo-100 text-indigo-800 border-indigo-200",
  Alfa: "bg-rose-100 text-rose-800 border-rose-200",
};

const STATUS_COLORS_HEX = {
  Hadir: "#059669",
  Terlambat: "#d97706",
  Sakit: "#0284c7",
  Izin: "#4f46e5",
  Alfa: "#e11d48",
};

const CLASS_COLORS_HEX = [
  "#059669",
  "#0284c7",
  "#4f46e5",
  "#d97706",
  "#0d9488",
  "#7c3aed",
  "#db2777",
  "#ea580c",
];

const EMPTY_STUDENT_FORM = {
  nis: "",
  name: "",
  nisn: "",
  rfid: "",
  gender: "L",
  birthPlace: "Cirebon",
  birthDate: "2018-01-01",
  className: "Kelas 1A",
  parentPhone: "",
};

const EMPTY_HOLIDAY_FORM = {
  startDate: "",
  endDate: "",
  name: "",
  type: "Hari Libur Nasional",
  period: APP_CONFIG.defaultPeriod,
};

const DEFAULT_BACKUP_DATA = {
  meta: {
    app: "SiAbsen Digital",
    version: "3.5.0",
    format: "xsp",
    exported_at: "2026-12-30T08:00:00.000Z",
    source: APP_CONFIG.backupFilename,
  },
  school: {
    name: "SD Negeri 1 Banjarwangunan",
    npsn: "20214501",
    district: "Kecamatan Mundu",
    regency: "Kabupaten Cirebon",
    province: "Jawa Barat",
    postalCode: "45173",
    address:
      "Jl. Raya Banjarwangunan No. 12, Kecamatan Mundu, Kabupaten Cirebon, Provinsi Jawa Barat 45173",
    kopText:
      "PEMERINTAH KABUPATEN CIREBON\nDINAS PENDIDIKAN\nSD NEGERI 1 BANJARWANGUNAN\nJl. Raya Banjarwangunan No. 12, Kec. Mundu, Kab. Cirebon, Prov. Jawa Barat Kode Pos 45173",
    principal: "H. Ahmad Fauzi, S.Pd., M.Pd.",
    principalNip: "19690412 199403 1 007",
    operator: "Rina Marlina, S.Kom.",
    lateThreshold: "07:15",
    schoolStart: "07:00",
    schoolEnd: "13:30",
    principalSig: "",
    schoolStamp: "",
    pemdaLogo: "",
    schoolLogo: "",
  },
  classSchedules: [
    { id: "SCH-K1", className: "Kelas 1", day: "Senin-Kamis & Sabtu", timeIn: "07:00", timeOut: "09:30", lateThreshold: "07:15", timeOutMax: "10:30" },
    { id: "SCH-K1-FRI", className: "Kelas 1", day: "Jumat", timeIn: "07:00", timeOut: "09:00", lateThreshold: "07:15", timeOutMax: "10:00" },
    { id: "SCH-K2", className: "Kelas 2", day: "Senin-Kamis & Sabtu", timeIn: "09:30", timeOut: "12:15", lateThreshold: "09:45", timeOutMax: "13:15" },
    { id: "SCH-K2-FRI", className: "Kelas 2", day: "Jumat", timeIn: "09:30", timeOut: "11:00", lateThreshold: "09:45", timeOutMax: "12:00" },
    { id: "SCH-K36", className: "Kelas 3–6", day: "Senin-Kamis & Sabtu", timeIn: "07:00", timeOut: "13:00", lateThreshold: "07:15", timeOutMax: "14:00" },
    { id: "SCH-K36-FRI", className: "Kelas 3–6", day: "Jumat", timeIn: "07:00", timeOut: "11:00", lateThreshold: "07:15", timeOutMax: "12:00" },
  ],
  academicPeriods: [
    { id: "2026/2027-Ganjil", year: "2026/2027", semester: "Ganjil", active: true },
    { id: "2026/2027-Genap", year: "2026/2027", semester: "Genap", active: false },
    { id: "2025/2026-Genap", year: "2025/2026", semester: "Genap", active: false },
    { id: "2025/2026-Ganjil", year: "2025/2026", semester: "Ganjil", active: false },
  ],
  users: [
    { id: "USR-01", nip: "198001012005011001", name: "Operator Sekolah", username: "Administrator", password: APP_CONFIG.defaultPassword, role: "admin", classAssigned: "Semua Kelas", signature: "" },
    { id: "USR-05", nip: "196904121994031007", name: "H. Ahmad Fauzi, S.Pd., M.Pd.", username: "kepsek", password: APP_CONFIG.defaultPassword, role: "kepsek", classAssigned: "Semua Kelas", signature: "" },
    { id: "USR-02", nip: "198705122012022003", name: "Ibu Siti Aminah, S.Pd.", username: "guru1", password: APP_CONFIG.defaultPassword, role: "guru", classAssigned: "Kelas 1A", signature: "" },
    { id: "USR-03", nip: "199003182015031002", name: "Bapak Dedi Kurniawan, S.Pd.", username: "guru2", password: APP_CONFIG.defaultPassword, role: "guru", classAssigned: "Guru Mata Pelajaran Agama", signature: "" },
    { id: "USR-04", nip: "199208222018041004", name: "Bapak Hendra Wijaya, S.Pd.", username: "guru3", password: APP_CONFIG.defaultPassword, role: "guru", classAssigned: "Guru Mata Pelajaran Olahraga", signature: "" },
  ],
  holidays: [
    { id: "H-1", period: "2026/2027-Ganjil", year: "2026/2027", semester: "Ganjil", startDate: "2026-12-25", endDate: "2026-12-25", name: "Hari Raya Natal", type: "Libur Keagamaan" },
    { id: "H-2", period: "2026/2027-Genap", year: "2026/2027", semester: "Genap", startDate: "2027-01-01", endDate: "2027-01-01", name: "Tahun Baru Masehi 2027", type: "Hari Libur Nasional" },
    { id: "H-3", period: "2026/2027-Genap", year: "2026/2027", semester: "Genap", startDate: "2027-03-18", endDate: "2027-03-22", name: "Cuti Bersama & Idul Fitri 1448 H", type: "Libur Cuti Bersama" },
  ],
  students: [
    { id: "STD-001", nis: "1001", nisn: "0154829101", rfid: "0154829101", name: "Aditya Pratama", gender: "L", birthPlace: "Cirebon", birthDate: "2019-05-14", className: "Kelas 1A", parentPhone: "081223344551", photo: "" },
    { id: "STD-002", nis: "1002", nisn: "0154829102", rfid: "0154829102", name: "Aisyah Putri Maharani", gender: "P", birthPlace: "Cirebon", birthDate: "2019-08-21", className: "Kelas 1A", parentPhone: "081223344552", photo: "" },
    { id: "STD-003", nis: "1003", nisn: "0144829103", rfid: "0144829103", name: "Bagas Saputra", gender: "L", birthPlace: "Mundu", birthDate: "2018-03-10", className: "Kelas 2A", parentPhone: "081223344553", photo: "" },
    { id: "STD-004", nis: "1004", nisn: "0144829104", rfid: "0144829104", name: "Citra Dewi Lestari", gender: "P", birthPlace: "Cirebon", birthDate: "2018-11-02", className: "Kelas 2A", parentPhone: "081223344554", photo: "" },
    { id: "STD-005", nis: "1005", nisn: "0134829105", rfid: "0134829105", name: "Dimas Ramadhan", gender: "L", birthPlace: "Cirebon", birthDate: "2017-06-19", className: "Kelas 3A", parentPhone: "081223344555", photo: "" },
    { id: "STD-006", nis: "1006", nisn: "0134829106", rfid: "0134829106", name: "Eka Nurhaliza", gender: "P", birthPlace: "Kuningan", birthDate: "2017-09-27", className: "Kelas 3A", parentPhone: "081223344556", photo: "" },
    { id: "STD-007", nis: "1007", nisn: "0124829107", rfid: "0124829107", name: "Fajar Hidayat", gender: "L", birthPlace: "Cirebon", birthDate: "2016-01-15", className: "Kelas 4A", parentPhone: "081223344557", photo: "" },
    { id: "STD-008", nis: "1008", nisn: "0124829108", rfid: "0124829108", name: "Gita Savitri", gender: "P", birthPlace: "Cirebon", birthDate: "2016-04-08", className: "Kelas 4A", parentPhone: "081223344558", photo: "" },
    { id: "STD-009", nis: "1009", nisn: "0114829109", rfid: "0114829109", name: "Hendra Wijaya", gender: "L", birthPlace: "Indramayu", birthDate: "2015-07-30", className: "Kelas 5A", parentPhone: "081223344559", photo: "" },
    { id: "STD-010", nis: "1010", nisn: "0114829110", rfid: "0114829110", name: "Indah Permatasari", gender: "P", birthPlace: "Cirebon", birthDate: "2015-12-12", className: "Kelas 5A", parentPhone: "081223344560", photo: "" },
    { id: "STD-011", nis: "1011", nisn: "0104829111", rfid: "0104829111", name: "Joko Susilo", gender: "L", birthPlace: "Cirebon", birthDate: "2014-02-25", className: "Kelas 6A", parentPhone: "081223344561", photo: "" },
    { id: "STD-012", nis: "1012", nisn: "0104829112", rfid: "0104829112", name: "Kirana Larasati", gender: "P", birthPlace: "Cirebon", birthDate: "2014-10-05", className: "Kelas 6A", parentPhone: "081223344562", photo: "" },
  ],
  attendance: [
    { id: "ATT-1", studentId: "STD-001", date: "2026-12-30", timeIn: "06:58", timeOut: "13:32", time: "06:58", status: "Hadir", period: "2026/2027-Ganjil", method: "RFID" },
    { id: "ATT-2", studentId: "STD-002", date: "2026-12-30", timeIn: "07:05", timeOut: "-", time: "07:05", status: "Hadir", period: "2026/2027-Ganjil", method: "QR" },
    { id: "ATT-3", studentId: "STD-003", date: "2026-12-30", timeIn: "07:22", timeOut: "-", time: "07:22", status: "Terlambat", period: "2026/2027-Ganjil", method: "RFID" },
    { id: "ATT-4", studentId: "STD-004", date: "2026-12-30", timeIn: "-", timeOut: "-", time: "-", status: "Sakit", period: "2026/2027-Ganjil", method: "Manual" },
    { id: "ATT-5", studentId: "STD-005", date: "2026-12-30", timeIn: "06:55", timeOut: "13:35", time: "06:55", status: "Hadir", period: "2026/2027-Ganjil", method: "RFID" },
    { id: "ATT-6", studentId: "STD-006", date: "2026-12-30", timeIn: "-", timeOut: "-", time: "-", status: "Izin", period: "2026/2027-Ganjil", method: "Manual" },
    { id: "ATT-7", studentId: "STD-007", date: "2026-12-30", timeIn: "-", timeOut: "-", time: "-", status: "Alfa", period: "2026/2027-Ganjil", method: "Manual" },
    { id: "ATT-8", studentId: "STD-008", date: "2026-12-30", timeIn: "07:01", timeOut: "-", time: "07:01", status: "Hadir", period: "2026/2027-Ganjil", method: "QR" },
  ],
};

/* ============================================================================
 * 2. UTILITAS (TANGGAL, JAM 24 JAM WIB, AUDIO & TTS, EXCEL XML, HAK AKSES)
 * ========================================================================== */
function isAdminOrKepsekUser(user) {
  if (!user) return false;
  const role = String(user.role || "").toLowerCase();
  return role === "admin" || role === "kepsek" || role === "kepala_sekolah";
}

function formatTanggalIndonesia(dateStr) {
  if (!dateStr) return "-";
  const parts = String(dateStr).trim().split("-");
  if (parts.length !== 3) return String(dateStr);
  const year = Number(parts[0]);
  const monthIdx = Number(parts[1]) - 1;
  const day = String(parts[2]).padStart(2, "0");
  if (!Number.isFinite(year) || monthIdx < 0 || monthIdx > 11) return String(dateStr);
  return `${day} ${APP_CONFIG.monthsId[monthIdx]} ${year}`;
}

function getLastDayOfMonthIso(ymStr) {
  if (!ymStr || !/^\d{4}-\d{2}$/.test(String(ymStr).trim())) return "";
  const [y, m] = String(ymStr).trim().split("-").map(Number);
  if (!Number.isFinite(y) || !Number.isFinite(m) || m < 1 || m > 12) return "";
  const lastDate = new Date(y, m, 0);
  const yy = lastDate.getFullYear();
  const mm = String(lastDate.getMonth() + 1).padStart(2, "0");
  const dd = String(lastDate.getDate()).padStart(2, "0");
  return `${yy}-${mm}-${dd}`;
}

function formatTempatTanggalLahir(place, dateStr) {
  const p = (place || "Cirebon").trim();
  const d = formatTanggalIndonesia(dateStr);
  return d === "-" ? p : `${p}, ${d}`;
}

function formatBulanTahunIndonesia(ymStr) {
  if (!ymStr) return "-";
  const parts = String(ymStr).trim().split("-");
  if (parts.length !== 2) return String(ymStr);
  const year = Number(parts[0]);
  const monthIdx = Number(parts[1]) - 1;
  if (!Number.isFinite(year) || monthIdx < 0 || monthIdx > 11) return String(ymStr);
  return `${APP_CONFIG.monthsId[monthIdx]} ${year}`;
}

function parseIndonesianOrIsoDate(dateStr) {
  if (!dateStr) return "";
  const raw = String(dateStr).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw;
  const match = raw.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  if (match) {
    return `${match[3]}-${match[2].padStart(2, "0")}-${match[1].padStart(2, "0")}`;
  }
  return raw;
}

function formatJam24Indonesia(timeStr) {
  const raw = String(timeStr || "").trim();
  if (!raw) return "00.00";
  const match = raw.match(/^(\d{1,2})[:.](\d{1,2})/);
  if (!match) return raw;
  const hh = Math.min(23, Math.max(0, Number(match[1])));
  const mm = Math.min(59, Math.max(0, Number(match[2])));
  if (!Number.isFinite(hh) || !Number.isFinite(mm)) return raw;
  return `${String(hh).padStart(2, "0")}.${String(mm).padStart(2, "0")}`;
}

function timeToMinutes(timeStr) {
  const raw = String(timeStr || "").trim();
  const match = raw.match(/^(\d{1,2})[:.](\d{1,2})/);
  if (!match) return null;
  const hh = Number(match[1]);
  const mm = Number(match[2]);
  if (!Number.isFinite(hh) || !Number.isFinite(mm)) return null;
  return hh * 60 + mm;
}

function getStudentScheduleForToday(className, classSchedules, schoolFallback) {
  const cls = String(className || "").toLowerCase();
  let group = "Kelas 3–6";
  if (cls.includes("1")) group = "Kelas 1";
  else if (cls.includes("2")) group = "Kelas 2";

  const isFriday = new Date().getDay() === 5;
  const list = Array.isArray(classSchedules) ? classSchedules : [];
  const matched =
    list.find((s) => s.className === group && (isFriday ? s.day === "Jumat" : s.day !== "Jumat")) ||
    list.find((s) => s.className === group);

  return {
    group,
    isFriday,
    timeIn: matched?.timeIn || schoolFallback?.schoolStart || "07:00",
    timeOut: matched?.timeOut || schoolFallback?.schoolEnd || "13:00",
    lateThreshold: matched?.lateThreshold || schoolFallback?.lateThreshold || "07:15",
    timeOutMax: matched?.timeOutMax || "14:00",
  };
}

function normalizeJam24Input(inputStr) {
  const cleaned = String(inputStr || "")
    .replace(/[^\d:.]/g, "")
    .trim();
  if (!cleaned) return "";

  let hhStr = "";
  let mmStr = "00";
  if (cleaned.includes(".") || cleaned.includes(":")) {
    const [hPart, mPart = "00"] = cleaned.split(/[:.]/);
    hhStr = hPart.slice(0, 2);
    mmStr = mPart.padEnd(2, "0").slice(0, 2);
  } else if (cleaned.length <= 2) {
    hhStr = cleaned;
    mmStr = "00";
  } else {
    hhStr = cleaned.slice(0, cleaned.length - 2);
    mmStr = cleaned.slice(-2);
  }

  const hh = Number(hhStr);
  const mm = Number(mmStr);
  if (!Number.isFinite(hh) || !Number.isFinite(mm)) return null;
  if (hh < 0 || hh > 23 || mm < 0 || mm > 59) return null;
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

function Time24IdInput({ value, onChange, onInvalid, ariaLabel }) {
  const [draft, setDraft] = useState(() => formatJam24Indonesia(value));

  useEffect(() => {
    setDraft(formatJam24Indonesia(value));
  }, [value]);

  const commitValue = (rawVal) => {
    const normalized = normalizeJam24Input(rawVal);
    if (!normalized) {
      setDraft(formatJam24Indonesia(value));
      if (onInvalid) onInvalid("Gunakan format 24 jam WIB (00.00 s/d 23.59), contoh: 13.00.");
      return;
    }
    setDraft(formatJam24Indonesia(normalized));
    if (normalized !== value) {
      onChange(normalized);
    }
  };

  return (
    <div className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-2 py-1 focus-within:border-emerald-600 focus-within:ring-1 focus-within:ring-emerald-600">
      <input
        type="text"
        inputMode="numeric"
        aria-label={ariaLabel}
        value={draft}
        placeholder="07.00"
        maxLength={5}
        onChange={(e) => {
          const next = e.target.value.replace(/[^0-9.:]/g, "");
          setDraft(next);
          const normalized = normalizeJam24Input(next);
          if (normalized && next.length === 5) {
            onChange(normalized);
          }
        }}
        onBlur={(e) => commitValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            commitValue(e.currentTarget.value);
          }
        }}
        className="w-14 bg-transparent text-xs font-mono font-semibold text-slate-900 focus:outline-none text-center"
      />
      <span className="ml-1 text-[10px] font-bold text-slate-500 select-none">WIB</span>
    </div>
  );
}

function escapeExcelXml(val) {
  return String(val ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function downloadExcelXml(filename, sheetName, rows) {
  const xml = `<?xml version="1.0"?>
    <Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
      <Worksheet ss:Name="${escapeExcelXml(sheetName)}">
        <Table>
          ${rows
            .map(
              (r) =>
                `<Row>${r
                  .map((c) => `<Cell><Data ss:Type="String">${escapeExcelXml(c)}</Data></Cell>`)
                  .join("")}</Row>`
            )
            .join("")}
        </Table>
      </Worksheet>
    </Workbook>`;
  const blob = new Blob([xml], { type: "application/vnd.ms-excel;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function downloadStyledReportExcel({
  filename,
  sheetName,
  kopText,
  title,
  subtitle,
  headers,
  rows,
  signLeft,
  signRight,
  chartRows = null,
}) {
  const colCount = Math.max(1, headers.length);
  const mergeLast = colCount - 1;
  const kopLines = String(kopText || "")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  const styledHeaderCells = headers
    .map((h) => `<Cell ss:StyleID="TblHeader"><Data ss:Type="String">${escapeExcelXml(h)}</Data></Cell>`)
    .join("");

  const styledDataRows = rows
    .map((r, rIdx) => {
      const styleId = rIdx % 2 === 0 ? "TblCell" : "TblCellAlt";
      return `<Row>${r
        .map((val, cIdx) => {
          const isNumeric =
            typeof val === "number" ||
            (/^\d+(\.\d+)?%?$/.test(String(val || "").trim()) && cIdx >= colCount - 6);
          const cellStyle = isNumeric ? `${styleId}Center` : styleId;
          const type = typeof val === "number" ? "Number" : "String";
          return `<Cell ss:StyleID="${cellStyle}"><Data ss:Type="${type}">${escapeExcelXml(val)}</Data></Cell>`;
        })
        .join("")}</Row>`;
    })
    .join("");

  const chartSectionXml =
    Array.isArray(chartRows) && chartRows.length > 0
      ? `
        <Row ss:Height="14" />
        <Row ss:Height="24">
          <Cell ss:MergeAcross="${mergeLast}" ss:StyleID="SectionTitle"><Data ss:Type="String">VISUALISASI GRAFIK KEHADIRAN (BATANG &amp; PERSENTASE)</Data></Cell>
        </Row>
        <Row ss:Height="26">
          <Cell ss:MergeAcross="2" ss:StyleID="TblHeader"><Data ss:Type="String">Kategori / Kelas</Data></Cell>
          <Cell ss:StyleID="TblHeader"><Data ss:Type="String">Jumlah</Data></Cell>
          <Cell ss:StyleID="TblHeader"><Data ss:Type="String">Porsi (%)</Data></Cell>
          <Cell ss:MergeAcross="${Math.max(0, colCount - 6)}" ss:StyleID="TblHeader"><Data ss:Type="String">Grafik Batang Excel (Skala 0-100%)</Data></Cell>
        </Row>
        ${chartRows
          .map((item) => {
            const pctNum = Number(item.pctNum || 0);
            const blocks = Math.max(1, Math.round(pctNum / 4));
            const barStr = Number(item.value || 0) > 0 ? "█".repeat(Math.min(25, blocks)) : "-";
            const hex = String(item.color || "#059669").replace("#", "").toUpperCase();
            return `<Row ss:Height="22">
              <Cell ss:MergeAcross="2" ss:StyleID="TblCell"><Data ss:Type="String">${escapeExcelXml(item.label)}</Data></Cell>
              <Cell ss:StyleID="TblCellCenter"><Data ss:Type="Number">${Number(item.value || 0)}</Data></Cell>
              <Cell ss:StyleID="TblCellCenter"><Data ss:Type="String">${escapeExcelXml(`${pctNum.toFixed(1)}%`)}</Data></Cell>
              <Cell ss:MergeAcross="${Math.max(0, colCount - 6)}" ss:StyleID="BarCell_${hex}"><Data ss:Type="String">${escapeExcelXml(barStr)}</Data></Cell>
            </Row>`;
          })
          .join("")}
      `
      : "";

  const leftColSpan = Math.max(1, Math.floor(colCount / 2));
  const rightColSpan = Math.max(1, colCount - leftColSpan);
  const rightStartIdx = leftColSpan + 1;

  const uniqueBarHexes = Array.from(
    new Set(
      (chartRows || []).map((item) => String(item.color || "#059669").replace("#", "").toUpperCase())
    )
  );
  const dynamicBarStylesXml = uniqueBarHexes
    .map(
      (hex) => `
    <Style ss:ID="BarCell_${hex}">
      <Font ss:FontName="Calibri" ss:Size="11" ss:Bold="1" ss:Color="#${hex}"/>
      <Interior ss:Color="#F8FAFC" ss:Pattern="Solid"/>
      <Alignment ss:Horizontal="Left" ss:Vertical="Center"/>
      <Borders>
        <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>
        <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>
        <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>
        <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>
      </Borders>
    </Style>`
    )
    .join("");

  const xml = `<?xml version="1.0"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
  xmlns:o="urn:schemas-microsoft-com:office:office"
  xmlns:x="urn:schemas-microsoft-com:office:excel"
  xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
  <Styles>
    <Style ss:ID="Default" ss:Name="Normal">
      <Font ss:FontName="Calibri" ss:Size="10" ss:Color="#0F172A"/>
    </Style>
    ${dynamicBarStylesXml}
    <Style ss:ID="KopText">
      <Font ss:FontName="Calibri" ss:Size="11" ss:Bold="1" ss:Color="#0F172A"/>
      <Alignment ss:Horizontal="Center" ss:Vertical="Center" ss:WrapText="1"/>
    </Style>
    <Style ss:ID="KopBorder">
      <Font ss:FontName="Calibri" ss:Size="10" ss:Bold="1" ss:Color="#0F172A"/>
      <Alignment ss:Horizontal="Center" ss:Vertical="Center" ss:WrapText="1"/>
      <Borders>
        <Border ss:Position="Bottom" ss:LineStyle="Double" ss:Weight="3" ss:Color="#0F172A"/>
      </Borders>
    </Style>
    <Style ss:ID="Title">
      <Font ss:FontName="Calibri" ss:Size="13" ss:Bold="1" ss:Color="#065F46"/>
      <Alignment ss:Horizontal="Center" ss:Vertical="Center"/>
    </Style>
    <Style ss:ID="Subtitle">
      <Font ss:FontName="Calibri" ss:Size="10" ss:Italic="1" ss:Color="#475569"/>
      <Alignment ss:Horizontal="Center" ss:Vertical="Center"/>
    </Style>
    <Style ss:ID="SectionTitle">
      <Font ss:FontName="Calibri" ss:Size="10" ss:Bold="1" ss:Color="#FFFFFF"/>
      <Interior ss:Color="#1E3A8A" ss:Pattern="Solid"/>
      <Alignment ss:Horizontal="Left" ss:Vertical="Center"/>
    </Style>
    <Style ss:ID="TblHeader">
      <Font ss:FontName="Calibri" ss:Size="10" ss:Bold="1" ss:Color="#FFFFFF"/>
      <Interior ss:Color="#047857" ss:Pattern="Solid"/>
      <Alignment ss:Horizontal="Center" ss:Vertical="Center" ss:WrapText="1"/>
      <Borders>
        <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#0F172A"/>
        <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#0F172A"/>
        <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#0F172A"/>
        <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#0F172A"/>
      </Borders>
    </Style>
    <Style ss:ID="TblCell">
      <Font ss:FontName="Calibri" ss:Size="10" ss:Color="#0F172A"/>
      <Interior ss:Color="#FFFFFF" ss:Pattern="Solid"/>
      <Alignment ss:Horizontal="Left" ss:Vertical="Center" ss:WrapText="1"/>
      <Borders>
        <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>
        <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>
        <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>
        <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>
      </Borders>
    </Style>
    <Style ss:ID="TblCellCenter">
      <Font ss:FontName="Calibri" ss:Size="10" ss:Color="#0F172A"/>
      <Interior ss:Color="#FFFFFF" ss:Pattern="Solid"/>
      <Alignment ss:Horizontal="Center" ss:Vertical="Center"/>
      <Borders>
        <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>
        <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>
        <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>
        <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>
      </Borders>
    </Style>
    <Style ss:ID="TblCellAlt">
      <Font ss:FontName="Calibri" ss:Size="10" ss:Color="#0F172A"/>
      <Interior ss:Color="#F8FAFC" ss:Pattern="Solid"/>
      <Alignment ss:Horizontal="Left" ss:Vertical="Center" ss:WrapText="1"/>
      <Borders>
        <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>
        <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>
        <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>
        <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>
      </Borders>
    </Style>
    <Style ss:ID="SignText">
      <Font ss:FontName="Calibri" ss:Size="10" ss:Color="#0F172A"/>
      <Alignment ss:Horizontal="Center" ss:Vertical="Center" ss:WrapText="1"/>
    </Style>
    <Style ss:ID="SignName">
      <Font ss:FontName="Calibri" ss:Size="10" ss:Bold="1" ss:Underline="Single" ss:Color="#0F172A"/>
      <Alignment ss:Horizontal="Center" ss:Vertical="Center"/>
    </Style>
  </Styles>
  <Worksheet ss:Name="${escapeExcelXml(sheetName)}">
    <Table ss:DefaultColumnWidth="95">
      <Column ss:Width="150"/>
      <Column ss:Width="90"/>
      <Column ss:Width="95"/>
      <Column ss:Width="260"/>
      ${kopLines
        .map((line, idx) => {
          const isLast = idx === kopLines.length - 1;
          return `<Row ss:Height="18"><Cell ss:MergeAcross="${mergeLast}" ss:StyleID="${isLast ? "KopBorder" : "KopText"}"><Data ss:Type="String">${escapeExcelXml(line)}</Data></Cell></Row>`;
        })
        .join("")}
      <Row ss:Height="10" />
      <Row ss:Height="22"><Cell ss:MergeAcross="${mergeLast}" ss:StyleID="Title"><Data ss:Type="String">${escapeExcelXml(title)}</Data></Cell></Row>
      <Row ss:Height="18"><Cell ss:MergeAcross="${mergeLast}" ss:StyleID="Subtitle"><Data ss:Type="String">${escapeExcelXml(subtitle)}</Data></Cell></Row>
      <Row ss:Height="10" />
      <Row ss:Height="26">${styledHeaderCells}</Row>
      ${styledDataRows}
      ${chartSectionXml}
      <Row ss:Height="18" />
      <Row ss:Height="18">
        <Cell ss:MergeAcross="${Math.max(0, leftColSpan - 1)}" ss:StyleID="SignText"><Data ss:Type="String">Mengetahui,</Data></Cell>
        <Cell ss:Index="${rightStartIdx}" ss:MergeAcross="${Math.max(0, rightColSpan - 1)}" ss:StyleID="SignText"><Data ss:Type="String">${escapeExcelXml(signRight?.placeDate || "")}</Data></Cell>
      </Row>
      <Row ss:Height="18">
        <Cell ss:MergeAcross="${Math.max(0, leftColSpan - 1)}" ss:StyleID="SignText"><Data ss:Type="String">Kepala Sekolah</Data></Cell>
        <Cell ss:Index="${rightStartIdx}" ss:MergeAcross="${Math.max(0, rightColSpan - 1)}" ss:StyleID="SignText"><Data ss:Type="String">${escapeExcelXml(signRight?.roleLabel || "Wali Kelas")}</Data></Cell>
      </Row>
      <Row ss:Height="44" />
      <Row ss:Height="18">
        <Cell ss:MergeAcross="${Math.max(0, leftColSpan - 1)}" ss:StyleID="SignName"><Data ss:Type="String">${escapeExcelXml(signLeft?.name || "")}</Data></Cell>
        <Cell ss:Index="${rightStartIdx}" ss:MergeAcross="${Math.max(0, rightColSpan - 1)}" ss:StyleID="SignName"><Data ss:Type="String">${escapeExcelXml(signRight?.name || "")}</Data></Cell>
      </Row>
      <Row ss:Height="18">
        <Cell ss:MergeAcross="${Math.max(0, leftColSpan - 1)}" ss:StyleID="SignText"><Data ss:Type="String">${signLeft?.nip ? `NIP. ${escapeExcelXml(signLeft.nip)}` : ""}</Data></Cell>
        <Cell ss:Index="${rightStartIdx}" ss:MergeAcross="${Math.max(0, rightColSpan - 1)}" ss:StyleID="SignText"><Data ss:Type="String">${signRight?.nip ? `NIP. ${escapeExcelXml(signRight.nip)}` : ""}</Data></Cell>
      </Row>
    </Table>
  </Worksheet>
</Workbook>`;

  const blob = new Blob([xml], { type: "application/vnd.ms-excel;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

let sharedAudioCtx = null;

function getSharedAudioContext() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!sharedAudioCtx) {
      sharedAudioCtx = new AudioCtx();
    }
    if (sharedAudioCtx.state === "suspended") {
      sharedAudioCtx.resume().catch(() => {});
    }
    return sharedAudioCtx;
  } catch {
    return null;
  }
}

function playBeep(type = "success") {
  try {
    const ctx = getSharedAudioContext();
    if (!ctx) return;

    const triggerTone = () => {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type === "success" ? "sine" : "sawtooth";
      osc.frequency.setValueAtTime(type === "success" ? 1046 : 320, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.28, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + (type === "success" ? 0.18 : 0.3));
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + (type === "success" ? 0.2 : 0.32));
    };

    if (ctx.state === "suspended") {
      ctx.resume().then(triggerTone).catch(() => {});
    } else {
      triggerTone();
    }
  } catch {
    // Abaikan pembatasan audio browser
  }
}

function speakIndonesian(text) {
  try {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "id-ID";
    utter.rate = 1.0;
    utter.pitch = 1.0;
    window.speechSynthesis.speak(utter);
  } catch {
    // Abaikan jika browser tidak mendukung speechSynthesis
  }
}

/* ============================================================================
 * 3. KOMPONEN VISUAL (QR CODE STANDAR ASLI, GRAFIK, LATAR, RETICLE PERSEGI)
 * ========================================================================== */
function SquareScannerOverlay() {
  return (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
      <div className="aspect-square w-52 sm:w-64 max-h-[82%] max-w-[82%] relative rounded-2xl shadow-[0_0_0_9999px_rgba(2,6,23,0.42)]">
        <div className="absolute inset-0 rounded-2xl border border-emerald-400/50" />
        <div className="absolute top-0 left-0 w-7 h-7 border-t-4 border-l-4 border-emerald-400 rounded-tl-xl" />
        <div className="absolute top-0 right-0 w-7 h-7 border-t-4 border-r-4 border-emerald-400 rounded-tr-xl" />
        <div className="absolute bottom-0 left-0 w-7 h-7 border-b-4 border-l-4 border-emerald-400 rounded-bl-xl" />
        <div className="absolute bottom-0 right-0 w-7 h-7 border-b-4 border-r-4 border-emerald-400 rounded-br-xl" />
        <div className="absolute inset-x-3 top-1/2 h-0.5 bg-rose-400 shadow-[0_0_8px_rgba(251,113,133,0.9)] animate-pulse" />
        <div className="absolute -bottom-6 inset-x-0 text-center text-[10px] font-bold tracking-wide text-emerald-200 drop-shadow">
          Arahkan QR / Barcode ke kotak persegi
        </div>
      </div>
    </div>
  );
}

function QrCodeSvg({ value, size = 72 }) {
  const [dataUrl, setDataUrl] = useState("");
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    const cleanVal = String(value || "").trim();
    if (!cleanVal) {
      setDataUrl("");
      return;
    }

    (async () => {
      try {
        const QR = await loadQrGenerator();
        if (!active) return;
        if (QR && typeof QR.toDataURL === "function") {
          const url = await QR.toDataURL(cleanVal, {
            errorCorrectionLevel: "H",
            margin: 2,
            width: Math.max(256, size * 4),
            color: {
              dark: "#000000",
              light: "#FFFFFF",
            },
          });
          if (active) {
            setDataUrl(url);
            setFailed(false);
          }
        } else if (active) {
          setFailed(true);
        }
      } catch {
        if (active) setFailed(true);
      }
    })();

    return () => {
      active = false;
    };
  }, [value, size]);

  if (dataUrl) {
    return (
      <img
        src={dataUrl}
        alt={`QR Code ${value}`}
        width={size}
        height={size}
        style={{ width: `${size}px`, height: `${size}px`, imageRendering: "pixelated" }}
        className="block bg-white rounded-sm"
      />
    );
  }

  return (
    <div
      style={{ width: `${size}px`, height: `${size}px` }}
      className="flex items-center justify-center bg-white border border-slate-300 rounded-sm text-[8px] font-bold text-slate-500 text-center p-1"
    >
      {failed ? value : "QR..."}
    </div>
  );
}

function VerticalBarChart({ title, subtitle, data, valueKey = "value", colorClass = "bg-emerald-600" }) {
  const maxVal = Math.max(1, ...data.map((d) => d[valueKey] || 0));
  const totalSum = data.reduce((acc, d) => acc + (d[valueKey] || 0), 0);
  const tailwindPalette = [
    "bg-emerald-600",
    "bg-sky-600",
    "bg-indigo-600",
    "bg-amber-500",
    "bg-teal-600",
    "bg-violet-600",
    "bg-pink-600",
    "bg-orange-600",
  ];
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm print-break-avoid">
      <div className="mb-4">
        <h3 className="text-base font-bold text-slate-800">{title}</h3>
        {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
      </div>
      <div className="h-56 flex items-end justify-around gap-3 pt-8 pb-2 border-b border-l border-slate-300 px-3">
        {data.map((item, idx) => {
          const val = item[valueKey] || 0;
          const pct = totalSum > 0 ? ((val / totalSum) * 100).toFixed(1) : "0.0";
          const heightPct = Math.max(val > 0 ? 8 : 2, Math.round((val / maxVal) * 100));
          const barColorHex = item.colorHex || STATUS_COLORS_HEX[item.label];
          const barClass = item.color || (barColorHex ? "" : tailwindPalette[idx % tailwindPalette.length] || colorClass);
          return (
            <div key={item.label} className="flex-1 flex flex-col items-center justify-end h-full min-w-[36px]">
              <span className="text-[10px] font-extrabold text-emerald-800 leading-none">{pct}%</span>
              <span className="text-[10px] font-bold text-slate-700 mb-1 leading-tight">{val}</span>
              <div
                className={`w-full max-w-[44px] rounded-t-lg transition-all duration-500 ${barClass}`}
                style={{
                  height: `${heightPct}%`,
                  ...(barColorHex ? { backgroundColor: barColorHex } : {}),
                }}
              />
            </div>
          );
        })}
      </div>
      <div className="flex items-start justify-around gap-3 px-3 pt-2">
        {data.map((item) => (
          <div key={`lbl-${item.label}`} className="flex-1 text-center text-[10px] font-semibold text-slate-700 leading-tight truncate min-w-[36px]">
            {item.label}
          </div>
        ))}
      </div>
    </div>
  );
}

function CategoryDonutChart({ title, subtitle, items, totalRecords, variant = "donut" }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const safeTotal = totalRecords > 0 ? totalRecords : 0;

  const computed = useMemo(() => {
    let accAngle = -90;
    const radius = 64;
    const innerRadius = variant === "pie" ? 0 : 38;
    const cx = 90;
    const cy = 90;
    return items.map((item, idx) => {
      const count = Number(item.count || 0);
      const presentCount = Number(item.presentCount ?? count);
      const sharePct = safeTotal > 0 ? (count / safeTotal) * 100 : 0;
      const attendancePct = count > 0 ? (presentCount / count) * 100 : null;
      const sweep = safeTotal > 0 ? (count / safeTotal) * 360 : 0;
      const startAngle = accAngle;
      const endAngle = accAngle + sweep;
      accAngle = endAngle;
      const toRad = (deg) => (deg * Math.PI) / 180;
      const x1 = cx + radius * Math.cos(toRad(startAngle));
      const y1 = cy + radius * Math.sin(toRad(startAngle));
      const x2 = cx + radius * Math.cos(toRad(endAngle));
      const y2 = cy + radius * Math.sin(toRad(endAngle));
      const largeArc = sweep > 180 ? 1 : 0;
      let pathData = "";
      if (sweep >= 359.99) {
        pathData =
          innerRadius === 0
            ? `M ${cx} ${cy} m -${radius}, 0 a ${radius},${radius} 0 1,0 ${radius * 2},0 a ${radius},${radius} 0 1,0 -${radius * 2},0`
            : `M ${cx} ${cy - radius} A ${radius} ${radius} 0 1 0 ${cx} ${cy + radius} A ${radius} ${radius} 0 1 0 ${cx} ${cy - radius} Z M ${cx} ${cy - innerRadius} A ${innerRadius} ${innerRadius} 0 1 1 ${cx} ${cy + innerRadius} A ${innerRadius} ${innerRadius} 0 1 1 ${cx} ${cy - innerRadius} Z`;
      } else if (sweep > 0) {
        const ix1 = cx + innerRadius * Math.cos(toRad(endAngle));
        const iy1 = cy + innerRadius * Math.sin(toRad(endAngle));
        const ix2 = cx + innerRadius * Math.cos(toRad(startAngle));
        const iy2 = cy + innerRadius * Math.sin(toRad(startAngle));
        pathData =
          innerRadius === 0
            ? `M ${cx} ${cy} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2} Z`
            : `M ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2} L ${ix1} ${iy1} A ${innerRadius} ${innerRadius} 0 ${largeArc} 0 ${ix2} ${iy2} Z`;
      }
      const midRad = toRad((startAngle + endAngle) / 2);
      const labelR = innerRadius > 0 ? (radius + innerRadius) / 2 : radius * 0.62;
      return {
        ...item,
        idx,
        count,
        presentCount,
        sharePct,
        attendancePct,
        sweep,
        pathData,
        lx: cx + labelR * Math.cos(midRad),
        ly: cy + labelR * Math.sin(midRad),
      };
    });
  }, [items, safeTotal, variant]);

  const activeSlice = hoveredIdx !== null ? computed[hoveredIdx] : null;
  const overallPct =
    safeTotal > 0
      ? ((computed.reduce((acc, it) => acc + it.presentCount, 0) / safeTotal) * 100).toFixed(1)
      : "0.0";

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between relative">
      <div className="flex items-start justify-between gap-2 mb-3">
        <div>
          <h3 className="text-base font-bold text-slate-800">{title}</h3>
          {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
        </div>
        <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 shrink-0">
          Hadir: {overallPct}%
        </span>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-4">
        <div className="relative shrink-0 w-[180px] h-[180px] flex items-center justify-center">
          <svg width="180" height="180" viewBox="0 0 180 180" className="w-[180px] h-[180px] block overflow-hidden">
            {safeTotal === 0 ? (
              <circle
                cx="90"
                cy="90"
                r="64"
                fill={variant === "pie" ? "#f8fafc" : "none"}
                stroke="#cbd5e1"
                strokeWidth={variant === "pie" ? 2 : 22}
              />
            ) : (
              computed.map((slice) =>
                slice.sweep > 0 ? (
                  <g
                    key={slice.label}
                    onMouseEnter={() => setHoveredIdx(slice.idx)}
                    onMouseLeave={() => setHoveredIdx(null)}
                    className="cursor-pointer"
                  >
                    <path
                      d={slice.pathData}
                      fill={slice.color}
                      fillRule="evenodd"
                      stroke="#ffffff"
                      strokeWidth="1.5"
                      opacity={hoveredIdx === null || hoveredIdx === slice.idx ? 1 : 0.55}
                    />
                    {slice.sweep >= 28 && (
                      <text
                        x={slice.lx}
                        y={slice.ly}
                        textAnchor="middle"
                        dominantBaseline="central"
                        className="fill-white text-[9.5px] font-extrabold pointer-events-none select-none"
                      >
                        {slice.attendancePct !== null ? `${slice.attendancePct.toFixed(0)}%` : "-"}
                      </text>
                    )}
                  </g>
                ) : null
              )
            )}
            {variant !== "pie" && (
              <g className="pointer-events-none">
                <circle cx="90" cy="90" r="36" fill="#ffffff" />
                <text x="90" y="83" textAnchor="middle" dominantBaseline="central" className="fill-slate-400 text-[9px] font-bold uppercase">
                  {safeTotal === 0 ? "Belum Tap" : "Total"}
                </text>
                <text x="90" y="101" textAnchor="middle" dominantBaseline="central" className="fill-slate-900 text-[15px] font-black">
                  {safeTotal}
                </text>
              </g>
            )}
          </svg>
          {activeSlice && (
            <div className="sm:absolute sm:-bottom-2 sm:left-1/2 sm:-translate-x-1/2 z-20 bg-slate-900 text-white text-[11px] px-3 py-1.5 rounded-xl shadow-lg whitespace-nowrap pointer-events-none print:hidden">
              <div className="font-bold">{activeSlice.label}</div>
              <div>Data: {activeSlice.count} ({activeSlice.sharePct.toFixed(1)}%)</div>
            </div>
          )}
        </div>

        <div className="flex-1 w-full space-y-2">
          {safeTotal === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-500">
              Belum ada tap / scan pada cakupan ini.
            </div>
          ) : (
            computed.map((slice) => (
              <div
                key={slice.label}
                onMouseEnter={() => setHoveredIdx(slice.idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl border border-slate-100 bg-white text-xs"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: slice.color }} />
                  <span className="font-semibold text-slate-800 truncate">{slice.label}</span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[11px] text-slate-500">{slice.count} ({slice.sharePct.toFixed(1)}%)</span>
                  <span className="px-1.5 py-0.5 rounded-md bg-emerald-50 text-emerald-800 font-bold text-[11px]">
                    {slice.attendancePct !== null ? `${slice.attendancePct.toFixed(1)}%` : "-"}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function KidFriendlySchoolBackdrop() {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-0" aria-hidden="true">
      <svg className="w-full h-full" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#bae6fd" />
            <stop offset="55%" stopColor="#ecfdf5" />
            <stop offset="100%" stopColor="#fef9c3" />
          </linearGradient>
        </defs>
        <rect width="1440" height="900" fill="url(#skyGrad)" />
        <circle cx="1280" cy="130" r="68" fill="#fde047" opacity="0.85" />
        <path d="M0 720 Q360 640 720 715 T1440 700 L1440 900 L0 900 Z" fill="#86efac" opacity="0.7" />
        <path d="M0 770 Q420 710 860 775 T1440 755 L1440 900 L0 900 Z" fill="#4ade80" opacity="0.65" />
      </svg>
    </div>
  );
}

/* ============================================================================
 * 4. KOMPONEN UTAMA APLIKASI
 * ========================================================================== */
export default function App() {
  const [runtimeError, setRuntimeError] = useState(null);

  const [db, setDb] = useState(() => {
    try {
      const saved = localStorage.getItem(APP_CONFIG.storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && Array.isArray(parsed.students) && Array.isArray(parsed.attendance)) {
          return { ...DEFAULT_BACKUP_DATA, ...parsed };
        }
      }
    } catch (err) {
      console.error("Gagal memuat localStorage:", err);
    }
    return DEFAULT_BACKUP_DATA;
  });

  useEffect(() => {
    try {
      localStorage.setItem(APP_CONFIG.storageKey, JSON.stringify(db));
    } catch (err) {
      console.error("Gagal menyimpan ke localStorage:", err);
    }
  }, [db]);

  const [currentUser, setCurrentUser] = useState(null);
  const [selectedPeriod, setSelectedPeriod] = useState(
    db.academicPeriods.find((p) => p.active)?.id || APP_CONFIG.defaultPeriod
  );
  const [kioskMode, setKioskMode] = useState(false);
  const [activeTab, setActiveTab] = useState("dashboard");

  const [toast, setToast] = useState(null);
  const showToast = (message, type = "info") => {
    setToast({ message: String(message || ""), type });
    setTimeout(() => setToast(null), 3500);
  };

  // Auth & Login State
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loginRoleFilter, setLoginRoleFilter] = useState("admin");
  const [loginError, setLoginError] = useState("");

  // Laporan & Cetak State
  const [reportSubView, setReportSubView] = useState("rekap");
  const [printOrientation, setPrintOrientation] = useState("portrait");
  const [reportClass, setReportClass] = useState("Semua");
  const [reportMonth, setReportMonth] = useState("Semua");
  const [reportStudentId, setReportStudentId] = useState("Semua");

  // Dashboard & Grafik State
  const [dashboardDateFilter, setDashboardDateFilter] = useState("Semua");
  const [dashboardMonthFilter, setDashboardMonthFilter] = useState("Semua");
  const [chartScope, setChartScope] = useState("hari");
  const [chartClassFilter, setChartClassFilter] = useState("Kelas 1A");
  const [chartSemesterFilter, setChartSemesterFilter] = useState("Ganjil");

  // Kartu QR & Scan State
  const [cardClassFilter, setCardClassFilter] = useState("Semua");
  const [studentQuery, setStudentQuery] = useState("");
  const [scanInput, setScanInput] = useState("");
  const [scanMode, setScanMode] = useState("masuk");
  const [scanStatus, setScanStatus] = useState("Hadir");
  const [lastTapResult, setLastTapResult] = useState(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const [cameraDevices, setCameraDevices] = useState([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState("");
  const [cameraFacing, setCameraFacing] = useState("environment");
  const [scannerEngineLabel, setScannerEngineLabel] = useState("Siap");
  const [cameraResolution, setCameraResolution] = useState("-");
  const [lastRawBarcode, setLastRawBarcode] = useState("");
  const [scanGuideNote, setScanGuideNote] = useState("");
  const [framesScannedCount, setFramesScannedCount] = useState(0);
  const [liveFps, setLiveFps] = useState(0);
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const workCanvasRef = useRef(null);
  const nativeDetectorRef = useRef(null);
  const scanLoopTimerRef = useRef(null);
  const rafIdRef = useRef(null);
  const isScanningRef = useRef(false);
  const scanLoopActiveRef = useRef(false);
  const isDecodingFrameRef = useRef(false);
  const lastFrameTimeRef = useRef(0);
  const fpsCounterRef = useRef({ frames: 0, lastTs: 0 });
  const recentScanMapRef = useRef(new Map());
  const holidayStartRef = useRef(null);
  const holidayEndRef = useRef(null);

  // Pengaturan DB State
  const [settingsTab, setSettingsTab] = useState("users");
  const [schoolEditMode, setSchoolEditMode] = useState(true);
  const [schoolDraft, setSchoolDraft] = useState(db.school);
  const [scheduleEditMode, setScheduleEditMode] = useState(false);
  const [scheduleDraft, setScheduleDraft] = useState(() => db.classSchedules || DEFAULT_BACKUP_DATA.classSchedules);
  const [newStudent, setNewStudent] = useState(EMPTY_STUDENT_FORM);
  const [editingStudentId, setEditingStudentId] = useState(null);
  const [newHoliday, setNewHoliday] = useState({ ...EMPTY_HOLIDAY_FORM, period: selectedPeriod });
  const [editingHolidayId, setEditingHolidayId] = useState(null);
  const [newPeriod, setNewPeriod] = useState({ year: "2027/2028", semester: "Ganjil" });
  const [editingPeriodId, setEditingPeriodId] = useState(null);
  const [newUser, setNewUser] = useState({
    nip: "",
    name: "",
    username: "",
    password: APP_CONFIG.defaultPassword,
    role: "guru",
    classAssigned: "Kelas 1A",
    signature: "",
  });
  const [editingUserId, setEditingUserId] = useState(null);
  const [visibleUserPasswords, setVisibleUserPasswords] = useState({});
  const [jsonImportText, setJsonImportText] = useState("");

  /* ------------------------------------------------------------------------
   * Kamera Multi-Engine Barcode/QR (Live Auto-Scan) & Pilihan Depan/Belakang
   * ---------------------------------------------------------------------- */
  const stopScanLoop = () => {
    scanLoopActiveRef.current = false;
    isScanningRef.current = false;
    if (scanLoopTimerRef.current) {
      clearInterval(scanLoopTimerRef.current);
      scanLoopTimerRef.current = null;
    }
    if (rafIdRef.current) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    isDecodingFrameRef.current = false;
    setLiveFps(0);
  };

  const stopCamera = () => {
    stopScanLoop();
    try {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
    } catch {
      // Abaikan
    }
    setCameraActive(false);
    setCameraResolution("-");
  };

  const refreshCameraDevices = async () => {
    try {
      if (!navigator.mediaDevices?.enumerateDevices) return;
      const devices = await navigator.mediaDevices.enumerateDevices();
      const cams = devices.filter((d) => d.kind === "videoinput");
      setCameraDevices(cams);
    } catch {
      // Abaikan bila belum diizinkan
    }
  };

  const handleDetectedBarcode = (decoded, methodOverride = null) => {
    const raw = String(decoded?.rawValue || "").trim();
    if (!raw) return;
    setLastRawBarcode(`${raw} (${decoded?.format || "code"} • ${decoded?.engine || "auto"})`);
    setScannerEngineLabel(decoded?.engine || "Auto");

    const nowMs = Date.now();
    const prevMs = recentScanMapRef.current.get(raw) || 0;
    if (nowMs - prevMs < 3000) return;
    recentScanMapRef.current.set(raw, nowMs);

    const matched = findMatchingStudent(db.students, raw);
    if (!matched) {
      setScanGuideNote(`Kode terbaca "${raw}" belum terdaftar di data siswa. Cek NISN/RFID atau input manual.`);
      if (soundEnabled) {
        playBeep("error");
      }
      setLastTapResult({
        ok: false,
        message: `Barcode/QR terbaca "${raw}" belum terdaftar pada siswa manapun.`,
        time: new Date().toTimeString().slice(0, 5),
      });
      showToast(`Kode "${raw}" belum terdaftar.`, "error");
      return;
    }

    setScanGuideNote("");
    const fmt = String(decoded?.format || "").toLowerCase();
    const method = methodOverride || (fmt.includes("qr") ? "QR" : "Barcode");
    processTapAttendance(matched.id, method, scanStatus);
  };

  const scanCurrentVideoFrame = async (manualTrigger = false) => {
    const videoEl = videoRef.current;
    if (!videoEl || videoEl.readyState < 2 || !videoEl.videoWidth || !videoEl.videoHeight) {
      if (manualTrigger) showToast("Video kamera belum siap.", "info");
      return;
    }
    if (isDecodingFrameRef.current) return;
    isDecodingFrameRef.current = true;
    try {
      setCameraResolution(`${videoEl.videoWidth}x${videoEl.videoHeight}`);
      setFramesScannedCount((c) => c + 1);

      const now = performance.now();
      const fpsState = fpsCounterRef.current;
      fpsState.frames += 1;
      if (!fpsState.lastTs) fpsState.lastTs = now;
      if (now - fpsState.lastTs >= 1000) {
        setLiveFps(Math.round((fpsState.frames * 1000) / (now - fpsState.lastTs)));
        fpsState.frames = 0;
        fpsState.lastTs = now;
      }

      const decoded = await decodeBarcodeFromCanvasOrImage(videoEl, workCanvasRef, nativeDetectorRef);
      if (decoded?.rawValue) {
        handleDetectedBarcode(decoded);
      } else if (manualTrigger) {
        setScanGuideNote("Barcode/QR belum terlihat jelas. Posisikan kartu tepat di dalam kotak persegi atau gunakan Foto Kartu.");
        showToast("Belum ada barcode/QR terdeteksi pada frame ini.", "info");
      }
    } finally {
      isDecodingFrameRef.current = false;
    }
  };

  const startLiveAutoScanLoop = () => {
    stopScanLoop();
    scanLoopActiveRef.current = true;
    isScanningRef.current = true;
    lastFrameTimeRef.current = 0;
    fpsCounterRef.current = { frames: 0, lastTs: performance.now() };

    const tick = (ts) => {
      if (!scanLoopActiveRef.current || !isScanningRef.current) return;
      if (ts - lastFrameTimeRef.current >= 220) {
        lastFrameTimeRef.current = ts;
        scanCurrentVideoFrame(false);
      }
      rafIdRef.current = requestAnimationFrame(tick);
    };

    rafIdRef.current = requestAnimationFrame(tick);
    scanLoopTimerRef.current = setInterval(() => {
      if (!scanLoopActiveRef.current || !isScanningRef.current) return;
      if (performance.now() - lastFrameTimeRef.current >= 260) {
        lastFrameTimeRef.current = performance.now();
        scanCurrentVideoFrame(false);
      }
    }, 280);
  };

  const startCamera = async ({ deviceId = null, facing = null } = {}) => {
    getSharedAudioContext();
    setCameraError("");
    setScanGuideNote("");
    setFramesScannedCount(0);
    stopCamera();
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError("Browser tidak mendukung akses kamera langsung.");
        return;
      }
      const nextFacing = facing || cameraFacing;
      const targetDevice = facing ? null : deviceId !== null ? deviceId : selectedDeviceId;

      const videoConstraints = targetDevice
        ? {
            deviceId: { exact: targetDevice },
            width: { ideal: 1280 },
            height: { ideal: 720 },
          }
        : {
            facingMode: { ideal: nextFacing },
            width: { ideal: 1280 },
            height: { ideal: 720 },
          };

      const stream = await navigator.mediaDevices.getUserMedia({
        video: videoConstraints,
        audio: false,
      });
      streamRef.current = stream;

      const track = stream.getVideoTracks?.()[0];
      try {
        const caps = track?.getCapabilities?.();
        if (caps?.focusMode && Array.isArray(caps.focusMode) && caps.focusMode.includes("continuous")) {
          await track.applyConstraints({ advanced: [{ focusMode: "continuous" }] });
        }
      } catch {
        // Beberapa perangkat tidak mendukung focusMode
      }

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.playsInline = true;
        videoRef.current.muted = true;
        videoRef.current.autoplay = true;
        await videoRef.current.play();
      }
      setCameraActive(true);
      await refreshCameraDevices();

      const hasNative = typeof window !== "undefined" && "BarcodeDetector" in window;
      setScannerEngineLabel(hasNative ? "BarcodeDetector + jsQR/ZXing" : "jsQR + ZXing Multi-Pass");

      startLiveAutoScanLoop();
    } catch {
      setCameraError("Izin kamera ditolak atau perangkat kamera tidak tersedia.");
      setCameraActive(false);
    }
  };

  const handleSwitchFacing = (nextFacing) => {
    setCameraFacing(nextFacing);
    setSelectedDeviceId("");
    if (cameraActive) {
      startCamera({ facing: nextFacing, deviceId: "" });
    }
    showToast(`Beralih ke ${nextFacing === "user" ? "Kamera Depan" : "Kamera Belakang"}.`, "info");
  };

  const handleScanImageFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setScanGuideNote("");
    try {
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = async () => {
        try {
          const decoded = await decodeBarcodeFromCanvasOrImage(img, workCanvasRef, nativeDetectorRef);
          if (decoded?.rawValue) {
            handleDetectedBarcode(decoded, "Foto Kartu");
          } else {
            setScanGuideNote("Barcode/QR tidak terbaca dari foto. Pastikan foto tajam, lurus, dan tidak terpotong.");
            showToast("Barcode/QR tidak terbaca dari foto kartu.", "error");
          }
        } finally {
          URL.revokeObjectURL(url);
        }
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        showToast("Gagal memuat file gambar kartu.", "error");
      };
      img.src = url;
    } catch {
      showToast("Terjadi kesalahan saat memindai foto.", "error");
    }
    e.target.value = "";
  };

  useEffect(() => () => stopCamera(), []);

  useEffect(() => {
    if (!scheduleEditMode) {
      setScheduleDraft(db.classSchedules || DEFAULT_BACKUP_DATA.classSchedules);
    }
  }, [db.classSchedules, scheduleEditMode]);

  const triggerPrint = (mode) => {
    const selector = mode === "cards" ? ".print-cards-area" : ".print-report-area";
    const orientation = mode === "cards" ? "portrait" : printOrientation;
    setTimeout(() => {
      try {
        const target = document.querySelector(selector);
        if (!target) {
          window.print();
          return;
        }
        const styles = Array.from(document.querySelectorAll("style, link[rel='stylesheet']"))
          .map((el) => el.outerHTML)
          .join("\n");
        const pageRule =
          mode === "cards"
            ? `@page { size: A4 portrait; margin: 8mm; }
               html, body { margin: 0 !important; padding: 0 !important; background: #ffffff !important; }
               .print-cards-area { width: 100% !important; margin: 0 !important; padding: 0 !important; }
               .a4-card-sheet {
                 width: 194mm !important;
                 min-height: 280mm !important;
                 display: grid !important;
                 grid-template-columns: repeat(3, 54mm) !important;
                 grid-template-rows: repeat(3, 86mm) !important;
                 gap: 4mm 6mm !important;
                 justify-content: center !important;
                 align-content: center !important;
                 margin: 0 auto !important;
                 padding: 0 !important;
                 border: none !important;
                 border-radius: 0 !important;
                 background: #ffffff !important;
                 box-shadow: none !important;
                 page-break-after: always;
                 break-after: page;
               }
               .a4-card-sheet > div {
                 width: 54mm !important;
                 height: 86mm !important;
                 box-sizing: border-box !important;
                 aspect-ratio: auto !important;
                 margin: 0 !important;
                 break-inside: avoid;
                 page-break-inside: avoid;
               }`
            : `@page { size: A4 ${orientation}; margin: 8mm; }
               html, body { margin: 0 !important; padding: 0 !important; background: #ffffff !important; height: auto !important; min-height: 0 !important; overflow: visible !important; }
               .print-report-area { width: 100% !important; max-width: none !important; margin: 0 !important; padding: 4mm !important; box-shadow: none !important; border: none !important; break-inside: auto !important; page-break-inside: auto !important; }
               .report-header-kop { break-inside: avoid; page-break-inside: avoid; }
               thead { display: table-header-group; }
               tr, .print-break-avoid { break-inside: avoid; page-break-inside: avoid; }`;
        const printWin = window.open("", "_blank", "width=1024,height=768");
        if (printWin?.document) {
          printWin.document.open();
          printWin.document.write(
            `<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"/><title>SiAbsen Digital</title>${styles}<style>${pageRule}</style></head><body>${target.outerHTML}<script>window.onload=function(){setTimeout(function(){window.focus();window.print();},250);};<\/script></body></html>`
          );
          printWin.document.close();
          showToast("Jendela cetak PDF dibuka.", "success");
          return;
        }
        window.print();
      } catch {
        window.print();
      }
    }, 100);
  };

  /* ------------------------------------------------------------------------
   * Handler Auth, Aset & Absensi
   * ---------------------------------------------------------------------- */
  const readFileAsDataUrl = (file, cb) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => cb(String(ev.target?.result || ""));
    reader.readAsDataURL(file);
  };

  const handleDeleteSchoolAsset = (key, label) => {
    setSchoolDraft((prev) => ({ ...prev, [key]: "" }));
    setDb((prev) => ({ ...prev, school: { ...prev.school, [key]: "" } }));
    showToast(`${label} dihapus.`, "info");
  };

  const handleBulkPhotoUpload = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    let matchedCount = 0;
    const totalFiles = files.length;

    files.forEach((file) => {
      const baseName = String(file.name || "").replace(/\.[^/.]+$/, "").trim();
      readFileAsDataUrl(file, (dataUrl) => {
        setDb((prev) => {
          let hit = false;
          const updatedStudents = prev.students.map((s) => {
            if (String(s.nisn || "").trim() === baseName) {
              hit = true;
              return { ...s, photo: dataUrl };
            }
            return s;
          });
          if (hit) matchedCount += 1;
          return { ...prev, students: updatedStudents };
        });
      });
    });

    setTimeout(() => {
      showToast(
        matchedCount > 0
          ? `${matchedCount} dari ${totalFiles} foto berhasil dicocokkan dengan NISN siswa.`
          : `Diproses ${totalFiles} foto. Pastikan nama file sesuai NISN siswa.`,
        matchedCount > 0 ? "success" : "info"
      );
    }, 350);

    e.target.value = "";
  };

  const processTapAttendance = (codeOrStudentId, method = "RFID", forcedStatus = null) => {
    try {
      if (soundEnabled) getSharedAudioContext();
      const cleaned = (codeOrStudentId || "").trim();
      if (!cleaned) {
        showToast("Masukkan NISN, RFID, atau nama siswa.", "error");
        return;
      }
      const student = findMatchingStudent(db.students, cleaned);
      if (!student) {
        if (soundEnabled) {
          playBeep("error");
        }
        setLastTapResult({
          ok: false,
          message: `Data "${codeOrStudentId}" tidak ditemukan.`,
          time: new Date().toTimeString().slice(0, 5),
        });
        showToast("Data siswa tidak ditemukan.", "error");
        return;
      }
      const now = new Date();
      const dateStr = now.toISOString().slice(0, 10);
      const timeStr = now.toTimeString().slice(0, 5);
      const jamWib = formatJam24Indonesia(timeStr);
      const nowMin = timeToMinutes(timeStr);
      const schedule = getStudentScheduleForToday(student.className, db.classSchedules, db.school);
      const timeInTarget = schedule.timeIn || db.school.schoolStart || "07:00";
      const timeInMin = timeToMinutes(timeInTarget);
      const threshold = schedule.lateThreshold || db.school.lateThreshold || "07:15";
      const thresholdMin = timeToMinutes(threshold);
      const timeOutTarget = schedule.timeOut || db.school.schoolEnd || "13:00";
      const timeOutMin = timeToMinutes(timeOutTarget);
      const timeOutMaxTarget = schedule.timeOutMax || "14:00";
      const timeOutMaxMin = timeToMinutes(timeOutMaxTarget);

      if (scanMode === "pulang") {
        if (nowMin !== null && timeOutMin !== null && nowMin < timeOutMin) {
          const jamPulangWib = formatJam24Indonesia(timeOutTarget);
          const msg = `Belum waktunya pulang. ${student.name} (${schedule.group}) baru dapat absen pulang pukul ${jamPulangWib} WIB.`;
          if (soundEnabled) {
            playBeep("error");
          }
          setLastTapResult({ ok: false, mode: "pulang", message: msg, time: timeStr });
          setScanInput("");
          showToast(msg, "error");
          return;
        }

        if (nowMin !== null && timeOutMaxMin !== null && nowMin > timeOutMaxMin) {
          const jamPulangMaxWib = formatJam24Indonesia(timeOutMaxTarget);
          const msg = `Absensi pulang ditolak. ${student.name} melewati batas maksimal scan pulang pukul ${jamPulangMaxWib} WIB.`;
          if (soundEnabled) {
            playBeep("error");
          }
          setLastTapResult({ ok: false, mode: "pulang", message: msg, time: timeStr });
          setScanInput("");
          showToast(msg, "error");
          return;
        }

        const existing = db.attendance.find(
          (a) => a.studentId === student.id && a.date === dateStr && a.period === selectedPeriod
        );
        if (existing) {
          setDb((prev) => ({
            ...prev,
            attendance: prev.attendance.map((a) =>
              a.id === existing.id ? { ...a, timeOut: timeStr, method } : a
            ),
          }));
          if (soundEnabled) {
            playBeep("success");
          }
          setLastTapResult({
            ok: true,
            mode: "pulang",
            student,
            status: `Pulang (${existing.status})`,
            time: timeStr,
            method,
          });
          setScanInput("");
          showToast(`Scan Pulang: ${student.name} (${jamWib} WIB). Status kehadiran: ${existing.status}.`, "success");
        } else {
          const newRecord = {
            id: `ATT-${Date.now()}`,
            studentId: student.id,
            date: dateStr,
            timeIn: "-",
            timeOut: timeStr,
            time: timeStr,
            status: "Hadir",
            period: selectedPeriod,
            method,
          };
          setDb((prev) => ({ ...prev, attendance: [newRecord, ...prev.attendance] }));
          if (soundEnabled) {
            playBeep("success");
          }
          setLastTapResult({
            ok: true,
            mode: "pulang",
            student,
            status: "Pulang (Tanpa Scan Masuk)",
            time: timeStr,
            method,
          });
          setScanInput("");
          showToast(`Scan Pulang: ${student.name} tercatat (${jamWib} WIB).`, "success");
        }
        return;
      }

      if (nowMin !== null && thresholdMin !== null && nowMin > thresholdMin) {
        const batasWib = formatJam24Indonesia(threshold);
        const msg = `Absensi masuk ditolak. ${student.name} melewati batas toleransi masuk pukul ${batasWib} WIB.`;
        if (soundEnabled) {
          playBeep("error");
        }
        setLastTapResult({ ok: false, mode: "masuk", message: msg, time: timeStr });
        setScanInput("");
        showToast(msg, "error");
        return;
      }

      let status = forcedStatus || scanStatus || "Hadir";
      if (status === "Hadir" || status === "Terlambat") {
        if (nowMin !== null && timeInMin !== null && nowMin > timeInMin) {
          status = "Terlambat";
        } else {
          status = "Hadir";
        }
      }

      const existingIn = db.attendance.find(
        (a) => a.studentId === student.id && a.date === dateStr && a.period === selectedPeriod
      );
      if (existingIn) {
        setDb((prev) => ({
          ...prev,
          attendance: prev.attendance.map((a) =>
            a.id === existingIn.id
              ? {
                  ...a,
                  timeIn: status === "Hadir" || status === "Terlambat" ? timeStr : a.timeIn,
                  time: status === "Hadir" || status === "Terlambat" ? timeStr : a.time,
                  status,
                  method,
                }
              : a
          ),
        }));
      } else {
        const newRecord = {
          id: `ATT-${Date.now()}`,
          studentId: student.id,
          date: dateStr,
          timeIn: status === "Hadir" || status === "Terlambat" ? timeStr : "-",
          timeOut: "-",
          time: status === "Hadir" || status === "Terlambat" ? timeStr : "-",
          status,
          period: selectedPeriod,
          method,
        };
        setDb((prev) => ({ ...prev, attendance: [newRecord, ...prev.attendance] }));
      }
      if (soundEnabled) {
        playBeep("success");
      }
      setLastTapResult({ ok: true, mode: "masuk", student, status, time: timeStr, method });
      setScanInput("");
      showToast(`Scan Masuk: ${student.name} tercatat ${status} (${jamWib} WIB).`, "success");
    } catch (err) {
      setRuntimeError(err?.message || "Terjadi kesalahan saat mencatat absensi.");
    }
  };

  const updateAttendanceStatus = (attId, nextStatus) => {
    setDb((prev) => ({
      ...prev,
      attendance: prev.attendance.map((a) =>
        a.id === attId
          ? {
              ...a,
              status: nextStatus,
              method: "Manual",
              time: nextStatus === "Hadir" || nextStatus === "Terlambat" ? a.time || "07:00" : "-",
            }
          : a
      ),
    }));
    showToast(`Status absensi diperbarui menjadi ${nextStatus}.`, "success");
  };

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    setLoginError("");
    const found = db.users.find(
      (u) =>
        u.username.toLowerCase() === username.trim().toLowerCase() &&
        u.password === password &&
        u.role === loginRoleFilter
    );
    if (!found) {
      setLoginError("Username, password, atau pilihan peran tidak sesuai.");
      return;
    }
    setCurrentUser(found);
    setKioskMode(false);
    setActiveTab("dashboard");
    showToast(`Selamat datang, ${found.name}!`, "success");
  };

  const handleLogout = () => {
    stopCamera();
    setCurrentUser(null);
    setKioskMode(false);
    setUsername("");
    setPassword("");
    setLoginError("");
    showToast("Anda telah keluar dari sistem.", "info");
  };

  /* ------------------------------------------------------------------------
   * Scope Hak Akses & Kelas Dinamis
   * ---------------------------------------------------------------------- */
  const isAdminOrKepsek = useMemo(() => isAdminOrKepsekUser(currentUser), [currentUser]);

  useEffect(() => {
    if (currentUser && !isAdminOrKepsek && activeTab === "backup") {
      setActiveTab("dashboard");
    }
  }, [currentUser, isAdminOrKepsek, activeTab]);

  const scopedStudents = useMemo(() => {
    if (!currentUser || isAdminOrKepsek) return db.students;
    const assigned = String(currentUser.classAssigned || "").trim();
    if (!assigned || assigned.toLowerCase() === "semua kelas") return db.students;
    const matches = db.students.filter(
      (s) => String(s.className || "").trim().toLowerCase() === assigned.toLowerCase()
    );
    return matches.length > 0 ? matches : db.students;
  }, [db.students, currentUser, isAdminOrKepsek]);

  const dynamicClasses = useMemo(() => {
    const fromStudents = Array.from(
      new Set(scopedStudents.map((s) => String(s.className || "").trim()).filter(Boolean))
    );
    if (fromStudents.length > 0) return fromStudents.sort((a, b) => a.localeCompare(b, "id"));
    return isAdminOrKepsek ? APP_CONFIG.allClasses : [];
  }, [scopedStudents, isAdminOrKepsek]);

  useEffect(() => {
    if (dynamicClasses.length > 0 && !dynamicClasses.includes(chartClassFilter)) {
      setChartClassFilter(dynamicClasses[0]);
    }
  }, [dynamicClasses, chartClassFilter]);

  const scopedStudentIds = useMemo(() => new Set(scopedStudents.map((s) => s.id)), [scopedStudents]);

  const uniqueDatesInPeriod = useMemo(() => {
    const dateSet = new Set(
      db.attendance
        .filter((a) => a.period === selectedPeriod && scopedStudentIds.has(a.studentId))
        .map((a) => a.date)
        .filter(Boolean)
    );

    // Tambahkan tanggal harian hanya untuk semester yang sedang dipilih/aktif
    // (Ganjil: Juli–Desember, Genap: Januari–Juni)
    const [yearPart, semPart] = String(selectedPeriod || APP_CONFIG.defaultPeriod).split("-");
    const [y1, y2] = (yearPart || "2026/2027").split("/");
    const yearStart = semPart === "Genap" ? Number(y2) : Number(y1);
    const startMonth = semPart === "Genap" ? 1 : 7;
    if (Number.isFinite(yearStart)) {
      const startDate = new Date(yearStart, startMonth - 1, 1);
      const endDate = new Date(yearStart, startMonth + 5, 0);
      const cur = new Date(startDate);
      while (cur <= endDate) {
        const y = cur.getFullYear();
        const m = String(cur.getMonth() + 1).padStart(2, "0");
        const d = String(cur.getDate()).padStart(2, "0");
        dateSet.add(`${y}-${m}-${d}`);
        cur.setDate(cur.getDate() + 1);
      }

      // Masukkan tanggal hari ini hanya jika berada dalam rentang semester aktif/terpilih
      const today = new Date();
      if (today >= startDate && today <= endDate) {
        dateSet.add(today.toISOString().slice(0, 10));
      }
    }

    return Array.from(dateSet).sort().reverse();
  }, [db.attendance, selectedPeriod, scopedStudentIds]);

  const dashboardMonths = useMemo(() => {
    const monthSet = new Set(
      uniqueDatesInPeriod.map((d) => String(d || "").slice(0, 7)).filter(Boolean)
    );
    return Array.from(monthSet).sort().reverse();
  }, [uniqueDatesInPeriod]);

  const uniqueMonths = useMemo(() => {
    const months = new Set(
      db.attendance
        .filter((a) => a.period === selectedPeriod && scopedStudentIds.has(a.studentId))
        .map((a) => (a.date || "").slice(0, 7))
        .filter(Boolean)
    );

    // Sertakan seluruh bulan pada semester yang dipilih (baik yang sudah berlalu maupun berjalan)
    const [yearPart, semPart] = String(selectedPeriod || APP_CONFIG.defaultPeriod).split("-");
    const [y1, y2] = (yearPart || "2026/2027").split("/");
    const yearStart = semPart === "Genap" ? Number(y2) : Number(y1);
    const startMonth = semPart === "Genap" ? 1 : 7;
    if (Number.isFinite(yearStart)) {
      for (let i = 0; i < 6; i++) {
        const m = String(startMonth + i).padStart(2, "0");
        months.add(`${yearStart}-${m}`);
      }
    }

    return Array.from(months).sort().reverse();
  }, [db.attendance, selectedPeriod, scopedStudentIds]);

  const filteredCards = useMemo(() => {
    const q = String(studentQuery || "").trim().toLowerCase();
    return scopedStudents.filter((s) => {
      if (cardClassFilter !== "Semua" && s.className !== cardClassFilter) return false;
      if (!q) return true;
      return (
        String(s.name || "").toLowerCase().includes(q) ||
        String(s.nis || "").toLowerCase().includes(q) ||
        String(s.nisn || "").toLowerCase().includes(q) ||
        String(s.rfid || "").toLowerCase().includes(q)
      );
    });
  }, [scopedStudents, cardClassFilter, studentQuery]);

  useEffect(() => {
    setDashboardDateFilter("Semua");
    setDashboardMonthFilter("Semua");
  }, [selectedPeriod]);

  const periodAttendance = useMemo(
    () =>
      db.attendance.filter((a) => {
        if (!scopedStudentIds.has(a.studentId)) return false;
        if (a.period !== selectedPeriod && dashboardDateFilter === "Semua" && dashboardMonthFilter === "Semua") {
          return false;
        }
        if (dashboardMonthFilter !== "Semua" && !(a.date || "").startsWith(dashboardMonthFilter)) return false;
        if (dashboardDateFilter !== "Semua" && a.date !== dashboardDateFilter) return false;
        return true;
      }),
    [db.attendance, selectedPeriod, dashboardDateFilter, dashboardMonthFilter, scopedStudentIds]
  );

  const pieScopeAttendance = useMemo(() => {
    const base = db.attendance.filter((a) => scopedStudentIds.has(a.studentId));
    if (chartScope === "sekolah") return base;
    if (chartScope === "semester") return base.filter((a) => a.period.endsWith(`-${chartSemesterFilter}`));
    if (chartScope === "kelas") {
      const ids = new Set(scopedStudents.filter((s) => s.className === chartClassFilter).map((s) => s.id));
      return base.filter((a) => a.period === selectedPeriod && ids.has(a.studentId));
    }
    const targetDate =
      dashboardDateFilter !== "Semua"
        ? dashboardDateFilter
        : uniqueDatesInPeriod[0] || new Date().toISOString().slice(0, 10);
    return base.filter((a) => a.period === selectedPeriod && a.date === targetDate);
  }, [
    db.attendance,
    scopedStudents,
    scopedStudentIds,
    selectedPeriod,
    dashboardDateFilter,
    uniqueDatesInPeriod,
    chartScope,
    chartClassFilter,
    chartSemesterFilter,
  ]);

  const pieScopeLabel = useMemo(() => {
    if (chartScope === "sekolah") return "Per Sekolah";
    if (chartScope === "semester") return `Per Semester (${chartSemesterFilter})`;
    if (chartScope === "kelas") return `Per Kelas (${chartClassFilter})`;
    const targetDate =
      dashboardDateFilter !== "Semua"
        ? dashboardDateFilter
        : uniqueDatesInPeriod[0] || new Date().toISOString().slice(0, 10);
    return `Per Hari (${formatTanggalIndonesia(targetDate)})`;
  }, [chartScope, chartSemesterFilter, chartClassFilter, dashboardDateFilter, uniqueDatesInPeriod]);

  const kpiCounts = useMemo(() => {
    const map = { Hadir: 0, Terlambat: 0, Sakit: 0, Izin: 0, Alfa: 0 };
    periodAttendance.forEach((a) => {
      if (map[a.status] !== undefined) map[a.status] += 1;
    });
    return map;
  }, [periodAttendance]);

  const statusPieItems = useMemo(
    () =>
      APP_CONFIG.statusOptions.map((st) => {
        const count = pieScopeAttendance.filter((a) => a.status === st).length;
        return {
          label: st,
          count,
          presentCount: st === "Hadir" || st === "Terlambat" ? count : 0,
          color: STATUS_COLORS_HEX[st] || "#64748b",
        };
      }),
    [pieScopeAttendance]
  );

  const classPieItems = useMemo(() => {
    const classes = chartScope === "kelas" ? [chartClassFilter] : dynamicClasses.slice(0, 8);
    const palette = ["#059669", "#0284c7", "#4f46e5", "#d97706", "#0d9488", "#7c3aed", "#db2777", "#ea580c"];
    return classes.map((cls, idx) => {
      const ids = new Set(scopedStudents.filter((s) => s.className === cls).map((s) => s.id));
      const rows = pieScopeAttendance.filter((a) => ids.has(a.studentId));
      return {
        label: cls,
        count: rows.length,
        presentCount: rows.filter((a) => a.status === "Hadir" || a.status === "Terlambat").length,
        color: palette[idx % palette.length],
      };
    });
  }, [scopedStudents, pieScopeAttendance, chartScope, chartClassFilter, dynamicClasses]);

  const genderPieItems = useMemo(
    () =>
      [
        { code: "L", label: "Laki-laki", color: "#0284c7" },
        { code: "P", label: "Perempuan", color: "#ec4899" },
      ].map((g) => {
        const ids = new Set(scopedStudents.filter((s) => s.gender === g.code).map((s) => s.id));
        const rows = pieScopeAttendance.filter((a) => ids.has(a.studentId));
        return {
          label: g.label,
          count: rows.length,
          presentCount: rows.filter((a) => a.status === "Hadir" || a.status === "Terlambat").length,
          color: g.color,
        };
      }),
    [scopedStudents, pieScopeAttendance]
  );

  const methodPieItems = useMemo(
    () =>
      ["RFID", "QR", "Barcode", "Foto Kartu", "Manual"].map((m, idx) => {
        const palette = ["#10b981", "#6366f1", "#f59e0b", "#0ea5e9", "#64748b"];
        const rows = pieScopeAttendance.filter((a) => a.method === m);
        return {
          label: m,
          count: rows.length,
          presentCount: rows.filter((a) => a.status === "Hadir" || a.status === "Terlambat").length,
          color: palette[idx % palette.length],
        };
      }),
    [pieScopeAttendance]
  );

  const classChartData = useMemo(
    () =>
      dynamicClasses.slice(0, 8).map((cls, idx) => {
        const ids = new Set(scopedStudents.filter((s) => s.className === cls).map((s) => s.id));
        const count = periodAttendance.filter(
          (a) => ids.has(a.studentId) && (a.status === "Hadir" || a.status === "Terlambat")
        ).length;
        return { label: cls, value: count, colorHex: CLASS_COLORS_HEX[idx % CLASS_COLORS_HEX.length] };
      }),
    [scopedStudents, periodAttendance, dynamicClasses]
  );

  const monthChartData = useMemo(() => {
    const map = {};
    db.attendance
      .filter((a) => scopedStudentIds.has(a.studentId))
      .forEach((a) => {
        const ym = (a.date || "").slice(0, 7);
        if (ym) map[ym] = (map[ym] || 0) + 1;
      });
    return Object.entries(map)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([ym, value]) => ({ label: formatBulanTahunIndonesia(ym), value }));
  }, [db.attendance, scopedStudentIds]);

  const semesterComparisonData = useMemo(() => {
    const scopedAtt = db.attendance.filter((a) => scopedStudentIds.has(a.studentId));
    return [
      { label: "Semester Ganjil", value: scopedAtt.filter((a) => a.period.endsWith("-Ganjil")).length, color: "bg-emerald-600" },
      { label: "Semester Genap", value: scopedAtt.filter((a) => a.period.endsWith("-Genap")).length, color: "bg-indigo-600" },
    ];
  }, [db.attendance, scopedStudentIds]);

  const filteredReportRows = useMemo(
    () =>
      db.attendance.filter((a) => {
        if (!scopedStudentIds.has(a.studentId) || a.period !== selectedPeriod) return false;
        if (reportMonth !== "Semua" && !(a.date || "").startsWith(reportMonth)) return false;
        if (reportStudentId !== "Semua" && a.studentId !== reportStudentId) return false;
        if (reportClass !== "Semua") {
          const student = scopedStudents.find((s) => s.id === a.studentId);
          if (!student || student.className !== reportClass) return false;
        }
        return true;
      }),
    [db.attendance, scopedStudents, scopedStudentIds, selectedPeriod, reportMonth, reportStudentId, reportClass]
  );

  const reportCategoryChart = useMemo(
    () =>
      APP_CONFIG.statusOptions.map((st) => ({
        label: st,
        value: filteredReportRows.filter((r) => r.status === st).length,
        colorHex: STATUS_COLORS_HEX[st] || "#059669",
      })),
    [filteredReportRows]
  );

  const reportHomeroomTeacher = useMemo(() => {
    if (reportClass === "Semua") {
      return {
        name: db.school.operator || currentUser?.name || "Operator Sekolah",
        nip: "",
        signature: currentUser?.signature || "",
        roleLabel: "Operator / Wali Kelas",
      };
    }
    const matched = (db.users || []).find(
      (u) => (u.classAssigned || "").trim().toLowerCase() === reportClass.trim().toLowerCase()
    );
    if (matched) {
      return {
        name: matched.name,
        nip: matched.nip || "",
        signature: matched.signature || "",
        roleLabel: `Wali ${reportClass}`,
      };
    }
    return {
      name: currentUser?.name || db.school.operator || "Wali Kelas",
      nip: currentUser?.nip || "",
      signature: currentUser?.signature || "",
      roleLabel: `Wali ${reportClass}`,
    };
  }, [reportClass, db.users, db.school.operator, currentUser]);

  // Titi mangsa otomatis: akhir bulan jika bulan dipilih, atau akhir bulan terakhir semester jika per semester
  const reportTitiMangsaIso = useMemo(() => {
    if (reportMonth !== "Semua") {
      const endOfMonth = getLastDayOfMonthIso(reportMonth);
      if (endOfMonth) return endOfMonth;
    }
    const [yearPart, semPart] = String(selectedPeriod || APP_CONFIG.defaultPeriod).split("-");
    const [y1, y2] = String(yearPart || "2026/2027").split("/");
    const lastYm = semPart === "Genap" ? `${y2}-06` : `${y1}-12`;
    const endOfSemester = getLastDayOfMonthIso(lastYm);
    if (endOfSemester) return endOfSemester;

    const now = new Date();
    const yy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const dd = String(now.getDate()).padStart(2, "0");
    return `${yy}-${mm}-${dd}`;
  }, [reportMonth, selectedPeriod]);

  const reportTitiMangsaLabel = useMemo(
    () => `Mundu, ${formatTanggalIndonesia(reportTitiMangsaIso)}`,
    [reportTitiMangsaIso]
  );

  /* ------------------------------------------------------------------------
   * Ekspor / Impor Excel & Backup .xsp
   * ---------------------------------------------------------------------- */
  const exportUsersExcel = () => {
    const visibleUsers = isAdminOrKepsek ? db.users : db.users.filter((u) => u.id === currentUser?.id);
    const rows = [
      ["No", "NIP", "Nama", "Username", "Password", "Role", "Mengampu"],
      ...visibleUsers.map((u, idx) => [
        idx + 1,
        u.nip || "",
        u.name || "",
        u.username || "",
        u.password || APP_CONFIG.defaultPassword,
        u.role || "guru",
        u.classAssigned || "",
      ]),
    ];
    downloadExcelXml("data_pengguna_siabsen.xls", "Data Pengguna", rows);
    showToast("File Excel (.xls) data pengguna berhasil diunduh.", "success");
  };

  const downloadUsersTemplateExcel = () => {
    const rows = [
      ["No", "NIP", "Nama", "Username", "Password", "Role", "Mengampu"],
      [1, "198501012010011001", "Contoh Guru Kelas", "guru_kelas1", APP_CONFIG.defaultPassword, "guru", "Kelas 1A"],
    ];
    downloadExcelXml("template_data_pengguna_siabsen.xls", "Template Pengguna", rows);
    showToast("Template Excel (.xls) pengguna berhasil diunduh.", "success");
  };

  const handleUsersExcelUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const content = String(ev.target?.result || "");
      let imported = [];
      if (content.includes("<Row>") && content.includes("<Data")) {
        const doc = new DOMParser().parseFromString(content, "text/xml");
        const rows = Array.from(doc.getElementsByTagName("Row"));
        imported = rows
          .slice(1)
          .map((row, idx) => {
            const cells = Array.from(row.getElementsByTagName("Data")).map((d) => (d.textContent || "").trim());
            const roleRaw = (cells[5] || "guru").toLowerCase();
            const role = roleRaw === "admin" || roleRaw === "kepsek" ? roleRaw : "guru";
            return {
              id: `USR-${Date.now()}-${idx}`,
              nip: cells[1] || "",
              name: cells[2] || "",
              username: cells[3] || "",
              password: cells[4] || APP_CONFIG.defaultPassword,
              role,
              classAssigned: cells[6] || "Kelas 1A",
              signature: "",
            };
          })
          .filter((u) => u.name && u.username);
      } else {
        const rows = content.split(/\r?\n/).filter((l) => l.trim());
        imported = rows
          .slice(1)
          .map((line, idx) => {
            const cols = line.split(/[;,]/).map((c) => c.replace(/^"|"$/g, "").trim());
            const roleRaw = (cols[5] || "guru").toLowerCase();
            const role = roleRaw === "admin" || roleRaw === "kepsek" ? roleRaw : "guru";
            return {
              id: `USR-${Date.now()}-${idx}`,
              nip: cols[1] || "",
              name: cols[2] || "",
              username: cols[3] || "",
              password: cols[4] || APP_CONFIG.defaultPassword,
              role,
              classAssigned: cols[6] || "Kelas 1A",
              signature: "",
            };
          })
          .filter((u) => u.name && u.username);
      }
      if (imported.length > 0) {
        setDb((prev) => ({ ...prev, users: [...prev.users, ...imported] }));
        showToast(`${imported.length} data pengguna berhasil diimpor.`, "success");
      } else {
        showToast("Tidak ada baris pengguna valid pada file.", "error");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const exportStudentsExcel = () => {
    const rows = [
      ["No", "NIS", "NISN", "RFID", "Nama Siswa", "JK", "Tempat Lahir", "Tanggal Lahir", "Kelas", "No HP Ortu"],
      ...scopedStudents.map((s, idx) => {
        const nisnCode = String(s.nisn || "").trim();
        return [idx + 1, s.nis, nisnCode, nisnCode || s.rfid, s.name, s.gender, s.birthPlace, s.birthDate, s.className, s.parentPhone];
      }),
    ];
    downloadExcelXml("data_siswa_sdn1_banjarwangunan.xls", "Data Siswa", rows);
    showToast("File Excel (.xls) berhasil diunduh.", "success");
  };

  const exportReportRekapExcel = () => {
    const headers = [
      "No.", "NIS", "NISN", "Nama Siswa", "JK", "Tempat, Tanggal Lahir",
      "Kelas", "Hadir", "Terlambat", "Sakit", "Izin", "Alfa", "Prosentase\nKehadiran (%)",
    ];
    const targetStudents = scopedStudents.filter(
      (s) =>
        (reportClass === "Semua" || s.className === reportClass) &&
        (reportStudentId === "Semua" || s.id === reportStudentId)
    );
    const rows = targetStudents.map((s, idx) => {
      const rowsAtt = filteredReportRows.filter((r) => r.studentId === s.id);
      const h = rowsAtt.filter((r) => r.status === "Hadir").length;
      const t = rowsAtt.filter((r) => r.status === "Terlambat").length;
      const sk = rowsAtt.filter((r) => r.status === "Sakit").length;
      const iz = rowsAtt.filter((r) => r.status === "Izin").length;
      const al = rowsAtt.filter((r) => r.status === "Alfa").length;
      const tot = h + t + sk + iz + al;
      const pct = tot > 0 ? `${(((h + t) / tot) * 100).toFixed(1)}%` : "0.0%";
      return [
        idx + 1,
        s.nis,
        s.nisn,
        s.name,
        s.gender,
        formatTempatTanggalLahir(s.birthPlace, s.birthDate),
        s.className,
        h,
        t,
        sk,
        iz,
        al,
        pct,
      ];
    });

    downloadStyledReportExcel({
      filename: `rekap_kehadiran_${selectedPeriod.replace(/[^a-zA-Z0-9_-]/g, "_")}.xls`,
      sheetName: "Rekap Kehadiran",
      kopText: db.school.kopText,
      title: "REKAPITULASI KEHADIRAN SISWA",
      subtitle: `Periode: ${selectedPeriod} | Kelas: ${reportClass} | Bulan: ${
        reportMonth === "Semua" ? "Semua Bulan" : formatBulanTahunIndonesia(reportMonth)
      }`,
      headers,
      rows,
      signLeft: { name: db.school.principal, nip: db.school.principalNip },
      signRight: {
        placeDate: reportTitiMangsaLabel,
        roleLabel: reportHomeroomTeacher.roleLabel,
        name: reportHomeroomTeacher.name,
        nip: reportHomeroomTeacher.nip,
      },
    });
    showToast("Excel Rekapitulasi Kehadiran berhasil diunduh.", "success");
  };

  const exportReportChartExcel = () => {
    const totalCat = reportCategoryChart.reduce((acc, item) => acc + Number(item.value || 0), 0);
    const headers = ["Kategori Kehadiran", "Jumlah Catatan", "Persentase (%)", "Grafik Batang Excel"];
    const rows = reportCategoryChart.map((item) => {
      const val = Number(item.value || 0);
      const pctNum = totalCat > 0 ? (val / totalCat) * 100 : 0;
      const blocks = Math.max(1, Math.round(pctNum / 4));
      const bar = val > 0 ? "█".repeat(Math.min(25, blocks)) : "-";
      return [item.label, val, `${pctNum.toFixed(1)}%`, bar];
    });

    const chartRows = reportCategoryChart.map((item) => {
      const val = Number(item.value || 0);
      const pctNum = totalCat > 0 ? (val / totalCat) * 100 : 0;
      return {
        label: item.label,
        value: val,
        pctNum,
        color: item.colorHex || STATUS_COLORS_HEX[item.label] || "#059669",
      };
    });

    downloadStyledReportExcel({
      filename: `grafik_kehadiran_${selectedPeriod.replace(/[^a-zA-Z0-9_-]/g, "_")}.xls`,
      sheetName: "Grafik Kehadiran",
      kopText: db.school.kopText,
      title: "REKAPITULASI GRAFIK KEHADIRAN SISWA",
      subtitle: `Periode: ${selectedPeriod} | Kelas: ${reportClass} | Bulan: ${
        reportMonth === "Semua" ? "Semua Bulan" : formatBulanTahunIndonesia(reportMonth)
      }`,
      headers,
      rows,
      chartRows,
      signLeft: { name: db.school.principal, nip: db.school.principalNip },
      signRight: {
        placeDate: reportTitiMangsaLabel,
        roleLabel: reportHomeroomTeacher.roleLabel,
        name: reportHomeroomTeacher.name,
        nip: reportHomeroomTeacher.nip,
      },
    });
    showToast("Excel Grafik Kehadiran berhasil diunduh.", "success");
  };

  const downloadStudentsTemplateExcel = () => {
    const rows = [
      ["No", "NIS", "NISN", "RFID", "Nama Siswa", "JK", "Tempat Lahir", "Tanggal Lahir", "Kelas", "No HP Ortu"],
      [1, "1001", "0154829101", "0154829101", "Contoh Nama Siswa", "L", "Cirebon", "2018-05-14", "Kelas 1A", "081234567890"],
    ];
    downloadExcelXml("template_data_siswa_siabsen.xls", "Template Data Siswa", rows);
    showToast("Template Excel (.xls) berhasil diunduh.", "success");
  };

  const handleExcelOrCsvUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const content = String(ev.target?.result || "");
      let imported = [];
      if (content.includes("<Row>") && content.includes("<Data")) {
        const doc = new DOMParser().parseFromString(content, "text/xml");
        const rows = Array.from(doc.getElementsByTagName("Row"));
        imported = rows
          .slice(1)
          .map((row, idx) => {
            const cells = Array.from(row.getElementsByTagName("Data")).map((d) => (d.textContent || "").trim());
            const nisnCode = cells[2] || "";
            return {
              id: `STD-${Date.now()}-${idx}`,
              nis: cells[1] || `${2000 + idx}`,
              nisn: nisnCode,
              rfid: nisnCode || cells[3] || `RFID-${3000 + idx}`,
              name: cells[4] || "",
              gender: cells[5] === "P" ? "P" : "L",
              birthPlace: cells[6] || "Cirebon",
              birthDate: cells[7] || "2018-01-01",
              className: cells[8] || "Kelas 1A",
              parentPhone: cells[9] || "",
              photo: "",
            };
          })
          .filter((x) => x.name && x.nisn);
      }
      if (imported.length > 0) {
        setDb((prev) => ({ ...prev, students: [...prev.students, ...imported] }));
        showToast(`${imported.length} data siswa berhasil diimpor.`, "success");
      } else {
        showToast("Tidak ada baris valid pada file.", "error");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handleExportXsp = () => {
    const payload = {
      ...db,
      meta: { ...db.meta, format: "xsp", exported_at: new Date().toISOString(), source: APP_CONFIG.backupFilename },
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/octet-stream" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = APP_CONFIG.backupFilename;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Database (.xsp) berhasil diunduh.", "success");
  };

  const handleImportJsonFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(String(ev.target?.result || "{}"));
        if (!Array.isArray(parsed.students) || !Array.isArray(parsed.attendance)) {
          showToast("Struktur file tidak valid.", "error");
          return;
        }
        setDb({ ...DEFAULT_BACKUP_DATA, ...parsed });
        showToast("Backup berhasil dipulihkan.", "success");
      } catch {
        showToast("Gagal membaca file backup.", "error");
      }
    };
    reader.readAsText(file);
  };

  const handleImportJsonText = () => {
    try {
      const parsed = JSON.parse(jsonImportText);
      if (!Array.isArray(parsed.students) || !Array.isArray(parsed.attendance)) {
        showToast("Data harus memiliki students dan attendance.", "error");
        return;
      }
      setDb({ ...DEFAULT_BACKUP_DATA, ...parsed });
      setJsonImportText("");
      showToast("Database berhasil diterapkan.", "success");
    } catch {
      showToast("Format JSON tidak valid.", "error");
    }
  };

  const handleResetDefault = () => {
    setDb(DEFAULT_BACKUP_DATA);
    localStorage.setItem(APP_CONFIG.storageKey, JSON.stringify(DEFAULT_BACKUP_DATA));
    showToast("Database direset ke data bawaan.", "info");
  };

  /* ------------------------------------------------------------------------
   * Render Guard & Toast
   * ---------------------------------------------------------------------- */
  if (runtimeError) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100 p-6">
        <div className="max-w-md w-full bg-white rounded-2xl border border-rose-200 p-6 shadow-lg">
          <div className="flex items-center gap-2 text-rose-600 font-bold text-lg mb-2">
            <AlertCircle className="w-5 h-5" /> Kesalahan Runtime
          </div>
          <p className="text-sm text-slate-600 mb-4">{String(runtimeError)}</p>
          <button
            onClick={() => setRuntimeError(null)}
            className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm font-semibold"
          >
            Muat Ulang
          </button>
        </div>
      </div>
    );
  }

  const ToastBanner = toast ? (
    <div className="fixed bottom-5 right-5 z-50 print:hidden">
      <div
        className={`flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-xl border text-sm font-medium ${
          toast.type === "success"
            ? "bg-emerald-900 text-emerald-50 border-emerald-700"
            : toast.type === "error"
            ? "bg-rose-900 text-rose-50 border-rose-700"
            : "bg-slate-900 text-white border-slate-700"
        }`}
      >
        {toast.type === "success" ? (
          <CheckCircle2 className="w-4 h-4 text-emerald-300" />
        ) : toast.type === "error" ? (
          <XCircle className="w-4 h-4 text-rose-300" />
        ) : (
          <Info className="w-4 h-4 text-sky-300" />
        )}
        <span>{String(toast.message || "")}</span>
      </div>
    </div>
  ) : null;

  /* ------------------------------------------------------------------------
   * Mode Kios
   * ---------------------------------------------------------------------- */
  if (!currentUser && kioskMode) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-950 via-slate-900 to-teal-950 text-white p-4 sm:p-6 flex flex-col">
        {ToastBanner}
        <header className="max-w-6xl w-full mx-auto flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center">
              <ScanLine className="w-6 h-6 text-emerald-300" />
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-bold">Mode Kios Tap / Scan Kartu — {db.school.name}</h1>
              <p className="text-xs text-emerald-200/80">
                Periode: {selectedPeriod} • Batas Terlambat: {formatJam24Indonesia(db.school.lateThreshold)} WIB
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setSoundEnabled((s) => !s)}
              className="px-3 py-2 rounded-xl bg-white/10 text-xs font-medium flex items-center gap-1.5"
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}{" "}
              {soundEnabled ? "Suara Beep Aktif" : "Suara Mati"}
            </button>
            <button
              onClick={() => {
                stopCamera();
                setKioskMode(false);
              }}
              className="px-4 py-2 rounded-xl bg-emerald-500 text-slate-950 text-xs font-bold flex items-center gap-1.5"
            >
              <LogOut className="w-4 h-4" /> Kembali ke Login
            </button>
          </div>
        </header>

        <main className="max-w-6xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 py-6 flex-1">
          <div className="lg:col-span-7 bg-white/5 border border-white/10 rounded-3xl p-5 space-y-4">
            <div className="grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-slate-950/70 border border-white/10">
              <button
                type="button"
                onClick={() => setScanMode("masuk")}
                className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-extrabold transition-all flex items-center justify-center gap-2 ${
                  scanMode === "masuk" ? "bg-emerald-500 text-slate-950 shadow-lg" : "text-slate-300 hover:bg-white/10"
                }`}
              >
                <ScanLine className="w-4 h-4" /> Scan Masuk
              </button>
              <button
                type="button"
                onClick={() => setScanMode("pulang")}
                className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-extrabold transition-all flex items-center justify-center gap-2 ${
                  scanMode === "pulang" ? "bg-sky-400 text-slate-950 shadow-lg" : "text-slate-300 hover:bg-white/10"
                }`}
              >
                <LogOut className="w-4 h-4" /> Scan Pulang
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-bold text-base flex items-center gap-2">
                <Camera className="w-5 h-5 text-emerald-400" /> Pemindai Kamera Barcode / QR
              </h2>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleSwitchFacing("environment")}
                  className={`px-2.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 ${
                    cameraFacing === "environment" && !selectedDeviceId
                      ? "bg-teal-400 text-slate-950"
                      : "bg-white/10 text-white hover:bg-white/20"
                  }`}
                >
                  <SwitchCamera className="w-3.5 h-3.5" /> Belakang
                </button>
                <button
                  type="button"
                  onClick={() => handleSwitchFacing("user")}
                  className={`px-2.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 ${
                    cameraFacing === "user" && !selectedDeviceId
                      ? "bg-teal-400 text-slate-950"
                      : "bg-white/10 text-white hover:bg-white/20"
                  }`}
                >
                  <SwitchCamera className="w-3.5 h-3.5" /> Depan
                </button>
                {!cameraActive ? (
                  <button
                    onClick={() => startCamera()}
                    className="px-3.5 py-1.5 rounded-xl bg-emerald-500 text-slate-950 text-xs font-bold"
                  >
                    Aktifkan Kamera
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => scanCurrentVideoFrame(true)}
                      className="px-3 py-1.5 rounded-xl bg-sky-400 text-slate-950 text-xs font-bold"
                    >
                      Scan Frame
                    </button>
                    <button
                      onClick={stopCamera}
                      className="px-3.5 py-1.5 rounded-xl bg-rose-500 text-white text-xs font-bold"
                    >
                      Matikan
                    </button>
                  </>
                )}
                <label className="px-3 py-1.5 rounded-xl bg-amber-300 text-slate-950 text-xs font-bold cursor-pointer">
                  Foto Kartu
                  <input type="file" accept="image/*" capture="environment" onChange={handleScanImageFile} className="hidden" />
                </label>
              </div>
            </div>

            {cameraDevices.length > 0 && (
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-emerald-200 font-semibold shrink-0">Perangkat Kamera:</span>
                <select
                  value={selectedDeviceId}
                  onChange={(e) => {
                    const nextId = e.target.value;
                    setSelectedDeviceId(nextId);
                    if (cameraActive) startCamera({ deviceId: nextId });
                  }}
                  className="flex-1 px-2.5 py-1.5 rounded-xl bg-slate-900 border border-white/20 text-xs text-white"
                >
                  <option value="">
                    Otomatis ({cameraFacing === "user" ? "Kamera Depan" : "Kamera Belakang"})
                  </option>
                  {cameraDevices.map((d, idx) => (
                    <option key={d.deviceId || idx} value={d.deviceId}>
                      {d.label || `Kamera ${idx + 1}`}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="aspect-video rounded-2xl bg-slate-950 border border-white/10 overflow-hidden flex items-center justify-center relative">
              <video ref={videoRef} className={`w-full h-full object-cover ${cameraActive ? "block" : "hidden"}`} muted playsInline />
              {cameraActive && <SquareScannerOverlay />}
              {!cameraActive && (
                <div className="text-center p-6 space-y-2">
                  <QrCode className="w-12 h-12 text-emerald-400/70 mx-auto" />
                  <p className="text-sm text-slate-300">Pilih Kamera Belakang / Depan lalu klik Aktifkan Kamera.</p>
                  {cameraError && <p className="text-xs text-amber-300">{cameraError}</p>}
                </div>
              )}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-emerald-100/85 bg-slate-950/60 px-3.5 py-2 rounded-xl border border-white/10">
              <span>
                {cameraActive ? "Auto-scan aktif..." : "Kamera nonaktif"} • Engine: <strong>{scannerEngineLabel}</strong>
              </span>
              <span>
                Resolusi: <strong>{cameraResolution}</strong> • Frame: <strong>{framesScannedCount}</strong> ({liveFps} FPS)
              </span>
              <span className="truncate max-w-full">
                Raw Terakhir: <strong>{lastRawBarcode || "-"}</strong>
              </span>
            </div>
            {scanGuideNote && (
              <div className="px-3.5 py-2 rounded-xl bg-amber-500/15 border border-amber-400/40 text-amber-200 text-xs">
                {scanGuideNote}
              </div>
            )}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                processTapAttendance(scanInput, "RFID/QR");
              }}
              className="flex flex-col sm:flex-row gap-2.5"
            >
              <input
                type="text"
                value={scanInput}
                onChange={(e) => setScanInput(e.target.value)}
                placeholder="Ketik / Scan NISN, RFID, atau Barcode..."
                className="flex-1 px-4 py-3 rounded-xl bg-slate-950/80 border border-white/15 text-sm text-white"
              />
              <button
                type="submit"
                className={`px-5 py-3 rounded-xl text-slate-950 font-bold text-sm ${
                  scanMode === "pulang" ? "bg-sky-400" : "bg-emerald-500"
                }`}
              >
                {scanMode === "pulang" ? "Tap Pulang" : "Tap Masuk"}
              </button>
            </form>
          </div>
          <div className="lg:col-span-5 bg-white text-slate-900 rounded-3xl p-6 shadow-2xl flex flex-col justify-center">
            <div className={`text-xs font-bold uppercase mb-3 ${scanMode === "pulang" ? "text-sky-700" : "text-emerald-700"}`}>
              {scanMode === "pulang" ? "Status Scan Pulang Terakhir" : "Status Scan Masuk Terakhir"}
            </div>
            {!lastTapResult ? (
              <div className="py-12 text-center text-slate-400 text-sm">
                Silakan hadapkan kartu QR/Barcode ke kotak persegi atau tap RFID.
              </div>
            ) : lastTapResult.ok ? (
              <div className="space-y-4">
                <div className={`flex items-center gap-3 ${lastTapResult.mode === "pulang" ? "text-sky-700" : "text-emerald-700"}`}>
                  <CheckCircle2 className="w-10 h-10 shrink-0" />
                  <div>
                    <div
                      className={`text-xs font-black uppercase tracking-wide ${
                        lastTapResult.mode === "pulang" ? "text-sky-600" : "text-emerald-600"
                      }`}
                    >
                      {lastTapResult.mode === "pulang" ? "SCAN PULANG • Berhasil Tercatat!" : "SCAN MASUK • Berhasil Tercatat!"}
                    </div>
                    <div className="text-xl font-black text-slate-900">{lastTapResult.student.name}</div>
                  </div>
                </div>
                <div className="text-xs text-slate-600 bg-slate-50 rounded-xl p-3 border border-slate-200">
                  Kelas: <strong>{lastTapResult.student.className}</strong> • NISN: <strong>{lastTapResult.student.nisn}</strong>
                </div>
                <div
                  className={`p-4 rounded-2xl border-2 flex items-center justify-between ${
                    lastTapResult.mode === "pulang" ? "bg-sky-50 border-sky-300" : "bg-emerald-50 border-emerald-300"
                  }`}
                >
                  <span className={`text-xl font-black ${lastTapResult.mode === "pulang" ? "text-sky-900" : "text-emerald-900"}`}>
                    {lastTapResult.status}
                  </span>
                  <span className={`text-sm font-bold ${lastTapResult.mode === "pulang" ? "text-sky-800" : "text-emerald-800"}`}>
                    {formatJam24Indonesia(lastTapResult.time)} WIB • {lastTapResult.method}
                  </span>
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-2xl bg-rose-50 border-2 border-rose-300 text-rose-800 text-sm font-semibold flex items-start gap-2.5">
                <XCircle className="w-6 h-6 text-rose-600 shrink-0 mt-0.5" />
                <div>
                  <div className="font-black text-rose-900">Gagal Memindai Kartu</div>
                  <div className="text-xs mt-1">{lastTapResult.message}</div>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    );
  }

  /* ------------------------------------------------------------------------
   * Halaman Login
   * ---------------------------------------------------------------------- */
  if (!currentUser) {
    return (
      <div className="min-h-screen relative flex items-center justify-center p-4 overflow-hidden">
        <KidFriendlySchoolBackdrop />
        {ToastBanner}
        <div className="relative z-10 max-w-5xl w-full grid grid-cols-1 lg:grid-cols-12 bg-white/95 backdrop-blur-md rounded-3xl shadow-2xl border border-emerald-200 overflow-hidden">
          <div className="lg:col-span-6 bg-gradient-to-br from-emerald-700 via-teal-700 to-sky-800 text-white p-8 sm:p-10 flex flex-col justify-between">
            <div className="space-y-4">
              <h1 className="text-2xl sm:text-3xl font-black leading-snug">Selamat Datang di SiAbsen Digital</h1>
              <p className="text-emerald-100/95 text-sm">
                {db.school.name} • {db.school.district}, {db.school.regency}
              </p>
            </div>
            <div className="pt-8 border-t border-white/20">
              <button
                type="button"
                onClick={() => setKioskMode(true)}
                className="w-full py-3.5 px-4 rounded-2xl bg-amber-300 hover:bg-amber-200 text-slate-950 font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg"
              >
                <ScanLine className="w-5 h-5" /> Mode Kios Tap / Scan Kartu
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 p-8 sm:p-10 flex flex-col justify-center">
            <h2 className="text-2xl font-extrabold text-slate-900 mb-1">Masuk ke Sistem</h2>
            <p className="text-sm text-slate-500 mb-5">Pilih peran, tahun ajaran, lalu masukkan username dan password Anda.</p>
            <form onSubmit={handleLoginSubmit} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Pilihan Peran</label>
                  <select
                    value={loginRoleFilter}
                    onChange={(e) => setLoginRoleFilter(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-sm font-semibold"
                  >
                    <option value="admin">Admin / Operator Sekolah</option>
                    <option value="kepsek">Kepala Sekolah</option>
                    <option value="guru">Guru Kelas / Wali Kelas / Mapel</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Tahun Ajaran</label>
                  <select
                    value={selectedPeriod}
                    onChange={(e) => setSelectedPeriod(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-sm font-medium"
                  >
                    {db.academicPeriods.map((p) => (
                      <option key={p.id} value={p.id}>
                        TP {p.year} — {p.semester}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Username"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
              <div className="relative">
                <input
                  type={showLoginPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  className="w-full px-4 py-2.5 pr-11 rounded-xl border border-slate-300 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowLoginPassword((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"
                >
                  {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {loginError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">{loginError}</div>
              )}
              <button type="submit" className="w-full py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm">
                Login
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  /* ------------------------------------------------------------------------
   * Aplikasi Utama
   * ---------------------------------------------------------------------- */
  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "scan", label: "Scan & Absensi", icon: ScanLine },
    { id: "report", label: "Cetak Laporan", icon: Printer },
    { id: "students", label: "Cetak Kartu QR Siswa", icon: CreditCard },
    { id: "settings", label: "Pengaturan DB", icon: Settings },
    ...(isAdminOrKepsek ? [{ id: "backup", label: "Backup & Reset", icon: Database }] : []),
  ];

  const allowedSettingsTabs = [
    { id: "school", label: "Profil & Kop Sekolah", adminOnly: true },
    { id: "schedules", label: "Jam Masuk & Pulang", adminOnly: true },
    { id: "users", label: "Pengguna", adminOnly: false },
    { id: "students", label: "Data Siswa", adminOnly: false },
    { id: "holidays", label: "Hari Libur", adminOnly: true },
    { id: "periods", label: "Tahun Ajaran", adminOnly: true },
  ].filter((t) => (!t.adminOnly ? true : isAdminOrKepsek));

  const activeTargetDate =
    dashboardDateFilter !== "Semua"
      ? dashboardDateFilter
      : uniqueDatesInPeriod[0] || new Date().toISOString().slice(0, 10);

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex flex-col">
      {ToastBanner}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200 print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {db.school.schoolLogo ? (
              <img
                src={db.school.schoolLogo}
                alt="Logo Sekolah"
                className="w-10 h-10 rounded-xl object-contain border border-slate-200 bg-white shrink-0"
              />
            ) : (
              <div className="w-10 h-10 rounded-xl bg-emerald-700 text-white flex items-center justify-center shrink-0">
                <School className="w-5 h-5" />
              </div>
            )}
            <div className="truncate">
              <div className="text-sm sm:text-base font-extrabold truncate">SiAbsen Digital</div>
              <div className="text-[11px] text-slate-500 truncate">
                {currentUser.name} ({currentUser.username}) • {currentUser.classAssigned}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value)}
              className="hidden sm:block px-3 py-1.5 rounded-xl border border-slate-300 bg-slate-50 text-xs font-semibold"
            >
              {db.academicPeriods.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.year} • {p.semester}
                </option>
              ))}
            </select>
            <button
              onClick={() => setSoundEnabled((s) => !s)}
              title={soundEnabled ? "Suara Beep Aktif" : "Suara Mati"}
              className="p-2 rounded-xl border border-slate-200"
            >
              {soundEnabled ? <Volume2 className="w-4 h-4 text-emerald-700" /> : <VolumeX className="w-4 h-4 text-slate-400" />}
            </button>
            <button
              onClick={handleLogout}
              className="px-3 py-2 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold flex items-center gap-1.5"
            >
              <LogOut className="w-4 h-4" /> <span className="hidden sm:inline">Keluar</span>
            </button>
          </div>
        </div>
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center gap-1.5 overflow-x-auto pb-2.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 whitespace-nowrap ${
                  activeTab === item.id ? "bg-emerald-700 text-white" : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <Icon className="w-4 h-4" /> {item.label}
              </button>
            );
          })}
        </nav>
      </header>

      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 flex-1">
        {activeTab === "dashboard" && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-extrabold text-slate-900">Ringkasan & Diagram Lingkaran</h2>
                <p className="text-xs text-slate-500">
                  Periode: {selectedPeriod} • Total Catatan: {periodAttendance.length}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
              {[
                { label: "Hadir", val: kpiCounts.Hadir, color: "text-emerald-700 bg-emerald-50 border-emerald-200" },
                { label: "Terlambat", val: kpiCounts.Terlambat, color: "text-amber-700 bg-amber-50 border-amber-200" },
                { label: "Sakit", val: kpiCounts.Sakit, color: "text-sky-700 bg-sky-50 border-sky-200" },
                { label: "Izin", val: kpiCounts.Izin, color: "text-indigo-700 bg-indigo-50 border-indigo-200" },
                { label: "Alfa", val: kpiCounts.Alfa, color: "text-rose-700 bg-rose-50 border-rose-200" },
              ].map((kpi) => (
                <div key={kpi.label} className={`rounded-2xl border p-4 shadow-sm ${kpi.color}`}>
                  <div className="text-xs font-bold uppercase opacity-80">{kpi.label}</div>
                  <div className="text-3xl font-black mt-1">{kpi.val}</div>
                </div>
              ))}
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  { id: "hari", label: "Per Hari" },
                  { id: "kelas", label: "Per Kelas" },
                  { id: "semester", label: "Per Semester" },
                  { id: "sekolah", label: "Per Sekolah" },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setChartScope(opt.id)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold ${
                      chartScope === opt.id ? "bg-emerald-700 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-slate-500" />
                  <select
                    value={dashboardMonthFilter}
                    onChange={(e) => {
                      setDashboardMonthFilter(e.target.value);
                      setDashboardDateFilter("Semua");
                    }}
                    className="px-3 py-1.5 rounded-xl border border-slate-300 bg-slate-50 text-xs font-semibold"
                  >
                    <option value="Semua">Semua Bulan</option>
                    {dashboardMonths.map((m) => (
                      <option key={m} value={m}>
                        {formatBulanTahunIndonesia(m)}
                      </option>
                    ))}
                  </select>
                </div>
                <select
                  value={dashboardDateFilter}
                  onChange={(e) => setDashboardDateFilter(e.target.value)}
                  className="px-3 py-1.5 rounded-xl border border-slate-300 bg-slate-50 text-xs font-semibold"
                >
                  <option value="Semua">Semua Tanggal</option>
                  {uniqueDatesInPeriod
                    .filter((d) => dashboardMonthFilter === "Semua" || d.startsWith(dashboardMonthFilter))
                    .map((d) => (
                      <option key={d} value={d}>
                        {formatTanggalIndonesia(d)}
                      </option>
                    ))}
                </select>
              </div>
            </div>

            {chartScope === "kelas" && (
              <div className="flex items-center gap-2 bg-white rounded-2xl border border-slate-200 p-3 shadow-sm">
                <span className="text-xs font-bold text-slate-600">Pilih Kelas:</span>
                <select
                  value={chartClassFilter}
                  onChange={(e) => setChartClassFilter(e.target.value)}
                  className="px-3 py-1.5 rounded-xl border border-slate-300 bg-slate-50 text-xs font-semibold"
                >
                  {dynamicClasses.map((cls) => (
                    <option key={cls} value={cls}>
                      {cls}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {chartScope === "semester" && (
              <div className="flex items-center gap-2 bg-white rounded-2xl border border-slate-200 p-3 shadow-sm">
                <span className="text-xs font-bold text-slate-600">Pilih Semester:</span>
                <select
                  value={chartSemesterFilter}
                  onChange={(e) => setChartSemesterFilter(e.target.value)}
                  className="px-3 py-1.5 rounded-xl border border-slate-300 bg-slate-50 text-xs font-semibold"
                >
                  <option value="Ganjil">Ganjil</option>
                  <option value="Genap">Genap</option>
                </select>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <CategoryDonutChart
                title="Status Kehadiran"
                subtitle={pieScopeLabel}
                items={statusPieItems}
                totalRecords={pieScopeAttendance.length}
                variant="donut"
              />
              <CategoryDonutChart
                title="Kehadiran per Kelas"
                subtitle={pieScopeLabel}
                items={classPieItems}
                totalRecords={pieScopeAttendance.length}
                variant="pie"
              />
              <CategoryDonutChart
                title="Berdasarkan Jenis Kelamin"
                subtitle={pieScopeLabel}
                items={genderPieItems}
                totalRecords={pieScopeAttendance.length}
                variant="donut"
              />
              <CategoryDonutChart
                title="Metode Absensi"
                subtitle={pieScopeLabel}
                items={methodPieItems}
                totalRecords={pieScopeAttendance.length}
                variant="pie"
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <VerticalBarChart
                title="Hadir & Terlambat per Kelas"
                subtitle={selectedPeriod}
                data={classChartData}
              />
              <VerticalBarChart
                title="Aktivitas Bulanan"
                subtitle="Total catatan absensi per bulan"
                data={monthChartData}
              />
              <VerticalBarChart
                title="Perbandingan Semester"
                subtitle="Ganjil vs Genap"
                data={semesterComparisonData}
              />
            </div>
          </div>
        )}

        {activeTab === "scan" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
              <div className="grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-slate-100 border border-slate-200">
                <button
                  type="button"
                  onClick={() => setScanMode("masuk")}
                  className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-extrabold transition-all flex items-center justify-center gap-2 ${
                    scanMode === "masuk" ? "bg-emerald-700 text-white shadow" : "text-slate-600 hover:bg-white"
                  }`}
                >
                  <ScanLine className="w-4 h-4" /> Scan Masuk
                </button>
                <button
                  type="button"
                  onClick={() => setScanMode("pulang")}
                  className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-extrabold transition-all flex items-center justify-center gap-2 ${
                    scanMode === "pulang" ? "bg-sky-700 text-white shadow" : "text-slate-600 hover:bg-white"
                  }`}
                >
                  <LogOut className="w-4 h-4" /> Scan Pulang
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-bold text-sm flex items-center gap-2 text-slate-900">
                  <Camera className="w-4 h-4 text-emerald-700" /> Pemindai Kamera Barcode / QR
                </h2>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleSwitchFacing("environment")}
                    className={`px-2.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 ${
                      cameraFacing === "environment" && !selectedDeviceId
                        ? "bg-teal-600 text-white"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                    }`}
                  >
                    <SwitchCamera className="w-3.5 h-3.5" /> Belakang
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSwitchFacing("user")}
                    className={`px-2.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 ${
                      cameraFacing === "user" && !selectedDeviceId
                        ? "bg-teal-600 text-white"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                    }`}
                  >
                    <SwitchCamera className="w-3.5 h-3.5" /> Depan
                  </button>
                  {!cameraActive ? (
                    <button
                      type="button"
                      onClick={() => startCamera()}
                      className="px-3.5 py-1.5 rounded-xl bg-emerald-700 text-white text-xs font-bold"
                    >
                      Aktifkan Kamera
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => scanCurrentVideoFrame(true)}
                        className="px-3 py-1.5 rounded-xl bg-sky-600 text-white text-xs font-bold"
                      >
                        Scan Frame
                      </button>
                      <button
                        type="button"
                        onClick={stopCamera}
                        className="px-3.5 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-bold"
                      >
                        Matikan
                      </button>
                    </>
                  )}
                  <label className="px-3 py-1.5 rounded-xl bg-amber-100 text-amber-900 border border-amber-200 text-xs font-bold cursor-pointer">
                    Foto Kartu
                    <input type="file" accept="image/*" capture="environment" onChange={handleScanImageFile} className="hidden" />
                  </label>
                </div>
              </div>

              <div className="aspect-video rounded-2xl bg-slate-950 border border-slate-300 overflow-hidden flex items-center justify-center relative">
                <video ref={videoRef} className={`w-full h-full object-cover ${cameraActive ? "block" : "hidden"}`} muted playsInline />
                {cameraActive && <SquareScannerOverlay />}
                {!cameraActive && (
                  <div className="text-center p-6 space-y-2">
                    <QrCode className="w-12 h-12 text-emerald-400/70 mx-auto" />
                    <p className="text-sm text-slate-300">Pilih Kamera Belakang / Depan lalu klik Aktifkan Kamera.</p>
                    {cameraError && <p className="text-xs text-amber-300">{cameraError}</p>}
                  </div>
                )}
              </div>

              {scanGuideNote && (
                <div className="px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs">
                  {scanGuideNote}
                </div>
              )}

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  processTapAttendance(scanInput, "RFID/QR", scanStatus);
                }}
                className="flex flex-col sm:flex-row gap-2.5"
              >
                <input
                  type="text"
                  value={scanInput}
                  onChange={(e) => setScanInput(e.target.value)}
                  placeholder="Ketik / Scan NISN, RFID, atau nama siswa..."
                  className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
                <select
                  value={scanStatus}
                  onChange={(e) => setScanStatus(e.target.value)}
                  className="px-3 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-xs font-bold"
                >
                  {APP_CONFIG.statusOptions.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
                <button
                  type="submit"
                  className={`px-5 py-2.5 rounded-xl text-white font-bold text-sm ${
                    scanMode === "pulang" ? "bg-sky-700" : "bg-emerald-700"
                  }`}
                >
                  {scanMode === "pulang" ? "Tap Pulang" : "Tap Masuk"}
                </button>
              </form>

              {lastTapResult && (
                <div
                  className={`p-3.5 rounded-xl border text-xs font-semibold flex items-center gap-2 ${
                    lastTapResult.ok
                      ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                      : "bg-rose-50 border-rose-200 text-rose-800"
                  }`}
                >
                  {lastTapResult.ok ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  ) : (
                    <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  )}
                  <span>
                    {lastTapResult.ok
                      ? `${lastTapResult.student.name} (${lastTapResult.student.className}) — ${lastTapResult.status} • ${formatJam24Indonesia(lastTapResult.time)} WIB`
                      : lastTapResult.message}
                  </span>
                </div>
              )}
            </div>

            <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-extrabold text-slate-900">Riwayat Absensi Terbaru</h3>
                <span className="text-[11px] font-bold text-slate-500">{selectedPeriod}</span>
              </div>
              <div className="overflow-y-auto max-h-[520px] space-y-2 pr-1">
                {db.attendance
                  .filter((a) => scopedStudentIds.has(a.studentId) && a.period === selectedPeriod)
                  .slice(0, 40)
                  .map((a) => {
                    const student = scopedStudents.find((s) => s.id === a.studentId);
                    if (!student) return null;
                    return (
                      <div key={a.id} className="p-3 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-slate-900 truncate">{student.name}</div>
                          <div className="text-[11px] text-slate-500">
                            {student.className} • {formatTanggalIndonesia(a.date)} • Masuk: {a.timeIn || "-"} • Pulang: {a.timeOut || "-"}
                          </div>
                        </div>
                        <select
                          value={a.status}
                          onChange={(e) => updateAttendanceStatus(a.id, e.target.value)}
                          className={`px-2 py-1 rounded-lg border text-[11px] font-bold ${STATUS_STYLE[a.status] || "bg-slate-100 text-slate-700"}`}
                        >
                          {APP_CONFIG.statusOptions.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </div>
                    );
                  })}
              </div>
            </div>
          </div>
        )}

        {activeTab === "report" && (
          <div className="space-y-5">
            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-wrap items-center justify-between gap-3 print:hidden">
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex rounded-xl bg-slate-100 p-1">
                  <button
                    type="button"
                    onClick={() => setReportSubView("rekap")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                      reportSubView === "rekap" ? "bg-emerald-700 text-white" : "text-slate-600"
                    }`}
                  >
                    Tabel Rekapitulasi
                  </button>
                  <button
                    type="button"
                    onClick={() => setReportSubView("grafik")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                      reportSubView === "grafik" ? "bg-emerald-700 text-white" : "text-slate-600"
                    }`}
                  >
                    Grafik Kehadiran
                  </button>
                </div>
                <select
                  value={selectedPeriod}
                  onChange={(e) => {
                    setSelectedPeriod(e.target.value);
                    setReportMonth("Semua");
                  }}
                  title="Pilih Semester / Tahun Ajaran"
                  className="px-3 py-1.5 rounded-xl border border-indigo-300 bg-indigo-50 text-indigo-900 text-xs font-semibold"
                >
                  {db.academicPeriods.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.year} • {p.semester} {p.active ? "(Aktif)" : "(Berlalu)"}
                    </option>
                  ))}
                </select>
                <select
                  value={reportClass}
                  onChange={(e) => setReportClass(e.target.value)}
                  className="px-3 py-1.5 rounded-xl border border-slate-300 bg-slate-50 text-xs font-semibold"
                >
                  <option value="Semua">Semua Kelas</option>
                  {dynamicClasses.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <select
                  value={reportMonth}
                  onChange={(e) => setReportMonth(e.target.value)}
                  className="px-3 py-1.5 rounded-xl border border-slate-300 bg-slate-50 text-xs font-semibold"
                >
                  <option value="Semua">Semua Bulan</option>
                  {uniqueMonths.map((m) => (
                    <option key={m} value={m}>
                      {formatBulanTahunIndonesia(m)}
                    </option>
                  ))}
                </select>
                <select
                  value={reportStudentId}
                  onChange={(e) => setReportStudentId(e.target.value)}
                  className="px-3 py-1.5 rounded-xl border border-slate-300 bg-slate-50 text-xs font-semibold max-w-[180px]"
                >
                  <option value="Semua">Semua Siswa</option>
                  {scopedStudents
                    .filter((s) => reportClass === "Semua" || s.className === reportClass)
                    .map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                </select>
                <select
                  value={printOrientation}
                  onChange={(e) => setPrintOrientation(e.target.value)}
                  className="px-3 py-1.5 rounded-xl border border-slate-300 bg-slate-50 text-xs font-semibold"
                >
                  <option value="portrait">A4 Portrait</option>
                  <option value="landscape">A4 Landscape</option>
                </select>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={reportSubView === "rekap" ? exportReportRekapExcel : exportReportChartExcel}
                  className="px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold flex items-center gap-1.5"
                >
                  <FileSpreadsheet className="w-4 h-4" /> Ekspor Excel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setReportSubView("rekap");
                    setReportMonth("Semua");
                    setReportStudentId("Semua");
                    if (reportClass === "Semua" && dynamicClasses.length > 0) {
                      showToast("Menyiapkan cetak rekap per semester untuk semua kelas.", "info");
                    } else {
                      showToast(`Menyiapkan cetak rekap per semester untuk ${reportClass}.`, "info");
                    }
                    setTimeout(() => triggerPrint("report"), 150);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-indigo-700 hover:bg-indigo-800 text-white text-xs font-bold flex items-center gap-1.5"
                >
                  <Printer className="w-4 h-4" /> Cetak Per Semester
                </button>
                <button
                  type="button"
                  onClick={() => triggerPrint("report")}
                  className="px-4 py-2 rounded-xl bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5"
                >
                  <Printer className="w-4 h-4" /> Cetak PDF / Print
                </button>
              </div>
            </div>

            <div
              className={`print-report-area bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm ${
                printOrientation === "landscape" ? "max-w-none" : "max-w-5xl mx-auto"
              }`}
            >
              <div className="report-header-kop flex items-center justify-between gap-4 border-b-4 border-double border-slate-900 pb-3 mb-4">
                <div className="w-16 h-16 shrink-0 flex items-center justify-center">
                  {db.school.pemdaLogo ? (
                    <img src={db.school.pemdaLogo} alt="Logo Pemda" className="max-h-16 object-contain" />
                  ) : (
                    <School className="w-10 h-10 text-slate-400" />
                  )}
                </div>
                <div className="flex-1 text-center whitespace-pre-line text-xs font-bold text-slate-900 leading-snug">
                  {db.school.kopText}
                </div>
                <div className="w-16 h-16 shrink-0 flex items-center justify-center">
                  {db.school.schoolLogo ? (
                    <img src={db.school.schoolLogo} alt="Logo Sekolah" className="max-h-16 object-contain" />
                  ) : (
                    <School className="w-10 h-10 text-emerald-700" />
                  )}
                </div>
              </div>

              {(() => {
                const [yearPart, semPart] = String(selectedPeriod || APP_CONFIG.defaultPeriod).split("-");
                const isSemesterMode = reportMonth === "Semua";
                const monthLabel = isSemesterMode ? "" : formatBulanTahunIndonesia(reportMonth);
                const classLabel = reportClass === "Semua" ? "Semua Kelas" : reportClass;
                return (
                  <div className="text-center mb-4 space-y-0.5 text-slate-900">
                    <h2 className="text-sm sm:text-base font-extrabold uppercase tracking-wide">
                      {reportSubView === "rekap"
                        ? "Rekapitulasi Kehadiran Siswa"
                        : "Rekapitulasi Grafik Kehadiran Siswa"}
                    </h2>
                    <div className="text-xs font-bold uppercase">{db.school.name}</div>
                    <div className="text-[11px] font-semibold text-slate-700">
                      Kelas: {classLabel}
                      {!isSemesterMode && <> • Bulan: {monthLabel}</>} • Semester: {semPart || "-"} • Tahun Ajaran:{" "}
                      {yearPart || "-"}
                    </div>
                  </div>
                );
              })()}

              {reportSubView === "rekap" ? (
                <div className="overflow-x-auto mb-6">
                  <table className="w-full text-left border-collapse text-[11px] border border-slate-800">
                    <thead>
                      <tr className="bg-slate-100 text-slate-900">
                        <th className="border border-slate-800 p-1.5 text-center">No.</th>
                        <th className="border border-slate-800 p-1.5 text-center">NIS</th>
                        <th className="border border-slate-800 p-1.5 text-center">NISN</th>
                        <th className="border border-slate-800 p-1.5 text-center">Nama Siswa</th>
                        <th className="border border-slate-800 p-1.5 text-center">JK</th>
                        <th className="border border-slate-800 p-1.5 text-center">Tempat, Tanggal Lahir</th>
                        <th className="border border-slate-800 p-1.5 text-center">Kelas</th>
                        <th className="border border-slate-800 p-1.5 text-center">H</th>
                        <th className="border border-slate-800 p-1.5 text-center">T</th>
                        <th className="border border-slate-800 p-1.5 text-center">S</th>
                        <th className="border border-slate-800 p-1.5 text-center">I</th>
                        <th className="border border-slate-800 p-1.5 text-center">A</th>
                        <th className="border border-slate-800 p-1.5 text-center leading-tight">
                          Prosentase
                          <br />
                          Kehadiran (%)
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {scopedStudents
                        .filter(
                          (s) =>
                            (reportClass === "Semua" || s.className === reportClass) &&
                            (reportStudentId === "Semua" || s.id === reportStudentId)
                        )
                        .map((s, idx) => {
                          const rows = filteredReportRows.filter((r) => r.studentId === s.id);
                          const h = rows.filter((r) => r.status === "Hadir").length;
                          const t = rows.filter((r) => r.status === "Terlambat").length;
                          const sk = rows.filter((r) => r.status === "Sakit").length;
                          const iz = rows.filter((r) => r.status === "Izin").length;
                          const al = rows.filter((r) => r.status === "Alfa").length;
                          const tot = h + t + sk + iz + al;
                          const pct = tot > 0 ? (((h + t) / tot) * 100).toFixed(1) : "0.0";
                          return (
                            <tr key={s.id}>
                              <td className="border border-slate-800 p-1.5 text-center">{idx + 1}</td>
                              <td className="border border-slate-800 p-1.5 text-center">{s.nis}</td>
                              <td className="border border-slate-800 p-1.5 text-center">{s.nisn}</td>
                              <td className="border border-slate-800 p-1.5 font-semibold">{s.name}</td>
                              <td className="border border-slate-800 p-1.5 text-center">{s.gender}</td>
                              <td className="border border-slate-800 p-1.5 text-center">
                                {formatTempatTanggalLahir(s.birthPlace, s.birthDate)}
                              </td>
                              <td className="border border-slate-800 p-1.5 text-center">{s.className}</td>
                              <td className="border border-slate-800 p-1.5 text-center">{h}</td>
                              <td className="border border-slate-800 p-1.5 text-center">{t}</td>
                              <td className="border border-slate-800 p-1.5 text-center">{sk}</td>
                              <td className="border border-slate-800 p-1.5 text-center">{iz}</td>
                              <td className="border border-slate-800 p-1.5 text-center">{al}</td>
                              <td className="border border-slate-800 p-1.5 text-center font-bold">{pct}%</td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="print-break-avoid mb-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <VerticalBarChart title="Grafik Kategori Kehadiran" subtitle={selectedPeriod} data={reportCategoryChart} />
                  <VerticalBarChart title="Kehadiran per Kelas" subtitle={selectedPeriod} data={classChartData} />
                </div>
              )}

              <div className="print-break-avoid grid grid-cols-2 gap-8 pt-4 text-xs text-slate-800">
                <div className="text-center relative">
                  <p>Mengetahui,</p>
                  <p className="font-semibold">Kepala Sekolah</p>
                  <div className="h-20 flex items-center justify-center relative">
                    {db.school.schoolStamp && (
                      <img src={db.school.schoolStamp} alt="Cap" className="h-16 object-contain opacity-75 absolute -translate-x-5" />
                    )}
                    {db.school.principalSig && (
                      <img src={db.school.principalSig} alt="TTD" className="h-14 object-contain relative z-10" />
                    )}
                  </div>
                  <p className="font-bold underline">{db.school.principal}</p>
                  <p>NIP. {db.school.principalNip}</p>
                </div>
                <div className="text-center">
                  <p>{reportTitiMangsaLabel}</p>
                  <p className="font-semibold">{reportHomeroomTeacher.roleLabel}</p>
                  <div className="h-20 flex items-center justify-center">
                    {reportHomeroomTeacher.signature && (
                      <img src={reportHomeroomTeacher.signature} alt="TTD Guru" className="h-14 object-contain" />
                    )}
                  </div>
                  <p className="font-bold underline">{reportHomeroomTeacher.name}</p>
                  {reportHomeroomTeacher.nip && <p>NIP. {reportHomeroomTeacher.nip}</p>}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "students" && (
          <div className="space-y-5">
            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-wrap items-center justify-between gap-3 print:hidden">
              <div className="flex flex-wrap items-center gap-2.5 flex-1">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={studentQuery}
                    onChange={(e) => setStudentQuery(e.target.value)}
                    placeholder="Cari nama, NIS, NISN, atau RFID..."
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                </div>
                <select
                  value={cardClassFilter}
                  onChange={(e) => setCardClassFilter(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
                >
                  <option value="Semua">Semua Kelas</option>
                  {dynamicClasses.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                onClick={() => triggerPrint("cards")}
                className="px-4 py-2 rounded-xl bg-emerald-700 text-white text-xs font-bold flex items-center gap-2"
              >
                <Printer className="w-4 h-4" /> Cetak Kartu QR (A4)
              </button>
            </div>

            <div className="print-cards-area space-y-6">
              {Array.from({ length: Math.ceil(filteredCards.length / 9) }).map((_, sheetIdx) => {
                const chunk = filteredCards.slice(sheetIdx * 9, sheetIdx * 9 + 9);
                return (
                  <React.Fragment key={sheetIdx}>
                    {/* HALAMAN DEPAN KARTU SISWA (MODEL MODERN BIRU GEOMETRIS) */}
                    <div className="a4-card-sheet grid grid-cols-2 sm:grid-cols-3 gap-3 bg-white p-4 rounded-2xl border border-slate-200">
                      {chunk.map((s) => (
                        <div
                          key={`front-${s.id}`}
                          className="relative mx-auto rounded-[10px] border border-slate-300 shadow-sm overflow-hidden flex flex-col justify-between bg-white"
                          style={{
                            width: "54mm",
                            height: "86mm",
                            fontFamily: "'Roboto', 'Open Sans', sans-serif",
                          }}
                        >
                          {/* Aksen Geometris Biru Latar Belakang */}
                          <svg
                            viewBox="0 0 216 344"
                            className="absolute inset-0 w-full h-full pointer-events-none"
                            preserveAspectRatio="none"
                          >
                            {/* Strip Atas Biru */}
                            <polygon points="0,0 216,0 216,10 0,10" fill="#1d4ed8" />
                            <polygon points="0,0 135,0 118,10 0,10" fill="#0f2f6b" />
                            {/* Diagonal Kiri */}
                            <polygon points="0,85 78,125 0,165" fill="#1e3a8a" opacity="0.92" />
                            <polygon points="0,112 64,136 0,158" fill="#0284c7" opacity="0.75" />
                            <polygon points="0,76 86,120 82,126 0,84" fill="#38bdf8" opacity="0.9" />
                            {/* Diagonal Kanan */}
                            <polygon points="216,74 142,102 216,136" fill="#0284c7" opacity="0.92" />
                            <polygon points="216,86 150,112 216,144" fill="#0f2f6b" opacity="0.88" />
                            <polygon points="216,66 138,96 141,102 216,73" fill="#7dd3fc" opacity="0.9" />
                            {/* Diagonal Bawah Halus */}
                            <polygon points="0,248 68,286 0,322" fill="#e0f2fe" opacity="0.8" />
                            <polygon points="216,242 152,272 216,304" fill="#0284c7" opacity="0.85" />
                            {/* Footer Geometris Biru */}
                            <polygon points="0,298 92,344 0,344" fill="#0f2f6b" />
                            <polygon points="216,268 104,344 216,344" fill="#0284c7" opacity="0.92" />
                            <polygon points="216,290 136,344 216,344" fill="#0f2f6b" opacity="0.92" />
                          </svg>

                          {/* Konten Depan Kartu (Safe Zone 3.5 mm) */}
                          <div
                            className="relative z-10 flex flex-col justify-between h-full"
                            style={{ padding: "3.5mm" }}
                          >
                            {/* Header: Logo Sekolah di Kiri (tanpa bingkai lingkaran) & Nama Sekolah 2 Baris di Sebelahnya */}
                            <div className="flex items-center text-left w-full" style={{ gap: "2mm" }}>
                              <div
                                className="flex items-center justify-center shrink-0 overflow-hidden"
                                style={{ width: "10.5mm", height: "10.5mm" }}
                              >
                                {db.school.schoolLogo ? (
                                  <img
                                    src={db.school.schoolLogo}
                                    alt={db.school.name}
                                    className="w-full h-full object-contain"
                                  />
                                ) : (
                                  <School className="w-8 h-8 text-blue-900" />
                                )}
                              </div>
                              <div className="flex-1 min-w-0 leading-tight">
                                <div
                                  className="uppercase tracking-tight break-words"
                                  style={{
                                    fontFamily: "'Montserrat', 'Roboto', sans-serif",
                                    fontWeight: 800,
                                    fontSize: "6.8pt",
                                    lineHeight: 1.08,
                                    color: "#1A2E5A",
                                  }}
                                >
                                  {db.school.name}
                                </div>
                                <div
                                  className="uppercase tracking-tight mt-0.5 whitespace-nowrap"
                                  style={{
                                    fontFamily: "'Roboto', 'Open Sans', sans-serif",
                                    fontWeight: 500,
                                    fontSize: "4.2pt",
                                    lineHeight: 1.1,
                                    color: "#4A4A4A",
                                  }}
                                >
                                  Kartu Pelajar &amp; Absensi Digital
                                </div>
                              </div>
                            </div>

                            {/* Foto Siswa (± 2,2 × 2,8 cm, rasio 3:4) */}
                            <div className="flex justify-center">
                              <div
                                className="rounded-lg border-2 border-white shadow-md overflow-hidden bg-slate-100 flex items-center justify-center"
                                style={{ width: "22mm", height: "28mm" }}
                              >
                                {s.photo ? (
                                  <img src={s.photo} alt={s.name} className="w-full h-full object-cover" />
                                ) : (
                                  <span className="text-[8px] font-black text-slate-400">3x4</span>
                                )}
                              </div>
                            </div>

                            {/* Identitas Siswa */}
                            <div className="text-center leading-tight px-0.5">
                              <div
                                className="uppercase truncate"
                                style={{
                                  fontFamily: "'Montserrat', 'Roboto', sans-serif",
                                  fontWeight: 700,
                                  fontSize: "10pt",
                                  lineHeight: 1.1,
                                  color: "#1A2E5A",
                                }}
                              >
                                {s.name}
                              </div>
                              <div
                                className="mt-0.5"
                                style={{
                                  fontFamily: "'Roboto', 'Open Sans', sans-serif",
                                  fontWeight: 500,
                                  fontSize: "7pt",
                                  lineHeight: 1.15,
                                  color: "#222222",
                                }}
                              >
                                NISN: {s.nisn}
                              </div>
                              <div
                                className="truncate"
                                style={{
                                  fontFamily: "'Roboto', 'Open Sans', sans-serif",
                                  fontWeight: 400,
                                  fontSize: "7pt",
                                  lineHeight: 1.15,
                                  color: "#222222",
                                }}
                              >
                                TTL: {formatTempatTanggalLahir(s.birthPlace, s.birthDate)}
                              </div>
                            </div>

                            {/* Kotak QR Code (± 1,8 × 1,8 cm + zona tenang putih ± 2 mm) */}
                            <div className="flex justify-center">
                              <div
                                className="bg-white rounded-md border border-blue-900/80 shadow-sm flex flex-col items-center"
                                style={{ padding: "2mm" }}
                              >
                                <div style={{ width: "18mm", height: "18mm" }} className="flex items-center justify-center">
                                  <QrCodeSvg value={String(s.nisn || s.rfid || s.id).trim()} size={68} />
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* HALAMAN BELAKANG KARTU SISWA (TATA TERTIB + WATERMARK LOGO SEKOLAH) */}
                    <div className="a4-card-sheet grid grid-cols-2 sm:grid-cols-3 gap-3 bg-white p-4 rounded-2xl border border-slate-200">
                      {chunk.map((s) => (
                        <div
                          key={`back-${s.id}`}
                          className="relative mx-auto rounded-[10px] border border-slate-300 shadow-sm overflow-hidden flex flex-col justify-between bg-white"
                          style={{
                            width: "54mm",
                            height: "86mm",
                            fontFamily: "'Roboto', 'Open Sans', sans-serif",
                          }}
                        >
                          {/* Aksen Geometris Halus Belakang */}
                          <svg
                            viewBox="0 0 216 344"
                            className="absolute inset-0 w-full h-full pointer-events-none"
                            preserveAspectRatio="none"
                          >
                            <rect x="0" y="0" width="216" height="10" fill="#e0f2fe" opacity="0.6" />
                            <polygon points="0,235 58,272 0,310" fill="#e0f2fe" opacity="0.7" />
                            <polygon points="216,180 175,215 216,250" fill="#f0f9ff" opacity="0.9" />
                            <rect x="0" y="336" width="216" height="8" fill="#0284c7" />
                          </svg>

                          {/* Watermark Logo Sekolah */}
                          {db.school.schoolLogo && (
                            <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0">
                              <img
                                src={db.school.schoolLogo}
                                alt=""
                                className="w-24 h-24 object-contain opacity-[0.08]"
                              />
                            </div>
                          )}

                          {/* Header Banner Tata Tertib */}
                          <div className="relative z-10" style={{ paddingTop: "3mm" }}>
                            <div className="bg-gradient-to-r from-blue-900 via-sky-700 to-blue-800 text-white py-1.5 px-2 text-center shadow-sm border-y-2 border-sky-300/70">
                              <div
                                className="uppercase tracking-wider"
                                style={{
                                  fontFamily: "'Montserrat', 'Roboto', sans-serif",
                                  fontWeight: 700,
                                  fontSize: "10pt",
                                  lineHeight: 1.1,
                                  color: "#FFFFFF",
                                }}
                              >
                                Tata Tertib Siswa
                              </div>
                            </div>
                          </div>

                          {/* Daftar Tata Tertib (Safe Zone 3.5 mm) */}
                          <div
                            className="relative z-10 flex-1 flex flex-col justify-center"
                            style={{ padding: "3mm 3.5mm" }}
                          >
                            <ol
                              className="list-decimal list-outside pl-3 space-y-1.5"
                              style={{
                                fontFamily: "'Roboto', 'Open Sans', sans-serif",
                                fontWeight: 400,
                                fontSize: "6.5pt",
                                lineHeight: 1.25,
                                color: "#222222",
                              }}
                            >
                              <li>
                                Siswa wajib hadir di sekolah sebelum bel masuk berbunyi (
                                {formatJam24Indonesia(db.school.schoolStart)} WIB).
                              </li>
                              <li>
                                Wajib melakukan scan QR Code pada kartu saat datang dan pulang sekolah.
                              </li>
                              <li>
                                Mengenakan seragam sekolah lengkap dan rapi sesuai jadwal yang berlaku.
                              </li>
                              <li>
                                Menjaga ketertiban, kebersihan, dan nama baik {db.school.name} di dalam maupun luar lingkungan sekolah.
                              </li>
                              <li>
                                Kartu ini milik sekolah; jika menemukan harap kembalikan ke pihak sekolah.
                              </li>
                            </ol>
                          </div>

                          {/* Catatan Bawah */}
                          <div
                            className="relative z-10 text-center border-t border-slate-200/80 bg-white/70"
                            style={{ padding: "2mm 3.5mm 3.5mm 3.5mm" }}
                          >
                            <div
                              style={{
                                fontFamily: "'Roboto', 'Open Sans', sans-serif",
                                fontWeight: 500,
                                fontStyle: "italic",
                                fontSize: "5.5pt",
                                lineHeight: 1.2,
                                color: "#333333",
                              }}
                            >
                              Kartu ini berlaku selama masih menjadi siswa di
                              <br />
                              {db.school.name}.
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </React.Fragment>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === "settings" && (
          <div className="space-y-5">
            <div className="flex flex-wrap gap-2 bg-white p-2 rounded-2xl border border-slate-200">
              {allowedSettingsTabs.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setSettingsTab(t.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold ${
                    settingsTab === t.id ? "bg-emerald-700 text-white" : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {settingsTab === "school" && isAdminOrKepsek && (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div className="text-sm font-extrabold">Profil & Kop Sekolah</div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setSchoolDraft(db.school);
                        setSchoolEditMode(true);
                      }}
                      className="px-3 py-1.5 rounded-xl bg-sky-100 text-sky-800 text-xs font-bold"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const operatorName = String(schoolDraft.operator || "").trim();
                        const principalName = String(schoolDraft.principal || "").trim();
                        const principalNip = String(schoolDraft.principalNip || "").trim();
                        setDb((prev) => ({
                          ...prev,
                          school: schoolDraft,
                          users: prev.users.map((u) => {
                            if (u.role === "admin" && operatorName) {
                              return { ...u, name: operatorName };
                            }
                            if (u.role === "kepsek" && principalName) {
                              return {
                                ...u,
                                name: principalName,
                                nip: principalNip || u.nip,
                              };
                            }
                            return u;
                          }),
                        }));
                        if (operatorName && currentUser?.role === "admin") {
                          setCurrentUser((prev) => ({ ...prev, name: operatorName }));
                        }
                        if (principalName && currentUser?.role === "kepsek") {
                          setCurrentUser((prev) => ({
                            ...prev,
                            name: principalName,
                            nip: principalNip || prev.nip,
                          }));
                        }
                        setSchoolEditMode(false);
                        showToast("Profil disimpan & nama Kepala Sekolah / Operator disinkronkan.", "success");
                      }}
                      className="px-3 py-1.5 rounded-xl bg-emerald-700 text-white text-xs font-bold"
                    >
                      Simpan
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSchoolDraft(DEFAULT_BACKUP_DATA.school);
                        setDb((prev) => ({ ...prev, school: DEFAULT_BACKUP_DATA.school }));
                      }}
                      className="px-3 py-1.5 rounded-xl bg-rose-100 text-rose-700 text-xs font-bold"
                    >
                      Hapus / Reset
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    ["Nama Sekolah", "name"],
                    ["NPSN", "npsn"],
                    ["Kecamatan", "district"],
                    ["Alamat", "address"],
                    ["Kepala Sekolah", "principal"],
                    ["NIP Kepala Sekolah", "principalNip"],
                    ["Operator Sekolah", "operator"],
                    ["Batas Terlambat", "lateThreshold"],
                  ].map(([label, key]) => (
                    <div key={key}>
                      <label className="block text-xs font-bold text-slate-700 mb-1">{label}</label>
                      {key === "lateThreshold" ? (
                        schoolEditMode ? (
                          <Time24IdInput
                            ariaLabel="Batas Terlambat"
                            value={schoolDraft[key] || "07:15"}
                            onChange={(val) => setSchoolDraft((prev) => ({ ...prev, [key]: val }))}
                            onInvalid={(msg) => showToast(msg, "error")}
                          />
                        ) : (
                          <div className="px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm font-mono font-bold text-slate-800">
                            {formatJam24Indonesia(schoolDraft[key] || "07:15")} WIB
                          </div>
                        )
                      ) : (
                        <input
                          type="text"
                          disabled={!schoolEditMode}
                          value={schoolDraft[key] || ""}
                          onChange={(e) => setSchoolDraft((prev) => ({ ...prev, [key]: e.target.value }))}
                          className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm disabled:bg-slate-50"
                        />
                      )}
                    </div>
                  ))}
                </div>
                <textarea
                  rows={4}
                  disabled={!schoolEditMode}
                  value={schoolDraft.kopText || ""}
                  onChange={(e) => setSchoolDraft((prev) => ({ ...prev, kopText: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs"
                />
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {[
                    ["Logo PEMDA", "pemdaLogo"],
                    ["Logo Sekolah", "schoolLogo"],
                    ["TTD Kepsek", "principalSig"],
                    ["Cap Sekolah", "schoolStamp"],
                  ].map(([label, key]) => (
                    <div key={key} className="border border-slate-200 rounded-2xl p-3 text-center space-y-2">
                      <div className="text-xs font-bold">{label}</div>
                      <div className="h-20 bg-slate-50 rounded-xl flex items-center justify-center overflow-hidden border border-dashed border-slate-300">
                        {schoolDraft[key] ? (
                          <img src={schoolDraft[key]} alt={label} className="max-h-full object-contain" />
                        ) : (
                          <span className="text-[10px] text-slate-400">Belum ada</span>
                        )}
                      </div>
                      <div className="flex items-center justify-center gap-1.5">
                        <label className="inline-block px-2.5 py-1 rounded-lg bg-emerald-700 text-white text-[10px] font-bold cursor-pointer">
                          Upload{" "}
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) =>
                              readFileAsDataUrl(e.target.files?.[0], (url) => {
                                setSchoolDraft((p) => ({ ...p, [key]: url }));
                                setDb((p) => ({ ...p, school: { ...p.school, [key]: url } }));
                              })
                            }
                          />
                        </label>
                        {schoolDraft[key] && (
                          <button
                            type="button"
                            onClick={() => handleDeleteSchoolAsset(key, label)}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 text-[10px] font-bold"
                          >
                            <Trash2 className="w-3 h-3" /> Hapus
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {settingsTab === "schedules" && isAdminOrKepsek && (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-emerald-700" /> Pengaturan Jam Masuk & Jam Pulang (WIB 24 Jam)
                    </h3>
                    <p className="text-xs text-slate-500">
                      Format 24 jam Waktu Indonesia (WIB), contoh jam 1 siang ={" "}
                      <span className="font-mono font-bold text-slate-700">13.00</span>. Kelas 1, Kelas 2, dan Kelas 3–6
                      (termasuk pengecualian hari Jumat).
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {!scheduleEditMode ? (
                      <button
                        type="button"
                        onClick={() => {
                          setScheduleDraft(db.classSchedules || DEFAULT_BACKUP_DATA.classSchedules);
                          setScheduleEditMode(true);
                        }}
                        className="px-3.5 py-2 rounded-xl bg-sky-100 hover:bg-sky-200 text-sky-900 text-xs font-bold flex items-center gap-1.5"
                      >
                        <Pencil className="w-3.5 h-3.5" /> Edit Jadwal
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setDb((prev) => ({ ...prev, classSchedules: scheduleDraft }));
                            setScheduleEditMode(false);
                            showToast("Jadwal jam masuk & pulang berhasil disimpan.", "success");
                          }}
                          className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold"
                        >
                          Simpan Jadwal
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setScheduleDraft(db.classSchedules || DEFAULT_BACKUP_DATA.classSchedules);
                            setScheduleEditMode(false);
                            showToast("Perubahan jadwal dibatalkan.", "info");
                          }}
                          className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold"
                        >
                          Batal
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setScheduleDraft(DEFAULT_BACKUP_DATA.classSchedules);
                        setDb((prev) => ({ ...prev, classSchedules: DEFAULT_BACKUP_DATA.classSchedules }));
                        setScheduleEditMode(false);
                        showToast("Preset jadwal SDN 1 Banjarwangunan diterapkan.", "success");
                      }}
                      className="px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-xs font-bold"
                    >
                      Preset SDN 1 Banjarwangunan
                    </button>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50">
                        <th className="p-2.5">Kelompok Kelas</th>
                        <th className="p-2.5">Masuk (Sen–Kam & Sab)</th>
                        <th className="p-2.5">Pulang (Sen–Kam & Sab)</th>
                        <th className="p-2.5">Masuk (Jumat)</th>
                        <th className="p-2.5">Pulang (Jumat)</th>
                        <th className="p-2.5">Batas Terlambat</th>
                        <th className="p-2.5">Batas Maks. Pulang</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {[
                        { group: "Kelas 1", label: "Kelas 1" },
                        { group: "Kelas 2", label: "Kelas 2" },
                        { group: "Kelas 3–6", label: "Kelas 3 s.d. 6" },
                      ].map((row) => {
                        const schedules = scheduleEditMode ? scheduleDraft : db.classSchedules || [];
                        const reg = schedules.find((s) => s.className === row.group && s.day !== "Jumat") || {
                          timeIn: "07:00",
                          timeOut: "13:00",
                          lateThreshold: "07:15",
                          timeOutMax: "14:00",
                        };
                        const fri = schedules.find((s) => s.className === row.group && s.day === "Jumat") || {
                          timeIn: "07:00",
                          timeOut: "11:00",
                          lateThreshold: "07:15",
                          timeOutMax: "12:00",
                        };
                        const updateSlot = (isFriday, field, val) => {
                          setScheduleDraft((prev) => {
                            const list = [...(prev || [])];
                            const targetDay = isFriday ? "Jumat" : "Senin-Kamis & Sabtu";
                            const idx = list.findIndex(
                              (s) => s.className === row.group && (isFriday ? s.day === "Jumat" : s.day !== "Jumat")
                            );
                            if (idx >= 0) list[idx] = { ...list[idx], day: targetDay, [field]: val };
                            else
                              list.push({
                                id: `SCH-${row.group}-${isFriday ? "FRI" : "REG"}`,
                                className: row.group,
                                day: targetDay,
                                timeIn: reg.timeIn,
                                timeOut: reg.timeOut,
                                lateThreshold: reg.lateThreshold,
                                timeOutMax: reg.timeOutMax || "14:00",
                                [field]: val,
                              });
                            return list;
                          });
                        };
                        const notifyInvalidTime = (msg) => showToast(msg, "error");
                        return (
                          <tr key={row.group}>
                            <td className="p-2.5 font-bold">{row.label}</td>
                            <td className="p-2.5">
                              {scheduleEditMode ? (
                                <Time24IdInput
                                  ariaLabel={`${row.label} Masuk Reguler`}
                                  value={reg.timeIn}
                                  onChange={(val) => updateSlot(false, "timeIn", val)}
                                  onInvalid={notifyInvalidTime}
                                />
                              ) : (
                                <span className="font-mono font-semibold text-slate-800">{formatJam24Indonesia(reg.timeIn)} WIB</span>
                              )}
                            </td>
                            <td className="p-2.5">
                              {scheduleEditMode ? (
                                <Time24IdInput
                                  ariaLabel={`${row.label} Pulang Reguler`}
                                  value={reg.timeOut}
                                  onChange={(val) => updateSlot(false, "timeOut", val)}
                                  onInvalid={notifyInvalidTime}
                                />
                              ) : (
                                <span className="font-mono font-semibold text-slate-800">{formatJam24Indonesia(reg.timeOut)} WIB</span>
                              )}
                            </td>
                            <td className="p-2.5">
                              {scheduleEditMode ? (
                                <Time24IdInput
                                  ariaLabel={`${row.label} Masuk Jumat`}
                                  value={fri.timeIn}
                                  onChange={(val) => updateSlot(true, "timeIn", val)}
                                  onInvalid={notifyInvalidTime}
                                />
                              ) : (
                                <span className="font-mono font-semibold text-slate-800">{formatJam24Indonesia(fri.timeIn)} WIB</span>
                              )}
                            </td>
                            <td className="p-2.5">
                              {scheduleEditMode ? (
                                <Time24IdInput
                                  ariaLabel={`${row.label} Pulang Jumat`}
                                  value={fri.timeOut}
                                  onChange={(val) => updateSlot(true, "timeOut", val)}
                                  onInvalid={notifyInvalidTime}
                                />
                              ) : (
                                <span className="font-mono font-semibold text-slate-800">{formatJam24Indonesia(fri.timeOut)} WIB</span>
                              )}
                            </td>
                            <td className="p-2.5">
                              {scheduleEditMode ? (
                                <Time24IdInput
                                  ariaLabel={`${row.label} Batas Terlambat`}
                                  value={reg.lateThreshold}
                                  onChange={(val) => updateSlot(false, "lateThreshold", val)}
                                  onInvalid={notifyInvalidTime}
                                />
                              ) : (
                                <span className="font-mono font-semibold text-slate-800">
                                  {formatJam24Indonesia(reg.lateThreshold)} WIB
                                </span>
                              )}
                            </td>
                            <td className="p-2.5">
                              {scheduleEditMode ? (
                                <Time24IdInput
                                  ariaLabel={`${row.label} Batas Maksimal Pulang`}
                                  value={reg.timeOutMax || "14:00"}
                                  onChange={(val) => updateSlot(false, "timeOutMax", val)}
                                  onInvalid={notifyInvalidTime}
                                />
                              ) : (
                                <span className="font-mono font-semibold text-slate-800">
                                  {formatJam24Indonesia(reg.timeOutMax || "14:00")} WIB
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {settingsTab === "users" && (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={downloadUsersTemplateExcel}
                    className="px-3.5 py-2 rounded-xl bg-amber-600 text-white text-xs font-bold flex items-center gap-1.5"
                  >
                    <FileSpreadsheet className="w-4 h-4" /> Template Excel
                  </button>
                  <button
                    type="button"
                    onClick={exportUsersExcel}
                    className="px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold flex items-center gap-1.5"
                  >
                    <FileSpreadsheet className="w-4 h-4" /> Ekspor Excel
                  </button>
                  {isAdminOrKepsek && (
                    <label className="px-3.5 py-2 rounded-xl bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer">
                      <Upload className="w-4 h-4" /> Impor Excel{" "}
                      <input type="file" accept=".xls,.xlsx,.csv" onChange={handleUsersExcelUpload} className="hidden" />
                    </label>
                  )}
                </div>
                {isAdminOrKepsek && (
                  <div className="grid grid-cols-1 sm:grid-cols-6 gap-2.5">
                    <input
                      type="text"
                      placeholder="NIP"
                      value={newUser.nip}
                      onChange={(e) => setNewUser({ ...newUser, nip: e.target.value })}
                      className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Nama"
                      value={newUser.name}
                      onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                      className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Username"
                      value={newUser.username}
                      onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
                      className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Password"
                      value={newUser.password}
                      onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                      className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Mengampu"
                      value={newUser.classAssigned}
                      onChange={(e) => setNewUser({ ...newUser, classAssigned: e.target.value })}
                      className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!newUser.name || !newUser.username) return;
                        if (editingUserId) {
                          setDb((prev) => ({
                            ...prev,
                            users: prev.users.map((u) => (u.id === editingUserId ? { ...u, ...newUser } : u)),
                          }));
                          if (currentUser.id === editingUserId) setCurrentUser((prev) => ({ ...prev, ...newUser }));
                          setEditingUserId(null);
                          showToast("Pengguna diperbarui.", "success");
                        } else {
                          setDb((prev) => ({
                            ...prev,
                            users: [...prev.users, { id: `USR-${Date.now()}`, role: "guru", ...newUser }],
                          }));
                          showToast("Pengguna ditambahkan.", "success");
                        }
                        setNewUser({
                          nip: "",
                          name: "",
                          username: "",
                          password: APP_CONFIG.defaultPassword,
                          role: "guru",
                          classAssigned: "Kelas 1A",
                          signature: "",
                        });
                      }}
                      className="px-3 py-2 rounded-xl bg-emerald-700 text-white text-xs font-bold"
                    >
                      {editingUserId ? "Simpan Edit" : "Tambah"}
                    </button>
                  </div>
                )}

                {!isAdminOrKepsek && editingUserId && (
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 p-3 rounded-xl bg-emerald-50 border border-emerald-200">
                    <input
                      type="text"
                      placeholder="Nama"
                      value={newUser.name}
                      onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                      className="px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                    />
                    <input
                      type="text"
                      placeholder="Username"
                      value={newUser.username}
                      onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
                      className="px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                    />
                    <input
                      type="text"
                      placeholder="Password"
                      value={newUser.password}
                      onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                      className="px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setDb((prev) => ({
                          ...prev,
                          users: prev.users.map((u) =>
                            u.id === editingUserId
                              ? { ...u, name: newUser.name, username: newUser.username, password: newUser.password }
                              : u
                          ),
                        }));
                        setCurrentUser((prev) =>
                          prev?.id === editingUserId
                            ? { ...prev, name: newUser.name, username: newUser.username, password: newUser.password }
                            : prev
                        );
                        setEditingUserId(null);
                        showToast("Akun Anda diperbarui.", "success");
                      }}
                      className="px-3 py-2 rounded-xl bg-emerald-700 text-white text-xs font-bold"
                    >
                      Simpan Akun Saya
                    </button>
                  </div>
                )}

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50">
                        <th className="p-2">No.</th>
                        <th className="p-2">NIP</th>
                        <th className="p-2">Nama</th>
                        <th className="p-2">Username</th>
                        <th className="p-2">Mengampu</th>
                        <th className="p-2">Password</th>
                        <th className="p-2">TTD</th>
                        <th className="p-2">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {db.users
                        .filter((u) => (isAdminOrKepsek ? true : u.id === currentUser.id))
                        .map((u, idx) => (
                          <tr key={u.id}>
                            <td className="p-2">{idx + 1}</td>
                            <td className="p-2">{u.nip || "-"}</td>
                            <td className="p-2 font-semibold">{u.name}</td>
                            <td className="p-2 font-mono font-bold text-emerald-800">{u.username}</td>
                            <td className="p-2">{u.classAssigned}</td>
                            <td className="p-2">
                              <div className="flex items-center gap-1.5">
                                <span className="font-mono">{visibleUserPasswords[u.id] ? u.password : "•••"}</span>
                                <button
                                  type="button"
                                  onClick={() => setVisibleUserPasswords((p) => ({ ...p, [u.id]: !p[u.id] }))}
                                  className="text-slate-500"
                                >
                                  {visibleUserPasswords[u.id] ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                                </button>
                              </div>
                            </td>
                            <td className="p-2">
                              <label className="px-2 py-1 rounded bg-slate-100 cursor-pointer text-[11px] font-semibold">
                                Upload TTD
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  onChange={(e) =>
                                    readFileAsDataUrl(e.target.files?.[0], (url) => {
                                      setDb((prev) => ({
                                        ...prev,
                                        users: prev.users.map((x) => (x.id === u.id ? { ...x, signature: url } : x)),
                                      }));
                                      if (currentUser.id === u.id) setCurrentUser((prev) => ({ ...prev, signature: url }));
                                    })
                                  }
                                />
                              </label>
                            </td>
                            <td className="p-2 flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingUserId(u.id);
                                  setNewUser({
                                    nip: u.nip || "",
                                    name: u.name,
                                    username: u.username,
                                    password: u.password,
                                    role: u.role,
                                    classAssigned: u.classAssigned,
                                    signature: u.signature || "",
                                  });
                                }}
                                className="p-1 text-sky-700"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              {isAdminOrKepsek && u.id !== currentUser.id && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setDb((prev) => ({ ...prev, users: prev.users.filter((x) => x.id !== u.id) }))
                                  }
                                  className="p-1 text-rose-600"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {settingsTab === "students" && (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={downloadStudentsTemplateExcel}
                    className="px-3.5 py-2 rounded-xl bg-amber-600 text-white text-xs font-bold flex items-center gap-1.5"
                  >
                    <FileSpreadsheet className="w-4 h-4" /> Template Excel
                  </button>
                  <button
                    type="button"
                    onClick={exportStudentsExcel}
                    className="px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold flex items-center gap-1.5"
                  >
                    <FileSpreadsheet className="w-4 h-4" /> Ekspor Excel
                  </button>
                  <label className="px-3.5 py-2 rounded-xl bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer">
                    <Upload className="w-4 h-4" /> Impor Excel{" "}
                    <input type="file" accept=".xls,.xlsx" onChange={handleExcelOrCsvUpload} className="hidden" />
                  </label>
                  <label className="px-3.5 py-2 rounded-xl bg-sky-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer">
                    <Upload className="w-4 h-4" /> Upload Foto Massal{" "}
                    <input type="file" accept="image/*" multiple onChange={handleBulkPhotoUpload} className="hidden" />
                  </label>
                </div>
                <div className="p-3 rounded-xl bg-sky-50 border border-sky-200 text-[11px] text-sky-900 space-y-1">
                  <div className="font-bold">Petunjuk Upload Foto Massal:</div>
                  <div>
                    1. Kumpulkan seluruh foto siswa ke dalam <strong>satu folder</strong> (format JPG/PNG, disarankan rasio 3x4).
                  </div>
                  <div>
                    2. Ganti nama setiap file foto sesuai <strong>NISN siswa</strong> (contoh:{" "}
                    <code className="font-mono font-bold">0154829101.jpg</code>).
                  </div>
                  <div>
                    3. Klik <strong>Upload Foto Massal</strong>, blok/pilih seluruh file di folder tersebut, lalu aplikasi akan
                    mencocokkan foto ke siswa secara otomatis.
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 lg:grid-cols-8 gap-2 items-end">
                  <input
                    type="text"
                    placeholder="Kelas (cth: Kelas 1A)"
                    value={newStudent.className}
                    onChange={(e) => setNewStudent({ ...newStudent, className: e.target.value })}
                    className="px-2.5 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="NIS"
                    value={newStudent.nis}
                    onChange={(e) => setNewStudent({ ...newStudent, nis: e.target.value })}
                    className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="NISN"
                    value={newStudent.nisn}
                    onChange={(e) => setNewStudent({ ...newStudent, nisn: e.target.value })}
                    className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Nama Siswa"
                    value={newStudent.name}
                    onChange={(e) => setNewStudent({ ...newStudent, name: e.target.value })}
                    className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                  <select
                    value={newStudent.gender}
                    onChange={(e) => setNewStudent({ ...newStudent, gender: e.target.value })}
                    className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  >
                    <option value="L">L</option>
                    <option value="P">P</option>
                  </select>
                  <input
                    type="text"
                    placeholder="Tempat Lahir"
                    value={newStudent.birthPlace}
                    onChange={(e) => setNewStudent({ ...newStudent, birthPlace: e.target.value })}
                    className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                  <input
                    type="date"
                    lang="id-ID"
                    value={newStudent.birthDate || ""}
                    onChange={(e) => setNewStudent({ ...newStudent, birthDate: e.target.value })}
                    className="px-2.5 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newStudent.name || !newStudent.nisn) return;
                      const nisnCode = String(newStudent.nisn || "").trim();
                      if (editingStudentId) {
                        setDb((prev) => ({
                          ...prev,
                          students: prev.students.map((s) =>
                            s.id === editingStudentId ? { ...s, ...newStudent, rfid: nisnCode || s.rfid } : s
                          ),
                        }));
                        setEditingStudentId(null);
                      } else {
                        setDb((prev) => ({
                          ...prev,
                          students: [
                            ...prev.students,
                            {
                              id: `STD-${Date.now()}`,
                              rfid: nisnCode || `RFID-${Date.now().toString().slice(-4)}`,
                              photo: "",
                              ...newStudent,
                            },
                          ],
                        }));
                      }
                      setNewStudent(EMPTY_STUDENT_FORM);
                      showToast("Data siswa tersimpan.", "success");
                    }}
                    className="px-4 py-2 rounded-xl bg-emerald-700 text-white text-xs font-bold"
                  >
                    {editingStudentId ? "Simpan" : "Tambah"}
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50">
                        <th className="p-2">No.</th>
                        <th className="p-2">Foto</th>
                        <th className="p-2">NIS</th>
                        <th className="p-2">NISN</th>
                        <th className="p-2">Nama</th>
                        <th className="p-2">JK</th>
                        <th className="p-2">Tempat, Tanggal Lahir</th>
                        <th className="p-2">Kelas</th>
                        <th className="p-2">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {scopedStudents.map((s, idx) => (
                        <tr key={s.id}>
                          <td className="p-2">{idx + 1}</td>
                          <td className="p-2">
                            <div className="flex items-center gap-2">
                              <div className="w-9 h-12 rounded-md border border-slate-200 bg-slate-100 overflow-hidden flex items-center justify-center shrink-0">
                                {s.photo ? (
                                  <img src={s.photo} alt={s.name} className="w-full h-full object-cover" />
                                ) : (
                                  <span className="text-[9px] font-bold text-slate-400">3x4</span>
                                )}
                              </div>
                              <div className="flex flex-col gap-1">
                                <label className="px-2 py-1 rounded bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 cursor-pointer text-[10px] font-bold text-center whitespace-nowrap">
                                  {s.photo ? "Ganti" : "Upload"}
                                  <input
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={(e) => {
                                      const file = e.target.files?.[0];
                                      if (!file) return;
                                      readFileAsDataUrl(file, (url) => {
                                        setDb((prev) => ({
                                          ...prev,
                                          students: prev.students.map((x) =>
                                            x.id === s.id ? { ...x, photo: url } : x
                                          ),
                                        }));
                                        showToast(`Foto ${s.name} berhasil diunggah.`, "success");
                                      });
                                      e.target.value = "";
                                    }}
                                  />
                                </label>
                                {s.photo && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setDb((prev) => ({
                                        ...prev,
                                        students: prev.students.map((x) =>
                                          x.id === s.id ? { ...x, photo: "" } : x
                                        ),
                                      }));
                                      showToast(`Foto ${s.name} dihapus.`, "info");
                                    }}
                                    className="px-2 py-0.5 rounded bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[10px] font-bold"
                                  >
                                    Hapus
                                  </button>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="p-2">{s.nis}</td>
                          <td className="p-2">{s.nisn}</td>
                          <td className="p-2 font-semibold">{s.name}</td>
                          <td className="p-2">{s.gender}</td>
                          <td className="p-2">{formatTempatTanggalLahir(s.birthPlace, s.birthDate)}</td>
                          <td className="p-2">{s.className}</td>
                          <td className="p-2 flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingStudentId(s.id);
                                setNewStudent({ ...s, birthDate: parseIndonesianOrIsoDate(s.birthDate) });
                              }}
                              className="p-1 text-sky-700"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setDb((prev) => ({ ...prev, students: prev.students.filter((x) => x.id !== s.id) }))
                              }
                              className="p-1 text-rose-600"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {settingsTab === "holidays" && isAdminOrKepsek && (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 items-end">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Jenis Hari Libur</label>
                    <select
                      value={newHoliday.type}
                      onChange={(e) => setNewHoliday({ ...newHoliday, type: e.target.value })}
                      className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs bg-white"
                    >
                      {APP_CONFIG.holidayTypes.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Tanggal Mulai</label>
                    <input
                      ref={holidayStartRef}
                      type="date"
                      value={newHoliday.startDate}
                      onChange={(e) => setNewHoliday({ ...newHoliday, startDate: e.target.value })}
                      className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Tanggal Selesai</label>
                    <input
                      ref={holidayEndRef}
                      type="date"
                      value={newHoliday.endDate}
                      onChange={(e) => setNewHoliday({ ...newHoliday, endDate: e.target.value })}
                      className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Uraian Hari Libur</label>
                    <input
                      type="text"
                      placeholder="Uraian Hari Libur"
                      value={newHoliday.name}
                      onChange={(e) => setNewHoliday({ ...newHoliday, name: e.target.value })}
                      className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs bg-white"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const startIso = parseIndonesianOrIsoDate(newHoliday.startDate);
                      const endIso = parseIndonesianOrIsoDate(newHoliday.endDate) || startIso;
                      if (!startIso || !newHoliday.name) return;
                      const periodObj = db.academicPeriods.find((p) => p.id === selectedPeriod) || {
                        year: "2026/2027",
                        semester: "Ganjil",
                      };
                      if (editingHolidayId) {
                        setDb((prev) => ({
                          ...prev,
                          holidays: prev.holidays.map((h) =>
                            h.id === editingHolidayId ? { ...h, ...newHoliday, startDate: startIso, endDate: endIso } : h
                          ),
                        }));
                        setEditingHolidayId(null);
                      } else {
                        setDb((prev) => ({
                          ...prev,
                          holidays: [
                            ...prev.holidays,
                            {
                              id: `H-${Date.now()}`,
                              period: selectedPeriod,
                              year: periodObj.year,
                              semester: periodObj.semester,
                              startDate: startIso,
                              endDate: endIso,
                              name: newHoliday.name,
                              type: newHoliday.type,
                            },
                          ],
                        }));
                      }
                      setNewHoliday({ ...EMPTY_HOLIDAY_FORM, period: selectedPeriod });
                      showToast("Hari libur tersimpan.", "success");
                    }}
                    className="h-10 px-4 rounded-xl bg-emerald-700 text-white text-xs font-bold"
                  >
                    {editingHolidayId ? "Simpan" : "Tambah"}
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50">
                        <th className="p-2">No.</th>
                        <th className="p-2">Tanggal</th>
                        <th className="p-2">Uraian</th>
                        <th className="p-2">Jenis</th>
                        <th className="p-2">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {db.holidays.map((h, idx) => (
                        <tr key={h.id}>
                          <td className="p-2">{idx + 1}</td>
                          <td className="p-2">
                            {formatTanggalIndonesia(h.startDate)}
                            {h.endDate && h.endDate !== h.startDate ? ` s/d ${formatTanggalIndonesia(h.endDate)}` : ""}
                          </td>
                          <td className="p-2 font-semibold">{h.name}</td>
                          <td className="p-2">{h.type}</td>
                          <td className="p-2 flex gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingHolidayId(h.id);
                                setNewHoliday(h);
                              }}
                              className="p-1 text-sky-700"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setDb((prev) => ({ ...prev, holidays: prev.holidays.filter((x) => x.id !== h.id) }))
                              }
                              className="p-1 text-rose-600"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {settingsTab === "periods" && isAdminOrKepsek && (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
                <div className="flex flex-wrap gap-2">
                  <input
                    type="text"
                    value={newPeriod.year}
                    onChange={(e) => setNewPeriod({ ...newPeriod, year: e.target.value })}
                    placeholder="2027/2028"
                    className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                  <select
                    value={newPeriod.semester}
                    onChange={(e) => setNewPeriod({ ...newPeriod, semester: e.target.value })}
                    className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  >
                    <option value="Ganjil">Ganjil</option>
                    <option value="Genap">Genap</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => {
                      const id = `${newPeriod.year}-${newPeriod.semester}`;
                      if (editingPeriodId) {
                        setDb((prev) => ({
                          ...prev,
                          academicPeriods: prev.academicPeriods.map((p) =>
                            p.id === editingPeriodId ? { ...p, id, year: newPeriod.year, semester: newPeriod.semester } : p
                          ),
                        }));
                        setEditingPeriodId(null);
                      } else if (!db.academicPeriods.some((p) => p.id === id)) {
                        setDb((prev) => ({
                          ...prev,
                          academicPeriods: [
                            { id, year: newPeriod.year, semester: newPeriod.semester, active: false },
                            ...prev.academicPeriods,
                          ],
                        }));
                      }
                      showToast("Tahun ajaran tersimpan.", "success");
                    }}
                    className="px-4 py-2 rounded-xl bg-emerald-700 text-white text-xs font-bold"
                  >
                    {editingPeriodId ? "Simpan Edit" : "Tambah"}
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50">
                        <th className="p-2">No.</th>
                        <th className="p-2">Tahun</th>
                        <th className="p-2">Semester</th>
                        <th className="p-2">Status</th>
                        <th className="p-2">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {db.academicPeriods.map((p, idx) => (
                        <tr key={p.id}>
                          <td className="p-2">{idx + 1}</td>
                          <td className="p-2 font-semibold">{p.year}</td>
                          <td className="p-2">{p.semester}</td>
                          <td className="p-2">{p.active ? "Aktif" : "Nonaktif"}</td>
                          <td className="p-2 flex flex-wrap items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setDb((prev) => ({
                                  ...prev,
                                  academicPeriods: prev.academicPeriods.map((x) => ({ ...x, active: x.id === p.id })),
                                }));
                                setSelectedPeriod(p.id);
                              }}
                              className="px-2 py-1 rounded bg-emerald-50 text-emerald-800 font-bold"
                            >
                              Aktifkan
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setDb((prev) => ({
                                  ...prev,
                                  academicPeriods: prev.academicPeriods.map((x) =>
                                    x.id === p.id ? { ...x, active: false } : x
                                  ),
                                }));
                              }}
                              className="px-2 py-1 rounded bg-amber-50 text-amber-800 font-bold"
                            >
                              Nonaktifkan
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingPeriodId(p.id);
                                setNewPeriod({ year: p.year, semester: p.semester });
                              }}
                              className="p-1 text-sky-700"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setDb((prev) => ({
                                  ...prev,
                                  academicPeriods: prev.academicPeriods.filter((x) => x.id !== p.id),
                                }))
                              }
                              className="p-1 text-rose-600"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === "backup" && isAdminOrKepsek && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <h2 className="font-bold text-slate-900 flex items-center gap-2">
                <FileJson className="w-5 h-5 text-emerald-700" /> Ekspor & Impor Database (.xsp)
              </h2>
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={handleExportXsp}
                  className="px-4 py-2.5 rounded-xl bg-emerald-700 text-white text-xs font-bold flex items-center gap-2"
                >
                  <Download className="w-4 h-4" /> Unduh (.xsp)
                </button>
                <label className="px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold flex items-center gap-2 cursor-pointer">
                  <Upload className="w-4 h-4" /> Impor (.xsp / .json){" "}
                  <input type="file" accept=".xsp,.json" onChange={handleImportJsonFile} className="hidden" />
                </label>
                <button
                  type="button"
                  onClick={handleResetDefault}
                  className="px-4 py-2.5 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold flex items-center gap-2"
                >
                  <RotateCcw className="w-4 h-4" /> Reset Bawaan
                </button>
              </div>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
              <h3 className="font-bold text-slate-900 text-sm">Tempel JSON / .xsp Manual</h3>
              <textarea
                rows={6}
                value={jsonImportText}
                onChange={(e) => setJsonImportText(e.target.value)}
                className="w-full p-3 rounded-xl border border-slate-300 font-mono text-xs"
              />
              <button
                type="button"
                onClick={handleImportJsonText}
                className="px-4 py-2 rounded-xl bg-emerald-700 text-white text-xs font-bold"
              >
                Terapkan Database
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

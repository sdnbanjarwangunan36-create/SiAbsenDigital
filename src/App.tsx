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
} from "lucide-react";

/* ============================================================================
 * 1. KONFIGURASI & DATA BAWAAN (PUSAT EDIT / UPDATE MUDAH)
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
    version: "3.4.1",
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
    { id: "SCH-K1", className: "Kelas 1", day: "Senin-Kamis & Sabtu", timeIn: "07:00", timeOut: "09:30", lateThreshold: "07:15" },
    { id: "SCH-K1-FRI", className: "Kelas 1", day: "Jumat", timeIn: "07:00", timeOut: "09:00", lateThreshold: "07:15" },
    { id: "SCH-K2", className: "Kelas 2", day: "Senin-Kamis & Sabtu", timeIn: "09:30", timeOut: "12:15", lateThreshold: "09:45" },
    { id: "SCH-K2-FRI", className: "Kelas 2", day: "Jumat", timeIn: "09:30", timeOut: "11:00", lateThreshold: "09:45" },
    { id: "SCH-K36", className: "Kelas 3–6", day: "Senin-Kamis & Sabtu", timeIn: "07:00", timeOut: "13:00", lateThreshold: "07:15" },
    { id: "SCH-K36-FRI", className: "Kelas 3–6", day: "Jumat", timeIn: "07:00", timeOut: "11:00", lateThreshold: "07:15" },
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
 * 2. UTILITAS (TANGGAL, AUDIO, EXCEL XML, HAK AKSES)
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
    <Style ss:ID="TblCellAltCenter">
      <Font ss:FontName="Calibri" ss:Size="10" ss:Color="#0F172A"/>
      <Interior ss:Color="#F8FAFC" ss:Pattern="Solid"/>
      <Alignment ss:Horizontal="Center" ss:Vertical="Center"/>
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
        <Cell ss:Index="${rightStartIdx}" ss:MergeAcross="${Math.max(0, rightColSpan - 1)}" ss:StyleID="SignText"><Data ss:Type="String">${escapeExcelXml(signRight?.roleLabel || "")}</Data></Cell>
      </Row>
      <Row ss:Height="44" />
      <Row ss:Height="18">
        <Cell ss:MergeAcross="${Math.max(0, leftColSpan - 1)}" ss:StyleID="SignName"><Data ss:Type="String">${escapeExcelXml(signLeft?.name || "")}</Data></Cell>
        <Cell ss:Index="${rightStartIdx}" ss:MergeAcross="${Math.max(0, rightColSpan - 1)}" ss:StyleID="SignName"><Data ss:Type="String">${escapeExcelXml(signRight?.name || "")}</Data></Cell>
      </Row>
      <Row ss:Height="18">
        <Cell ss:MergeAcross="${Math.max(0, leftColSpan - 1)}" ss:StyleID="SignText"><Data ss:Type="String">${escapeExcelXml(signLeft?.nip ? `NIP. ${signLeft.nip}` : "")}</Data></Cell>
        <Cell ss:Index="${rightStartIdx}" ss:MergeAcross="${Math.max(0, rightColSpan - 1)}" ss:StyleID="SignText"><Data ss:Type="String">${escapeExcelXml(signRight?.nip ? `NIP. ${signRight.nip}` : "")}</Data></Cell>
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

function playBeep(type = "success") {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type === "success" ? "sine" : "sawtooth";
    osc.frequency.setValueAtTime(type === "success" ? 880 : 320, ctx.currentTime);
    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.19);
  } catch {
    // Abaikan pembatasan audio browser
  }
}

/* ============================================================================
 * 3. KOMPONEN VISUAL (QR SVG, GRAFIK, LATAR BELAKANG)
 * ========================================================================== */
function QrCodeSvg({ value, size = 112 }) {
  const matrix = useMemo(() => {
    const n = 21;
    const grid = Array.from({ length: n }, () => Array(n).fill(false));
    const drawFinder = (r, c) => {
      for (let i = -1; i <= 7; i++) {
        for (let j = -1; j <= 7; j++) {
          const rr = r + i;
          const cc = c + j;
          if (rr < 0 || cc < 0 || rr >= n || cc >= n) continue;
          const onBorder = i === 0 || i === 6 || j === 0 || j === 6;
          const onCenter = i >= 2 && i <= 4 && j >= 2 && j <= 4;
          const isQuiet = i === -1 || i === 7 || j === -1 || j === 7;
          grid[rr][cc] = !isQuiet && (onBorder || onCenter);
        }
      }
    };
    drawFinder(0, 0);
    drawFinder(0, n - 7);
    drawFinder(n - 7, 0);

    let hash = 2166136261;
    for (let i = 0; i < value.length; i++) {
      hash ^= value.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        const inFinder = (r < 8 && c < 8) || (r < 8 && c >= n - 8) || (r >= n - 8 && c < 8);
        if (inFinder) continue;
        hash ^= r * 31 + c * 17 + value.charCodeAt(c % Math.max(1, value.length));
        hash = Math.imul(hash, 1664525) + 1013904223;
        grid[r][c] = ((hash >>> 24) & 1) === 1;
      }
    }
    return grid;
  }, [value]);

  const cellSize = size / matrix.length;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="bg-white rounded-sm block" role="img" aria-label={`QR Code ${value}`}>
      <rect width={size} height={size} fill="#ffffff" />
      {matrix.map((row, r) =>
        row.map((cell, c) =>
          cell ? <rect key={`${r}-${c}`} x={c * cellSize} y={r * cellSize} width={cellSize + 0.15} height={cellSize + 0.15} fill="#0f172a" /> : null
        )
      )}
    </svg>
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
      return { ...item, idx, count, presentCount, sharePct, attendancePct, sweep, pathData, lx: cx + labelR * Math.cos(midRad), ly: cy + labelR * Math.sin(midRad) };
    });
  }, [items, safeTotal, variant]);

  const activeSlice = hoveredIdx !== null ? computed[hoveredIdx] : null;
  const overallPct = safeTotal > 0 ? ((computed.reduce((acc, it) => acc + it.presentCount, 0) / safeTotal) * 100).toFixed(1) : "0.0";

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
              <circle cx="90" cy="90" r="64" fill={variant === "pie" ? "#f8fafc" : "none"} stroke="#cbd5e1" strokeWidth={variant === "pie" ? 2 : 22} />
            ) : (
              computed.map((slice) =>
                slice.sweep > 0 ? (
                  <g key={slice.label} onMouseEnter={() => setHoveredIdx(slice.idx)} onMouseLeave={() => setHoveredIdx(null)} className="cursor-pointer">
                    <path d={slice.pathData} fill={slice.color} fillRule="evenodd" stroke="#ffffff" strokeWidth="1.5" opacity={hoveredIdx === null || hoveredIdx === slice.idx ? 1 : 0.55} />
                    {slice.sweep >= 28 && (
                      <text x={slice.lx} y={slice.ly} textAnchor="middle" dominantBaseline="central" className="fill-white text-[9.5px] font-extrabold pointer-events-none select-none">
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
              <div key={slice.label} onMouseEnter={() => setHoveredIdx(slice.idx)} onMouseLeave={() => setHoveredIdx(null)} className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl border border-slate-100 bg-white text-xs">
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
  const [loginRoleFilter, setLoginRoleFilter] = useState("semua");
  const [loginError, setLoginError] = useState("");

  // Laporan & Cetak State
  const [reportSubView, setReportSubView] = useState("rekap");
  const [printOrientation, setPrintOrientation] = useState("portrait");
  const [reportClass, setReportClass] = useState("Semua");
  const [reportMonth, setReportMonth] = useState("Semua");
  const [reportStudentId, setReportStudentId] = useState("Semua");

  // Dashboard & Grafik State
  const [dashboardDateFilter, setDashboardDateFilter] = useState("Semua");
  const [chartScope, setChartScope] = useState("hari");
  const [chartClassFilter, setChartClassFilter] = useState("Kelas 1A");
  const [chartSemesterFilter, setChartSemesterFilter] = useState("Ganjil");

  // Kartu QR & Scan State
  const [cardClassFilter, setCardClassFilter] = useState("Semua");
  const [studentQuery, setStudentQuery] = useState("");
  const [scanInput, setScanInput] = useState("");
  const [scanStatus, setScanStatus] = useState("Hadir");
  const [lastTapResult, setLastTapResult] = useState(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const holidayStartRef = useRef(null);
  const holidayEndRef = useRef(null);

  // Pengaturan DB State
  const [settingsTab, setSettingsTab] = useState("users");
  const [schoolEditMode, setSchoolEditMode] = useState(true);
  const [schoolDraft, setSchoolDraft] = useState(db.school);
  const [newStudent, setNewStudent] = useState(EMPTY_STUDENT_FORM);
  const [editingStudentId, setEditingStudentId] = useState(null);
  const [newHoliday, setNewHoliday] = useState({ ...EMPTY_HOLIDAY_FORM, period: selectedPeriod });
  const [editingHolidayId, setEditingHolidayId] = useState(null);
  const [newPeriod, setNewPeriod] = useState({ year: "2027/2028", semester: "Ganjil" });
  const [editingPeriodId, setEditingPeriodId] = useState(null);
  const [newUser, setNewUser] = useState({
    nip: "", name: "", username: "", password: APP_CONFIG.defaultPassword, role: "guru", classAssigned: "Kelas 1A", signature: "",
  });
  const [editingUserId, setEditingUserId] = useState(null);
  const [visibleUserPasswords, setVisibleUserPasswords] = useState({});
  const [jsonImportText, setJsonImportText] = useState("");

  /* ------------------------------------------------------------------------
   * Kamera & Cetak PDF (Bebas Halaman Pertama Kosong pada Landscape)
   * ---------------------------------------------------------------------- */
  const stopCamera = () => {
    try {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
    } catch {
      // Abaikan
    }
    setCameraActive(false);
  };

  const startCamera = async () => {
    setCameraError("");
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError("Browser tidak mendukung akses kamera langsung.");
        return;
      }
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraActive(true);
    } catch {
      setCameraError("Izin kamera ditolak atau perangkat kamera tidak tersedia.");
      setCameraActive(false);
    }
  };

  useEffect(() => () => stopCamera(), []);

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
            ? `@page { size: A4 portrait; margin: 2mm; }
               .a4-card-sheet { width: 206mm; height: 293mm; display: grid !important; grid-template-columns: repeat(5, 39.6mm); grid-template-rows: repeat(2, 143.5mm); gap: 1.5mm; page-break-after: always; }`
            : `@page { size: A4 ${orientation}; margin: 8mm; }
               html, body { margin: 0 !important; padding: 0 !important; background: #ffffff !important; height: auto !important; min-height: 0 !important; overflow: visible !important; }
               .print-report-area { width: 100% !important; max-width: none !important; margin: 0 !important; padding: 4mm !important; box-shadow: none !important; border: none !important; break-inside: auto !important; page-break-inside: auto !important; }
               .report-header-kop { break-inside: avoid; page-break-inside: avoid; }
               thead { display: table-header-group; }
               tr, .print-break-avoid { break-inside: avoid; page-break-inside: avoid; }`;
        const printWin = window.open("", "_blank", "width=1024,height=768");
        if (printWin?.document) {
          printWin.document.open();
          printWin.document.write(`<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"/><title>SiAbsen Digital</title>${styles}<style>${pageRule}</style></head><body>${target.outerHTML}<script>window.onload=function(){setTimeout(function(){window.focus();window.print();},250);};<\/script></body></html>`);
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
      const cleaned = (codeOrStudentId || "").trim().toLowerCase();
      if (!cleaned) {
        showToast("Masukkan NISN, RFID, atau nama siswa.", "error");
        return;
      }
      const student = db.students.find(
        (s) =>
          s.id.toLowerCase() === cleaned ||
          s.nisn.toLowerCase() === cleaned ||
          s.rfid.toLowerCase() === cleaned ||
          s.name.toLowerCase().includes(cleaned)
      );
      if (!student) {
        if (soundEnabled) playBeep("error");
        setLastTapResult({ ok: false, message: `Data "${codeOrStudentId}" tidak ditemukan.`, time: new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) });
        showToast("Data siswa tidak ditemukan.", "error");
        return;
      }
      const now = new Date();
      const dateStr = now.toISOString().slice(0, 10);
      const timeStr = now.toTimeString().slice(0, 5);
      const threshold = db.school.lateThreshold || "07:15";
      let status = forcedStatus || scanStatus || "Hadir";
      if (!forcedStatus && status === "Hadir" && timeStr > threshold) status = "Terlambat";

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
      if (soundEnabled) playBeep("success");
      setLastTapResult({ ok: true, student, status, time: timeStr, method });
      setScanInput("");
      showToast(`${student.name} tercatat ${status} (${timeStr}).`, "success");
    } catch (err) {
      setRuntimeError(err?.message || "Terjadi kesalahan saat mencatat absensi.");
    }
  };

  const updateAttendanceStatus = (attId, nextStatus) => {
    setDb((prev) => ({
      ...prev,
      attendance: prev.attendance.map((a) =>
        a.id === attId
          ? { ...a, status: nextStatus, method: "Manual", time: nextStatus === "Hadir" || nextStatus === "Terlambat" ? a.time || "07:00" : "-" }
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
        (loginRoleFilter === "semua" || u.role === loginRoleFilter)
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
    const matches = db.students.filter((s) => String(s.className || "").trim().toLowerCase() === assigned.toLowerCase());
    return matches.length > 0 ? matches : db.students;
  }, [db.students, currentUser, isAdminOrKepsek]);

  const dynamicClasses = useMemo(() => {
    const fromStudents = Array.from(new Set(scopedStudents.map((s) => String(s.className || "").trim()).filter(Boolean)));
    if (fromStudents.length > 0) return fromStudents.sort((a, b) => a.localeCompare(b, "id"));
    return isAdminOrKepsek ? APP_CONFIG.allClasses : [];
  }, [scopedStudents, isAdminOrKepsek]);

  useEffect(() => {
    if (dynamicClasses.length > 0 && !dynamicClasses.includes(chartClassFilter)) {
      setChartClassFilter(dynamicClasses[0]);
    }
  }, [dynamicClasses, chartClassFilter]);

  const scopedStudentIds = useMemo(() => new Set(scopedStudents.map((s) => s.id)), [scopedStudents]);

  const uniqueDatesInPeriod = useMemo(
    () =>
      Array.from(
        new Set(
          db.attendance
            .filter((a) => a.period === selectedPeriod && scopedStudentIds.has(a.studentId))
            .map((a) => a.date)
            .filter(Boolean)
        )
      )
        .sort()
        .reverse(),
    [db.attendance, selectedPeriod, scopedStudentIds]
  );

  const periodAttendance = useMemo(
    () =>
      db.attendance.filter((a) => {
        if (!scopedStudentIds.has(a.studentId)) return false;
        if (a.period !== selectedPeriod) return false;
        if (dashboardDateFilter !== "Semua" && a.date !== dashboardDateFilter) return false;
        return true;
      }),
    [db.attendance, selectedPeriod, dashboardDateFilter, scopedStudentIds]
  );

  const pieScopeAttendance = useMemo(() => {
    const base = db.attendance.filter((a) => scopedStudentIds.has(a.studentId));
    if (chartScope === "sekolah") return base;
    if (chartScope === "semester") return base.filter((a) => a.period.endsWith(`-${chartSemesterFilter}`));
    if (chartScope === "kelas") {
      const ids = new Set(scopedStudents.filter((s) => s.className === chartClassFilter).map((s) => s.id));
      return base.filter((a) => a.period === selectedPeriod && ids.has(a.studentId));
    }
    const targetDate = dashboardDateFilter !== "Semua" ? dashboardDateFilter : uniqueDatesInPeriod[0] || new Date().toISOString().slice(0, 10);
    return base.filter((a) => a.period === selectedPeriod && a.date === targetDate);
  }, [db.attendance, scopedStudents, scopedStudentIds, selectedPeriod, dashboardDateFilter, uniqueDatesInPeriod, chartScope, chartClassFilter, chartSemesterFilter]);

  const pieScopeLabel = useMemo(() => {
    if (chartScope === "sekolah") return "Per Sekolah";
    if (chartScope === "semester") return `Per Semester (${chartSemesterFilter})`;
    if (chartScope === "kelas") return `Per Kelas (${chartClassFilter})`;
    const targetDate = dashboardDateFilter !== "Semua" ? dashboardDateFilter : uniqueDatesInPeriod[0] || new Date().toISOString().slice(0, 10);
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
        return { label: st, count, presentCount: st === "Hadir" || st === "Terlambat" ? count : 0, color: STATUS_COLORS_HEX[st] || "#64748b" };
      }),
    [pieScopeAttendance]
  );

  const classPieItems = useMemo(() => {
    const classes = chartScope === "kelas" ? [chartClassFilter] : dynamicClasses.slice(0, 8);
    const palette = ["#059669", "#0284c7", "#4f46e5", "#d97706", "#0d9488", "#7c3aed", "#db2777", "#ea580c"];
    return classes.map((cls, idx) => {
      const ids = new Set(scopedStudents.filter((s) => s.className === cls).map((s) => s.id));
      const rows = pieScopeAttendance.filter((a) => ids.has(a.studentId));
      return { label: cls, count: rows.length, presentCount: rows.filter((a) => a.status === "Hadir" || a.status === "Terlambat").length, color: palette[idx % palette.length] };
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
        return { label: g.label, count: rows.length, presentCount: rows.filter((a) => a.status === "Hadir" || a.status === "Terlambat").length, color: g.color };
      }),
    [scopedStudents, pieScopeAttendance]
  );

  const methodPieItems = useMemo(
    () =>
      ["RFID", "QR", "Simulasi Tap", "Manual"].map((m, idx) => {
        const palette = ["#10b981", "#6366f1", "#f59e0b", "#64748b"];
        const rows = pieScopeAttendance.filter((a) => a.method === m);
        return { label: m, count: rows.length, presentCount: rows.filter((a) => a.status === "Hadir" || a.status === "Terlambat").length, color: palette[idx % palette.length] };
      }),
    [pieScopeAttendance]
  );

  const classChartData = useMemo(
    () =>
      dynamicClasses.slice(0, 8).map((cls, idx) => {
        const ids = new Set(scopedStudents.filter((s) => s.className === cls).map((s) => s.id));
        const count = periodAttendance.filter((a) => ids.has(a.studentId) && (a.status === "Hadir" || a.status === "Terlambat")).length;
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

  const filteredCards = useMemo(() => {
    const q = studentQuery.trim().toLowerCase();
    return scopedStudents.filter((s) => {
      if (cardClassFilter !== "Semua" && s.className !== cardClassFilter) return false;
      if (!q) return true;
      return (s.name || "").toLowerCase().includes(q) || (s.nis || "").toLowerCase().includes(q) || (s.nisn || "").toLowerCase().includes(q) || (s.rfid || "").toLowerCase().includes(q);
    });
  }, [scopedStudents, cardClassFilter, studentQuery]);

  const uniqueMonths = useMemo(() => {
    const [yearPart, semPart] = String(selectedPeriod || APP_CONFIG.defaultPeriod).split("-");
    const years = (yearPart || "2026/2027").split("/");
    const y1 = years[0] || "2026";
    const y2 = years[1] || String(Number(y1) + 1);
    return semPart === "Genap"
      ? [`${y2}-01`, `${y2}-02`, `${y2}-03`, `${y2}-04`, `${y2}-05`, `${y2}-06`]
      : [`${y1}-07`, `${y1}-08`, `${y1}-09`, `${y1}-10`, `${y1}-11`, `${y1}-12`];
  }, [selectedPeriod]);

  const reportHomeroomTeacher = useMemo(() => {
    if (reportClass === "Semua") {
      return { name: db.school.operator || currentUser?.name || "Operator Sekolah", nip: "", signature: currentUser?.signature || "", roleLabel: "Operator / Wali Kelas" };
    }
    const matched = (db.users || []).find((u) => (u.classAssigned || "").trim().toLowerCase() === reportClass.trim().toLowerCase());
    return matched
      ? { name: matched.name, nip: matched.nip || "", signature: matched.signature || "", roleLabel: `Wali Kelas ${reportClass}` }
      : { name: currentUser?.name || "Wali Kelas", nip: currentUser?.nip || "", signature: currentUser?.signature || "", roleLabel: `Wali Kelas ${reportClass}` };
  }, [reportClass, db.users, db.school.operator, currentUser]);

  /* ------------------------------------------------------------------------
   * Ekspor / Impor Excel & Backup .xsp
   * ---------------------------------------------------------------------- */
  const exportUsersExcel = () => {
    const visibleUsers = isAdminOrKepsek ? db.users : db.users.filter((u) => u.id === currentUser?.id);
    const rows = [
      ["No", "NIP", "Nama", "Username", "Password", "Role", "Mengampu"],
      ...visibleUsers.map((u, idx) => [idx + 1, u.nip || "", u.name || "", u.username || "", u.password || APP_CONFIG.defaultPassword, u.role || "guru", u.classAssigned || ""]),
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
            return { id: `USR-${Date.now()}-${idx}`, nip: cells[1] || "", name: cells[2] || "", username: cells[3] || "", password: cells[4] || APP_CONFIG.defaultPassword, role, classAssigned: cells[6] || "Kelas 1A", signature: "" };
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
            return { id: `USR-${Date.now()}-${idx}`, nip: cols[1] || "", name: cols[2] || "", username: cols[3] || "", password: cols[4] || APP_CONFIG.defaultPassword, role, classAssigned: cols[6] || "Kelas 1A", signature: "" };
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
    showToast("File Excel (.xls) berhasil diunduh (RFID disamakan dengan NISN).", "success");
  };

  const exportReportRekapExcel = () => {
    const headers = [
      "No.", "NIS", "NISN", "Nama Siswa", "JK", "Tempat, Tanggal Lahir",
      "Kelas", "Hadir", "Terlambat", "Sakit", "Izin", "Alfa", "% Hadir",
    ];
    const targetStudents = scopedStudents.filter(
      (s) => (reportClass === "Semua" || s.className === reportClass) && (reportStudentId === "Semua" || s.id === reportStudentId)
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
      subtitle: `Periode: ${selectedPeriod} | Kelas: ${reportClass} | Bulan: ${reportMonth === "Semua" ? "Semua Bulan" : formatBulanTahunIndonesia(reportMonth)}`,
      headers,
      rows,
      signLeft: { name: db.school.principal, nip: db.school.principalNip },
      signRight: {
        placeDate: `Mundu, ${formatTanggalIndonesia("2026-12-30")}`,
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
      subtitle: `Periode: ${selectedPeriod} | Kelas: ${reportClass} | Bulan: ${reportMonth === "Semua" ? "Semua Bulan" : formatBulanTahunIndonesia(reportMonth)}`,
      headers,
      rows,
      chartRows,
      signLeft: { name: db.school.principal, nip: db.school.principalNip },
      signRight: {
        placeDate: `Mundu, ${formatTanggalIndonesia("2026-12-30")}`,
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
    showToast("Template Excel (.xls) berhasil diunduh (RFID disamakan dengan NISN).", "success");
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
            return { id: `STD-${Date.now()}-${idx}`, nis: cells[1] || `${2000 + idx}`, nisn: nisnCode, rfid: nisnCode || cells[3] || `RFID-${3000 + idx}`, name: cells[4] || "", gender: cells[5] === "P" ? "P" : "L", birthPlace: cells[6] || "Cirebon", birthDate: cells[7] || "2018-01-01", className: cells[8] || "Kelas 1A", parentPhone: cells[9] || "", photo: "" };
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
    const payload = { ...db, meta: { ...db.meta, format: "xsp", exported_at: new Date().toISOString(), source: APP_CONFIG.backupFilename } };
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
          <div className="flex items-center gap-2 text-rose-600 font-bold text-lg mb-2"><AlertCircle className="w-5 h-5" /> Kesalahan Runtime</div>
          <p className="text-sm text-slate-600 mb-4">{String(runtimeError)}</p>
          <button onClick={() => setRuntimeError(null)} className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm font-semibold">Muat Ulang</button>
        </div>
      </div>
    );
  }

  const ToastBanner = toast ? (
    <div className="fixed bottom-5 right-5 z-50 print:hidden">
      <div className={`flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-xl border text-sm font-medium ${toast.type === "success" ? "bg-emerald-900 text-emerald-50 border-emerald-700" : toast.type === "error" ? "bg-rose-900 text-rose-50 border-rose-700" : "bg-slate-900 text-white border-slate-700"}`}>
        {toast.type === "success" ? <CheckCircle2 className="w-4 h-4 text-emerald-300" /> : toast.type === "error" ? <XCircle className="w-4 h-4 text-rose-300" /> : <Info className="w-4 h-4 text-sky-300" />}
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
            <div className="w-11 h-11 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center"><ScanLine className="w-6 h-6 text-emerald-300" /></div>
            <div>
              <h1 className="text-lg sm:text-xl font-bold">Mode Kios Tap / Scan Kartu — {db.school.name}</h1>
              <p className="text-xs text-emerald-200/80">Periode: {selectedPeriod} • Batas Terlambat: {db.school.lateThreshold}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setSoundEnabled((s) => !s)} className="px-3 py-2 rounded-xl bg-white/10 text-xs font-medium flex items-center gap-1.5">
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />} {soundEnabled ? "Beep Aktif" : "Beep Mati"}
            </button>
            <button onClick={() => { stopCamera(); setKioskMode(false); }} className="px-4 py-2 rounded-xl bg-emerald-500 text-slate-950 text-xs font-bold flex items-center gap-1.5">
              <LogOut className="w-4 h-4" /> Kembali ke Login
            </button>
          </div>
        </header>

        <main className="max-w-6xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 py-6 flex-1">
          <div className="lg:col-span-7 bg-white/5 border border-white/10 rounded-3xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-base flex items-center gap-2"><Camera className="w-5 h-5 text-emerald-400" /> Pemindai Kamera</h2>
              {!cameraActive ? (
                <button onClick={startCamera} className="px-3.5 py-1.5 rounded-xl bg-emerald-500 text-slate-950 text-xs font-bold">Aktifkan Kamera</button>
              ) : (
                <button onClick={stopCamera} className="px-3.5 py-1.5 rounded-xl bg-rose-500 text-white text-xs font-bold">Matikan Kamera</button>
              )}
            </div>
            <div className="aspect-video rounded-2xl bg-slate-950 border border-white/10 overflow-hidden flex items-center justify-center">
              <video ref={videoRef} className={`w-full h-full object-cover ${cameraActive ? "block" : "hidden"}`} muted playsInline />
              {!cameraActive && (
                <div className="text-center p-6 space-y-2">
                  <QrCode className="w-12 h-12 text-emerald-400/70 mx-auto" />
                  <p className="text-sm text-slate-300">Kamera belum aktif atau dalam mode simulasi</p>
                  {cameraError && <p className="text-xs text-amber-300">{cameraError}</p>}
                </div>
              )}
            </div>
            <form onSubmit={(e) => { e.preventDefault(); processTapAttendance(scanInput, "RFID/QR"); }} className="flex flex-col sm:flex-row gap-2.5">
              <input type="text" value={scanInput} onChange={(e) => setScanInput(e.target.value)} placeholder="Ketik / Scan NISN atau RFID..." className="flex-1 px-4 py-3 rounded-xl bg-slate-950/80 border border-white/15 text-sm text-white" />
              <button type="submit" className="px-5 py-3 rounded-xl bg-emerald-500 text-slate-950 font-bold text-sm">Tap Absen</button>
            </form>
          </div>
          <div className="lg:col-span-5 bg-white text-slate-900 rounded-3xl p-6 shadow-2xl">
            <div className="text-xs font-bold uppercase text-emerald-700 mb-2">Status Tap Terakhir</div>
            {!lastTapResult ? (
              <div className="py-12 text-center text-slate-400 text-sm">Silakan tap kartu RFID atau scan QR.</div>
            ) : lastTapResult.ok ? (
              <div className="space-y-3">
                <div className="text-xl font-extrabold">{lastTapResult.student.name}</div>
                <div className="text-xs text-slate-500">{lastTapResult.student.className} • NISN {lastTapResult.student.nisn}</div>
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between">
                  <span className="text-2xl font-black text-emerald-900">{lastTapResult.status}</span>
                  <span className="text-sm font-bold">{lastTapResult.time} • {lastTapResult.method}</span>
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm font-medium">{lastTapResult.message}</div>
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
              <p className="text-emerald-100/95 text-sm">{db.school.name} • {db.school.district}, {db.school.regency}</p>
            </div>
            <div className="pt-8 border-t border-white/20">
              <button type="button" onClick={() => setKioskMode(true)} className="w-full py-3.5 px-4 rounded-2xl bg-amber-300 hover:bg-amber-200 text-slate-950 font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg">
                <ScanLine className="w-5 h-5" /> Mode Kios Tap / Scan Kartu (Tanpa Login)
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
                  <select value={loginRoleFilter} onChange={(e) => setLoginRoleFilter(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-sm font-semibold">
                    <option value="semua">Semua Peran</option>
                    <option value="admin">Admin / Operator Sekolah</option>
                    <option value="kepsek">Kepala Sekolah</option>
                    <option value="guru">Guru Kelas / Wali Kelas / Mapel</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Tahun Ajaran</label>
                  <select value={selectedPeriod} onChange={(e) => setSelectedPeriod(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-sm font-medium">
                    {db.academicPeriods.map((p) => <option key={p.id} value={p.id}>TP {p.year} — {p.semester}</option>)}
                  </select>
                </div>
              </div>
              <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Username" className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm" />
              <div className="relative">
                <input type={showLoginPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" className="w-full px-4 py-2.5 pr-11 rounded-xl border border-slate-300 text-sm" />
                <button type="button" onClick={() => setShowLoginPassword((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500">
                  {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {loginError && <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">{loginError}</div>}
              <button type="submit" className="w-full py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm">Login</button>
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

  const activeTargetDate = dashboardDateFilter !== "Semua" ? dashboardDateFilter : uniqueDatesInPeriod[0] || new Date().toISOString().slice(0, 10);

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex flex-col">
      {ToastBanner}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200 print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {db.school.schoolLogo ? (
              <img src={db.school.schoolLogo} alt="Logo Sekolah" className="w-10 h-10 rounded-xl object-contain border border-slate-200 bg-white shrink-0" />
            ) : (
              <div className="w-10 h-10 rounded-xl bg-emerald-700 text-white flex items-center justify-center shrink-0"><School className="w-5 h-5" /></div>
            )}
            <div className="truncate">
              <div className="text-sm sm:text-base font-extrabold truncate">SiAbsen Digital</div>
              <div className="text-[11px] text-slate-500 truncate">{currentUser.name} ({currentUser.username}) • {currentUser.classAssigned}</div>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <select value={selectedPeriod} onChange={(e) => setSelectedPeriod(e.target.value)} className="hidden sm:block px-3 py-1.5 rounded-xl border border-slate-300 bg-slate-50 text-xs font-semibold">
              {db.academicPeriods.map((p) => <option key={p.id} value={p.id}>{p.year} • {p.semester}</option>)}
            </select>
            <button onClick={() => setSoundEnabled((s) => !s)} className="p-2 rounded-xl border border-slate-200">
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
            <button onClick={handleLogout} className="px-3 py-2 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold flex items-center gap-1.5">
              <LogOut className="w-4 h-4" /> <span className="hidden sm:inline">Keluar</span>
            </button>
          </div>
        </div>
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center gap-1.5 overflow-x-auto pb-2.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button key={item.id} onClick={() => setActiveTab(item.id)} className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 whitespace-nowrap ${activeTab === item.id ? "bg-emerald-700 text-white" : "text-slate-600 hover:bg-slate-100"}`}>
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
                <h2 className="text-sm font-extrabold text-slate-900">Ringkasan & Diagram Lingkaran per Kategori</h2>
                <p className="text-xs text-slate-500">Periode: {selectedPeriod} • Total Catatan: {periodAttendance.length}</p>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-slate-500" />
                <select value={dashboardDateFilter} onChange={(e) => setDashboardDateFilter(e.target.value)} className="px-3 py-1.5 rounded-xl border border-slate-300 bg-slate-50 text-xs font-semibold">
                  <option value="Semua">Semua Tanggal di Periode</option>
                  {uniqueDatesInPeriod.map((d) => <option key={d} value={d}>{formatTanggalIndonesia(d)}</option>)}
                </select>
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
                  <button key={opt.id} type="button" onClick={() => setChartScope(opt.id)} className={`px-3.5 py-1.5 rounded-xl text-xs font-bold ${chartScope === opt.id ? "bg-emerald-700 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}>
                    {opt.label}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {chartScope === "kelas" && (
                  <select value={chartClassFilter} onChange={(e) => setChartClassFilter(e.target.value)} className="px-3 py-1.5 rounded-xl border border-slate-300 bg-slate-50 text-xs font-semibold">
                    {dynamicClasses.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                )}
                {chartScope === "semester" && (
                  <select value={chartSemesterFilter} onChange={(e) => setChartSemesterFilter(e.target.value)} className="px-3 py-1.5 rounded-xl border border-slate-300 bg-slate-50 text-xs font-semibold">
                    <option value="Ganjil">Semester Ganjil</option>
                    <option value="Genap">Semester Genap</option>
                  </select>
                )}
                <span className="text-xs text-slate-500">Cakupan: <strong className="text-slate-800">{pieScopeLabel}</strong> ({pieScopeAttendance.length} data)</span>
              </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
              <CategoryDonutChart title="Status Kehadiran" subtitle={pieScopeLabel} items={statusPieItems} totalRecords={pieScopeAttendance.length} variant="donut" />
              <CategoryDonutChart title="Per Kelas / Rombel" subtitle={pieScopeLabel} items={classPieItems} totalRecords={pieScopeAttendance.length} variant="donut" />
              <CategoryDonutChart title="Per Jenis Kelamin" subtitle={pieScopeLabel} items={genderPieItems} totalRecords={pieScopeAttendance.length} variant="pie" />
              <CategoryDonutChart title="Metode Absensi" subtitle={pieScopeLabel} items={methodPieItems} totalRecords={pieScopeAttendance.length} variant="donut" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              <VerticalBarChart title="Kehadiran per Kelas" subtitle={selectedPeriod} data={classChartData} />
              <VerticalBarChart title="Aktivitas per Bulan" subtitle="Catatan bulanan" data={monthChartData} colorClass="bg-sky-600" />
              <VerticalBarChart title="Perbandingan Semester" subtitle="Ganjil vs Genap" data={semesterComparisonData} colorClass="bg-indigo-600" />
            </div>
          </div>
        )}

        {activeTab === "scan" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-slate-900 flex items-center gap-2"><Camera className="w-5 h-5 text-emerald-700" /> Kamera & RFID/NISN</h2>
                {!cameraActive ? (
                  <button onClick={startCamera} className="px-3 py-1.5 rounded-xl bg-emerald-700 text-white text-xs font-bold">Buka Kamera</button>
                ) : (
                  <button onClick={stopCamera} className="px-3 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-bold">Tutup Kamera</button>
                )}
              </div>
              <div className="aspect-video rounded-2xl bg-slate-900 overflow-hidden flex items-center justify-center">
                <video ref={videoRef} className={`w-full h-full object-cover ${cameraActive ? "block" : "hidden"}`} muted playsInline />
                {!cameraActive && <div className="text-center p-4 text-slate-300 text-xs">{cameraError || "Klik 'Buka Kamera' atau gunakan input RFID/NISN."}</div>}
              </div>
              <form onSubmit={(e) => { e.preventDefault(); processTapAttendance(scanInput, "RFID/QR", scanStatus); }} className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input type="text" value={scanInput} onChange={(e) => setScanInput(e.target.value)} placeholder="NISN / RFID / Nama" className="sm:col-span-2 px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" />
                  <select value={scanStatus} onChange={(e) => setScanStatus(e.target.value)} className="px-3 py-2.5 rounded-xl border border-slate-300 text-sm font-medium">
                    {APP_CONFIG.statusOptions.map((st) => <option key={st} value={st}>{st}</option>)}
                  </select>
                </div>
                <button type="submit" className="w-full py-2.5 rounded-xl bg-emerald-700 text-white font-bold text-sm">Catat Absensi</button>
              </form>
            </div>

            <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
              <h2 className="font-bold text-slate-900 mb-4">Rekap Siswa Hari Ini ({formatTanggalIndonesia(activeTargetDate)})</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-600 bg-slate-50">
                      <th className="p-2">No.</th><th className="p-2">NIS</th><th className="p-2">NISN</th><th className="p-2">Nama Siswa</th><th className="p-2">JK</th><th className="p-2">Kelas</th><th className="p-2">Metode</th><th className="p-2">Masuk</th><th className="p-2">Pulang</th><th className="p-2">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {scopedStudents.map((s, idx) => {
                      const rec = db.attendance.find((a) => a.period === selectedPeriod && a.date === activeTargetDate && a.studentId === s.id);
                      return (
                        <tr key={s.id}>
                          <td className="p-2">{idx + 1}</td><td className="p-2">{s.nis}</td><td className="p-2">{s.nisn}</td>
                          <td className="p-2 font-semibold">{s.name}</td><td className="p-2">{s.gender}</td><td className="p-2">{s.className}</td>
                          <td className="p-2">{rec?.method || "-"}</td><td className="p-2">{rec?.timeIn || rec?.time || "-"}</td><td className="p-2">{rec?.timeOut || "-"}</td>
                          <td className="p-2">
                            {rec ? (
                              <select value={rec.status} onChange={(e) => updateAttendanceStatus(rec.id, e.target.value)} className={`px-2 py-1 rounded-lg border text-[11px] font-bold ${STATUS_STYLE[rec.status] || "bg-slate-100"}`}>
                                {APP_CONFIG.statusOptions.map((st) => <option key={st} value={st}>{st}</option>)}
                              </select>
                            ) : (
                              <span className="inline-block px-2 py-1 rounded-lg bg-slate-100 text-slate-600 border border-slate-200 text-[11px] font-semibold">Belum Scan/Tap</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === "report" && (
          <div className="space-y-5">
            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm print:hidden space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={() => setReportSubView("rekap")} className={`px-3.5 py-2 rounded-xl text-xs font-bold ${reportSubView === "rekap" ? "bg-emerald-700 text-white" : "bg-slate-100 text-slate-700"}`}>Rekapitulasi Kehadiran</button>
                  <button type="button" onClick={() => setReportSubView("grafik")} className={`px-3.5 py-2 rounded-xl text-xs font-bold ${reportSubView === "grafik" ? "bg-indigo-700 text-white" : "bg-slate-100 text-slate-700"}`}>Grafik Kehadiran</button>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={reportSubView === "grafik" ? exportReportChartExcel : exportReportRekapExcel}
                    className="px-3 py-2 rounded-xl bg-sky-700 text-white text-xs font-bold flex items-center gap-1.5"
                  >
                    <FileSpreadsheet className="w-4 h-4" />
                    {reportSubView === "grafik" ? "Ekspor Excel Grafik" : "Ekspor Excel Rekap"}
                  </button>
                  <button type="button" onClick={() => triggerPrint(reportSubView === "grafik" ? "report_chart" : "report")} className="px-4 py-2 rounded-xl bg-emerald-700 text-white text-xs font-bold flex items-center gap-2"><Printer className="w-4 h-4" /> Cetak Kehadiran</button>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <select value={reportClass} onChange={(e) => setReportClass(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 text-xs">
                  <option value="Semua">Semua Kelas</option>
                  {dynamicClasses.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                <select value={reportMonth} onChange={(e) => setReportMonth(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 text-xs">
                  <option value="Semua">Semua Bulan ({selectedPeriod})</option>
                  {uniqueMonths.map((m) => <option key={m} value={m}>{formatBulanTahunIndonesia(m)}</option>)}
                </select>
                <select value={reportStudentId} onChange={(e) => setReportStudentId(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 text-xs">
                  <option value="Semua">Semua Siswa</option>
                  {scopedStudents.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.className})</option>)}
                </select>
                <select value={printOrientation} onChange={(e) => setPrintOrientation(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 text-xs">
                  <option value="portrait">A4 Portrait</option>
                  <option value="landscape">A4 Landscape</option>
                </select>
              </div>
            </div>

            <div className={`print-report-area bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm ${printOrientation === "landscape" ? "max-w-none" : "max-w-5xl mx-auto"}`}>
              <div className="report-header-kop flex items-center justify-between gap-4 border-b-4 border-double border-slate-900 pb-3 mb-4">
                <div className="w-16 h-16 shrink-0 flex items-center justify-center">{db.school.pemdaLogo ? <img src={db.school.pemdaLogo} alt="Logo Pemda" className="max-h-16 object-contain" /> : <School className="w-10 h-10 text-slate-400" />}</div>
                <div className="flex-1 text-center whitespace-pre-line text-xs font-bold text-slate-900 leading-snug">{db.school.kopText}</div>
                <div className="w-16 h-16 shrink-0 flex items-center justify-center">{db.school.schoolLogo ? <img src={db.school.schoolLogo} alt="Logo Sekolah" className="max-h-16 object-contain" /> : <School className="w-10 h-10 text-emerald-700" />}</div>
              </div>

              {reportSubView === "rekap" ? (
                <div className="overflow-x-auto mb-6">
                  <table className="w-full text-left border-collapse text-[11px] border border-slate-800">
                    <thead>
                      <tr className="bg-slate-100 text-slate-900">
                        <th className="border border-slate-800 p-1.5">No.</th><th className="border border-slate-800 p-1.5">NIS</th><th className="border border-slate-800 p-1.5">NISN</th><th className="border border-slate-800 p-1.5">Nama Siswa</th><th className="border border-slate-800 p-1.5">JK</th><th className="border border-slate-800 p-1.5">TTL</th><th className="border border-slate-800 p-1.5">Kelas</th><th className="border border-slate-800 p-1.5 text-center">H</th><th className="border border-slate-800 p-1.5 text-center">T</th><th className="border border-slate-800 p-1.5 text-center">S</th><th className="border border-slate-800 p-1.5 text-center">I</th><th className="border border-slate-800 p-1.5 text-center">A</th><th className="border border-slate-800 p-1.5 text-center">%</th>
                      </tr>
                    </thead>
                    <tbody>
                      {scopedStudents
                        .filter((s) => (reportClass === "Semua" || s.className === reportClass) && (reportStudentId === "Semua" || s.id === reportStudentId))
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
                              <td className="border border-slate-800 p-1.5">{idx + 1}</td><td className="border border-slate-800 p-1.5">{s.nis}</td><td className="border border-slate-800 p-1.5">{s.nisn}</td>
                              <td className="border border-slate-800 p-1.5 font-semibold">{s.name}</td><td className="border border-slate-800 p-1.5">{s.gender}</td>
                              <td className="border border-slate-800 p-1.5">{formatTempatTanggalLahir(s.birthPlace, s.birthDate)}</td><td className="border border-slate-800 p-1.5">{s.className}</td>
                              <td className="border border-slate-800 p-1.5 text-center">{h}</td><td className="border border-slate-800 p-1.5 text-center">{t}</td><td className="border border-slate-800 p-1.5 text-center">{sk}</td>
                              <td className="border border-slate-800 p-1.5 text-center">{iz}</td><td className="border border-slate-800 p-1.5 text-center">{al}</td><td className="border border-slate-800 p-1.5 text-center font-bold">{pct}%</td>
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
                  <p>Mengetahui,</p><p className="font-semibold">Kepala Sekolah</p>
                  <div className="h-20 flex items-center justify-center relative">
                    {db.school.schoolStamp && <img src={db.school.schoolStamp} alt="Cap" className="h-16 object-contain opacity-75 absolute -translate-x-5" />}
                    {db.school.principalSig && <img src={db.school.principalSig} alt="TTD" className="h-14 object-contain relative z-10" />}
                  </div>
                  <p className="font-bold underline">{db.school.principal}</p><p>NIP. {db.school.principalNip}</p>
                </div>
                <div className="text-center">
                  <p>Mundu, {formatTanggalIndonesia("2026-12-30")}</p><p className="font-semibold">{reportHomeroomTeacher.roleLabel}</p>
                  <div className="h-20 flex items-center justify-center">
                    {reportHomeroomTeacher.signature && <img src={reportHomeroomTeacher.signature} alt="TTD Guru" className="h-14 object-contain" />}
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
                  <input type="text" value={studentQuery} onChange={(e) => setStudentQuery(e.target.value)} placeholder="Cari nama, NIS, NISN, atau RFID..." className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-xs" />
                </div>
                <select value={cardClassFilter} onChange={(e) => setCardClassFilter(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 text-xs">
                  <option value="Semua">Semua Kelas</option>
                  {dynamicClasses.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <button type="button" onClick={() => triggerPrint("cards")} className="px-4 py-2 rounded-xl bg-emerald-700 text-white text-xs font-bold flex items-center gap-2">
                <Printer className="w-4 h-4" /> Cetak Kartu QR (A4)
              </button>
            </div>

            <div className="print-cards-area space-y-6">
              {Array.from({ length: Math.ceil(filteredCards.length / 10) }).map((_, sheetIdx) => {
                const chunk = filteredCards.slice(sheetIdx * 10, sheetIdx * 10 + 10);
                return (
                  <React.Fragment key={sheetIdx}>
                    <div className="a4-card-sheet grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5 bg-white p-3 rounded-2xl border border-slate-200">
                      {chunk.map((s) => (
                        <div key={`front-${s.id}`} className="aspect-[54/85.6] rounded-[10px] border border-slate-800 overflow-hidden flex flex-col justify-between bg-white">
                          <div className="bg-emerald-800 text-white px-2 py-1 text-center">
                            <div className="text-[7px] font-bold uppercase text-emerald-200 leading-none">Kartu Pelajar</div>
                            <div className="text-[8px] font-extrabold uppercase truncate mt-0.5">{db.school.name}</div>
                          </div>
                          <div className="p-1.5 flex flex-col items-center text-center flex-1 justify-evenly gap-1">
                            {s.photo ? <img src={s.photo} alt={s.name} className="w-11 h-14 object-cover rounded-md border border-slate-300" /> : <div className="w-11 h-14 rounded-md bg-slate-100 border border-slate-300 flex items-center justify-center text-[9px] font-black text-slate-500">3x4</div>}
                            <div className="w-full leading-tight">
                              <div className="text-[8.5px] font-extrabold truncate">{s.name}</div>
                              <div className="text-[7px] text-slate-700">NISN: {s.nisn}</div>
                              <div className="text-[6.8px] text-slate-600 truncate">{formatTempatTanggalLahir(s.birthPlace, s.birthDate)}</div>
                            </div>
                            <div className="p-1 rounded-md bg-white border border-slate-200"><QrCodeSvg value={`${s.nisn}|${s.rfid || s.nisn}`} size={52} /></div>
                          </div>
                          <div className="bg-slate-100 px-1 py-0.5 text-[6.3px] text-center font-semibold text-slate-700 border-t border-slate-300">Berlaku selama menjadi siswa</div>
                        </div>
                      ))}
                    </div>
                    <div className="a4-card-sheet grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5 bg-white p-3 rounded-2xl border border-slate-200">
                      {chunk.map((s) => (
                        <div key={`back-${s.id}`} className="aspect-[54/85.6] rounded-[10px] border border-slate-800 overflow-hidden flex flex-col justify-between bg-slate-50">
                          <div className="bg-slate-900 text-white px-2 py-1.5 text-center"><div className="text-[8px] font-extrabold uppercase text-emerald-300">Tata Tertib</div></div>
                          <div className="p-2 flex flex-col justify-center flex-1">
                            <ol className="list-decimal list-inside space-y-1 text-[6.8px] text-slate-800 leading-snug font-medium">
                              <li>Membawa kartu ini setiap hari ke sekolah.</li>
                              <li>Datang tepat waktu sebelum jam masuk ({db.school.schoolStart}).</li>
                              <li>Menjaga kebersihan dan sopan santun.</li>
                              <li>Kartu tidak boleh dipindahtangankan.</li>
                            </ol>
                          </div>
                          <div className="bg-emerald-50 px-1.5 py-1 text-[6.8px] text-center font-semibold text-emerald-900 border-t border-slate-300">Kembalikan ke {db.school.name}</div>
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
                <button key={t.id} onClick={() => setSettingsTab(t.id)} className={`px-3.5 py-2 rounded-xl text-xs font-bold ${settingsTab === t.id ? "bg-emerald-700 text-white" : "text-slate-600 hover:bg-slate-100"}`}>{t.label}</button>
              ))}
            </div>

            {settingsTab === "school" && isAdminOrKepsek && (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div className="text-sm font-extrabold">Profil & Kop Sekolah</div>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => { setSchoolDraft(db.school); setSchoolEditMode(true); }} className="px-3 py-1.5 rounded-xl bg-sky-100 text-sky-800 text-xs font-bold">Edit</button>
                    <button type="button" onClick={() => { setDb((prev) => ({ ...prev, school: schoolDraft })); setSchoolEditMode(false); showToast("Profil disimpan.", "success"); }} className="px-3 py-1.5 rounded-xl bg-emerald-700 text-white text-xs font-bold">Simpan</button>
                    <button type="button" onClick={() => { setSchoolDraft(DEFAULT_BACKUP_DATA.school); setDb((prev) => ({ ...prev, school: DEFAULT_BACKUP_DATA.school })); }} className="px-3 py-1.5 rounded-xl bg-rose-100 text-rose-700 text-xs font-bold">Hapus / Reset</button>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[["Nama Sekolah", "name"], ["NPSN", "npsn"], ["Kecamatan", "district"], ["Alamat", "address"], ["Kepala Sekolah", "principal"], ["NIP Kepala Sekolah", "principalNip"], ["Operator", "operator"], ["Batas Terlambat", "lateThreshold"]].map(([label, key]) => (
                    <div key={key}>
                      <label className="block text-xs font-bold text-slate-700 mb-1">{label}</label>
                      <input type="text" disabled={!schoolEditMode} value={schoolDraft[key] || ""} onChange={(e) => setSchoolDraft((prev) => ({ ...prev, [key]: e.target.value }))} className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm disabled:bg-slate-50" />
                    </div>
                  ))}
                </div>
                <textarea rows={4} disabled={!schoolEditMode} value={schoolDraft.kopText || ""} onChange={(e) => setSchoolDraft((prev) => ({ ...prev, kopText: e.target.value }))} className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs" />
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
                        {schoolDraft[key] ? <img src={schoolDraft[key]} alt={label} className="max-h-full object-contain" /> : <span className="text-[10px] text-slate-400">Belum ada</span>}
                      </div>
                      <div className="flex items-center justify-center gap-1.5">
                        <label className="inline-block px-2.5 py-1 rounded-lg bg-emerald-700 text-white text-[10px] font-bold cursor-pointer">
                          Upload <input type="file" accept="image/*" className="hidden" onChange={(e) => readFileAsDataUrl(e.target.files?.[0], (url) => { setSchoolDraft((p) => ({ ...p, [key]: url })); setDb((p) => ({ ...p, school: { ...p.school, [key]: url } })); })} />
                        </label>
                        {schoolDraft[key] && (
                          <button type="button" onClick={() => handleDeleteSchoolAsset(key, label)} className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 text-[10px] font-bold">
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
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-extrabold text-slate-900">Pengaturan Jam Masuk & Jam Pulang</h3>
                    <p className="text-xs text-slate-500">Kelas 1, Kelas 2, dan Kelas 3–6 (termasuk pengecualian hari Jumat).</p>
                  </div>
                  <button type="button" onClick={() => { setDb((prev) => ({ ...prev, classSchedules: DEFAULT_BACKUP_DATA.classSchedules })); showToast("Preset jadwal diterapkan.", "success"); }} className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold">
                    Preset SDN 1 Banjarwangunan
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50">
                        <th className="p-2.5">Kelompok Kelas</th><th className="p-2.5">Masuk (Sen–Kam & Sab)</th><th className="p-2.5">Pulang (Sen–Kam & Sab)</th><th className="p-2.5">Masuk (Jumat)</th><th className="p-2.5">Pulang (Jumat)</th><th className="p-2.5">Batas Terlambat</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {[
                        { group: "Kelas 1", label: "Kelas 1" },
                        { group: "Kelas 2", label: "Kelas 2" },
                        { group: "Kelas 3–6", label: "Kelas 3 s.d. 6" },
                      ].map((row) => {
                        const schedules = db.classSchedules || [];
                        const reg = schedules.find((s) => s.className === row.group && s.day !== "Jumat") || { timeIn: "07:00", timeOut: "13:00", lateThreshold: "07:15" };
                        const fri = schedules.find((s) => s.className === row.group && s.day === "Jumat") || { timeIn: "07:00", timeOut: "11:00", lateThreshold: "07:15" };
                        const updateSlot = (isFriday, field, val) => {
                          setDb((prev) => {
                            const list = [...(prev.classSchedules || [])];
                            const targetDay = isFriday ? "Jumat" : "Senin-Kamis & Sabtu";
                            const idx = list.findIndex((s) => s.className === row.group && (isFriday ? s.day === "Jumat" : s.day !== "Jumat"));
                            if (idx >= 0) list[idx] = { ...list[idx], day: targetDay, [field]: val };
                            else list.push({ id: `SCH-${row.group}-${isFriday ? "FRI" : "REG"}`, className: row.group, day: targetDay, timeIn: reg.timeIn, timeOut: reg.timeOut, lateThreshold: reg.lateThreshold, [field]: val });
                            return { ...prev, classSchedules: list };
                          });
                        };
                        return (
                          <tr key={row.group}>
                            <td className="p-2.5 font-bold">{row.label}</td>
                            <td className="p-2.5"><input type="time" value={reg.timeIn} onChange={(e) => updateSlot(false, "timeIn", e.target.value)} className="px-2 py-1.5 rounded-lg border border-slate-300 text-xs" /></td>
                            <td className="p-2.5"><input type="time" value={reg.timeOut} onChange={(e) => updateSlot(false, "timeOut", e.target.value)} className="px-2 py-1.5 rounded-lg border border-slate-300 text-xs" /></td>
                            <td className="p-2.5"><input type="time" value={fri.timeIn} onChange={(e) => updateSlot(true, "timeIn", e.target.value)} className="px-2 py-1.5 rounded-lg border border-slate-300 text-xs" /></td>
                            <td className="p-2.5"><input type="time" value={fri.timeOut} onChange={(e) => updateSlot(true, "timeOut", e.target.value)} className="px-2 py-1.5 rounded-lg border border-slate-300 text-xs" /></td>
                            <td className="p-2.5"><input type="time" value={reg.lateThreshold} onChange={(e) => updateSlot(false, "lateThreshold", e.target.value)} className="px-2 py-1.5 rounded-lg border border-slate-300 text-xs" /></td>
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
                  <button type="button" onClick={downloadUsersTemplateExcel} className="px-3.5 py-2 rounded-xl bg-amber-600 text-white text-xs font-bold flex items-center gap-1.5"><FileSpreadsheet className="w-4 h-4" /> Template Excel</button>
                  <button type="button" onClick={exportUsersExcel} className="px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold flex items-center gap-1.5"><FileSpreadsheet className="w-4 h-4" /> Ekspor Excel</button>
                  {isAdminOrKepsek && (
                    <label className="px-3.5 py-2 rounded-xl bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer">
                      <Upload className="w-4 h-4" /> Impor Excel <input type="file" accept=".xls,.xlsx,.csv" onChange={handleUsersExcelUpload} className="hidden" />
                    </label>
                  )}
                </div>
                {isAdminOrKepsek && (
                  <div className="grid grid-cols-1 sm:grid-cols-6 gap-2.5">
                    <input type="text" placeholder="NIP" value={newUser.nip} onChange={(e) => setNewUser({ ...newUser, nip: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-xs" />
                    <input type="text" placeholder="Nama" value={newUser.name} onChange={(e) => setNewUser({ ...newUser, name: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-xs" />
                    <input type="text" placeholder="Username" value={newUser.username} onChange={(e) => setNewUser({ ...newUser, username: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-xs" />
                    <input type="text" placeholder="Password" value={newUser.password} onChange={(e) => setNewUser({ ...newUser, password: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-xs" />
                    <input type="text" placeholder="Mengampu" value={newUser.classAssigned} onChange={(e) => setNewUser({ ...newUser, classAssigned: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-xs" />
                    <button
                      type="button"
                      onClick={() => {
                        if (!newUser.name || !newUser.username) return;
                        if (editingUserId) {
                          setDb((prev) => ({ ...prev, users: prev.users.map((u) => (u.id === editingUserId ? { ...u, ...newUser } : u)) }));
                          if (currentUser.id === editingUserId) setCurrentUser((prev) => ({ ...prev, ...newUser }));
                          setEditingUserId(null);
                          showToast("Pengguna diperbarui.", "success");
                        } else {
                          setDb((prev) => ({ ...prev, users: [...prev.users, { id: `USR-${Date.now()}`, role: "guru", ...newUser }] }));
                          showToast("Pengguna ditambahkan.", "success");
                        }
                        setNewUser({ nip: "", name: "", username: "", password: APP_CONFIG.defaultPassword, role: "guru", classAssigned: "Kelas 1A", signature: "" });
                      }}
                      className="px-3 py-2 rounded-xl bg-emerald-700 text-white text-xs font-bold"
                    >
                      {editingUserId ? "Simpan Edit" : "Tambah"}
                    </button>
                  </div>
                )}

                {!isAdminOrKepsek && editingUserId && (
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 p-3 rounded-xl bg-emerald-50 border border-emerald-200">
                    <input type="text" placeholder="Nama" value={newUser.name} onChange={(e) => setNewUser({ ...newUser, name: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white" />
                    <input type="text" placeholder="Username" value={newUser.username} onChange={(e) => setNewUser({ ...newUser, username: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white" />
                    <input type="text" placeholder="Password" value={newUser.password} onChange={(e) => setNewUser({ ...newUser, password: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white" />
                    <button
                      type="button"
                      onClick={() => {
                        setDb((prev) => ({ ...prev, users: prev.users.map((u) => (u.id === editingUserId ? { ...u, name: newUser.name, username: newUser.username, password: newUser.password } : u)) }));
                        setCurrentUser((prev) => (prev?.id === editingUserId ? { ...prev, name: newUser.name, username: newUser.username, password: newUser.password } : prev));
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
                        <th className="p-2">No.</th><th className="p-2">NIP</th><th className="p-2">Nama</th><th className="p-2">Username</th><th className="p-2">Mengampu</th><th className="p-2">Password</th><th className="p-2">TTD</th><th className="p-2">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {db.users
                        .filter((u) => (isAdminOrKepsek ? true : u.id === currentUser.id))
                        .map((u, idx) => (
                          <tr key={u.id}>
                            <td className="p-2">{idx + 1}</td><td className="p-2">{u.nip || "-"}</td><td className="p-2 font-semibold">{u.name}</td>
                            <td className="p-2 font-mono font-bold text-emerald-800">{u.username}</td><td className="p-2">{u.classAssigned}</td>
                            <td className="p-2">
                              <div className="flex items-center gap-1.5">
                                <span className="font-mono">{visibleUserPasswords[u.id] ? u.password : "•••"}</span>
                                <button type="button" onClick={() => setVisibleUserPasswords((p) => ({ ...p, [u.id]: !p[u.id] }))} className="text-slate-500">
                                  {visibleUserPasswords[u.id] ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                                </button>
                              </div>
                            </td>
                            <td className="p-2">
                              <label className="px-2 py-1 rounded bg-slate-100 cursor-pointer text-[11px] font-semibold">
                                Upload TTD
                                <input type="file" accept="image/*" className="hidden" onChange={(e) => readFileAsDataUrl(e.target.files?.[0], (url) => { setDb((prev) => ({ ...prev, users: prev.users.map((x) => (x.id === u.id ? { ...x, signature: url } : x)) })); if (currentUser.id === u.id) setCurrentUser((prev) => ({ ...prev, signature: url })); })} />
                              </label>
                            </td>
                            <td className="p-2 flex items-center gap-1.5">
                              <button type="button" onClick={() => { setEditingUserId(u.id); setNewUser({ nip: u.nip || "", name: u.name, username: u.username, password: u.password, role: u.role, classAssigned: u.classAssigned, signature: u.signature || "" }); }} className="p-1 text-sky-700"><Pencil className="w-3.5 h-3.5" /></button>
                              {isAdminOrKepsek && u.id !== currentUser.id && (
                                <button type="button" onClick={() => setDb((prev) => ({ ...prev, users: prev.users.filter((x) => x.id !== u.id) }))} className="p-1 text-rose-600"><Trash2 className="w-3.5 h-3.5" /></button>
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
                  <button type="button" onClick={downloadStudentsTemplateExcel} className="px-3.5 py-2 rounded-xl bg-amber-600 text-white text-xs font-bold flex items-center gap-1.5"><FileSpreadsheet className="w-4 h-4" /> Template Excel</button>
                  <button type="button" onClick={exportStudentsExcel} className="px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold flex items-center gap-1.5"><FileSpreadsheet className="w-4 h-4" /> Ekspor Excel</button>
                  <label className="px-3.5 py-2 rounded-xl bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer">
                    <Upload className="w-4 h-4" /> Impor Excel <input type="file" accept=".xls,.xlsx" onChange={handleExcelOrCsvUpload} className="hidden" />
                  </label>
                  <label className="px-3.5 py-2 rounded-xl bg-sky-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer">
                    <Upload className="w-4 h-4" /> Upload Foto Massal <input type="file" accept="image/*" multiple onChange={handleBulkPhotoUpload} className="hidden" />
                  </label>
                </div>
                <div className="p-3 rounded-xl bg-sky-50 border border-sky-200 text-[11px] text-sky-900 space-y-1">
                  <div className="font-bold">Petunjuk Upload Foto Massal:</div>
                  <div>1. Kumpulkan seluruh foto siswa ke dalam <strong>satu folder</strong> (format JPG/PNG, disarankan rasio 3x4).</div>
                  <div>2. Ganti nama setiap file foto sesuai <strong>NISN siswa</strong> (contoh: <code className="font-mono font-bold">0154829101.jpg</code>).</div>
                  <div>3. Klik <strong>Upload Foto Massal</strong>, blok/pilih seluruh file di folder tersebut, lalu aplikasi akan mencocokkan foto ke siswa secara otomatis.</div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 lg:grid-cols-8 gap-2 items-end">
                  <input type="text" placeholder="Kelas (cth: Kelas 1A)" value={newStudent.className} onChange={(e) => setNewStudent({ ...newStudent, className: e.target.value })} className="px-2.5 py-2 rounded-xl border border-slate-300 text-xs" />
                  <input type="text" placeholder="NIS" value={newStudent.nis} onChange={(e) => setNewStudent({ ...newStudent, nis: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-xs" />
                  <input type="text" placeholder="NISN" value={newStudent.nisn} onChange={(e) => setNewStudent({ ...newStudent, nisn: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-xs" />
                  <input type="text" placeholder="Nama Siswa" value={newStudent.name} onChange={(e) => setNewStudent({ ...newStudent, name: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-xs" />
                  <select value={newStudent.gender} onChange={(e) => setNewStudent({ ...newStudent, gender: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-xs"><option value="L">L</option><option value="P">P</option></select>
                  <input type="text" placeholder="Tempat Lahir" value={newStudent.birthPlace} onChange={(e) => setNewStudent({ ...newStudent, birthPlace: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-xs" />
                  <input type="date" lang="id-ID" value={newStudent.birthDate || ""} onChange={(e) => setNewStudent({ ...newStudent, birthDate: e.target.value })} className="px-2.5 py-2 rounded-xl border border-slate-300 text-xs bg-white" />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newStudent.name || !newStudent.nisn) return;
                      const nisnCode = String(newStudent.nisn || "").trim();
                      if (editingStudentId) {
                        setDb((prev) => ({ ...prev, students: prev.students.map((s) => (s.id === editingStudentId ? { ...s, ...newStudent, rfid: nisnCode || s.rfid } : s)) }));
                        setEditingStudentId(null);
                      } else {
                        setDb((prev) => ({ ...prev, students: [...prev.students, { id: `STD-${Date.now()}`, rfid: nisnCode || `RFID-${Date.now().toString().slice(-4)}`, photo: "", ...newStudent }] }));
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
                      <tr className="border-b border-slate-200 bg-slate-50"><th className="p-2">No.</th><th className="p-2">NIS</th><th className="p-2">NISN</th><th className="p-2">Nama</th><th className="p-2">JK</th><th className="p-2">Tempat, Tanggal Lahir</th><th className="p-2">Kelas</th><th className="p-2">Aksi</th></tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {scopedStudents.map((s, idx) => (
                        <tr key={s.id}>
                          <td className="p-2">{idx + 1}</td><td className="p-2">{s.nis}</td><td className="p-2">{s.nisn}</td><td className="p-2 font-semibold">{s.name}</td><td className="p-2">{s.gender}</td><td className="p-2">{formatTempatTanggalLahir(s.birthPlace, s.birthDate)}</td><td className="p-2">{s.className}</td>
                          <td className="p-2 flex items-center gap-1.5">
                            <button type="button" onClick={() => { setEditingStudentId(s.id); setNewStudent({ ...s, birthDate: parseIndonesianOrIsoDate(s.birthDate) }); }} className="p-1 text-sky-700"><Pencil className="w-3.5 h-3.5" /></button>
                            <button type="button" onClick={() => setDb((prev) => ({ ...prev, students: prev.students.filter((x) => x.id !== s.id) }))} className="p-1 text-rose-600"><Trash2 className="w-3.5 h-3.5" /></button>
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
                    <select value={newHoliday.type} onChange={(e) => setNewHoliday({ ...newHoliday, type: e.target.value })} className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs bg-white">
                      {APP_CONFIG.holidayTypes.map((t) => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Tanggal Mulai</label>
                    <input ref={holidayStartRef} type="date" value={newHoliday.startDate} onChange={(e) => setNewHoliday({ ...newHoliday, startDate: e.target.value })} className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs bg-white" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Tanggal Selesai</label>
                    <input ref={holidayEndRef} type="date" value={newHoliday.endDate} onChange={(e) => setNewHoliday({ ...newHoliday, endDate: e.target.value })} className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs bg-white" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Uraian Hari Libur</label>
                    <input type="text" placeholder="Uraian Hari Libur" value={newHoliday.name} onChange={(e) => setNewHoliday({ ...newHoliday, name: e.target.value })} className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs bg-white" />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const startIso = parseIndonesianOrIsoDate(newHoliday.startDate);
                      const endIso = parseIndonesianOrIsoDate(newHoliday.endDate) || startIso;
                      if (!startIso || !newHoliday.name) return;
                      const periodObj = db.academicPeriods.find((p) => p.id === selectedPeriod) || { year: "2026/2027", semester: "Ganjil" };
                      if (editingHolidayId) {
                        setDb((prev) => ({ ...prev, holidays: prev.holidays.map((h) => (h.id === editingHolidayId ? { ...h, ...newHoliday, startDate: startIso, endDate: endIso } : h)) }));
                        setEditingHolidayId(null);
                      } else {
                        setDb((prev) => ({ ...prev, holidays: [...prev.holidays, { id: `H-${Date.now()}`, period: selectedPeriod, year: periodObj.year, semester: periodObj.semester, startDate: startIso, endDate: endIso, name: newHoliday.name, type: newHoliday.type }] }));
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
                    <thead><tr className="border-b border-slate-200 bg-slate-50"><th className="p-2">No.</th><th className="p-2">Tanggal</th><th className="p-2">Uraian</th><th className="p-2">Jenis</th><th className="p-2">Aksi</th></tr></thead>
                    <tbody className="divide-y divide-slate-100">
                      {db.holidays.map((h, idx) => (
                        <tr key={h.id}>
                          <td className="p-2">{idx + 1}</td>
                          <td className="p-2">{formatTanggalIndonesia(h.startDate)}{h.endDate && h.endDate !== h.startDate ? ` s/d ${formatTanggalIndonesia(h.endDate)}` : ""}</td>
                          <td className="p-2 font-semibold">{h.name}</td><td className="p-2">{h.type}</td>
                          <td className="p-2 flex gap-1.5">
                            <button type="button" onClick={() => { setEditingHolidayId(h.id); setNewHoliday(h); }} className="p-1 text-sky-700"><Pencil className="w-3.5 h-3.5" /></button>
                            <button type="button" onClick={() => setDb((prev) => ({ ...prev, holidays: prev.holidays.filter((x) => x.id !== h.id) }))} className="p-1 text-rose-600"><Trash2 className="w-3.5 h-3.5" /></button>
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
                  <input type="text" value={newPeriod.year} onChange={(e) => setNewPeriod({ ...newPeriod, year: e.target.value })} placeholder="2027/2028" className="px-3 py-2 rounded-xl border border-slate-300 text-xs" />
                  <select value={newPeriod.semester} onChange={(e) => setNewPeriod({ ...newPeriod, semester: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-xs"><option value="Ganjil">Ganjil</option><option value="Genap">Genap</option></select>
                  <button
                    type="button"
                    onClick={() => {
                      const id = `${newPeriod.year}-${newPeriod.semester}`;
                      if (editingPeriodId) {
                        setDb((prev) => ({ ...prev, academicPeriods: prev.academicPeriods.map((p) => (p.id === editingPeriodId ? { ...p, id, year: newPeriod.year, semester: newPeriod.semester } : p)) }));
                        setEditingPeriodId(null);
                      } else if (!db.academicPeriods.some((p) => p.id === id)) {
                        setDb((prev) => ({ ...prev, academicPeriods: [{ id, year: newPeriod.year, semester: newPeriod.semester, active: false }, ...prev.academicPeriods] }));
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
                    <thead><tr className="border-b border-slate-200 bg-slate-50"><th className="p-2">No.</th><th className="p-2">Tahun</th><th className="p-2">Semester</th><th className="p-2">Status</th><th className="p-2">Aksi</th></tr></thead>
                    <tbody className="divide-y divide-slate-100">
                      {db.academicPeriods.map((p, idx) => (
                        <tr key={p.id}>
                          <td className="p-2">{idx + 1}</td><td className="p-2 font-semibold">{p.year}</td><td className="p-2">{p.semester}</td>
                          <td className="p-2">{p.active ? "Aktif" : "Nonaktif"}</td>
                          <td className="p-2 flex flex-wrap items-center gap-1.5">
                            <button type="button" onClick={() => { setDb((prev) => ({ ...prev, academicPeriods: prev.academicPeriods.map((x) => ({ ...x, active: x.id === p.id })) })); setSelectedPeriod(p.id); }} className="px-2 py-1 rounded bg-emerald-50 text-emerald-800 font-bold">Aktifkan</button>
                            <button type="button" onClick={() => { setDb((prev) => ({ ...prev, academicPeriods: prev.academicPeriods.map((x) => (x.id === p.id ? { ...x, active: false } : x)) })); }} className="px-2 py-1 rounded bg-amber-50 text-amber-800 font-bold">Nonaktifkan</button>
                            <button type="button" onClick={() => { setEditingPeriodId(p.id); setNewPeriod({ year: p.year, semester: p.semester }); }} className="p-1 text-sky-700"><Pencil className="w-3.5 h-3.5" /></button>
                            <button type="button" onClick={() => setDb((prev) => ({ ...prev, academicPeriods: prev.academicPeriods.filter((x) => x.id !== p.id) }))} className="p-1 text-rose-600"><Trash2 className="w-3.5 h-3.5" /></button>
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
              <h2 className="font-bold text-slate-900 flex items-center gap-2"><FileJson className="w-5 h-5 text-emerald-700" /> Ekspor & Impor Database (.xsp)</h2>
              <div className="flex flex-wrap gap-2.5">
                <button type="button" onClick={handleExportXsp} className="px-4 py-2.5 rounded-xl bg-emerald-700 text-white text-xs font-bold flex items-center gap-2"><Download className="w-4 h-4" /> Unduh (.xsp)</button>
                <label className="px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold flex items-center gap-2 cursor-pointer">
                  <Upload className="w-4 h-4" /> Impor (.xsp / .json) <input type="file" accept=".xsp,.json" onChange={handleImportJsonFile} className="hidden" />
                </label>
                <button type="button" onClick={handleResetDefault} className="px-4 py-2.5 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold flex items-center gap-2"><RotateCcw className="w-4 h-4" /> Reset Bawaan</button>
              </div>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
              <h3 className="font-bold text-slate-900 text-sm">Tempel JSON / .xsp Manual</h3>
              <textarea rows={6} value={jsonImportText} onChange={(e) => setJsonImportText(e.target.value)} className="w-full p-3 rounded-xl border border-slate-300 font-mono text-xs" />
              <button type="button" onClick={handleImportJsonText} className="px-4 py-2 rounded-xl bg-emerald-700 text-white text-xs font-bold">Terapkan Database</button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

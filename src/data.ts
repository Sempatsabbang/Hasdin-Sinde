import { Student, WATemplate } from "./types";

export const INITIAL_STUDENTS: Student[] = [
  {
    nis: "10001",
    name: "Budi Santoso",
    className: "7-A",
    parentName: "Bapak Haryono",
    parentWhatsapp: "6281234567890",
    createdAt: new Date("2026-06-01T08:00:00.000Z").toISOString(),
  },
  {
    nis: "10002",
    name: "Siti Aminah",
    className: "7-A",
    parentName: "Ibu Susi",
    parentWhatsapp: "6289876543210",
    createdAt: new Date("2026-06-01T08:15:00.000Z").toISOString(),
  },
  {
    nis: "10003",
    name: "Rian Hidayat",
    className: "7-B",
    parentName: "Bapak Ahmad",
    parentWhatsapp: "628551234567",
    createdAt: new Date("2026-06-02T08:30:00.000Z").toISOString(),
  },
  {
    nis: "10004",
    name: "Siska Wardani",
    className: "8-A",
    parentName: "Ibu Indah",
    parentWhatsapp: "6281399887766",
    createdAt: new Date("2026-06-03T09:00:00.000Z").toISOString(),
  },
  {
    nis: "10005",
    name: "Arif Budiman",
    className: "9-C",
    parentName: "Bapak Joko Widodo",
    parentWhatsapp: "6282123455432",
    createdAt: new Date("2026-06-04T09:30:00.000Z").toISOString(),
  },
];

export const DEFAULT_TEMPLATES: WATemplate = {
  masuk: "Yth. Bapak/Ibu {NamaOrangTua},\n\nKami menginfokan bahwa siswa kami *{NamaSiswa}* (NIS: {NIS}) kelas *{Kelas}* telah tiba di sekolah pada pukul *{Waktu}* dalam keadaan sehat walafiat. Selamat belajar! ✨\n\n- Tim Kesiswaan Sekolah",
  pulang: "Yth. Bapak/Ibu {NamaOrangTua},\n\nKami menginfokan bahwa siswa kami *{NamaSiswa}* (NIS: {NIS}) kelas *{Kelas}* telah meninggalkan sekolah (pulang) pada pukul *{Waktu}*. Semoga selamat sampai di rumah. Terima kasih. 🙏\n\n- Tim Kesiswaan Sekolah",
};

export const SAMPLE_CLASSES = ["7-A", "7-B", "8-A", "8-B", "9-A", "9-B", "9-C"];

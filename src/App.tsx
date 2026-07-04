import * as React from "react";
import { useState, useEffect, useRef } from "react";
import { 
  Home, 
  QrCode, 
  Users, 
  History, 
  Settings, 
  Plus, 
  Search, 
  CheckCircle, 
  XCircle, 
  MessageSquare, 
  Smartphone, 
  Sparkles, 
  Download, 
  Upload, 
  Trash2, 
  UserPlus, 
  Bell, 
  Volume2, 
  VolumeX, 
  Camera, 
  RefreshCw, 
  Eye, 
  Check, 
  AlertCircle, 
  Send,
  Printer,
  ChevronRight,
  Clock,
  ExternalLink
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { QRCodeSVG } from "qrcode.react";
import { Html5Qrcode } from "html5-qrcode";
import { Student, AttendanceRecord, WATemplate } from "./types";
import { INITIAL_STUDENTS, DEFAULT_TEMPLATES, SAMPLE_CLASSES } from "./data";

export default function App() {
  // State variables
  const [students, setStudents] = useState<Student[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [templates, setTemplates] = useState<WATemplate>(DEFAULT_TEMPLATES);
  const [useAI, setUseAI] = useState<boolean>(true);
  const [autoSendWa, setAutoSendWa] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<string>("dashboard");
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [schoolName, setSchoolName] = useState<string>("UPT SMPN 5 STP Baebunta");
  const [schoolSub, setSchoolSub] = useState<string>("KONEKTIVITAS WALI MURID");

  const schoolInitials = React.useMemo(() => {
    const words = schoolName.trim().split(/\s+/);
    if (words.length === 0) return "SM";
    if (words.length === 1) return words[0].substring(0, 2).toUpperCase();
    return (words[0][0] + (words[1] ? words[1][0] : "")).toUpperCase();
  }, [schoolName]);

  // Forms and Modals
  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [showEditModal, setShowEditModal] = useState<boolean>(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  
  // Student Form State
  const [nis, setNis] = useState<string>("");
  const [name, setName] = useState<string>("");
  const [className, setClassName] = useState<string>("7-A");
  const [parentName, setParentName] = useState<string>("");
  const [parentWhatsapp, setParentWhatsapp] = useState<string>("");

  // Scan & Input States
  const [manualNis, setManualNis] = useState<string>("");
  const [scanMode, setScanMode] = useState<"OTOMATIS" | "MASUK" | "PULANG">("OTOMATIS");
  const [lastScanned, setLastScanned] = useState<AttendanceRecord | null>(null);
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [scannerError, setScannerError] = useState<string | null>(null);
  const [isProcessingScan, setIsProcessingScan] = useState<boolean>(false);

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [classFilter, setClassFilter] = useState<string>("SEMUA");
  const [historySearch, setHistorySearch] = useState<string>("");
  const [historyTypeFilter, setHistoryTypeFilter] = useState<string>("SEMUA");
  const [historyWaFilter, setHistoryWaFilter] = useState<string>("SEMUA");

  // Live WhatsApp Gateway Simulator log state
  const [waGatewayLogs, setWaGatewayLogs] = useState<Array<{
    id: string;
    timestamp: string;
    to: string;
    studentName: string;
    message: string;
    status: "PROCESSING" | "DELIVERED" | "FAILED";
    gatewayId?: string;
  }>>([]);

  // Time ticker state
  const [currentTime, setCurrentTime] = useState<Date>(new Date());

  // Refs for camera scanner
  const qrReaderRef = useRef<Html5Qrcode | null>(null);

  // Initialize and load data from local storage
  useEffect(() => {
    const storedStudents = localStorage.getItem("presensi_siswa_list");
    const storedAttendance = localStorage.getItem("presensi_siswa_attendance");
    const storedTemplates = localStorage.getItem("presensi_siswa_templates");
    const storedUseAI = localStorage.getItem("presensi_siswa_use_ai");
    const storedAutoSend = localStorage.getItem("presensi_siswa_auto_send");
    const storedSound = localStorage.getItem("presensi_siswa_sound");
    const storedSchoolName = localStorage.getItem("presensi_siswa_school_name");
    const storedSchoolSub = localStorage.getItem("presensi_siswa_school_sub");

    if (storedStudents) {
      setStudents(JSON.parse(storedStudents));
    } else {
      setStudents(INITIAL_STUDENTS);
      localStorage.setItem("presensi_siswa_list", JSON.stringify(INITIAL_STUDENTS));
    }

    if (storedAttendance) {
      setAttendance(JSON.parse(storedAttendance));
    }

    if (storedTemplates) {
      setTemplates(JSON.parse(storedTemplates));
    } else {
      setTemplates(DEFAULT_TEMPLATES);
      localStorage.setItem("presensi_siswa_templates", JSON.stringify(DEFAULT_TEMPLATES));
    }

    if (storedUseAI) {
      setUseAI(storedUseAI === "true");
    }
    if (storedAutoSend) {
      setAutoSendWa(storedAutoSend === "true");
    }
    if (storedSound) {
      setSoundEnabled(storedSound === "true");
    }
    if (storedSchoolName) {
      setSchoolName(storedSchoolName);
    }
    if (storedSchoolSub) {
      setSchoolSub(storedSchoolSub);
    }

    // Start time ticker
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Save states helper
  const saveStudents = (updatedList: Student[]) => {
    setStudents(updatedList);
    localStorage.setItem("presensi_siswa_list", JSON.stringify(updatedList));
  };

  const saveAttendance = (updatedLog: AttendanceRecord[]) => {
    setAttendance(updatedLog);
    localStorage.setItem("presensi_siswa_attendance", JSON.stringify(updatedLog));
  };

  // Sound generator
  const playSound = (type: "success" | "error" | "wa-sent") => {
    if (!soundEnabled) return;
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      if (type === "success") {
        // High, brief beep
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.frequency.setValueAtTime(880, audioCtx.currentTime); // A5 note
        gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.12);
      } else if (type === "error") {
        // Low buzzer sound
        const osc1 = audioCtx.createOscillator();
        const gain1 = audioCtx.createGain();
        osc1.connect(gain1);
        gain1.connect(audioCtx.destination);
        osc1.frequency.setValueAtTime(180, audioCtx.currentTime); // Low F#3
        gain1.gain.setValueAtTime(0.12, audioCtx.currentTime);
        osc1.start();
        osc1.stop(audioCtx.currentTime + 0.18);

        const osc2 = audioCtx.createOscillator();
        const gain2 = audioCtx.createGain();
        osc2.connect(gain2);
        gain2.connect(audioCtx.destination);
        osc2.frequency.setValueAtTime(180, audioCtx.currentTime + 0.22);
        gain2.gain.setValueAtTime(0.12, audioCtx.currentTime + 0.22);
        osc2.start();
        osc2.stop(audioCtx.currentTime + 0.40);
      } else if (type === "wa-sent") {
        // Soft digital notification chime (ascending notes)
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.frequency.setValueAtTime(523.25, audioCtx.currentTime); // C5
        osc.frequency.setValueAtTime(659.25, audioCtx.currentTime + 0.08); // E5
        osc.frequency.setValueAtTime(783.99, audioCtx.currentTime + 0.16); // G5
        gain.gain.setValueAtTime(0.06, audioCtx.currentTime);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.3);
      }
    } catch (e) {
      console.warn("Audio Context is blocked or not supported on this browser.", e);
    }
  };

  // Helper: Format custom message templates
  const formatMessage = (template: string, student: Student, timeStr: string): string => {
    return template
      .replace(/{NamaSiswa}/g, student.name)
      .replace(/{NIS}/g, student.nis)
      .replace(/{Kelas}/g, student.className)
      .replace(/{NamaOrangTua}/g, student.parentName)
      .replace(/{Waktu}/g, timeStr);
  };

  // Process Attendance Scan (the Core Business Logic)
  const processAttendanceScan = async (scannedNis: string) => {
    if (isProcessingScan) return;
    setIsProcessingScan(true);

    const student = students.find(s => s.nis === scannedNis.trim());
    if (!student) {
      playSound("error");
      setScannerError(`NIS "${scannedNis}" tidak terdaftar di sistem kesiswaan.`);
      setIsProcessingScan(false);
      
      // Auto-clear error after 3.5s
      setTimeout(() => setScannerError(null), 3500);
      return;
    }

    // Success scan sound
    playSound("success");
    setScannerError(null);

    // Determine Masuk / Pulang
    let resolvedType: "MASUK" | "PULANG" = "MASUK";
    if (scanMode === "OTOMATIS") {
      const hours = currentTime.getHours();
      resolvedType = hours < 12 ? "MASUK" : "PULANG";
    } else {
      resolvedType = scanMode;
    }

    const timeString = new Date().toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
    }) + " WIB";

    // Initial draft using template
    const defaultMsgText = formatMessage(
      resolvedType === "MASUK" ? templates.masuk : templates.pulang,
      student,
      timeString
    );

    // Create attendance record
    const newRecord: AttendanceRecord = {
      id: `ATT-${Date.now()}`,
      nis: student.nis,
      studentName: student.name,
      className: student.className,
      parentName: student.parentName,
      parentWhatsapp: student.parentWhatsapp,
      timestamp: new Date().toISOString(),
      type: resolvedType,
      waStatus: "PENDING",
      waMessage: defaultMsgText,
    };

    // Pre-insert log so it renders instantly
    const updatedLog = [newRecord, ...attendance];
    saveAttendance(updatedLog);
    setLastScanned(newRecord);

    // If Gemini AI integration is toggled, request custom draft from server API
    let finalizedMessageText = defaultMsgText;
    if (useAI) {
      try {
        const response = await fetch("/api/generate-wa-message", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            studentName: student.name,
            nis: student.nis,
            className: student.className,
            parentName: student.parentName,
            timestamp: newRecord.timestamp,
            type: resolvedType,
            useAI: true,
          }),
        });
        const data = await response.json();
        if (data.message) {
          finalizedMessageText = data.message;
          // Update the log record with the customized message
          const updatedLogWithAI = updatedLog.map(rec => {
            if (rec.id === newRecord.id) {
              return { ...rec, waMessage: finalizedMessageText };
            }
            return rec;
          });
          saveAttendance(updatedLogWithAI);
          
          // Update last scanned screen banner
          setLastScanned(prev => prev && prev.id === newRecord.id ? { ...prev, waMessage: finalizedMessageText } : prev);
        }
      } catch (err) {
        console.error("Failed to generate AI WhatsApp message:", err);
      }
    }

    // If autoSendWa is enabled, trigger our simulated automated API gateway
    if (autoSendWa) {
      triggerSimulatedWaGateway(newRecord.id, student, finalizedMessageText);
    }

    setIsProcessingScan(false);
  };

  // Simulated WhatsApp automated API Gateway
  const triggerSimulatedWaGateway = async (recordId: string, student: Student, text: string) => {
    const logId = `GW-LOG-${Date.now()}`;
    
    // Add processing log to dashboard queue list
    setWaGatewayLogs(prev => [
      {
        id: logId,
        timestamp: new Date().toLocaleTimeString("id-ID"),
        to: student.parentWhatsapp,
        studentName: student.name,
        message: text,
        status: "PROCESSING",
      },
      ...prev,
    ]);

    try {
      const response = await fetch("/api/simulate-send-wa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: student.parentWhatsapp,
          message: text,
        }),
      });
      const result = await response.json();

      if (result.success) {
        // Success digital chime
        playSound("wa-sent");

        // Update attendance log in database
        const freshAttendance = JSON.parse(localStorage.getItem("presensi_siswa_attendance") || "[]");
        const updatedAttendance = freshAttendance.map((rec: AttendanceRecord) => {
          if (rec.id === recordId) {
            return { ...rec, waStatus: "SENT" as const, gatewayId: result.gatewayId };
          }
          return rec;
        });
        saveAttendance(updatedAttendance);

        // Update active states
        setLastScanned(prev => prev && prev.id === recordId ? { ...prev, waStatus: "SENT" as const, gatewayId: result.gatewayId } : prev);

        // Update running gateway dashboard visual logs
        setWaGatewayLogs(prev => prev.map(log => {
          if (log.id === logId) {
            return { ...log, status: "DELIVERED" as const, gatewayId: result.gatewayId };
          }
          return log;
        }));
      } else {
        throw new Error("Gateway failed");
      }
    } catch (err) {
      console.error("WA Gateway simulation error:", err);
      // Update running gateway log to failed
      setWaGatewayLogs(prev => prev.map(log => {
        if (log.id === logId) {
          return { ...log, status: "FAILED" as const };
        }
        return log;
      }));

      // Update attendance status
      const freshAttendance = JSON.parse(localStorage.getItem("presensi_siswa_attendance") || "[]");
      const updatedAttendance = freshAttendance.map((rec: AttendanceRecord) => {
        if (rec.id === recordId) {
          return { ...rec, waStatus: "FAILED" as const };
        }
        return rec;
      });
      saveAttendance(updatedAttendance);
      setLastScanned(prev => prev && prev.id === recordId ? { ...prev, waStatus: "FAILED" as const } : prev);
    }
  };

  // Direct manual trigger via WhatsApp Web URL (wa.me)
  const handleSendWaManual = (record: AttendanceRecord) => {
    const waNumber = record.parentWhatsapp.startsWith("0") 
      ? "62" + record.parentWhatsapp.substring(1) 
      : record.parentWhatsapp;
      
    const encodedMessage = encodeURIComponent(record.waMessage);
    const waUrl = `https://wa.me/${waNumber}?text=${encodedMessage}`;
    
    // Open WA web
    window.open(waUrl, "_blank");

    // Instantly mark as sent since user opened the link
    const updatedLog = attendance.map(rec => {
      if (rec.id === record.id) {
        return { ...rec, waStatus: "SENT" as const };
      }
      return rec;
    });
    saveAttendance(updatedLog);
    
    if (lastScanned && lastScanned.id === record.id) {
      setLastScanned({ ...lastScanned, waStatus: "SENT" as const });
    }

    playSound("wa-sent");
  };

  // Reset a record's WA status back to pending to allow re-sending
  const handleResetWaStatus = (recordId: string) => {
    const updated = attendance.map(rec => {
      if (rec.id === recordId) {
        return { ...rec, waStatus: "PENDING" as const };
      }
      return rec;
    });
    saveAttendance(updated);
    if (lastScanned && lastScanned.id === recordId) {
      setLastScanned({ ...lastScanned, waStatus: "PENDING" as const });
    }
  };

  // Camera QR Scanner control handlers
  const startCameraScan = async () => {
    setIsScanning(true);
    setScannerError(null);
    
    // Tiny delay to ensure DOM element is rendered
    setTimeout(async () => {
      try {
        qrReaderRef.current = new Html5Qrcode("camera-viewport");
        await qrReaderRef.current.start(
          { facingMode: "environment" },
          {
            fps: 15,
            qrbox: (width, height) => {
              const min = Math.min(width, height);
              const boxSize = Math.floor(min * 0.72);
              return { width: boxSize, height: boxSize };
            }
          },
          (decodedText) => {
            // Success scan callback
            processAttendanceScan(decodedText);
            // Vibrate if supported
            if (navigator.vibrate) navigator.vibrate(100);
          },
          () => {
            // Verbose error logging omitted to avoid cluttering
          }
        );
      } catch (err: any) {
        console.error("Camera access error:", err);
        setScannerError("Gagal mengakses kamera. Silakan periksa izin kamera perangkat Anda.");
        setIsScanning(false);
      }
    }, 150);
  };

  const stopCameraScan = async () => {
    if (qrReaderRef.current && qrReaderRef.current.isScanning) {
      try {
        await qrReaderRef.current.stop();
        qrReaderRef.current.clear();
      } catch (err) {
        console.error("Failed to stop scanner smoothly:", err);
      }
    }
    qrReaderRef.current = null;
    setIsScanning(false);
  };

  // Manage Students - CRUD Handlers
  const handleAddStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nis || !name || !parentName || !parentWhatsapp) {
      alert("Harap lengkapi semua kolom formulir.");
      return;
    }

    // Check unique NIS
    if (students.some(s => s.nis === nis.trim())) {
      alert(`Siswa dengan NIS ${nis} sudah terdaftar di database.`);
      return;
    }

    // Clean WA format: convert e.g., 081234 -> 6281234
    let cleanWa = parentWhatsapp.trim().replace(/[^0-9]/g, "");
    if (cleanWa.startsWith("0")) {
      cleanWa = "62" + cleanWa.substring(1);
    }

    const newStudent: Student = {
      nis: nis.trim(),
      name: name.trim(),
      className,
      parentName: parentName.trim(),
      parentWhatsapp: cleanWa,
      createdAt: new Date().toISOString(),
    };

    saveStudents([...students, newStudent]);
    setShowAddModal(false);
    
    // Reset forms
    setNis("");
    setName("");
    setClassName("7-A");
    setParentName("");
    setParentWhatsapp("");

    playSound("success");
  };

  const handleEditStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStudent) return;

    let cleanWa = parentWhatsapp.trim().replace(/[^0-9]/g, "");
    if (cleanWa.startsWith("0")) {
      cleanWa = "62" + cleanWa.substring(1);
    }

    const updatedList = students.map(s => {
      if (s.nis === editingStudent.nis) {
        return {
          ...s,
          name: name.trim(),
          className,
          parentName: parentName.trim(),
          parentWhatsapp: cleanWa,
        };
      }
      return s;
    });

    saveStudents(updatedList);
    setShowEditModal(false);
    setEditingStudent(null);
    playSound("success");
  };

  const handleDeleteStudent = (studentNis: string) => {
    if (window.confirm("Apakah Anda yakin ingin menghapus data siswa ini? Semua kartu presensi yang berkaitan akan tetap ada di log sejarah.")) {
      const updatedList = students.filter(s => s.nis !== studentNis);
      saveStudents(updatedList);
      playSound("error");
    }
  };

  const openEditModal = (student: Student) => {
    setEditingStudent(student);
    setName(student.name);
    setClassName(student.className);
    setParentName(student.parentName);
    setParentWhatsapp(student.parentWhatsapp);
    setShowEditModal(true);
  };

  // Settings Handlers
  const handleSaveSchoolName = (name: string) => {
    setSchoolName(name);
    localStorage.setItem("presensi_siswa_school_name", name);
  };

  const handleSaveSchoolSub = (sub: string) => {
    setSchoolSub(sub);
    localStorage.setItem("presensi_siswa_school_sub", sub);
  };

  const handleSaveTemplates = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem("presensi_siswa_templates", JSON.stringify(templates));
    alert("Template pesan WhatsApp berhasil diperbarui.");
    playSound("success");
  };

  const handleToggleAI = (value: boolean) => {
    setUseAI(value);
    localStorage.setItem("presensi_siswa_use_ai", String(value));
  };

  const handleToggleAutoSend = (value: boolean) => {
    setAutoSendWa(value);
    localStorage.setItem("presensi_siswa_auto_send", String(value));
  };

  const handleToggleSound = (value: boolean) => {
    setSoundEnabled(value);
    localStorage.setItem("presensi_siswa_sound", String(value));
  };

  // Database Backup (JSON Export)
  const handleExportData = () => {
    const dataToExport = {
      students,
      attendance,
      templates,
      exportDate: new Date().toISOString()
    };
    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
      JSON.stringify(dataToExport, null, 2)
    )}`;
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", jsonString);
    downloadAnchor.setAttribute("download", `Backup_PresensiSiswa_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    playSound("success");
  };

  // Database Import (JSON Load)
  const handleImportData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileReader = new FileReader();
    if (e.target.files && e.target.files[0]) {
      fileReader.readAsText(e.target.files[0], "UTF-8");
      fileReader.onload = (event) => {
        try {
          const parsedData = JSON.parse(event.target?.result as string);
          if (parsedData.students && Array.isArray(parsedData.students)) {
            saveStudents(parsedData.students);
            if (parsedData.attendance) saveAttendance(parsedData.attendance);
            if (parsedData.templates) setTemplates(parsedData.templates);
            alert("Database kesiswaan dan riwayat presensi berhasil diimpor!");
            playSound("success");
          } else {
            alert("Format file JSON tidak cocok dengan struktur database Presensi.");
          }
        } catch (err) {
          alert("Gagal membaca file JSON. Pastikan file valid.");
        }
      };
    }
  };

  // Reset database to default seed
  const handleResetDatabase = () => {
    if (window.confirm("PERINGATAN! Anda akan menghapus semua data modifikasi dan mengembalikan database ke setelan bawaan (5 Siswa Contoh). Lanjutkan?")) {
      saveStudents(INITIAL_STUDENTS);
      saveAttendance([]);
      setTemplates(DEFAULT_TEMPLATES);
      localStorage.setItem("presensi_siswa_templates", JSON.stringify(DEFAULT_TEMPLATES));
      setLastScanned(null);
      setWaGatewayLogs([]);
      setSchoolName("UPT SMPN 5 STP Baebunta");
      localStorage.setItem("presensi_siswa_school_name", "UPT SMPN 5 STP Baebunta");
      setSchoolSub("KONEKTIVITAS WALI MURID");
      localStorage.setItem("presensi_siswa_school_sub", "KONEKTIVITAS WALI MURID");
      alert("Database dikembalikan ke setelan awal pabrik.");
      playSound("error");
    }
  };

  // Print cards action
  const handlePrintCards = () => {
    window.print();
  };

  // Clean filters helper
  const filteredStudents = students.filter(student => {
    const matchSearch = student.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          student.nis.includes(searchQuery);
    const matchClass = classFilter === "SEMUA" || student.className === classFilter;
    return matchSearch && matchClass;
  });

  const filteredAttendance = attendance.filter(record => {
    const matchSearch = record.studentName.toLowerCase().includes(historySearch.toLowerCase()) || 
                          record.nis.includes(historySearch) ||
                          record.parentName.toLowerCase().includes(historySearch.toLowerCase());
    const matchType = historyTypeFilter === "SEMUA" || record.type === historyTypeFilter;
    const matchWa = historyWaFilter === "SEMUA" || record.waStatus === historyWaFilter;
    return matchSearch && matchType && matchWa;
  });

  // Calculate high level metrics
  const totalSiswaCount = students.length;
  
  const todayStart = new Date();
  todayStart.setHours(0,0,0,0);
  const todayEnd = new Date();
  todayEnd.setHours(23,59,59,999);

  const todayRecords = attendance.filter(rec => {
    const recDate = new Date(rec.timestamp);
    return recDate >= todayStart && recDate <= todayEnd;
  });

  const countHadirMasuk = todayRecords.filter(r => r.type === "MASUK").length;
  const countHadirPulang = todayRecords.filter(r => r.type === "PULANG").length;
  const countWaSent = todayRecords.filter(r => r.waStatus === "SENT").length;

  const attendanceRate = totalSiswaCount > 0 
    ? Math.round((countHadirMasuk / totalSiswaCount) * 100) 
    : 0;

  // Active tab safety cleaner
  useEffect(() => {
    // If we transition away from scanner, make sure to stop camera
    if (activeTab !== "scan") {
      stopCameraScan();
    }
  }, [activeTab]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col antialiased border-8 border-slate-900">
      
      {/* HEADER BAR */}
      <header className="sticky top-0 z-40 bg-white text-slate-900 border-b-4 border-slate-900 print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-wrap items-center justify-between gap-4">
          
          {/* Logo Brand */}
          <div className="flex items-center space-x-3">
            <div className="bg-slate-950 p-2.5 border-2 border-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]">
              <QrCode className="h-6 w-6 text-white stroke-[2.5]" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tighter uppercase leading-none">Presensi<span className="text-indigo-600">Siswa</span></h1>
              <p className="text-[10px] sm:text-xs font-bold uppercase tracking-widest text-slate-500 mt-1">{schoolName} • {schoolSub}</p>
            </div>
          </div>

          {/* Clock Info & Global Controls */}
          <div className="flex items-center space-x-4 mt-2 sm:mt-0">
            {/* Live Clock */}
            <div className="hidden md:flex items-center bg-emerald-50 border-2 border-slate-900 px-3 py-1.5 font-mono text-xs text-slate-900 font-bold space-x-2 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]">
              <Clock className="h-4 w-4 text-emerald-600 stroke-[2.5]" />
              <span>
                {currentTime.toLocaleDateString("id-ID", {
                  weekday: "long",
                  day: "numeric",
                  month: "short",
                  year: "numeric"
                })}
                {" • "}
                <span className="font-black text-slate-950 tabular-nums">
                  {currentTime.toLocaleTimeString("id-ID")}
                </span>
              </span>
            </div>

            {/* Sound Toggle */}
            <button
              id="sound-toggle-btn"
              onClick={() => handleToggleSound(!soundEnabled)}
              title={soundEnabled ? "Matikan Suara Beep" : "Aktifkan Suara Beep"}
              className={`p-2 border-2 border-slate-900 transition shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] active:translate-y-[1px] active:shadow-none ${
                soundEnabled 
                  ? "bg-emerald-400 text-slate-900 hover:bg-emerald-500" 
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {soundEnabled ? <Volume2 className="h-4 w-4 stroke-[2.5]" /> : <VolumeX className="h-4 w-4 stroke-[2.5]" />}
            </button>
            
            {/* Quick Stats Indicator */}
            <div className="flex items-center space-x-1.5 bg-indigo-50 border-2 border-slate-900 px-3 py-1.5 text-xs font-black uppercase tracking-wider shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>Sistem Aktif</span>
            </div>
          </div>

        </div>
      </header>

      {/* MOBILE SCATTERED HEADER CLOCK DISPLAY */}
      <div className="md:hidden bg-slate-900 text-white py-2 px-4 text-center font-mono text-xs border-b-4 border-slate-900 font-bold uppercase tracking-wider print:hidden">
        {currentTime.toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long" })}{" • "}{currentTime.toLocaleTimeString("id-ID")}
      </div>

      {/* SHELL WRAPPER */}
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 flex-1 flex flex-col md:flex-row gap-8">
        
        {/* SIDEBAR NAVIGATION (PRINT HIDDEN) */}
        <aside className="w-full md:w-64 flex flex-row md:flex-col gap-2.5 p-1.5 bg-white md:bg-transparent border-4 border-slate-900 md:border-none shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] md:shadow-none print:hidden overflow-x-auto md:overflow-visible">
          <button
            id="nav-dashboard"
            onClick={() => setActiveTab("dashboard")}
            className={`flex items-center space-x-3 px-4 py-3 border-2 border-slate-900 text-xs font-black uppercase tracking-wider transition whitespace-nowrap md:w-full shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] hover:translate-y-[-1px] hover:shadow-[3px_3px_0px_0px_rgba(15,23,42,1)] active:translate-y-[1px] active:shadow-[1px_1px_0px_0px_rgba(15,23,42,1)] ${
              activeTab === "dashboard"
                ? "bg-indigo-600 text-white"
                : "bg-white text-slate-900"
            }`}
          >
            <Home className="h-4 w-4 flex-shrink-0 stroke-[2.5]" />
            <span>Beranda</span>
          </button>

          <button
            id="nav-scan"
            onClick={() => {
              setActiveTab("scan");
              startCameraScan();
            }}
            className={`flex items-center space-x-3 px-4 py-3 border-2 border-slate-900 text-xs font-black uppercase tracking-wider transition whitespace-nowrap md:w-full shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] hover:translate-y-[-1px] hover:shadow-[3px_3px_0px_0px_rgba(15,23,42,1)] active:translate-y-[1px] active:shadow-[1px_1px_0px_0px_rgba(15,23,42,1)] ${
              activeTab === "scan"
                ? "bg-indigo-600 text-white"
                : "bg-white text-slate-900"
            }`}
          >
            <QrCode className="h-4 w-4 flex-shrink-0 stroke-[2.5]" />
            <span>Pindai Barcode / QR</span>
          </button>

          <button
            id="nav-cards"
            onClick={() => setActiveTab("cards")}
            className={`flex items-center space-x-3 px-4 py-3 border-2 border-slate-900 text-xs font-black uppercase tracking-wider transition whitespace-nowrap md:w-full shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] hover:translate-y-[-1px] hover:shadow-[3px_3px_0px_0px_rgba(15,23,42,1)] active:translate-y-[1px] active:shadow-[1px_1px_0px_0px_rgba(15,23,42,1)] ${
              activeTab === "cards"
                ? "bg-indigo-600 text-white"
                : "bg-white text-slate-900"
            }`}
          >
            <Printer className="h-4 w-4 flex-shrink-0 stroke-[2.5]" />
            <span>Kartu QR Siswa</span>
          </button>

          <button
            id="nav-siswa"
            onClick={() => setActiveTab("siswa")}
            className={`flex items-center space-x-3 px-4 py-3 border-2 border-slate-900 text-xs font-black uppercase tracking-wider transition whitespace-nowrap md:w-full shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] hover:translate-y-[-1px] hover:shadow-[3px_3px_0px_0px_rgba(15,23,42,1)] active:translate-y-[1px] active:shadow-[1px_1px_0px_0px_rgba(15,23,42,1)] ${
              activeTab === "siswa"
                ? "bg-indigo-600 text-white"
                : "bg-white text-slate-900"
            }`}
          >
            <Users className="h-4 w-4 flex-shrink-0 stroke-[2.5]" />
            <span>Data Siswa</span>
          </button>

          <button
            id="nav-riwayat"
            onClick={() => setActiveTab("riwayat")}
            className={`flex items-center space-x-3 px-4 py-3 border-2 border-slate-900 text-xs font-black uppercase tracking-wider transition whitespace-nowrap md:w-full shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] hover:translate-y-[-1px] hover:shadow-[3px_3px_0px_0px_rgba(15,23,42,1)] active:translate-y-[1px] active:shadow-[1px_1px_0px_0px_rgba(15,23,42,1)] ${
              activeTab === "riwayat"
                ? "bg-indigo-600 text-white"
                : "bg-white text-slate-900"
            }`}
          >
            <History className="h-4 w-4 flex-shrink-0 stroke-[2.5]" />
            <span>Riwayat Kehadiran</span>
          </button>

          <button
            id="nav-settings"
            onClick={() => setActiveTab("settings")}
            className={`flex items-center space-x-3 px-4 py-3 border-2 border-slate-900 text-xs font-black uppercase tracking-wider transition whitespace-nowrap md:w-full shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] hover:translate-y-[-1px] hover:shadow-[3px_3px_0px_0px_rgba(15,23,42,1)] active:translate-y-[1px] active:shadow-[1px_1px_0px_0px_rgba(15,23,42,1)] ${
              activeTab === "settings"
                ? "bg-indigo-600 text-white"
                : "bg-white text-slate-900"
            }`}
          >
            <Settings className="h-4 w-4 flex-shrink-0 stroke-[2.5]" />
            <span>Pengaturan WA & AI</span>
          </button>

          {/* Quick Stats Block inside sidebar on desktop */}
          <div className="hidden md:block mt-auto p-4 bg-emerald-50 border-4 border-slate-900 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)]">
            <h4 className="text-[10px] font-black text-emerald-800 uppercase tracking-widest mb-2 font-mono">Kehadiran Hari Ini</h4>
            <div className="space-y-3">
              <div className="flex justify-between text-xs font-bold uppercase text-slate-700">
                <span>Tingkat Hadir</span>
                <span className="font-black text-emerald-800">{attendanceRate}%</span>
              </div>
              <div className="w-full bg-white border-2 border-slate-900 h-3">
                <div className="bg-emerald-400 h-full border-r-2 border-slate-900" style={{ width: `${attendanceRate}%` }}></div>
              </div>
              <div className="grid grid-cols-2 gap-2 text-[10px] font-bold text-slate-600 pt-2 border-t-2 border-dashed border-slate-300">
                <div>MASUK: <span className="font-black text-slate-950">{countHadirMasuk}</span></div>
                <div>PULANG: <span className="font-black text-slate-950">{countHadirPulang}</span></div>
              </div>
            </div>
          </div>
        </aside>

        {/* MAIN DISPLAY VIEWPORT */}
        <main className="flex-1 min-w-0 md:p-0 border-none print:p-0">
          <AnimatePresence mode="wait">
            
            {/* 1. TAB: DASHBOARD */}
            {activeTab === "dashboard" && (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="space-y-6"
              >
                {/* METRICS ROW */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  {/* Metric: Total Siswa */}
                  <div className="bg-white p-5 border-4 border-slate-900 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] flex items-center space-x-4">
                    <div className="bg-indigo-50 p-3 border-2 border-slate-900 text-indigo-600">
                      <Users className="h-6 w-6 stroke-[3]" />
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Total Siswa</p>
                      <h3 className="text-3xl font-black tracking-tighter tabular-nums mt-0.5">{totalSiswaCount}</h3>
                    </div>
                  </div>

                  {/* Metric: Hadir Masuk */}
                  <div className="bg-emerald-50 p-5 border-4 border-slate-900 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] flex items-center space-x-4">
                    <div className="bg-white p-3 border-2 border-slate-900 text-emerald-600">
                      <CheckCircle className="h-6 w-6 stroke-[3]" />
                    </div>
                    <div>
                      <p className="text-[10px] text-emerald-600 font-black uppercase tracking-widest font-sans">Siswa Masuk</p>
                      <h3 className="text-3xl font-black tracking-tighter text-emerald-700 tabular-nums mt-0.5">{countHadirMasuk}</h3>
                    </div>
                  </div>

                  {/* Metric: Hadir Pulang */}
                  <div className="bg-amber-50 p-5 border-4 border-slate-900 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] flex items-center space-x-4">
                    <div className="bg-white p-3 border-2 border-slate-900 text-amber-600">
                      <History className="h-6 w-6 stroke-[3]" />
                    </div>
                    <div>
                      <p className="text-[10px] text-amber-600 font-black uppercase tracking-widest font-sans">Siswa Pulang</p>
                      <h3 className="text-3xl font-black tracking-tighter text-amber-700 tabular-nums mt-0.5">{countHadirPulang}</h3>
                    </div>
                  </div>

                  {/* Metric: WA Terkirim */}
                  <div className="bg-sky-50 p-5 border-4 border-slate-900 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] flex items-center space-x-4">
                    <div className="bg-white p-3 border-2 border-slate-900 text-sky-600">
                      <MessageSquare className="h-6 w-6 stroke-[3]" />
                    </div>
                    <div>
                      <p className="text-[10px] text-sky-600 font-black uppercase tracking-widest font-sans">WA Terkirim</p>
                      <h3 className="text-3xl font-black tracking-tighter text-sky-700 tabular-nums mt-0.5">{countWaSent}</h3>
                    </div>
                  </div>
                </div>

                {/* BANNER TERAKHIR SCAN */}
                {lastScanned && (
                  <div className="bg-white p-6 border-4 border-slate-900 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] relative overflow-hidden">
                    <div className="absolute top-0 right-0 bg-indigo-600 text-white font-black uppercase text-[10px] tracking-widest px-4 py-1 border-b-2 border-l-2 border-slate-900">
                      Terbaru
                    </div>

                    <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                      <div className="flex items-center space-x-4">
                        <div className="bg-emerald-100 p-3 border-2 border-slate-900 flex-shrink-0">
                          <Check className="h-8 w-8 text-emerald-800 stroke-[3.5]" />
                        </div>
                        <div>
                          <span className="bg-indigo-100 border-2 border-slate-900 text-indigo-800 text-[10px] px-2.5 py-1 font-black tracking-widest uppercase inline-block">
                            Presensi Berhasil • {lastScanned.type}
                          </span>
                          <h3 className="text-2xl font-black uppercase tracking-tight text-slate-900 mt-2">{lastScanned.studentName}</h3>
                          <p className="text-xs font-bold text-slate-500 mt-1 uppercase tracking-wider">
                            NIS: <span className="font-mono text-slate-800">{lastScanned.nis}</span> • Kelas {lastScanned.className} • Wali: {lastScanned.parentName}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto">
                        {lastScanned.waStatus === "PENDING" ? (
                          <button
                            id="btn-direct-wa"
                            onClick={() => handleSendWaManual(lastScanned)}
                            className="bg-emerald-400 hover:bg-emerald-500 text-slate-900 border-2 border-slate-900 px-4 py-2.5 font-black uppercase text-xs tracking-wider shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] hover:translate-y-[-1px] hover:shadow-[3px_3px_0px_0px_rgba(15,23,42,1)] active:translate-y-[1px] active:shadow-[1px_1px_0px_0px_rgba(15,23,42,1)] flex items-center justify-center space-x-2 transition"
                          >
                            <Send className="h-4 w-4 stroke-[2.5]" />
                            <span>Kirim WA Orang Tua</span>
                          </button>
                        ) : lastScanned.waStatus === "SENT" ? (
                          <div className="bg-emerald-50 border-2 border-slate-900 text-emerald-800 px-4 py-2.5 text-xs font-black uppercase tracking-wider flex items-center justify-center space-x-2">
                            <CheckCircle className="h-4 w-4 text-emerald-600 stroke-[3]" />
                            <span>WhatsApp Terkirim</span>
                          </div>
                        ) : (
                          <div className="bg-red-50 border-2 border-slate-900 text-red-800 px-4 py-2.5 text-xs font-black uppercase tracking-wider flex items-center justify-center space-x-2">
                            <AlertCircle className="h-4 w-4 text-red-600 stroke-[3]" />
                            <span>WA Gagal Dikirim</span>
                          </div>
                        )}

                        <button
                          id="btn-reset-scanned-wa"
                          onClick={() => handleResetWaStatus(lastScanned.id)}
                          className="bg-slate-100 hover:bg-slate-200 border-2 border-slate-900 px-4 py-2.5 text-xs font-black uppercase tracking-wider text-slate-700 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] hover:translate-y-[-1px] active:translate-y-[1px] transition"
                        >
                          Reset Status WA
                        </button>
                      </div>
                    </div>

                    <div className="mt-4 pt-4 border-t-2 border-dashed border-slate-300 text-xs bg-slate-50 -mx-6 -mb-6 p-4 text-slate-700 font-mono italic">
                      " {lastScanned.waMessage} "
                    </div>
                  </div>
                )}

                {/* TWO COLUMN INTERACTION PANEL */}
                <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                  
                  {/* COLUMN 1: INSTANT TESTING SIMULATOR & MANUAL NIS (3/5 width) */}
                  <div className="lg:col-span-3 bg-white p-6 border-4 border-slate-900 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] space-y-6">
                    <div>
                      <h3 className="text-lg font-black uppercase tracking-tight text-slate-900">Uji Coba Cepat (Simulator Presensi)</h3>
                      <p className="text-xs text-slate-500 mt-1 font-medium">
                        Gunakan tombol di bawah untuk menyimulasikan pemindaian barcode siswa instan. Sangat berguna untuk pengujian di dalam preview iframe tanpa kamera fisik!
                      </p>
                    </div>

                    {/* Mode Presensi Selector */}
                    <div className="bg-slate-100 p-1.5 border-2 border-slate-900 grid grid-cols-3 gap-1.5 text-center text-xs font-black uppercase tracking-wider">
                      <button
                        onClick={() => setScanMode("OTOMATIS")}
                        className={`py-2 px-1 transition ${
                          scanMode === "OTOMATIS" 
                            ? "bg-indigo-600 text-white border border-slate-900 shadow-[1px_1px_0px_0px_rgba(15,23,42,1)]" 
                            : "text-slate-700 hover:bg-slate-200/60"
                        }`}
                      >
                        Otomatis
                      </button>
                      <button
                        onClick={() => setScanMode("MASUK")}
                        className={`py-2 px-1 transition ${
                          scanMode === "MASUK" 
                            ? "bg-indigo-600 text-white border border-slate-900 shadow-[1px_1px_0px_0px_rgba(15,23,42,1)]" 
                            : "text-slate-700 hover:bg-slate-200/60"
                        }`}
                      >
                        Masuk
                      </button>
                      <button
                        onClick={() => setScanMode("PULANG")}
                        className={`py-2 px-1 transition ${
                          scanMode === "PULANG" 
                            ? "bg-indigo-600 text-white border border-slate-900 shadow-[1px_1px_0px_0px_rgba(15,23,42,1)]" 
                            : "text-slate-700 hover:bg-slate-200/60"
                        }`}
                      >
                        Pulang
                      </button>
                    </div>

                    {/* Quick Manual Entry Form */}
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (manualNis.trim()) {
                          processAttendanceScan(manualNis.trim());
                          setManualNis("");
                        }
                      }}
                      className="flex gap-2"
                    >
                      <input
                        type="text"
                        placeholder="Ketik NIS Siswa manual (contoh: 10001)..."
                        value={manualNis}
                        onChange={(e) => setManualNis(e.target.value)}
                        className="flex-1 bg-white border-2 border-slate-900 px-4 py-2.5 text-xs font-mono font-bold focus:outline-none focus:bg-slate-50"
                      />
                      <button
                        type="submit"
                        className="bg-indigo-600 hover:bg-indigo-700 text-white border-2 border-slate-900 px-5 py-2.5 font-black uppercase text-xs tracking-wider shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] active:translate-y-[1px] active:shadow-[1px_1px_0px_0px_rgba(15,23,42,1)] flex-shrink-0 transition"
                      >
                        Simulasi Scan
                      </button>
                    </form>

                    {/* Student Simulation List Grid */}
                    <div className="space-y-2">
                      <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest font-mono">Daftar Siswa Pengujian</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[290px] overflow-y-auto pr-1">
                        {students.map((student) => (
                          <div key={student.nis} className="bg-slate-50 p-3 border-2 border-slate-900 hover:bg-slate-100 transition flex items-center justify-between">
                            <div>
                              <p className="text-xs font-black text-slate-900 uppercase tracking-tight">{student.name}</p>
                              <p className="text-[10px] text-slate-500 font-mono mt-0.5">NIS: {student.nis} • {student.className}</p>
                            </div>
                            <div className="flex gap-1.5 flex-shrink-0">
                              <button
                                onClick={() => {
                                  setScanMode("MASUK");
                                  processAttendanceScan(student.nis);
                                }}
                                className="bg-emerald-100 hover:bg-emerald-200 text-emerald-800 font-black text-[9px] uppercase px-2 py-1.5 border border-slate-900 transition shadow-[1px_1px_0px_0px_rgba(15,23,42,1)] active:translate-y-[1px] active:shadow-none"
                              >
                                Masuk
                              </button>
                              <button
                                onClick={() => {
                                  setScanMode("PULANG");
                                  processAttendanceScan(student.nis);
                                }}
                                className="bg-amber-100 hover:bg-amber-200 text-amber-800 font-black text-[9px] uppercase px-2 py-1.5 border border-slate-900 transition shadow-[1px_1px_0px_0px_rgba(15,23,42,1)] active:translate-y-[1px] active:shadow-none"
                              >
                                Pulang
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* COLUMN 2: AUTOMATED WA GATEWAY LIVE SIMULATION LOGS (2/5 width) */}
                  <div className="lg:col-span-2 bg-white p-6 border-4 border-slate-900 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] flex flex-col h-[525px]">
                    <div className="mb-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-base font-black uppercase tracking-tight text-slate-900 flex items-center gap-2">
                          <Smartphone className="h-5 w-5 text-indigo-600 stroke-[2.5]" />
                          <span>Simulasi WA Gateway</span>
                        </h3>
                        <span className="text-[8px] bg-indigo-100 border-2 border-slate-900 px-1.5 py-0.5 font-mono font-black text-indigo-800 uppercase">
                          REALTIME
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1 font-medium">
                        Sistem notifikasi otomatis mensimulasikan koneksi WhatsApp API Gateway terenkripsi.
                      </p>
                    </div>

                    {/* Live log entries */}
                    <div className="flex-1 bg-slate-950 text-slate-100 border-2 border-slate-900 p-4 font-mono text-[10px] overflow-y-auto space-y-4 shadow-[inner]">
                      {waGatewayLogs.length === 0 ? (
                        <div className="text-slate-500 text-center pt-24 italic leading-relaxed">
                          {"// Menunggu pemindaian masuk..."}
                          <br />
                          {"// Silakan scan NIS atau klik tombol simulasi di sebelah kiri."}
                        </div>
                      ) : (
                        waGatewayLogs.map((log) => (
                          <div key={log.id} className="border-b border-slate-800 pb-3 last:border-b-0 last:pb-0">
                            <div className="flex items-center justify-between text-[9px] mb-1.5 font-bold">
                              <span className="text-emerald-400">[{log.timestamp}] REQUEST</span>
                              <span className={`px-1.5 py-0.5 font-bold uppercase border ${
                                log.status === "PROCESSING" ? "bg-blue-900/50 text-blue-200 border-blue-800" :
                                log.status === "DELIVERED" ? "bg-emerald-900/50 text-emerald-200 border-emerald-800" : "bg-red-950/50 text-red-300 border-red-900"
                              }`}>
                                {log.status}
                              </span>
                            </div>
                            <div className="text-slate-400">Tujuan: +{log.to} ({log.studentName})</div>
                            {log.gatewayId && <div className="text-blue-400 text-[9px]">GatewayID: {log.gatewayId}</div>}
                            <div className="text-slate-300 bg-white/5 p-2.5 border border-white/10 rounded mt-1.5 max-h-24 overflow-y-auto">
                              {log.message}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                </div>

              </motion.div>
            )}

            {/* 2. TAB: SCANNER CAMERA */}
            {activeTab === "scan" && (
              <motion.div
                key="scan"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="max-w-2xl mx-auto space-y-6"
              >
                <div className="bg-white p-6 border-4 border-slate-900 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] space-y-5">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h3 className="text-lg font-black uppercase tracking-tight text-slate-900">Pindai Kode QR / Barcode</h3>
                      <p className="text-xs text-slate-500 mt-1 font-medium">
                        Hadapkan kartu ID siswa yang memuat QR code ke arah kamera Anda untuk absensi instan.
                      </p>
                    </div>
                    {isScanning ? (
                      <button
                        onClick={stopCameraScan}
                        className="bg-red-100 hover:bg-red-200 border-2 border-slate-900 text-red-700 px-3.5 py-1.5 font-black uppercase text-[10px] tracking-wider transition shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] active:translate-y-[1px]"
                      >
                        Matikan
                      </button>
                    ) : (
                      <button
                        onClick={startCameraScan}
                        className="bg-emerald-100 hover:bg-emerald-200 border-2 border-slate-900 text-emerald-800 px-3.5 py-1.5 font-black uppercase text-[10px] tracking-wider transition shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] active:translate-y-[1px]"
                      >
                        Nyalakan
                      </button>
                    )}
                  </div>

                  {/* Mode Selector for Active Scan */}
                  <div className="bg-slate-100 p-1.5 border-2 border-slate-900 grid grid-cols-3 gap-1.5 text-center text-xs font-black uppercase tracking-wider">
                    <button
                      onClick={() => setScanMode("OTOMATIS")}
                      className={`py-2 px-1 transition ${
                        scanMode === "OTOMATIS" ? "bg-indigo-600 text-white border border-slate-900 shadow-[1px_1px_0px_0px_rgba(15,23,42,1)]" : "text-slate-700 hover:bg-slate-200/40"
                      }`}
                    >
                      Otomatis
                    </button>
                    <button
                      onClick={() => setScanMode("MASUK")}
                      className={`py-2 px-1 transition ${
                        scanMode === "MASUK" ? "bg-indigo-600 text-white border border-slate-900 shadow-[1px_1px_0px_0px_rgba(15,23,42,1)]" : "text-slate-700 hover:bg-slate-200/40"
                      }`}
                    >
                      Masuk
                    </button>
                    <button
                      onClick={() => setScanMode("PULANG")}
                      className={`py-2 px-1 transition ${
                        scanMode === "PULANG" ? "bg-indigo-600 text-white border border-slate-900 shadow-[1px_1px_0px_0px_rgba(15,23,42,1)]" : "text-slate-700 hover:bg-slate-200/40"
                      }`}
                    >
                      Pulang
                    </button>
                  </div>

                  {/* CAMERA VIEWPORT CONTAINER */}
                  <div className="relative aspect-video w-full bg-slate-950 rounded-none border-4 border-slate-900 overflow-hidden shadow-inner flex flex-col items-center justify-center">
                    <div id="camera-viewport" className="absolute inset-0 w-full h-full object-cover"></div>
                    
                    {/* Visual Overlay elements when scanning is NOT active */}
                    {!isScanning && (
                      <div className="relative z-10 text-center p-6 space-y-4 max-w-sm">
                        <div className="bg-white/10 p-4 inline-block border-2 border-white text-white">
                          <Camera className="h-8 w-8 text-white stroke-[2.5]" />
                        </div>
                        <div className="space-y-1">
                          <p className="text-sm font-black text-white uppercase tracking-wider">Kamera Belum Aktif</p>
                          <p className="text-xs text-slate-300">
                            Nyalakan kamera untuk mulai membaca barcode / QR Code kartu siswa secara otomatis.
                          </p>
                        </div>
                        <button
                          onClick={startCameraScan}
                          className="bg-indigo-600 hover:bg-indigo-700 text-white border-2 border-slate-900 px-5 py-2 font-black uppercase text-xs tracking-wider shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] active:translate-y-[1px] transition inline-flex items-center space-x-1.5"
                        >
                          <Camera className="h-3.5 w-3.5 stroke-[2.5]" />
                          <span>Mulai Pindai</span>
                        </button>
                      </div>
                    )}

                    {/* Scanning Target Box Overlays when active */}
                    {isScanning && (
                      <div className="absolute inset-0 z-10 pointer-events-none flex items-center justify-center">
                        <div className="relative w-48 h-48 sm:w-60 sm:h-60 border-4 border-dashed border-emerald-400 flex items-center justify-center shadow-[0_0_0_9999px_rgba(0,0,0,0.6)]">
                          {/* Corner Indicators */}
                          <div className="absolute -top-1.5 -left-1.5 w-6 h-6 border-t-8 border-l-8 border-emerald-500"></div>
                          <div className="absolute -top-1.5 -right-1.5 w-6 h-6 border-t-8 border-r-8 border-emerald-500"></div>
                          <div className="absolute -bottom-1.5 -left-1.5 w-6 h-6 border-b-8 border-l-8 border-emerald-500"></div>
                          <div className="absolute -bottom-1.5 -right-1.5 w-6 h-6 border-b-8 border-r-8 border-emerald-500"></div>
                          
                          {/* Sweeper animated line */}
                          <div className="w-full h-1 bg-red-500 absolute animate-pulse shadow-[0_0_15px_rgba(239,68,68,0.8)]"></div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Error Notification Block inside scanner */}
                  {scannerError && (
                    <div className="bg-red-50 border-4 border-red-900 text-red-950 p-4 flex items-start space-x-3 text-xs">
                      <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0 text-red-600 stroke-[2.5]" />
                      <div>
                        <p className="font-black uppercase tracking-wider text-[10px]">Error Pemindaian</p>
                        <p className="mt-1 font-bold">{scannerError}</p>
                      </div>
                    </div>
                  )}

                  {/* Manual entry fallback */}
                  <div className="border-t-2 border-dashed border-slate-300 pt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs">
                    <span className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">Iframe diblokir kamera? Input NIS manual:</span>
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (manualNis.trim()) {
                          processAttendanceScan(manualNis.trim());
                          setManualNis("");
                        }
                      }}
                      className="flex gap-1.5 w-full sm:w-auto"
                    >
                      <input
                        type="text"
                        placeholder="Contoh: 10001"
                        value={manualNis}
                        onChange={(e) => setManualNis(e.target.value)}
                        className="bg-white border-2 border-slate-900 px-3 py-1.5 text-xs font-mono font-bold focus:outline-none w-full sm:w-32"
                      />
                      <button
                        type="submit"
                        className="bg-indigo-600 text-white border-2 border-slate-900 px-4 py-1.5 text-xs font-black uppercase tracking-wider hover:bg-indigo-700 transition flex-shrink-0"
                      >
                        Input
                      </button>
                    </form>
                  </div>
                </div>

                {/* LOG PRESENSI CEPAT SESSI SCAN */}
                <div className="bg-white p-6 border-4 border-slate-900 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] space-y-4">
                  <h3 className="text-base font-black uppercase tracking-tight text-slate-900">Scan Terkini Sesi Ini</h3>
                  <div className="divide-y-2 divide-dashed divide-slate-200 max-h-60 overflow-y-auto">
                    {attendance.slice(0, 5).map((log) => (
                      <div key={log.id} className="py-3 flex items-center justify-between text-xs">
                        <div>
                          <p className="font-black text-slate-900 uppercase tracking-tight">{log.studentName} ({log.className})</p>
                          <p className="text-[10px] text-slate-500 font-mono mt-0.5">
                            NIS: {log.nis} • {new Date(log.timestamp).toLocaleTimeString("id-ID")} • <span className={log.type === "MASUK" ? "text-emerald-700 font-black" : "text-amber-700 font-black"}>{log.type}</span>
                          </p>
                        </div>
                        <div>
                          {log.waStatus === "SENT" ? (
                            <span className="bg-emerald-100 text-emerald-800 font-black text-[9px] uppercase px-2 py-0.5 border border-slate-900 inline-block">
                              Terkirim
                            </span>
                          ) : (
                            <button
                              onClick={() => handleSendWaManual(log)}
                              className="bg-white hover:bg-slate-50 text-indigo-700 font-black text-[9px] uppercase px-2 py-0.5 border-2 border-slate-900 shadow-[1px_1px_0px_0px_rgba(15,23,42,1)] active:translate-y-[1px] active:shadow-none transition"
                            >
                              Kirim WA
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                    {attendance.length === 0 && (
                      <p className="text-slate-400 text-center py-4 italic text-xs font-medium">Belum ada scan masuk pada sesi ini.</p>
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {/* 3. TAB: PRINTABLE STUDENT CARDS */}
            {activeTab === "cards" && (
              <motion.div
                key="cards"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="space-y-6"
              >
                {/* INSTRUCTIONS CARD */}
                <div className="bg-white p-6 border-4 border-slate-900 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] flex flex-col md:flex-row md:items-center md:justify-between gap-4 print:hidden">
                  <div>
                    <h3 className="text-lg font-black uppercase tracking-tight text-slate-900">Kartu Anggota Presensi Siswa</h3>
                    <p className="text-xs text-slate-500 mt-1 font-medium">
                      Cetak lembaran kartu pelajar QR Code ini untuk digantungkan di tas/dada siswa. Barcode di bawah siap discan oleh kamera server sekolah.
                    </p>
                  </div>
                  <button
                    onClick={handlePrintCards}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white border-2 border-slate-900 px-5 py-2.5 font-black uppercase text-xs tracking-wider shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] active:translate-y-[1px] transition flex items-center justify-center space-x-2 shrink-0"
                  >
                    <Printer className="h-4 w-4 stroke-[2.5]" />
                    <span>Cetak Kartu Siswa</span>
                  </button>
                </div>

                {/* SEARCH & CLASSIFICATION */}
                <div className="bg-white p-4 border-4 border-slate-900 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] flex flex-wrap gap-3 print:hidden">
                  <div className="flex-1 min-w-[200px] relative">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500 stroke-[2.5]" />
                    <input
                      type="text"
                      placeholder="Cari siswa berdasarkan nama/NIS..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full bg-white border-2 border-slate-900 pl-9 pr-4 py-1.5 text-xs font-bold focus:outline-none"
                    />
                  </div>

                  <select
                    value={classFilter}
                    onChange={(e) => setClassFilter(e.target.value)}
                    className="bg-white border-2 border-slate-900 rounded-none px-3 py-1.5 text-xs font-black uppercase text-slate-800 focus:outline-none"
                  >
                    <option value="SEMUA">Semua Kelas</option>
                    {SAMPLE_CLASSES.map(cls => (
                      <option key={cls} value={cls}>Kelas {cls}</option>
                    ))}
                  </select>
                </div>

                {/* CARDS PRINT GRID */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 print:grid-cols-2 print:gap-4">
                  {filteredStudents.map((student) => (
                    <div
                      key={student.nis}
                      className="bg-white border-4 border-slate-900 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] overflow-hidden flex flex-col relative aspect-[3.5/2.2] max-w-md mx-auto w-full transition hover:translate-y-[-2px] hover:shadow-[6px_6px_0px_0px_rgba(15,23,42,1)] border-t-8 border-t-indigo-600"
                    >
                      {/* CARD BANNER HEADER */}
                      <div className="bg-slate-50 px-4 py-2 border-b-2 border-slate-900 flex items-center justify-between">
                        <span className="text-[10px] font-black text-slate-900 uppercase font-mono tracking-widest">{schoolName}</span>
                        <span className="text-[9px] font-black bg-indigo-600 text-white px-2 py-0.5 border border-slate-900 uppercase tracking-wider">PRESENSI</span>
                      </div>

                      {/* CARD BODY CONTENT */}
                      <div className="flex-1 p-4 flex items-center justify-between gap-3">
                        {/* Student Details (Left) */}
                        <div className="space-y-1.5 flex-1 min-w-0">
                          <div>
                            <p className="text-[9px] text-slate-400 uppercase tracking-wider font-bold">Nama Siswa</p>
                            <h4 className="text-sm font-black text-slate-900 uppercase truncate leading-tight">{student.name}</h4>
                          </div>
                          
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <p className="text-[9px] text-slate-400 font-bold uppercase">NIS / ID</p>
                              <p className="text-xs font-mono font-black text-slate-800">{student.nis}</p>
                            </div>
                            <div>
                              <p className="text-[9px] text-slate-400 font-bold uppercase">KELAS</p>
                              <p className="text-xs font-black text-slate-800">Kelas {student.className}</p>
                            </div>
                          </div>

                          <div className="pt-1.5 border-t border-dashed border-slate-300">
                            <p className="text-[9px] text-slate-400 font-bold uppercase">HP Wali Murid (WA)</p>
                            <p className="text-[10px] font-mono text-indigo-700 font-bold leading-none mt-0.5">+{student.parentWhatsapp}</p>
                          </div>
                        </div>

                        {/* Local SVG QR Code Generator (Right) */}
                        <div className="flex-shrink-0 bg-slate-50 p-2 border-2 border-slate-900 flex flex-col items-center justify-center space-y-1 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]">
                          <QRCodeSVG 
                            value={student.nis} 
                            size={64} 
                            level="M" 
                            includeMargin={false}
                            className="bg-white p-0.5"
                          />
                          <span className="text-[7px] font-mono font-black text-slate-600 tracking-wider mt-0.5">PINDAI SAYA</span>
                        </div>
                      </div>

                      {/* CARD BOTTOM FOOTER STRIP */}
                      <div className="bg-slate-50 px-4 py-1.5 border-t-2 border-slate-900 flex items-center justify-between text-[8px] font-mono text-slate-500 print:hidden">
                        <span className="font-bold">WhatsApp Terkoneksi</span>
                        <button
                          onClick={() => {
                            setScanMode("OTOMATIS");
                            processAttendanceScan(student.nis);
                          }}
                          className="text-indigo-600 hover:text-indigo-800 font-black uppercase tracking-wider flex items-center space-x-0.5"
                        >
                          <span>Simulasi Scan</span>
                          <ChevronRight className="h-2 w-2" />
                        </button>
                      </div>
                    </div>
                  ))}

                  {filteredStudents.length === 0 && (
                    <div className="col-span-full bg-white p-12 border-4 border-slate-900 text-center text-slate-500 print:hidden">
                      <AlertCircle className="h-8 w-8 mx-auto text-slate-400 stroke-[2.5]" />
                      <p className="mt-2 font-black uppercase tracking-wider text-slate-900">Siswa tidak ditemukan.</p>
                      <p className="text-xs text-slate-500 mt-1">Gunakan kata kunci pencarian lain atau pilih kelas yang berbeda.</p>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* 4. TAB: DATA SISWA MANAGEMENT */}
            {activeTab === "siswa" && (
              <motion.div
                key="siswa"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="space-y-6"
              >
                {/* TOOLBAR ACTIONS */}
                <div className="bg-white p-4 border-4 border-slate-900 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] flex flex-wrap items-center justify-between gap-4">
                  
                  {/* Left Side: Filter Search */}
                  <div className="flex flex-wrap gap-2.5 flex-1 min-w-[260px]">
                    <div className="relative flex-1 min-w-[200px]">
                      <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500 stroke-[2.5]" />
                      <input
                        type="text"
                        placeholder="Cari siswa (Nama/NIS)..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-white border-2 border-slate-900 pl-9 pr-4 py-1.5 text-xs font-bold focus:outline-none"
                      />
                    </div>

                    <select
                      value={classFilter}
                      onChange={(e) => setClassFilter(e.target.value)}
                      className="bg-white border-2 border-slate-900 px-3 py-1.5 text-xs font-black uppercase text-slate-800 focus:outline-none"
                    >
                      <option value="SEMUA">Semua Kelas</option>
                      {SAMPLE_CLASSES.map(cls => (
                        <option key={cls} value={cls}>Kelas {cls}</option>
                      ))}
                    </select>
                  </div>

                  {/* Right Side: Primary Actions */}
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => setShowAddModal(true)}
                      className="bg-indigo-600 hover:bg-indigo-700 text-white border-2 border-slate-900 px-4 py-2 text-xs font-black uppercase tracking-wider shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] active:translate-y-[1px] active:shadow-none transition flex items-center space-x-1.5"
                    >
                      <UserPlus className="h-3.5 w-3.5 stroke-[2.5]" />
                      <span>Tambah Siswa</span>
                    </button>
                    
                    <button
                      onClick={handleExportData}
                      title="Unduh Backup Database (JSON)"
                      className="bg-slate-100 hover:bg-slate-200 border-2 border-slate-900 text-slate-800 px-3.5 py-2 text-xs font-black shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] active:translate-y-[1px] transition"
                    >
                      <Download className="h-3.5 w-3.5 stroke-[2.5]" />
                    </button>

                    <label
                      title="Unggah Database JSON"
                      className="bg-slate-100 hover:bg-slate-200 border-2 border-slate-900 text-slate-800 px-3.5 py-2 text-xs font-black shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] active:translate-y-[1px] cursor-pointer transition flex items-center justify-center"
                    >
                      <Upload className="h-3.5 w-3.5 stroke-[2.5]" />
                      <input
                        type="file"
                        accept=".json"
                        onChange={handleImportData}
                        className="hidden"
                      />
                    </label>

                    <button
                      onClick={handleResetDatabase}
                      title="Kembalikan Bawaan Pabrik"
                      className="bg-red-100 hover:bg-red-200 border-2 border-slate-900 text-red-700 px-3.5 py-2 text-xs font-black shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] active:translate-y-[1px] transition"
                    >
                      <Trash2 className="h-3.5 w-3.5 stroke-[2.5]" />
                    </button>
                  </div>

                </div>

                {/* TABLE OF STUDENTS */}
                <div className="bg-white border-4 border-slate-900 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left text-xs">
                      <thead className="bg-slate-100 border-b-4 border-slate-900 text-slate-900 uppercase tracking-wider font-mono text-[10px] font-black">
                        <tr>
                          <th className="px-6 py-4 font-black">NIS</th>
                          <th className="px-6 py-4 font-black">Nama Siswa</th>
                          <th className="px-6 py-4 font-black">Kelas</th>
                          <th className="px-6 py-4 font-black">Nama Wali Murid</th>
                          <th className="px-6 py-4 font-black">Kontak WhatsApp Ortu</th>
                          <th className="px-6 py-4 font-black text-right">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y-2 divide-dashed divide-slate-200 font-medium">
                        {filteredStudents.map((student) => (
                          <tr key={student.nis} className="hover:bg-slate-50 transition">
                            <td className="px-6 py-4 font-mono font-bold text-slate-800">{student.nis}</td>
                            <td className="px-6 py-4 font-black text-slate-900 uppercase tracking-tight">{student.name}</td>
                            <td className="px-6 py-4 font-black text-indigo-700">Kelas {student.className}</td>
                            <td className="px-6 py-4 text-slate-800 font-bold">{student.parentName}</td>
                            <td className="px-6 py-4 font-mono font-bold text-slate-800">
                              <span className="inline-flex items-center space-x-1.5 text-indigo-700 font-bold">
                                <span>+{student.parentWhatsapp}</span>
                              </span>
                            </td>
                            <td className="px-6 py-4 text-right">
                              <div className="inline-flex space-x-2">
                                <button
                                  onClick={() => openEditModal(student)}
                                  className="text-indigo-600 hover:bg-slate-50 border-2 border-slate-900 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider transition"
                                >
                                  Edit
                                </button>
                                <button
                                  onClick={() => handleDeleteStudent(student.nis)}
                                  className="text-red-600 hover:bg-slate-50 border-2 border-slate-900 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider transition"
                                >
                                  Hapus
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}

                        {filteredStudents.length === 0 && (
                          <tr>
                            <td colSpan={6} className="text-center py-12 text-slate-500 font-medium italic">
                              Belum ada data siswa yang cocok dengan filter pencarian Anda.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* MODAL: ADD STUDENT */}
                {showAddModal && (
                  <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4 backdrop-blur-xs">
                    <motion.div
                      initial={{ scale: 0.95, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="bg-white border-4 border-slate-900 shadow-[8px_8px_0px_0px_rgba(15,23,42,1)] max-w-md w-full overflow-hidden"
                    >
                      <div className="bg-indigo-600 text-white px-6 py-4 border-b-4 border-slate-900 flex items-center justify-between">
                        <h3 className="font-black uppercase tracking-tight text-lg">Tambah Siswa Baru</h3>
                        <button onClick={() => setShowAddModal(false)} className="text-white hover:text-red-200 font-black text-xl">×</button>
                      </div>

                      <form onSubmit={handleAddStudent} className="p-6 space-y-4">
                        <div className="space-y-1">
                          <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest font-mono">NIS (Nomor Induk Siswa - Unik)</label>
                          <input
                            type="text"
                            placeholder="Contoh: 10006"
                            value={nis}
                            onChange={(e) => setNis(e.target.value)}
                            required
                            className="w-full bg-white border-2 border-slate-900 px-4 py-2 text-xs font-mono font-bold focus:outline-none"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest font-mono">Nama Lengkap Siswa</label>
                          <input
                            type="text"
                            placeholder="Masukkan nama lengkap..."
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                            className="w-full bg-white border-2 border-slate-900 px-4 py-2 text-xs font-bold focus:outline-none"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest font-mono">Kelas Siswa</label>
                          <select
                            value={className}
                            onChange={(e) => setClassName(e.target.value)}
                            className="w-full bg-white border-2 border-slate-900 px-4 py-2 text-xs font-black uppercase text-slate-800 focus:outline-none"
                          >
                            {SAMPLE_CLASSES.map(cls => (
                              <option key={cls} value={cls}>{cls}</option>
                            ))}
                          </select>
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest font-mono">Nama Wali Murid (Orang Tua)</label>
                          <input
                            type="text"
                            placeholder="Contoh: Ibu Rina Santoso..."
                            value={parentName}
                            onChange={(e) => setParentName(e.target.value)}
                            required
                            className="w-full bg-white border-2 border-slate-900 px-4 py-2 text-xs font-bold focus:outline-none"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest font-mono">Nomor WhatsApp Orang Tua</label>
                          <input
                            type="text"
                            placeholder="Contoh: 08123456789 atau 628123456789"
                            value={parentWhatsapp}
                            onChange={(e) => setParentWhatsapp(e.target.value)}
                            required
                            className="w-full bg-white border-2 border-slate-900 px-4 py-2 text-xs font-mono font-bold focus:outline-none"
                          />
                        </div>

                        <div className="pt-4 flex gap-2">
                          <button
                            type="button"
                            onClick={() => setShowAddModal(false)}
                            className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 border-2 border-slate-900 px-4 py-2.5 font-black uppercase text-xs tracking-wider transition"
                          >
                            Batal
                          </button>
                          <button
                            type="submit"
                            className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white border-2 border-slate-900 px-4 py-2.5 font-black uppercase text-xs tracking-wider shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] active:translate-y-[1px] transition"
                          >
                            Simpan Data
                          </button>
                        </div>
                      </form>
                    </motion.div>
                  </div>
                )}

                {/* MODAL: EDIT STUDENT */}
                {showEditModal && editingStudent && (
                  <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4 backdrop-blur-xs">
                    <motion.div
                      initial={{ scale: 0.95, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="bg-white border-4 border-slate-900 shadow-[8px_8px_0px_0px_rgba(15,23,42,1)] max-w-md w-full overflow-hidden"
                    >
                      <div className="bg-indigo-600 text-white px-6 py-4 border-b-4 border-slate-900 flex items-center justify-between">
                        <h3 className="font-black uppercase tracking-tight text-lg">Edit Data Siswa ({editingStudent.nis})</h3>
                        <button onClick={() => setShowEditModal(false)} className="text-white hover:text-red-200 font-black text-xl">×</button>
                      </div>

                      <form onSubmit={handleEditStudent} className="p-6 space-y-4">
                        <div className="space-y-1">
                          <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest font-mono">Nama Lengkap Siswa</label>
                          <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                            className="w-full bg-white border-2 border-slate-900 px-4 py-2 text-xs font-bold focus:outline-none"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest font-mono">Kelas Siswa</label>
                          <select
                            value={className}
                            onChange={(e) => setClassName(e.target.value)}
                            className="w-full bg-white border-2 border-slate-900 px-4 py-2 text-xs font-black uppercase text-slate-800 focus:outline-none"
                          >
                            {SAMPLE_CLASSES.map(cls => (
                              <option key={cls} value={cls}>{cls}</option>
                            ))}
                          </select>
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest font-mono">Nama Wali Murid (Orang Tua)</label>
                          <input
                            type="text"
                            value={parentName}
                            onChange={(e) => setParentName(e.target.value)}
                            required
                            className="w-full bg-white border-2 border-slate-900 px-4 py-2 text-xs font-bold focus:outline-none"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest font-mono">Nomor WhatsApp Orang Tua</label>
                          <input
                            type="text"
                            value={parentWhatsapp}
                            onChange={(e) => setParentWhatsapp(e.target.value)}
                            required
                            className="w-full bg-white border-2 border-slate-900 px-4 py-2 text-xs font-mono font-bold focus:outline-none"
                          />
                        </div>

                        <div className="pt-4 flex gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setShowEditModal(false);
                              setEditingStudent(null);
                            }}
                            className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 border-2 border-slate-900 px-4 py-2.5 font-black uppercase text-xs tracking-wider transition"
                          >
                            Batal
                          </button>
                          <button
                            type="submit"
                            className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white border-2 border-slate-900 px-4 py-2.5 font-black uppercase text-xs tracking-wider shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] active:translate-y-[1px] transition"
                          >
                            Perbarui Data
                          </button>
                        </div>
                      </form>
                    </motion.div>
                  </div>
                )}
              </motion.div>
            )}

            {/* 5. TAB: ATTENDANCE HISTORY LOGS */}
            {activeTab === "riwayat" && (
              <motion.div
                key="riwayat"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="space-y-6"
              >
                {/* ADVANCED FILTER BOX */}
                <div className="bg-white p-5 border-4 border-slate-900 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] space-y-4">
                  <h3 className="text-base font-black uppercase tracking-tight text-slate-900">Saring Riwayat Presensi</h3>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                    
                    {/* Search student */}
                    <div className="relative">
                      <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500 stroke-[2.5]" />
                      <input
                        type="text"
                        placeholder="Nama/NIS/Nama Ortu..."
                        value={historySearch}
                        onChange={(e) => setHistorySearch(e.target.value)}
                        className="w-full bg-white border-2 border-slate-900 pl-9 pr-4 py-1.5 text-xs font-bold focus:outline-none"
                      />
                    </div>

                    {/* Filter Type */}
                    <select
                      value={historyTypeFilter}
                      onChange={(e) => setHistoryTypeFilter(e.target.value)}
                      className="bg-white border-2 border-slate-900 px-3 py-1.5 text-xs font-black uppercase text-slate-800 focus:outline-none"
                    >
                      <option value="SEMUA">Semua Status (Masuk/Pulang)</option>
                      <option value="MASUK">Hanya Masuk</option>
                      <option value="PULANG">Hanya Pulang</option>
                    </select>

                    {/* Filter WhatsApp Status */}
                    <select
                      value={historyWaFilter}
                      onChange={(e) => setHistoryWaFilter(e.target.value)}
                      className="bg-white border-2 border-slate-900 px-3 py-1.5 text-xs font-black uppercase text-slate-800 focus:outline-none"
                    >
                      <option value="SEMUA">Semua Status WhatsApp</option>
                      <option value="PENDING">Belum Dikirim (Pending)</option>
                      <option value="SENT">Sudah Dikirim (Sent)</option>
                      <option value="FAILED">Gagal Dikirim (Failed)</option>
                    </select>

                    {/* Quick clear list log button */}
                    <button
                      onClick={() => {
                        if (window.confirm("Apakah Anda yakin ingin mengosongkan seluruh log riwayat presensi? Data siswa terdaftar tidak akan hilang.")) {
                          saveAttendance([]);
                          playSound("error");
                        }
                      }}
                      className="bg-red-100 hover:bg-red-200 border-2 border-slate-900 text-red-700 px-4 py-1.5 text-xs font-black uppercase tracking-wider shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] active:translate-y-[1px] active:shadow-none transition flex items-center justify-center space-x-1.5"
                    >
                      <Trash2 className="h-3.5 w-3.5 stroke-[2.5]" />
                      <span>Hapus Semua Log</span>
                    </button>

                  </div>
                </div>

                {/* HISTORY TABLE LIST */}
                <div className="bg-white border-4 border-slate-900 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left text-xs">
                      <thead className="bg-slate-100 border-b-4 border-slate-900 text-slate-900 uppercase tracking-wider font-mono text-[10px] font-black">
                        <tr>
                          <th className="px-6 py-4 font-black">Waktu Scan</th>
                          <th className="px-6 py-4 font-black">Siswa</th>
                          <th className="px-6 py-4 font-black">NIS</th>
                          <th className="px-6 py-4 font-black">Tipe</th>
                          <th className="px-6 py-4 font-black">Wali Murid (Kontak)</th>
                          <th className="px-6 py-4 font-black">Status WhatsApp</th>
                          <th className="px-6 py-4 font-black text-right">Aksi Manual</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y-2 divide-dashed divide-slate-200 font-medium">
                        {filteredAttendance.map((rec) => (
                          <tr key={rec.id} className="hover:bg-slate-50 transition">
                            <td className="px-6 py-4 text-slate-800 font-mono font-bold">
                              {new Date(rec.timestamp).toLocaleString("id-ID", {
                                day: "numeric",
                                month: "short",
                                hour: "2-digit",
                                minute: "2-digit",
                                second: "2-digit"
                              })}
                            </td>
                            <td className="px-6 py-4">
                              <p className="font-black text-slate-900 uppercase tracking-tight">{rec.studentName}</p>
                              <p className="text-[10px] text-slate-500 font-bold">Kelas {rec.className}</p>
                            </td>
                            <td className="px-6 py-4 font-mono font-bold text-slate-800">{rec.nis}</td>
                            <td className="px-6 py-4">
                              <span className={`px-2 py-0.5 border border-slate-900 font-black text-[9px] uppercase ${
                                rec.type === "MASUK" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"
                              }`}>
                                {rec.type}
                              </span>
                            </td>
                            <td className="px-6 py-4">
                              <p className="font-black text-slate-800 uppercase tracking-tight">{rec.parentName}</p>
                              <p className="text-[10px] text-slate-500 font-mono">+{rec.parentWhatsapp}</p>
                            </td>
                            <td className="px-6 py-4">
                              <span className={`inline-flex items-center space-x-1 font-black text-[9px] uppercase px-2 py-0.5 border border-slate-900 ${
                                rec.waStatus === "SENT" ? "bg-emerald-100 text-emerald-800" :
                                rec.waStatus === "PROCESSING" ? "bg-blue-100 text-blue-800 animate-pulse" :
                                rec.waStatus === "FAILED" ? "bg-red-100 text-red-800" : "bg-slate-100 text-slate-500"
                              }`}>
                                {rec.waStatus === "SENT" ? "Terkirim" :
                                 rec.waStatus === "FAILED" ? "Gagal" : "Tertunda"}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-right">
                              <div className="inline-flex space-x-2">
                                <button
                                  onClick={() => handleSendWaManual(rec)}
                                  className="bg-white hover:bg-slate-50 text-indigo-700 font-black border-2 border-slate-900 px-3 py-1.5 transition text-[9px] uppercase tracking-wider shadow-[1px_1px_0px_0px_rgba(15,23,42,1)] active:translate-y-[1px] active:shadow-none"
                                >
                                  Kirim WA Manual
                                </button>
                                <button
                                  onClick={() => handleResetWaStatus(rec.id)}
                                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-black border-2 border-slate-900 px-2 py-1.5 transition text-[9px] uppercase tracking-wider shadow-[1px_1px_0px_0px_rgba(15,23,42,1)] active:translate-y-[1px] active:shadow-none"
                                >
                                  Reset Status
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}

                        {filteredAttendance.length === 0 && (
                          <tr>
                            <td colSpan={7} className="text-center py-12 text-slate-500 font-medium italic">
                              Log riwayat presensi kosong. Mulai scan ID siswa untuk mengisi logs.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </motion.div>
            )}

            {/* 6. TAB: SETTINGS & CONFIGURATION */}
            {activeTab === "settings" && (
              <motion.div
                key="settings"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="grid grid-cols-1 lg:grid-cols-5 gap-6"
              >
                {/* COLUMN 1: CONFIGURATION CONTROLS (3/5 width) */}
                <div className="lg:col-span-3 space-y-6">
                  
                  {/* CONFIG PANEL: GENERAL & AI */}
                  <div className="bg-white p-6 border-4 border-slate-900 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] space-y-5">
                    <h3 className="text-lg font-black uppercase tracking-tight text-slate-900 flex items-center gap-2">
                      <Sparkles className="h-5 w-5 text-indigo-600 animate-pulse" />
                      <span>Kehadiran Pintar & Fitur AI</span>
                    </h3>
                    <p className="text-xs text-slate-500 font-bold -mt-2 uppercase tracking-wide">
                      Sesuaikan integrasi model AI Gemini dan pengaturan bot pengiriman WhatsApp.
                    </p>

                    <div className="divide-y-2 divide-dashed divide-slate-200">
                      
                      {/* Control: AI Gemini Draft */}
                      <div className="py-4 flex items-center justify-between">
                        <div className="pr-4">
                          <p className="text-xs font-black uppercase tracking-tight text-slate-800">Draf Pesan Pintar (AI Gemini)</p>
                          <p className="text-[10px] text-slate-500 mt-0.5 font-bold">
                            Gunakan Gemini 3.5 Flash server-side untuk menulis pesan personalisasi santun ke orang tua murid secara cerdas.
                          </p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer shrink-0">
                          <input
                            type="checkbox"
                            checked={useAI}
                            onChange={(e) => handleToggleAI(e.target.checked)}
                            className="sr-only peer"
                          />
                          <div className="w-12 h-7 bg-slate-200 border-2 border-slate-900 peer-focus:outline-none rounded-none peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[4px] after:left-[4px] after:bg-slate-900 after:rounded-none after:h-4 after:w-4 after:transition-all peer-checked:bg-indigo-500"></div>
                        </label>
                      </div>

                      {/* Control: Automated Sending simulation */}
                      <div className="py-4 flex items-center justify-between">
                        <div className="pr-4">
                          <p className="text-xs font-black uppercase tracking-tight text-slate-800">Kirim Otomatis via API Gateway</p>
                          <p className="text-[10px] text-slate-500 mt-0.5 font-bold">
                            Secara otomatis kirim notifikasi presensi ke wali murid tepat setelah scanning selesai.
                          </p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer shrink-0">
                          <input
                            type="checkbox"
                            checked={autoSendWa}
                            onChange={(e) => handleToggleAutoSend(e.target.checked)}
                            className="sr-only peer"
                          />
                          <div className="w-12 h-7 bg-slate-200 border-2 border-slate-900 peer-focus:outline-none rounded-none peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[4px] after:left-[4px] after:bg-slate-900 after:rounded-none after:h-4 after:w-4 after:transition-all peer-checked:bg-indigo-500"></div>
                        </label>
                      </div>

                      {/* Control: Beep sound */}
                      <div className="py-4 flex items-center justify-between">
                        <div className="pr-4">
                          <p className="text-xs font-black uppercase tracking-tight text-slate-800">Suara Beep Notifikasi</p>
                          <p className="text-[10px] text-slate-500 mt-0.5 font-bold">
                            Putar bunyi beep pendek ketika pemindaian berhasil atau double buzzer bila gagal.
                          </p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer shrink-0">
                          <input
                            type="checkbox"
                            checked={soundEnabled}
                            onChange={(e) => handleToggleSound(e.target.checked)}
                            className="sr-only peer"
                          />
                          <div className="w-12 h-7 bg-slate-200 border-2 border-slate-900 peer-focus:outline-none rounded-none peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[4px] after:left-[4px] after:bg-slate-900 after:rounded-none after:h-4 after:w-4 after:transition-all peer-checked:bg-indigo-500"></div>
                        </label>
                      </div>
                    </div>
                  </div>

                  {/* CONFIG PANEL: SCHOOL IDENTITY */}
                  <div className="bg-white p-6 border-4 border-slate-900 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] space-y-4">
                    <h3 className="text-lg font-black uppercase tracking-tight text-slate-900">Identitas Sekolah</h3>
                    <p className="text-xs text-slate-500 font-bold -mt-2 uppercase tracking-wide">
                      Ubah nama dan sub-judul sekolah agar aplikasi dapat digunakan untuk sekolah Anda secara penuh.
                    </p>

                    <div className="space-y-4">
                      {/* School Name */}
                      <div className="space-y-1">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest font-mono">Nama Sekolah</label>
                        <input
                          type="text"
                          value={schoolName}
                          onChange={(e) => handleSaveSchoolName(e.target.value)}
                          className="w-full bg-white border-2 border-slate-900 px-3 py-2 text-xs font-bold focus:outline-none"
                          placeholder="Masukkan nama sekolah Anda..."
                        />
                      </div>

                      {/* School Sub / Tagline */}
                      <div className="space-y-1">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest font-mono">Sub-Header / Slogan Utama</label>
                        <input
                          type="text"
                          value={schoolSub}
                          onChange={(e) => handleSaveSchoolSub(e.target.value)}
                          className="w-full bg-white border-2 border-slate-900 px-3 py-2 text-xs font-bold focus:outline-none"
                          placeholder="Masukkan slogan atau sub-header..."
                        />
                      </div>
                    </div>
                  </div>

                  {/* CONFIG PANEL: TEMPLATE EDITOR */}
                  <form onSubmit={handleSaveTemplates} className="bg-white p-6 border-4 border-slate-900 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] space-y-4">
                    <h3 className="text-lg font-black uppercase tracking-tight text-slate-900">Ubah Template Pesan (Manual Fallback)</h3>
                    <p className="text-xs text-slate-500 font-bold leading-relaxed">
                      Gunakan tag berikut yang akan diganti otomatis: <span className="font-mono text-[10px] bg-slate-100 border border-slate-900 px-1 py-0.5 text-slate-900">{"{NamaSiswa}"}</span>, <span className="font-mono text-[10px] bg-slate-100 border border-slate-900 px-1 py-0.5 text-slate-900">{"{NIS}"}</span>, <span className="font-mono text-[10px] bg-slate-100 border border-slate-900 px-1 py-0.5 text-slate-900">{"{Kelas}"}</span>, <span className="font-mono text-[10px] bg-slate-100 border border-slate-900 px-1 py-0.5 text-slate-900">{"{NamaOrangTua}"}</span>, <span className="font-mono text-[10px] bg-slate-100 border border-slate-900 px-1 py-0.5 text-slate-900">{"{Waktu}"}</span>.
                    </p>

                    <div className="space-y-4">
                      {/* Template Masuk */}
                      <div className="space-y-1">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest font-mono">Template Presensi Masuk</label>
                        <textarea
                          rows={4}
                          value={templates.masuk}
                          onChange={(e) => setTemplates({ ...templates, masuk: e.target.value })}
                          required
                          className="w-full bg-white border-2 border-slate-900 p-3 text-xs font-bold font-sans leading-relaxed focus:outline-none"
                        />
                      </div>

                      {/* Template Pulang */}
                      <div className="space-y-1">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest font-mono">Template Presensi Pulang</label>
                        <textarea
                          rows={4}
                          value={templates.pulang}
                          onChange={(e) => setTemplates({ ...templates, pulang: e.target.value })}
                          required
                          className="w-full bg-white border-2 border-slate-900 p-3 text-xs font-bold font-sans leading-relaxed focus:outline-none"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="bg-indigo-600 hover:bg-indigo-700 text-white border-2 border-slate-900 px-5 py-2.5 text-xs font-black uppercase tracking-wider shadow-[3px_3px_0px_0px_rgba(15,23,42,1)] active:translate-y-[1px] active:shadow-none transition"
                    >
                      Perbarui Template Pesan
                    </button>
                  </form>

                </div>

                {/* COLUMN 2: REALTIME WHATSAPP MOBILE MOCKUP PREVIEW (2/5 width) */}
                <div className="lg:col-span-2 bg-white p-6 border-4 border-slate-900 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] flex flex-col justify-start">
                  <div>
                    <h3 className="text-lg font-black uppercase tracking-tight text-slate-900">Mockup Layar WhatsApp Ortu</h3>
                    <p className="text-xs text-slate-500 font-bold mt-1 uppercase tracking-wide">
                      Visualisasi live pesan notifikasi masuk yang akan diterima di smartphone wali murid.
                    </p>
                  </div>

                  {/* Smartphone visual frame container */}
                  <div className="mt-6 border-[6px] border-slate-900 shadow-[6px_6px_0px_0px_rgba(15,23,42,1)] overflow-hidden w-full max-w-[300px] mx-auto relative aspect-[9/17.5] bg-slate-900 flex flex-col">
                    
                    {/* Camera notch */}
                    <div className="absolute top-2 left-1/2 -translate-x-1/2 w-20 h-4 bg-slate-900 rounded-none z-20 flex items-center justify-center border-b border-slate-800">
                      <div className="w-1.5 h-1.5 rounded-full bg-slate-800"></div>
                    </div>

                    {/* Chat Header */}
                    <div className="bg-emerald-800 text-white pt-7 pb-2.5 px-4 flex items-center space-x-2 border-b-2 border-slate-900 relative z-10">
                      <div className="w-7 h-7 bg-emerald-600 rounded-none border-2 border-slate-900 text-white font-black text-[10px] flex items-center justify-center font-mono shadow-none">
                        {schoolInitials}
                      </div>
                      <div>
                        <h4 className="text-[10px] font-black leading-none uppercase tracking-tight">{schoolName} (Info)</h4>
                        <span className="text-[8px] text-emerald-200 leading-none font-bold">Online</span>
                      </div>
                    </div>

                    {/* Chat Background image mimicking WA */}
                    <div className="flex-1 bg-slate-100 p-3 flex flex-col justify-end overflow-y-auto space-y-2 select-none relative" style={{ backgroundImage: "radial-gradient(#dfdfdf 1px, transparent 0)", backgroundSize: "12px 12px" }}>
                      
                      {/* Chat info bubble */}
                      <div className="bg-blue-100/80 border border-slate-900 text-slate-900 py-1 px-2.5 rounded-none text-[8px] mx-auto text-center max-w-[190px] leading-tight font-bold">
                        🔒 Pesan ini dienkripsi secara end-to-end melalui server humas sekolah.
                      </div>

                      {/* Parent message incoming mock bubble */}
                      <div className="bg-white text-slate-900 p-2.5 border-2 border-slate-900 text-[9px] max-w-[210px] relative self-start leading-relaxed shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]">
                        <p className="font-black text-emerald-800 text-[8.5px] mb-0.5 uppercase tracking-wide">Sistem Absensi</p>
                        
                        {/* Live mock content preview */}
                        <div className="whitespace-pre-line text-slate-800 font-sans font-bold text-[9px]">
                          {useAI ? (
                            <span>
                              👋 Halo Bapak/Ibu Haryono, karsa menyapa! Kami mengabarkan putra tercinta *Budi Santoso* telah check-in sekolah jam 07:15 WIB pagi ini dengan binar semangat. Mari dukung kegiatannya belajar hari ini ya! 🎒✨
                              <br />
                              <span className="text-[7.5px] text-indigo-700 block mt-1 font-mono font-black uppercase tracking-wider">// [Draft Disusun Model AI Gemini]</span>
                            </span>
                          ) : (
                            formatMessage(templates.masuk, {
                              nis: "10001",
                              name: "Budi Santoso",
                              className: "7-A",
                              parentName: "Bapak Haryono",
                              parentWhatsapp: "6281234567890",
                              createdAt: ""
                            }, "07:15 WIB")
                          )}
                        </div>
                        
                        {/* Chat timestamp alignment */}
                        <div className="text-right text-[7.5px] text-slate-400 mt-1 font-mono">
                          07:15 • ✓✓
                        </div>
                      </div>

                    </div>

                    {/* Chat Entry Area */}
                    <div className="bg-slate-50 p-2 flex items-center space-x-1 border-t-2 border-slate-900">
                      <div className="flex-1 bg-white border border-slate-900 p-1 text-[8px] text-slate-500 font-bold">
                        Pesan dibatasi kesiswaan...
                      </div>
                      <div className="bg-emerald-700 w-5 h-5 rounded-none border border-slate-900 flex items-center justify-center text-white text-[8px] shadow-none">
                        ▶
                      </div>
                    </div>

                  </div>
                </div>

              </motion.div>
            )}

          </AnimatePresence>
        </main>

      </div>

      {/* FOOTER */}
      <footer className="bg-white border-t-4 border-slate-900 mt-auto py-5 text-center text-slate-900 text-xs font-black uppercase tracking-tight print:hidden">
        <p>© 2026 Presensi Murid {schoolName}. Terhubung Otomatis ke WhatsApp Wali Murid.</p>
        <p className="text-[10px] text-slate-600 font-mono font-bold mt-1">Vite + React 18 + TailwindCSS • Server API Gemini v3.5-Flash</p>
      </footer>

    </div>
  );
}

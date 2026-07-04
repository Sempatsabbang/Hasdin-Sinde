export interface Student {
  nis: string;
  name: string;
  className: string;
  parentName: string;
  parentWhatsapp: string; // e.g., '628123456789'
  createdAt: string;
}

export interface AttendanceRecord {
  id: string;
  nis: string;
  studentName: string;
  className: string;
  parentWhatsapp: string;
  parentName: string;
  timestamp: string; // ISO String
  type: 'MASUK' | 'PULANG';
  waStatus: 'PENDING' | 'SENT' | 'FAILED';
  waMessage: string;
  gatewayId?: string;
}

export interface WATemplate {
  masuk: string;
  pulang: string;
}

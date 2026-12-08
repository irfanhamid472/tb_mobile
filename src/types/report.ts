export type UserRole = "mahasiswa" | "admin";

export type ReportStatus =
  | "Menunggu Verifikasi"
  | "Diverifikasi"
  | "Dalam Proses"
  | "Sedang Diperbaiki"
  | "Selesai"
  | "Ditolak";

export type TrackingStepLabel =
  | "Laporan dikirim"
  | "Laporan diterima pengelola"
  | "Sedang diproses"
  | "Sedang diperbaiki"
  | "Selesai";

export interface TrackingStep {
  id: string;
  label: TrackingStepLabel;
  timestamp?: string;
  note: string;
  completed: boolean;
  active?: boolean;
}

export interface ReportItem {
  id: string;
  ticketId: string;
  title: string;
  category: string;
  facilityName: string;
  location: string;
  conditionRating: number;
  description: string;
  damagePhotoUrl?: string;
  repairPhotoUrl?: string;
  status: ReportStatus;
  upvotes: number;
  isAnonymous: boolean;
  reporterName: string;
  createdAt: string;
  assignedAdmin?: string;
  adminReply?: string;
  trackingSteps: TrackingStep[];
}

export type NotificationKind =
  | "Laporan berhasil dikirim"
  | "Laporan diterima pengelola"
  | "Laporan sedang diproses"
  | "Status laporan berubah"
  | "Laporan selesai diperbaiki";

export interface AppNotification {
  id: string;
  targetRole: UserRole;
  kind: NotificationKind;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  reportId: string;
}

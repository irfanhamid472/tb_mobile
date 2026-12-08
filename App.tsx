import React, { useMemo, useState } from "react";
import {
  Image,
  Modal,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { INITIAL_NOTIFICATIONS, INITIAL_REPORTS } from "./src/data/initialData";
import {
  AppNotification,
  ReportItem,
  ReportStatus,
  TrackingStep,
  UserRole,
} from "./src/types/report";

type AuthMode = "signin" | "signup";
type StudentTab =
  | "beranda"
  | "jelajahi"
  | "lacak"
  | "profil"
  | "buat"
  | "detail"
  | "tracking"
  | "fasilitas"
  | "notifikasi";
type AdminTab =
  | "laporan"
  | "statistik"
  | "profil"
  | "tindak_lanjut"
  | "notifikasi";

const COLORS = {
  primary: "#143A2B",
  amber: "#D97706",
  white: "#FFFFFF",
  surface: "#F6F7F6",
  canvasWeb: "#ECEFEE",
  tintGreen: "#EAF2EE",
  border: "#E5E7EB",
  danger: "#DC2626",
  textMain: "#111827",
  textMuted: "#6B7280",
};

const FILTER_CHIPS = ["Semua", "AC & Listrik", "Proyektor", "Wi-Fi", "Toilet"];
const FORM_CATEGORIES = [
  "AC & Listrik",
  "Proyektor",
  "Wi-Fi",
  "Toilet",
  "Kebersihan",
];
const ADMIN_FILTERS = [
  "Perlu Tindakan",
  "Diproses",
  "Selesai",
  "Semua",
] as const;

function RuangSuaraAppContent() {
  const { width } = useWindowDimensions();
  const isWideScreen = width >= 600;

  // Status autentikasi & peran
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authMode, setAuthMode] = useState<AuthMode>("signin");
  const [role, setRole] = useState<UserRole>("mahasiswa");

  // Data profil Mahasiswa & Admin
  const [studentName, setStudentName] = useState("Irfan Hamid");
  const [studentMajor, setStudentMajor] = useState(
    "202410370110227 • Informatika",
  );
  const [studentEmail, setStudentEmail] = useState("irfan.hamid@student.ac.id");
  const [notifUpdates, setNotifUpdates] = useState(true);
  const [defaultAnonymous, setDefaultAnonymous] = useState(false);

  const [adminName, setAdminName] = useState("Budi Santoso, S.T.");
  const [adminRoleTitle, setAdminRoleTitle] = useState(
    "Koordinator Sarpras Kampus • ID: ADM-01",
  );
  const [adminEmail, setAdminEmail] = useState("sarpras@kampus.ac.id");
  const [notifIncoming, setNotifIncoming] = useState(true);
  const [notifHighPriority, setNotifHighPriority] = useState(true);

  // Input form Auth
  const [authFullName, setAuthFullName] = useState("");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // State utama bersama (Mahasiswa <-> Admin)
  const [reports, setReports] = useState<ReportItem[]>(INITIAL_REPORTS);
  const [notifications, setNotifications] = useState<AppNotification[]>(
    INITIAL_NOTIFICATIONS,
  );

  const [studentTab, setStudentTab] = useState<StudentTab>("beranda");
  const [adminTab, setAdminTab] = useState<AdminTab>("laporan");
  const [selectedCategory, setSelectedCategory] = useState<string>("Semua");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [adminFilter, setAdminFilter] =
    useState<(typeof ADMIN_FILTERS)[number]>("Perlu Tindakan");
  const [onlyMyReports, setOnlyMyReports] = useState<boolean>(false);

  const [selectedReportId, setSelectedReportId] = useState<string>(
    INITIAL_REPORTS[0].id,
  );
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Modal / Info sheet
  const [infoModal, setInfoModal] = useState<{
    visible: boolean;
    title: string;
    body: string;
  }>({ visible: false, title: "", body: "" });
  const [editProfileModal, setEditProfileModal] = useState(false);
  const [draftName, setDraftName] = useState("");
  const [draftSub, setDraftSub] = useState("");

  // State form Buat Laporan (Mahasiswa)
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("AC & Listrik");
  const [facilityName, setFacilityName] = useState("");
  const [location, setLocation] = useState("");
  const [conditionRating, setConditionRating] = useState<number>(2);
  const [description, setDescription] = useState("");
  const [damagePhotoUrl, setDamagePhotoUrl] = useState<string | undefined>(
    undefined,
  );
  const [isAnonymous, setIsAnonymous] = useState<boolean>(false);

  // State form Tindak Lanjut (Admin)
  const [adminStatus, setAdminStatus] = useState<ReportStatus>("Dalam Proses");
  const [adminReply, setAdminReply] = useState("");
  const [repairPhotoUrl, setRepairPhotoUrl] = useState<string | undefined>(
    undefined,
  );

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2600);
  };

  const selectedReport = useMemo(
    () => reports.find((r) => r.id === selectedReportId) ?? reports[0],
    [reports, selectedReportId],
  );

  const filteredStudentReports = useMemo(() => {
    return reports.filter((item) => {
      const matchCat =
        selectedCategory === "Semua" ||
        item.category.toLowerCase().includes(selectedCategory.toLowerCase());
      const q = searchQuery.trim().toLowerCase();
      const matchQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q) ||
        item.ticketId.toLowerCase().includes(q);
      const matchMine = !onlyMyReports || item.reporterName === studentName;
      return matchCat && matchQuery && matchMine;
    });
  }, [reports, selectedCategory, searchQuery, onlyMyReports, studentName]);

  const filteredAdminReports = useMemo(() => {
    return reports.filter((item) => {
      if (adminFilter === "Semua") return true;
      if (adminFilter === "Perlu Tindakan") {
        return (
          item.status === "Menunggu Verifikasi" ||
          item.status === "Diverifikasi"
        );
      }
      if (adminFilter === "Diproses") {
        return (
          item.status === "Dalam Proses" || item.status === "Sedang Diperbaiki"
        );
      }
      return item.status === "Selesai";
    });
  }, [reports, adminFilter]);

  const relatedReports = useMemo(() => {
    if (!selectedReport) return [];
    return reports.filter(
      (r) =>
        r.facilityName.toLowerCase() ===
          selectedReport.facilityName.toLowerCase() ||
        r.location.toLowerCase() === selectedReport.location.toLowerCase(),
    );
  }, [reports, selectedReport]);

  const statsSummary = useMemo(() => {
    const masuk = reports.filter(
      (r) => r.status === "Menunggu Verifikasi" || r.status === "Diverifikasi",
    ).length;
    const diproses = reports.filter(
      (r) => r.status === "Dalam Proses" || r.status === "Sedang Diperbaiki",
    ).length;
    const selesai = reports.filter((r) => r.status === "Selesai").length;
    return {
      masuk: 10 + masuk,
      diproses: 6 + diproses,
      selesai: 43 + selesai,
      total: 59 + reports.length,
    };
  }, [reports]);

  const handleLoginSubmit = () => {
    if (authMode === "signup" && authFullName.trim()) {
      setStudentName(authFullName.trim());
    }
    if (authEmail.trim()) {
      if (role === "mahasiswa") {
        setStudentEmail(authEmail.trim());
      } else {
        setAdminEmail(authEmail.trim());
      }
    }
    setIsAuthenticated(true);
    if (role === "mahasiswa") {
      setStudentTab("beranda");
    } else {
      setAdminTab("laporan");
    }
    showToast(
      role === "mahasiswa"
        ? `Masuk sebagai ${authFullName.trim() || studentName}`
        : `Masuk ke Panel Pengelola`,
    );
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setAuthMode("signin");
    setAuthPassword("");
    showToast("Anda telah keluar dari akun");
  };

  const openCreateFormWithDefaults = (
    presetFacility = "",
    presetLocation = "",
    presetCategory = "AC & Listrik",
  ) => {
    setTitle("");
    setFacilityName(presetFacility);
    setLocation(presetLocation);
    setCategory(presetCategory);
    setConditionRating(2);
    setDescription("");
    setDamagePhotoUrl(undefined);
    setIsAnonymous(defaultAnonymous);
    setStudentTab("buat");
  };

  const pickImage = async (target: "damage" | "repair") => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      quality: 0.7,
    });
    if (!result.canceled && result.assets[0]?.uri) {
      if (target === "damage") {
        setDamagePhotoUrl(result.assets[0].uri);
        showToast("Foto kerusakan terlampir");
      } else {
        setRepairPhotoUrl(result.assets[0].uri);
        showToast("Foto bukti perbaikan terlampir");
      }
    }
  };

  const handleCreateReport = () => {
    if (!title.trim() || !location.trim()) {
      showToast("Isi judul dan lokasi fasilitas terlebih dahulu");
      return;
    }

    const nextNum = 2418 + reports.length + 1;
    const newId = `rep-${nextNum}`;
    const newTicket = `#RS-${nextNum}`;
    const nowLabel = "Baru saja";

    const created: ReportItem = {
      id: newId,
      ticketId: newTicket,
      title: title.trim(),
      category,
      facilityName: facilityName.trim() || title.trim(),
      location: location.trim(),
      conditionRating,
      description:
        description.trim() || "Perlu pengecekan fasilitas oleh tim pengelola.",
      damagePhotoUrl,
      repairPhotoUrl: undefined,
      status: "Menunggu Verifikasi",
      upvotes: 1,
      isAnonymous,
      reporterName: isAnonymous ? "Anonim" : studentName,
      createdAt: nowLabel,
      trackingSteps: [
        {
          id: "1",
          label: "Laporan dikirim",
          timestamp: nowLabel,
          note: "Laporan tercatat di sistem RuangSuara.",
          completed: true,
          active: true,
        },
        {
          id: "2",
          label: "Laporan diterima pengelola",
          note: "Menunggu konfirmasi pengelola.",
          completed: false,
        },
        {
          id: "3",
          label: "Sedang diproses",
          note: "Belum diproses.",
          completed: false,
        },
        {
          id: "4",
          label: "Sedang diperbaiki",
          note: "Belum diperbaiki.",
          completed: false,
        },
        {
          id: "5",
          label: "Selesai",
          note: "Belum selesai.",
          completed: false,
        },
      ],
    };

    setReports((prev) => [created, ...prev]);

    const newNotifs: AppNotification[] = [];
    if (notifUpdates) {
      newNotifs.push({
        id: `notif-${Date.now()}-m`,
        targetRole: "mahasiswa",
        kind: "Laporan berhasil dikirim",
        title: `${created.ticketId} • ${created.title}`,
        message: "Laporan berhasil dikirim dan menunggu verifikasi pengelola.",
        timestamp: nowLabel,
        read: false,
        reportId: newId,
      });
    }
    if (notifIncoming) {
      newNotifs.push({
        id: `notif-${Date.now()}-a`,
        targetRole: "admin",
        kind: "Laporan diterima pengelola",
        title: `Laporan Baru ${created.ticketId}: ${created.title}`,
        message: `${created.location} • Foto kerusakan: ${damagePhotoUrl ? "Ada" : "Tidak ada"}`,
        timestamp: nowLabel,
        read: false,
        reportId: newId,
      });
    }
    if (newNotifs.length > 0) {
      setNotifications((prev) => [...newNotifs, ...prev]);
    }

    setSelectedReportId(newId);
    setStudentTab("detail");
    showToast(`Laporan ${newTicket} berhasil dikirim`);
  };

  const handleUpvote = (reportId: string) => {
    setReports((prev) =>
      prev.map((item) => {
        if (item.id !== reportId) return item;
        const nextCount = item.upvotes + 1;
        if (notifHighPriority && nextCount >= 15 && item.upvotes < 15) {
          setNotifications((nPrev) => [
            {
              id: `notif-${Date.now()}-prio`,
              targetRole: "admin",
              kind: "Status laporan berubah",
              title: `Prioritas Tinggi ${item.ticketId} (${nextCount} dukungan)`,
              message: `${item.title} di ${item.location} mencapai ≥15 dukungan.`,
              timestamp: "Baru saja",
              read: false,
              reportId: item.id,
            },
            ...nPrev,
          ]);
        }
        return { ...item, upvotes: nextCount };
      }),
    );
    showToast("Dukungan laporan ditambahkan");
  };

  const openAdminFollowUp = (item: ReportItem) => {
    setSelectedReportId(item.id);
    setAdminStatus(item.status);
    setAdminReply(item.adminReply ?? "");
    setRepairPhotoUrl(item.repairPhotoUrl);
    setAdminTab("tindak_lanjut");
  };

  const handleSaveFollowUp = () => {
    if (!selectedReport) return;
    const nowLabel = "Baru saja";

    const stepIndexMap: Record<ReportStatus, number> = {
      "Menunggu Verifikasi": 0,
      Diverifikasi: 1,
      "Dalam Proses": 2,
      "Sedang Diperbaiki": 3,
      Selesai: 4,
      Ditolak: 1,
    };
    const activeIdx = stepIndexMap[adminStatus];

    setReports((prev) =>
      prev.map((item) => {
        if (item.id !== selectedReport.id) return item;
        const updatedSteps: TrackingStep[] = item.trackingSteps.map(
          (st, idx) => ({
            ...st,
            completed: adminStatus !== "Ditolak" && idx <= activeIdx,
            active: idx === activeIdx,
            timestamp:
              idx <= activeIdx && !st.timestamp ? nowLabel : st.timestamp,
          }),
        );
        return {
          ...item,
          status: adminStatus,
          assignedAdmin: adminName,
          adminReply: adminReply.trim() || item.adminReply,
          repairPhotoUrl: repairPhotoUrl ?? item.repairPhotoUrl,
          trackingSteps: updatedSteps,
        };
      }),
    );

    if (notifUpdates) {
      const notifKind =
        adminStatus === "Selesai"
          ? "Laporan selesai diperbaiki"
          : adminStatus === "Dalam Proses"
            ? "Laporan sedang diproses"
            : "Status laporan berubah";

      setNotifications((prev) => [
        {
          id: `notif-${Date.now()}-upd`,
          targetRole: "mahasiswa",
          kind: notifKind,
          title: `Status ${selectedReport.ticketId} diperbarui menjadi ${adminStatus}`,
          message:
            adminReply.trim() ||
            "Pengelola memperbarui status penanganan laporan.",
          timestamp: nowLabel,
          read: false,
          reportId: selectedReport.id,
        },
        ...prev,
      ]);
    }

    setAdminTab("laporan");
    showToast(`Status ${selectedReport.ticketId} diperbarui`);
  };

  const handleOpenNotification = (notif: AppNotification) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === notif.id ? { ...n, read: true } : n)),
    );
    setSelectedReportId(notif.reportId);
    if (role === "mahasiswa") {
      setStudentTab("detail");
    } else {
      const target = reports.find((r) => r.id === notif.reportId);
      if (target) {
        openAdminFollowUp(target);
      } else {
        setAdminTab("laporan");
      }
    }
  };

  const handleMarkAllRead = () => {
    setNotifications((prev) =>
      prev.map((n) => (n.targetRole === role ? { ...n, read: true } : n)),
    );
    showToast("Semua notifikasi ditandai dibaca");
  };

  const openEditProfile = () => {
    if (role === "mahasiswa") {
      setDraftName(studentName);
      setDraftSub(studentMajor);
    } else {
      setDraftName(adminName);
      setDraftSub(adminRoleTitle);
    }
    setEditProfileModal(true);
  };

  const saveEditProfile = () => {
    if (!draftName.trim()) {
      showToast("Nama tidak boleh kosong");
      return;
    }
    if (role === "mahasiswa") {
      setStudentName(draftName.trim());
      if (draftSub.trim()) setStudentMajor(draftSub.trim());
    } else {
      setAdminName(draftName.trim());
      if (draftSub.trim()) setAdminRoleTitle(draftSub.trim());
    }
    setEditProfileModal(false);
    showToast("Profil berhasil diperbarui");
  };

  const unreadCount = notifications.filter(
    (n) => n.targetRole === role && !n.read,
  ).length;

  const myReportsCount = reports.filter(
    (r) => r.reporterName === studentName,
  ).length;
  const myResolvedCount = reports.filter(
    (r) => r.reporterName === studentName && r.status === "Selesai",
  ).length;
  const totalSupportCount = reports.reduce((acc, r) => acc + r.upvotes, 0);

  return (
    <View
      style={[styles.outerViewport, isWideScreen && styles.outerViewportWeb]}
    >
      <StatusBar barStyle="dark-content" />
      <SafeAreaView
        edges={["top", "bottom"]}
        style={[styles.deviceFrame, isWideScreen && styles.deviceFrameWeb]}
      >
        {!isAuthenticated ? (
          <View style={styles.authContainer}>
            <ScrollView contentContainerStyle={styles.authScroll}>
              <View style={styles.authTopRow}>
                <Text style={styles.brandText}>
                  ruangsuara<Text style={{ color: COLORS.primary }}>.</Text>
                </Text>
                {authMode === "signup" && (
                  <TouchableOpacity onPress={() => setAuthMode("signin")}>
                    <Text style={styles.linkGreen}>← Kembali</Text>
                  </TouchableOpacity>
                )}
              </View>

              {authMode === "signin" && (
                <View style={styles.roleSwitchFull}>
                  <TouchableOpacity
                    style={[
                      styles.roleHalfBtn,
                      role === "mahasiswa" && styles.roleBtnActive,
                    ]}
                    onPress={() => setRole("mahasiswa")}
                  >
                    <Text
                      style={[
                        styles.roleBtnText,
                        role === "mahasiswa" && styles.roleBtnTextActive,
                      ]}
                    >
                      Mahasiswa
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      styles.roleHalfBtn,
                      role === "admin" && styles.roleBtnActive,
                    ]}
                    onPress={() => setRole("admin")}
                  >
                    <Text
                      style={[
                        styles.roleBtnText,
                        role === "admin" && styles.roleBtnTextActive,
                      ]}
                    >
                      Pengelola
                    </Text>
                  </TouchableOpacity>
                </View>
              )}

              <Text style={styles.authTitle}>
                {authMode === "signup"
                  ? "Buat Akun Baru"
                  : role === "mahasiswa"
                    ? "Masuk ke RuangSuara"
                    : "Portal Pengelola Fasilitas"}
              </Text>
              <Text style={styles.authSubtitle}>
                {authMode === "signup"
                  ? "Gunakan email kampus untuk mulai menyampaikan aspirasi."
                  : role === "mahasiswa"
                    ? "Laporkan dan pantau kondisi fasilitas kampus dengan mudah."
                    : "Kelola dan perbarui status laporan fasilitas kampus secara langsung."}
              </Text>

              {authMode === "signup" && (
                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>Nama Lengkap</Text>
                  <TextInput
                    style={styles.authInput}
                    placeholder="Masukkan nama lengkap"
                    value={authFullName}
                    onChangeText={setAuthFullName}
                  />
                </View>
              )}

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>
                  {role === "mahasiswa" ? "Email Kampus" : "Email Staf / Admin"}
                </Text>
                <TextInput
                  style={styles.authInput}
                  placeholder={
                    role === "mahasiswa"
                      ? "nama@student.ac.id"
                      : "sarpras@kampus.ac.id"
                  }
                  value={authEmail}
                  onChangeText={setAuthEmail}
                  autoCapitalize="none"
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Kata Sandi</Text>
                <View style={styles.passwordRow}>
                  <TextInput
                    style={styles.passwordInput}
                    placeholder={
                      authMode === "signup"
                        ? "Minimal 8 karakter"
                        : "Masukkan kata sandi"
                    }
                    secureTextEntry={!showPassword}
                    value={authPassword}
                    onChangeText={setAuthPassword}
                  />
                  <TouchableOpacity
                    onPress={() => setShowPassword((v) => !v)}
                    style={styles.eyeBtn}
                  >
                    <Ionicons
                      name={showPassword ? "eye-outline" : "eye-off-outline"}
                      size={20}
                      color={COLORS.textMuted}
                    />
                  </TouchableOpacity>
                </View>
              </View>

              {authMode === "signin" && role === "mahasiswa" && (
                <TouchableOpacity
                  style={styles.forgotWrap}
                  onPress={() =>
                    setInfoModal({
                      visible: true,
                      title: "Pemulihan Kata Sandi",
                      body: "Silakan gunakan email kampus aktif untuk mengatur ulang kata sandi atau langsung klik Masuk untuk mencoba demo.",
                    })
                  }
                >
                  <Text style={styles.linkGreen}>Lupa kata sandi?</Text>
                </TouchableOpacity>
              )}

              <TouchableOpacity
                style={styles.authPrimaryBtn}
                onPress={handleLoginSubmit}
              >
                <Text style={styles.primaryBtnText}>
                  {authMode === "signup"
                    ? "Daftar Sekarang"
                    : role === "mahasiswa"
                      ? "Masuk"
                      : "Masuk ke Dashboard Admin"}
                </Text>
              </TouchableOpacity>

              {authMode === "signup" ? (
                <>
                  <Text style={styles.authFootnote}>
                    Dengan mendaftar, kamu menyetujui Panduan & Privasi
                    RuangSuara.
                  </Text>
                  <TouchableOpacity
                    style={styles.bottomAuthLink}
                    onPress={() => setAuthMode("signin")}
                  >
                    <Text style={styles.cardMeta}>
                      Sudah punya akun?{" "}
                      <Text style={styles.linkGreen}>Masuk</Text>
                    </Text>
                  </TouchableOpacity>
                </>
              ) : (
                role === "mahasiswa" && (
                  <TouchableOpacity
                    style={styles.bottomAuthLink}
                    onPress={() => setAuthMode("signup")}
                  >
                    <Text style={styles.cardMeta}>
                      Belum punya akun?{" "}
                      <Text style={styles.linkGreen}>Daftar sekarang</Text>
                    </Text>
                  </TouchableOpacity>
                )
              )}
            </ScrollView>
          </View>
        ) : (
          <View style={styles.safeArea}>
            {/* Header Utama: Tombol Notifikasi di Pojok Kanan Atas */}
            <View style={styles.topHeader}>
              <View>
                <Text style={styles.brandText}>
                  ruangsuara<Text style={{ color: COLORS.primary }}>.</Text>
                </Text>
                <Text style={styles.subBrand}>
                  {role === "mahasiswa"
                    ? `Halo, ${studentName}`
                    : "Panel Pengelola"}
                </Text>
              </View>

              <View style={styles.headerRight}>
                <TouchableOpacity
                  style={styles.bellBtn}
                  onPress={() =>
                    role === "mahasiswa"
                      ? setStudentTab("notifikasi")
                      : setAdminTab("notifikasi")
                  }
                >
                  <Ionicons
                    name="notifications-outline"
                    size={20}
                    color={COLORS.textMain}
                  />
                  {unreadCount > 0 && <View style={styles.bellUnreadDot} />}
                </TouchableOpacity>
              </View>
            </View>

            {toastMsg && (
              <View style={styles.toast}>
                <Text style={styles.toastText}>{toastMsg}</Text>
              </View>
            )}

            {/* Konten Utama */}
            <ScrollView contentContainerStyle={styles.scrollContent}>
              {role === "mahasiswa" ? (
                <>
                  {/* Beranda Mahasiswa */}
                  {studentTab === "beranda" && (
                    <View style={styles.stack}>
                      <Text style={styles.pageTitle}>Fasilitas Kampus</Text>

                      <View style={styles.heroCard}>
                        <Text style={styles.heroTitle}>
                          Ada fasilitas rusak?
                        </Text>
                        <Text style={styles.heroSub}>
                          Bantu kampus jadi lebih nyaman.
                        </Text>
                        <TouchableOpacity
                          style={styles.heroBtn}
                          onPress={() => openCreateFormWithDefaults()}
                        >
                          <Text style={styles.heroBtnText}>+ Buat Laporan</Text>
                        </TouchableOpacity>
                      </View>

                      <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.chipRow}
                      >
                        {FILTER_CHIPS.map((chip) => (
                          <TouchableOpacity
                            key={chip}
                            style={[
                              styles.filterChip,
                              selectedCategory === chip &&
                                styles.filterChipActive,
                            ]}
                            onPress={() => setSelectedCategory(chip)}
                          >
                            <Text
                              style={[
                                styles.filterChipText,
                                selectedCategory === chip &&
                                  styles.filterChipTextActive,
                              ]}
                            >
                              {chip}
                            </Text>
                          </TouchableOpacity>
                        ))}
                      </ScrollView>

                      <View style={styles.cardTopRow}>
                        <Text style={styles.sectionTitle}>
                          {onlyMyReports ? "Laporan Saya" : "Laporan Terbaru"}
                        </Text>
                        <TouchableOpacity
                          onPress={() => {
                            setOnlyMyReports(false);
                            setStudentTab("jelajahi");
                          }}
                        >
                          <Text style={styles.linkGreen}>Lihat semua</Text>
                        </TouchableOpacity>
                      </View>

                      {filteredStudentReports.map((item) => (
                        <TouchableOpacity
                          key={item.id}
                          style={styles.card}
                          onPress={() => {
                            setSelectedReportId(item.id);
                            setStudentTab("detail");
                          }}
                        >
                          <View style={styles.cardTopRow}>
                            <Text style={styles.tagText}>{item.category}</Text>
                            <Text style={styles.statusPill}>{item.status}</Text>
                          </View>
                          <Text style={styles.cardTitle}>{item.title}</Text>
                          <View style={styles.cardFooterMeta}>
                            <Text style={styles.cardMeta}>{item.location}</Text>
                            <TouchableOpacity
                              onPress={() => handleUpvote(item.id)}
                            >
                              <Text style={styles.upvoteText}>
                                ▲ {item.upvotes}
                              </Text>
                            </TouchableOpacity>
                          </View>
                        </TouchableOpacity>
                      ))}
                    </View>
                  )}

                  {/* Jelajahi */}
                  {studentTab === "jelajahi" && (
                    <View style={styles.stack}>
                      <Text style={styles.pageTitle}>Jelajahi Fasilitas</Text>
                      <TextInput
                        style={styles.input}
                        placeholder="Cari judul, lokasi, atau nomor tiket (#RS-...)"
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                      />
                      {filteredStudentReports.map((item) => (
                        <View key={item.id} style={styles.card}>
                          <View style={styles.cardTopRow}>
                            <Text style={styles.ticketText}>
                              {item.ticketId} • {item.category}
                            </Text>
                            <Text style={styles.statusPill}>{item.status}</Text>
                          </View>
                          <Text style={styles.cardTitle}>
                            {item.facilityName}
                          </Text>
                          <Text style={styles.cardMeta}>{item.location}</Text>
                          <View style={styles.cardBottomRow}>
                            <TouchableOpacity
                              onPress={() => {
                                setSelectedReportId(item.id);
                                setStudentTab("fasilitas");
                              }}
                            >
                              <Text style={styles.linkGreen}>
                                Detail Fasilitas
                              </Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                              onPress={() => {
                                setSelectedReportId(item.id);
                                setStudentTab("detail");
                              }}
                            >
                              <Text style={styles.upvoteText}>
                                Lihat Laporan →
                              </Text>
                            </TouchableOpacity>
                          </View>
                        </View>
                      ))}
                    </View>
                  )}

                  {/* Lacak */}
                  {studentTab === "lacak" && (
                    <View style={styles.stack}>
                      <Text style={styles.pageTitle}>Lacak Status Laporan</Text>
                      {reports.map((item) => (
                        <TouchableOpacity
                          key={item.id}
                          style={styles.card}
                          onPress={() => {
                            setSelectedReportId(item.id);
                            setStudentTab("tracking");
                          }}
                        >
                          <View style={styles.cardTopRow}>
                            <Text style={styles.ticketText}>
                              {item.ticketId}
                            </Text>
                            <Text style={styles.statusPill}>{item.status}</Text>
                          </View>
                          <Text style={styles.cardTitle}>{item.title}</Text>
                          <Text style={styles.cardMeta}>
                            {item.location} • Ketuk untuk lihat 5 tahap timeline
                            →
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  )}

                  {/* Buat Laporan */}
                  {studentTab === "buat" && (
                    <View style={styles.card}>
                      <View style={styles.cardTopRow}>
                        <TouchableOpacity
                          onPress={() => setStudentTab("beranda")}
                        >
                          <Text style={styles.linkGreen}>← Kembali</Text>
                        </TouchableOpacity>
                        <Text style={styles.sectionTitle}>Buat Laporan</Text>
                        <View style={{ width: 52 }} />
                      </View>

                      <Text style={styles.label}>Kategori</Text>
                      <View style={styles.statusWrap}>
                        {FORM_CATEGORIES.map((cat) => (
                          <TouchableOpacity
                            key={cat}
                            style={[
                              styles.statusChoice,
                              category === cat && styles.statusChoiceActive,
                            ]}
                            onPress={() => setCategory(cat)}
                          >
                            <Text
                              style={[
                                styles.statusChoiceText,
                                category === cat &&
                                  styles.statusChoiceTextActive,
                              ]}
                            >
                              {cat}
                            </Text>
                          </TouchableOpacity>
                        ))}
                      </View>

                      <Text style={styles.label}>Judul Laporan</Text>
                      <TextInput
                        style={styles.input}
                        placeholder="Contoh: AC Ruang 402 tidak dingin"
                        value={title}
                        onChangeText={setTitle}
                      />

                      <Text style={styles.label}>Nama Fasilitas</Text>
                      <TextInput
                        style={styles.input}
                        placeholder="Contoh: AC Split Ruang 402"
                        value={facilityName}
                        onChangeText={setFacilityName}
                      />

                      <Text style={styles.label}>Lokasi Gedung & Ruang</Text>
                      <TextInput
                        style={styles.input}
                        placeholder="Contoh: GKB II, Lantai 4, R. 402"
                        value={location}
                        onChangeText={setLocation}
                      />

                      <Text style={styles.label}>Kondisi Fasilitas (1–5)</Text>
                      <View style={styles.ratingRow}>
                        {[1, 2, 3, 4, 5].map((num) => (
                          <TouchableOpacity
                            key={num}
                            style={[
                              styles.ratingBox,
                              conditionRating === num && styles.ratingBoxActive,
                            ]}
                            onPress={() => setConditionRating(num)}
                          >
                            <Text
                              style={[
                                styles.ratingText,
                                conditionRating === num &&
                                  styles.ratingTextActive,
                              ]}
                            >
                              {num}
                            </Text>
                          </TouchableOpacity>
                        ))}
                      </View>
                      <Text style={styles.cardMeta}>
                        1 = Sangat Rusak • 5 = Baik
                      </Text>

                      <Text style={styles.label}>Deskripsi Singkat</Text>
                      <TextInput
                        style={[styles.input, { height: 92 }]}
                        placeholder="Jelaskan kondisi fasilitas secara singkat..."
                        multiline
                        value={description}
                        onChangeText={setDescription}
                      />

                      <TouchableOpacity
                        style={styles.uploadBox}
                        onPress={() => pickImage("damage")}
                      >
                        <Ionicons
                          name="camera-outline"
                          size={20}
                          color={COLORS.primary}
                        />
                        <Text style={styles.uploadText}>
                          {damagePhotoUrl
                            ? "Foto kerusakan terpasang (Ganti)"
                            : "Tambahkan foto bukti (Opsional)"}
                        </Text>
                      </TouchableOpacity>
                      {damagePhotoUrl && (
                        <Image
                          source={{ uri: damagePhotoUrl }}
                          style={styles.previewImg}
                        />
                      )}

                      <View style={styles.switchRow}>
                        <Text style={styles.valueText}>
                          Kirim sebagai anonim
                        </Text>
                        <Switch
                          value={isAnonymous}
                          onValueChange={setIsAnonymous}
                          trackColor={{
                            false: COLORS.border,
                            true: COLORS.primary,
                          }}
                          thumbColor={COLORS.white}
                        />
                      </View>

                      <TouchableOpacity
                        style={styles.primaryBtn}
                        onPress={handleCreateReport}
                      >
                        <Text style={styles.primaryBtnText}>Kirim Laporan</Text>
                      </TouchableOpacity>
                    </View>
                  )}

                  {/* A. Detail Laporan */}
                  {studentTab === "detail" && selectedReport && (
                    <View style={styles.stack}>
                      <View style={styles.card}>
                        <View style={styles.cardTopRow}>
                          <TouchableOpacity
                            onPress={() => setStudentTab("beranda")}
                          >
                            <Text style={styles.linkGreen}>
                              ← Detail Laporan
                            </Text>
                          </TouchableOpacity>
                          <Text style={styles.ticketBadge}>
                            {selectedReport.ticketId}
                          </Text>
                        </View>

                        <View style={styles.cardTopRow}>
                          <Text style={styles.statusPill}>
                            {selectedReport.status}
                          </Text>
                          <Text style={styles.cardMeta}>
                            {selectedReport.createdAt}
                          </Text>
                        </View>

                        <Text style={styles.detailTitle}>
                          {selectedReport.title}
                        </Text>

                        <Text style={styles.label}>Kategori & Fasilitas</Text>
                        <Text style={styles.valueText}>
                          {selectedReport.category} •{" "}
                          {selectedReport.facilityName}
                        </Text>

                        <Text style={styles.label}>
                          Lokasi Gedung & Ruangan
                        </Text>
                        <Text style={styles.valueText}>
                          {selectedReport.location}
                        </Text>

                        <Text style={styles.label}>Pelapor</Text>
                        <Text style={styles.valueText}>
                          {selectedReport.isAnonymous
                            ? "Anonim"
                            : selectedReport.reporterName}
                        </Text>

                        <Text style={styles.label}>Deskripsi Kerusakan</Text>
                        <Text style={styles.valueText}>
                          {selectedReport.description}
                        </Text>

                        <Text style={styles.label}>Foto Kerusakan</Text>
                        {selectedReport.damagePhotoUrl ? (
                          <Image
                            source={{ uri: selectedReport.damagePhotoUrl }}
                            style={styles.previewImg}
                          />
                        ) : (
                          <View style={styles.placeholder16x9}>
                            <Ionicons
                              name="image-outline"
                              size={28}
                              color={COLORS.textMuted}
                            />
                            <Text style={styles.mutedNote}>
                              Tidak ada foto kerusakan dilampirkan
                            </Text>
                          </View>
                        )}

                        <Text style={styles.label}>Pengelola Menangani</Text>
                        <Text style={styles.valueText}>
                          {selectedReport.assignedAdmin ?? "Belum ditugaskan"}
                        </Text>
                        {selectedReport.adminReply ? (
                          <Text style={styles.replyBox}>
                            {selectedReport.adminReply}
                          </Text>
                        ) : null}

                        {selectedReport.repairPhotoUrl && (
                          <>
                            <Text style={styles.label}>
                              Foto Bukti Perbaikan (Admin)
                            </Text>
                            <Image
                              source={{ uri: selectedReport.repairPhotoUrl }}
                              style={styles.previewImg}
                            />
                          </>
                        )}

                        <View style={styles.cardBottomRow}>
                          <TouchableOpacity
                            onPress={() => setStudentTab("fasilitas")}
                          >
                            <Text style={styles.linkGreen}>
                              Lihat Detail Fasilitas
                            </Text>
                          </TouchableOpacity>
                          <TouchableOpacity
                            onPress={() => setStudentTab("tracking")}
                          >
                            <Text style={styles.upvoteText}>
                              Tracking Status (5 Tahap) →
                            </Text>
                          </TouchableOpacity>
                        </View>
                      </View>

                      <TouchableOpacity
                        style={styles.outlineGreenBtn}
                        onPress={() => handleUpvote(selectedReport.id)}
                      >
                        <Text style={styles.outlineGreenBtnText}>
                          ▲ Dukung Laporan Ini ({selectedReport.upvotes})
                        </Text>
                      </TouchableOpacity>
                    </View>
                  )}

                  {/* B. Tracking Status Laporan */}
                  {studentTab === "tracking" && selectedReport && (
                    <View style={styles.card}>
                      <View style={styles.cardTopRow}>
                        <TouchableOpacity
                          onPress={() => setStudentTab("detail")}
                        >
                          <Text style={styles.linkGreen}>← Detail</Text>
                        </TouchableOpacity>
                        <Text style={styles.ticketBadge}>
                          {selectedReport.ticketId}
                        </Text>
                      </View>

                      <Text style={styles.sectionTitle}>
                        Tracking Status Laporan
                      </Text>
                      <Text style={styles.cardMeta}>
                        {selectedReport.title}
                      </Text>

                      {selectedReport.trackingSteps.map((st, idx) => (
                        <View key={st.id} style={styles.stepRow}>
                          <Ionicons
                            name={
                              st.completed
                                ? "checkmark-circle"
                                : st.active
                                  ? "radio-button-on"
                                  : "ellipse-outline"
                            }
                            size={22}
                            color={
                              st.completed
                                ? COLORS.primary
                                : st.active
                                  ? COLORS.amber
                                  : COLORS.textMuted
                            }
                          />
                          <View style={{ flex: 1 }}>
                            <Text
                              style={[
                                styles.stepTitle,
                                !st.completed && !st.active && styles.mutedNote,
                              ]}
                            >
                              {idx + 1}. {st.label}
                            </Text>
                            <Text style={styles.cardMeta}>
                              {st.timestamp ?? "Belum dijadwalkan"} • {st.note}
                            </Text>
                          </View>
                        </View>
                      ))}
                    </View>
                  )}

                  {/* C. Detail Fasilitas */}
                  {studentTab === "fasilitas" && selectedReport && (
                    <View style={styles.card}>
                      <TouchableOpacity
                        onPress={() => setStudentTab("beranda")}
                      >
                        <Text style={styles.linkGreen}>← Detail Fasilitas</Text>
                      </TouchableOpacity>

                      <View style={styles.placeholder16x9}>
                        <Ionicons
                          name="business-outline"
                          size={28}
                          color={COLORS.primary}
                        />
                        <Text style={styles.cardMeta}>
                          {selectedReport.facilityName}
                        </Text>
                      </View>

                      <Text style={styles.sectionTitle}>
                        {selectedReport.facilityName}
                      </Text>
                      <Text style={styles.tagText}>
                        {selectedReport.category}
                      </Text>

                      <Text style={styles.label}>Lokasi Gedung & Ruangan</Text>
                      <Text style={styles.valueText}>
                        {selectedReport.location}
                      </Text>

                      <Text style={styles.label}>Kondisi Fasilitas</Text>
                      <Text style={styles.valueText}>
                        Skor {selectedReport.conditionRating}/5 • Status
                        terkini: {selectedReport.status}
                      </Text>

                      <Text style={styles.label}>Informasi Singkat</Text>
                      <Text style={styles.valueText}>
                        Fasilitas kampus yang dipantau bersama oleh mahasiswa
                        dan tim sarana prasarana.
                      </Text>

                      <Text style={styles.label}>
                        Daftar Laporan Terkait Fasilitas
                      </Text>
                      {relatedReports.length > 0 ? (
                        relatedReports.map((rel) => (
                          <TouchableOpacity
                            key={rel.id}
                            style={styles.relatedItem}
                            onPress={() => {
                              setSelectedReportId(rel.id);
                              setStudentTab("detail");
                            }}
                          >
                            <View style={styles.cardTopRow}>
                              <Text style={styles.ticketText}>
                                {rel.ticketId} • {rel.createdAt}
                              </Text>
                              <Text style={styles.statusPill}>
                                {rel.status}
                              </Text>
                            </View>
                            <Text style={styles.valueText}>{rel.title}</Text>
                          </TouchableOpacity>
                        ))
                      ) : (
                        <Text style={styles.mutedNote}>
                          Belum ada laporan lain untuk fasilitas ini.
                        </Text>
                      )}

                      <TouchableOpacity
                        style={styles.primaryBtn}
                        onPress={() =>
                          openCreateFormWithDefaults(
                            selectedReport.facilityName,
                            selectedReport.location,
                            selectedReport.category,
                          )
                        }
                      >
                        <Text style={styles.primaryBtnText}>Buat Laporan</Text>
                      </TouchableOpacity>
                    </View>
                  )}

                  {/* D. Notifikasi Mahasiswa */}
                  {studentTab === "notifikasi" && (
                    <View style={styles.stack}>
                      <View style={styles.cardTopRow}>
                        <TouchableOpacity
                          onPress={() => setStudentTab("beranda")}
                        >
                          <Text style={styles.linkGreen}>← Notifikasi</Text>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={handleMarkAllRead}>
                          <Text style={styles.linkGreen}>
                            Tandai semua dibaca
                          </Text>
                        </TouchableOpacity>
                      </View>

                      {notifications
                        .filter((n) => n.targetRole === "mahasiswa")
                        .map((n) => (
                          <TouchableOpacity
                            key={n.id}
                            style={[styles.card, !n.read && styles.unreadCard]}
                            onPress={() => handleOpenNotification(n)}
                          >
                            <View style={styles.cardTopRow}>
                              <View style={styles.notifTitleRow}>
                                {!n.read && <View style={styles.greenDot} />}
                                <Text style={styles.ticketText}>{n.kind}</Text>
                              </View>
                              <Text style={styles.cardMeta}>{n.timestamp}</Text>
                            </View>
                            <Text style={styles.cardTitle}>{n.title}</Text>
                            <Text style={styles.cardMeta}>{n.message}</Text>
                          </TouchableOpacity>
                        ))}
                    </View>
                  )}

                  {/* Profil Mahasiswa */}
                  {studentTab === "profil" && (
                    <View style={styles.stack}>
                      <Text style={styles.pageTitle}>Profil Mahasiswa</Text>

                      <View style={styles.card}>
                        <View style={styles.profileHeaderRow}>
                          <View style={styles.avatarCircle}>
                            <Text style={styles.avatarText}>
                              {studentName
                                .split(" ")
                                .slice(0, 2)
                                .map((p) => p[0])
                                .join("")
                                .toUpperCase() || "IH"}
                            </Text>
                          </View>
                          <View style={{ flex: 1 }}>
                            <Text style={styles.cardTitle}>{studentName}</Text>
                            <Text style={styles.cardMeta}>{studentMajor}</Text>
                            <Text style={styles.cardMeta}>{studentEmail}</Text>
                          </View>
                        </View>

                        <View style={styles.miniStatRow}>
                          <View style={styles.miniStatBox}>
                            <Text style={styles.miniStatNum}>
                              {myReportsCount}
                            </Text>
                            <Text style={styles.cardMeta}>Laporan Saya</Text>
                          </View>
                          <View style={styles.miniStatBox}>
                            <Text style={styles.miniStatNum}>
                              {myResolvedCount}
                            </Text>
                            <Text style={styles.cardMeta}>Selesai</Text>
                          </View>
                          <View style={styles.miniStatBox}>
                            <Text style={styles.miniStatNum}>
                              {totalSupportCount}
                            </Text>
                            <Text style={styles.cardMeta}>Dukungan</Text>
                          </View>
                        </View>
                      </View>

                      <View style={styles.card}>
                        <TouchableOpacity
                          style={styles.menuRow}
                          onPress={openEditProfile}
                        >
                          <Text style={styles.valueText}>Edit Profil</Text>
                          <Ionicons
                            name="chevron-forward"
                            size={18}
                            color={COLORS.textMuted}
                          />
                        </TouchableOpacity>

                        <View style={styles.divider} />

                        <TouchableOpacity
                          style={styles.menuRow}
                          onPress={() => {
                            setOnlyMyReports(true);
                            setStudentTab("beranda");
                          }}
                        >
                          <Text style={styles.valueText}>
                            Riwayat Laporan Saya
                          </Text>
                          <Ionicons
                            name="chevron-forward"
                            size={18}
                            color={COLORS.textMuted}
                          />
                        </TouchableOpacity>

                        <View style={styles.divider} />

                        <View style={styles.menuRow}>
                          <Text style={styles.valueText}>
                            Notifikasi Pembaruan
                          </Text>
                          <Switch
                            value={notifUpdates}
                            onValueChange={setNotifUpdates}
                            trackColor={{
                              false: COLORS.border,
                              true: COLORS.primary,
                            }}
                            thumbColor={COLORS.white}
                          />
                        </View>

                        <View style={styles.divider} />

                        <View style={styles.menuRow}>
                          <Text style={styles.valueText}>
                            Kirim Anonim Secara Default
                          </Text>
                          <Switch
                            value={defaultAnonymous}
                            onValueChange={setDefaultAnonymous}
                            trackColor={{
                              false: COLORS.border,
                              true: COLORS.primary,
                            }}
                            thumbColor={COLORS.white}
                          />
                        </View>

                        <View style={styles.divider} />

                        <TouchableOpacity
                          style={styles.menuRow}
                          onPress={() =>
                            setInfoModal({
                              visible: true,
                              title: "Panduan & Bantuan",
                              body: "Sertakan lokasi gedung, lantai, dan nomor ruangan yang jelas agar laporan lebih cepat ditindaklanjuti.",
                            })
                          }
                        >
                          <Text style={styles.valueText}>
                            Panduan & Bantuan
                          </Text>
                          <Ionicons
                            name="chevron-forward"
                            size={18}
                            color={COLORS.textMuted}
                          />
                        </TouchableOpacity>
                      </View>

                      <TouchableOpacity
                        style={styles.logoutBtn}
                        onPress={handleLogout}
                      >
                        <Text style={styles.logoutBtnText}>
                          Keluar Akun (Logout)
                        </Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </>
              ) : (
                <>
                  {/* Admin: Daftar Laporan */}
                  {adminTab === "laporan" && (
                    <View style={styles.stack}>
                      <Text style={styles.pageTitle}>Daftar Laporan</Text>

                      <View style={styles.statGrid3}>
                        <View style={styles.statCard}>
                          <Text style={styles.statNum}>
                            {statsSummary.masuk}
                          </Text>
                          <Text style={styles.cardMeta}>Masuk</Text>
                        </View>
                        <View style={styles.statCard}>
                          <Text
                            style={[styles.statNum, { color: COLORS.amber }]}
                          >
                            {statsSummary.diproses}
                          </Text>
                          <Text style={styles.cardMeta}>Diproses</Text>
                        </View>
                        <View style={styles.statCard}>
                          <Text
                            style={[styles.statNum, { color: COLORS.primary }]}
                          >
                            {statsSummary.selesai}
                          </Text>
                          <Text style={styles.cardMeta}>Selesai</Text>
                        </View>
                      </View>

                      <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.chipRow}
                      >
                        {ADMIN_FILTERS.map((flt) => (
                          <TouchableOpacity
                            key={flt}
                            style={[
                              styles.filterChip,
                              adminFilter === flt && styles.filterChipActive,
                            ]}
                            onPress={() => setAdminFilter(flt)}
                          >
                            <Text
                              style={[
                                styles.filterChipText,
                                adminFilter === flt &&
                                  styles.filterChipTextActive,
                              ]}
                            >
                              {flt}
                            </Text>
                          </TouchableOpacity>
                        ))}
                      </ScrollView>

                      {filteredAdminReports.map((item) => (
                        <View key={item.id} style={styles.card}>
                          <View style={styles.cardTopRow}>
                            <Text style={styles.ticketText}>
                              {item.ticketId}
                            </Text>
                            <Text style={styles.statusPill}>
                              {item.upvotes >= 15 ? "Prioritas" : "Baru"} • ▲{" "}
                              {item.upvotes}
                            </Text>
                          </View>
                          <Text style={styles.cardTitle}>{item.title}</Text>
                          <Text style={styles.cardMeta}>
                            {item.location} • Pelapor:{" "}
                            {item.isAnonymous ? "Anonim" : item.reporterName}
                          </Text>

                          {item.damagePhotoUrl ? (
                            <View style={{ marginTop: 6 }}>
                              <Text style={styles.label}>
                                Foto Bukti Kerusakan (dari Mahasiswa)
                              </Text>
                              <Image
                                source={{ uri: item.damagePhotoUrl }}
                                style={styles.previewImg}
                              />
                            </View>
                          ) : (
                            <Text style={styles.mutedNote}>
                              Tidak ada foto bukti kerusakan dari mahasiswa.
                            </Text>
                          )}

                          <View style={styles.cardBottomRow}>
                            <Text style={styles.cardMeta}>{item.status}</Text>
                            <TouchableOpacity
                              onPress={() => openAdminFollowUp(item)}
                            >
                              <Text style={styles.linkGreen}>
                                Tindak lanjuti →
                              </Text>
                            </TouchableOpacity>
                          </View>
                        </View>
                      ))}
                    </View>
                  )}

                  {/* Admin: Tindak Lanjuti Laporan */}
                  {adminTab === "tindak_lanjut" && selectedReport && (
                    <View style={styles.card}>
                      <View style={styles.cardTopRow}>
                        <TouchableOpacity
                          onPress={() => setAdminTab("laporan")}
                        >
                          <Text style={styles.linkGreen}>← Kembali</Text>
                        </TouchableOpacity>
                        <Text style={styles.ticketBadge}>
                          {selectedReport.ticketId}
                        </Text>
                      </View>

                      <View style={styles.summaryBox}>
                        <View style={styles.cardTopRow}>
                          <Text style={styles.tagText}>
                            {selectedReport.category}
                          </Text>
                          <Text style={styles.cardMeta}>
                            ▲ {selectedReport.upvotes} terdampak
                          </Text>
                        </View>
                        <Text style={styles.cardTitle}>
                          {selectedReport.title}
                        </Text>
                        <Text style={styles.cardMeta}>
                          {selectedReport.location}
                        </Text>
                        <Text style={styles.cardMeta}>
                          {selectedReport.description}
                        </Text>
                      </View>

                      <Text style={styles.label}>
                        Foto Bukti Kerusakan (dari Mahasiswa)
                      </Text>
                      {selectedReport.damagePhotoUrl ? (
                        <Image
                          source={{ uri: selectedReport.damagePhotoUrl }}
                          style={styles.previewImg}
                        />
                      ) : (
                        <View style={styles.placeholder16x9}>
                          <Ionicons
                            name="image-outline"
                            size={24}
                            color={COLORS.textMuted}
                          />
                          <Text style={styles.mutedNote}>
                            Mahasiswa tidak melampirkan foto kerusakan
                          </Text>
                        </View>
                      )}

                      <Text style={styles.label}>Ubah Status Penanganan</Text>
                      <View style={styles.statusWrap}>
                        {(
                          [
                            "Diverifikasi",
                            "Dalam Proses",
                            "Sedang Diperbaiki",
                            "Selesai",
                            "Ditolak",
                          ] as ReportStatus[]
                        ).map((st) => (
                          <TouchableOpacity
                            key={st}
                            style={[
                              styles.statusChoice,
                              adminStatus === st && styles.statusChoiceActive,
                            ]}
                            onPress={() => setAdminStatus(st)}
                          >
                            <Text
                              style={[
                                styles.statusChoiceText,
                                adminStatus === st &&
                                  styles.statusChoiceTextActive,
                              ]}
                            >
                              {st}
                            </Text>
                          </TouchableOpacity>
                        ))}
                      </View>

                      <Text style={styles.label}>
                        Tanggapan untuk Mahasiswa
                      </Text>
                      <TextInput
                        style={[styles.input, { height: 90 }]}
                        placeholder="Tulis catatan atau jadwal penanganan..."
                        multiline
                        value={adminReply}
                        onChangeText={setAdminReply}
                      />

                      <TouchableOpacity
                        style={styles.uploadBox}
                        onPress={() => pickImage("repair")}
                      >
                        <Ionicons
                          name="image-outline"
                          size={20}
                          color={COLORS.primary}
                        />
                        <Text style={styles.uploadText}>
                          {repairPhotoUrl
                            ? "Foto perbaikan terpasang (Ganti)"
                            : "Unggah foto bukti perbaikan (Opsional)"}
                        </Text>
                      </TouchableOpacity>
                      {repairPhotoUrl && (
                        <Image
                          source={{ uri: repairPhotoUrl }}
                          style={styles.previewImg}
                        />
                      )}

                      <TouchableOpacity
                        style={styles.primaryBtn}
                        onPress={handleSaveFollowUp}
                      >
                        <Text style={styles.primaryBtnText}>
                          Simpan & Kirim Update
                        </Text>
                      </TouchableOpacity>
                    </View>
                  )}

                  {/* Admin: Statistik Fasilitas */}
                  {adminTab === "statistik" && (
                    <View style={styles.stack}>
                      <View style={styles.cardTopRow}>
                        <View>
                          <Text style={styles.pageTitle}>
                            Statistik Fasilitas
                          </Text>
                          <Text style={styles.cardMeta}>
                            Ringkasan bulan November 2026
                          </Text>
                        </View>
                        <View style={styles.periodPill}>
                          <Text style={styles.cardMeta}>Bulan Ini ▾</Text>
                        </View>
                      </View>

                      <View style={styles.card}>
                        <Text style={styles.sectionTitle}>
                          Status Penanganan
                        </Text>
                        <View style={styles.statRingBox}>
                          <Text style={styles.statBigTotal}>
                            {statsSummary.total} Total
                          </Text>
                          <Text style={styles.cardMeta}>
                            Selesai ({statsSummary.selesai}) • Diproses (
                            {statsSummary.diproses}) • Masuk (
                            {statsSummary.masuk})
                          </Text>
                        </View>
                      </View>

                      <View style={styles.card}>
                        <Text style={styles.sectionTitle}>
                          Kategori Terbanyak
                        </Text>
                        {[
                          { label: "AC & Listrik", count: 24, pct: 80 },
                          { label: "Proyektor & Kelas", count: 18, pct: 60 },
                          { label: "Wi-Fi Kampus", count: 14, pct: 45 },
                          { label: "Sanitasi & Toilet", count: 9, pct: 30 },
                        ].map((row) => (
                          <View
                            key={row.label}
                            style={{ gap: 4, marginTop: 6 }}
                          >
                            <View style={styles.cardTopRow}>
                              <Text style={styles.valueText}>
                                {row.label} ({row.count})
                              </Text>
                              <Text style={styles.cardMeta}>{row.pct}%</Text>
                            </View>
                            <View style={styles.barTrack}>
                              <View
                                style={[
                                  styles.barFill,
                                  {
                                    width: `${row.pct}%`,
                                    backgroundColor:
                                      row.pct >= 60
                                        ? COLORS.primary
                                        : "#6B8F7E",
                                  },
                                ]}
                              />
                            </View>
                          </View>
                        ))}
                      </View>

                      <View style={styles.tintedCard}>
                        <Text style={styles.cardTitle}>
                          Rata-rata Waktu Perbaikan: 1,4 Hari
                        </Text>
                        <Text style={styles.cardMeta}>
                          Lebih cepat 20% dibanding bulan lalu.
                        </Text>
                      </View>
                    </View>
                  )}

                  {/* Admin: Notifikasi */}
                  {adminTab === "notifikasi" && (
                    <View style={styles.stack}>
                      <View style={styles.cardTopRow}>
                        <TouchableOpacity
                          onPress={() => setAdminTab("laporan")}
                        >
                          <Text style={styles.linkGreen}>← Notifikasi</Text>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={handleMarkAllRead}>
                          <Text style={styles.linkGreen}>
                            Tandai semua dibaca
                          </Text>
                        </TouchableOpacity>
                      </View>

                      {notifications
                        .filter((n) => n.targetRole === "admin")
                        .map((n) => (
                          <TouchableOpacity
                            key={n.id}
                            style={[styles.card, !n.read && styles.unreadCard]}
                            onPress={() => handleOpenNotification(n)}
                          >
                            <View style={styles.cardTopRow}>
                              <View style={styles.notifTitleRow}>
                                {!n.read && <View style={styles.greenDot} />}
                                <Text style={styles.ticketText}>{n.kind}</Text>
                              </View>
                              <Text style={styles.cardMeta}>{n.timestamp}</Text>
                            </View>
                            <Text style={styles.cardTitle}>{n.title}</Text>
                            <Text style={styles.cardMeta}>{n.message}</Text>
                          </TouchableOpacity>
                        ))}
                    </View>
                  )}

                  {/* Admin: Profil */}
                  {adminTab === "profil" && (
                    <View style={styles.stack}>
                      <Text style={styles.pageTitle}>Profil Pengelola</Text>

                      <View style={styles.card}>
                        <View style={styles.profileHeaderRow}>
                          <View style={styles.avatarCircle}>
                            <Text style={styles.avatarText}>SP</Text>
                          </View>
                          <View style={{ flex: 1 }}>
                            <Text style={styles.cardTitle}>{adminName}</Text>
                            <Text style={styles.cardMeta}>
                              {adminRoleTitle}
                            </Text>
                            <Text style={styles.cardMeta}>{adminEmail}</Text>
                          </View>
                        </View>

                        <View style={styles.miniStatRow}>
                          <View style={styles.miniStatBox}>
                            <Text style={styles.miniStatNum}>
                              {statsSummary.selesai + statsSummary.diproses}
                            </Text>
                            <Text style={styles.cardMeta}>
                              Laporan Ditangani
                            </Text>
                          </View>
                          <View style={styles.miniStatBox}>
                            <Text style={styles.miniStatNum}>1,4 Hari</Text>
                            <Text style={styles.cardMeta}>
                              Rata-rata Respon
                            </Text>
                          </View>
                        </View>
                      </View>

                      <View style={styles.card}>
                        <TouchableOpacity
                          style={styles.menuRow}
                          onPress={openEditProfile}
                        >
                          <Text style={styles.valueText}>
                            Edit Profil Pengelola
                          </Text>
                          <Ionicons
                            name="chevron-forward"
                            size={18}
                            color={COLORS.textMuted}
                          />
                        </TouchableOpacity>

                        <View style={styles.divider} />

                        <View style={styles.menuRow}>
                          <Text style={styles.valueText}>
                            Notifikasi Laporan Masuk
                          </Text>
                          <Switch
                            value={notifIncoming}
                            onValueChange={setNotifIncoming}
                            trackColor={{
                              false: COLORS.border,
                              true: COLORS.primary,
                            }}
                            thumbColor={COLORS.white}
                          />
                        </View>

                        <View style={styles.divider} />

                        <View style={styles.menuRow}>
                          <Text style={styles.valueText}>
                            Notifikasi Prioritas Tinggi (≥15 Dukungan)
                          </Text>
                          <Switch
                            value={notifHighPriority}
                            onValueChange={setNotifHighPriority}
                            trackColor={{
                              false: COLORS.border,
                              true: COLORS.primary,
                            }}
                            thumbColor={COLORS.white}
                          />
                        </View>

                        <View style={styles.divider} />

                        <TouchableOpacity
                          style={styles.menuRow}
                          onPress={() =>
                            setInfoModal({
                              visible: true,
                              title: "Panduan SOP Penanganan",
                              body: "Verifikasi laporan masuk, perbarui status ke Dalam Proses atau Selesai, dan lampirkan foto bukti perbaikan bila tersedia.",
                            })
                          }
                        >
                          <Text style={styles.valueText}>
                            Panduan SOP Penanganan
                          </Text>
                          <Ionicons
                            name="chevron-forward"
                            size={18}
                            color={COLORS.textMuted}
                          />
                        </TouchableOpacity>
                      </View>

                      <TouchableOpacity
                        style={styles.logoutBtn}
                        onPress={handleLogout}
                      >
                        <Text style={styles.logoutBtnText}>
                          Keluar dari Panel Pengelola
                        </Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </>
              )}
            </ScrollView>

            {/* Navigasi Bawah */}
            {role === "mahasiswa" ? (
              <View style={styles.bottomNav}>
                <TouchableOpacity
                  style={styles.navItem}
                  onPress={() => {
                    setOnlyMyReports(false);
                    setStudentTab("beranda");
                  }}
                >
                  <Ionicons
                    name="home-outline"
                    size={20}
                    color={
                      studentTab === "beranda"
                        ? COLORS.primary
                        : COLORS.textMuted
                    }
                  />
                  <Text
                    style={[
                      styles.navText,
                      studentTab === "beranda" && styles.navActive,
                    ]}
                  >
                    Beranda
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.navItem}
                  onPress={() => setStudentTab("jelajahi")}
                >
                  <Ionicons
                    name="search-outline"
                    size={20}
                    color={
                      studentTab === "jelajahi"
                        ? COLORS.primary
                        : COLORS.textMuted
                    }
                  />
                  <Text
                    style={[
                      styles.navText,
                      studentTab === "jelajahi" && styles.navActive,
                    ]}
                  >
                    Jelajahi
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.navItem}
                  onPress={() => setStudentTab("lacak")}
                >
                  <Ionicons
                    name="git-commit-outline"
                    size={20}
                    color={
                      studentTab === "lacak" || studentTab === "tracking"
                        ? COLORS.primary
                        : COLORS.textMuted
                    }
                  />
                  <Text
                    style={[
                      styles.navText,
                      (studentTab === "lacak" || studentTab === "tracking") &&
                        styles.navActive,
                    ]}
                  >
                    Lacak
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.navItem}
                  onPress={() => setStudentTab("profil")}
                >
                  <Ionicons
                    name="person-outline"
                    size={20}
                    color={
                      studentTab === "profil"
                        ? COLORS.primary
                        : COLORS.textMuted
                    }
                  />
                  <Text
                    style={[
                      styles.navText,
                      studentTab === "profil" && styles.navActive,
                    ]}
                  >
                    Profil
                  </Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.bottomNav}>
                <TouchableOpacity
                  style={styles.navItem}
                  onPress={() => setAdminTab("laporan")}
                >
                  <Ionicons
                    name="clipboard-outline"
                    size={20}
                    color={
                      adminTab === "laporan" ? COLORS.primary : COLORS.textMuted
                    }
                  />
                  <Text
                    style={[
                      styles.navText,
                      adminTab === "laporan" && styles.navActive,
                    ]}
                  >
                    Laporan
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.navItem}
                  onPress={() => setAdminTab("statistik")}
                >
                  <Ionicons
                    name="bar-chart-outline"
                    size={20}
                    color={
                      adminTab === "statistik"
                        ? COLORS.primary
                        : COLORS.textMuted
                    }
                  />
                  <Text
                    style={[
                      styles.navText,
                      adminTab === "statistik" && styles.navActive,
                    ]}
                  >
                    Statistik
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.navItem}
                  onPress={() => setAdminTab("profil")}
                >
                  <Ionicons
                    name="person-outline"
                    size={20}
                    color={
                      adminTab === "profil" ? COLORS.primary : COLORS.textMuted
                    }
                  />
                  <Text
                    style={[
                      styles.navText,
                      adminTab === "profil" && styles.navActive,
                    ]}
                  >
                    Profil
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}

        {/* Modal Edit Profil */}
        <Modal transparent visible={editProfileModal} animationType="fade">
          <View style={styles.modalBackdrop}>
            <View style={styles.modalCard}>
              <Text style={styles.sectionTitle}>
                {role === "mahasiswa" ? "Edit Profil" : "Edit Profil Pengelola"}
              </Text>
              <Text style={styles.label}>Nama</Text>
              <TextInput
                style={styles.input}
                value={draftName}
                onChangeText={setDraftName}
              />
              <Text style={styles.label}>
                {role === "mahasiswa" ? "NIM & Prodi" : "Jabatan & ID"}
              </Text>
              <TextInput
                style={styles.input}
                value={draftSub}
                onChangeText={setDraftSub}
              />
              <View style={styles.cardBottomRow}>
                <TouchableOpacity
                  style={styles.secondaryBtn}
                  onPress={() => setEditProfileModal(false)}
                >
                  <Text style={styles.cardMeta}>Batal</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.flexPrimaryBtn}
                  onPress={saveEditProfile}
                >
                  <Text style={styles.primaryBtnText}>Simpan</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        {/* Modal Informasi / Panduan */}
        <Modal transparent visible={infoModal.visible} animationType="fade">
          <View style={styles.modalBackdrop}>
            <View style={styles.modalCard}>
              <Text style={styles.sectionTitle}>{infoModal.title}</Text>
              <Text style={styles.valueText}>{infoModal.body}</Text>
              <TouchableOpacity
                style={styles.primaryBtn}
                onPress={() => setInfoModal((m) => ({ ...m, visible: false }))}
              >
                <Text style={styles.primaryBtnText}>Tutup</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <RuangSuaraAppContent />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  outerViewport: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  outerViewportWeb: {
    backgroundColor: COLORS.canvasWeb,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
  },
  deviceFrame: {
    flex: 1,
    width: "100%",
    backgroundColor: COLORS.white,
  },
  deviceFrameWeb: {
    maxWidth: 420,
    maxHeight: 860,
    borderRadius: 24,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  authContainer: { flex: 1, backgroundColor: COLORS.white },
  authScroll: { padding: 24, paddingTop: 28, paddingBottom: 36, gap: 12 },
  authTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  roleSwitchFull: {
    flexDirection: "row",
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 4,
    marginBottom: 8,
  },
  roleHalfBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: "center",
  },
  roleBtnActive: { backgroundColor: COLORS.primary },
  roleBtnText: { fontSize: 12, fontWeight: "600", color: COLORS.textMuted },
  roleBtnTextActive: { color: COLORS.white },
  authTitle: { fontSize: 22, fontWeight: "700", color: COLORS.textMain },
  authSubtitle: { fontSize: 14, color: COLORS.textMuted, marginBottom: 6 },
  fieldGroup: { gap: 6 },
  fieldLabel: { fontSize: 13, fontWeight: "600", color: COLORS.textMain },
  authInput: {
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
    fontSize: 14,
    color: COLORS.textMain,
    backgroundColor: COLORS.white,
  },
  passwordRow: {
    flexDirection: "row",
    alignItems: "center",
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
    backgroundColor: COLORS.white,
  },
  passwordInput: { flex: 1, fontSize: 14, color: COLORS.textMain },
  eyeBtn: { paddingLeft: 8 },
  forgotWrap: { alignSelf: "flex-end" },
  authPrimaryBtn: {
    height: 50,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
  },
  authFootnote: {
    fontSize: 12,
    color: COLORS.textMuted,
    textAlign: "center",
    marginTop: 4,
  },
  bottomAuthLink: { alignItems: "center", marginTop: 12 },

  safeArea: { flex: 1, backgroundColor: COLORS.surface },
  topHeader: {
    backgroundColor: COLORS.white,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  brandText: { fontSize: 20, fontWeight: "700", color: COLORS.textMain },
  subBrand: { fontSize: 12, color: COLORS.textMuted },
  headerRight: { flexDirection: "row", alignItems: "center", gap: 8 },
  bellBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  bellUnreadDot: {
    position: "absolute",
    top: 7,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.primary,
  },
  greenDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.primary,
  },
  toast: {
    backgroundColor: COLORS.primary,
    marginHorizontal: 20,
    marginTop: 8,
    padding: 10,
    borderRadius: 10,
  },
  toastText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: "600",
    textAlign: "center",
  },
  scrollContent: { padding: 20, paddingBottom: 32 },
  stack: { gap: 12 },
  pageTitle: { fontSize: 20, fontWeight: "700", color: COLORS.textMain },
  heroCard: { backgroundColor: COLORS.primary, borderRadius: 16, padding: 18 },
  heroTitle: { color: COLORS.white, fontSize: 18, fontWeight: "700" },
  heroSub: { color: "#E5E7EB", fontSize: 13, marginTop: 4, marginBottom: 12 },
  heroBtn: {
    backgroundColor: COLORS.white,
    alignSelf: "flex-start",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  heroBtnText: { color: COLORS.primary, fontWeight: "700", fontSize: 13 },
  chipRow: { gap: 8, paddingVertical: 2 },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 12,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  filterChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterChipText: { fontSize: 12, fontWeight: "600", color: COLORS.textMain },
  filterChipTextActive: { color: COLORS.white },
  sectionTitle: { fontSize: 16, fontWeight: "700", color: COLORS.textMain },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 6,
  },
  unreadCard: { borderColor: COLORS.primary, backgroundColor: "#FAFDFB" },
  notifTitleRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  cardTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  tagText: { fontSize: 12, fontWeight: "600", color: COLORS.primary },
  ticketText: { fontSize: 12, fontWeight: "600", color: COLORS.textMuted },
  ticketBadge: {
    fontSize: 12,
    fontWeight: "700",
    color: COLORS.primary,
    backgroundColor: COLORS.tintGreen,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  statusPill: {
    fontSize: 11,
    fontWeight: "700",
    color: COLORS.amber,
    backgroundColor: "#FEF3C7",
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  cardTitle: { fontSize: 15, fontWeight: "700", color: COLORS.textMain },
  detailTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: COLORS.textMain,
    marginTop: 2,
  },
  cardMeta: { fontSize: 12, color: COLORS.textMuted },
  cardFooterMeta: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 4,
  },
  cardBottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    gap: 10,
  },
  upvoteText: { fontSize: 12, fontWeight: "700", color: COLORS.primary },
  linkGreen: { fontSize: 12, fontWeight: "600", color: COLORS.primary },
  input: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.textMain,
  },
  ratingRow: { flexDirection: "row", gap: 8, marginTop: 4 },
  ratingBox: {
    flex: 1,
    height: 40,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.white,
    alignItems: "center",
    justifyContent: "center",
  },
  ratingBoxActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  ratingText: { fontSize: 13, fontWeight: "700", color: COLORS.textMain },
  ratingTextActive: { color: COLORS.white },
  uploadBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: COLORS.primary,
    borderRadius: 12,
    padding: 12,
    justifyContent: "center",
    marginTop: 6,
  },
  uploadText: { fontSize: 13, fontWeight: "600", color: COLORS.primary },
  previewImg: { width: "100%", height: 170, borderRadius: 12, marginTop: 4 },
  placeholder16x9: {
    width: "100%",
    aspectRatio: 16 / 9,
    borderRadius: 12,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    marginTop: 4,
  },
  switchRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 6,
  },
  primaryBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center",
    marginTop: 10,
  },
  flexPrimaryBtn: {
    flex: 1,
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center",
  },
  secondaryBtn: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
  },
  primaryBtnText: { color: COLORS.white, fontWeight: "700", fontSize: 14 },
  outlineGreenBtn: {
    borderWidth: 1,
    borderColor: COLORS.primary,
    backgroundColor: COLORS.white,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center",
  },
  outlineGreenBtnText: {
    color: COLORS.primary,
    fontWeight: "700",
    fontSize: 14,
  },
  label: {
    fontSize: 12,
    fontWeight: "700",
    color: COLORS.textMuted,
    marginTop: 8,
  },
  valueText: { fontSize: 14, color: COLORS.textMain },
  mutedNote: { fontSize: 12, color: COLORS.textMuted, fontStyle: "italic" },
  replyBox: {
    backgroundColor: COLORS.surface,
    padding: 10,
    borderRadius: 10,
    fontSize: 13,
    color: COLORS.textMain,
    marginTop: 4,
  },
  relatedItem: {
    backgroundColor: COLORS.surface,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginTop: 4,
    gap: 2,
  },
  stepRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    paddingVertical: 8,
  },
  stepTitle: { fontSize: 14, fontWeight: "700", color: COLORS.textMain },
  statusWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 4 },
  statusChoice: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.white,
  },
  statusChoiceActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  statusChoiceText: { fontSize: 12, fontWeight: "600", color: COLORS.textMain },
  statusChoiceTextActive: { color: COLORS.white },
  statGrid3: { flexDirection: "row", gap: 8 },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
  },
  statNum: { fontSize: 18, fontWeight: "700", color: COLORS.textMain },
  summaryBox: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 14,
    gap: 4,
  },
  periodPill: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  statRingBox: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 14,
    alignItems: "center",
    gap: 4,
    marginTop: 4,
  },
  statBigTotal: { fontSize: 20, fontWeight: "700", color: COLORS.primary },
  barTrack: {
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.surface,
    overflow: "hidden",
  },
  barFill: { height: 8, borderRadius: 4 },
  tintedCard: {
    backgroundColor: COLORS.tintGreen,
    borderRadius: 14,
    padding: 16,
    gap: 4,
  },
  profileHeaderRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  avatarCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.tintGreen,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { fontSize: 16, fontWeight: "700", color: COLORS.primary },
  miniStatRow: { flexDirection: "row", gap: 8, marginTop: 10 },
  miniStatBox: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: 10,
    padding: 10,
    alignItems: "center",
  },
  miniStatNum: { fontSize: 15, fontWeight: "700", color: COLORS.textMain },
  menuRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 6,
  },
  divider: { height: 1, backgroundColor: COLORS.border, marginVertical: 4 },
  logoutBtn: {
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.danger,
    backgroundColor: COLORS.white,
    alignItems: "center",
    justifyContent: "center",
  },
  logoutBtnText: { fontSize: 14, fontWeight: "700", color: COLORS.danger },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(17, 24, 39, 0.45)",
    justifyContent: "center",
    padding: 20,
  },
  modalCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 18,
    gap: 8,
  },
  bottomNav: {
    flexDirection: "row",
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingVertical: 8,
    paddingBottom: Platform.OS === "android" ? 10 : 8,
  },
  navItem: { flex: 1, alignItems: "center", justifyContent: "center", gap: 2 },
  navText: { fontSize: 11, color: COLORS.textMuted, fontWeight: "600" },
  navActive: { color: COLORS.primary },
});

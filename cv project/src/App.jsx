import { useState, useEffect, useCallback } from "react";

const SUPABASE_URL = "https://ykzgspxcwwiuundvvcum.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlremdzcHhjd3dpdXVuZHZ2Y3VtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODE1NDMzOTMsImV4cCI6MjA5NzExOTM5M30.CPYbf6JMxDZIo19YVLQN9caURn4c8mnTfcqxy2ynC8w";

const translations = {
  ar: {
    dir: "rtl",
    appName: "بوابة التوظيف",
    tagline: "ابدأ مسيرتك المهنية معنا",
    nav: { apply: "تقدم للوظيفة", admin: "لوحة المدير" },
    form: {
      title: "أرسل سيرتك الذاتية",
      subtitle: "سيتم مراجعة طلبك من قِبل فريق التوظيف",
      name: "الاسم الكامل",
      namePh: "أدخل اسمك الكامل",
      email: "البريد الإلكتروني",
      emailPh: "example@email.com",
      phone: "رقم الهاتف",
      phonePh: "+966 5X XXX XXXX",
      position: "المسمى الوظيفي المطلوب",
      positionPh: "مثال: مطور ويب، محاسب...",
      cv: "السيرة الذاتية (PDF)",
      submit: "إرسال الطلب",
      submitting: "جارٍ الإرسال...",
      success: "✅ تم إرسال طلبك بنجاح! سنتواصل معك قريباً.",
      error: "حدث خطأ، يرجى المحاولة مرة أخرى.",
      required: "هذا الحقل مطلوب",
      pdfOnly: "يُقبل فقط ملفات PDF",
      dragDrop: "اسحب ملف PDF هنا أو",
      browse: "تصفح الملفات",
      maxSize: "الحجم الأقصى 5MB",
    },
    admin: {
      title: "لوحة تحكم المدير",
      subtitle: "إدارة طلبات التوظيف",
      total: "إجمالي الطلبات",
      pending: "قيد المراجعة",
      accepted: "مقبول",
      rejected: "مرفوض",
      search: "بحث بالاسم أو الوظيفة...",
      filter: "تصفية حسب الحالة",
      all: "الكل",
      name: "الاسم",
      position: "الوظيفة",
      email: "البريد",
      phone: "الهاتف",
      date: "تاريخ التقديم",
      status: "الحالة",
      actions: "الإجراءات",
      viewCV: "عرض CV",
      noResults: "لا توجد نتائج",
      loading: "جارٍ التحميل...",
      statusPending: "قيد المراجعة",
      statusAccepted: "مقبول",
      statusRejected: "مرفوض",
    },
  },
  en: {
    dir: "ltr",
    appName: "Recruitment Portal",
    tagline: "Start your career journey with us",
    nav: { apply: "Apply Now", admin: "Admin Panel" },
    form: {
      title: "Submit Your CV",
      subtitle: "Your application will be reviewed by our recruitment team",
      name: "Full Name",
      namePh: "Enter your full name",
      email: "Email Address",
      emailPh: "example@email.com",
      phone: "Phone Number",
      phonePh: "+1 XXX XXX XXXX",
      position: "Position Applied For",
      positionPh: "e.g. Web Developer, Accountant...",
      cv: "CV / Resume (PDF)",
      submit: "Submit Application",
      submitting: "Submitting...",
      success: "✅ Application submitted successfully! We'll be in touch soon.",
      error: "An error occurred. Please try again.",
      required: "This field is required",
      pdfOnly: "Only PDF files are accepted",
      dragDrop: "Drag & drop a PDF here or",
      browse: "Browse Files",
      maxSize: "Max size 5MB",
    },
    admin: {
      title: "Admin Dashboard",
      subtitle: "Manage job applications",
      total: "Total Applications",
      pending: "Pending",
      accepted: "Accepted",
      rejected: "Rejected",
      search: "Search by name or position...",
      filter: "Filter by status",
      all: "All",
      name: "Name",
      position: "Position",
      email: "Email",
      phone: "Phone",
      date: "Applied On",
      status: "Status",
      actions: "Actions",
      viewCV: "View CV",
      noResults: "No results found",
      loading: "Loading...",
      statusPending: "Pending",
      statusAccepted: "Accepted",
      statusRejected: "Rejected",
    },
  },
};

const supabaseFetch = async (path, options = {}) => {
  const res = await fetch(`${SUPABASE_URL}/rest/v1${path}`, {
    ...options,
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${SUPABASE_KEY}`,
      "Content-Type": "application/json",
      Prefer: "return=representation",
      ...options.headers,
    },
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(err);
  }
  const text = await res.text();
  return text ? JSON.parse(text) : null;
};

const uploadCV = async (file, applicantId) => {
  const ext = file.name.split(".").pop();
  const path = `${applicantId}.${ext}`;
  const res = await fetch(`${SUPABASE_URL}/storage/v1/object/CVs/${path}`, {
    method: "POST",
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${SUPABASE_KEY}`,
      "Content-Type": file.type,
      "x-upsert": "true",
    },
    body: file,
  });
  if (!res.ok) throw new Error("Upload failed");
  return `${SUPABASE_URL}/storage/v1/object/public/CVs/${path}`;
};

const statusColors = {
  pending: { bg: "#FEF3C7", text: "#92400E", dot: "#F59E0B" },
  accepted: { bg: "#D1FAE5", text: "#065F46", dot: "#10B981" },
  rejected: { bg: "#FEE2E2", text: "#991B1B", dot: "#EF4444" },
};

export default function App() {
  const [lang, setLang] = useState("ar");
  const [page, setPage] = useState("apply");
  const t = translations[lang];
  const dir = t.dir;

  return (
    <div dir={dir} style={{ minHeight: "100vh", background: "#0F172A", fontFamily: dir === "rtl" ? "'Tajawal', 'Segoe UI', sans-serif" : "'Inter', 'Segoe UI', sans-serif" }}>
      <nav style={{ background: "rgba(15,23,42,0.95)", backdropFilter: "blur(12px)", borderBottom: "1px solid rgba(99,102,241,0.2)", padding: "0 2rem", display: "flex", alignItems: "center", justifyContent: "space-between", height: "64px", position: "sticky", top: 0, zIndex: 100 }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: "linear-gradient(135deg,#6366F1,#8B5CF6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>📄</div>
          <span style={{ color: "#F1F5F9", fontWeight: 700, fontSize: 18 }}>{t.appName}</span>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <button onClick={() => setPage("apply")} style={{ padding: "8px 18px", borderRadius: 8, border: "none", cursor: "pointer", fontWeight: 600, fontSize: 14, background: page === "apply" ? "linear-gradient(135deg,#6366F1,#8B5CF6)" : "transparent", color: page === "apply" ? "#fff" : "#94A3B8" }}>{t.nav.apply}</button>
          <button onClick={() => setPage("admin")} style={{ padding: "8px 18px", borderRadius: 8, border: "none", cursor: "pointer", fontWeight: 600, fontSize: 14, background: page === "admin" ? "linear-gradient(135deg,#6366F1,#8B5CF6)" : "transparent", color: page === "admin" ? "#fff" : "#94A3B8" }}>{t.nav.admin}</button>
          <div style={{ width: 1, height: 24, background: "#334155", margin: "0 4px" }} />
          <button onClick={() => setLang(lang === "ar" ? "en" : "ar")} style={{ padding: "6px 14px", borderRadius: 8, border: "1px solid #334155", background: "transparent", color: "#94A3B8", cursor: "pointer", fontSize: 13, fontWeight: 600 }}>{lang === "ar" ? "EN" : "عربي"}</button>
        </div>
      </nav>
      {page === "apply" ? <ApplyPage t={t} lang={lang} /> : <AdminPage t={t} lang={lang} />}
    </div>
  );
}

function ApplyPage({ t, lang }) {
  const [form, setForm] = useState({ name: "", email: "", phone: "", position: "" });
  const [file, setFile] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle");

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = t.form.required;
    if (!form.email.trim()) e.email = t.form.required;
    if (!form.position.trim()) e.position = t.form.required;
    if (!file) e.file = t.form.required;
    else if (file.type !== "application/pdf") e.file = t.form.pdfOnly;
    else if (file.size > 5 * 1024 * 1024) e.file = t.form.maxSize;
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) setFile(f);
  }, []);

  const handleSubmit = async () => {
    if (!validate()) return;
    setStatus("loading");
    try {
      const tempId = crypto.randomUUID();
      const cvUrl = await uploadCV(file, tempId);
      await supabaseFetch("/applicants", {
        method: "POST",
        body: JSON.stringify({ ...form, cv_url: cvUrl, status: "pending" }),
      });
      setStatus("success");
      setForm({ name: "", email: "", phone: "", position: "" });
      setFile(null);
    } catch {
      setStatus("error");
    }
  };

  const inp = (field, placeholder, type = "text") => (
    <div style={{ marginBottom: 20 }}>
      <label style={{ display: "block", color: "#CBD5E1", fontSize: 14, fontWeight: 600, marginBottom: 6 }}>{t.form[field]}</label>
      <input
        type={type}
        value={form[field]}
        onChange={e => { setForm(p => ({ ...p, [field]: e.target.value })); setErrors(p => ({ ...p, [field]: "" })); }}
        placeholder={placeholder}
        style={{ width: "100%", padding: "12px 16px", borderRadius: 10, border: errors[field] ? "1.5px solid #EF4444" : "1.5px solid #334155", background: "#1E293B", color: "#F1F5F9", fontSize: 15, outline: "none", boxSizing: "border-box" }}
      />
      {errors[field] && <p style={{ color: "#EF4444", fontSize: 12, marginTop: 4 }}>{errors[field]}</p>}
    </div>
  );

  return (
    <div style={{ minHeight: "calc(100vh - 64px)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "3rem 1rem" }}>
      <div style={{ textAlign: "center", marginBottom: "2.5rem" }}>
        <div style={{ display: "inline-block", padding: "6px 18px", borderRadius: 20, background: "rgba(99,102,241,0.15)", border: "1px solid rgba(99,102,241,0.3)", color: "#A5B4FC", fontSize: 13, fontWeight: 600, marginBottom: 16 }}>🚀 {lang === "ar" ? "فرص عمل متاحة الآن" : "Now Hiring"}</div>
        <h1 style={{ color: "#F1F5F9", fontSize: "clamp(28px,5vw,42px)", fontWeight: 800, margin: "0 0 12px" }}>{t.form.title}</h1>
        <p style={{ color: "#64748B", fontSize: 16, margin: 0 }}>{t.form.subtitle}</p>
      </div>
      <div style={{ background: "#1E293B", borderRadius: 20, border: "1px solid #334155", padding: "2rem 2.5rem", width: "100%", maxWidth: 520, boxShadow: "0 25px 60px rgba(0,0,0,0.4)" }}>
        {status === "success" ? (
          <div style={{ textAlign: "center", padding: "2rem 0" }}>
            <div style={{ fontSize: 60, marginBottom: 16 }}>🎉</div>
            <p style={{ color: "#10B981", fontSize: 17, fontWeight: 700 }}>{t.form.success}</p>
            <button onClick={() => setStatus("idle")} style={{ marginTop: 20, padding: "10px 24px", borderRadius: 10, border: "none", background: "linear-gradient(135deg,#6366F1,#8B5CF6)", color: "#fff", fontWeight: 600, cursor: "pointer", fontSize: 15 }}>{lang === "ar" ? "تقديم طلب جديد" : "Submit Another"}</button>
          </div>
        ) : (
          <>
            {inp("name", t.form.namePh)}
            {inp("email", t.form.emailPh, "email")}
            {inp("phone", t.form.phonePh, "tel")}
            {inp("position", t.form.positionPh)}
            <div style={{ marginBottom: 24 }}>
              <label style={{ display: "block", color: "#CBD5E1", fontSize: 14, fontWeight: 600, marginBottom: 6 }}>{t.form.cv}</label>
              <div
                onDragOver={e => { e.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
                onDrop={handleDrop}
                onClick={() => document.getElementById("cv-input").click()}
                style={{ border: `2px dashed ${dragging ? "#6366F1" : errors.file ? "#EF4444" : "#334155"}`, borderRadius: 12, padding: "24px 16px", textAlign: "center", cursor: "pointer", background: dragging ? "rgba(99,102,241,0.08)" : "#0F172A" }}
              >
                {file ? (
                  <div>
                    <div style={{ fontSize: 32, marginBottom: 8 }}>📄</div>
                    <p style={{ color: "#A5B4FC", fontWeight: 600, margin: 0 }}>{file.name}</p>
                    <p style={{ color: "#475569", fontSize: 12, margin: "4px 0 0" }}>{(file.size / 1024).toFixed(1)} KB</p>
                  </div>
                ) : (
                  <div>
                    <div style={{ fontSize: 36, marginBottom: 8 }}>☁️</div>
                    <p style={{ color: "#64748B", margin: "0 0 4px", fontSize: 14 }}>{t.form.dragDrop} <span style={{ color: "#6366F1", fontWeight: 600 }}>{t.form.browse}</span></p>
                    <p style={{ color: "#475569", fontSize: 12, margin: 0 }}>{t.form.maxSize}</p>
                  </div>
                )}
                <input id="cv-input" type="file" accept=".pdf" style={{ display: "none" }} onChange={e => { setFile(e.target.files[0]); setErrors(p => ({ ...p, file: "" })); }} />
              </div>
              {errors.file && <p style={{ color: "#EF4444", fontSize: 12, marginTop: 4 }}>{errors.file}</p>}
            </div>
            {status === "error" && <p style={{ color: "#EF4444", fontSize: 14, marginBottom: 16, textAlign: "center" }}>{t.form.error}</p>}
            <button onClick={handleSubmit} disabled={status === "loading"} style={{ width: "100%", padding: "14px", borderRadius: 12, border: "none", background: status === "loading" ? "#334155" : "linear-gradient(135deg,#6366F1,#8B5CF6)", color: "#fff", fontWeight: 700, fontSize: 16, cursor: status === "loading" ? "not-allowed" : "pointer", boxShadow: status === "loading" ? "none" : "0 4px 20px rgba(99,102,241,0.4)" }}>
              {status === "loading" ? t.form.submitting : t.form.submit}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

function AdminPage({ t, lang }) {
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const fetchApplicants = async () => {
    setLoading(true);
    try {
      const data = await supabaseFetch("/applicants?order=created_at.desc");
      setApplicants(data || []);
    } catch { }
    setLoading(false);
  };

  useEffect(() => { fetchApplicants(); }, []);

  const updateStatus = async (id, status) => {
    try {
      await supabaseFetch(`/applicants?id=eq.${id}`, { method: "PATCH", body: JSON.stringify({ status }) });
      setApplicants(prev => prev.map(a => a.id === id ? { ...a, status } : a));
    } catch { }
  };

  const filtered = applicants.filter(a => {
    const matchSearch = a.name?.toLowerCase().includes(search.toLowerCase()) || a.position?.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === "all" || a.status === filter;
    return matchSearch && matchFilter;
  });

  const counts = {
    total: applicants.length,
    pending: applicants.filter(a => a.status === "pending").length,
    accepted: applicants.filter(a => a.status === "accepted").length,
    rejected: applicants.filter(a => a.status === "rejected").length,
  };

  const statCards = [
    { label: t.admin.total, value: counts.total, color: "#6366F1", icon: "📊" },
    { label: t.admin.pending, value: counts.pending, color: "#F59E0B", icon: "⏳" },
    { label: t.admin.accepted, value: counts.accepted, color: "#10B981", icon: "✅" },
    { label: t.admin.rejected, value: counts.rejected, color: "#EF4444", icon: "❌" },
  ];

  const statusLabel = (s) => {
    const map = { pending: t.admin.statusPending, accepted: t.admin.statusAccepted, rejected: t.admin.statusRejected };
    return map[s] || s;
  };

  return (
    <div style={{ padding: "2rem", maxWidth: 1200, margin: "0 auto" }}>
      <div style={{ marginBottom: "2rem" }}>
        <h1 style={{ color: "#F1F5F9", fontSize: 28, fontWeight: 800, margin: "0 0 4px" }}>{t.admin.title}</h1>
        <p style={{ color: "#64748B", margin: 0 }}>{t.admin.subtitle}</p>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 16, marginBottom: "2rem" }}>
        {statCards.map(c => (
          <div key={c.label} style={{ background: "#1E293B", borderRadius: 14, padding: "20px", border: "1px solid #334155", display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ width: 48, height: 48, borderRadius: 12, background: `${c.color}22`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>{c.icon}</div>
            <div>
              <p style={{ color: "#64748B", margin: "0 0 2px", fontSize: 13 }}>{c.label}</p>
              <p style={{ color: c.color, margin: 0, fontSize: 26, fontWeight: 800 }}>{c.value}</p>
            </div>
          </div>
        ))}
      </div>
      <div style={{ display: "flex", gap: 12, marginBottom: "1.5rem", flexWrap: "wrap" }}>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder={t.admin.search} style={{ flex: 1, minWidth: 200, padding: "11px 16px", borderRadius: 10, border: "1px solid #334155", background: "#1E293B", color: "#F1F5F9", fontSize: 14, outline: "none" }} />
        <select value={filter} onChange={e => setFilter(e.target.value)} style={{ padding: "11px 16px", borderRadius: 10, border: "1px solid #334155", background: "#1E293B", color: "#F1F5F9", fontSize: 14, outline: "none", cursor: "pointer" }}>
          <option value="all">{t.admin.all}</option>
          <option value="pending">{t.admin.statusPending}</option>
          <option value="accepted">{t.admin.statusAccepted}</option>
          <option value="rejected">{t.admin.statusRejected}</option>
        </select>
        <button onClick={fetchApplicants} style={{ padding: "11px 20px", borderRadius: 10, border: "none", background: "linear-gradient(135deg,#6366F1,#8B5CF6)", color: "#fff", fontWeight: 600, cursor: "pointer", fontSize: 14 }}>🔄 {lang === "ar" ? "تحديث" : "Refresh"}</button>
      </div>
      <div style={{ background: "#1E293B", borderRadius: 16, border: "1px solid #334155", overflow: "hidden" }}>
        {loading ? (
          <div style={{ textAlign: "center", padding: "4rem", color: "#64748B", fontSize: 16 }}>⏳ {t.admin.loading}</div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: "center", padding: "4rem", color: "#64748B", fontSize: 16 }}>🔍 {t.admin.noResults}</div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: "#0F172A", borderBottom: "1px solid #334155" }}>
                  {[t.admin.name, t.admin.position, t.admin.email, t.admin.phone, t.admin.date, t.admin.status, t.admin.actions].map(h => (
                    <th key={h} style={{ padding: "14px 16px", color: "#64748B", fontSize: 13, fontWeight: 600, textAlign: lang === "ar" ? "right" : "left", whiteSpace: "nowrap" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((a, i) => {
                  const sc = statusColors[a.status] || statusColors.pending;
                  return (
                    <tr key={a.id} style={{ borderBottom: "1px solid #1E293B", background: i % 2 === 0 ? "#1E293B" : "#162032" }}>
                      <td style={{ padding: "14px 16px", color: "#F1F5F9", fontWeight: 600, whiteSpace: "nowrap" }}>{a.name}</td>
                      <td style={{ padding: "14px 16px", color: "#A5B4FC", whiteSpace: "nowrap" }}>{a.position}</td>
                      <td style={{ padding: "14px 16px", color: "#94A3B8", fontSize: 13 }}>{a.email}</td>
                      <td style={{ padding: "14px 16px", color: "#94A3B8", fontSize: 13 }}>{a.phone || "—"}</td>
                      <td style={{ padding: "14px 16px", color: "#64748B", fontSize: 13, whiteSpace: "nowrap" }}>{new Date(a.created_at).toLocaleDateString(lang === "ar" ? "ar-SA" : "en-US")}</td>
                      <td style={{ padding: "14px 16px" }}>
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "4px 12px", borderRadius: 20, background: sc.bg, color: sc.text, fontSize: 13, fontWeight: 600 }}>
                          <span style={{ width: 7, height: 7, borderRadius: "50%", background: sc.dot, display: "inline-block" }} />
                          {statusLabel(a.status)}
                        </span>
                      </td>
                      <td style={{ padding: "14px 16px" }}>
                        <div style={{ display: "flex", gap: 6, flexWrap: "nowrap" }}>
                          {a.cv_url && <a href={a.cv_url} target="_blank" rel="noreferrer" style={{ padding: "6px 12px", borderRadius: 8, background: "rgba(99,102,241,0.15)", color: "#A5B4FC", fontSize: 12, fontWeight: 600, textDecoration: "none", whiteSpace: "nowrap" }}>📄 {t.admin.viewCV}</a>}
                          {a.status !== "accepted" && <button onClick={() => updateStatus(a.id, "accepted")} style={{ padding: "6px 12px", borderRadius: 8, border: "none", background: "rgba(16,185,129,0.15)", color: "#10B981", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>✅</button>}
                          {a.status !== "rejected" && <button onClick={() => updateStatus(a.id, "rejected")} style={{ padding: "6px 12px", borderRadius: 8, border: "none", background: "rgba(239,68,68,0.15)", color: "#EF4444", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>❌</button>}
                          {a.status !== "pending" && <button onClick={() => updateStatus(a.id, "pending")} style={{ padding: "6px 12px", borderRadius: 8, border: "none", background: "rgba(245,158,11,0.15)", color: "#F59E0B", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>⏳</button>}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
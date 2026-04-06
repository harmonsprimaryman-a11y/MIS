:root {
  font-family: Arial, sans-serif;
  color: #0f172a;
  background: #f8fafc;
}
* { box-sizing: border-box; }
body { margin: 0; }
a { color: #0f172a; }
.app-shell { display: grid; grid-template-columns: 260px 1fr; min-height: 100vh; }
.sidebar { background: #0f172a; color: white; padding: 24px; display: flex; flex-direction: column; gap: 18px; }
.user-card, .card, .login-card { background: white; border-radius: 16px; padding: 20px; box-shadow: 0 4px 20px rgba(15, 23, 42, 0.08); }
.sidebar .user-card { background: rgba(255,255,255,0.08); color: white; }
.sidebar .user-card span, .muted { color: #cbd5e1; display: block; margin-top: 6px; }
.muted-dark { color: #475569; margin: 0; }
.nav-link { display: block; padding: 12px 14px; border-radius: 12px; color: white; text-decoration: none; }
.nav-link.active, .nav-link:hover { background: white; color: #0f172a; }
.content { padding: 24px; }
.card-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 16px; margin-bottom: 16px; }
.form-grid { display: grid; gap: 16px; }
.compact-grid { grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); align-items: end; }
.subject-row { display: grid; grid-template-columns: 2fr 1fr 1fr; gap: 12px; margin-bottom: 10px; }
.subject-row.advanced { grid-template-columns: 2fr 1fr 1fr 1fr auto; }
label { display: grid; gap: 8px; font-weight: 600; }
input, select, textarea, button { font: inherit; padding: 10px 12px; border-radius: 10px; border: 1px solid #cbd5e1; }
textarea { min-height: 96px; }
button { background: #0f172a; color: white; cursor: pointer; border: none; }
.secondary-btn { background: white; color: #0f172a; border: 1px solid #cbd5e1; }
.link-btn { background: transparent; border: none; color: #0f172a; padding: 0; }
.danger-link { color: #b91c1c; }
.readonly-cell { padding: 10px 12px; border: 1px solid #cbd5e1; border-radius: 10px; background: #f8fafc; }
.login-page { min-height: 100vh; display: grid; place-items: center; padding: 24px; background: linear-gradient(135deg, #e2e8f0, #f8fafc); }
.login-card { width: min(520px, 100%); }
.error-box { color: #b91c1c; background: #fee2e2; padding: 10px 12px; border-radius: 10px; margin-bottom: 12px; }
.success-box { color: #166534; background: #dcfce7; padding: 10px 12px; border-radius: 10px; margin-bottom: 12px; }
.hint-box { margin-top: 16px; padding: 16px; background: #f1f5f9; border-radius: 12px; display: grid; gap: 6px; }
.table-wrap { overflow: auto; }
.page-intro { margin-top: -8px; color: #475569; }
table { width: 100%; border-collapse: collapse; }
th, td { text-align: left; padding: 12px; border-bottom: 1px solid #e2e8f0; vertical-align: top; }
.section-title-row { display: flex; justify-content: space-between; gap: 12px; align-items: center; }
.official-report { max-width: 980px; }
.report-header { text-align: center; margin-bottom: 16px; }
.report-header h2, .report-header h3 { margin: 0 0 8px; }
.report-meta-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; margin: 16px 0; }
@media (max-width: 900px) {
  .app-shell { grid-template-columns: 1fr; }
  .subject-row, .subject-row.advanced, .report-meta-grid { grid-template-columns: 1fr; }
}

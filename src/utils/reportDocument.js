import { MODEL_INFO } from './constants';
import { DISEASE_LABELS } from '@/constants/diseaseLabels';
import { formatDateTime } from './formatDate';
import { formatPercent } from './helpers';
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export function buildReportHtml(p, patient, doctor) {
  const origin = window.location.origin;
  const imageUrl = p.imageUrl ?? '';
  const img = imageUrl.startsWith('blob:') || imageUrl.startsWith('http') ? imageUrl : `${origin}${imageUrl}`;
  const probabilities = new Map((p.probabilities ?? []).map((item) => [item.label, item.probability]));
  const rows = DISEASE_LABELS.map((label) => ({ label, probability: probabilities.get(label) ?? 0 }))
    .sort((a, b) => b.probability - a.probability)
    .map(
      (c) =>
        `<tr${c.label === p.disease ? ' class="predicted"' : ''}><td>${esc(c.label)}</td><td><div class="bar"><span style="width:${c.probability * 100}%"></span></div></td><td class="num">${formatPercent(c.probability)}</td></tr>`,
    )
    .join('');
  return `<!doctype html><html><head><meta charset="utf-8"/><title>LungXAI Report ${esc(p.id)}</title>
<style>
@page{size:A4;margin:12mm;@bottom-left{content:"Confidential patient information";font-size:8px;color:#64748b}@bottom-right{content:"Page " counter(page);font-size:8px;color:#64748b}}*{box-sizing:border-box}body{font-family:'Plus Jakarta Sans',system-ui,sans-serif;color:#0f172a;font-size:10.5px;margin:0}
.hd{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:2px solid #0e6b5c;padding-bottom:8px;margin-bottom:10px}
.brand{font-size:18px;font-weight:800}.brand b{color:#0e6b5c}.muted{color:#64748b}h2{font-size:11px;text-transform:uppercase;letter-spacing:.06em;color:#64748b;margin:10px 0 4px}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:3px 16px}.kv b{display:inline-block;min-width:110px;color:#64748b;font-weight:600}
.dx{display:flex;gap:12px;align-items:center;border:1px solid #e2e8f0;border-radius:10px;padding:10px}
.dx .big{font-size:18px;font-weight:800}.pill{display:inline-block;padding:2px 8px;border-radius:99px;background:#e5f0ec;color:#0e6b5c;font-weight:700;font-size:10px}
table{width:100%;border-collapse:collapse}td{padding:3px 0;border-bottom:1px solid #f1f5f9;font-size:10px}.predicted{font-weight:700;background:#e5f0ec}.num{text-align:right;font-family:monospace;width:60px}
.bar{height:5px;background:#f1f5f9;border-radius:9px;margin:0 10px}.bar span{display:block;height:100%;background:#0e6b5c;border-radius:9px}
img{width:160px;border-radius:8px}.disc{margin-top:10px;padding:8px 10px;border-radius:8px;background:#fffbeb;color:#92400e;font-size:9.5px}
</style></head><body>
<div class="hd"><div><div class="brand">Lung<b>XAI</b></div><div class="muted">Thoracic Disease Classification Report</div></div>
<div class="muted" style="text-align:right">Report ID ${esc(p.id.toUpperCase())}<br/>${formatDateTime(p.createdAt)}</div></div>
<h2>Doctor</h2><div class="grid kv"><div><b>Name</b>${esc(doctor?.name ?? 'Not provided')}</div><div><b>Email</b>${esc(doctor?.email ?? 'Not provided')}</div>${doctor?.specialty ? `<div><b>Specialty</b>${esc(doctor.specialty)}</div>` : ''}${doctor?.experienceYears ? `<div><b>Experience</b>${esc(doctor.experienceYears)}</div>` : ''}${doctor?.bio ? `<div style="grid-column:1/-1"><b>Professional details</b>${esc(doctor.bio)}</div>` : ''}</div>
<h2>Patient</h2><div class="grid kv">
<div><b>Name</b>${esc(patient ? `${patient.firstName ?? ''} ${patient.lastName ?? ''}`.trim() || p.patientName : p.patientName)}</div><div><b>MRN</b>${esc(patient?.mrn ?? '—')}</div>${patient?.age ? `<div><b>Age</b>${esc(String(patient.age))}</div>` : ''}${patient?.gender && patient.gender !== 'Other' ? `<div><b>Gender</b>${esc(patient.gender)}</div>` : ''}${patient?.bloodGroup ? `<div><b>Blood group</b>${esc(patient.bloodGroup)}</div>` : ''}${patient?.phone ? `<div><b>Phone</b>${esc(patient.phone)}</div>` : ''}${patient?.email ? `<div><b>Email</b>${esc(patient.email)}</div>` : ''}${patient?.address ? `<div><b>Address</b>${esc(patient.address)}</div>` : ''}${patient?.referringPhysician ? `<div><b>Referring</b>${esc(patient.referringPhysician)}</div>` : ''}</div>
<h2>AI finding</h2><div class="dx">${p.gradcamUrl || img ? `<img src="${esc(p.gradcamUrl || img)}" alt="Grad-CAM Chest X-ray"/>` : ''}<div>
<div class="big">${esc(p.disease)}</div><p><span class="pill">Confidence ${formatPercent(p.confidence)}</span> &nbsp; <span class="pill" style="background:#f7ebe2;color:#9a5530">Uncertainty ± ${formatPercent(p.uncertainty)} (${p.uncertaintyLevel})</span></p>
<p>${esc(p.findings ?? 'Classification result; clinical review required.')}</p><p class="muted">Uncertainty ± ${formatPercent(p.uncertainty)} · Prediction source ${esc(p.predictionSource ?? 'AI')}</p></div></div>
<h2>All 15 class probabilities</h2><table>${rows}</table>
<h2>Model</h2><div class="grid kv"><div><b>Model</b>${MODEL_INFO.name} ${p.modelVersion}</div><div><b>Explainability</b>${MODEL_INFO.explainability}</div>
<div><b>Inference</b>${p.inferenceMs ?? 'Not recorded'} ms</div><div><b>Prediction source</b>${esc(p.predictionSource ?? 'AI')}</div><div><b>Prediction timestamp</b>${formatDateTime(p.createdAt)}</div><div><b>Reviewed by</b>${esc(p.reviewedBy ?? 'Pending review')}</div></div>
<div class="disc"><b>Medical disclaimer.</b> This report is generated by an AI decision-support system and is intended to assist, not replace, the judgement of a qualified clinician. Findings must be confirmed by a radiologist before any clinical decision.</div>
<footer class="muted" style="margin-top:10px;border-top:1px solid #cbd5e1;padding-top:6px;font-size:9.5px">Confidential patient information · LungXAI</footer>
</body></html>`;
}
/** Opens a printable report window and triggers the print dialog (Save as PDF). */
export function printReport(html) {
  const win = window.open('', '_blank', 'width=900,height=700');
  if (!win) {
    // Fallback to hidden iframe if popups are blocked
    const frame = document.createElement('iframe');
    frame.setAttribute('aria-hidden', 'true');
    frame.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0';
    document.body.appendChild(frame);
    const doc = frame.contentDocument;
    doc.open();
    doc.write(html);
    doc.close();
    setTimeout(() => {
      frame.contentWindow?.focus();
      frame.contentWindow?.print();
      setTimeout(() => frame.remove(), 1500);
    }, 250);
    return;
  }
  win.document.open();
  win.document.write(html);
  win.document.close();
  win.focus();
  setTimeout(() => {
    win.print();
  }, 250);
}

/**
 * Isolated Hidden Iframe Prescription Printing Utility
 * Eliminates browser CSS conflicts, parent overflow clipping, and multi-page spillovers.
 * Guarantees a pristine, single-page A4 medical letterhead.
 */

export const printPrescriptionDocument = (rx) => {
  if (!rx) return;

  // 1. Locate or create isolated printing iframe
  let iframe = document.getElementById("dr-ghulam-rx-print-iframe");
  if (!iframe) {
    iframe = document.createElement("iframe");
    iframe.id = "dr-ghulam-rx-print-iframe";
    iframe.style.position = "fixed";
    iframe.style.right = "0";
    iframe.style.bottom = "0";
    iframe.style.width = "0";
    iframe.style.height = "0";
    iframe.style.border = "none";
    iframe.style.visibility = "hidden";
    document.body.appendChild(iframe);
  }

  // Format date helper
  const formatDate = (dateStr) => {
    if (!dateStr) return new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
    try {
      return new Date(dateStr).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
    } catch {
      return dateStr;
    }
  };

  const formattedDate = formatDate(rx.appointment_date || rx.appointment_datetime);
  const formattedFollowUp = rx.follow_up_date ? formatDate(rx.follow_up_date) : null;
  const printTimestamp = new Date().toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const medicines = Array.isArray(rx.medicines) && rx.medicines.length > 0
    ? rx.medicines
    : [
        {
          name: "Tab. Omeprazole (Risek)",
          dosage: "40mg",
          timing: "1-0-0 (Morning - Empty Stomach)",
          duration: "14 Days",
          instructions: "Take with plain water 30 minutes before breakfast.",
        },
      ];

  // Check if vitals exist
  const hasVitals = !!(rx.blood_pressure || rx.weight || rx.blood_sugar || rx.temperature || rx.pulse_rate);

  // Generate medicines table rows
  const medicinesRowsHtml = medicines
    .map(
      (med, index) => `
      <tr>
        <td class="text-center font-bold text-gray-500">${index + 1}</td>
        <td>
          <div class="med-name">${escapeHtml(med.name || "Medicine")}</div>
        </td>
        <td class="med-dosage">${escapeHtml(med.dosage || "-")}</td>
        <td class="med-timing font-medium">${escapeHtml(med.timing || "-")}</td>
        <td class="med-duration">${escapeHtml(med.duration || "-")}</td>
        <td class="med-instructions">${escapeHtml(med.instructions || "-")}</td>
      </tr>
    `
    )
    .join("");

  const htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Prescription - ${escapeHtml(rx.patient_name || "Patient")}</title>
  <style>
    @page {
      size: A4 portrait;
      margin: 8mm 10mm 8mm 10mm;
    }
    *, *::before, *::after {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      font-size: 11px;
      line-height: 1.3;
      color: #0f172a;
      background: #ffffff;
      width: 100%;
    }
    .prescription-container {
      width: 100%;
      max-width: 100%;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      min-height: 980px; /* fills A4 comfortably without page 2 spill */
      max-height: 1060px;
    }
    
    /* Top Header */
    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      border-bottom: 2.5px solid #065f46;
      padding-bottom: 8px;
      margin-bottom: 8px;
    }
    .doc-brand {
      max-width: 62%;
    }
    .doc-name {
      font-size: 20px;
      font-weight: 900;
      color: #064e3b;
      letter-spacing: -0.3px;
      line-height: 1.1;
      text-transform: uppercase;
    }
    .doc-degrees {
      font-size: 10.5px;
      font-weight: 700;
      color: #1e293b;
      margin-top: 3px;
    }
    .doc-title {
      font-size: 10px;
      font-weight: 600;
      color: #047857;
      margin-top: 1px;
    }
    .doc-dept {
      font-size: 9.5px;
      font-weight: 700;
      color: #0f766e;
      margin-top: 1px;
    }
    .clinic-info {
      text-align: right;
      max-width: 38%;
      font-size: 10px;
      color: #334155;
      line-height: 1.35;
    }
    .clinic-name {
      font-size: 11.5px;
      font-weight: 800;
      color: #0f172a;
    }
    .clinic-address {
      font-size: 9.5px;
      color: #475569;
    }
    .clinic-contact {
      font-size: 10px;
      font-weight: 800;
      color: #065f46;
      margin-top: 2px;
    }

    /* Patient Info Strip */
    .patient-bar {
      display: grid;
      grid-template-columns: 2.2fr 1.3fr 1.4fr 1.6fr;
      gap: 6px;
      background: #f8fafc;
      border: 1px solid #cbd5e1;
      border-radius: 6px;
      padding: 6px 10px;
      margin-bottom: 8px;
    }
    .info-label {
      font-size: 8.5px;
      font-weight: 800;
      text-transform: uppercase;
      color: #64748b;
      letter-spacing: 0.5px;
      display: block;
      margin-bottom: 1px;
    }
    .info-val {
      font-size: 11px;
      font-weight: 700;
      color: #0f172a;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    /* Vitals Strip */
    .vitals-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      background: #ecfdf5;
      border: 1px solid #a7f3d0;
      border-radius: 6px;
      padding: 5px 12px;
      margin-bottom: 8px;
      font-size: 10px;
    }
    .vital-item {
      display: flex;
      align-items: center;
      gap: 4px;
    }
    .vital-title {
      font-weight: 700;
      color: #065f46;
    }
    .vital-num {
      font-weight: 900;
      color: #0f172a;
    }

    /* Symptoms / Chief Complaints */
    .complaints-box {
      font-size: 10px;
      line-height: 1.35;
      margin-bottom: 8px;
      padding: 4px 8px;
      background: #f1f5f9;
      border-left: 3px solid #0d9488;
      border-radius: 0 4px 4px 0;
    }
    .complaints-label {
      font-weight: 800;
      color: #0f766e;
      margin-right: 4px;
    }

    /* Rx Header */
    .rx-header-row {
      display: flex;
      align-items: center;
      gap: 6px;
      margin-bottom: 4px;
    }
    .rx-symbol {
      font-family: "Georgia", serif;
      font-size: 18px;
      font-weight: 900;
      color: #065f46;
      line-height: 1;
    }
    .rx-section-title {
      font-size: 11px;
      font-weight: 800;
      color: #065f46;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    /* Medicines Table */
    table.med-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 10px;
      margin-bottom: 8px;
    }
    table.med-table th {
      background: #f1f5f9;
      color: #1e293b;
      font-weight: 800;
      text-align: left;
      padding: 5px 6px;
      border: 1px solid #cbd5e1;
      font-size: 9.5px;
      text-transform: uppercase;
    }
    table.med-table td {
      padding: 5px 6px;
      border: 1px solid #e2e8f0;
      vertical-align: middle;
    }
    table.med-table tr:nth-child(even) td {
      background: #fafafa;
    }
    .med-name {
      font-weight: 800;
      color: #0f172a;
      font-size: 10.5px;
    }
    .med-dosage {
      font-weight: 700;
      color: #0f766e;
    }
    .med-timing {
      color: #1e293b;
    }
    .med-duration {
      font-weight: 600;
      color: #334155;
    }
    .med-instructions {
      font-style: italic;
      color: #475569;
    }

    /* Tests Box */
    .tests-box {
      background: #f8fafc;
      border: 1px solid #cbd5e1;
      border-radius: 6px;
      padding: 5px 9px;
      margin-bottom: 8px;
      font-size: 10px;
    }
    .tests-label {
      font-weight: 800;
      color: #0f172a;
      margin-right: 5px;
    }

    /* Diet Planning Section */
    .diet-container {
      border: 1.5px solid #f59e0b;
      background: #fffbeb;
      border-radius: 6px;
      padding: 6px 9px;
      margin-bottom: 8px;
    }
    .diet-banner {
      font-size: 9.5px;
      font-weight: 900;
      color: #78350f;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      margin-bottom: 4px;
      display: flex;
      align-items: center;
      gap: 4px;
    }
    .diet-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
      font-size: 9.5px;
      line-height: 1.35;
    }
    .diet-col {
      background: #ffffff;
      border-radius: 4px;
      padding: 4px 7px;
      border: 1px solid #fde68a;
    }
    .diet-allowed-title {
      font-weight: 800;
      color: #047857;
      margin-bottom: 2px;
    }
    .diet-restricted-title {
      font-weight: 800;
      color: #b91c1c;
      margin-bottom: 2px;
    }
    .diet-notes {
      font-size: 9px;
      color: #451a03;
      margin-top: 4px;
      padding-top: 3px;
      border-top: 1px dashed #fcd34d;
    }

    /* Advice & Footer */
    .footer-section {
      margin-top: auto;
      padding-top: 6px;
      border-top: 1.5px solid #cbd5e1;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
    }
    .advice-col {
      max-width: 65%;
      font-size: 9.5px;
      line-height: 1.35;
    }
    .advice-text {
      color: #1e293b;
      margin-bottom: 2px;
    }
    .followup-text {
      font-weight: 800;
      color: #065f46;
      margin-bottom: 3px;
    }
    .print-timestamp {
      font-size: 8px;
      color: #94a3b8;
    }
    .signature-col {
      text-align: center;
      min-width: 180px;
    }
    .signature-line {
      border-top: 1.5px solid #0f172a;
      padding-top: 4px;
      margin-top: 36px;
    }
    .doc-sign-name {
      font-size: 11px;
      font-weight: 900;
      color: #0f172a;
    }
    .doc-sign-title {
      font-size: 9px;
      color: #64748b;
    }
  </style>
</head>
<body>
  <div class="prescription-container">
    <!-- Top Part -->
    <div>
      <!-- Clinic & Doctor Header -->
      <div class="header">
        <div class="doc-brand">
          <div class="doc-name">Dr. Ghulam Abbas Gill</div>
          <div class="doc-degrees">MBBS, MCPS (Medicine), FCPS (Gastroenterology), CHPE</div>
          <div class="doc-title">Consultant Gastroenterologist, Hepatologist & Interventional Endoscopist</div>
          <div class="doc-dept">Assistant Professor & Head of Department</div>
        </div>
        <div class="clinic-info">
          <div class="clinic-name">${escapeHtml(rx.clinic_hospital || "Life Line Hospital, Lahore")}</div>
          <div class="clinic-address">Johar Town, Lahore • Al Shafi Specialist Clinic</div>
          <div class="clinic-contact">Helpline: +92 333 7223326</div>
        </div>
      </div>

      <!-- Patient Information -->
      <div class="patient-bar">
        <div>
          <span class="info-label">Patient Name</span>
          <span class="info-val">${escapeHtml(rx.patient_name || "Patient")}</span>
        </div>
        <div>
          <span class="info-label">Age / Gender</span>
          <span class="info-val">${escapeHtml(rx.patient_age || "N/A")} / ${escapeHtml(rx.patient_gender || "Male")}</span>
        </div>
        <div>
          <span class="info-label">Date</span>
          <span class="info-val">${escapeHtml(formattedDate)}</span>
        </div>
        <div>
          <span class="info-label">Token / Contact</span>
          <span class="info-val">#${escapeHtml(String(rx.token_id || "1"))} • ${escapeHtml(rx.patient_phone || "N/A")}</span>
        </div>
      </div>

      <!-- Vitals (If available) -->
      ${
        hasVitals
          ? `
      <div class="vitals-bar">
        ${rx.blood_pressure ? `<div class="vital-item"><span class="vital-title">BP:</span> <span class="vital-num">${escapeHtml(rx.blood_pressure)}</span></div>` : ""}
        ${rx.weight ? `<div class="vital-item"><span class="vital-title">Weight:</span> <span class="vital-num">${escapeHtml(rx.weight)}</span></div>` : ""}
        ${rx.blood_sugar ? `<div class="vital-item"><span class="vital-title">Sugar:</span> <span class="vital-num">${escapeHtml(rx.blood_sugar)}</span></div>` : ""}
        ${rx.temperature ? `<div class="vital-item"><span class="vital-title">Temp:</span> <span class="vital-num">${escapeHtml(rx.temperature)}</span></div>` : ""}
        ${rx.pulse_rate ? `<div class="vital-item"><span class="vital-title">Pulse:</span> <span class="vital-num">${escapeHtml(rx.pulse_rate)}</span></div>` : ""}
      </div>
      `
          : ""
      }

      <!-- Complaints / History -->
      ${
        rx.symptoms
          ? `
      <div class="complaints-box">
        <span class="complaints-label">Chief Complaints / History:</span>
        <span>${escapeHtml(rx.symptoms)}</span>
      </div>
      `
          : ""
      }

      <!-- Medicines Table -->
      <div class="rx-header-row">
        <span class="rx-symbol">℞</span>
        <span class="rx-section-title">Prescribed Medicines</span>
      </div>

      <table class="med-table">
        <thead>
          <tr>
            <th style="width: 25px; text-align: center;">#</th>
            <th style="width: 28%;">Medicine Name</th>
            <th style="width: 12%;">Dosage</th>
            <th style="width: 24%;">Timing & Frequency</th>
            <th style="width: 12%;">Duration</th>
            <th style="width: 24%;">Instructions</th>
          </tr>
        </thead>
        <tbody>
          ${medicinesRowsHtml}
        </tbody>
      </table>

      <!-- Diagnostic Tests -->
      ${
        rx.suggested_tests
          ? `
      <div class="tests-box">
        <span class="tests-label">Recommended Diagnostic Tests:</span>
        <strong>${escapeHtml(rx.suggested_tests)}</strong>
      </div>
      `
          : ""
      }

      <!-- Diet Planning Guidelines -->
      ${
        rx.diet_allowed || rx.diet_avoid
          ? `
      <div class="diet-container">
        <div class="diet-banner">Clinical Diet Planning (Gastroenterology Guidelines)</div>
        <div class="diet-grid">
          ${
            rx.diet_allowed
              ? `
          <div class="diet-col">
            <div class="diet-allowed-title">✅ Allowed Foods (کیا کھانا ہے):</div>
            <div>${escapeHtml(rx.diet_allowed)}</div>
          </div>
          `
              : ""
          }
          ${
            rx.diet_avoid
              ? `
          <div class="diet-col">
            <div class="diet-restricted-title">❌ Restricted Foods (کیا نہیں کھانا):</div>
            <div>${escapeHtml(rx.diet_avoid)}</div>
          </div>
          `
              : ""
          }
        </div>
        ${
          rx.diet_notes
            ? `<div class="diet-notes"><strong>Diet Instructions:</strong> ${escapeHtml(rx.diet_notes)}</div>`
            : ""
        }
      </div>
      `
          : ""
      }
    </div>

    <!-- Bottom Footer Part -->
    <div class="footer-section">
      <div class="advice-col">
        ${
          rx.doctor_advice
            ? `<div class="advice-text"><strong>General Advice:</strong> ${escapeHtml(rx.doctor_advice)}</div>`
            : ""
        }
        ${
          formattedFollowUp
            ? `<div class="followup-text">Next Follow-up Visit: ${escapeHtml(formattedFollowUp)}</div>`
            : ""
        }
        <div class="print-timestamp">
          Official Electronic Health Record • Printed: ${printTimestamp} • Dr. Ghulam Abbas Practice
        </div>
      </div>

      <div class="signature-col">
        <div class="signature-line">
          <div class="doc-sign-name">Dr. Ghulam Abbas Gill</div>
          <div class="doc-sign-title">Authorized Signature & Stamp</div>
        </div>
      </div>
    </div>
  </div>
</body>
</html>
  `;

  // Write into hidden iframe
  const doc = iframe.contentWindow.document;
  doc.open();
  doc.write(htmlContent);
  doc.close();

  // Print after layout is ready
  setTimeout(() => {
    try {
      iframe.contentWindow.focus();
      iframe.contentWindow.print();
    } catch (e) {
      console.error("Iframe print error:", e);
      window.print();
    }
  }, 250);
};

// Safe HTML Escape
function escapeHtml(text) {
  if (!text) return "";
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

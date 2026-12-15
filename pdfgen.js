// Pure-JS PDF 1.4 Generator for Registration Forms & Case Profiles (Zero external dependencies, safe offline & GitHub Pages)
(function (global) {
  function sanitizePdfText(str) {
    return String(str == null ? "" : str)
      .replace(/[^\x20-\x7E]/g, " ")
      .replace(/\\/g, "\\\\")
      .replace(/\(/g, "\\(")
      .replace(/\)/g, "\\)");
  }

  function wrapLines(text, maxChars) {
    const words = String(text || "").split(/\s+/);
    const lines = [];
    let current = "";
    words.forEach(w => {
      if (!current) {
        current = w;
      } else if ((current + " " + w).length <= maxChars) {
        current += " " + w;
      } else {
        lines.push(current);
        current = w;
      }
    });
    if (current) lines.push(current);
    return lines.length ? lines : [""];
  }

  function buildPdfBlob(title, subtitle, rows) {
    const pageWidth = 595;
    const pageHeight = 842;
    const margin = 48;
    const pages = [];
    let ops = [];
    let y = pageHeight - 54;

    function pushHeader() {
      ops.push("0.180 0.302 0.212 rg"); // #2E4D36
      ops.push(`${margin} ${pageHeight - 86} ${pageWidth - margin * 2} 46 re f`);
      ops.push("0.965 0.973 0.953 rg"); // #F6F8F3
      ops.push(`BT /F2 16 Tf ${margin + 14} ${pageHeight - 62} Td (${sanitizePdfText(title)}) Tj ET`);
      ops.push(`BT /F1 9 Tf ${margin + 14} ${pageHeight - 76} Td (${sanitizePdfText(subtitle)}) Tj ET`);
      ops.push("0.122 0.161 0.129 rg"); // #1F2921
      y = pageHeight - 114;
    }

    function ensureSpace(needed) {
      if (y - needed < 62) {
        ops.push("0.45 0.52 0.45 rg");
        ops.push(`BT /F1 8 Tf ${margin} 30 Td (OBOGOTI Civic & Service Bridge | Generated ${sanitizePdfText(new Date().toISOString())}) Tj ET`);
        pages.push(ops.join("\n"));
        ops = [];
        pushHeader();
      }
    }

    pushHeader();

    rows.forEach(row => {
      if (row.section) {
        ensureSpace(28);
        y -= 6;
        ops.push("0.643 0.706 0.604 rg");
        ops.push(`${margin} ${y - 4} ${pageWidth - margin * 2} 18 re f`);
        ops.push("0.180 0.302 0.212 rg");
        ops.push(`BT /F2 10 Tf ${margin + 8} ${y + 1} Td (${sanitizePdfText(row.section)}) Tj ET`);
        ops.push("0.122 0.161 0.129 rg");
        y -= 22;
        return;
      }
      const label = sanitizePdfText(row.label || "");
      const valueLines = wrapLines(row.value || "N/A", 64);
      ensureSpace(14 * valueLines.length + 8);
      ops.push("0.290 0.333 0.298 rg");
      ops.push(`BT /F2 9 Tf ${margin} ${y} Td (${label}:) Tj ET`);
      ops.push("0.122 0.161 0.129 rg");
      valueLines.forEach((line, idx) => {
        ops.push(`BT /F1 9 Tf ${margin + 155} ${y - idx * 13} Td (${sanitizePdfText(line)}) Tj ET`);
      });
      y -= Math.max(17, valueLines.length * 13 + 5);
    });

    ops.push("0.45 0.52 0.45 rg");
    ops.push(`BT /F1 8 Tf ${margin} 30 Td (OBOGOTI Official Record | Developed by Team SKICON | Generated ${sanitizePdfText(new Date().toISOString())}) Tj ET`);
    pages.push(ops.join("\n"));

    // Assemble PDF objects
    const objects = [];
    const pageObjIds = [];
    // 1: Catalog, 2: Pages, 3: Font F1 (Helvetica), 4: Font F2 (Helvetica-Bold)
    objects.push("1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj");
    objects.push(""); // placeholder for 2 0 obj
    objects.push("3 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj");
    objects.push("4 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >> endobj");

    let nextId = 5;
    pages.forEach(stream => {
      const contentId = nextId++;
      const pageId = nextId++;
      objects.push(`${contentId} 0 obj << /Length ${stream.length} >> stream\n${stream}\nendstream endobj`);
      objects.push(`${pageId} 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentId} 0 R >> endobj`);
      pageObjIds.push(`${pageId} 0 R`);
    });

    objects[1] = `2 0 obj << /Type /Pages /Kids [${pageObjIds.join(" ")}] /Count ${pageObjIds.length} >> endobj`;

    let pdf = "%PDF-1.4\n";
    const offsets = [0];
    objects.forEach(obj => {
      offsets.push(pdf.length);
      pdf += obj + "\n";
    });
    const xrefPos = pdf.length;
    pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
    for (let i = 1; i <= objects.length; i++) {
      pdf += String(offsets[i]).padStart(10, "0") + " 00000 n \n";
    }
    pdf += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`;

    return new Blob([pdf], { type: "application/pdf" });
  }

  function downloadPdf(filename, title, subtitle, rows) {
    const blob = buildPdfBlob(title, subtitle, rows);
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      URL.revokeObjectURL(url);
      a.remove();
    }, 1000);
    return blob;
  }

  global.PdfExport = {
    downloadRegistrationPdf(user) {
      const addr = user.address || {};
      const rows = [
        { section: "APPLICANT & ROLE SUMMARY" },
        { label: "Applicant ID", value: user.id },
        { label: "Full Name", value: user.name },
        { label: "Primary Phone (Locked)", value: `+88 ${user.phone}` },
        { label: "Email Address", value: user.email || "Not Provided" },
        { label: "Assigned Role", value: user.roleTitle || user.accountType },
        { label: "Account Classification", value: user.accountType },
        { label: "Approval Status", value: user.approvalStatus },
        { section: "SECTION 1 - PRESENT ADDRESS & PRIMARY VERIFICATION" },
        { label: "Division", value: addr.division || "N/A" },
        { label: "District", value: addr.district || "N/A" },
        { label: "Upazila / Thana", value: addr.upazila || "N/A" },
        { label: "Area Type", value: addr.areaType || "N/A" },
        { label: "Ward / Union", value: addr.wardUnion || "N/A" },
        { label: "City Corp Ward No", value: addr.cityWardNo || "N/A" },
        { label: "House / Road", value: addr.houseRoad || "N/A" },
        { label: "Primary Verification Type", value: user.primaryVerificationType || "National ID (NID)" },
        { section: "SECTION 2 - IDENTITY DOCUMENTS" },
        { label: "Birth Certificate No", value: user.birthCert || "N/A" },
        { label: "National ID (NID)", value: user.nid || "N/A" },
        { label: "Passport Number", value: user.passport || "N/A" },
        { label: "Face Photo Attached", value: user.facePhotoName || "None" },
        { section: "SECTION 3 - PARENTAL INFORMATION" },
        { label: "Father's Name", value: user.fatherName || "N/A" },
        { label: "Father's Birth Cert No", value: user.fatherBirthCert || "N/A" },
        { label: "Father's NID", value: user.fatherNid || "N/A" },
        { label: "Father's Passport No", value: user.fatherPassport || "N/A" },
        { label: "Mother's Name", value: user.motherName || "N/A" },
        { label: "Mother's Birth Cert No", value: user.motherBirthCert || "N/A" },
        { label: "Mother's NID", value: user.motherNid || "N/A" },
        { label: "Mother's Passport No", value: user.motherPassport || "N/A" }
      ];
      return downloadPdf(
        `OBOGOTI_Registration_${user.id}.pdf`,
        "OBOGOTI - OFFICIAL REGISTRATION FORM",
        `Approved Citizen / Authority Registration Record | Ref: ${user.id}`,
        rows
      );
    },

    downloadCaseProfilePdf(report) {
      const rows = [
        { section: "CASE TRACKING & ROUTING SUMMARY" },
        { label: "Tracking / Case ID", value: report.id },
        { label: "Form Domain", value: report.formType },
        { label: "Sector", value: report.sector },
        { label: "Category / Complaint Type", value: report.category },
        { label: "Current Status", value: report.status },
        { label: "Escalated", value: report.escalated ? "YES" : "NO" },
        { label: "Assigned Level", value: `Level ${report.currentLevel}` },
        { label: "Assigned Authority Role", value: report.assignedRoleTitle },
        { label: "Filed Date", value: report.createdAt ? report.createdAt.slice(0, 10) : "N/A" },
        { label: "Case Holding Limit", value: `${report.caseHoldingLimitDays || 3} Days` },
        { section: "INCIDENT & LOCATION DETAILS" },
        { label: "Subject / Problem Type", value: report.subject || report.problemType || report.category },
        { label: "Incident Date / Time", value: `${report.incidentDate || "N/A"} ${report.incidentTime || ""}`.trim() },
        { label: "District", value: report.district || "N/A" },
        { label: "Upazila / Thana", value: report.upazila || "N/A" },
        { label: "Union / Ward", value: report.unionWard || "N/A" },
        { label: "Full Location / Address", value: report.location || "N/A" },
        { label: "Description", value: report.description || "N/A" },
        { section: "PARTIES & CONTACT" },
        { label: "Reporter Name", value: report.confidential ? "CONFIDENTIAL (PROTECTED)" : (report.reporterName || "Citizen") },
        { label: "Contact Number", value: report.confidential ? "CONFIDENTIAL" : (report.contactNumber || "N/A") },
        { label: "Victim Info", value: report.victimInfo || "N/A" },
        { label: "Suspect Info", value: report.suspectInfo || "N/A" },
        { label: "Witness Info", value: report.witnessInfo || "N/A" },
        { label: "Consumer / Identity Ref", value: report.identityOrAccountRef || "N/A" },
        { label: "Evidence Attachment", value: report.evidenceName || "None" },
        { section: "WORKFLOW ESCALATION LOG" }
      ];
      (report.history || []).forEach((h, i) => {
        rows.push({
          label: `Event ${i + 1} (${String(h.at || "").slice(0, 10)})`,
          value: `${h.action} - ${h.detail}`
        });
      });
      return downloadPdf(
        `OBOGOTI_Case_${report.id}.pdf`,
        "OBOGOTI - CASE PROFILE DOSSIER",
        `Automated Routing & Escalation Record | Case ID: ${report.id}`,
        rows
      );
    }
  };
})(window);

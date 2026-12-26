// OBOGOTI Workflow Engine, Sector Role Hierarchies & Supabase Primary Integration
(function (global) {
  const STORAGE_KEY = "obogoti_platform_state_v1";
  const SESSION_KEY = "obogoti_session_v1";
  const sb = () => global.SupabaseClient;

  const SECTORS = {
    electricity: {
      key: "electricity",
      label: "Electricity Supply Related",
      formType: "Utility Service",
      holdingLimitDays: 3,
      batchLimit: 10,
      minCheckedRequired: 6,
      levels: [
        { level: 1, title: "Local Sub-station / NOCS Staff" },
        { level: 2, title: "Line Team / Emergency Line Team" },
        { level: 3, title: "Billing Team / Customer Centre Staff" },
        { level: 4, title: "Meter Section Staff" },
        { level: 5, title: "Prepaid / NOCS Cell Staff" },
        { level: 6, title: "XEN (Executive Engineer) / Sub-station XEN" },
        { level: 7, title: "Circle (SE - Superintending Engineer) Engineer" },
        { level: 8, title: "Chief Engineer" },
        { level: 9, title: "Grievance Redress Officer (GRO)" },
        { level: 10, title: "Appellate Officer" },
        { level: 11, title: "Power Division / BERC (Bangladesh Energy Regulatory Commission)" }
      ]
    },
    gas: {
      key: "gas",
      label: "Gas Supply Related",
      formType: "Utility Service",
      holdingLimitDays: 3,
      batchLimit: 10,
      minCheckedRequired: 6,
      levels: [
        { level: 1, title: "Assistant Manager" },
        { level: 2, title: "Deputy Manager / Manager" },
        { level: 3, title: "Deputy General Manager (DGM)" },
        { level: 4, title: "General Manager (GM)" },
        { level: 5, title: "Deputy Managing Director (DMD)" },
        { level: 6, title: "Managing Director (MD)" },
        { level: 7, title: "Chairman, Petrobangla" },
        { level: 8, title: "Secretary, Energy and Mineral Resources Division" },
        { level: 9, title: "State Minister, Power, Energy and Mineral Resources" },
        { level: 11, title: "Minister, Power, Energy and Mineral Resources" }
      ]
    },
    water_wasa: {
      key: "water_wasa",
      label: "Water Supply Related (Dhaka & WASA Cities)",
      formType: "Utility Service",
      holdingLimitDays: 3,
      batchLimit: 10,
      minCheckedRequired: 6,
      levels: [
        { level: 1, title: "Assistant Engineer (Sohokari Prokowshali)" },
        { level: 2, title: "Executive Engineer (Nirbahi Prokowshali)" },
        { level: 3, title: "Superintending Engineer (Tottwabodhayok Prokowshali)" },
        { level: 4, title: "Chief Engineer (Prodhan Prokowshali) and Additional Chief Engineers" },
        { level: 5, title: "Managing Director (MD), WASA" },
        { level: 6, title: "Chairman, WASA Board" },
        { level: 7, title: "Secretary, Local Government Division" },
        { level: 8, title: "State Minister, LGRD" },
        { level: 9, title: "Minister, LGRD (Local Government, Rural Development and Co-operatives)" }
      ]
    },
    water_dphe: {
      key: "water_dphe",
      label: "Water Supply Related (DPHE - Districts & Upazilas)",
      formType: "Utility Service",
      holdingLimitDays: 3,
      batchLimit: 10,
      minCheckedRequired: 6,
      levels: [
        { level: 1, title: "Assistant Engineer, DPHE" },
        { level: 2, title: "Deputy Assistant Engineer, DPHE" },
        { level: 3, title: "Executive Engineer, DPHE" },
        { level: 4, title: "Superintending Engineer, DPHE" },
        { level: 5, title: "Additional Chief Engineer, DPHE" },
        { level: 6, title: "Chief Engineer, DPHE" }
      ]
    },
    water_bwdb: {
      key: "water_bwdb",
      label: "Water & River Infrastructure (BWDB - Floods & Irrigation)",
      formType: "Utility Service",
      holdingLimitDays: 3,
      batchLimit: 10,
      minCheckedRequired: 6,
      levels: [
        { level: 1, title: "Assistant Engineer, BWDB" },
        { level: 2, title: "Sub-Divisional Engineer, BWDB" },
        { level: 3, title: "Executive Engineer, BWDB" },
        { level: 4, title: "Superintending Engineer, BWDB" },
        { level: 5, title: "Chief Engineer, BWDB" },
        { level: 6, title: "Director General, BWDB" },
        { level: 7, title: "Secretary, Water Resources Division" },
        { level: 8, title: "Minister, Water Resources" }
      ]
    },
    local: {
      key: "local",
      label: "Local Reporting Sector",
      formType: "Social Service",
      holdingLimitDays: 4,
      batchLimit: 10,
      minCheckedRequired: 6,
      levels: [
        { level: 1, title: "Ward Councilor" },
        { level: 2, title: "Ward Councilor (Review Desk)" },
        { level: 3, title: "Zonal Councilor (City Corporation Zone) / UNO" },
        { level: 4, title: "Pradhan Powder (City Corporation) / Municipal Councilor Officer" },
        { level: 5, title: "Administration / Administrator" },
        { level: 6, title: "Area, Local Government Department" },
        { level: 7, title: "Minister/Advisor, Local Government, Rural Development and Cooperatives" },
        { level: 8, title: "National Consumer Complaint Centre (NCCC) - Intake Desk" },
        { level: 9, title: "Director General (DG) or Empowered Officer" },
        { level: 10, title: "Divisional Deputy Director or District Assistant Director" },
        { level: 11, title: "Investigating & Hearing Officer" },
        { level: 12, title: "District Magistrate (Alternative Jurisdiction)" }
      ]
    },
    crime: {
      key: "crime",
      label: "Crime Sector",
      formType: "Crime Report",
      holdingLimitDays: 2,
      batchLimit: 10,
      minCheckedRequired: 6,
      levels: [
        { level: 1, title: "OC (Station)" },
        { level: 2, title: "Assistant Commissioner (AC) / ASP Circle DC (DMP Zone) / Additional Superintendent of Police" },
        { level: 3, title: "Additional Police Commissioner / Superintendent of Police (SP)" },
        { level: 4, title: "Police Commissioner (Metro) / DIG (Range)" },
        { level: 5, title: "Inspector General of Police (IGP)" },
        { level: 6, title: "Secretary, Public Safety Division, Ministry of Home Affairs" },
        { level: 7, title: "Minister/Advisor, Ministry of Home Affairs" }
      ]
    }
  };

  const CRIME_CATEGORY_LIMITS = {
    "Murder": 1,
    "Manslaughter (not murder)": 1,
    "Causing death by negligence": 1,
    "Rash or negligent driving": 30,
    "Hurt/grievous hurt": 15,
    "Acid attack (grievous)": 3,
    "Kidnapping": 3,
    "Wrongful confinement": 15,
    "Theft": 35,
    "Robbery / dacoity": 15,
    "Extortion": 20,
    "Cheating": 50,
    "Criminal breach of trust": 35,
    "Forgery": 35,
    "Mischief / vandalize (damage)": 3,
    "Trespass": 50,
    "Defamation": 10,
    "Criminal threat/Cyber bullying": 10,
    "Insulting a woman's modesty": 10,
    "Bribery by a public servant": 20,
    "Fire or explosive negligence": 2,
    "Sexual Assult / Rape / Molestation": 1
  };

  const WASA_DISTRICTS = ["Dhaka", "Chattogram", "Khulna", "Rajshahi", "Sylhet"];

  function sanitizeText(val) {
    return String(val == null ? "" : val).replace(/[<>]/g, "").trim();
  }

  function generateSecureOtp() {
    const arr = new Uint32Array(1);
    if (global.crypto && global.crypto.getRandomValues) {
      global.crypto.getRandomValues(arr);
    } else {
      arr[0] = Math.floor(Math.random() * 900000) + 100000;
    }
    return String(100000 + (arr[0] % 900000));
  }

  function getAllRoleOptions() {
    const groups = [
      { group: "Citizen Access", roles: [{ sectorKey: "citizen", level: 0, title: "Civil Citizen", accountType: "Civil Citizen" }] },
      { group: "1. Electricity Sector Titles", roles: SECTORS.electricity.levels.map(l => ({ sectorKey: "electricity", level: l.level, title: `Level ${l.level}: ${l.title}`, rawTitle: l.title, accountType: "Special User" })) },
      { group: "2. Gas Sector Titles", roles: SECTORS.gas.levels.map(l => ({ sectorKey: "gas", level: l.level, title: `Level ${l.level}: ${l.title}`, rawTitle: l.title, accountType: "Special User" })) },
      { group: "3A. Water & Infrastructure (WASA Cities)", roles: SECTORS.water_wasa.levels.map(l => ({ sectorKey: "water_wasa", level: l.level, title: `Level ${l.level}: ${l.title}`, rawTitle: l.title, accountType: "Special User" })) },
      { group: "3B. Water & Infrastructure (DPHE Countrywide)", roles: SECTORS.water_dphe.levels.map(l => ({ sectorKey: "water_dphe", level: l.level, title: `Level ${l.level}: ${l.title}`, rawTitle: l.title, accountType: "Special User" })) },
      { group: "3C. Water & Infrastructure (BWDB Rivers/Floods)", roles: SECTORS.water_bwdb.levels.map(l => ({ sectorKey: "water_bwdb", level: l.level, title: `Level ${l.level}: ${l.title}`, rawTitle: l.title, accountType: "Special User" })) },
      { group: "4. Local Reporting Sector Titles", roles: SECTORS.local.levels.map(l => ({ sectorKey: "local", level: l.level, title: `Level ${l.level}: ${l.title}`, rawTitle: l.title, accountType: "Special User" })) },
      { group: "5. Crime Sector Titles", roles: SECTORS.crime.levels.map(l => ({ sectorKey: "crime", level: l.level, title: `Level ${l.level}: ${l.title}`, rawTitle: l.title, accountType: "Special User" })) }
    ];
    return groups;
  }

  function getFlatRoleTitles() {
    const out = [];
    Object.values(SECTORS).forEach(sec => {
      sec.levels.forEach(l => {
        out.push({
          sectorKey: sec.key,
          sectorLabel: sec.label,
          level: l.level,
          rawTitle: l.title,
          display: `${sec.label} - Level ${l.level}: ${l.title}`
        });
      });
    });
    return out;
  }

  function emptyState() {
    return {
      users: [],
      reports: [],
      profileEdits: [],
      roleMessages: [],
      simulatedOffsetDays: 0
    };
  }

  function mapProfileFromDb(row) {
    if (!row) return null;
    return {
      id: row.id,
      authUserId: row.auth_user_id || null,
      name: row.name,
      phone: row.phone,
      email: row.email || "",
      accountType: row.account_type || "Civil Citizen",
      isAdmin: Boolean(row.is_admin),
      roleSector: row.role_sector || "citizen",
      roleLevel: Number(row.role_level || 0),
      roleTitle: row.role_title || "Civil Citizen",
      approvalStatus: row.approval_status || "Pending",
      address: row.address || {},
      primaryVerificationType: row.primary_verification_type || "National ID (NID)",
      birthCert: row.birth_cert || "",
      nid: row.nid || "",
      passport: row.passport || "",
      facePhotoName: row.face_photo_name || "",
      facePhotoDataUrl: row.face_photo_data_url || "",
      fatherName: row.father_name || "",
      fatherBirthCert: row.father_birth_cert || "",
      fatherNid: row.father_nid || "",
      fatherPassport: row.father_passport || "",
      motherName: row.mother_name || "",
      motherBirthCert: row.mother_birth_cert || "",
      motherNid: row.mother_nid || "",
      motherPassport: row.mother_passport || "",
      createdAt: row.created_at || new Date().toISOString()
    };
  }

  function mapProfileUpdatesToDb(fields) {
    const out = {};
    if (fields.name !== undefined) out.name = fields.name;
    if (fields.email !== undefined) out.email = fields.email;
    if (fields.address !== undefined) out.address = fields.address;
    if (fields.primaryVerificationType !== undefined) out.primary_verification_type = fields.primaryVerificationType;
    if (fields.birthCert !== undefined) out.birth_cert = fields.birthCert;
    if (fields.nid !== undefined) out.nid = fields.nid;
    if (fields.passport !== undefined) out.passport = fields.passport;
    if (fields.facePhotoName !== undefined) out.face_photo_name = fields.facePhotoName;
    if (fields.facePhotoDataUrl !== undefined) out.face_photo_data_url = fields.facePhotoDataUrl;
    if (fields.fatherName !== undefined) out.father_name = fields.fatherName;
    if (fields.fatherBirthCert !== undefined) out.father_birth_cert = fields.fatherBirthCert;
    if (fields.fatherNid !== undefined) out.father_nid = fields.fatherNid;
    if (fields.fatherPassport !== undefined) out.father_passport = fields.fatherPassport;
    if (fields.motherName !== undefined) out.mother_name = fields.motherName;
    if (fields.motherBirthCert !== undefined) out.mother_birth_cert = fields.motherBirthCert;
    if (fields.motherNid !== undefined) out.mother_nid = fields.motherNid;
    if (fields.motherPassport !== undefined) out.mother_passport = fields.motherPassport;
    return out;
  }

  function mapReportFromDb(row) {
    return {
      id: row.id,
      userId: row.user_id,
      authUserId: row.auth_user_id || null,
      reporterName: row.reporter_name,
      contactNumber: row.contact_number,
      formType: row.form_type,
      sectorKey: row.sector_key,
      sector: row.sector,
      category: row.category,
      problemType: row.problem_type || "",
      subject: row.subject,
      description: row.description,
      incidentDate: row.incident_date || "",
      incidentTime: row.incident_time || "",
      division: row.division || "",
      district: row.district || "",
      upazila: row.upazila || "",
      unionWard: row.union_ward || "",
      location: row.location || "",
      victimInfo: row.victim_info || "",
      suspectInfo: row.suspect_info || "",
      witnessInfo: row.witness_info || "",
      identityOrAccountRef: row.identity_or_account_ref || "",
      evidenceName: row.evidence_name || "",
      confidential: Boolean(row.confidential),
      currentLevel: Number(row.current_level || 1),
      assignedRoleTitle: row.assigned_role_title,
      status: row.status,
      checked: Boolean(row.checked),
      escalated: Boolean(row.escalated),
      caseHoldingLimitDays: Number(row.case_holding_limit_days || 3),
      history: Array.isArray(row.history) ? row.history : [],
      createdAt: row.created_at,
      assignedAt: row.assigned_at
    };
  }

  function mapReportToDb(r, authUserId) {
    return {
      id: r.id,
      user_id: r.userId && r.userId !== "GUEST" ? r.userId : null,
      auth_user_id: authUserId || r.authUserId || null,
      reporter_name: r.reporterName,
      contact_number: r.contactNumber,
      form_type: r.formType,
      sector_key: r.sectorKey,
      sector: r.sector,
      category: r.category,
      problem_type: r.problemType || "",
      subject: r.subject,
      description: r.description,
      incident_date: r.incidentDate || "",
      incident_time: r.incidentTime || "",
      division: r.division || "",
      district: r.district || "",
      upazila: r.upazila || "",
      union_ward: r.unionWard || "",
      location: r.location || "",
      victim_info: r.victimInfo || "",
      suspect_info: r.suspectInfo || "",
      witness_info: r.witnessInfo || "",
      identity_or_account_ref: r.identityOrAccountRef || "",
      evidence_name: r.evidenceName || "",
      confidential: Boolean(r.confidential),
      current_level: r.currentLevel,
      assigned_role_title: r.assignedRoleTitle,
      status: r.status,
      checked: Boolean(r.checked),
      escalated: Boolean(r.escalated),
      case_holding_limit_days: r.caseHoldingLimitDays,
      history: r.history || [],
      created_at: r.createdAt,
      assigned_at: r.assignedAt
    };
  }

  function mapEditFromDb(row) {
    return {
      id: row.id,
      userId: row.user_id,
      userName: row.user_name,
      requestedAt: row.requested_at,
      status: row.status,
      changes: row.changes || {}
    };
  }

  function mapMessageFromDb(row) {
    return {
      id: row.id,
      targetSectorKey: row.target_sector_key,
      targetLevel: Number(row.target_level),
      targetRoleTitle: row.target_role_title,
      subject: row.subject,
      body: row.body,
      sentBy: row.sent_by,
      sentAt: row.sent_at
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const fresh = emptyState();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
        return fresh;
      }
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.users) || !Array.isArray(parsed.reports)) {
        const fresh = emptyState();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
        return fresh;
      }
      return parsed;
    } catch (e) {
      return emptyState();
    }
  }

  function saveState(state) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function getSession() {
    try {
      const raw = sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : { userId: null, isAdmin: false };
    } catch (e) {
      return { userId: null, isAdmin: false };
    }
  }

  function setSession(sess) {
    const val = JSON.stringify(sess);
    sessionStorage.setItem(SESSION_KEY, val);
    localStorage.setItem(SESSION_KEY, val);
  }

  function resolveWaterSectorKey(district, waterMode) {
    if (waterMode === "bwdb") return "water_bwdb";
    if (waterMode === "dphe") return "water_dphe";
    if (waterMode === "wasa") return "water_wasa";
    return WASA_DISTRICTS.includes(district) ? "water_wasa" : "water_dphe";
  }

  function normalizeArea(val) {
    return String(val == null ? "" : val).trim().toLowerCase();
  }

  function getEscalationContext(report) {
    if (!report) return null;
    const sector = SECTORS[report.sectorKey];
    if (!sector || !Array.isArray(sector.levels) || sector.levels.length === 0) return null;
    const currentLvlNum = Number(report.currentLevel);
    const idx = sector.levels.findIndex(l => Number(l.level) === currentLvlNum);
    if (idx === -1) return { sector, idx: -1, currentLevel: null, nextLevel: null, isMax: false };
    const isMax = idx >= sector.levels.length - 1;
    return {
      sector,
      idx,
      currentLevel: sector.levels[idx],
      nextLevel: isMax ? null : sector.levels[idx + 1],
      isMax
    };
  }

  function getNextEscalationLevel(report) {
    const ctx = getEscalationContext(report);
    return ctx && ctx.nextLevel ? ctx.nextLevel : null;
  }

  // Core Auto-Assignment Algorithm matching user specification
  function determineInitialAssignment(state, { sectorKey, category, district, metricsByLevel }) {
    const sector = SECTORS[sectorKey];
    if (!sector) throw new Error("Unknown sector");
    const levels = sector.levels;
    const areaDistrict = normalizeArea(district);

    // Check levels sequentially starting from Level 1
    let chosenIdx = 0;
    const auditNotes = [];

    for (let i = 0; i < levels.length - 1; i++) {
      const lvlObj = levels[i];
      let totalAtLevel = 0;
      let checkedCount = 0;
      let catCountAtLevel = 0;

      if (Array.isArray(metricsByLevel)) {
        const m = metricsByLevel.find(row => Number(row.level) === Number(lvlObj.level));
        if (m) {
          totalAtLevel = Number(m.total_count || 0);
          checkedCount = Number(m.checked_count || 0);
          catCountAtLevel = Number(m.category_count || 0);
        }
      } else {
        const levelReports = state.reports.filter(r =>
          r.sectorKey === sectorKey &&
          Number(r.currentLevel) === Number(lvlObj.level) &&
          (!areaDistrict || !r.district || normalizeArea(r.district) === areaDistrict)
        );
        totalAtLevel = levelReports.length;
        checkedCount = levelReports.filter(r => r.checked).length;
        catCountAtLevel = levelReports.filter(r => r.category === category).length;
      }

      if (sectorKey === "crime") {
        const limit = CRIME_CATEGORY_LIMITS[category] != null ? CRIME_CATEGORY_LIMITS[category] : 10;
        const exceedsCrimeLimit = catCountAtLevel >= limit;
        const failedMinChecked = totalAtLevel >= sector.batchLimit && checkedCount < sector.minCheckedRequired;

        if (exceedsCrimeLimit || failedMinChecked) {
          auditNotes.push(
            `Bypassed Level ${lvlObj.level} (${lvlObj.title}): ` +
            (exceedsCrimeLimit
              ? `${category} count (${catCountAtLevel}) reached limit (${limit})`
              : `Assigned (${totalAtLevel}) with only ${checkedCount}/6 Checked`)
          );
          chosenIdx = i + 1;
          continue;
        }
        break;
      } else {
        // Electricity, Gas, Water, Local Reporting: max 10 reports at level; if < 6 marked Checked, auto-assign next to Level + 1
        const reachedCap = totalAtLevel >= sector.batchLimit;
        const failedMinChecked = totalAtLevel >= sector.batchLimit && checkedCount < sector.minCheckedRequired;
        if (reachedCap || failedMinChecked) {
          auditNotes.push(
            `Bypassed Level ${lvlObj.level} (${lvlObj.title}): ` +
            `${totalAtLevel}/${sector.batchLimit} reports held (${checkedCount}/6 Checked)`
          );
          chosenIdx = i + 1;
          continue;
        }
        break;
      }
    }

    const chosenLevel = levels[chosenIdx];
    return {
      sector,
      assignedLevel: chosenLevel.level,
      assignedRoleTitle: chosenLevel.title,
      escalated: chosenIdx > 0,
      auditNotes
    };
  }

  function evaluateTimeEscalations(state) {
    const nowMs = Date.now() + (Number(state.simulatedOffsetDays) || 0) * 86400000;
    const nowIso = new Date(nowMs).toISOString();
    const changedIds = [];

    (state.reports || []).forEach(report => {
      if (["Solved", "Declined", "Failed", "Paused"].includes(report.status)) return;
      const sector = SECTORS[report.sectorKey];
      if (!sector || !Array.isArray(sector.levels) || sector.levels.length === 0) return;

      const createdMs = Date.parse(report.createdAt);
      if (!Number.isFinite(createdMs)) return;
      const assignedMsRaw = Date.parse(report.assignedAt || report.createdAt);
      let assignedMs = Number.isFinite(assignedMsRaw) ? assignedMsRaw : createdMs;
      const holdingLimit = Number(report.caseHoldingLimitDays || sector.holdingLimitDays || 3);
      const levels = sector.levels;
      let idx = levels.findIndex(l => Number(l.level) === Number(report.currentLevel));
      let reportChanged = false;

      while (idx >= 0 && idx < levels.length - 1 && ((nowMs - assignedMs) / 86400000) >= holdingLimit) {
        const stepMs = assignedMs + holdingLimit * 86400000;
        const stepIso = new Date(Math.min(stepMs, nowMs)).toISOString();
        const nextLevel = levels[idx + 1];
        report.currentLevel = nextLevel.level;
        report.assignedRoleTitle = nextLevel.title;
        report.assignedAt = stepIso;
        report.escalated = true;
        report.history = Array.isArray(report.history) ? report.history : [];
        report.history.push({
          at: stepIso,
          action: "Auto-Escalated",
          detail: `Not resolved within ${holdingLimit}-day Case Holding Limit -> Escalated to Level ${nextLevel.level}: ${nextLevel.title}`
        });
        assignedMs = Date.parse(stepIso);
        idx += 1;
        reportChanged = true;
      }

      const daysSinceFiling = (nowMs - createdMs) / 86400000;
      if (idx === levels.length - 1 && daysSinceFiling >= 21) {
        report.status = "Paused";
        report.history = Array.isArray(report.history) ? report.history : [];
        report.history.push({
          at: nowIso,
          action: "Paused (>21 Days)",
          detail: `Exceeded 21 days from filing date at highest level (${report.assignedRoleTitle}).`
        });
        reportChanged = true;
      }

      if (reportChanged) changedIds.push(report.id);
    });

    if (changedIds.length > 0) saveState(state);
    return changedIds;
  }

  async function persistReportPatch(client, sess, reportId, patch) {
    if (!client) return null;
    if (sess.phoneSessionToken && !sess.isAdmin) {
      const res = await client.rpc("obogoti_officer_update_report", {
        p_session_token: sess.phoneSessionToken,
        p_report_id: reportId,
        p_patch: patch
      });
      return res && !Array.isArray(res) && res.id ? mapReportFromDb(res) : null;
    }
    if (!client.getSession()) return null;

    if (sess.isAdmin) {
      try {
        const res = await client.rpc("admin_update_report", {
          p_report_id: reportId,
          p_patch: patch
        });
        const row = Array.isArray(res) ? res[0] : res;
        if (row && row.id) return mapReportFromDb(row);
        return null;
      } catch (rpcErr) {
        if (!String(rpcErr.message || "").toLowerCase().includes("could not find the function")) {
          throw rpcErr;
        }
      }
    }

    try {
      const rows = await client.update("reports", `id=eq.${encodeURIComponent(reportId)}`, patch);
      if (!Array.isArray(rows) || rows.length === 0) {
        throw new Error(`Supabase rejected updating ${reportId} (0 rows updated). Run the admin_update_report SQL fix in Supabase SQL Editor.`);
      }
      return mapReportFromDb(rows[0]);
    } catch (err) {
      if (String(err.message || "").toLowerCase().includes("permission denied for table profiles")) {
        throw new Error("Supabase RLS policy on public.reports queries public.profiles directly. Run the admin_update_report SECURITY DEFINER SQL fix in Supabase SQL Editor.");
      }
      throw err;
    }
  }

  const Engine = {
    SECTORS,
    CRIME_CATEGORY_LIMITS,
    sanitizeText,
    generateSecureOtp,
    getNextEscalationLevel,
    getAllRoleOptions,
    getFlatRoleTitles,
    resolveWaterSectorKey,
    determineInitialAssignment,

    getState() {
      const state = loadState();
      evaluateTimeEscalations(state);
      return state;
    },

    async syncFromSupabase() {
      const client = sb();
      if (!client) return this.getState();
      const sess = getSession();

      if (sess.phoneSessionToken && !sess.isAdmin) {
        try {
          const data = await client.rpc("obogoti_portal_sync", { p_session_token: sess.phoneSessionToken });
          const prof = mapProfileFromDb(data?.profile);
          if (!prof) {
            setSession({ userId: null, isAdmin: false });
            saveState(emptyState());
            return emptyState();
          }
          const synced = {
            users: [prof],
            reports: Array.isArray(data.reports) ? data.reports.map(mapReportFromDb) : [],
            profileEdits: Array.isArray(data.profile_edits) ? data.profile_edits.map(mapEditFromDb) : [],
            roleMessages: Array.isArray(data.role_messages) ? data.role_messages.map(mapMessageFromDb) : [],
            simulatedOffsetDays: Number(data.simulated_offset_days || 0)
          };
          setSession({ userId: prof.id, isAdmin: false, phoneSessionToken: sess.phoneSessionToken });
          evaluateTimeEscalations(synced);
          saveState(synced);
          return synced;
        } catch (e) {
          const errMsg = String(e.message || "").toLowerCase();
          if (errMsg.includes("session expired") || errMsg.includes("unauthorized")) {
            setSession({ userId: null, isAdmin: false });
            saveState(emptyState());
            return emptyState();
          }
          return this.getState();
        }
      }

      if (!client.getSession()) return this.getState();

      try {
        await client.refreshSessionIfNeeded();

        if (sess.isAdmin) {
          const check = await client.rpc("check_admin_dashboard_access");
          if (!check || !check.allowed) {
            await client.signOut();
            setSession({ userId: null, isAdmin: false });
            saveState(emptyState());
            return emptyState();
          }

          try {
            const adminData = await client.rpc("obogoti_admin_sync");
            const synced = {
              users: Array.isArray(adminData?.profiles) ? adminData.profiles.map(mapProfileFromDb) : [],
              reports: Array.isArray(adminData?.reports) ? adminData.reports.map(mapReportFromDb) : [],
              profileEdits: Array.isArray(adminData?.profile_edits) ? adminData.profile_edits.map(mapEditFromDb) : [],
              roleMessages: Array.isArray(adminData?.role_messages) ? adminData.role_messages.map(mapMessageFromDb) : [],
              simulatedOffsetDays: Number(adminData?.simulated_offset_days || 0)
            };
            evaluateTimeEscalations(synced);
            saveState(synced);
            return synced;
          } catch (rpcErr) {
            if (!String(rpcErr.message || "").toLowerCase().includes("could not find the function")) {
              throw rpcErr;
            }
          }
        }

        const [profilesRes, reportsRes, editsRes, msgsRes, settingsRes] = await Promise.all([
          client.select("profiles", "select=*&order=created_at.desc"),
          client.select("reports", "select=*&order=created_at.desc"),
          client.select("profile_edits", "select=*&order=requested_at.desc"),
          client.select("role_messages", "select=*&order=sent_at.desc"),
          client.select("app_settings", "select=*")
        ]);

        const offsetRow = Array.isArray(settingsRes) ? settingsRes.find(s => s.key === "simulated_offset_days") : null;
        const synced = {
          users: Array.isArray(profilesRes) ? profilesRes.map(mapProfileFromDb) : [],
          reports: Array.isArray(reportsRes) ? reportsRes.map(mapReportFromDb) : [],
          profileEdits: Array.isArray(editsRes) ? editsRes.map(mapEditFromDb) : [],
          roleMessages: Array.isArray(msgsRes) ? msgsRes.map(mapMessageFromDb) : [],
          simulatedOffsetDays: offsetRow && offsetRow.value ? Number(offsetRow.value.days || 0) : 0
        };

        // Ensure current auth user is linked in session
        const sbSess = client.getSession();
        if (sbSess && sbSess.user && !sess.isAdmin) {
          const matched = synced.users.find(u => u.authUserId === sbSess.user.id);
          if (matched) {
            setSession({ userId: matched.id, isAdmin: false });
          }
        }

        evaluateTimeEscalations(synced);
        saveState(synced);
        return synced;
      } catch (e) {
        return this.getState();
      }
    },

    async clearLocalCacheAndSignOut() {
      const client = sb();
      const sess = getSession();
      if (client && sess.phoneSessionToken) {
        try { await client.rpc("revoke_phone_session", { p_session_token: sess.phoneSessionToken }); } catch (e) {}
      }
      if (client) await client.signOut();
      setSession({ userId: null, isAdmin: false });
      const fresh = emptyState();
      saveState(fresh);
      return fresh;
    },

    getSession,
    setSession,

    getCurrentUser() {
      const sess = getSession();
      if (!sess.userId) return null;
      const state = this.getState();
      return state.users.find(u => u.id === sess.userId) || null;
    },

    async logoutUser() {
      const client = sb();
      const sess = getSession();
      if (client && sess.phoneSessionToken) {
        try { await client.rpc("revoke_phone_session", { p_session_token: sess.phoneSessionToken }); } catch (e) {}
      }
      if (client) await client.signOut();
      setSession({ userId: null, isAdmin: false });
      saveState(emptyState());
    },

    async logoutAdmin() {
      const client = sb();
      if (client) await client.signOut();
      setSession({ userId: null, isAdmin: false });
      saveState(emptyState());
    },

    async checkAdminAccess() {
      const client = sb();
      if (!client || !client.getSession()) {
        setSession({ userId: getSession().userId, isAdmin: false });
        return { allowed: false, reason: "Authentication required." };
      }
      try {
        const res = await client.rpc("check_admin_dashboard_access");
        if (!res || !res.allowed) {
          await client.signOut();
          setSession({ userId: null, isAdmin: false });
          return { allowed: false, reason: res?.reason || "Access denied." };
        }
        return { allowed: true };
      } catch (e) {
        await client.signOut();
        setSession({ userId: null, isAdmin: false });
        return { allowed: false, reason: e.message || "Access verification failed." };
      }
    },

    async verifyAdminLogin(email, password) {
      const client = sb();
      if (!client) return { ok: false, error: "Supabase client unavailable." };
      const cleanEmail = sanitizeText(email).toLowerCase();
      if (!cleanEmail || !password) {
        return { ok: false, error: "Email and password are required." };
      }

      try {
        await client.signInWithPassword(cleanEmail, String(password));
        const access = await client.rpc("check_admin_dashboard_access");
        if (!access || !access.allowed) {
          await client.signOut();
          setSession({ userId: null, isAdmin: false });
          return { ok: false, error: access?.reason || "Access denied." };
        }
        setSession({ userId: null, isAdmin: true });
        await this.syncFromSupabase();
        return { ok: true };
      } catch (err) {
        await client.signOut();
        setSession({ userId: null, isAdmin: false });
        return { ok: false, error: err.message || "Invalid administrative credentials." };
      }
    },

    async sendPhoneOtp({ name, phone }) {
      const cleanPhone = sanitizeText(phone).replace(/\s+/g, "");
      const cleanName = sanitizeText(name).replace(/\s+/g, " ");
      if (!/^[A-Za-z]+(?:\s+[A-Za-z]+)*$/.test(cleanName)) {
        throw new Error("Name must contain only alphabetical characters (A-Z, a-z).");
      }
      if (!/^01[3-9]\d{8}$/.test(cleanPhone)) {
        throw new Error("Phone number must be a valid 11-digit Bangladeshi mobile number (013-019).");
      }
      const client = sb();
      if (!client) throw new Error("Supabase client unavailable.");

      try {
        await client.sendPhoneOtp(`+88${cleanPhone}`, { full_name: cleanName });
        return { phone: cleanPhone, name: cleanName, mode: "sms" };
      } catch (err) {
        const msg = String(err.message || "").toLowerCase();
        if (msg.includes("unsupported phone provider") || msg.includes("phone_provider_disabled") || msg.includes("sms")) {
          try {
            await client.rpc("request_phone_otp", { p_name: cleanName, p_phone: cleanPhone });
            return { phone: cleanPhone, name: cleanName, mode: "db_rpc" };
          } catch (rpcErr) {
            if (String(rpcErr.message || "").toLowerCase().includes("could not find the function")) {
              throw new Error("Run schema.sql in your Supabase SQL Editor first to initialize Phone OTP authentication.");
            }
            throw rpcErr;
          }
        }
        throw err;
      }
    },

    async verifyPhoneOtpAndLogin({ name, phone, token, mode }) {
      const cleanPhone = sanitizeText(phone).replace(/\s+/g, "");
      const cleanName = sanitizeText(name).replace(/\s+/g, " ");
      if (!/^[A-Za-z]+(?:\s+[A-Za-z]+)*$/.test(cleanName)) {
        throw new Error("Name must contain only alphabetical characters (A-Z, a-z).");
      }
      if (!/^01[3-9]\d{8}$/.test(cleanPhone)) {
        throw new Error("Phone number must be a valid 11-digit Bangladeshi mobile number (013-019).");
      }
      const client = sb();
      if (!client) throw new Error("Supabase client unavailable.");

      if (mode === "db_rpc") {
        client.clearSession();
        const res = await client.rpc("verify_phone_otp", {
          p_name: cleanName,
          p_phone: cleanPhone,
          p_otp: String(token || "").trim()
        });
        const user = mapProfileFromDb(res?.profile);
        if (!user || !res?.session_token) throw new Error("Unable to authenticate user profile.");
        const st = this.getState();
        st.users = [user, ...st.users.filter(u => u.id !== user.id)];
        saveState(st);
        setSession({ userId: user.id, isAdmin: false, phoneSessionToken: res.session_token });
        await this.syncFromSupabase();
        return { user };
      }

      await client.verifyPhoneOtp(`+88${cleanPhone}`, String(token || "").trim());
      const profileRow = await client.rpc("sync_authenticated_profile", {
        p_name: cleanName,
        p_phone: cleanPhone
      });
      const user = mapProfileFromDb(profileRow);
      if (!user) throw new Error("Unable to load authenticated user profile.");

      const st = this.getState();
      st.users = [user, ...st.users.filter(u => u.id !== user.id)];
      saveState(st);
      setSession({ userId: user.id, isAdmin: false });
      await this.syncFromSupabase();
      return { user };
    },

    async submitProfileEdit(userId, updatedFields) {
      const state = this.getState();
      const user = state.users.find(u => u.id === userId);
      if (!user) return { ok: false, error: "User not found." };

      const cleanFields = { ...updatedFields };
      delete cleanFields.phone;
      const client = sb();
      const sess = getSession();

      if (client && sess.phoneSessionToken && !sess.isAdmin) {
        const editId = "EDT-" + Math.floor(100 + Math.random() * 900);
        const res = await client.rpc("obogoti_submit_profile_edit", {
          p_session_token: sess.phoneSessionToken,
          p_updates: cleanFields,
          p_edit_id: editId
        });
        await this.syncFromSupabase();
        return res || { ok: true, mode: user.approvalStatus === "Pending" ? "application_updated" : "queued_for_admin" };
      }

      if (user.approvalStatus === "Pending") {
        Object.assign(user, cleanFields);
        saveState(state);
        if (client && client.getSession()) {
          await client.update("profiles", `id=eq.${encodeURIComponent(userId)}`, mapProfileUpdatesToDb(cleanFields));
        }
        return { ok: true, mode: "application_updated" };
      }

      const editObj = {
        id: "EDT-" + Math.floor(100 + Math.random() * 900),
        userId,
        userName: user.name,
        requestedAt: new Date().toISOString(),
        status: "Pending",
        changes: cleanFields
      };

      state.profileEdits = state.profileEdits.filter(e => !(e.userId === userId && e.status === "Pending"));
      state.profileEdits.unshift(editObj);
      saveState(state);

      if (client && client.getSession()) {
        await client.insert("profile_edits", {
          id: editObj.id,
          user_id: editObj.userId,
          user_name: editObj.userName,
          requested_at: editObj.requestedAt,
          status: editObj.status,
          changes: editObj.changes
        });
      }
      return { ok: true, mode: "queued_for_admin" };
    },

    async submitComplaint(payload) {
      const state = this.getState();
      const currentUser = this.getCurrentUser();
      const client = sb();
      const nowIso = new Date(Date.now() + (state.simulatedOffsetDays || 0) * 86400000).toISOString();

      let sectorKey = payload.sectorKey;
      if (payload.formType === "Crime Report") sectorKey = "crime";
      if (payload.formType === "Social Service") sectorKey = "local";

      const sess = getSession();
      let metricsByLevel = null;
      if (client && (client.getSession() || sess.phoneSessionToken)) {
        try {
          metricsByLevel = await client.rpc("get_routing_metrics", {
            p_sector_key: sectorKey,
            p_category: sanitizeText(payload.category),
            p_district: sanitizeText(payload.district)
          });
        } catch (e) {
          metricsByLevel = null;
        }
      }

      const routing = determineInitialAssignment(state, {
        sectorKey,
        category: payload.category,
        district: payload.district,
        metricsByLevel
      });

      const prefix = payload.formType === "Crime Report" ? "CR" : payload.formType === "Social Service" ? "SS" : "UT";
      const reportId = `OBG-${prefix}-${Math.floor(1000 + Math.random() * 9000)}`;

      const history = [
        {
          at: nowIso,
          action: "Registered",
          detail: `Assigned to Level ${routing.assignedLevel}: ${routing.assignedRoleTitle} [${payload.district || "National"}]`
        }
      ];
      routing.auditNotes.forEach(note => {
        history.push({ at: nowIso, action: "Auto-Routed", detail: note });
      });

      const sbUserId = client?.getSession()?.user?.id || null;
      const report = {
        id: reportId,
        userId: currentUser ? currentUser.id : "GUEST",
        authUserId: sbUserId,
        reporterName: currentUser ? currentUser.name : sanitizeText(payload.contactNumber || "Citizen"),
        contactNumber: sanitizeText(payload.contactNumber || (currentUser ? currentUser.phone : "")),
        formType: payload.formType,
        sectorKey,
        sector: routing.sector.label,
        category: sanitizeText(payload.category),
        problemType: sanitizeText(payload.problemType || ""),
        subject: sanitizeText(payload.subject || payload.category),
        description: sanitizeText(payload.description),
        incidentDate: sanitizeText(payload.incidentDate),
        incidentTime: sanitizeText(payload.incidentTime || ""),
        division: GeoHelper.findDivisionByDistrict(payload.district) || sanitizeText(payload.division || ""),
        district: sanitizeText(payload.district),
        upazila: sanitizeText(payload.upazila),
        unionWard: sanitizeText(payload.unionWard || ""),
        location: sanitizeText(payload.location || ""),
        victimInfo: sanitizeText(payload.victimInfo || ""),
        suspectInfo: sanitizeText(payload.suspectInfo || ""),
        witnessInfo: sanitizeText(payload.witnessInfo || ""),
        identityOrAccountRef: sanitizeText(payload.identityOrAccountRef || ""),
        evidenceName: sanitizeText(payload.evidenceName || ""),
        confidential: Boolean(payload.confidential),
        currentLevel: routing.assignedLevel,
        assignedRoleTitle: routing.assignedRoleTitle,
        status: "Pending",
        checked: false,
        escalated: routing.escalated,
        caseHoldingLimitDays: routing.sector.holdingLimitDays,
        createdAt: nowIso,
        assignedAt: nowIso,
        history
      };

      if (client && sess.phoneSessionToken && !sess.isAdmin) {
        await client.rpc("obogoti_submit_complaint", {
          p_session_token: sess.phoneSessionToken,
          p_report: mapReportToDb(report, null)
        });
      } else if (client && client.getSession()) {
        await client.insert("reports", mapReportToDb(report, sbUserId));
      }

      state.reports.unshift(report);
      saveState(state);
      return report;
    },

    async updateReportStatus(reportId, { status, checked, note, officerName }) {
      const state = this.getState();
      const report = state.reports.find(r => r.id === reportId);
      if (!report) throw new Error(`Case ${reportId} not found.`);
      const nowIso = new Date(Date.now() + (Number(state.simulatedOffsetDays) || 0) * 86400000).toISOString();

      let nextChecked = Boolean(report.checked);
      if (typeof checked === "boolean") {
        nextChecked = checked;
      }
      const nextStatus = status || report.status;
      if (status && ["In Process", "Solved", "Declined"].includes(status)) {
        nextChecked = true;
      }
      const nextHistory = [
        ...(Array.isArray(report.history) ? report.history : []),
        {
          at: nowIso,
          action: status || (checked ? "Marked Checked" : "Updated"),
          detail: `${officerName || report.assignedRoleTitle}: ${note || "Status updated."}`
        }
      ];

      const patch = {
        status: nextStatus,
        checked: nextChecked,
        history: nextHistory
      };

      const mapped = await persistReportPatch(sb(), getSession(), reportId, patch);
      if (mapped) Object.assign(report, mapped);

      report.status = nextStatus;
      report.checked = nextChecked;
      report.history = nextHistory;
      saveState(state);
      return report;
    },

    async forwardReportToNextLevel(reportId, reason) {
      const state = this.getState();
      const report = state.reports.find(r => r.id === reportId);
      if (!report) throw new Error(`Case ${reportId} not found.`);

      const ctx = getEscalationContext(report);
      if (!ctx) throw new Error(`Unknown sector "${report.sectorKey}" for case ${reportId}.`);
      if (ctx.idx === -1) {
        throw new Error(`Invalid current level (${report.currentLevel}) for sector "${ctx.sector.label}".`);
      }
      if (ctx.isMax || !ctx.nextLevel) {
        throw new Error(`${reportId} is already at the highest authority level (Level ${ctx.currentLevel.level}: ${ctx.currentLevel.title}).`);
      }

      const nextLevel = ctx.nextLevel;
      const nowIso = new Date(Date.now() + (Number(state.simulatedOffsetDays) || 0) * 86400000).toISOString();
      const nextHistory = [
        ...(Array.isArray(report.history) ? report.history : []),
        {
          at: nowIso,
          action: "Escalated / Forwarded",
          detail: `${sanitizeText(reason) || "Dynamically forwarded"} -> Level ${nextLevel.level}: ${nextLevel.title}`
        }
      ];

      const patch = {
        current_level: nextLevel.level,
        assigned_role_title: nextLevel.title,
        assigned_at: nowIso,
        escalated: true,
        history: nextHistory
      };

      const mapped = await persistReportPatch(sb(), getSession(), reportId, patch);
      if (mapped) Object.assign(report, mapped);

      report.currentLevel = nextLevel.level;
      report.assignedRoleTitle = nextLevel.title;
      report.assignedAt = nowIso;
      report.escalated = true;
      report.history = nextHistory;
      saveState(state);
      return report;
    },

    async adminApproveUserAndAssignRole(userId, { accountType, sectorKey, level, roleTitle, address, district }) {
      const state = this.getState();
      const user = state.users.find(u => u.id === userId);
      if (!user) throw new Error("Applicant profile not found.");

      const nextAddress = {
        ...(user.address || {}),
        ...(address || {})
      };
      if (district && !nextAddress.district) {
        nextAddress.district = district;
      }

      const nextAccountType = user.isAdmin ? user.accountType : accountType;
      const nextRoleSector = user.isAdmin ? user.roleSector : (sectorKey || "citizen");
      const nextRoleLevel = user.isAdmin ? user.roleLevel : (Number(level) || 0);
      const nextRoleTitle = user.isAdmin ? user.roleTitle : (roleTitle || "Civil Citizen");

      const client = sb();
      if (client && client.getSession()) {
        try {
          const row = await client.rpc("admin_approve_assign_user", {
            p_user_id: userId,
            p_account_type: nextAccountType,
            p_role_sector: nextRoleSector,
            p_role_level: nextRoleLevel,
            p_role_title: nextRoleTitle,
            p_address: nextAddress
          });
          const mapped = mapProfileFromDb(row);
          if (mapped) Object.assign(user, mapped);
        } catch (rpcErr) {
          if (!String(rpcErr.message || "").toLowerCase().includes("could not find the function")) {
            throw rpcErr;
          }
          const rows = await client.update("profiles", `id=eq.${encodeURIComponent(userId)}`, {
            approval_status: "Approved",
            account_type: nextAccountType,
            role_sector: nextRoleSector,
            role_level: nextRoleLevel,
            role_title: nextRoleTitle,
            address: nextAddress
          });
          if (Array.isArray(rows) && rows[0]) {
            Object.assign(user, mapProfileFromDb(rows[0]));
          }
        }
      }

      user.approvalStatus = "Approved";
      user.accountType = nextAccountType;
      user.roleSector = nextRoleSector;
      user.roleLevel = nextRoleLevel;
      user.roleTitle = nextRoleTitle;
      user.address = nextAddress;

      saveState(state);
      return user;
    },

    async adminProcessProfileEdit(editId, approve) {
      const state = this.getState();
      const edit = state.profileEdits.find(e => e.id === editId);
      if (!edit) throw new Error("Profile edit request not found.");
      edit.status = approve ? "Approved" : "Rejected";
      const client = sb();

      if (client && client.getSession()) {
        try {
          await client.rpc("admin_process_profile_edit", {
            p_edit_id: editId,
            p_approve: Boolean(approve)
          });
        } catch (rpcErr) {
          if (!String(rpcErr.message || "").toLowerCase().includes("could not find the function")) {
            throw rpcErr;
          }
          await client.update("profile_edits", `id=eq.${encodeURIComponent(editId)}`, {
            status: edit.status
          });
          if (approve) {
            const user = state.users.find(u => u.id === edit.userId);
            if (user) {
              const safeChanges = { ...edit.changes };
              delete safeChanges.phone;
              await client.update("profiles", `id=eq.${encodeURIComponent(user.id)}`, mapProfileUpdatesToDb(safeChanges));
            }
          }
        }
      }

      if (approve) {
        const user = state.users.find(u => u.id === edit.userId);
        if (user) {
          const safeChanges = { ...edit.changes };
          delete safeChanges.phone;
          Object.assign(user, safeChanges);
        }
      }
      saveState(state);
      return edit;
    },

    async adminForwardMessage({ targetSectorKey, targetLevel, targetRoleTitle, subject, body }) {
      const state = this.getState();
      const msg = {
        id: "MSG-" + Math.floor(100 + Math.random() * 900),
        targetSectorKey,
        targetLevel: Number(targetLevel),
        targetRoleTitle,
        subject: sanitizeText(subject),
        body: sanitizeText(body),
        sentBy: "Central Admin",
        sentAt: new Date().toISOString()
      };

      const client = sb();
      if (client && client.getSession()) {
        await client.insert("role_messages", {
          id: msg.id,
          target_sector_key: msg.targetSectorKey,
          target_level: msg.targetLevel,
          target_role_title: msg.targetRoleTitle,
          subject: msg.subject,
          body: msg.body,
          sent_by: msg.sentBy,
          sent_at: msg.sentAt
        });
      }

      state.roleMessages.unshift(msg);
      saveState(state);
      return msg;
    },

    getMessagesForUserRole(user) {
      if (!user || user.accountType !== "Special User") return [];
      const state = this.getState();
      // Strict role isolation: ONLY messages assigned to this exact role (sector + level + title) are returned
      return state.roleMessages.filter(m =>
        m.targetSectorKey === user.roleSector &&
        Number(m.targetLevel) === Number(user.roleLevel) &&
        m.targetRoleTitle === user.roleTitle
      );
    },

    getReportsForOfficer(user) {
      if (!user || user.accountType !== "Special User") return [];
      const state = this.getState();
      const officerDistrict = normalizeArea(user.address?.district);
      return state.reports.filter(r =>
        r.sectorKey === user.roleSector &&
        Number(r.currentLevel) === Number(user.roleLevel) &&
        (!officerDistrict || !r.district || normalizeArea(r.district) === officerDistrict)
      );
    },

    async advanceSimulatedDays(days) {
      const state = loadState();
      state.simulatedOffsetDays = (Number(state.simulatedOffsetDays) || 0) + Number(days || 0);
      const changedIds = evaluateTimeEscalations(state);
      saveState(state);

      const client = sb();
      const sess = getSession();
      if (client && client.getSession()) {
        await client.upsert("app_settings", {
          key: "simulated_offset_days",
          value: { days: state.simulatedOffsetDays }
        }, "key");

        for (const id of changedIds) {
          const r = state.reports.find(item => item.id === id);
          if (!r) continue;
          const mapped = await persistReportPatch(client, sess, r.id, {
            current_level: r.currentLevel,
            assigned_role_title: r.assignedRoleTitle,
            assigned_at: r.assignedAt,
            escalated: r.escalated,
            status: r.status,
            history: r.history
          });
          if (mapped) Object.assign(r, mapped);
        }
        saveState(state);
      }
      return { state, escalatedCount: changedIds.length };
    }
  };

  global.ObogotiEngine = Engine;
})(window);

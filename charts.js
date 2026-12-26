// Real-time & Interactive SVG Charts for OBOGOTI
(function (global) {
  const SVG_NS = "http://www.w3.org/2000/svg";

  function svgEl(tag, attrs, text) {
    const el = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach(k => el.setAttribute(k, String(attrs[k])));
    }
    if (text != null) el.textContent = text;
    return el;
  }

  // 1. UNREPORTED CASES PACKED BUBBLE CHART (Home / Analysis)
  function renderUnreportedBubbleChart(container, onSelectCategory) {
    container.replaceChildren();
    const wrap = document.createElement("div");
    wrap.className = "chart-widget-inner";

    const title = document.createElement("h3");
    title.className = "bubble-chart-title";
    title.textContent = "UNREPORTED CASES";
    wrap.appendChild(title);

    const bubbles = [
      { id: "utility", label: "Utility Facilities", count: 8, pct: "9.6%", cx: 112, cy: 86, r: 54, fill: "#184273", fs: 11 },
      { id: "infra", label: "Infrastructural P...", fullLabel: "Infrastructural Problem", count: 11, pct: "13.3%", cx: 235, cy: 102, r: 64, fill: "#932422", fs: 10.5 },
      { id: "theft", label: "Theft", count: 4, pct: "4.8%", cx: 342, cy: 110, r: 38, fill: "#3D700B", fs: 15 },
      { id: "bribery", label: "Bribery", count: 21, pct: "25.3%", cx: 138, cy: 222, r: 88, fill: "#154728", fs: 18 },
      { id: "extortion", label: "Extortion Threat", count: 17, pct: "20.5%", cx: 312, cy: 222, r: 79, fill: "#C89B0C", fs: 13 },
      { id: "fraud", label: "Fraud", count: 6, pct: "7.2%", cx: 112, cy: 350, r: 47, fill: "#C87606", fs: 16 },
      { id: "govt", label: "Govt. Services", count: 13, pct: "15.7%", cx: 232, cy: 345, r: 69, fill: "#839B91", fs: 14 },
      { id: "bullying", label: "Bullying", count: 3, pct: "3.6%", cx: 342, cy: 332, r: 33, fill: "#0B6877", fs: 11.5 }
    ];

    const svg = svgEl("svg", { viewBox: "0 0 420 430", class: "obg-svg-chart", role: "img", "aria-label": "Unreported Cases Bubble Chart" });
    const readout = document.createElement("div");
    readout.className = "chart-readout";
    readout.textContent = "Hover or click a category bubble to inspect field trial data (83 total cases).";

    bubbles.forEach(b => {
      const g = svgEl("g", { class: "bubble-node", tabindex: "0", style: "cursor:pointer;" });
      const circle = svgEl("circle", { cx: b.cx, cy: b.cy, r: b.r, fill: b.fill, stroke: "#F6F8F3", "stroke-width": "2" });
      const txt = svgEl("text", {
        x: b.cx,
        y: b.cy + 4,
        "text-anchor": "middle",
        fill: "#F6F8F3",
        "font-family": "Lora, Georgia, serif",
        "font-size": b.fs
      }, b.label);

      g.appendChild(circle);
      g.appendChild(txt);

      const activate = () => {
        const name = b.fullLabel || b.label;
        readout.textContent = `${name}: ${b.count} recorded cases (${b.pct} of 83 field cases)`;
        if (onSelectCategory) onSelectCategory(b);
      };
      g.addEventListener("mouseenter", activate);
      g.addEventListener("focus", activate);
      g.addEventListener("click", activate);
      svg.appendChild(g);
    });

    wrap.appendChild(svg);
    wrap.appendChild(readout);
    container.appendChild(wrap);
  }

  // 2. CRIME REPORT SURVEY PIE CHART (Home / Analysis)
  function renderCrimeSurveyPieChart(container) {
    container.replaceChildren();
    const wrap = document.createElement("div");
    wrap.className = "chart-widget-inner";

    const heading = document.createElement("h3");
    heading.className = "pie-chart-title";
    heading.textContent = "Crime Report Survey";
    wrap.appendChild(heading);

    const slices = [
      { label: "Left Unreported", value: 14, color: "#315E14" },
      { label: "Reported but Not Tracked", value: 6, color: "#347D33" },
      { label: "Post-report Hassle", value: 19, color: "#0D4B2C" },
      { label: "Solved", value: 10, color: "#859B92" }
    ];
    const total = slices.reduce((s, d) => s + d.value, 0);

    // Legend matching PDF layout
    const legend = document.createElement("div");
    legend.className = "pie-legend";
    slices.forEach(s => {
      const item = document.createElement("div");
      item.className = "pie-legend-item";
      const dot = document.createElement("span");
      dot.className = "pie-legend-dot";
      dot.style.backgroundColor = s.color;
      const lbl = document.createElement("span");
      lbl.textContent = s.label;
      item.appendChild(dot);
      item.appendChild(lbl);
      legend.appendChild(item);
    });
    wrap.appendChild(legend);

    const svg = svgEl("svg", { viewBox: "0 0 420 320", class: "obg-svg-chart", role: "img", "aria-label": "Crime Report Survey Pie Chart" });
    const cx = 210, cy = 165, r = 104;
    let startAngle = -Math.PI / 2;

    const readout = document.createElement("div");
    readout.className = "chart-readout";
    readout.textContent = `Total survey responses: ${total} cases`;

    slices.forEach(s => {
      const angle = (s.value / total) * Math.PI * 2;
      const endAngle = startAngle + angle;
      const midAngle = startAngle + angle / 2;

      const x1 = cx + r * Math.cos(startAngle);
      const y1 = cy + r * Math.sin(startAngle);
      const x2 = cx + r * Math.cos(endAngle);
      const y2 = cy + r * Math.sin(endAngle);
      const largeArc = angle > Math.PI ? 1 : 0;

      const pathData = `M ${cx} ${cy} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`;
      const path = svgEl("path", {
        d: pathData,
        fill: s.color,
        stroke: "#F6F8F3",
        "stroke-width": "1.5",
        style: "cursor:pointer;"
      });

      const pct = ((s.value / total) * 100).toFixed(1);
      const onHover = () => {
        readout.textContent = `${s.label}: ${s.value} cases (${pct}%)`;
      };
      path.addEventListener("mouseenter", onHover);
      path.addEventListener("click", onHover);
      svg.appendChild(path);

      // Outer label + count matching PDF
      const lr = r + 32;
      const lx = cx + lr * Math.cos(midAngle);
      const ly = cy + lr * Math.sin(midAngle);
      const anchor = lx > cx + 15 ? "start" : lx < cx - 15 ? "end" : "middle";

      const labelText = svgEl("text", {
        x: lx,
        y: ly - 4,
        "text-anchor": anchor,
        fill: "#2E4D36",
        "font-family": "Plus Jakarta Sans, sans-serif",
        "font-weight": "700",
        "font-size": "11"
      }, s.label);
      const countText = svgEl("text", {
        x: lx,
        y: ly + 11,
        "text-anchor": anchor,
        fill: "#1F2921",
        "font-family": "IBM Plex Mono, monospace",
        "font-weight": "700",
        "font-size": "12"
      }, String(s.value));

      svg.appendChild(labelText);
      svg.appendChild(countText);

      startAngle = endAngle;
    });

    wrap.appendChild(svg);
    wrap.appendChild(readout);
    container.appendChild(wrap);
  }

  // 3. CITIZEN DASHBOARD REAL-TIME LINE CHART ("Your Report Overview")
  function renderCitizenLineChart(container, reports) {
    container.replaceChildren();
    const months = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
    const now = new Date();
    const windowBuckets = [];

    // Build rolling 5-month window ending in current month
    for (let i = 4; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      windowBuckets.push({
        year: d.getFullYear(),
        month: d.getMonth(),
        label: months[d.getMonth()],
        count: 0
      });
    }

    (reports || []).forEach(r => {
      const dt = new Date(r.createdAt);
      const b = windowBuckets.find(w => w.year === dt.getFullYear() && w.month === dt.getMonth());
      if (b) b.count += 1;
    });

    const maxCount = Math.max(5, ...windowBuckets.map(b => b.count));
    const svg = svgEl("svg", { viewBox: "0 0 380 215", class: "obg-svg-chart", role: "img", "aria-label": "Citizen Report Overview Line Chart" });

    const padL = 44, padR = 26, padT = 22, padB = 34;
    const plotW = 380 - padL - padR;
    const plotH = 215 - padT - padB;

    // Horizontal grid lines 0..maxCount
    const steps = maxCount <= 5 ? 5 : maxCount;
    for (let v = 0; v <= steps; v++) {
      const y = padT + plotH - (v / steps) * plotH;
      svg.appendChild(svgEl("line", {
        x1: padL,
        y1: y,
        x2: 380 - padR,
        y2: y,
        stroke: "#A4B49A",
        "stroke-width": v === 0 ? "1.5" : "0.8"
      }));
      svg.appendChild(svgEl("text", {
        x: padL - 10,
        y: y + 4,
        "text-anchor": "end",
        fill: "#1F2921",
        "font-family": "IBM Plex Mono, monospace",
        "font-size": "11"
      }, String(v)));
    }

    const points = windowBuckets.map((b, idx) => {
      const x = padL + (idx / (windowBuckets.length - 1)) * plotW;
      const y = padT + plotH - (b.count / steps) * plotH;
      return { ...b, x, y };
    });

    const polyPoints = points.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
    svg.appendChild(svgEl("polyline", {
      fill: "none",
      stroke: "#3D700B",
      "stroke-width": "2.6",
      points: polyPoints
    }));

    const readout = document.createElement("div");
    readout.className = "chart-readout";
    const totalWindow = windowBuckets.reduce((s, b) => s + b.count, 0);
    readout.textContent = `Real-time 5-month total: ${totalWindow} submitted report(s)`;

    points.forEach(p => {
      svg.appendChild(svgEl("text", {
        x: p.x,
        y: 215 - 10,
        "text-anchor": "middle",
        fill: "#1F2921",
        "font-family": "IBM Plex Mono, monospace",
        "font-size": "11"
      }, p.label));

      const dot = svgEl("circle", {
        cx: p.x,
        cy: p.y,
        r: 4.8,
        fill: "#3D700B",
        stroke: "#F6F8F3",
        "stroke-width": "1.5",
        style: "cursor:pointer;"
      });
      dot.addEventListener("mouseenter", () => {
        readout.textContent = `${p.label} ${p.year}: ${p.count} report(s) filed`;
      });
      svg.appendChild(dot);
    });

    container.appendChild(svg);
    container.appendChild(readout);
  }

  // 4. OFFICER DASHBOARD REAL-TIME DONUT CHART ("Your Task Response Overview")
  function renderOfficerDonutChart(container, reports) {
    container.replaceChildren();
    const cutoff = Date.now() - 90 * 86400000;
    const recent = (reports || []).filter(r => Date.parse(r.createdAt) >= cutoff);

    const counts = {
      "Solved": 0,
      "In Process": 0,
      "Pending": 0,
      "Declined": 0,
      "Failed": 0
    };
    recent.forEach(r => {
      if (r.status === "Solved") counts["Solved"]++;
      else if (r.status === "In Process" || r.status === "Checked") counts["In Process"]++;
      else if (r.status === "Declined") counts["Declined"]++;
      else if (r.status === "Failed" || r.status === "Paused") counts["Failed"]++;
      else counts["Pending"]++;
    });

    const segments = [
      { label: "Solved", value: counts["Solved"], color: "#2D7A0F" },
      { label: "In Process", value: counts["In Process"], color: "#0D4B2C" },
      { label: "Pending", value: counts["Pending"], color: "#0B856E" },
      { label: "Declined", value: counts["Declined"], color: "#43948B" },
      { label: "Failed", value: counts["Failed"], color: "#79B8D1" }
    ];

    const total = segments.reduce((s, d) => s + d.value, 0);
    const svg = svgEl("svg", { viewBox: "0 0 320 230", class: "obg-svg-chart", role: "img", "aria-label": "Officer Task Response Donut Chart" });
    const cx = 160, cy = 112, outerR = 72, innerR = 40;

    const readout = document.createElement("div");
    readout.className = "chart-readout";
    readout.textContent = `Last 90 Days Record: ${total} assigned case(s)`;

    if (total === 0) {
      svg.appendChild(svgEl("circle", { cx, cy, r: outerR, fill: "none", stroke: "#A4B49A", "stroke-width": "24" }));
      svg.appendChild(svgEl("text", { x: cx, y: cy + 4, "text-anchor": "middle", fill: "#4A554C", "font-size": "12" }, "No Cases"));
    } else {
      let angle = -Math.PI / 2;
      segments.forEach(seg => {
        if (seg.value === 0) return;
        const sliceAngle = (seg.value / total) * Math.PI * 2;
        const endAngle = angle + sliceAngle;
        const mid = angle + sliceAngle / 2;

        // Handle full 100% circle cleanly
        if (seg.value === total) {
          const ring = svgEl("circle", {
            cx,
            cy,
            r: (outerR + innerR) / 2,
            fill: "none",
            stroke: seg.color,
            "stroke-width": outerR - innerR
          });
          svg.appendChild(ring);
        } else {
          const x1 = cx + outerR * Math.cos(angle);
          const y1 = cy + outerR * Math.sin(angle);
          const x2 = cx + outerR * Math.cos(endAngle);
          const y2 = cy + outerR * Math.sin(endAngle);
          const x3 = cx + innerR * Math.cos(endAngle);
          const y3 = cy + innerR * Math.sin(endAngle);
          const x4 = cx + innerR * Math.cos(angle);
          const y4 = cy + innerR * Math.sin(angle);
          const large = sliceAngle > Math.PI ? 1 : 0;

          const d = [
            `M ${x1.toFixed(2)} ${y1.toFixed(2)}`,
            `A ${outerR} ${outerR} 0 ${large} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`,
            `L ${x3.toFixed(2)} ${y3.toFixed(2)}`,
            `A ${innerR} ${innerR} 0 ${large} 0 ${x4.toFixed(2)} ${y4.toFixed(2)}`,
            "Z"
          ].join(" ");
          const path = svgEl("path", { d, fill: seg.color, stroke: "#F6F8F3", "stroke-width": "1", style: "cursor:pointer;" });
          path.addEventListener("mouseenter", () => {
            readout.textContent = `${seg.label}: ${seg.value} of ${total} (${((seg.value / total) * 100).toFixed(0)}%)`;
          });
          svg.appendChild(path);
        }

        const lr = outerR + 18;
        const lx = cx + lr * Math.cos(mid);
        const ly = cy + lr * Math.sin(mid);
        const anchor = lx > cx + 10 ? "start" : lx < cx - 10 ? "end" : "middle";

        svg.appendChild(svgEl("text", {
          x: lx,
          y: ly - 2,
          "text-anchor": anchor,
          fill: "#1F2921",
          "font-family": "Plus Jakarta Sans, sans-serif",
          "font-size": "10",
          "font-weight": "600"
        }, seg.label));
        svg.appendChild(svgEl("text", {
          x: lx,
          y: ly + 10,
          "text-anchor": anchor,
          fill: "#2E4D36",
          "font-family": "IBM Plex Mono, monospace",
          "font-size": "10.5",
          "font-weight": "700"
        }, String(seg.value)));

        angle = endAngle;
      });
    }

    const caption = document.createElement("div");
    caption.className = "donut-caption";
    caption.textContent = "Last 90 Days Record";

    container.appendChild(svg);
    container.appendChild(caption);
    container.appendChild(readout);
  }

  global.ObogotiCharts = {
    renderUnreportedBubbleChart,
    renderCrimeSurveyPieChart,
    renderCitizenLineChart,
    renderOfficerDonutChart
  };
})(window);

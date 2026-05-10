import puppeteer from "puppeteer";

function escapeHtml(text) {
  return String(text ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function formatMoney(n) {
  const x = Number(n) || 0;
  return x.toLocaleString("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: 0, maximumFractionDigits: 0 });
}

function formatDate(d) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
}

function formatTime(d) {
  if (!d) return "—";
  return new Date(d).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
}

function durLabel(mins) {
  const n = Number(mins) || 0;
  if (n <= 0) return "—";
  if (n < 60) return `${n} min`;
  const h = Math.floor(n / 60);
  const m = n % 60;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

const TYPE_COLOR = {
  FOOD: "#d97706",
  SIGHTSEEING: "#2d6a4f",
  ADVENTURE: "#059669",
  TRANSPORT: "#64748b",
  STAY: "#7c3aed",
  SHOPPING: "#e76f51",
  OTHER: "#57534e",
};

const TYPE_LABEL = {
  FOOD: "Food",
  SIGHTSEEING: "Sightseeing",
  ADVENTURE: "Adventure",
  TRANSPORT: "Transport",
  STAY: "Stay",
  SHOPPING: "Shopping",
  OTHER: "Other",
};

const PACK_LABEL = {
  CLOTHING: "Clothing",
  DOCUMENTS: "Documents",
  ELECTRONICS: "Electronics",
  TOILETRIES: "Toiletries",
  OTHER: "Other",
};

function buildHtml(trip) {
  const name = escapeHtml(trip.name);
  const desc = trip.description ? escapeHtml(trip.description) : "";
  const budget = trip.budgetSummary || { total: 0, breakdown: {} };
  const breakdown = budget.breakdown || {};
  const breakdownEntries = Object.entries(breakdown).filter(([, v]) => (Number(v) || 0) > 0);
  const maxCat = Math.max(...breakdownEntries.map(([, v]) => Number(v) || 0), 1);

  const stops = (trip.stops || []).slice().sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  const cityNames = stops.map((s) => s.city?.name).filter(Boolean);
  const cityPills = cityNames.map((c) => `<span class="pill">${escapeHtml(c)}</span>`).join("");

  const totalDays = Math.max(
    1,
    Math.ceil(
      (new Date(trip.endDate) - new Date(trip.startDate)) / 86400000,
    ) + 1,
  );

  let stopsHtml = "";
  for (const stop of stops) {
    const cname = escapeHtml(stop.city?.name || "Stop");
    const country = escapeHtml(stop.city?.country || "");
    const rows = (stop.activities || [])
      .map((sa, idx) => {
        const act = sa.activity || {};
        const type = act.type || "OTHER";
        const color = TYPE_COLOR[type] || TYPE_COLOR.OTHER;
        const tlabel = TYPE_LABEL[type] || type;
        const bg = idx % 2 === 0 ? "#ffffff" : "#fafaf9";
        return `<tr style="background:${bg};">
          <td style="padding:10px 8px;border-bottom:1px solid #e7e5e4;font-family:Arial,sans-serif;font-size:11px;">${formatTime(sa.scheduledAt)}</td>
          <td style="padding:10px 8px;border-bottom:1px solid #e7e5e4;font-family:Arial,sans-serif;font-size:11px;font-weight:600;">${escapeHtml(act.name || "")}</td>
          <td style="padding:10px 8px;border-bottom:1px solid #e7e5e4;font-family:Arial,sans-serif;font-size:11px;color:${color};font-weight:600;">${escapeHtml(tlabel)}</td>
          <td style="padding:10px 8px;border-bottom:1px solid #e7e5e4;font-family:Arial,sans-serif;font-size:11px;">${durLabel(act.duration)}</td>
          <td style="padding:10px 8px;border-bottom:1px solid #e7e5e4;font-family:Arial,sans-serif;font-size:11px;text-align:right;">${formatMoney(act.cost)}</td>
        </tr>`;
      })
      .join("");

    let stopTotal = 0;
    for (const sa of stop.activities || []) {
      stopTotal += Number(sa.activity?.cost) || 0;
    }

    stopsHtml += `
      <section class="stop-block" style="page-break-inside:avoid;margin-bottom:28px;">
        <div style="border-left:4px solid #e76f51;padding-left:16px;margin-bottom:12px;">
          <h2 style="margin:0;font-family:Georgia,serif;font-size:22px;color:#1a1a2e;">${cname}</h2>
          <p style="margin:6px 0 0;font-family:Arial,sans-serif;font-size:12px;color:#57534e;">${country}</p>
          <p style="margin:8px 0 0;font-family:Arial,sans-serif;font-size:11px;color:#78716c;">${formatDate(stop.arrivalDate)} → ${formatDate(stop.departureDate)}</p>
        </div>
        <table style="width:100%;border-collapse:collapse;border:1px solid #e7e5e4;">
          <thead>
            <tr style="background:#2d6a4f;color:#fff;">
              <th style="padding:8px;text-align:left;font-family:Arial,sans-serif;font-size:10px;">Time</th>
              <th style="padding:8px;text-align:left;font-family:Arial,sans-serif;font-size:10px;">Activity</th>
              <th style="padding:8px;text-align:left;font-family:Arial,sans-serif;font-size:10px;">Type</th>
              <th style="padding:8px;text-align:left;font-family:Arial,sans-serif;font-size:10px;">Duration</th>
              <th style="padding:8px;text-align:right;font-family:Arial,sans-serif;font-size:10px;">Cost</th>
            </tr>
          </thead>
          <tbody>${rows || `<tr><td colspan="5" style="padding:12px;font-family:Arial,sans-serif;font-size:11px;color:#78716c;">No activities scheduled.</td></tr>`}</tbody>
        </table>
        <p style="text-align:right;margin-top:8px;font-family:Arial,sans-serif;font-size:12px;font-weight:bold;color:#2d6a4f;">Stop subtotal: ${formatMoney(stopTotal)}</p>
      </section>
    `;
  }

  const items = trip.packingItems || [];
  const byCat = {};
  for (const it of items) {
    const cat = it.category || "OTHER";
    if (!byCat[cat]) byCat[cat] = [];
    byCat[cat].push(it);
  }
  const catOrder = ["CLOTHING", "DOCUMENTS", "ELECTRONICS", "TOILETRIES", "OTHER"];
  let packingCols = ["", ""];
  const colA = [];
  const colB = [];
  let toggle = false;
  for (const cat of catOrder) {
    const list = byCat[cat];
    if (!list?.length) continue;
    const label = PACK_LABEL[cat] || cat;
    const block = `
      <div style="margin-bottom:16px;">
        <p style="font-family:Arial,sans-serif;font-size:10px;font-weight:bold;color:#78716c;text-transform:uppercase;letter-spacing:0.08em;margin:0 0 8px;">${escapeHtml(label)}</p>
        ${list
          .map((it) => {
            const sub = it.subCategory ? `<span style="color:#a8a29e;font-size:9px;"> (${escapeHtml(it.subCategory)})</span>` : "";
            return `<div style="font-family:Arial,sans-serif;font-size:11px;margin:4px 0;color:#292524;">
              <span style="display:inline-block;width:10px;height:10px;border:1px solid #444;margin-right:8px;vertical-align:middle;"></span>
              ${escapeHtml(it.name)}${sub}
            </div>`;
          })
          .join("")}
      </div>
    `;
    if (toggle) colB.push(block);
    else colA.push(block);
    toggle = !toggle;
  }
  packingCols = [colA.join(""), colB.join("")];

  const barRows = breakdownEntries
    .map(([k, v]) => {
      const val = Number(v) || 0;
      const pct = Math.round((val / maxCat) * 100);
      const lbl = TYPE_LABEL[k] || k;
      return `<div style="margin-bottom:8px;">
        <div style="display:flex;justify-content:space-between;font-family:Arial,sans-serif;font-size:10px;margin-bottom:4px;">
          <span>${escapeHtml(lbl)}</span><span>${formatMoney(val)}</span>
        </div>
        <div style="height:8px;background:#e7e5e4;border-radius:4px;overflow:hidden;">
          <div style="height:100%;width:${pct}%;background:#2d6a4f;border-radius:4px;"></div>
        </div>
      </div>`;
    })
    .join("");

  const cityChain = cityNames.length ? cityNames.map((c) => escapeHtml(c)).join(" → ") : "—";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; padding: 0; }
    .pill {
      display: inline-block;
      padding: 6px 14px;
      margin: 4px;
      border-radius: 999px;
      background: rgba(255,255,255,0.2);
      color: #fff;
      font-family: Arial, sans-serif;
      font-size: 11px;
    }
  </style>
</head>
<body>
  <div style="min-height:100vh;padding:48px 40px;background:linear-gradient(165deg,#1b4332 0%,#2d6a4f 100%);page-break-after:always;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;">
    <div style="width:72px;height:72px;border-radius:50%;background:rgba(255,255,255,0.15);display:flex;align-items:center;justify-content:center;margin-bottom:32px;font-size:28px;">✈</div>
    <h1 style="font-family:Georgia,serif;font-size:40px;font-weight:bold;color:#fff;margin:0;line-height:1.15;">${name}</h1>
    <p style="font-family:Arial,sans-serif;font-size:15px;color:rgba(255,255,255,0.85);margin:16px 0 0;">${formatDate(trip.startDate)} — ${formatDate(trip.endDate)}</p>
    <div style="margin-top:28px;max-width:520px;">${cityPills}</div>
    <p style="margin-top:auto;padding-top:48px;font-family:Arial,sans-serif;font-size:11px;color:rgba(255,255,255,0.55);">Prepared by Traveloop</p>
  </div>

  <div style="padding:40px;">
    <div style="background:#2d6a4f;padding:12px 16px;margin-bottom:20px;">
      <span style="font-family:Georgia,serif;font-size:16px;color:#fff;font-weight:bold;">Trip Overview</span>
    </div>
    <table style="width:100%;border-collapse:collapse;margin-bottom:20px;font-family:Arial,sans-serif;font-size:12px;">
      <tr>
        <td style="padding:10px;border:1px solid #e7e5e4;width:25%;background:#fafaf9;"><strong>Start date</strong></td>
        <td style="padding:10px;border:1px solid #e7e5e4;">${formatDate(trip.startDate)}</td>
        <td style="padding:10px;border:1px solid #e7e5e4;width:25%;background:#fafaf9;"><strong>End date</strong></td>
        <td style="padding:10px;border:1px solid #e7e5e4;">${formatDate(trip.endDate)}</td>
      </tr>
      <tr>
        <td style="padding:10px;border:1px solid #e7e5e4;background:#fafaf9;"><strong>Total cities</strong></td>
        <td style="padding:10px;border:1px solid #e7e5e4;">${stops.length}</td>
        <td style="padding:10px;border:1px solid #e7e5e4;background:#fafaf9;"><strong>Total days</strong></td>
        <td style="padding:10px;border:1px solid #e7e5e4;">${totalDays}</td>
      </tr>
      <tr>
        <td style="padding:10px;border:1px solid #e7e5e4;background:#fafaf9;"><strong>Est. activity spend</strong></td>
        <td style="padding:10px;border:1px solid #e7e5e4;color:#2d6a4f;font-weight:bold;">${formatMoney(budget.total)}</td>
        <td style="padding:10px;border:1px solid #e7e5e4;background:#fafaf9;"><strong>Visibility</strong></td>
        <td style="padding:10px;border:1px solid #e7e5e4;">${trip.isPublic ? "Public" : "Private"}</td>
      </tr>
    </table>
    <p style="font-family:Arial,sans-serif;font-size:12px;color:#57534e;margin:0 0 8px;"><strong>Cities:</strong> ${cityChain}</p>
    ${desc ? `<p style="font-family:Arial,sans-serif;font-size:12px;line-height:1.55;color:#444;margin:12px 0 20px;">${desc}</p>` : ""}
    <div style="border:1px solid #d6d3d1;padding:16px;border-radius:8px;margin-top:8px;">
      <p style="margin:0 0 12px;font-family:Georgia,serif;font-size:14px;color:#1a1a2e;">Budget summary</p>
      <p style="margin:0 0 8px;font-family:Georgia,serif;font-size:26px;color:#2d6a4f;font-weight:bold;">${formatMoney(budget.total)}</p>
      ${barRows || "<p style='font-family:Arial,sans-serif;font-size:11px;color:#78716c;'>No activity costs recorded.</p>"}
    </div>
  </div>

  <div style="padding:0 40px 40px;page-break-before:always;">
    <div style="background:#2d6a4f;padding:12px 16px;margin-bottom:20px;">
      <span style="font-family:Georgia,serif;font-size:16px;color:#fff;font-weight:bold;">Itinerary</span>
    </div>
    ${stopsHtml}
  </div>

  <div style="padding:40px;page-break-before:always;">
    <div style="background:#2d6a4f;padding:12px 16px;margin-bottom:20px;">
      <span style="font-family:Georgia,serif;font-size:16px;color:#fff;font-weight:bold;">Packing list</span>
    </div>
    <div style="display:flex;gap:24px;">
      <div style="flex:1;">${packingCols[0] || "<p style='font-family:Arial,sans-serif;font-size:11px;color:#78716c;'>No items.</p>"}</div>
      <div style="flex:1;">${packingCols[1] || ""}</div>
    </div>
  </div>

  ${
    (trip.notes || []).length
      ? `<div style="padding:40px;page-break-before:always;">
    <div style="background:#2d6a4f;padding:12px 16px;margin-bottom:20px;">
      <span style="font-family:Georgia,serif;font-size:16px;color:#fff;font-weight:bold;">Trip notes</span>
    </div>
    ${(trip.notes || [])
      .map(
        (n) =>
          `<div style="margin-bottom:14px;padding-bottom:12px;border-bottom:1px solid #e7e5e4;font-family:Arial,sans-serif;font-size:11px;">
            <span style="color:#78716c;">${formatDate(n.createdAt)}</span>
            <p style="margin:6px 0 0;color:#292524;white-space:pre-wrap;">${escapeHtml(n.content)}</p>
          </div>`,
      )
      .join("")}
  </div>`
      : ""
  }
</body>
</html>`;
}

/**
 * @param {import("@prisma/client").Trip & { stops: object[]; packingItems: object[]; notes: object[]; budgetSummary?: object }} tripData
 * @returns {Promise<Buffer>}
 */
export async function generateTripPDF(tripData) {
  const html = buildHtml(tripData);
  const browser = await puppeteer.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-dev-shm-usage"],
  });
  try {
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: "networkidle0", timeout: 120000 });
    const pdf = await page.pdf({
      format: "A4",
      printBackground: true,
      preferCSSPageSize: false,
      displayHeaderFooter: true,
      headerTemplate: "<div></div>",
      footerTemplate: `
        <div style="width:100%;font-size:9px;padding:8px 40px 0;border-top:2px solid #2d6a4f;margin:0 40px;font-family:Arial,sans-serif;color:#57534e;display:flex;justify-content:space-between;box-sizing:border-box;">
          <span>Traveloop — Your Journey, Planned.</span>
          <span><span class="pageNumber"></span> / <span class="totalPages"></span></span>
        </div>
      `,
      margin: { top: "40px", bottom: "56px", left: "40px", right: "40px" },
    });
    return Buffer.from(pdf);
  } finally {
    await browser.close();
  }
}

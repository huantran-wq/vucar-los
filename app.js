const STORAGE_KEY = "vucar-los-state-v1";
const DB_VERSION = 3;
const SHEET_ID = "1N-FVFuHmaBbX5WxuFYVqy0aU-J4pqHeyVd9ZicQY-U0";
const SHEET_GID = "367424412";
const SHEET_URL = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?gid=${SHEET_GID}`;
const DATABASE_CONFIG = window.VUCAR_DB_CONFIG ?? {};

function isoDateFromToday(offsetDays) {
  const date = todayDate();
  date.setDate(date.getDate() + offsetDays);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

const sampleState = {
  meta: {
    version: DB_VERSION,
    source: "Dữ liệu mẫu",
    lastSyncAt: null,
    sourceRows: 0,
    internalRows: 0,
  },
  dealers: [
    {
      id: "DL-1001",
      name: "Auto Minh Phát",
      city: "TP. Hồ Chí Minh",
      contact: "Nguyễn Văn An",
      phone: "0908 221 118",
      creditLimit: 2400000000,
      risk: "Trung bình",
    },
    {
      id: "DL-1002",
      name: "Sài Gòn Car Hub",
      city: "Bình Dương",
      contact: "Trần Thị Mai",
      phone: "0912 771 506",
      creditLimit: 1800000000,
      risk: "Thấp",
    },
    {
      id: "DL-1003",
      name: "Garage Nam Long",
      city: "Đồng Nai",
      contact: "Lê Quốc Huy",
      phone: "0937 055 864",
      creditLimit: 1200000000,
      risk: "Cao",
    },
    {
      id: "DL-1004",
      name: "Mekong Auto",
      city: "Cần Thơ",
      contact: "Phạm Anh Khoa",
      phone: "0983 610 904",
      creditLimit: 1600000000,
      risk: "Trung bình",
    },
  ],
  loans: [
    {
      id: "KV-24001",
      dealerId: "DL-1001",
      vehicle: "Toyota Vios 2021",
      principal: 520000000,
      rate: 17.4,
      dueDate: isoDateFromToday(-3),
      status: "Quá hạn",
      pic: "Trang",
      collection: {
        outcome: "Cần gọi lại",
        nextDate: isoDateFromToday(0),
        note: "Đại lý báo chờ dòng tiền từ khách mua xe.",
      },
    },
    {
      id: "KV-24002",
      dealerId: "DL-1002",
      vehicle: "Ford Ranger 2020",
      principal: 680000000,
      rate: 16.2,
      dueDate: isoDateFromToday(12),
      status: "Đang hoạt động",
      pic: "Long",
      collection: {
        outcome: "Đúng hạn",
        nextDate: isoDateFromToday(9),
        note: "Không có vấn đề.",
      },
    },
    {
      id: "KV-24003",
      dealerId: "DL-1003",
      vehicle: "Honda City 2022",
      principal: 390000000,
      rate: 19.8,
      dueDate: isoDateFromToday(-8),
      status: "Quá hạn",
      pic: "Hà",
      collection: {
        outcome: "Không liên hệ được",
        nextDate: isoDateFromToday(1),
        note: "Cần xác minh lại số điện thoại chủ đại lý.",
      },
    },
    {
      id: "KV-24004",
      dealerId: "DL-1004",
      vehicle: "Mazda CX-5 2019",
      principal: 610000000,
      rate: 18,
      dueDate: isoDateFromToday(3),
      status: "Cần theo dõi",
      pic: "Minh",
      collection: {
        outcome: "Đã cam kết thanh toán",
        nextDate: isoDateFromToday(2),
        note: "Cam kết thanh toán 50% trước hạn.",
      },
    },
    {
      id: "KV-24005",
      dealerId: "DL-1001",
      vehicle: "Kia Seltos 2022",
      principal: 460000000,
      rate: 16.8,
      dueDate: isoDateFromToday(17),
      status: "Đang hoạt động",
      pic: "Trang",
      collection: {
        outcome: "Đúng hạn",
        nextDate: isoDateFromToday(14),
        note: "Theo dõi định kỳ.",
      },
    },
    {
      id: "KV-24006",
      dealerId: "DL-1002",
      vehicle: "Hyundai Accent 2021",
      principal: 410000000,
      rate: 16.6,
      dueDate: isoDateFromToday(7),
      status: "Đang hoạt động",
      pic: "Long",
      collection: {
        outcome: "Nhắc trước 7 ngày",
        nextDate: isoDateFromToday(0),
        note: "Gửi nhắc thanh toán kỳ đến hạn trong 7 ngày.",
      },
    },
    {
      id: "KV-24007",
      dealerId: "DL-1004",
      vehicle: "Mitsubishi Xpander 2020",
      principal: 450000000,
      rate: 17.8,
      dueDate: isoDateFromToday(0),
      status: "Cần theo dõi",
      pic: "Minh",
      collection: {
        outcome: "Đến ngày thu nợ",
        nextDate: isoDateFromToday(0),
        note: "Cần xác nhận thanh toán trong ngày.",
      },
    },
  ],
};

let state = loadState();
let activeView = "overview";

const viewTitles = {
  overview: "Tổng quan",
  dealers: "Thông tin đại lý",
  addLoan: "Thêm khoản vay mới",
  loans: "Thông tin khoản vay",
  collections: "Hỗ trợ thu hồi nợ",
};

const money = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
  maximumFractionDigits: 0,
});

const number = new Intl.NumberFormat("vi-VN");
const compactMoney = new Intl.NumberFormat("vi-VN", {
  notation: "compact",
  maximumFractionDigits: 1,
});

function formatCompactVnd(value) {
  const amount = Math.abs(Number(value) || 0);
  if (amount >= 1000000000) return `${(value / 1000000000).toLocaleString("vi-VN", { maximumFractionDigits: 1 })} Tỷ`;
  if (amount >= 1000000) return `${(value / 1000000).toLocaleString("vi-VN", { maximumFractionDigits: 1 })} Tr`;
  if (amount >= 1000) return `${(value / 1000).toLocaleString("vi-VN", { maximumFractionDigits: 1 })} K`;
  return number.format(value);
}

function formatNumberValue(value) {
  const amount = Number(value) || 0;
  return number.format(amount);
}

function setMoneyInputValue(id, value) {
  const amount = Number(value) || 0;
  $(id).value = amount ? formatNumberValue(amount) : "";
}

function formatMoneyInput(element) {
  const raw = element.value.trim();
  if (!raw) {
    element.value = "";
    return;
  }
  element.value = formatNumberValue(parseMoney(raw));
}

function loadState() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return hydrateState(structuredClone(sampleState));

  try {
    const parsed = JSON.parse(saved);
    return hydrateState({
      meta: parsed.meta ?? structuredClone(sampleState.meta),
      dealers: parsed.dealers ?? [],
      loans: parsed.loans ?? [],
    });
  } catch {
    return hydrateState(structuredClone(sampleState));
  }
}

function persistLocalState(snapshot = state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
}

function saveState() {
  state.meta = {
    ...state.meta,
    version: DB_VERSION,
    internalRows: state.loans.filter((loan) => loan.source === "internal").length,
  };
  persistLocalState(state);
  queueDatabaseSave();
}

function databaseEnabled() {
  return Boolean(DATABASE_CONFIG.url && DATABASE_CONFIG.anonKey);
}

function databaseTable() {
  return DATABASE_CONFIG.table || "vucar_los_state";
}

function databaseRowId() {
  return DATABASE_CONFIG.rowId || "production";
}

function databaseHeaders(extra = {}) {
  const headers = {
    apikey: DATABASE_CONFIG.anonKey,
    "Content-Type": "application/json",
    ...extra,
  };
  if (!DATABASE_CONFIG.anonKey.startsWith("sb_publishable_")) {
    headers.Authorization = `Bearer ${DATABASE_CONFIG.anonKey}`;
  }
  return headers;
}

function databaseEndpoint(query = "") {
  const baseUrl = DATABASE_CONFIG.url.replace(/\/$/, "");
  return `${baseUrl}/rest/v1/${databaseTable()}${query}`;
}

function databasePayload(snapshot = state) {
  return {
    meta: snapshot.meta,
    dealers: snapshot.dealers,
    loans: snapshot.loans,
  };
}

async function loadDatabaseState() {
  if (!databaseEnabled()) return null;
  const query = `?id=eq.${encodeURIComponent(databaseRowId())}&select=payload&limit=1`;
  const response = await fetch(databaseEndpoint(query), {
    headers: databaseHeaders(),
  });
  if (!response.ok) throw new Error("Không tải được database online.");
  const rows = await response.json();
  return rows[0]?.payload ? hydrateState(rows[0].payload) : null;
}

async function saveDatabaseState(snapshot = state) {
  if (!databaseEnabled()) return;
  const response = await fetch(databaseEndpoint(), {
    method: "POST",
    headers: databaseHeaders({
      Prefer: "resolution=merge-duplicates,return=minimal",
    }),
    body: JSON.stringify({
      id: databaseRowId(),
      payload: databasePayload(snapshot),
      updated_at: new Date().toISOString(),
    }),
  });
  if (!response.ok) throw new Error("Không lưu được database online.");
}

let databaseSaveTimer;

function queueDatabaseSave() {
  if (!databaseEnabled()) return;
  window.clearTimeout(databaseSaveTimer);
  const snapshot = structuredClone(state);
  databaseSaveTimer = window.setTimeout(() => {
    saveDatabaseState(snapshot).catch(() => {
      renderSyncStatus("Đã lưu trên máy này, nhưng chưa lưu được vào database online.", "error");
    });
  }, 300);
}

function hydrateState(input) {
  const savedVersion = Number(input.meta?.version ?? 1);
  const stateToHydrate = {
    meta: {
      ...structuredClone(sampleState.meta),
      ...input.meta,
      version: DB_VERSION,
    },
    dealers: input.dealers ?? [],
    loans: input.loans ?? [],
  };

  stateToHydrate.dealers = stateToHydrate.dealers.map((dealer) => ({
    source: "sheet",
    createdAt: null,
    updatedAt: null,
    ...dealer,
  }));
  stateToHydrate.loans = stateToHydrate.loans.map((loan) => {
    const rate = Number(loan.rate) || 0;
    const annualRate = savedVersion < 3 && rate > 0 && rate <= 5 ? Number((rate * 12).toFixed(2)) : rate;
    return {
      ...loan,
      rate: annualRate,
      source: loan.source ?? "sheet",
      localOverride: Boolean(loan.localOverride),
      createdAt: loan.createdAt ?? null,
      updatedAt: loan.updatedAt ?? null,
      disbursementDate: loan.disbursementDate ?? loan.createdAt?.slice(0, 10) ?? "",
      contractNo: loan.contractNo ?? "",
      loanProduct: loan.loanProduct ?? "Buying used car",
      actualInterest: Number(loan.actualInterest ?? 0),
    };
  });
  stateToHydrate.meta.internalRows = stateToHydrate.loans.filter((loan) => loan.source === "internal" || loan.localOverride).length;
  return stateToHydrate;
}

function $(id) {
  return document.getElementById(id);
}

function todayDate() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

function daysOverdue(loan) {
  const due = new Date(`${loan.dueDate}T00:00:00+07:00`);
  const delta = todayDate() - due;
  return Math.max(0, Math.floor(delta / 86400000));
}

function daysUntilDue(loan) {
  const due = new Date(`${loan.dueDate}T00:00:00+07:00`);
  const delta = due - todayDate();
  return Math.floor(delta / 86400000);
}

function dailyInterest(loan, days, rate = loan.rate) {
  return loan.principal * (Number(rate) / 100 / 360) * Number(days);
}

function monthlyInterest(loan) {
  return loan.principal * (Number(loan.rate) / 100 / 12);
}

function dateFromInput(value) {
  if (!value) return null;
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}

function monthKey(value) {
  const date = dateFromInput(value);
  if (!date) return "Chưa rõ";
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function monthLabel(key) {
  if (key === "Chưa rõ") return key;
  const [year, month] = key.split("-");
  return `${month}/${year}`;
}

function dealerById(id) {
  return state.dealers.find((dealer) => dealer.id === id);
}

function dealerExposure(dealerId) {
  return state.loans
    .filter((loan) => loan.dealerId === dealerId && loan.status !== "Tất toán")
    .reduce((sum, loan) => sum + loan.principal, 0);
}

function filteredLoans() {
  const query = $("globalSearch").value.trim().toLowerCase();
  const status = $("loanStatusFilter")?.value ?? "Tất cả";
  const source = $("loanSourceFilter")?.value ?? "Tất cả";
  const dealerId = $("loanDealerFilter")?.value ?? "Tất cả";
  const dueFrom = $("loanDueFromFilter")?.value;
  const dueTo = $("loanDueToFilter")?.value;
  const minPrincipal = parseMoney($("loanMinPrincipalFilter")?.value || 0);

  return state.loans.filter((loan) => {
    const dealer = dealerById(loan.dealerId);
    const text = `${loan.id} ${loan.vehicle} ${loan.pic} ${dealer?.name ?? ""}`.toLowerCase();
    const matchesSearch = !query || text.includes(query);
    const matchesStatus = status === "Tất cả" || loan.status === status;
    const matchesSource = source === "Tất cả" || loan.source === source;
    const matchesDealer = dealerId === "Tất cả" || loan.dealerId === dealerId;
    const matchesDueFrom = !dueFrom || loan.dueDate >= dueFrom;
    const matchesDueTo = !dueTo || loan.dueDate <= dueTo;
    const matchesPrincipal = !minPrincipal || loan.principal >= minPrincipal;
    return matchesSearch && matchesStatus && matchesSource && matchesDealer && matchesDueFrom && matchesDueTo && matchesPrincipal;
  });
}

function statusClass(status) {
  return {
    "Đang hoạt động": "status-active",
    "Cần theo dõi": "status-watch",
    "Quá hạn": "status-overdue",
    "Tất toán": "status-closed",
  }[status];
}

function riskClass(risk) {
  return {
    Thấp: "risk-low",
    "Trung bình": "risk-medium",
    Cao: "risk-high",
  }[risk];
}

function renderStatus(status) {
  return `<span class="status-pill ${statusClass(status)}">${status}</span>`;
}

function renderRisk(risk) {
  return `<span class="risk-pill ${riskClass(risk)}">${risk}</span>`;
}

function renderSource(source, localOverride = false) {
  const label = localOverride ? "Edited DB" : source === "internal" ? "Database" : "Sheet";
  const className = source === "internal" || localOverride ? "source-internal" : "";
  return `<span class="source-pill ${className}">${label}</span>`;
}

function showToast(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.classList.add("show");
  window.setTimeout(() => toast.classList.remove("show"), 2200);
}

function renderMetrics() {
  const activeLoans = state.loans.filter((loan) => loan.status !== "Tất toán");
  const overdueLoans = activeLoans.filter((loan) => loan.status === "Quá hạn");
  const exposure = activeLoans.reduce((sum, loan) => sum + loan.principal, 0);
  const overdueExposure = overdueLoans.reduce((sum, loan) => sum + loan.principal, 0);
  const currentMonth = monthKey(formatInputDate(todayDate()));
  const disbursementThisMonth = state.loans
    .filter((loan) => monthKey(loan.disbursementDate) === currentMonth)
    .reduce((sum, loan) => sum + loan.principal, 0);
  const interestThisMonth = activeLoans
    .filter((loan) => monthKey(loan.dueDate) === currentMonth)
    .reduce((sum, loan) => sum + monthlyInterest(loan), 0);

  const metrics = [
    ["◈", "Tổng dư nợ hiện tại", formatCompactVnd(exposure), "Không bao gồm khoản vay đã tất toán"],
    ["▤", "Khoản vay đang active", number.format(activeLoans.length), `${state.loans.length} khoản vay trong database`],
    ["▥", "Giải ngân tháng này", formatCompactVnd(disbursementThisMonth), `Tháng ${monthLabel(currentMonth)}`],
    ["%", "Lãi dự kiến tháng này", formatCompactVnd(interestThisMonth), `${formatCompactVnd(overdueExposure)} dư nợ quá hạn`],
    ["!", "Tỷ lệ quá hạn", `${Math.round((overdueLoans.length / activeLoans.length) * 100) || 0}%`, `${formatCompactVnd(overdueExposure)} cần xử lý`],
  ];

  $("metricGrid").innerHTML = metrics
    .map(
      ([icon, label, value, hint]) => `
        <article class="metric-card">
          <div class="metric-label"><span class="heading-icon">${icon}</span><span>${label}</span></div>
          <strong>${value}</strong>
          <small>${hint}</small>
        </article>
      `,
    )
    .join("");

  $("sidebarFocus").textContent = `${overdueLoans.length} hồ sơ cần xử lý`;
  renderSyncStatus();
}

function aggregateByMonth(loans, dateField, valueResolver) {
  const map = new Map();
  loans.forEach((loan) => {
    const key = monthKey(loan[dateField]);
    map.set(key, (map.get(key) ?? 0) + valueResolver(loan));
  });
  return [...map.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-12)
    .map(([key, value]) => ({ key, label: monthLabel(key), value }));
}

function aggregateByYearMonths(loans, year, dateField, valueResolver) {
  const rows = Array.from({ length: 12 }, (_, index) => ({
    key: `${year}-${String(index + 1).padStart(2, "0")}`,
    label: `${String(index + 1).padStart(2, "0")}/${year}`,
    value: 0,
  }));
  const rowByKey = new Map(rows.map((row) => [row.key, row]));
  loans.forEach((loan) => {
    const key = monthKey(loan[dateField]);
    if (!key.startsWith(`${year}-`)) return;
    const row = rowByKey.get(key);
    if (row) row.value += valueResolver(loan);
  });
  return rows.filter((row) => row.value > 0);
}

function renderColumnChart(elementId, rows, emptyText, variant = "primary") {
  const max = Math.max(1, ...rows.map((row) => row.value));
  $(elementId).innerHTML =
    rows
      .map(
        (row) => `
          <div class="column-item">
            <div class="column-value">${formatCompactVnd(row.value)}</div>
            <div class="column-track">
              <div class="column-fill ${variant === "accent" ? "column-accent" : ""}" style="height: ${Math.max(6, (row.value / max) * 100)}%"></div>
            </div>
            <strong>${row.label}</strong>
          </div>
        `,
      )
      .join("") || `<div class="empty-state">${emptyText}</div>`;
}

function renderFinancialCharts() {
  renderColumnChart(
    "disbursementChart",
    aggregateByYearMonths(state.loans, 2026, "disbursementDate", (loan) => loan.principal),
    "Chưa có dữ liệu giải ngân.",
  );
  renderColumnChart(
    "interestChart",
    aggregateByMonth(
      state.loans.filter((loan) => loan.status !== "Tất toán"),
      "dueDate",
      monthlyInterest,
    ),
    "Chưa có lãi dự kiến cần thu.",
    "accent",
  );
}

function renderDealerDebtSummary() {
  const rows = state.dealers
    .map((dealer) => {
      const activeLoans = state.loans.filter((loan) => loan.dealerId === dealer.id && loan.status !== "Tất toán");
      const exposure = activeLoans.reduce((sum, loan) => sum + loan.principal, 0);
      return { dealer, exposure, count: activeLoans.length };
    })
    .filter((row) => row.exposure > 0)
    .sort((a, b) => b.exposure - a.exposure)
    .slice(0, 10);
  const max = Math.max(1, ...rows.map((row) => row.exposure));

  $("dealerDebtSummary").innerHTML =
    rows
      .map(
        (row) => `
          <article class="dealer-debt-row">
            <div>
              <strong>${row.dealer.name}</strong>
              <span>${row.count} khoản vay active</span>
            </div>
            <div class="dealer-debt-value">
              <strong>${formatCompactVnd(row.exposure)}</strong>
              <div class="chart-track">
                <div class="chart-fill dealer-fill" style="width: ${(row.exposure / max) * 100}%"></div>
              </div>
            </div>
          </article>
        `,
      )
      .join("") || `<div class="empty-state">Chưa có dư nợ active theo đại lý.</div>`;
}

function renderSyncStatus(message, tone = "neutral") {
  const status = $("syncStatus");
  if (!status) return;

  status.classList.toggle("success", tone === "success");
  status.classList.toggle("error", tone === "error");

  if (message) {
    status.textContent = message;
    return;
  }

  if (state.meta?.lastSyncAt) {
    const internalCount = state.loans.filter((loan) => loan.source === "internal").length;
    status.textContent = `Đã đồng bộ ${state.meta.sourceRows} dòng từ Google Sheets lúc ${new Intl.DateTimeFormat("vi-VN", {
      dateStyle: "short",
      timeStyle: "short",
    }).format(new Date(state.meta.lastSyncAt))}. Database nội bộ có ${internalCount} khoản vay mới.`;
    status.classList.add("success");
    return;
  }

  status.textContent = "Dữ liệu mẫu đang được sử dụng.";
}

function renderPriorityTable() {
  const rows = state.loans
    .filter((loan) => loan.status === "Quá hạn" || loan.status === "Cần theo dõi")
    .sort((a, b) => daysOverdue(b) - daysOverdue(a))
    .map((loan) => {
      const dealer = dealerById(loan.dealerId);
      return `
        <tr>
          <td><strong>${loan.id}</strong></td>
          <td>${dealer?.name ?? "Chưa rõ"}</td>
          <td>${money.format(loan.principal)}</td>
          <td>${renderStatus(loan.status)}</td>
          <td>${daysOverdue(loan)}</td>
          <td>${loan.pic}</td>
        </tr>
      `;
    });

  $("priorityTable").innerHTML =
    rows.join("") || `<tr><td colspan="6">Không có hồ sơ ưu tiên.</td></tr>`;
}

function renderDealerOptions() {
  const options = state.dealers
    .map((dealer) => `<option value="${dealer.id}">${dealer.name}</option>`)
    .join("");

  $("loanDealer").innerHTML = options;
  $("loanDealerFilter").innerHTML = `<option value="Tất cả">Tất cả đại lý</option>${options}`;
  $("collectionLoan").innerHTML = state.loans
    .filter((loan) => loan.status !== "Tất toán")
    .map((loan) => `<option value="${loan.id}">${loan.id} - ${dealerById(loan.dealerId)?.name ?? ""}</option>`)
    .join("");
  $("paymentMessageLoan").innerHTML = state.loans
    .filter((loan) => loan.status !== "Tất toán")
    .map((loan) => `<option value="${loan.id}">${loan.id} - ${dealerById(loan.dealerId)?.name ?? "Chưa rõ"} - ${loan.vehicle}</option>`)
    .join("");
}

function renderDealers() {
  const query = $("globalSearch").value.trim().toLowerCase();
  const dealers = state.dealers.filter((dealer) => {
    const text = `${dealer.name} ${dealer.city} ${dealer.contact} ${dealer.phone}`.toLowerCase();
    return !query || text.includes(query);
  });

  $("dealerList").innerHTML = dealers
    .map((dealer) => {
      const exposure = dealerExposure(dealer.id);
      const remaining = dealer.creditLimit - exposure;
      return `
        <article class="dealer-card">
          <header>
            <div>
              <h3>${dealer.name}</h3>
              <p>${dealer.city} · ${dealer.contact}</p>
            </div>
            ${renderRisk(dealer.risk)}
          </header>
          <small>${dealer.phone}</small>
          <div class="dealer-stats">
            <div>
              <small>Hạn mức</small>
              <strong>${money.format(dealer.creditLimit)}</strong>
            </div>
            <div>
              <small>Dư nợ</small>
              <strong>${money.format(exposure)}</strong>
            </div>
            <div>
              <small>Còn lại</small>
              <strong>${money.format(remaining)}</strong>
            </div>
            <div>
              <small>Số khoản vay</small>
              <strong>${state.loans.filter((loan) => loan.dealerId === dealer.id).length}</strong>
            </div>
          </div>
          <div class="dealer-actions">
            <button class="text-button" type="button" data-edit-dealer="${dealer.id}"><span class="button-icon">✎</span>Sửa</button>
          </div>
        </article>
      `;
    })
    .join("");
}

function renderLoans() {
  $("loanTable").innerHTML = filteredLoans()
    .map((loan) => {
      const dealer = dealerById(loan.dealerId);
      return `
        <tr>
          <td><strong>${loan.id}</strong></td>
          <td>${dealer?.name ?? "Chưa rõ"}</td>
          <td>${loan.vehicle}</td>
          <td>${money.format(loan.principal)}</td>
          <td>${formatDate(loan.dueDate)}</td>
          <td>${renderStatus(loan.status)}</td>
          <td>${renderSource(loan.source, loan.localOverride)}</td>
          <td><button class="text-button" type="button" data-edit-loan="${loan.id}"><span class="button-icon">✎</span>Sửa</button></td>
        </tr>
      `;
    })
    .join("");
}

function renderCollections() {
  const actionable = state.loans
    .filter((loan) => loan.status === "Quá hạn" || loan.status === "Cần theo dõi")
    .sort((a, b) => daysOverdue(b) - daysOverdue(a));

  renderReminders();

  $("collectionBoard").innerHTML = actionable
    .map((loan) => {
      const dealer = dealerById(loan.dealerId);
      const interest = dailyInterest(loan, Math.max(1, daysOverdue(loan)));
      return `
        <article class="collection-card">
          <div>
            <h3>${loan.id} · ${dealer?.name ?? "Chưa rõ"}</h3>
            <p>${loan.vehicle} · PIC ${loan.pic}</p>
            <p>${loan.collection?.outcome ?? "Chưa cập nhật"} · Hẹn ${formatDate(loan.collection?.nextDate)}</p>
            <small>${loan.collection?.note ?? ""}</small>
          </div>
          <div>
            <strong>${money.format(loan.principal)}</strong>
            <span class="status-pill ${statusClass(loan.status)}">${daysOverdue(loan)} ngày trễ</span>
            <small>Lãi tạm tính: ${money.format(interest)}</small>
            <button class="text-button collection-link-button" type="button" data-calculate-payment="${loan.id}">
              <span class="button-icon">▣</span>Tính thanh toán
            </button>
          </div>
        </article>
      `;
    })
    .join("");
}

function renderReminders() {
  const reminderGroups = [
    { label: "Nhắc trước 7 ngày", day: 7 },
    { label: "Nhắc trước 3 ngày", day: 3 },
    { label: "Đến ngày thu nợ", day: 0 },
    { label: "Quá hạn", overdue: true },
  ];

  $("reminderBoard").innerHTML = reminderGroups
    .map((group) => {
      const loans = state.loans.filter((loan) => {
        if (loan.status === "Tất toán") return false;
        if (group.overdue) return daysUntilDue(loan) < 0 || loan.status === "Quá hạn";
        return daysUntilDue(loan) === group.day;
      });
      const exposure = loans.reduce((sum, loan) => sum + loan.principal, 0);
      const names = loans
        .slice(0, 2)
        .map((loan) => `${loan.id} · ${dealerById(loan.dealerId)?.name ?? "Chưa rõ"}`)
        .join("<br>");

      return `
        <article class="reminder-card">
          <strong>${group.label}</strong>
          <span>${loans.length} khoản vay</span>
          <span>${money.format(exposure)}</span>
          <small>${names || "Không có hồ sơ"}</small>
        </article>
      `;
    })
    .join("");
}

function formatDate(value) {
  if (!value) return "Chưa hẹn";
  return new Intl.DateTimeFormat("vi-VN").format(new Date(`${value}T00:00:00+07:00`));
}

function expectedInterestUntil(loan, expectedDate) {
  const start = dateFromInput(loan.disbursementDate);
  const end = dateFromInput(expectedDate);
  if (!start || !end) return 0;
  const days = interestDaysUntil(loan, expectedDate);
  return dailyInterest(loan, days);
}

function interestDaysUntil(loan, expectedDate) {
  const start = dateFromInput(loan.disbursementDate);
  const end = dateFromInput(expectedDate);
  if (!start || !end) return 0;
  return Math.max(0, Math.ceil((end - start) / 86400000) + 1);
}

function buildPaymentMessage(loan, expectedDate, interest) {
  return `Thông tin thanh toán khoản vay ${loan.vehicle} ngày ${formatDate(expectedDate)}:
- Ngày giải ngân: ${formatDate(loan.disbursementDate)}
- Tổng gốc: ${money.format(loan.principal)}
- Tổng lãi: ${money.format(Number(interest) || 0)}
Gốc chuyển khoản vào tài khoản của Dũng, góc nhờ anh chuyển khoản vào tài khoản Vucar với nội dung là "Phí kiểm định" ạ.`;
}

function renderPaymentMessage() {
  const loan = state.loans.find((item) => item.id === $("paymentMessageLoan").value);
  if (!loan) {
    $("paymentMessageOutput").value = "";
    $("paymentInterest").value = "";
    $("copyPaymentMessage").disabled = true;
    $("paymentLoanInfo").textContent = "Chưa chọn khoản vay";
    $("paymentDealerInfo").textContent = "-";
    $("paymentDisbursementDate").textContent = "-";
    $("paymentDueDate").textContent = "-";
    $("paymentPrincipal").textContent = "-";
    $("paymentRate").textContent = "-";
    $("paymentInterestDays").textContent = "-";
    $("paymentComputedInterest").textContent = "-";
    return;
  }
  const dealer = dealerById(loan.dealerId);
  const expectedDate = $("paymentExpectedDate").value;
  $("paymentLoanInfo").textContent = `${loan.id} · ${loan.vehicle}`;
  $("paymentDealerInfo").textContent = dealer
    ? `${dealer.name} · ${dealer.contact ?? "Chưa cập nhật"} · ${dealer.phone ?? "Chưa cập nhật"}`
    : "Chưa rõ đại lý";
  $("paymentDisbursementDate").textContent = formatDate(loan.disbursementDate);
  $("paymentDueDate").textContent = formatDate(loan.dueDate);
  $("paymentPrincipal").textContent = money.format(loan.principal);
  $("paymentRate").textContent = `${Number(loan.rate || 0).toLocaleString("vi-VN", { maximumFractionDigits: 2 })}%/năm`;
  if (!expectedDate) {
    $("paymentInterestDays").textContent = "-";
    $("paymentComputedInterest").textContent = "Nhập ngày thanh toán";
    $("paymentInterest").value = "";
    $("paymentMessageOutput").value = "";
    $("copyPaymentMessage").disabled = true;
    return;
  }
  const days = interestDaysUntil(loan, expectedDate);
  const interest = Math.round(expectedInterestUntil(loan, expectedDate));
  $("paymentInterestDays").textContent = `${number.format(days)} ngày`;
  $("paymentComputedInterest").textContent = money.format(interest);
  $("paymentInterest").value = interest;
  $("paymentMessageOutput").value = buildPaymentMessage(loan, expectedDate, interest);
  $("copyPaymentMessage").disabled = false;
}

function openPaymentCalculator(loanId) {
  $("paymentMessageLoan").value = loanId;
  $("paymentExpectedDate").value = "";
  $("paymentInterest").value = "";
  renderPaymentMessage();
  $("paymentMessageForm").scrollIntoView({ behavior: "smooth", block: "start" });
  $("paymentExpectedDate").focus({ preventScroll: true });
}

function renderAll() {
  renderMetrics();
  renderFinancialCharts();
  renderDealerDebtSummary();
  renderPriorityTable();
  renderDealerOptions();
  renderDealers();
  renderLoans();
  renderCollections();
  renderPaymentMessage();
}

function setView(view) {
  activeView = view;
  $("pageTitle").textContent = viewTitles[view];

  document.querySelectorAll(".view").forEach((element) => {
    element.classList.toggle("active", element.id === `${view}-view`);
  });

  document.querySelectorAll(".nav-item").forEach((button) => {
    button.classList.toggle("active", button.dataset.view === view);
  });
}

function nextId(prefix, collection) {
  const max = collection.reduce((highest, item) => {
    const value = Number(item.id.replace(`${prefix}-`, ""));
    return Number.isFinite(value) ? Math.max(highest, value) : highest;
  }, 0);
  return `${prefix}-${max + 1}`;
}

function nextInternalLoanId() {
  const year = new Date().getFullYear().toString().slice(-2);
  const internalLoans = state.loans.filter((loan) => loan.source === "internal");
  const nextNumber = internalLoans.length + 1;
  return `LOS-${year}${String(nextNumber).padStart(4, "0")}`;
}

function clearDealerForm() {
  $("dealerId").value = "";
  $("dealerForm").reset();
  $("dealerRisk").value = "Thấp";
  $("dealerFormTitle").textContent = "Thông tin đại lý";
  $("dealerFormHint").textContent = "Tạo mới hoặc cập nhật thông tin đại lý hiện tại.";
}

function clearLoanForm() {
  $("loanId").value = "";
  $("loanForm").reset();
  $("loanCode").value = "";
  $("loanProduct").value = "Buying used car";
  $("loanRate").value = "18";
  $("loanDisbursementDate").value = isoDateFromToday(0);
  $("loanDueDate").value = isoDateFromToday(30);
  $("loanStatus").value = "Đang hoạt động";
  $("loanActualInterest").value = "";
  toggleActualInterestField();
  $("loanFormTitle").textContent = "Giải ngân khoản vay mới";
  $("loanFormHint").textContent = "Nhập khoản vay mới hoặc cập nhật khoản vay đang có.";
}

function toggleActualInterestField() {
  const isSettled = $("loanStatus").value === "Tất toán";
  $("actualInterestField").classList.toggle("is-hidden", !isSettled);
  $("loanActualInterest").required = isSettled;
}

function calculateLoanFormActualInterest() {
  return Math.round(
    expectedInterestUntil(
      {
        principal: parseMoney($("loanPrincipal").value) || 0,
        rate: Number($("loanRate").value) || 0,
        disbursementDate: $("loanDisbursementDate").value,
      },
      $("loanDueDate").value,
    ),
  );
}

function refreshLoanActualInterest(force = false) {
  if (!$("loanActualInterest").required) return;
  const calculatedInterest = calculateLoanFormActualInterest();
  if (force || !$("loanActualInterest").value) setMoneyInputValue("loanActualInterest", calculatedInterest);
}

function bindEvents() {
  document.querySelectorAll("[data-view]").forEach((button) => {
    button.addEventListener("click", () => setView(button.dataset.view));
  });

  document.querySelectorAll("[data-view-jump]").forEach((button) => {
    button.addEventListener("click", () => setView(button.dataset.viewJump));
  });

  $("globalSearch").addEventListener("input", renderAll);
  $("loanStatusFilter").addEventListener("change", renderLoans);
  $("loanSourceFilter").addEventListener("change", renderLoans);
  $("loanDealerFilter").addEventListener("change", renderLoans);
  $("loanDueFromFilter").addEventListener("change", renderLoans);
  $("loanDueToFilter").addEventListener("change", renderLoans);
  document.querySelectorAll("[data-money-input]").forEach((input) => {
    input.addEventListener("input", () => {
      formatMoneyInput(input);
      if (input.id === "loanMinPrincipalFilter") renderLoans();
      if (input.id === "loanPrincipal") refreshLoanActualInterest(true);
    });
  });
  $("clearLoanFilters").addEventListener("click", () => {
    $("loanStatusFilter").value = "Tất cả";
    $("loanSourceFilter").value = "Tất cả";
    $("loanDealerFilter").value = "Tất cả";
    $("loanDueFromFilter").value = "";
    $("loanDueToFilter").value = "";
    $("loanMinPrincipalFilter").value = "";
    renderLoans();
  });
  $("loanStatus").addEventListener("change", () => {
    toggleActualInterestField();
    refreshLoanActualInterest();
  });
  ["loanRate", "loanDisbursementDate", "loanDueDate"].forEach((id) => {
    $(id).addEventListener("input", () => refreshLoanActualInterest(true));
  });
  $("collectionBoard").addEventListener("click", (event) => {
    const button = event.target.closest("[data-calculate-payment]");
    if (!button) return;
    openPaymentCalculator(button.dataset.calculatePayment);
  });
  $("paymentMessageLoan").addEventListener("change", () => {
    $("paymentInterest").value = "";
    renderPaymentMessage();
  });
  $("paymentExpectedDate").addEventListener("change", () => {
    $("paymentInterest").value = "";
    renderPaymentMessage();
  });
  $("copyPaymentMessage").addEventListener("click", async () => {
    renderPaymentMessage();
    const text = $("paymentMessageOutput").value;
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      showToast("Đã copy tin nhắn thanh toán.");
    } catch {
      $("paymentMessageOutput").select();
      document.execCommand("copy");
      showToast("Đã copy tin nhắn thanh toán.");
    }
  });

  $("clearDealerForm").addEventListener("click", clearDealerForm);
  $("clearLoanForm").addEventListener("click", clearLoanForm);

  $("dealerForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const id = $("dealerId").value || nextId("DL", state.dealers);
    const dealer = {
      ...state.dealers.find((item) => item.id === id),
      id,
      name: $("dealerName").value.trim(),
      city: $("dealerCity").value.trim(),
      contact: $("dealerContact").value.trim(),
      phone: $("dealerPhone").value.trim(),
      creditLimit: parseMoney($("dealerLimit").value),
      risk: $("dealerRisk").value,
      source: state.dealers.find((item) => item.id === id)?.source ?? "internal",
      localOverride: true,
      updatedAt: new Date().toISOString(),
    };

    const index = state.dealers.findIndex((item) => item.id === id);
    if (index >= 0) state.dealers[index] = dealer;
    else state.dealers.push(dealer);

    saveState();
    clearDealerForm();
    renderAll();
    showToast("Đã lưu thông tin đại lý.");
  });

  $("loanForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const existing = state.loans.find((loan) => loan.id === $("loanId").value);
    const id = $("loanId").value || $("loanCode").value.trim() || nextInternalLoanId();
    if (!existing && state.loans.some((loan) => loan.id === id)) {
      showToast("Mã khoản vay đã tồn tại trong database.");
      return;
    }
    const loan = {
      ...existing,
      id,
      dealerId: $("loanDealer").value,
      contractNo: $("loanContractNo").value.trim(),
      vehicle: $("loanVehicle").value.trim(),
      principal: parseMoney($("loanPrincipal").value),
      rate: Number($("loanRate").value),
      disbursementDate: $("loanDisbursementDate").value,
      dueDate: $("loanDueDate").value,
      status: $("loanStatus").value,
      pic: $("loanPic").value.trim() || existing?.pic || "LOS",
      loanProduct: $("loanProduct").value.trim() || "Buying used car",
      actualInterest:
        $("loanStatus").value === "Tất toán" ? parseMoney($("loanActualInterest").value) || calculateLoanFormActualInterest() : 0,
      source: existing?.source ?? "internal",
      localOverride: true,
      createdAt: existing?.createdAt ?? new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      collection: existing?.collection ?? {
        outcome: "Theo dõi định kỳ",
        nextDate: $("loanDueDate").value,
        note: $("loanNote").value.trim() || "Khoản vay mới tạo từ LOS.",
      },
      note: $("loanNote").value.trim(),
    };

    const index = state.loans.findIndex((item) => item.id === id);
    if (index >= 0) state.loans[index] = loan;
    else state.loans.push(loan);

    saveState();
    clearLoanForm();
    renderAll();
    setView("loans");
    showToast("Đã lưu khoản vay.");
  });

  $("collectionForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const loan = state.loans.find((item) => item.id === $("collectionLoan").value);
    if (!loan) return;

    loan.collection = {
      outcome: $("collectionOutcome").value,
      nextDate: $("collectionNextDate").value,
      note: $("collectionNote").value.trim(),
    };

    if ($("collectionOutcome").value === "Đã cam kết thanh toán") {
      loan.status = "Cần theo dõi";
    }

    saveState();
    renderAll();
    showToast("Đã cập nhật hồ sơ thu hồi nợ.");
  });

  $("dealerList").addEventListener("click", (event) => {
    const button = event.target.closest("[data-edit-dealer]");
    if (!button) return;
    const dealer = state.dealers.find((item) => item.id === button.dataset.editDealer);
    if (!dealer) return;

    $("dealerId").value = dealer.id;
    $("dealerName").value = dealer.name;
    $("dealerCity").value = dealer.city;
    $("dealerContact").value = dealer.contact;
    $("dealerPhone").value = dealer.phone;
    setMoneyInputValue("dealerLimit", dealer.creditLimit);
    $("dealerRisk").value = dealer.risk;
    $("dealerFormTitle").textContent = `Chỉnh sửa ${dealer.name}`;
    $("dealerFormHint").textContent = "Lưu thay đổi vào database nội bộ và ưu tiên dữ liệu này sau khi sync.";
    setView("dealers");
  });

  $("loanTable").addEventListener("click", (event) => {
    const button = event.target.closest("[data-edit-loan]");
    if (!button) return;
    const loan = state.loans.find((item) => item.id === button.dataset.editLoan);
    if (!loan) return;

    $("loanId").value = loan.id;
    $("loanCode").value = loan.id;
    $("loanContractNo").value = loan.contractNo ?? "";
    $("loanDealer").value = loan.dealerId;
    $("loanProduct").value = loan.loanProduct ?? "Buying used car";
    $("loanVehicle").value = loan.vehicle;
    setMoneyInputValue("loanPrincipal", loan.principal);
    $("loanRate").value = loan.rate;
    $("loanDisbursementDate").value = loan.disbursementDate || isoDateFromToday(0);
    $("loanDueDate").value = loan.dueDate;
    $("loanPic").value = loan.pic ?? "";
    $("loanStatus").value = loan.status;
    setMoneyInputValue("loanActualInterest", loan.actualInterest ?? 0);
    toggleActualInterestField();
    refreshLoanActualInterest();
    $("loanNote").value = loan.note ?? loan.collection?.note ?? "";
    $("loanFormTitle").textContent = `Chỉnh sửa ${loan.id}`;
    $("loanFormHint").textContent = "Cập nhật khoản vay hiện tại và lưu bản chỉnh sửa vào database nội bộ.";
    setView("addLoan");
  });

  $("collectionLoan").addEventListener("change", () => {
    const loan = state.loans.find((item) => item.id === $("collectionLoan").value);
    $("collectionOutcome").value = loan?.collection?.outcome ?? "Cần gọi lại";
    $("collectionNextDate").value = loan?.collection?.nextDate ?? "";
    $("collectionNote").value = loan?.collection?.note ?? "";
  });

  $("resetData").addEventListener("click", () => {
    state = hydrateState(structuredClone(sampleState));
    saveState();
    clearDealerForm();
    clearLoanForm();
    renderAll();
    showToast("Đã khôi phục dữ liệu mẫu.");
  });

  $("syncSheet").addEventListener("click", syncGoogleSheet);
  $("exportDatabase").addEventListener("click", exportDatabase);
}

function normalizeHeader(value) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9]+/g, "");
}

function findCell(row, aliases) {
  const wanted = aliases.map(normalizeHeader);
  for (const [key, value] of Object.entries(row)) {
    if (String(value ?? "").trim() === "") continue;
    const normalizedKey = normalizeHeader(key);
    const matched = wanted.some((alias) => {
      if (alias.length <= 2 || normalizedKey.length <= 2) return normalizedKey === alias;
      return normalizedKey === alias || normalizedKey.includes(alias) || alias.includes(normalizedKey);
    });
    if (matched) return value;
  }
  return "";
}

function stableId(prefix, value, fallbackIndex) {
  const normalized = normalizeHeader(value);
  if (!normalized) return `${prefix}-${String(fallbackIndex + 1).padStart(4, "0")}`;
  return `${prefix}-${normalized.slice(0, 18).toUpperCase()}`;
}

function parseMoney(value) {
  if (typeof value === "number") return value;
  const text = String(value ?? "").replace(/[^\d-]/g, "");
  return Number(text) || 0;
}

function parsePercent(value) {
  if (typeof value === "number") return value;
  const text = String(value ?? "").replace(",", ".").replace(/[^\d.-]/g, "");
  return Number(text) || 0;
}

function normalizeAnnualRate(value) {
  const rate = parsePercent(value);
  return rate || 0;
}

function parseSheetDate(value) {
  if (!value) return isoDateFromToday(0);
  if (value instanceof Date) return formatInputDate(value);

  const text = String(value).trim();
  const googleDate = text.match(/Date\((\d+),(\d+),(\d+)\)/);
  if (googleDate) {
    return formatInputDate(new Date(Number(googleDate[1]), Number(googleDate[2]), Number(googleDate[3])));
  }

  const slashDate = text.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{2,4})$/);
  if (slashDate) {
    const year = Number(slashDate[3].length === 2 ? `20${slashDate[3]}` : slashDate[3]);
    return formatInputDate(new Date(year, Number(slashDate[2]) - 1, Number(slashDate[1])));
  }

  const monthNames = {
    jan: 0,
    feb: 1,
    mar: 2,
    apr: 3,
    may: 4,
    jun: 5,
    jul: 6,
    aug: 7,
    sep: 8,
    oct: 9,
    nov: 10,
    dec: 11,
  };
  const namedDate = text.match(/^([A-Za-z]{3,})[-\s](\d{1,2}),?\s*(\d{2,4})$/);
  if (namedDate) {
    const month = monthNames[namedDate[1].slice(0, 3).toLowerCase()];
    const year = Number(namedDate[3].length === 2 ? `20${namedDate[3]}` : namedDate[3]);
    if (month !== undefined) return formatInputDate(new Date(year, month, Number(namedDate[2])));
  }

  const isoDate = text.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoDate) return isoDate[0];

  return isoDateFromToday(0);
}

function formatInputDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function normalizeStatus(value, dueDate) {
  const text = normalizeHeader(value);
  if (["tattoan", "closed", "paid", "settled", "done", "complete", "completed"].includes(text)) return "Tất toán";
  if (["quahan", "overdue", "late"].includes(text)) return "Quá hạn";
  if (["cantheodoi", "watch", "warning", "followup"].includes(text)) return "Cần theo dõi";
  if (daysUntilDue({ dueDate }) < 0) return "Quá hạn";
  if (daysUntilDue({ dueDate }) <= 3) return "Cần theo dõi";
  return "Đang hoạt động";
}

function normalizeRisk(value) {
  const text = normalizeHeader(value);
  if (["cao", "high"].includes(text)) return "Cao";
  if (["trungbinh", "medium", "mid"].includes(text)) return "Trung bình";
  return "Thấp";
}

function rowsFromGoogleTable(table) {
  const firstRow = table.rows[0]?.c ?? [];
  const labels = table.cols.map((col) => col.label).filter(Boolean);
  const firstRowLooksLikeHeader = labels.length === 0 && firstRow.some((cell) => /loan|status|borrower|car/i.test(String(cell?.v ?? cell?.f ?? "")));
  const headers = table.cols.map((col, index) => {
    const header = firstRowLooksLikeHeader ? (firstRow[index]?.f ?? firstRow[index]?.v ?? "") : col.label;
    return header || col.id || `Cột ${index + 1}`;
  });
  const dataRows = firstRowLooksLikeHeader ? table.rows.slice(1) : table.rows;

  return dataRows.map((row) =>
    headers.reduce((record, header, index) => {
      const cell = row.c[index];
      record[header] = cell?.f ?? cell?.v ?? "";
      return record;
    }, {}),
  );
}

function buildStateFromRows(rows) {
  const dealerMap = new Map();
  const loans = [];

  rows.forEach((row, index) => {
    const dealerName =
      findCell(row, ["dealer", "dealer name", "ten dai ly", "đại lý", "ten showroom", "showroom", "borrower"]) ||
      `Đại lý ${index + 1}`;
    const dealerId =
      findCell(row, ["dealer id", "ma dai ly", "mã đại lý"]) ||
      stableId("DL", dealerName, index);

    if (!dealerMap.has(dealerId)) {
      dealerMap.set(dealerId, {
        id: dealerId,
        name: dealerName,
        city: findCell(row, ["city", "province", "tinh thanh", "tỉnh thành", "khu vuc"]) || "Chưa cập nhật",
        contact: findCell(row, ["contact", "nguoi lien he", "người liên hệ", "pic dai ly"]) || "Chưa cập nhật",
        phone: findCell(row, ["phone", "sdt", "so dien thoai", "số điện thoại"]) || "Chưa cập nhật",
        creditLimit: parseMoney(findCell(row, ["credit limit", "han muc", "hạn mức", "limit"])),
        risk: normalizeRisk(findCell(row, ["risk", "rui ro", "rủi ro", "risk level"])),
        source: "sheet",
      });
    }

    const dueDate = parseSheetDate(findCell(row, ["due date", "ngay dao han", "ngày đáo hạn", "ngay thu no", "ngày thu nợ", "payment date", "default date", "j", "k"]));
    const disbursementDate = parseSheetDate(findCell(row, ["disbursement date", "ngay giai ngan", "ngày giải ngân", "d"]));
    const loanId =
      findCell(row, ["loan id", "ma khoan vay", "mã khoản vay", "contract id", "ma hop dong", "mã hợp đồng"]) ||
      `KV-${String(index + 1).padStart(5, "0")}`;

    loans.push({
      id: loanId,
      dealerId,
      contractNo: findCell(row, ["contract no", "contract number", "so hop dong", "số hợp đồng", "c"]) || "",
      vehicle: findCell(row, ["vehicle", "car", "xe", "tai san", "tài sản", "collateral", "n"]) || "Chưa cập nhật tài sản",
      principal: parseMoney(findCell(row, ["principal", "principle", "amount", "so tien vay", "số tiền vay", "goc vay", "gốc vay", "du no", "dư nợ", "f", "l"])),
      rate: normalizeAnnualRate(findCell(row, ["rate", "interest rate", "lai suat", "lãi suất", "lai suat nam", "lãi suất năm", "lai suat thang", "lãi suất tháng", "h"])) || 18,
      disbursementDate,
      dueDate,
      status: normalizeStatus(findCell(row, ["status", "trang thai", "trạng thái"]), dueDate),
      pic: findCell(row, ["pic", "person in charge", "nhan vien phu trach", "nhân viên phụ trách", "sale pic", "s"]) || "LOS",
      loanProduct: findCell(row, ["loan product", "san pham vay", "sản phẩm vay", "q"]) || "Buying used car",
      source: "sheet",
      createdAt: null,
      updatedAt: new Date().toISOString(),
      collection: {
        outcome: findCell(row, ["collection outcome", "ket qua thu no", "kết quả thu nợ", "ket qua lien he", "kết quả liên hệ"]) || "Chưa cập nhật",
        nextDate: parseSheetDate(findCell(row, ["next date", "ngay hen tiep theo", "ngày hẹn tiếp theo", "follow up date", "j", "k"])),
        note: findCell(row, ["note", "ghi chu", "ghi chú", "collection note", "t"]) || "",
      },
    });
  });

  return {
    meta: {
      version: DB_VERSION,
      source: "Google Sheets",
      lastSyncAt: new Date().toISOString(),
      sourceRows: rows.length,
      internalRows: 0,
    },
    dealers: [...dealerMap.values()],
    loans,
  };
}

function mergeSheetWithInternal(sheetState) {
  const internalDealers = state.dealers.filter((dealer) => dealer.source === "internal");
  const editedDealers = state.dealers.filter((dealer) => dealer.localOverride);
  const internalLoans = state.loans.filter((loan) => loan.source === "internal" || loan.localOverride);
  const dealerMap = new Map(sheetState.dealers.map((dealer) => [dealer.id, dealer]));
  const loanMap = new Map(sheetState.loans.map((loan) => [loan.id, loan]));

  internalDealers.forEach((dealer) => dealerMap.set(dealer.id, dealer));
  editedDealers.forEach((dealer) => dealerMap.set(dealer.id, dealer));
  internalLoans.forEach((loan) => loanMap.set(loan.id, loan));

  return hydrateState({
    meta: {
      ...sheetState.meta,
      internalRows: internalLoans.length,
    },
    dealers: [...dealerMap.values()],
    loans: [...loanMap.values()],
  });
}

function syncGoogleSheet(isAuto = false) {
  renderSyncStatus(isAuto ? "Đang tự động đồng bộ dữ liệu live từ Google Sheets..." : "Đang đồng bộ từ Google Sheets...");
  const callbackName = `vucarSheetSync${Date.now()}`;
  const script = document.createElement("script");
  const cleanup = () => {
    delete window[callbackName];
    script.remove();
  };

  window[callbackName] = (response) => {
    try {
      if (response.status !== "ok") {
        throw new Error(response.errors?.[0]?.detailed_message || "Google Sheets chưa cho phép đọc dữ liệu.");
      }

      const rows = rowsFromGoogleTable(response.table).filter((row) =>
        Object.values(row).some((value) => String(value ?? "").trim()),
      );
      if (!rows.length) throw new Error("Sheet không có dòng dữ liệu để đồng bộ.");

      state = mergeSheetWithInternal(buildStateFromRows(rows));
      saveState();
      clearDealerForm();
      clearLoanForm();
      renderAll();
      renderSyncStatus(`Đã đồng bộ ${rows.length} dòng từ Google Sheets.`, "success");
      if (!isAuto) showToast("Đã đồng bộ dữ liệu live.");
    } catch (error) {
      renderSyncStatus(`${error.message} Hãy bật quyền xem cho link hoặc publish sheet.`, "error");
    } finally {
      cleanup();
    }
  };

  script.onerror = () => {
    renderSyncStatus("Không đọc được Google Sheets. Hãy kiểm tra quyền chia sẻ hoặc kết nối mạng.", "error");
    cleanup();
  };

  script.src = `${SHEET_URL}&tqx=responseHandler:${callbackName}`;
  document.body.appendChild(script);
}

async function initializeApp() {
  bindEvents();
  clearLoanForm();
  renderAll();

  if (databaseEnabled()) {
    renderSyncStatus("Đang tải database online...");
    try {
      const databaseState = await loadDatabaseState();
      if (databaseState) {
        state = databaseState;
        persistLocalState(state);
        renderAll();
        renderSyncStatus("Đã tải database online dùng chung.", "success");
      } else {
        renderSyncStatus("Database online đang trống. Sẽ tạo dữ liệu sau lần đồng bộ đầu tiên.", "success");
      }
    } catch (error) {
      renderSyncStatus(`${error.message} App tạm dùng dữ liệu lưu trên máy này.`, "error");
    }
  }

  syncGoogleSheet(true);
}

function exportDatabase() {
  const payload = {
    exportedAt: new Date().toISOString(),
    app: "Vucar LOS",
    version: DB_VERSION,
    meta: state.meta,
    dealers: state.dealers,
    loans: state.loans,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `vucar-los-database-${formatInputDate(new Date())}.json`;
  link.click();
  URL.revokeObjectURL(url);
}

initializeApp();

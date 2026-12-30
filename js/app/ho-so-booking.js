// Dạo Việt — Hồ sơ yêu cầu booking tổng hợp có cấu trúc & lưu bản nháp cục bộ.
// Sẵn sàng mở rộng để gửi yêu cầu sang backend / đối tác cung cấp dịch vụ trong tương lai.
// Giai đoạn hiện tại: chỉ lưu nháp riêng tư cục bộ trên trình duyệt; KHÔNG đưa yêu cầu cá nhân (yc) vào liên kết chia sẻ công khai, KHÔNG gửi yêu cầu thật và KHÔNG báo đặt phòng thành công giả.

import { CHILD_AGES, CHILD_HEIGHTS, DALAT_CONFIG, STAY_AREAS, STAY_TYPES } from "./gia-da-lat.js";
import {
  MODES, about, bikesFit, bikesFor, carsFor, childProfiles, clock, dateName, effectiveDayType, hasOwn, hours, missingDates, nameOf,
  originName, people, priceOf, range, roomOf, stayOf, toQuery, travelDays, tripDays, tripNights, tripSpanLabel, vnd,
} from "./tinh-chuyen.js";

const DRAFTS_KEY = "daoviet.v2.bookingDrafts";
const PRIVATE_NOTE_KEY = "daoviet.v2.bookingPrivateNote";
const MAX_DRAFTS = 8;

const srcMeta = (srcKey, cfg) => {
  const entry = hasOwn(cfg.src, srcKey) ? cfg.src[srcKey] : null;
  if (!entry) return null;
  return {
    label: entry[0],
    url: entry[1],
    tier: entry[2] || "secondary",
    tierLabel: entry[2] === "official" ? "Nguồn đơn vị vận hành công bố trực tiếp" : "Bài tham khảo tổng hợp (cần đối chiếu trực tiếp)",
    checkedAt: cfg.checked,
  };
};

/** Lưu & đọc ghi chú riêng tư (yc) cục bộ — tách biệt hoàn toàn khỏi URL chia sẻ công khai */
export function loadPrivateNote() {
  try { return String(localStorage.getItem(PRIVATE_NOTE_KEY) || "").slice(0, 400); } catch { return ""; }
}
export function savePrivateNote(text) {
  const clean = String(text || "").trim().slice(0, 400);
  try {
    if (clean) localStorage.setItem(PRIVATE_NOTE_KEY, clean);
    else localStorage.removeItem(PRIVATE_NOTE_KEY);
  } catch { /* ignore */ }
  return clean;
}

export const PART_STATUS_PLANNED = Object.freeze({
  code: "planned",
  label: "Dự kiến",
});

const groupRangeOf = (billData, keys) => {
  const groups = billData?.groups || [];
  return keys.reduce((acc, key) => {
    const g = groups.find((x) => x.key === key);
    return g ? [acc[0] + g.sum[0], acc[1] + g.sum[1]] : acc;
  }, [0, 0]);
};

/** Tạo hồ sơ booking có cấu trúc chuẩn schema v1, độc lập giao diện */
export function buildBookingDossier(st, plan, billData, cfg = DALAT_CONFIG) {
  const isInvalid = Boolean(plan?.invalid || billData?.invalid);
  const days = tripDays(st), nights = tripNights(st), totalGuests = people(st);
  const s = stayOf(st, cfg), room = roomOf(st, st.o, cfg), hrs = hours(st, cfg);
  const kids = childProfiles(st);
  const dt = effectiveDayType(st, cfg);
  const missing = missingDates(st), trips = travelDays(st, cfg);
  const going = isInvalid ? [] : st.p.filter((id) => hasOwn(cfg.places, id) && !plan.left.includes(id));

  const placesScheduled = going.map((id) => {
    const p = priceOf(st, id, cfg);
    const source = srcMeta(p.src, cfg);
    return {
      id,
      name: nameOf(id),
      mustVisit: st.m.includes(id),
      ticketStatus: p.free ? "free" : p.adult ? (source?.tier === "official" ? "official_listed" : "reference_listed") : "unverified",
      priceSourceTier: p.free ? "free" : (source?.tier || "unverified"),
      adultPrice: p.adult || 0,
      source,
    };
  });

  const placesExcluded = (plan?.left || []).filter((id) => hasOwn(cfg.places, id)).map((id) => ({
    id,
    name: nameOf(id),
    mustVisit: st.m.includes(id),
  }));

  const extrasSelected = st.t
    .filter((k) => hasOwn(cfg.extras, k) && going.includes(cfg.extras[k].at))
    .map((k) => ({ id: k, name: cfg.extras[k].name, at: cfg.extras[k].at, adultPrice: cfg.extras[k].adult, source: srcMeta(cfg.extras[k].src, cfg) }));

  const itinerary = isInvalid ? [] : plan.days.map((parts, idx) => ({
    day: idx + 1,
    dateLabel: st.ngay ? dateName(st, idx) : "",
    parts: parts.map((part) => ({
      name: part.name,
      window: part.when || "",
      overMinutes: part.over || 0,
      items: part.rows.map((r) => (r.id
        ? { type: "place", id: r.id, name: nameOf(r.id), mustVisit: !!r.must, note: r.note || "" }
        : { type: "activity", kind: r.k, text: r.text, note: r.note || "" })),
    })),
  }));

  const carNeeded = st.x !== "rieng" && st.d === "oto" ? carsFor(st, st.c, cfg) : 0;
  const carPassengersPerUnit = st.x !== "rieng" && st.d === "oto" ? (cfg.cars[st.c]?.passengers ?? cfg.cars[st.c]?.seats ?? null) : null;
  const bikeNeeded = st.x !== "rieng" && st.d === "may" ? bikesFor(st, cfg) : 0;

  const stayCostRange = isInvalid ? [0, 0] : groupRangeOf(billData, ["bed"]);
  const transportCostRange = isInvalid ? [0, 0] : groupRangeOf(billData, ["way", "ride"]);
  const ticketCostRange = isInvalid ? [0, 0] : groupRangeOf(billData, ["ticket"]);

  const accommodation = nights <= 0 ? {
    needed: false,
    status: PART_STATUS_PLANNED.code,
    statusLabel: PART_STATUS_PLANNED.label,
    statusNote: nights === 0 ? "Đi về trong ngày, không cần phòng." : "Khoảng ngày chưa hợp lệ.",
    costRange: [0, 0],
    note: nights === 0 ? "Đi về trong ngày, không cần phòng." : "Khoảng ngày chưa hợp lệ.",
  } : {
    needed: true,
    status: PART_STATUS_PLANNED.code,
    statusLabel: PART_STATUS_PLANNED.label,
    statusNote: "Chưa kiểm tra phòng trống, chưa đặt phòng.",
    id: st.o,
    type: s.type || "khac",
    typeLabel: STAY_TYPES[s.type] || "Tự chọn",
    sourceType: s.sourceType || "custom",
    name: s.name,
    areaCode: s.area,
    areaLabel: STAY_AREAS[s.area]?.name || s.where || "",
    roomsCount: room.roomsCount,
    unitCapacity: room.unitCap,
    capacity: room.capacity,
    underCapacity: Boolean(room.underCapacity),
    recommendedMinRooms: room.minRooms,
    roomsSummary: room.text,
    nights,
    checkIn: clock(s.inAt),
    checkOut: clock(s.outAt),
    availabilityStatus: "unverified_local_draft",
    kidPolicy: s.kidPolicy || "",
    costRange: stayCostRange,
  };

  const transport = {
    status: PART_STATUS_PLANNED.code,
    statusLabel: PART_STATUS_PLANNED.label,
    statusNote: "Chưa giữ vé hay đặt xe.",
    intercityMode: st.x,
    intercityLabel: MODES[st.x].name,
    originName: st.x === "san" ? cfg.name : originName(st, cfg),
    localMode: st.x === "rieng" ? "rieng" : st.d,
    localLabel: st.x === "rieng" ? "Dùng xe nhà" : cfg.rides[st.d].name,
    vehicleSize: st.x !== "rieng" && st.d === "oto" ? st.c : null,
    passengersPerVehicle: carPassengersPerUnit,
    vehicleCount: st.x !== "rieng" ? (st.d === "oto" ? carNeeded : st.d === "may" ? bikeNeeded : 0) : 1,
    underCapacity: bikeNeeded > 0 && !bikesFit(st),
    // Hai chiều là hai vé riêng; chưa có giá thì để null, không đoán
    legs: isInvalid || st.x === "san" || st.x === "rieng" ? [] : [["way-vd", "outbound", trips.go], ["way-ve", "return", trips.back]].map(([id, direction, day]) => {
      const row = (billData?.groups || []).flatMap((g) => g.rows).find((x) => x.id === id);
      return { direction, label: row?.name || "", date: day?.iso || null, dateLabel: day?.text || "", totalRange: row && !row.none ? row.sum : null };
    }),
    costRange: transportCostRange,
  };

  const tickets = {
    status: PART_STATUS_PLANNED.code,
    statusLabel: PART_STATUS_PLANNED.label,
    statusNote: "Chưa đặt vé trực tuyến.",
    scheduledCount: placesScheduled.length,
    paidCount: placesScheduled.filter((p) => p.adultPrice > 0).length,
    freeCount: placesScheduled.filter((p) => p.ticketStatus === "free").length,
    unverifiedCount: placesScheduled.filter((p) => p.ticketStatus === "unverified").length,
    excludedCount: placesExcluded.length,
    items: placesScheduled,
    extras: extrasSelected,
    excluded: placesExcluded,
    costRange: ticketCostRange,
  };

  return {
    schemaVersion: "daoviet.booking.v1",
    status: isInvalid ? "invalid_trip_inputs" : missing.length ? "missing_dates" : "local_draft_ready",
    missingDates: missing,
    validationErrors: isInvalid ? (plan?.errors || billData?.errors || []).map((e) => ({ code: e.code, field: e.field, text: e.text })) : [],
    meta: {
      generatedAt: new Date().toISOString(),
      mode: "local_draft_only",
      partnerConnected: false,
      availabilityConfirmed: false,
      priceCheckedAt: cfg.checked,
      currency: "VND",
      shareLinkExcludesPrivateNotes: true,
      notice: "Bản nháp lưu cục bộ trên máy bạn, chưa gửi đối tác. Link chia sẻ không chứa ghi chú riêng tư (yc).",
      dataDisclaimers: [
        `Giá kiểm tra ngày ${cfg.checked} (tách nguồn đơn vị vận hành và bài tham khảo).`,
        "Giờ mở cửa, chiều cao trẻ em và lịch nghỉ lễ 2027 là dữ liệu tham khảo.",
        "Quãng đường ước tính theo đường chim bay ×1,35, không phải lộ trình đo thực tế.",
      ],
    },
    trip: {
      destinationId: cfg.regionId,
      destinationName: cfg.name,
      originCode: st.x === "san" ? null : st.tu,
      originName: st.x === "san" ? cfg.name : originName(st, cfg),
      startDate: st.ngay || null,
      endDate: st.ngayve || null,
      days,
      nights,
      spanLabel: tripSpanLabel(st),
      dayType: dt.g,
      dayTypeLabel: cfg.when[dt.g].name,
      dayTypeMode: dt.mode,
      dayTypeManualOverride: dt.isOverride,
      autoDayType: dt.autoG,
      autoDayTypeLabel: dt.autoG ? cfg.when[dt.autoG].name : null,
      holidayName: !isInvalid && dt.autoWhy ? dt.autoWhy : null,
      arriveWindow: about(hrs.arrive),
      leaveWindow: about(hrs.leave),
      cityArriveWindow: about(hrs.cityArrive),
      cityLeaveWindow: about(hrs.cityLeave),
      flightBuffersMin: st.x === "bay" ? { landToCity: hrs.landBuf, cityToFlight: hrs.depBuf } : null,
      pace: st.nd,
      paceLabel: cfg.paces[st.nd].name,
      budgetTarget: st.ns || null,
      customOrder: Boolean(plan?.mine),
    },
    guests: {
      adults: st.n,
      children: st.k,
      total: totalGuests,
      childDetails: kids.map((c, idx) => ({
        index: idx + 1,
        heightCode: c.h,
        heightLabel: CHILD_HEIGHTS[c.h]?.name || "",
        ageCode: c.a,
        ageLabel: CHILD_AGES[c.a]?.name || "",
      })),
    },
    accommodation,
    transport,
    tickets,
    serviceParts: [
      { key: "accommodation", title: "Lưu trú", status: accommodation.status, statusLabel: accommodation.statusLabel, needed: accommodation.needed, costRange: accommodation.costRange },
      { key: "transport", title: "Xe & di chuyển", status: transport.status, statusLabel: transport.statusLabel, needed: true, costRange: transport.costRange },
      { key: "tickets", title: "Vé tham quan", status: tickets.status, statusLabel: tickets.statusLabel, needed: tickets.scheduledCount > 0, costRange: tickets.costRange },
    ],
    places: {
      scheduled: placesScheduled,
      excluded: placesExcluded,
      extras: extrasSelected,
    },
    itinerary,
    pricing: {
      groups: (billData?.groups || []).map((g) => ({
        key: g.key,
        name: g.name,
        userOverride: g.own || null,
        totalRange: g.own || g.rows.some((r) => !r.none) ? g.sum : null,
        items: g.rows.map((r) => ({
          name: r.name,
          detail: r.how,
          range: r.none ? null : r.sum,
          source: srcMeta(r.src, cfg),
        })),
      })),
      unpricedItems: (billData?.blanks || []).map((b) => ({
        key: b.key || b.field || "",
        label: b.text,
        userEntered: b.own || 0,
      })),
      totalRange: billData?.sum || [0, 0],
      perPersonRange: billData?.perPerson || [0, 0],
      missingCount: billData?.missing || 0,
      officialRows: billData?.officialRows || 0,
      secondaryRows: billData?.secondaryRows || 0,
      isLowerBound: dt.g === "le" || (billData?.missing || 0) > 0,
      warnings: (billData?.warnings || []).map((w) => w.text),
      priceCheckedAt: cfg.checked,
    },
    privateNotes: st.yc || "",
    notes: st.yc || "",
    shareQuery: String(toQuery(st, new URLSearchParams(), cfg)),
  };
}

/** Chuyển hồ sơ sang văn bản gọn sạch để khách chép gửi bạn đi cùng hoặc lưu ghi chú */
export function dossierToText(d) {
  if (d.status === "invalid_trip_inputs") {
    return [
      `HỒ SƠ CHUYẾN ĐI DẠO VIỆT — ${d.trip.destinationName.toUpperCase()} (CHƯA HỢP LỆ)`,
      ...d.validationErrors.map((e) => `- Lỗi cần sửa: ${e.text}`),
    ].join("\n");
  }
  const dayTypeText = d.trip.dayTypeManualOverride
    ? `${d.trip.dayTypeLabel} (chọn thủ công; lịch thực tế là ${d.trip.autoDayTypeLabel}${d.trip.holidayName ? `, ${d.trip.holidayName}` : ""})`
    : `${d.trip.dayTypeLabel}${d.trip.dayTypeMode === "auto_from_dates" ? " (tự động theo ngày)" : ""}${d.trip.holidayName ? ` (${d.trip.holidayName})` : ""}`;
  if (d.status === "missing_dates") return `HỒ SƠ CHUYẾN ĐI DẠO VIỆT — ${d.trip.destinationName.toUpperCase()}\n- Chưa chọn ${d.missingDates.join(" và ")}.`;
  const timeLine = d.trip.flightBuffersMin
    ? `- Giờ bay: đáp Liên Khương cỡ ${d.trip.arriveWindow} (về phố cỡ ${d.trip.cityArriveWindow}) · bay về cỡ ${d.trip.leaveWindow} (rời phố cỡ ${d.trip.cityLeaveWindow})`
    : `- Giờ tới / rời: cỡ ${d.trip.arriveWindow} / cỡ ${d.trip.leaveWindow}`;
  const stayRangeText = d.accommodation.costRange?.[1] ? ` · Tạm tính: ${range(d.accommodation.costRange)}` : "";
  const moveRangeText = d.transport.costRange?.[1] ? ` · Tạm tính: ${range(d.transport.costRange)}` : "";
  const ticketRangeText = d.tickets.costRange?.[1] ? ` · Tạm tính: ${range(d.tickets.costRange)}` : "";
  const lines = [
    `HỒ SƠ CHUYẾN ĐI DẠO VIỆT — ${d.trip.destinationName.toUpperCase()} (${d.trip.spanLabel})`,
    `Trạng thái chung: Bản nháp cục bộ (chưa kiểm tra phòng trống, chưa đặt dịch vụ với nhà cung cấp)`,
    `---`,
    `1. THÔNG TIN CHUYẾN ĐI`,
    `- Điểm đến: ${d.trip.destinationName}`,
    d.transport.intercityMode === "san" ? `- Bắt đầu: đang ở ${d.trip.destinationName}` : `- Xuất phát: ${d.trip.originName} (${d.transport.intercityLabel})`,
    `- Thời gian: ${d.trip.startDate ? `${d.trip.startDate}${d.trip.endDate ? ` → ${d.trip.endDate}` : ""} (${d.trip.spanLabel})` : d.trip.spanLabel} · ${dayTypeText}`,
    timeLine,
    `- Nhịp độ: ${d.trip.paceLabel}`,
    ``,
    `2. SỐ KHÁCH`,
    `- Tổng ${d.guests.total} người (${d.guests.adults} người lớn${d.guests.children ? `, ${d.guests.children} trẻ em` : ""})`,
    ...d.guests.childDetails.map((c) => `  • Bé ${c.index}: ${c.heightLabel}, ${c.ageLabel}`),
    ``,
    `3. LƯU TRÚ [Trạng thái: ${d.accommodation.statusLabel}]`,
    d.accommodation.needed
      ? `- Chỗ nghỉ: ${d.accommodation.name} (${d.accommodation.typeLabel}) · ${d.accommodation.areaLabel} · ${d.accommodation.roomsSummary}, ${d.accommodation.nights} đêm (nhận ${d.accommodation.checkIn}, trả ${d.accommodation.checkOut}${d.accommodation.earlyCheckInRequested ? ", có nhu cầu nhận phòng sớm" : ""})${stayRangeText}${d.accommodation.underCapacity ? " [CẢNH BÁO: THIẾU SỨC CHỨA]" : ""}`
      : `- Lưu trú: ${d.accommodation.note}`,
    ``,
    `4. XE & DI CHUYỂN [Trạng thái: ${d.transport.statusLabel}]`,
    ...(d.transport.intercityMode === "san" ? [] : [`- Hai chiều: ${d.transport.intercityLabel} (từ ${d.transport.originName})`]),
    ...d.transport.legs.map((x) => `- ${x.label}: ${x.dateLabel || "chưa chốt ngày lên xe"}, ${x.totalRange ? range(x.totalRange) : "chưa có giá"}`),
    `- Nội thành: ${d.transport.localLabel}${d.transport.vehicleSize ? ` (${d.transport.vehicleCount} xe ${d.transport.vehicleSize} chỗ, tối đa ${d.transport.passengersPerVehicle} khách/xe)` : d.transport.localMode === "may" ? ` (${d.transport.vehicleCount} xe máy)` : ""}${moveRangeText}`,
    ``,
    `5. VÉ THAM QUAN [Trạng thái: ${d.tickets.statusLabel}] (${d.tickets.scheduledCount} nơi trong lịch${d.tickets.excludedCount ? `, ${d.tickets.excludedCount} nơi chưa kịp` : ""}${ticketRangeText})`,
    ...d.tickets.items.map((p) => `- ${p.name}${p.mustVisit ? " [Bắt buộc]" : ""} (${p.ticketStatus === "free" ? "Miễn phí" : p.adultPrice ? `${vnd(p.adultPrice)}đ` : "Chưa xác minh giá"})`),
    ...(d.tickets.extras.length ? [`- Trải nghiệm thêm: ${d.tickets.extras.map((e) => e.name).join(", ")}`] : []),
    ...(d.tickets.excluded.length ? [`- Chưa kịp xếp: ${d.tickets.excluded.map((p) => p.name).join(", ")}`] : []),
    ``,
    `6. LỊCH TRÌNH TỪNG NGÀY (ước tính theo đường chim bay ×1,35 — không phải lộ trình đo thực tế)`,
    ...d.itinerary.flatMap((day) => [
      `Ngày ${day.day}${day.dateLabel ? ` (${day.dateLabel})` : ""}:`,
      ...day.parts.map((part) => `  • ${part.name}${part.window ? ` (${part.window})` : ""}: ${part.items.map((it) => it.name || it.text).join(" → ")}`),
    ]),
    ``,
    `7. CHI PHÍ TẠM TÍNH (kiểm tra ngày ${d.pricing.priceCheckedAt}; gồm ${d.pricing.officialRows} khoản nguồn đơn vị vận hành, ${d.pricing.secondaryRows} khoản bài tham khảo)`,
    ...d.pricing.groups.map((g) => `- ${g.name}: ${g.totalRange ? range(g.totalRange) : "chưa có giá"}${g.userOverride ? " (bạn nhập)" : ""}`),
    ...(d.pricing.unpricedItems.length ? [`- Khoản chưa cộng / nhập riêng: ${d.pricing.unpricedItems.map((b) => (b.userEntered ? `${b.label}: ${vnd(b.userEntered)}đ` : b.label)).join("; ")}`] : []),
    `- Tổng tạm tính cả đoàn: ${d.pricing.isLowerBound ? "ít nhất " : ""}${range(d.pricing.totalRange)} (bình quân ${range(d.pricing.perPersonRange)}/người)`,
    ...(d.trip.budgetTarget ? [`- Ngân sách dự kiến: ${vnd(d.trip.budgetTarget)}đ`] : []),
    ...(d.privateNotes ? ["", `8. YÊU CẦU BỔ SUNG (riêng tư, không gắn vào link chia sẻ)`, d.privateNotes] : []),
  ];
  return lines.join("\n");
}

/* ---------- Lưu nhiều bản nháp riêng tư cục bộ trên localStorage ---------- */
export function loadDrafts() {
  try {
    const raw = JSON.parse(localStorage.getItem(DRAFTS_KEY) || "[]");
    return Array.isArray(raw) ? raw.filter((x) => x && x.id && x.query) : [];
  } catch {
    return [];
  }
}

export function saveDraft(title, dossier) {
  const list = loadDrafts();
  const item = {
    id: `dv-${Date.now().toString(36)}`,
    title: String(title || `${dossier.trip.destinationName} ${dossier.trip.spanLabel} · ${dossier.guests.total} người`).trim().slice(0, 80),
    savedAt: new Date().toISOString(),
    summary: `${dossier.guests.total} người · ${dossier.trip.spanLabel} · ${range(dossier.pricing.totalRange)}`,
    query: dossier.shareQuery,
    privateNotes: dossier.privateNotes || "",
  };
  const next = [item, ...list.filter((x) => !(x.query === item.query && (x.privateNotes || "") === item.privateNotes))].slice(0, MAX_DRAFTS);
  try {
    localStorage.setItem(DRAFTS_KEY, JSON.stringify(next));
    return { ok: true, item, list: next };
  } catch {
    return { ok: false, item, list };
  }
}

export function deleteDraft(id) {
  const next = loadDrafts().filter((x) => x.id !== id);
  try { localStorage.setItem(DRAFTS_KEY, JSON.stringify(next)); } catch { /* ignore */ }
  return next;
}

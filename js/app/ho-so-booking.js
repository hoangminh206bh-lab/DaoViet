// Dạo Việt — Hồ sơ yêu cầu booking tổng hợp có cấu trúc & lưu bản nháp cục bộ.
// Sẵn sàng mở rộng để gửi yêu cầu sang backend / đối tác cung cấp dịch vụ trong tương lai.
// Giai đoạn hiện tại: chỉ lưu nháp cục bộ trên trình duyệt, KHÔNG gửi yêu cầu thật và KHÔNG báo đặt phòng thành công giả.

import { CHILD_AGES, CHILD_HEIGHTS, DALAT_CONFIG, STAY_AREAS, STAY_TYPES } from "./gia-da-lat.js";
import {
  MODES, about, carsFor, childProfiles, clock, dateName, hours, kindOf, nameOf,
  originName, people, priceOf, range, roomOf, stayOf, toQuery, tripDays, tripNights, tripSpanLabel, vnd,
} from "./tinh-chuyen.js";

const DRAFTS_KEY = "daoviet.v2.bookingDrafts";
const MAX_DRAFTS = 8;

/** Tạo hồ sơ booking có cấu trúc chuẩn schema v1, độc lập giao diện */
export function buildBookingDossier(st, plan, billData, cfg = DALAT_CONFIG) {
  const days = tripDays(st), nights = tripNights(st), totalGuests = people(st);
  const s = stayOf(st, cfg), room = roomOf(st, st.o, cfg), hrs = hours(st, cfg);
  const kids = childProfiles(st);
  const going = st.p.filter((id) => !plan.left.includes(id));
  const holidayWhy = st.ngay ? kindOf(st.ngay, st.ngayve, cfg).why : "";

  const placesScheduled = going.map((id) => {
    const p = priceOf(st, id, cfg);
    return {
      id,
      name: nameOf(id),
      mustVisit: st.m.includes(id),
      ticketStatus: p.free ? "free" : p.adult ? "verified_paid" : "unverified",
      adultPrice: p.adult || 0,
      source: p.src ? { label: cfg.src[p.src][0], url: cfg.src[p.src][1], checkedAt: cfg.checked } : null,
    };
  });

  const placesExcluded = plan.left.map((id) => ({
    id,
    name: nameOf(id),
    mustVisit: st.m.includes(id),
  }));

  const extrasSelected = st.t
    .filter((k) => cfg.extras[k] && going.includes(cfg.extras[k].at))
    .map((k) => ({ id: k, name: cfg.extras[k].name, at: cfg.extras[k].at, adultPrice: cfg.extras[k].adult }));

  const itinerary = plan.days.map((parts, idx) => ({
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
  const bikeNeeded = st.x !== "rieng" && st.d === "may" ? Math.ceil(totalGuests / cfg.rides.may.seats) : 0;

  return {
    schemaVersion: "daoviet.booking.v1",
    meta: {
      generatedAt: new Date().toISOString(),
      mode: "local_draft_only",
      partnerConnected: false,
      availabilityConfirmed: false,
      priceCheckedAt: cfg.checked,
      currency: "VND",
      notice: "Bản nháp chỉ lưu cục bộ trên trình duyệt của bạn. Chưa kiểm tra phòng trống và chưa gửi yêu cầu đặt dịch vụ đến nhà cung cấp.",
    },
    trip: {
      destinationId: cfg.regionId,
      destinationName: cfg.name,
      originCode: st.tu,
      originName: originName(st, cfg),
      startDate: st.ngay || null,
      endDate: st.ngayve || null,
      days,
      nights,
      spanLabel: tripSpanLabel(st),
      dayType: st.g,
      dayTypeLabel: cfg.when[st.g].name,
      holidayName: holidayWhy || null,
      arriveWindow: about(hrs.arrive),
      leaveWindow: about(hrs.leave),
      pace: st.nd,
      paceLabel: cfg.paces[st.nd].name,
      budgetTarget: st.ns || null,
      customOrder: plan.mine,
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
    accommodation: nights === 0 ? {
      needed: false,
      note: "Chuyến đi về trong ngày, không cần lưu trú qua đêm.",
    } : {
      needed: true,
      id: st.o,
      type: s.type || "khac",
      typeLabel: STAY_TYPES[s.type] || "Tự chọn",
      sourceType: s.sourceType || "custom",
      name: s.name,
      areaCode: s.area,
      areaLabel: STAY_AREAS[s.area]?.name || s.where || "",
      roomsCount: room.roomsCount,
      capacity: room.capacity,
      roomsSummary: room.text,
      nights,
      checkIn: clock(s.inAt),
      checkOut: clock(s.outAt),
      earlyCheckInRequested: !!plan.nap,
      availabilityStatus: "unverified_local_draft",
      kidPolicy: s.kidPolicy || "",
    },
    transport: {
      intercityMode: st.x,
      intercityLabel: MODES[st.x].name,
      originName: originName(st, cfg),
      localMode: st.x === "rieng" ? "rieng" : st.d,
      localLabel: st.x === "rieng" ? "Dùng xe nhà" : cfg.rides[st.d].name,
      vehicleSize: st.x !== "rieng" && st.d === "oto" ? st.c : null,
      vehicleCount: st.x !== "rieng" ? (st.d === "oto" ? carNeeded : st.d === "may" ? bikeNeeded : 0) : 1,
    },
    places: {
      scheduled: placesScheduled,
      excluded: placesExcluded,
      extras: extrasSelected,
    },
    itinerary,
    pricing: {
      groups: billData.groups.map((g) => ({
        key: g.key,
        name: g.name,
        userOverride: g.own || null,
        totalRange: g.sum,
        items: g.rows.map((r) => ({
          name: r.name,
          detail: r.how,
          range: r.sum,
          verifiedSource: r.src ? { label: cfg.src[r.src][0], url: cfg.src[r.src][1], checkedAt: cfg.checked } : null,
        })),
      })),
      unpricedItems: billData.blanks.map((b) => ({
        key: b.key || b.field || "",
        label: b.text,
        userEntered: b.own || 0,
      })),
      totalRange: billData.sum,
      perPersonRange: billData.perPerson,
      missingCount: billData.missing,
      isLowerBound: st.g === "le" || billData.missing > 0,
      warnings: billData.warnings.map((w) => w.text),
      priceCheckedAt: cfg.checked,
    },
    notes: st.yc || "",
    shareQuery: String(toQuery(st)),
  };
}

/** Chuyển hồ sơ sang văn bản gọn sạch để khách chép gửi bạn đi cùng hoặc lưu ghi chú */
export function dossierToText(d) {
  const lines = [
    `HỒ SƠ CHUYẾN ĐI DẠO VIỆT — ${d.trip.destinationName.toUpperCase()} (${d.trip.spanLabel})`,
    `Trạng thái: Bản nháp cục bộ (chưa kiểm tra phòng trống, chưa đặt dịch vụ với nhà cung cấp)`,
    `---`,
    `1. THÔNG TIN CHUYẾN ĐI`,
    `- Điểm đến: ${d.trip.destinationName}`,
    `- Xuất phát: ${d.trip.originName} (${d.transport.intercityLabel})`,
    `- Thời gian: ${d.trip.startDate ? `${d.trip.startDate}${d.trip.endDate ? ` → ${d.trip.endDate}` : ""} (${d.trip.spanLabel})` : d.trip.spanLabel} · ${d.trip.dayTypeLabel}${d.trip.holidayName ? ` (${d.trip.holidayName})` : ""}`,
    `- Giờ tới / rời: cỡ ${d.trip.arriveWindow} / cỡ ${d.trip.leaveWindow}`,
    `- Nhịp độ: ${d.trip.paceLabel}`,
    ``,
    `2. SỐ KHÁCH`,
    `- Tổng ${d.guests.total} người (${d.guests.adults} người lớn${d.guests.children ? `, ${d.guests.children} trẻ em` : ""})`,
    ...d.guests.childDetails.map((c) => `  • Bé ${c.index}: ${c.heightLabel}, ${c.ageLabel}`),
    ``,
    `3. LƯU TRÚ & PHƯƠNG TIỆN`,
    d.accommodation.needed
      ? `- Chỗ nghỉ: ${d.accommodation.name} (${d.accommodation.typeLabel}) · ${d.accommodation.areaLabel} · ${d.accommodation.roomsSummary}, ${d.accommodation.nights} đêm (nhận ${d.accommodation.checkIn}, trả ${d.accommodation.checkOut}${d.accommodation.earlyCheckInRequested ? ", có nhu cầu nhận phòng sớm" : ""})`
      : `- Lưu trú: ${d.accommodation.note}`,
    `- Di chuyển nội thành: ${d.transport.localLabel}${d.transport.vehicleSize ? ` (${d.transport.vehicleCount} xe ${d.transport.vehicleSize} chỗ)` : d.transport.localMode === "may" ? ` (${d.transport.vehicleCount} xe máy)` : ""}`,
    ``,
    `4. ĐỊA DANH (${d.places.scheduled.length} nơi trong lịch${d.places.excluded.length ? `, ${d.places.excluded.length} nơi chưa kịp` : ""})`,
    ...d.places.scheduled.map((p) => `- ${p.name}${p.mustVisit ? " [Bắt buộc]" : ""} (${p.ticketStatus === "free" ? "Miễn phí" : p.ticketStatus === "verified_paid" ? `${vnd(p.adultPrice)}đ` : "Chưa xác minh giá"})`),
    ...(d.places.extras.length ? [`- Trải nghiệm thêm: ${d.places.extras.map((e) => e.name).join(", ")}`] : []),
    ...(d.places.excluded.length ? [`- Chưa kịp xếp: ${d.places.excluded.map((p) => p.name).join(", ")}`] : []),
    ``,
    `5. LỊCH TRÌNH TỪNG NGÀY (ước tính)`,
    ...d.itinerary.flatMap((day) => [
      `Ngày ${day.day}${day.dateLabel ? ` (${day.dateLabel})` : ""}:`,
      ...day.parts.map((part) => `  • ${part.name}${part.window ? ` (${part.window})` : ""}: ${part.items.map((it) => it.name || it.text).join(" → ")}`),
    ]),
    ``,
    `6. CHI PHÍ TẠM TÍNH (nguồn kiểm tra ngày ${d.pricing.priceCheckedAt})`,
    ...d.pricing.groups.map((g) => `- ${g.name}: ${range(g.totalRange)}${g.userOverride ? " (bạn nhập)" : ""}`),
    ...(d.pricing.unpricedItems.length ? [`- Khoản chưa cộng / nhập riêng: ${d.pricing.unpricedItems.map((b) => (b.userEntered ? `${b.label}: ${vnd(b.userEntered)}đ` : b.label)).join("; ")}`] : []),
    `- Tổng tạm tính cả đoàn: ${d.pricing.isLowerBound ? "ít nhất " : ""}${range(d.pricing.totalRange)} (bình quân ${range(d.pricing.perPersonRange)}/người)`,
    ...(d.trip.budgetTarget ? [`- Ngân sách dự kiến: ${vnd(d.trip.budgetTarget)}đ`] : []),
    ...(d.notes ? ["", `7. YÊU CẦU BỔ SUNG`, d.notes] : []),
  ];
  return lines.join("\n");
}

/* ---------- Lưu nhiều bản nháp cục bộ trên localStorage ---------- */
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
  };
  const next = [item, ...list.filter((x) => x.query !== item.query)].slice(0, MAX_DRAFTS);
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

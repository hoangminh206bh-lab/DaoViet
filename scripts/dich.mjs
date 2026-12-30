#!/usr/bin/env node
/**
 * Soạn và kiểm tra ba tệp dịch: js/app/dich-zh.js, js/app/dich-ko.js, js/app/dich-ja.js.
 * Trang web đọc thẳng ba tệp đó. Điền bản dịch vào vế phải rồi đẩy lên là khách thấy.
 *
 *   node scripts/dich.mjs                          Thêm câu mới vào ba tệp, giữ nguyên câu đã dịch, báo còn thiếu gì
 *   DEEPL_KEY=... node scripts/dich.mjs ko         Điền phần còn trống của tiếng Hàn bằng DeepL
 *   GOOGLE_KEY=... node scripts/dich.mjs zh ko ja  Điền cả ba thứ tiếng bằng Google
 *   ... --toi-da=400000                            Dừng khi đã gửi chừng này ký tự (mặc định 450000)
 *
 * Khóa chỉ nằm trên máy người chạy, qua biến môi trường. Đừng ghi khóa vào tệp nào trong repo.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../", import.meta.url));
const TARGETS = {
  zh: { name: "tiếng Trung (giản thể)", key: "zh-Hans", nm: 1, deepl: "ZH-HANS", google: "zh-CN" },
  ko: { name: "tiếng Hàn", key: "ko", nm: 2, deepl: "KO", google: "ko" },
  ja: { name: "tiếng Nhật", key: "ja", nm: 3, deepl: "JA", google: "ja" },
};

const args = process.argv.slice(2);
const langs = args.filter((a) => !a.startsWith("--"));
const wrong = langs.filter((l) => !TARGETS[l]);
if (wrong.length) stop(`Không có ngôn ngữ "${wrong.join(", ")}". Chọn trong: ${Object.keys(TARGETS).join(", ")}.`);
const limit = Number(args.find((a) => a.startsWith("--toi-da="))?.split("=")[1] || 450000);
if (!(limit > 0)) stop("--toi-da phải là một số lớn hơn 0.");

const readJson = (path) => JSON.parse(readFileSync(ROOT + path, "utf8"));
const fileOf = (lang) => `js/app/dich-${lang}.js`;
const count = (list) => list.reduce((n, s) => n + s.length, 0);
const num = (n) => n.toLocaleString("vi-VN");
const wait = (ms) => new Promise((done) => setTimeout(done, ms));
function stop(message) { console.error(message); process.exit(1); }

const REGIONS = readJson("data/regions.json");
const PLACES = readJson("data/index.json").map((p) => ({ ...p, full: readJson(`data/places/${p.id}.json`) }));

/** Câu ngắn trên thẻ địa danh, cắt gọn y như tidySnippet() trong js/app/data.js. */
const shortText = (s) => (s?.length === 150 && !/[.!?…]$/.test(s)
  ? s.replace(/\s+\S*$/, "").replace(/[,;:\-–—\s]+$/, "") + "…" : s);

const regionStrings = (r) => [r.tagline, r.intro, r.best, r.bestNote, r.transport, r.food, ...(r.why || []), ...(r.tips || [])];

function placeStrings({ s, full: p }) {
  const photos = [p.image, ...(p.gallery || [])].filter(Boolean);
  return [
    shortText(s), p.intro, p.special, p.pick, p.hours, p.ticket?.text,
    ...(p.experiences || []), ...(p.facts || []), ...(p.notes || []),
    ...(p.sections || []).flatMap((x) => [x.title, x.text]),
    ...photos.flatMap((c) => [c.alt, c.caption]),
  ];
}

/** Các nhóm câu theo vùng rồi theo địa danh; câu lặp lại chỉ ghi một lần, câu đã dịch trong data/places thì bỏ qua. */
function groupsFor(lang) {
  const { key, nm } = TARGETS[lang];
  const seen = new Set();
  const groups = [];
  const add = (title, strings) => {
    const list = strings.filter((s) => typeof s === "string" && s.trim() && !seen.has(s) && seen.add(s));
    if (list.length) groups.push({ title, list });
  };
  for (const r of REGIONS) {
    add(`\n// ========== ${r.name} = ${r.nm?.[nm] || r.name} ==========`, regionStrings(r));
    for (const p of PLACES.filter((x) => x.r === r.id)) {
      const named = p.nm?.[key];
      const sh = shortText(p.s);
      add(`// ${p.n} = ${named || p.nm?.en || p.n}`, [named ? "" : p.n, sh, ...placeStrings(p).filter((s) => !p.full.trMap?.[key]?.[s])]);
    }
  }
  return groups;
}

async function readTranslations(lang) {
  if (!existsSync(ROOT + fileOf(lang))) return {};
  const code = readFileSync(ROOT + fileOf(lang), "utf8");
  try {
    return (await import(`data:text/javascript,${encodeURIComponent(code)}`)).default;
  } catch (err) {
    return stop(`${fileOf(lang)} bị lỗi cú pháp (${err.message}). Thường là thiếu dấu phẩy cuối dòng hoặc dấu " trong câu chưa viết thành \\".`);
  }
}

function writeTranslations(lang, groups, done) {
  const row = (s) => `${JSON.stringify(s)}: ${JSON.stringify(done[s] || "")},`;
  const known = new Set(groups.flatMap((g) => g.list));
  const old = Object.keys(done).filter((s) => done[s] && !known.has(s));
  const lines = [
    `// Bản dịch ${TARGETS[lang].name} của Dạo Việt. Mỗi dòng: "câu tiếng Việt": "bản dịch",`,
    `// Chỉ điền vào cặp nháy bên phải. Đừng sửa vế trái: trang web dùng nó để tìm câu.`,
    `// Giữ nguyên con số, giá vé, giờ mở cửa. Dòng ghi chú "Tên Việt = tên khác" cho biết cách gọi.`,
    `// Câu để trống thì khách xem bản cũ. Điền xong chạy "node scripts/dich.mjs" để kiểm tra.`,
    `export default {`,
    ...groups.flatMap((g) => [g.title, ...g.list.map(row)]),
    ...(old.length ? [`\n// ========== Câu không còn trên web (vế trái đã đổi) ==========`, ...old.map(row)] : []),
    `};`, ``,
  ];
  writeFileSync(ROOT + fileOf(lang), lines.join("\n"));
  return old;
}

/** Con số trong câu gốc (giá vé, giờ, năm) phải còn trong bản dịch. */
const lostNumbers = (from, to) => {
  const digits = (s) => s.normalize("NFKC").replace(/(\d)[.,\s](?=\d{3}(?!\d))/g, "$1");
  return (digits(from).match(/\d{2,}/g) || []).filter((n) => !digits(to).includes(n));
};

async function call(url, init) {
  for (let turn = 0; ; turn++) {
    const res = await fetch(url, init);
    if (res.ok) return res.json();
    if ((res.status === 429 || res.status >= 500) && turn < 5) { await wait(2000 * 2 ** turn); continue; }
    const detail = (await res.text()).slice(0, 300);
    if (res.status === 456) throw new Error("Đã hết số ký tự miễn phí tháng này của DeepL.");
    if (res.status === 401 || res.status === 403) throw new Error(`Khóa không đúng hoặc chưa được bật (${res.status}). ${detail}`);
    throw new Error(`Máy chủ dịch trả lỗi ${res.status}. ${detail}`);
  }
}

function deepl(apiKey) {
  const host = process.env.DEEPL_URL || (apiKey.endsWith(":fx") ? "https://api-free.deepl.com" : "https://api.deepl.com");
  const headers = { Authorization: `DeepL-Auth-Key ${apiKey}`, "Content-Type": "application/json" };
  return {
    async check(targets) {
      const [from, to] = await Promise.all(["source", "target"].map((type) => call(`${host}/v2/languages?type=${type}`, { headers })));
      if (!from.some((l) => l.language.toUpperCase() === "VI")) throw new Error("Khóa DeepL này chưa dịch được từ tiếng Việt. Dùng GOOGLE_KEY thay thế.");
      const codes = to.map((l) => l.language.toUpperCase());
      const none = targets.filter((l) => !codes.includes(TARGETS[l].deepl));
      if (none.length) throw new Error(`Khóa DeepL này chưa dịch được sang: ${none.map((l) => TARGETS[l].name).join(", ")}.`);
    },
    async translate(texts, lang) {
      const body = JSON.stringify({ text: texts, source_lang: "VI", target_lang: TARGETS[lang].deepl, context: "Nội dung giới thiệu địa danh du lịch Việt Nam, giọng gần gũi." });
      return (await call(`${host}/v2/translate`, { method: "POST", headers, body })).translations.map((t) => t.text);
    },
  };
}

function google(apiKey) {
  const url = process.env.GOOGLE_URL || "https://translation.googleapis.com/language/translate/v2";
  const headers = { "X-Goog-Api-Key": apiKey, "Content-Type": "application/json" };
  return {
    async check() {},
    async translate(texts, lang) {
      const body = JSON.stringify({ q: texts, source: "vi", target: TARGETS[lang].google, format: "text" });
      return (await call(url, { method: "POST", headers, body })).data.translations.map((t) => t.translatedText);
    },
  };
}

/** Mỗi lần gửi tối đa 40 câu và khoảng 5000 ký tự. */
function* batches(list) {
  let part = [];
  for (const s of list) {
    if (part.length && (part.length >= 40 || count(part) + s.length > 5000)) { yield part; part = []; }
    part.push(s);
  }
  if (part.length) yield part;
}

const work = {};
for (const lang of Object.keys(TARGETS)) work[lang] = { groups: groupsFor(lang), done: await readTranslations(lang) };
const missingOf = (lang) => work[lang].groups.flatMap((g) => g.list).filter((s) => !work[lang].done[s]?.trim());

if (langs.length) {
  const engine = process.env.DEEPL_KEY ? deepl(process.env.DEEPL_KEY) : process.env.GOOGLE_KEY ? google(process.env.GOOGLE_KEY) : null;
  if (!engine) stop("Chưa có khóa. Đặt DEEPL_KEY hoặc GOOGLE_KEY rồi chạy lại.");
  let sent = 0;
  try {
    await engine.check(langs);
    for (const lang of langs) {
      for (const part of batches(missingOf(lang))) {
        if (sent + count(part) > limit) throw new Error(`Đã gửi ${num(sent)} ký tự, gần chạm mức tối đa ${num(limit)}. Chạy lại để dịch tiếp.`);
        const out = await engine.translate(part, lang);
        if (out.length !== part.length || out.some((s) => !s?.trim())) throw new Error("Máy dịch trả về thiếu câu, lượt này chưa ghi lại.");
        part.forEach((s, i) => { work[lang].done[s] = out[i].trim(); });
        sent += count(part);
        writeTranslations(lang, work[lang].groups, work[lang].done);
      }
    }
  } catch (err) {
    console.error(err.message);
    process.exitCode = 1;
  }
  console.log(`Đã gửi ${num(sent)} ký tự.`);
}

/** Câu dài mà bản dịch cụt lủn, hoặc tựa ngắn mà bản dịch dài cả đoạn: thường là bản dịch của câu bên cạnh. */
function looksShifted(source, translated) {
  const ratio = translated.length / source.length;
  return (source.length > 60 && ratio < 0.15) || (translated.length > 25 && ratio > 1.6);
}

for (const [lang, { groups, done }] of Object.entries(work)) {
  const old = writeTranslations(lang, groups, done);
  const all = groups.flatMap((g) => g.list);
  const missing = missingOf(lang);
  console.log(`${fileOf(lang)}: đã dịch ${num(all.length - missing.length)}/${num(all.length)} câu, còn ${num(count(missing))} ký tự.`);
  if (old.length) console.log(`  ${old.length} câu có vế trái không khớp câu nào trên web, xếp ở cuối tệp.`);
  for (const s of all) {
    const lost = done[s] ? lostNumbers(s, done[s]) : [];
    if (lost.length) console.log(`  thiếu số ${lost.join(", ")}: ${done[s].slice(0, 80)}`);
    if (done[s] && looksShifted(s, done[s])) console.log(`  nghi nằm lệch dòng: "${s.slice(0, 50)}" đang mang bản dịch "${done[s].slice(0, 50)}"`);
  }
}

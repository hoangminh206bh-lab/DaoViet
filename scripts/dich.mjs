#!/usr/bin/env node
/**
 * Dịch nội dung Dạo Việt sang tiếng Trung, Hàn, Nhật (hoặc Anh) bằng DeepL hay Google Dịch.
 *
 *   node scripts/dich.mjs                          Đếm xem còn thiếu bao nhiêu, không gọi mạng
 *   DEEPL_KEY=... node scripts/dich.mjs ko         Dịch phần còn thiếu của tiếng Hàn bằng DeepL
 *   GOOGLE_KEY=... node scripts/dich.mjs zh ko ja  Dịch cả ba thứ tiếng bằng Google
 *   ... --toi-da=400000                            Dừng khi đã gửi chừng này ký tự (mặc định 450000)
 *   ... --noi=dinh-doc-lap,fansipan                Chỉ dịch vài địa danh
 *
 * Khóa chỉ nằm trên máy người chạy, qua biến môi trường. Đừng ghi khóa vào tệp nào trong repo.
 * Câu đã có bản dịch thì giữ nguyên, nên đang chạy mà dừng thì lần sau dịch tiếp phần còn lại.
 * Kết quả ghi vào data/places/<id>.json (trMap) và data/regions-<ngôn ngữ>.json; trang chỉ đọc các tệp đó.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../", import.meta.url));
const TARGETS = {
  en: { name: "Tiếng Anh", key: "en", deepl: "EN-US", google: "en" },
  zh: { name: "Tiếng Trung", key: "zh-Hans", deepl: "ZH-HANS", google: "zh-CN" },
  ko: { name: "Tiếng Hàn", key: "ko", deepl: "KO", google: "ko" },
  ja: { name: "Tiếng Nhật", key: "ja", deepl: "JA", google: "ja" },
};
const REGION_FIELDS = ["intro", "best", "bestNote", "transport", "food"];
const REGION_LISTS = ["why", "tips"];

const args = process.argv.slice(2);
const option = (name) => args.find((a) => a.startsWith(`--${name}=`))?.split("=")[1];
const langs = args.filter((a) => !a.startsWith("--"));
const wrong = langs.filter((l) => !TARGETS[l]);
if (wrong.length) stop(`Không có ngôn ngữ "${wrong.join(", ")}". Chọn trong: ${Object.keys(TARGETS).join(", ")}.`);
const limit = Number(option("toi-da") || 450000);
if (!(limit > 0)) stop("--toi-da phải là một số lớn hơn 0.");
const only = option("noi")?.split(",");

const readJson = (path) => JSON.parse(readFileSync(ROOT + path, "utf8"));
const writeJson = (path, data) => writeFileSync(ROOT + path, JSON.stringify(data));
const count = (list) => list.reduce((n, s) => n + s.length, 0);
const num = (n) => n.toLocaleString("vi-VN");
const wait = (ms) => new Promise((done) => setTimeout(done, ms));
function stop(message) { console.error(message); process.exit(1); }

/** Mọi câu tiếng Việt mà trang địa danh hiện ra. */
function placeStrings(p) {
  const photos = [p.image, ...(p.gallery || [])].filter(Boolean);
  return [...new Set([
    p.intro, p.special, p.pick, p.hours, p.ticket?.text,
    ...(p.experiences || []), ...(p.facts || []), ...(p.notes || []),
    ...(p.sections || []).flatMap((s) => [s.title, s.text]),
    ...photos.flatMap((c) => [c.alt, c.caption]),
  ].filter((s) => typeof s === "string" && s.trim()))];
}

/** Danh sách việc: mỗi việc là một tệp, với các câu còn thiếu và cách ghi lại. */
function jobsFor(lang) {
  const { key } = TARGETS[lang];
  const jobs = [];
  for (const { id } of readJson("data/index.json")) {
    if (only && !only.includes(id)) continue;
    const path = `data/places/${id}.json`;
    const place = readJson(path);
    const missing = placeStrings(place).filter((s) => !place.trMap?.[key]?.[s]);
    if (missing.length) jobs.push({
      label: id, missing,
      save(done) {
        const p = readJson(path);
        p.trMap = { ...p.trMap, [key]: { ...p.trMap?.[key], ...done } };
        writeJson(path, p);
      },
    });
  }
  if (only || lang === "en") return jobs;
  const path = `data/regions-${key}.json`;
  const saved = existsSync(ROOT + path) ? readJson(path) : {};
  for (const r of readJson("data/regions.json")) {
    if (saved[r.id]) continue;
    const missing = [...new Set([...REGION_FIELDS.map((f) => r[f]), ...REGION_LISTS.flatMap((f) => r[f] || [])].filter(Boolean))];
    jobs.push({
      label: `vùng ${r.id}`, missing,
      save(done) {
        const all = existsSync(ROOT + path) ? readJson(path) : {};
        all[r.id] = Object.fromEntries([
          ...REGION_FIELDS.filter((f) => r[f]).map((f) => [f, done[r[f]]]),
          ...REGION_LISTS.map((f) => [f, (r[f] || []).map((s) => done[s])]),
        ]);
        writeJson(path, all);
      },
    });
  }
  return jobs;
}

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
    name: "DeepL", batch: 40,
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
    name: "Google Dịch", batch: 40,
    async check() {},
    async translate(texts, lang) {
      const body = JSON.stringify({ q: texts, source: "vi", target: TARGETS[lang].google, format: "text" });
      return (await call(url, { method: "POST", headers, body })).data.translations.map((t) => t.translatedText);
    },
  };
}

/** Mỗi lần gửi tối đa `size` câu và khoảng 5000 ký tự. */
function* batches(list, size) {
  let part = [];
  for (const s of list) {
    if (part.length && (part.length >= size || count(part) + s.length > 5000)) { yield part; part = []; }
    part.push(s);
  }
  if (part.length) yield part;
}

/** Con số trong câu gốc (giá vé, giờ, năm) phải còn trong bản dịch. */
const lostNumbers = (from, to) => {
  const digits = (s) => s.normalize("NFKC").replace(/(\d)[.,\s](?=\d{3}(?!\d))/g, "$1");
  return (digits(from).match(/\d{2,}/g) || []).filter((n) => !digits(to).includes(n));
};

const wanted = langs.length ? langs : ["zh", "ko", "ja"];
if (!langs.length) {
  console.log("Còn thiếu bản dịch:");
  for (const lang of wanted) {
    const jobs = jobsFor(lang);
    console.log(`  ${lang}  ${TARGETS[lang].name.padEnd(12)} ${num(count(jobs.flatMap((j) => j.missing)))} ký tự, ở ${jobs.length} mục`);
  }
  console.log("\nMuốn dịch: DEEPL_KEY=... node scripts/dich.mjs ko   (hoặc GOOGLE_KEY=...)");
  process.exit(0);
}

const engine = process.env.DEEPL_KEY ? deepl(process.env.DEEPL_KEY) : process.env.GOOGLE_KEY ? google(process.env.GOOGLE_KEY) : null;
if (!engine) stop("Chưa có khóa. Đặt DEEPL_KEY hoặc GOOGLE_KEY rồi chạy lại.");

let sent = 0;
const review = [];
try {
  await engine.check(wanted);
  for (const lang of wanted) {
    const jobs = jobsFor(lang);
    console.log(`${TARGETS[lang].name}: ${jobs.length} mục, dịch bằng ${engine.name}`);
    for (const [i, job] of jobs.entries()) {
      if (sent + count(job.missing) > limit) throw new Error(`Đã gửi ${num(sent)} ký tự, gần chạm mức tối đa ${num(limit)}. Chạy lại để dịch tiếp.`);
      const done = {};
      for (const part of batches(job.missing, engine.batch)) {
        const out = await engine.translate(part, lang);
        if (out.length !== part.length || out.some((s) => !s?.trim())) throw new Error(`Bản dịch của ${job.label} bị thiếu câu, chưa ghi lại.`);
        part.forEach((s, k) => {
          done[s] = out[k].trim();
          const lost = lostNumbers(s, done[s]);
          if (lost.length) review.push(`${lang} ${job.label}: thiếu số ${lost.join(", ")} — ${done[s].slice(0, 80)}`);
        });
        sent += count(part);
      }
      job.save(done);
      if ((i + 1) % 20 === 0 || i + 1 === jobs.length) console.log(`  ${i + 1}/${jobs.length}  (${num(sent)} ký tự)`);
    }
  }
  console.log(`Xong. Đã gửi ${num(sent)} ký tự.`);
} catch (err) {
  console.error(err.message);
  process.exitCode = 1;
}
if (review.length) console.log(`\nNên đọc lại ${review.length} câu có con số bị đổi:\n${review.join("\n")}`);

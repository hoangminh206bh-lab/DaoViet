import { db } from "@/db";
import { contactMessages } from "@/db/schema";

export const dynamic = "force-dynamic";

const TOPICS = ["gop-y-noi-dung", "bao-loi-thong-tin", "gop-y-anh", "hop-tac", "khac"];
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return Response.json({ ok: false, error: "invalid" }, { status: 400 });
  }
  // ô bẫy: người thật không điền
  if (typeof body.website === "string" && body.website.trim()) return Response.json({ ok: true });

  const name = String(body.name ?? "").trim();
  const email = String(body.email ?? "").trim();
  const topic = String(body.topic ?? "").trim();
  const message = String(body.message ?? "").trim();
  const lang = String(body.lang ?? "vi").slice(0, 10);

  const errors: Record<string, string> = {};
  if (name.length < 2 || name.length > 80) errors.name = "name";
  if (!EMAIL.test(email) || email.length > 120) errors.email = "email";
  if (!TOPICS.includes(topic)) errors.topic = "topic";
  if (message.length < 10 || message.length > 2000) errors.message = "message";
  if (Object.keys(errors).length) return Response.json({ ok: false, errors }, { status: 422 });

  try {
    await db.insert(contactMessages).values({ name, email, topic, message, lang });
    return Response.json({ ok: true });
  } catch {
    return Response.json({ ok: false, error: "server" }, { status: 500 });
  }
}

import { pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";

/* Góp ý từ trang Liên hệ. Được lưu trong cơ sở dữ liệu của Dạo Việt; chưa có dịch vụ gửi email. */
export const contactMessages = pgTable("contact_messages", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  topic: text("topic").notNull(),
  message: text("message").notNull(),
  lang: text("lang").notNull().default("vi"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

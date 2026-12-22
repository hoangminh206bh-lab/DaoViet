import type { Metadata } from "next";
import ContactForm from "@/components/ContactForm";
import { T } from "@/components/T";

export const metadata: Metadata = { title: "Liên hệ" };
export default function Page() {
  return (
    <div className="wrap grid gap-10 pt-10 lg:grid-cols-[0.8fr_1.2fr]">
      <div>
        <p className="eyebrow mb-2"><T k="Liên hệ" /></p>
        <h1 className="display text-[40px] md:text-[60px]"><T k="Góp ý cho Dạo Việt" /></h1>
        <p className="mt-3 max-w-md text-[16px] text-muted"><T k="Bạn thấy thông tin chưa đúng, có ảnh đúng địa danh hơn, hoặc muốn góp ý cho trải nghiệm? Hãy viết cho chúng tôi." /></p>
        <p className="mt-4 max-w-md text-[13px] text-muted"><T k="Góp ý được lưu trong cơ sở dữ liệu của Dạo Việt. Biểu mẫu này chưa kết nối dịch vụ gửi email nên bạn sẽ không nhận được thư xác nhận." /></p>
      </div>
      <ContactForm />
    </div>
  );
}

/*
 * Dữ liệu thử nghiệm riêng cho Vũng Tàu — Giai đoạn 2, đợt 1.
 * Chưa được nạp vào website; không dùng chung globals/schema Đà Lạt.
 * Chỉ 3 POI được duyệt để thử mô hình. Không có ảnh hay tọa độ đã xác minh.
 */
'use strict';

const VUNG_TAU_DATA = {
  destination: {
    id: 'vung-tau',
    name: 'Vũng Tàu',
    countryCode: 'VN',
    language: 'vi',
  },
  groups: [
    { id: 'bien-thu-gian', name: 'Biển & thư giãn' },
    { id: 'do-thi-bien', name: 'Đô thị & biển' },
    { id: 'kien-truc-hien-dai', name: 'Kiến trúc hiện đại' },
    { id: 'lich-su-kien-truc', name: 'Lịch sử & kiến trúc' },
    { id: 'hang-hai-canh-quan', name: 'Hàng hải & cảnh quan' },
  ],
  places: [
    {
      id: 'bai-sau',
      destinationId: 'vung-tau',
      name: 'Bãi Sau',
      groupIds: ['bien-thu-gian'],
      content: {
        introduction: 'Bãi Sau là một phần quan trọng của trải nghiệm nghỉ dưỡng biển Vũng Tàu. Nguồn du lịch quốc gia gợi ý bãi biển như một hoạt động trong chuyến đi ngắn ngày; tình trạng từng đoạn bờ và tiện ích có thể đổi theo thời điểm.',
        distinctiveness: 'Định hướng biên tập: kể nhịp sống nghỉ dưỡng bên biển, không gộp với trải nghiệm dạo đô thị của Bãi Trước.',
        experiences: [
          'Gợi ý Dạo Việt: chọn đoạn bờ đang mở để dạo hoặc nghỉ bên biển.',
          'Chỉ cân nhắc xuống nước ở khu vực được phép và theo chỉ dẫn/cảnh báo tại chỗ.',
        ],
        preparation: [
          'Kiểm tra thời tiết, tình trạng bãi và chỉ dẫn cứu hộ trong ngày.',
          'Không coi nội dung tĩnh của website là cảnh báo biển theo thời gian thực.',
        ],
      },
      location: {
        address: {
          text: 'Khu vực Bãi Sau dọc trục Thùy Vân; cần chọn và xác minh lối vào cụ thể trước khi định vị.',
          sourceIds: ['vnat_vung_tau_48h', 'bai_sau_safety_2025'],
          verification: {
            status: 'partial',
            checkedOn: '2026-12-12',
            note: 'Tên khu vực và trục đường có nguồn; visitor pin/lối vào cụ thể chưa xác minh.',
          },
        },
      },
      facts: [
        {
          id: 'bai-sau-short-break-context',
          text: 'Bãi biển là một trong các trải nghiệm được gợi ý trong lịch trình ngắn ngày ở Vũng Tàu.',
          kind: 'source_fact',
          sourceIds: ['vnat_vung_tau_48h'],
          verification: { status: 'source_checked', checkedOn: '2026-12-12' },
        },
        {
          id: 'bai-sau-safety-context',
          text: 'Một bài báo địa phương năm 2025 đề cập cứu hộ và nguy cơ dòng rip/ao xoáy ở Bãi Sau; đây không phải cảnh báo hiện hành cho ngày tham quan.',
          kind: 'source_fact',
          sourceIds: ['bai_sau_safety_2025'],
          verification: { status: 'source_checked', checkedOn: '2026-12-12', note: 'Thông tin theo thời điểm bài báo, không dùng làm hướng dẫn an toàn thời gian thực.' },
        },
      ],
      media: [],
      sources: ['vnat_vung_tau_48h', 'bai_sau_safety_2025'],
      verification: {
        status: 'editorial_research',
        checkedOn: '2026-12-12',
        note: 'Chưa khảo sát thực địa; ảnh hiện trạng, visitor pin, tiện ích và safety hiện thời chưa xác minh.',
      },
    },
    {
      id: 'thap-quang-truong-tam-thang',
      destinationId: 'vung-tau',
      name: 'Tháp và Quảng trường Tam Thắng',
      groupIds: ['do-thi-bien', 'kien-truc-hien-dai'],
      content: {
        introduction: 'Quảng trường Tam Thắng là không gian công cộng mới bên Bãi Sau, với cụm tháp là điểm nhấn kiến trúc đương đại. Công trình được báo chí ghi nhận khánh thành ngày 2/9/2025.',
        distinctiveness: 'Định hướng biên tập: giới thiệu diện mạo Vũng Tàu hiện đại, tách biệt với bờ biển nghỉ dưỡng và các di tích lịch sử.',
        experiences: [
          'Gợi ý Dạo Việt: quan sát nhịp cột, vật liệu và cách quảng trường mở ra phía biển.',
          'Chỉ nêu hoạt động/sự kiện cụ thể nếu có lịch chính thức được kiểm tra.',
        ],
        preparation: [
          'Ảnh đại diện cần phản ánh công trình hoàn thiện, không dùng phối cảnh hoặc ảnh thi công làm hiện trạng.',
          'Giờ mở, lịch nhạc nước, tiện ích và khu vực đang hoạt động chưa được xác minh.',
        ],
      },
      location: {
        address: {
          text: 'Khu vực trục Thùy Vân, phường Vũng Tàu, TP. Hồ Chí Minh (theo nguồn báo chí năm 2025).',
          sourceIds: ['tamthang_sggp_2025'],
          verification: {
            status: 'source_checked',
            checkedOn: '2026-12-12',
            note: 'Địa chỉ khu vực theo nguồn; pin/lối vào cụ thể chưa xác minh.',
          },
        },
      },
      facts: [
        {
          id: 'tam-thang-opening-date',
          text: 'Quảng trường được khánh thành ngày 2/9/2025.',
          kind: 'source_fact',
          sourceIds: ['tamthang_sggp_2025'],
          verification: { status: 'source_checked', checkedOn: '2026-12-12' },
        },
        {
          id: 'tam-thang-pillar-count-height',
          text: 'Báo chí mô tả tháp gồm 143 trụ, cao khoảng 4,55–34,25 m; số liệu kỹ thuật nên đối chiếu hồ sơ công trình nếu cần độ chính xác thiết kế.',
          kind: 'source_fact',
          sourceIds: ['tamthang_sggp_2025', 'tamthang_tinnhanh_2025'],
          verification: { status: 'source_checked', checkedOn: '2026-12-12', note: 'Số liệu báo chí, chưa đối chiếu hồ sơ thiết kế/hoàn công.' },
        },
      ],
      media: [],
      sources: ['tamthang_sggp_2025', 'tamthang_tinnhanh_2025'],
      verification: {
        status: 'editorial_research',
        checkedOn: '2026-12-12',
        note: 'Không có tọa độ đã xác minh; tiện ích/vận hành và ảnh đúng hiện trạng/quyền sử dụng chưa xác minh.',
      },
    },
    {
      id: 'bach-dinh',
      destinationId: 'vung-tau',
      name: 'Bạch Dinh',
      groupIds: ['lich-su-kien-truc', 'do-thi-bien'],
      content: {
        introduction: 'Bạch Dinh là di tích kiến trúc gắn với lịch sử Vũng Tàu. Cơ quan du lịch quốc gia mô tả công trình được người Pháp xây vào cuối thế kỷ XIX theo kiến trúc châu Âu.',
        distinctiveness: 'Định hướng biên tập: đọc dấu tích lịch sử qua kiến trúc và tư liệu tại chỗ; không dùng cùng cách kể với quảng trường đương đại.',
        experiences: [
          'Gợi ý Dạo Việt: quan sát kiến trúc và nội dung trưng bày trong phạm vi được phép.',
          'Kết nối câu chuyện địa điểm với cảnh quan Bãi Trước nếu tuyến và khả năng tiếp cận phù hợp.',
        ],
        preparation: [
          'Xác nhận khu vực mở cửa, nội quy chụp ảnh và tiếp cận bậc/dốc với đơn vị quản lý.',
          'Không dùng giờ/giá trong nguồn cũ như thông tin hiện hành.',
        ],
      },
      location: {
        address: {
          text: 'Đường Trần Phú (theo bài của Cơ quan Du lịch Quốc gia Việt Nam năm 2024); số nhà và địa chỉ hành chính hiện hành chưa xác minh.',
          sourceIds: ['vnat_vung_tau_48h'],
          verification: {
            status: 'partial',
            checkedOn: '2026-12-12',
            note: 'Chỉ ghi tuyến đường theo nguồn cũ; chưa xác minh địa chỉ hành chính/số nhà và visitor pin.',
          },
        },
      },
      facts: [
        {
          id: 'bach-dinh-construction-period',
          text: 'Cơ quan Du lịch Quốc gia Việt Nam mô tả Bạch Dinh được người Pháp xây vào cuối thế kỷ XIX theo kiến trúc châu Âu.',
          kind: 'source_fact',
          sourceIds: ['vnat_vung_tau_48h'],
          verification: { status: 'source_checked', checkedOn: '2026-12-12', note: 'Mô tả từ bài du lịch; cần đối chiếu hồ sơ di tích cho nghiên cứu lịch sử chuyên sâu.' },
        },
        {
          id: 'bach-dinh-architecture-dimensions',
          text: 'Cùng bài VNAT mô tả công trình có 3 tầng, dài khoảng 25 m và cao khoảng 19 m.',
          kind: 'source_fact',
          sourceIds: ['vnat_vung_tau_48h'],
          verification: { status: 'source_checked', checkedOn: '2026-12-12', note: 'Thông số theo bài VNAT; không dùng như đo đạc độc lập.' },
        },
      ],
      media: [],
      sources: ['vnat_vung_tau_48h'],
      verification: {
        status: 'editorial_research',
        checkedOn: '2026-12-12',
        note: 'Giờ/giá hiện hành, nội quy, access, accessibility, pin và ảnh/quyền chưa xác minh; trường vận hành được lược bỏ.',
      },
    },
  ],
  sources: [
    {
      id: 'vnat_vung_tau_48h',
      title: 'What to do in Vung Tau in 48 hours?',
      publisher: 'Vietnam National Authority of Tourism',
      url: 'https://vietnamtourism.gov.vn/en/post/19933',
      publishedOn: '2024-05-05',
      checkedOn: '2026-12-12',
      scope: 'Bãi biển, Bạch Dinh và gợi ý chuyến ngắn ngày; thông tin vận hành trong bài không được coi là hiện hành.',
    },
    {
      id: 'bai_sau_safety_2025',
      title: 'Bãi Sau sẵn sàng đón khách dịp lễ 30/4',
      publisher: 'Báo Bà Rịa–Vũng Tàu',
      url: 'https://baobariavungtau.com.vn/du-lich/202504/bai-sau-san-sang-don-khach-dip-le-304-15-1040134/index.htm',
      publishedOn: '2025-04',
      checkedOn: '2026-12-12',
      scope: 'Tường thuật an toàn/cứu hộ theo thời điểm bài viết; không phải hướng dẫn hiện thời.',
    },
    {
      id: 'tamthang_sggp_2025',
      title: 'Tháp Tam Thắng Vũng Tàu – kỷ lục thần tốc trong 75 ngày',
      publisher: 'Báo Sài Gòn Giải Phóng',
      url: 'https://www.sggp.org.vn/thap-tam-thang-vung-tau-ky-luc-than-toc-trong-75-ngay-post811202.html',
      publishedOn: '2025-09-01',
      checkedOn: '2026-12-12',
      scope: 'Ngày khánh thành, mô tả tháp và số liệu kiến trúc được báo chí nêu.',
    },
    {
      id: 'tamthang_tinnhanh_2025',
      title: 'Biểu tượng mới của Vũng Tàu được kiến tạo bởi Sun Group và nhân tài kiến trúc châu Âu',
      publisher: 'Tin nhanh Chứng khoán',
      url: 'https://www.tinnhanhchungkhoan.vn/bieu-tuong-moi-cua-vung-tau-duoc-kien-tao-boi-sun-group-va-nhan-tai-kien-truc-chau-au-post376061.html',
      publishedOn: '2025-09-05',
      checkedOn: '2026-12-12',
      scope: 'Mô tả công trình/tiện ích khi khánh thành; không xác nhận tình trạng vận hành hiện nay.',
    },
  ],
};

function buildGoogleMapsUrl(place) {
  const coordinates = place && place.location && place.location.coordinates;
  if (!coordinates || coordinates.verification?.status !== 'verified') return null;
  const { latitude, longitude } = coordinates;
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;
  if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) return null;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${latitude},${longitude}`)}`;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { VUNG_TAU_DATA, buildGoogleMapsUrl };
}

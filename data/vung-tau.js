/*
 * Dữ liệu địa danh thử nghiệm Vũng Tàu — Giai đoạn 2, đợt 2.
 * Chưa được nạp vào website; không dùng chung globals/schema Đà Lạt.
 * Đúng 8 POI ưu tiên; không có POI dự phòng, ảnh hoặc tọa độ đã xác minh.
 */
(function registerVungTauModule(root, factory) {
  if (typeof module !== 'undefined' && module.exports) module.exports = factory();
  else root.DAO_VIET_VUNG_TAU = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function createVungTauModule() {
  'use strict';

  const VUNG_TAU_COORDINATE_BOUNDS = Object.freeze({ minLat: 10.2, maxLat: 10.6, minLng: 106.8, maxLng: 107.4 });
  const VUNG_TAU_POINT_TYPES = Object.freeze(['entrance', 'attraction', 'public_access']);

  const VUNG_TAU_DATA = {
    destination: {
      id: 'vung-tau',
      name: 'Vũng Tàu',
      countryCode: 'VN',
      language: 'vi',
    },
    groups: [
      { id: 'bien-do-pho', name: 'Biển và dạo phố' },
      { id: 'canh-quan-kham-pha', name: 'Cảnh quan và khám phá' },
      { id: 'van-hoa-di-san', name: 'Văn hóa và di sản' },
    ],
    places: [
      {
        id: 'bai-sau',
        destinationId: 'vung-tau',
        name: 'Bãi Sau',
        groupIds: ['bien-do-pho'],
        content: {
          copyType: 'editorial_draft',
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
        groupIds: ['bien-do-pho'],
        content: {
          copyType: 'editorial_draft',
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
        groupIds: ['van-hoa-di-san'],
        content: {
          copyType: 'editorial_draft',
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
        media: [{
          role: 'primary',
          file: 'images/vung-tau/bach-dinh-2013.webp', alt: 'Mặt tiền Bạch Dinh ba tầng với cửa vòm và lan can, ảnh chụp năm 2013.', width: 1600, height: 1116,
          originalWidth: 4268, originalHeight: 2978, author: 'Balou46', sourceUrl: 'https://commons.wikimedia.org/wiki/File:VN-vungtau-bach-dinh-1.jpg', license: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
          rightsStatus: 'approved', sourceIds: ['vungtau_image_bach_dinh_2013'], year: '2013', note: 'Ảnh chụp năm 2013; không khẳng định hiện trạng hôm nay.',
          verification: { status: 'verified', checkedOn: '2026-12-15', note: 'Đối chiếu file gốc do người dùng cung cấp (kích thước, EXIF/checksum) với trang hồ sơ Commons ngày 15/12/2026; tối ưu WebP 1600 px, không crop.' },
        }, {
          role: 'secondary',
          file: 'images/vung-tau/bach-dinh.webp', alt: 'Bạch Dinh giữa tán cây trong khuôn viên, ảnh tư liệu năm 2014.', width: 898, height: 1600,
          originalWidth: 2048, originalHeight: 3648, author: 'trungydang', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Bach_dinh,_duong_Tran_phu,_tp_Vung_tau,_Vietnam_-_panoramio.jpg', license: 'CC BY 3.0', licenseUrl: 'https://creativecommons.org/licenses/by/3.0/',
          rightsStatus: 'approved', sourceIds: ['vungtau_image_bach_dinh'], year: '2014', note: 'Ảnh tư liệu năm 2014; công trình nhìn qua tán cây, không khẳng định hiện trạng.',
          verification: { status: 'verified', checkedOn: '2026-12-15', note: 'Đối chiếu bản gốc do người dùng cung cấp với trang hồ sơ Commons; tối ưu hóa WebP, giảm kích thước, không crop.' },
        }],
        sources: ['vnat_vung_tau_48h'],
        verification: {
          status: 'editorial_research',
          checkedOn: '2026-12-12',
          note: 'Giờ/giá hiện hành, nội quy, access, accessibility, pin và ảnh/quyền chưa xác minh; trường vận hành được lược bỏ.',
        },
      },

      {
        id: 'bai-truoc',
        destinationId: 'vung-tau',
        name: 'Bãi Trước',
        groupIds: ['bien-do-pho'],
        content: {
          copyType: 'editorial_draft',
          introduction: 'Bãi Trước nằm trên dải bờ biển đô thị được VNAT giới thiệu cùng tuyến cà phê ven biển từ Bãi Trước đến Bãi Dâu. Đây là một trải nghiệm dạo phố và nhìn biển, không mặc định là bãi tắm.',
          distinctiveness: 'Khác Bãi Sau thiên nghỉ dưỡng biển, Bãi Trước được kể qua nhịp đi chậm giữa phố, bờ biển và các điểm dừng ven đường.',
          experiences: ['Gợi ý Dạo Việt: chọn một đoạn promenade phù hợp để dạo, quan sát thành phố và biển.', 'VNAT gợi ý tuyến cà phê ven biển; không đảm bảo quán cụ thể còn hoạt động.'],
          preparation: ['Kiểm tra lối đi và tình hình giao thông tại chỗ.', 'Không coi đây là khu bơi an toàn nếu chưa có chỉ dẫn chính thức.'],
        },
        location: { address: { text: 'Dải bờ biển Bãi Trước; nguồn VNAT nhắc tuyến ven biển Trần Phú và Quang Trung.', sourceIds: ['vnat_vung_tau_48h', 'vnat_city_vung_tau_2021'], verification: { status: 'partial', checkedOn: '2026-12-12', note: 'Chưa xác định pin tuyến đi bộ/lối vào cụ thể.' } } },
        facts: [{ id: 'bai-truoc-urban-waterfront', text: 'VNAT gợi ý cà phê dọc tuyến ven biển từ Bãi Trước đến Bãi Dâu; nguồn du lịch địa phương mô tả Bãi Trước có thể ngắm mặt trời lặn.', kind: 'source_fact', sourceIds: ['vnat_vung_tau_48h', 'vnat_city_vung_tau_2021'], verification: { status: 'source_checked', checkedOn: '2026-12-12', note: 'Mô tả trải nghiệm theo nguồn, không phải cam kết về quán hay thời tiết.' } }],
        media: [], sources: ['vnat_vung_tau_48h', 'vnat_city_vung_tau_2021'],
        verification: { status: 'editorial_research', checkedOn: '2026-12-12', note: 'Chưa khảo sát lối đi, pin tuyến, access, tiện ích hoặc ảnh/quyền.' },
      },
      {
        id: 'hai-dang-vung-tau',
        destinationId: 'vung-tau',
        name: 'Hải đăng Vũng Tàu',
        groupIds: ['canh-quan-kham-pha'],
        content: {
          copyType: 'editorial_draft',
          introduction: 'Hải đăng Vũng Tàu là địa danh được VNAT liệt kê trong các điểm tham quan thành phố. Trải nghiệm ở đây kết hợp tìm hiểu dấu ấn hàng hải với địa hình đường lên cao; quyền vào trong tháp chưa xác minh.',
          distinctiveness: 'Khác Mũi Nghinh Phong là địa hình bờ biển mở, Hải đăng gắn với công trình dẫn đường hàng hải và góc nhìn từ cao.',
          experiences: ['Gợi ý Dạo Việt: tìm hiểu vai trò hải đăng và quan sát cảnh quan từ khu vực công cộng được phép.', 'Không hứa hẹn mở cửa nội thất hay tầm nhìn cụ thể khi chưa xác minh điều kiện vận hành.'],
          preparation: ['Xác minh tuyến vào, giờ và khu vực khách được phép với đơn vị quản lý.', 'Chuẩn bị giày phù hợp đường dốc; theo dõi thời tiết.'],
        },
        location: { address: { text: 'Khu Núi Nhỏ/đường Hải Đăng theo cách gọi trong hồ sơ nghiên cứu; địa chỉ hiện hành và pin cổng chưa xác minh.', sourceIds: ['vnat_vung_tau_48h', 'vnat_doi_con_heo_2019'], verification: { status: 'partial', checkedOn: '2026-12-12', note: 'Nguồn nhắc điểm đến nhưng không xác nhận visitor entrance.' } } },
        facts: [{ id: 'lighthouse-listed-attraction', text: 'VNAT liệt kê Hải đăng trong nhóm điểm tham quan ở Vũng Tàu; bài VNAT về Đồi Con Heo mô tả đây là một biểu tượng của thành phố biển.', kind: 'source_fact', sourceIds: ['vnat_vung_tau_48h', 'vnat_doi_con_heo_2019'], verification: { status: 'source_checked', checkedOn: '2026-12-12', note: 'Nguồn du lịch; chưa xác minh lịch sử kỹ thuật, công năng hiện thời hoặc quyền vào.' } }],
        media: [{
          role: 'secondary',
          file: 'images/vung-tau/hai-dang.webp', alt: 'Hải đăng Vũng Tàu, thân tháp trắng và đèn trên đỉnh, ảnh tư liệu năm 2010.', width: 1065, height: 1600,
          originalWidth: 3056, originalHeight: 4592, author: 'Hoangvantoanajc', sourceUrl: 'https://commons.wikimedia.org/wiki/File:H%E1%BA%A3i_%C4%91%C4%83ng_V%C5%A9ng_T%C3%A0u.JPG', license: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
          rightsStatus: 'approved', sourceIds: ['vungtau_image_hai_dang'], year: '2010', note: 'Ảnh tư liệu chụp năm 2010; không khẳng định hiện trạng hôm nay.',
          verification: { status: 'verified', checkedOn: '2026-12-15', note: 'Đối chiếu bản gốc do người dùng cung cấp với trang hồ sơ Commons; tối ưu hóa WebP, giảm kích thước, không crop.' },
        }], sources: ['vnat_vung_tau_48h', 'vnat_doi_con_heo_2019'],
        verification: { status: 'editorial_research', checkedOn: '2026-12-12', note: 'Giờ/giá, lối vào, quyền tiếp cận tháp, coordinates và ảnh chưa xác minh.' },
      },
      {
        id: 'mui-nghinh-phong',
        destinationId: 'vung-tau',
        name: 'Mũi Nghinh Phong',
        groupIds: ['canh-quan-kham-pha'],
        content: {
          copyType: 'editorial_draft',
          introduction: 'Mũi Nghinh Phong là điểm cảnh quan ven biển thường được kết hợp trong hành trình với Tượng Chúa Kitô Vua. Địa hình nơi đất liền nhô ra biển tạo trải nghiệm khác với dạo bờ biển đô thị.',
          distinctiveness: 'Trọng tâm là khám phá địa hình và cảm nhận gió/sóng ở mũi đất, không phải tắm biển hay leo lên công trình.',
          experiences: ['Gợi ý Dạo Việt: quan sát đường bờ và địa hình từ lối được phép, chọn điểm dừng an toàn.', 'Có thể cân nhắc ghép với Tượng Chúa nếu thời gian, tuyến và điều kiện sức khỏe phù hợp.'],
          preparation: ['Kiểm tra lối mở, gió, sóng và mưa tại chỗ; tránh mép đá/trơn trượt.', 'Không xuống nước tại nơi chưa được xác nhận là khu tắm an toàn.'],
        },
        location: { address: { text: 'Khu đường Hạ Long/Núi Nhỏ theo nguồn du lịch; pin và lối vào hiện hành chưa xác minh.', sourceIds: ['vnat_vung_tau_48h', 'ba_vung_tau_hai_ngay_2024'], verification: { status: 'partial', checkedOn: '2026-12-12', note: 'Không dùng geotag ảnh làm pin mũi hoặc cổng.' } } },
        facts: [{ id: 'nghinh-phong-near-christ-statue', text: 'VNAT mô tả Mũi Nghinh Phong ở gần Tượng Chúa và thường được du khách kết hợp trong cùng chuyến tham quan.', kind: 'source_fact', sourceIds: ['vnat_vung_tau_48h'], verification: { status: 'source_checked', checkedOn: '2026-12-12' } }],
        media: [{
          role: 'primary',
          file: 'images/vung-tau/mui-nghinh-phong-2026.webp', alt: 'Đường bờ đá và bãi cát dưới chân Mũi Nghinh Phong, nhìn từ trên cao, ảnh chụp năm 2026.', width: 1600, height: 900,
          originalWidth: 2048, originalHeight: 1152, author: 'Chuhai07', sourceUrl: 'https://commons.wikimedia.org/wiki/File:M%C5%A9i_Nghinh_Phong_05022026.jpg', license: 'CC0 1.0', licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
          rightsStatus: 'approved', sourceIds: ['vungtau_image_nghinh_phong_2026'], year: '2026', note: 'Ảnh chụp năm 2026; không khẳng định vận hành hay tình trạng lối lên tại thời điểm xem.',
          verification: { status: 'verified', checkedOn: '2026-12-15', note: 'Đối chiếu file gốc do người dùng cung cấp (kích thước, EXIF/checksum) với trang hồ sơ Commons ngày 15/12/2026; tối ưu WebP 1600 px, không crop.' },
        }, {
          role: 'secondary',
          file: 'images/vung-tau/nghinh-phong.webp', alt: 'Mũi Nghinh Phong nhìn từ khu vực Tượng Chúa Kitô Vua, ảnh tư liệu năm 2010.', width: 1600, height: 1065,
          originalWidth: 4592, originalHeight: 3056, author: 'Hoangvantoanajc', sourceUrl: 'https://commons.wikimedia.org/wiki/File:M%C5%A9i_Nghinh_Phong.JPG', license: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
          rightsStatus: 'approved', sourceIds: ['vungtau_image_nghinh_phong'], year: '2010', note: 'Ảnh tư liệu chụp năm 2010; góc nhìn từ Tượng Chúa, không khẳng định hiện trạng.',
          verification: { status: 'verified', checkedOn: '2026-12-15', note: 'Đối chiếu bản gốc do người dùng cung cấp với trang hồ sơ Commons; tối ưu hóa WebP, giảm kích thước, không crop.' },
        }], sources: ['vnat_vung_tau_48h', 'ba_vung_tau_hai_ngay_2024'],
        verification: { status: 'editorial_research', checkedOn: '2026-12-12', note: 'Visitor pin, tuyến hiện hành, access, cảnh báo và ảnh/quyền chưa xác minh.' },
      },
      {
        id: 'tuong-chua-kito-vua',
        destinationId: 'vung-tau',
        name: 'Tượng Chúa Kitô Vua',
        groupIds: ['canh-quan-kham-pha', 'van-hoa-di-san'],
        content: {
          copyType: 'editorial_draft',
          introduction: 'Tượng Chúa Kitô Vua trên Núi Nhỏ là công trình tôn giáo và dấu mốc nhận diện Vũng Tàu. VNAT mô tả cầu thang bên trong dẫn lên vị trí cao có thể nhìn ra biển và thành phố.',
          distinctiveness: 'Điểm này có hành trình leo bậc và bối cảnh tôn giáo; khác quảng trường hiện đại hay viewpoint tự nhiên.',
          experiences: ['Gợi ý Dạo Việt: tìm hiểu kiến trúc và ý nghĩa tôn giáo; chỉ leo nếu nội quy và thể lực phù hợp.', 'Tầm nhìn/bên trong tượng chỉ khả thi khi khu vực tương ứng mở cửa.'],
          preparation: ['VNAT năm 2024 nêu hơn 800 bậc ngoài trời và 133 bậc xoắn bên trong; xác nhận lại trước chuyến đi.', 'Mang giày phù hợp, nước; kiểm tra nội quy, trang phục, giờ và khả năng tiếp cận.'],
        },
        location: { address: { text: 'Trên Núi Nhỏ, đường Thùy Vân theo VNAT; visitor pin/lối vào cần xác minh.', sourceIds: ['vnat_vung_tau_48h'], verification: { status: 'source_checked', checkedOn: '2026-12-12', note: 'Địa danh theo nguồn; chưa xác minh pin cổng.' } } },
        facts: [
          { id: 'christ-statue-height', text: 'VNAT mô tả tượng cao 32 m, sải tay 18,4 m; bài năm 2024 cũng nêu 133 bậc xoắn bên trong.', kind: 'source_fact', sourceIds: ['vnat_vung_tau_48h'], verification: { status: 'source_checked', checkedOn: '2026-12-12', note: 'Thông số theo bài VNAT 2024, chưa đối chiếu hồ sơ quản lý.' } },
          { id: 'christ-statue-outdoor-steps', text: 'VNAT nêu hơn 800 bậc ngoài trời để lên khu vực tượng.', kind: 'source_fact', sourceIds: ['vnat_vung_tau_48h'], verification: { status: 'source_checked', checkedOn: '2026-12-12' } },
        ],
        media: [], sources: ['vnat_vung_tau_48h'],
        verification: { status: 'editorial_research', checkedOn: '2026-12-12', note: 'Giờ/giá, nội quy, lối tiếp cận, accessibility và ảnh/quyền cần xác minh.' },
      },
      {
        id: 'dinh-than-thang-tam',
        destinationId: 'vung-tau',
        name: 'Đình thần Thắng Tam',
        groupIds: ['van-hoa-di-san'],
        content: {
          copyType: 'editorial_draft',
          introduction: 'Đình thần Thắng Tam là quần thể tín ngưỡng gắn với cộng đồng làng biển, gồm đình, Lăng Ông Nam Hải và Miếu Bà Ngũ Hành theo nguồn báo chí dẫn Ban quản lý.',
          distinctiveness: 'Khác Bạch Dinh là kiến trúc dinh thự, nơi đây kể bản sắc tín ngưỡng và đời sống cư dân biển; nội dung nghi lễ cần tôn trọng cộng đồng thực hành.',
          experiences: ['Gợi ý Dạo Việt: tìm hiểu từng không gian thờ tự và câu chuyện cư dân làng biển trong khu vực được phép.', 'Nếu trùng dịp lễ, chỉ mô tả hoạt động sau khi xác minh lịch với Ban quản lý.'],
          preparation: ['Ăn mặc và ứng xử phù hợp nơi thờ tự; hỏi trước quy định chụp ảnh.', 'Kiểm tra giờ, khu vực mở và lịch nghi lễ với Ban quản lý.'],
        },
        location: { address: { text: 'Đường Hoàng Hoa Thám, phường Vũng Tàu theo bài VietnamNet năm 2025; pin cổng/số nhà chưa xác minh trực tiếp.', sourceIds: ['vietnamnet_thangtam_2025'], verification: { status: 'partial', checkedOn: '2026-12-12', note: 'Địa chỉ theo bài báo dẫn Ban quản lý, cần xác nhận trực tiếp.' } } },
        facts: [
          { id: 'thang-tam-compound', text: 'Nguồn VietnamNet dẫn Ban quản lý mô tả quần thể gồm Đình thần Thắng Tam, Miếu Bà Ngũ Hành và Lăng Cá Ông.', kind: 'source_fact', sourceIds: ['vietnamnet_thangtam_2025'], verification: { status: 'source_checked', checkedOn: '2026-12-12' } },
          { id: 'thang-tam-architecture', text: 'Nguồn này mô tả bốn khu nối tiếp và mái ngói âm dương; thông tin niên đại/lịch lễ cần đối chiếu hồ sơ di tích và Ban quản lý.', kind: 'source_fact', sourceIds: ['vietnamnet_thangtam_2025'], verification: { status: 'source_checked', checkedOn: '2026-12-12', note: 'Không suy ra giờ, giá hoặc lịch nghi lễ hiện hành.' } },
        ],
        media: [{
          role: 'primary',
          file: 'images/vung-tau/dinh-thang-tam-2016.webp', alt: 'Sân và ngôi Tiền Hiền của Đình Thắng Tam, mái ngói đỏ và tượng sư đá, ảnh chụp năm 2016.', width: 1600, height: 901,
          originalWidth: 5472, originalHeight: 3080, author: 'ixmatex wu', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Thang_Tam_communal_house,_Vung_Tau_(31601786266).jpg', license: 'CC BY 2.0', licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
          rightsStatus: 'approved', sourceIds: ['vungtau_image_dinh_thang_tam_2016'], year: '2016', note: 'Ảnh chụp năm 2016; không khẳng định hiện trạng hôm nay.',
          verification: { status: 'verified', checkedOn: '2026-12-15', note: 'Đối chiếu file gốc do người dùng cung cấp (kích thước, EXIF/checksum) với trang hồ sơ Commons ngày 15/12/2026; tối ưu WebP 1600 px, không crop.' },
        }, {
          role: 'secondary',
          file: 'images/vung-tau/dinh-thang-tam.webp', alt: 'Cổng vào Đình Thắng Tam, ảnh tư liệu ngày 18 tháng 5 năm 2014.', width: 1600, height: 1200,
          originalWidth: 2048, originalHeight: 1536, author: 'Phương Huy', sourceUrl: 'https://commons.wikimedia.org/wiki/File:%C4%90%C3%ACnh_Th%E1%BA%AFng_Tam_ng%C3%A0y_18_th%C3%A1ng_5_n%C4%83m_2014_(C%E1%BB%95ng_v%C3%A0o).jpg', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
          rightsStatus: 'approved', sourceIds: ['vungtau_image_dinh_thang_tam'], year: '2014', note: 'Ảnh tư liệu năm 2014; đây là cổng vào đình, không khẳng định hiện trạng.',
          verification: { status: 'verified', checkedOn: '2026-12-15', note: 'Đối chiếu bản gốc do người dùng cung cấp với trang hồ sơ Commons; tối ưu hóa WebP, giảm kích thước, không crop.' },
        }], sources: ['vietnamnet_thangtam_2025'],
        verification: { status: 'editorial_research', checkedOn: '2026-12-12', note: 'Giờ/giá, nội quy, accessibility, lịch lễ và ảnh/quyền chưa xác minh trực tiếp.' },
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
      {
        id: 'vnat_city_vung_tau_2021',
        title: 'Thành phố Vũng Tàu (Bà Rịa - Vũng Tàu) hướng đến đô thị du lịch của cả nước',
        publisher: 'Vietnam National Authority of Tourism',
        url: 'https://vietnamtourism.gov.vn/post/36929',
        publishedOn: '2021-06-20',
        checkedOn: '2026-12-12',
        scope: 'Mô tả Bãi Trước/Bãi Sau và một số di tích; dữ kiện hành chính/vận hành cũ không được coi là hiện hành.',
      },
      {
        id: 'vnat_doi_con_heo_2019',
        title: 'Ba Ria-Vung Tau: New destination for visitors',
        publisher: 'Vietnam National Authority of Tourism',
        url: 'https://vietnamtourism.gov.vn/en/post/13849',
        publishedOn: '2019-05-12',
        checkedOn: '2026-12-12',
        scope: 'VNAT nhắc Hải đăng như biểu tượng và điểm nhìn; không dùng như xác nhận mở cửa hoặc access hiện tại.',
      },
      {
        id: 'ba_vung_tau_hai_ngay_2024',
        title: 'Hai ngày rong ruổi ở Vũng Tàu',
        publisher: 'Báo Bà Rịa–Vũng Tàu',
        url: 'https://www.baobariavungtau.com.vn/du-lich/202407/hai-ngay-rong-ruoi-o-vung-tau-1016664/index.htm',
        publishedOn: '2024-07',
        checkedOn: '2026-12-12',
        scope: 'Nguồn phát hiện/ghép hành trình và điểm đến; không thay xác minh thực tế.',
      },
      {
        id: 'vietnamnet_thangtam_2025',
        title: 'Ngôi đình hơn 200 tuổi gắn với lịch sử khai phá vùng biển nổi tiếng Việt Nam',
        publisher: 'VietnamNet',
        url: 'https://vietnamnet.vn/ngoi-dinh-hon-200-tuoi-gan-voi-lich-su-khai-pha-vung-bien-noi-tieng-viet-nam-2430305.html',
        publishedOn: '2025-08-11',
        checkedOn: '2026-12-12',
        scope: 'Thông tin lịch sử/kiến trúc có dẫn Ban quản lý; chưa thay hồ sơ di tích/trao đổi trực tiếp.',
      },
      { id: 'vungtau_image_bach_dinh', title: 'Ảnh bach-dinh trên Wikimedia Commons', publisher: 'Wikimedia Commons', url: 'https://commons.wikimedia.org/wiki/File:Bach_dinh,_duong_Tran_phu,_tp_Vung_tau,_Vietnam_-_panoramio.jpg', publishedOn: '2014', checkedOn: '2026-12-15', scope: 'trungydang; CC BY 3.0; ảnh gốc được người dùng cung cấp và đối chiếu.' },
      { id: 'vungtau_image_hai_dang', title: 'Ảnh hai-dang-vung-tau trên Wikimedia Commons', publisher: 'Wikimedia Commons', url: 'https://commons.wikimedia.org/wiki/File:H%E1%BA%A3i_%C4%91%C4%83ng_V%C5%A9ng_T%C3%A0u.JPG', publishedOn: '2010', checkedOn: '2026-12-15', scope: 'Hoangvantoanajc; CC BY-SA 3.0; ảnh gốc được người dùng cung cấp và đối chiếu.' },
      { id: 'vungtau_image_nghinh_phong', title: 'Ảnh mui-nghinh-phong trên Wikimedia Commons', publisher: 'Wikimedia Commons', url: 'https://commons.wikimedia.org/wiki/File:M%C5%A9i_Nghinh_Phong.JPG', publishedOn: '2010', checkedOn: '2026-12-15', scope: 'Hoangvantoanajc; CC BY-SA 3.0; ảnh gốc được người dùng cung cấp và đối chiếu.' },
      { id: 'vungtau_image_dinh_thang_tam', title: 'Ảnh dinh-than-thang-tam trên Wikimedia Commons', publisher: 'Wikimedia Commons', url: 'https://commons.wikimedia.org/wiki/File:%C4%90%C3%ACnh_Th%E1%BA%AFng_Tam_ng%C3%A0y_18_th%C3%A1ng_5_n%C4%83m_2014_(C%E1%BB%95ng_v%C3%A0o).jpg', publishedOn: '2014', checkedOn: '2026-12-15', scope: 'Phương Huy; CC BY-SA 4.0; ảnh gốc được người dùng cung cấp và đối chiếu.' },
      { id: 'vungtau_image_bach_dinh_2013', title: 'File:VN-vungtau-bach-dinh-1.jpg trên Wikimedia Commons', publisher: 'Wikimedia Commons', url: 'https://commons.wikimedia.org/wiki/File:VN-vungtau-bach-dinh-1.jpg', publishedOn: '2013-03-02', checkedOn: '2026-12-15', scope: 'Balou46; CC BY-SA 3.0; file gốc do người dùng cung cấp, đối chiếu với trang Commons.' },
      { id: 'vungtau_image_dinh_thang_tam_2016', title: 'File:Thang Tam communal house, Vung Tau (31601786266).jpg trên Wikimedia Commons', publisher: 'Wikimedia Commons', url: 'https://commons.wikimedia.org/wiki/File:Thang_Tam_communal_house,_Vung_Tau_(31601786266).jpg', publishedOn: '2016-12-03', checkedOn: '2026-12-15', scope: 'ixmatex wu (Flickr); CC BY 2.0; file gốc do người dùng cung cấp, đối chiếu với trang Commons.' },
      { id: 'vungtau_image_nghinh_phong_2026', title: 'File:Mũi Nghinh Phong 05022026.jpg trên Wikimedia Commons', publisher: 'Wikimedia Commons', url: 'https://commons.wikimedia.org/wiki/File:M%C5%A9i_Nghinh_Phong_05022026.jpg', publishedOn: '2026-05-02', checkedOn: '2026-12-15', scope: 'Chuhai07; CC0 1.0; tự tải lên; checksum file gốc khớp trang Commons.' },
    ],
  };

  function buildGoogleMapsUrl(place, sourceRecords = VUNG_TAU_DATA.sources) {
    const point = place && place.location && place.location.coordinates;
    if (!point || point.verification?.status !== 'verified') return null;
    if (!Number.isFinite(point.latitude) || !Number.isFinite(point.longitude)) return null;
    if (point.latitude < VUNG_TAU_COORDINATE_BOUNDS.minLat || point.latitude > VUNG_TAU_COORDINATE_BOUNDS.maxLat || point.longitude < VUNG_TAU_COORDINATE_BOUNDS.minLng || point.longitude > VUNG_TAU_COORDINATE_BOUNDS.maxLng) return null;
    if (!VUNG_TAU_POINT_TYPES.includes(point.pointType) || !point.verifiedOn || !/^\d{4}-\d{2}-\d{2}$/.test(point.verifiedOn) || point.verifiedOn !== point.verification.checkedOn) return null;
    if (!Array.isArray(point.sourceIds) || point.sourceIds.length === 0 || !Array.isArray(sourceRecords)) return null;
    const knownSources = new Map(sourceRecords.map((source) => [source.id, source]));
    if (point.sourceIds.some((id) => !knownSources.has(id) || !knownSources.get(id).url || !knownSources.get(id).publisher || !/^\d{4}-\d{2}-\d{2}$/.test(knownSources.get(id).checkedOn || ''))) return null;
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${point.latitude},${point.longitude}`)}`;
  }

  return { VUNG_TAU_DATA, VUNG_TAU_COORDINATE_BOUNDS, VUNG_TAU_POINT_TYPES, buildGoogleMapsUrl };
});

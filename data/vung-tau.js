/*
 * Dữ liệu 11 địa danh Vũng Tàu (8 địa danh đợt G + Nhà Lớn Long Sơn từ Gói 01 + Hồ Mây Park và Thích Ca Phật Đài từ Gói 02 của Dot). Trang chủ nạp module khi cần; giữ schema namespaced,
 * không ghi đè global Đà Lạt. Ảnh, URL và nội dung đã duyệt được giữ nguyên.
 */
(function registerVungTauModule(root, factory) {
  if (typeof module !== 'undefined' && module.exports) module.exports = factory();
  else root.DAO_VIET_VUNG_TAU = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function createVungTauModule() {
  'use strict';

  const VUNG_TAU_COORDINATE_BOUNDS = Object.freeze({ minLat: 10.2, maxLat: 10.6, minLng: 106.8, maxLng: 107.4 });
  const VUNG_TAU_POINT_TYPES = Object.freeze(['entrance', 'attraction', 'public_access', 'area_reference']);

  function isIsoCalendarDate(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const parsed = new Date(value + 'T00:00:00Z');
    return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
  }

  const VUNG_TAU_DATA = {
    "destination": {
      "id": "vung-tau",
      "name": "Vũng Tàu",
      "countryCode": "VN",
      "language": "vi"
    },
    "groups": [
      {
        "id": "bien-do-pho",
        "name": "Biển và dạo phố"
      },
      {
        "id": "canh-quan-kham-pha",
        "name": "Cảnh quan và khám phá"
      },
      {
        "id": "van-hoa-di-san",
        "name": "Văn hóa và di sản"
      },
      {
        "id": "vui-choi-giai-tri",
        "name": "Vui chơi và giải trí"
      },
      {
        "id": "am-thuc-doi-song",
        "name": "Ẩm thực và đời sống địa phương"
      }
    ],
    "places": [
      {
        "id": "bai-sau",
        "destinationId": "vung-tau",
        "name": "Bãi Sau",
        "mapsSearch": {
          "query": "Bãi Sau, Vũng Tàu",
          "note": "Liên kết tìm theo tên, không phải vị trí đã xác minh; kiểm tra đúng điểm trước khi đi."
        },
        "groupIds": [
          "bien-do-pho"
        ],
        "content": {
          "copyType": "editorial_draft",
          "introduction": "Bãi Sau nằm dọc đường Thùy Vân, cạnh công viên ven biển. Có thể đi bộ dọc bờ rồi nối chuyến với quảng trường Tam Thắng.",
          "distinctiveness": "Không gian kết hợp lối dạo ven biển và bãi cát; hãy xuống nước tại khu vực có hướng dẫn cứu hộ.",
          "experiences": [
            "Đi dọc công viên ven biển từ đầu tuyến Thùy Vân, rồi dừng ở đoạn bãi cát để nghe sóng.",
            "Đi bộ về phía quảng trường Tam Thắng để nhìn lại dải bờ từ phía thành phố.",
            "Ghé buổi sớm nếu muốn ngắm bình minh trên mặt biển trước khi đông khách."
          ],
          "preparation": [
            "Trước khi xuống nước, xem cờ cảnh báo tại lối xuống và làm theo hướng dẫn cứu hộ. Một số đoạn từng có ao xoáy và dòng chảy xa bờ; tránh nơi có cảnh báo hoặc khi thời tiết bất lợi.",
            "Mang nước và đồ chống nắng."
          ]
        },
        "location": {
          "address": {
            "text": "Khu vực Bãi Sau dọc trục Thùy Vân; cần chọn và xác minh lối vào cụ thể trước khi định vị.",
            "sourceIds": [
              "vnat_vung_tau_48h",
              "bai_sau_safety_2025"
            ],
            "verification": {
              "status": "partial",
              "checkedOn": "2026-12-12",
              "note": "Tên khu vực và trục đường có nguồn; visitor pin/lối vào cụ thể chưa xác minh."
            }
          },
          "coordinates": {
            "latitude": 10.3426751,
            "longitude": 107.0959866,
            "pointType": "area_reference",
            "sourceIds": ["osm_bai_sau_area"],
            "verification": {
              "status": "source-backed",
              "checkedOn": "2026-12-16",
              "note": "Đại diện hình học bãi biển dài; chỉ pin khu vực, không chỉ lối xuống bãi hay lối vào cụ thể."
            }
          }
        },
        "facts": [
          {
            "id": "bai-sau-short-break-context",
            "text": "Dự án chỉnh trang đường Thùy Vân khánh thành ngày 19/12/2025. Công viên ven biển kéo dài khoảng 3,2 km dọc Bãi Sau.",
            "kind": "source_fact",
            "sourceIds": [
              "baovanhoa_thuy_van_2025"
            ],
            "verification": {
              "status": "source_checked",
              "checkedOn": "2026-12-15"
            }
          }
        ],
        "media": [
          {
            "role": "primary",
            "file": "images/vung-tau/bai-sau-2023.webp",
            "alt": "Bờ biển Bãi Sau gần Hòn Bà, Vũng Tàu.",
            "width": 1280,
            "height": 960,
            "author": "Willyvu",
            "sourceUrl": "https://commons.wikimedia.org/wiki/File:%E1%BA%A2nh_%C4%91%E1%BA%B9p_V%C5%A9ng_T%C3%A0u_-_Bi%E1%BB%83n_b%C3%A3i_sau_-_G%E1%BA%A7n_H%C3%B2n_B%C3%A0.jpg",
            "workTitle": "Ảnh đẹp Vũng Tàu - Biển bãi sau - Gần Hòn Bà.jpg",
            "license": "CC BY-SA 4.0",
            "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
            "rightsStatus": "approved",
            "sourceIds": [
              "vungtau_image_bai_sau_2023"
            ],
            "year": "2023",
            "note": "Ảnh tư liệu Bãi Sau gần Hòn Bà, tháng 4/2023, trước đợt chỉnh trang đường Thùy Vân.",
            "verification": {
              "status": "verified",
              "checkedOn": "2026-12-16",
              "note": "Đã mở ảnh, đối chiếu hồ sơ Wikimedia Commons và kích thước WebP. Ảnh tư liệu; ghi đúng năm chụp, không mô tả hiện trạng sau chỉnh trang."
            }
          },
          {
            "role": "secondary",
            "file": "images/vung-tau/bai-sau-tu-lieu.webp",
            "alt": "Bãi cát Bãi Sau có người chơi thả diều và mũi đất xa",
            "width": 1200,
            "height": 800,
            "author": "Balou46",
            "sourceUrl": "https://commons.wikimedia.org/wiki/File:VN-vungtau-bai-sau-1.jpg",
            "workTitle": "VN-vungtau-bai-sau-1.jpg",
            "license": "CC BY-SA 3.0",
            "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
            "rightsStatus": "approved",
            "sourceIds": [
              "vungtau_image_bai_sau_2013_balou46"
            ],
            "year": "2013",
            "note": "Ảnh tư liệu Bãi Sau, chụp năm 2013.",
            "verification": {
              "status": "verified",
              "checkedOn": "2026-12-15",
              "note": "Đã mở ảnh, đối chiếu hồ sơ Wikimedia Commons và kích thước WebP. Ảnh tư liệu; không mô tả hiện trạng."
            }
          }
        ],
        "sources": [
          "vnat_vung_tau_48h",
          "bai_sau_safety_2025",
          "bai_sau_noi_quy_2024",
          "sggp_phuong_vung_tau_cuu_ho_2026"
        ],
        "verification": {
          "status": "editorial_research",
          "checkedOn": "2026-12-15",
          "note": "Chưa khảo sát thực địa; ảnh hiện trạng, visitor pin, tiện ích và safety hiện thời chưa xác minh."
        },
        "interests": [
          "thien-nhien",
          "chup-anh"
        ],
        "recommendationReason": "Bờ biển dọc Thùy Vân tạo góc nhìn hướng biển; ảnh và thông tin tiện ích là tư liệu, nên kiểm tra trước chuyến đi."
      },
      {
        "id": "thap-quang-truong-tam-thang",
        "destinationId": "vung-tau",
        "name": "Tháp và Quảng trường Tam Thắng",
        "mapsSearch": {
          "query": "Quảng trường Tam Thắng, Vũng Tàu",
          "note": "Liên kết tìm theo tên, không phải vị trí đã xác minh; kiểm tra đúng điểm trước khi đi."
        },
        "groupIds": [
          "bien-do-pho"
        ],
        "content": {
          "copyType": "editorial_draft",
          "introduction": "Tháp Tam Thắng đứng cạnh quảng trường bên Bãi Sau. Dáng các trụ hướng ra biển tạo điểm nhận diện trên tuyến dạo Thùy Vân.",
          "distinctiveness": "Công trình vừa là điểm nhìn ra biển, vừa là điểm hẹn của tuyến dạo Thùy Vân.",
          "experiences": [
            "Nhìn tháp từ đường Thùy Vân và từ lối đi ven biển để so sánh hai góc nhìn.",
            "Ghé lúc chiều muộn khi nắng dịu để ngắm quảng trường và biển."
          ],
          "preparation": [
            "Đi theo lối mở cho khách và tôn trọng khu vực có rào chắn hoặc sự kiện."
          ]
        },
        "location": {
          "address": {
            "text": "Khu vực trục Thùy Vân, phường Vũng Tàu, TP. Hồ Chí Minh (theo nguồn báo chí năm 2025).",
            "sourceIds": [
              "tamthang_sggp_2025"
            ],
            "verification": {
              "status": "source_checked",
              "checkedOn": "2026-12-12",
              "note": "Địa chỉ khu vực theo nguồn; pin/lối vào cụ thể chưa xác minh."
            }
          },
          "coordinates": {
            "latitude": 10.3454439,
            "longitude": 107.0973453,
            "pointType": "area_reference",
            "sourceIds": ["osm_tam_thang_sculpture"],
            "verification": {
              "status": "source-backed",
              "checkedOn": "2026-12-16",
              "note": "Tọa độ đại diện tác phẩm Tháp Tam Thắng; không khẳng định điểm vào quảng trường hoặc lối đi hiện hành."
            }
          }
        },
        "facts": [
          {
            "id": "tam-thang-pillar-count-height",
            "text": "Tháp có 143 trụ với độ cao tăng dần, gợi hình ba mũi thuyền hướng ra biển.",
            "kind": "source_fact",
            "sourceIds": [
              "baovanhoa_tam_thang_quoc_khanh"
            ],
            "verification": {
              "status": "source_checked",
              "checkedOn": "2026-12-15"
            }
          }
        ],
        "media": [
          {
            "role": "primary",
            "file": "images/vung-tau/tam-thang-2026.webp",
            "alt": "Tháp Tam Thắng nhìn từ phía quảng trường Vũng Tàu.",
            "width": 1600,
            "height": 1200,
            "author": "Hoang1708",
            "sourceUrl": "https://commons.wikimedia.org/wiki/File:Th%C3%A1p_Tam_Th%E1%BA%AFng,_chi%E1%BB%81u_17-01-2026.png",
            "workTitle": "Tháp Tam Thắng, chiều 17-01-2026.png",
            "license": "CC BY-SA 4.0",
            "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
            "rightsStatus": "approved",
            "sourceIds": [
              "vungtau_image_tam_thang_2026"
            ],
            "year": "2026",
            "note": "Tháp Tam Thắng nhìn từ quảng trường, ảnh năm 2026.",
            "verification": {
              "status": "verified",
              "checkedOn": "2026-12-16",
              "note": "Đã mở ảnh, đối chiếu hồ sơ Wikimedia Commons và kích thước WebP. Giấy phép ảnh theo hồ sơ Wikimedia Commons. Giấy phép này không bao gồm quyền tác giả của công trình kiến trúc hoặc tác phẩm tạo hình xuất hiện trong ảnh; quyền đó chưa được xác minh riêng. Phạm vi nội bộ của Dạo Việt: giới thiệu địa danh trên website phi thương mại, ghi rõ tác giả và nguồn (căn cứ tham khảo: Điều 25 Luật Sở hữu trí tuệ, ngoại lệ chụp ảnh tác phẩm được trưng bày nơi công cộng; phạm vi áp dụng với tác phẩm kiến trúc và tạo hình cần luật sư xác nhận)."
            },
            "useContext": "noncommercial-editorial"
          }
        ],
        "sources": [
          "tamthang_sggp_2025",
          "tamthang_tinnhanh_2025"
        ],
        "verification": {
          "status": "editorial_research",
          "checkedOn": "2026-12-15",
          "note": "Tọa độ OpenStreetMap (10,34554; 107,09722) mới có một nguồn nên chưa xác minh; tiện ích/vận hành và ảnh đúng hiện trạng/quyền sử dụng chưa xác minh."
        },
        "interests": [
          "chup-anh"
        ],
        "recommendationReason": "Các trụ cao dần hướng ra biển tạo đường nét có thể quan sát từ xa rồi lại gần."
      },
      {
        "id": "bach-dinh",
        "destinationId": "vung-tau",
        "name": "Bạch Dinh",
        "mapsSearch": {
          "query": "Bạch Dinh, Vũng Tàu",
          "note": "Liên kết tìm theo tên. Giờ hiển thị trên bản đồ có thể khác nguồn; xem mục Thông tin thực tế."
        },
        "practicalInfo": {
          "openingHours": {
            "text": "Giờ tham quan chưa thống nhất giữa các nguồn. Donatourist ghi 7:00–17:00 trong bài tháng 02/2026; trang Bảo tàng – Thư viện cũ ghi 8:00–17:00 từ thứ Ba đến Chủ nhật. Xác nhận với đơn vị quản lý trước khi đi.",
            "kind": "source_fact",
            "sourceIds": [
              "donatourist_bach_dinh_2026",
              "ghienvungtau_bach_dinh_2025",
              "google_maps_bach_dinh_2026",
              "baotangbrvt_gio_mo_cua"
            ],
            "verification": {
              "status": "partial",
              "checkedOn": "2026-12-15",
              "note": "Chưa xác nhận với đơn vị quản lý. Hỏi trước khi đi."
            }
          },
          "ticketPrices": [
            {
              "label": "Vé vào cổng",
              "amount": 30000,
              "currency": "VND",
              "text": "30.000 đồng/người/lượt, áp dụng từ 01/10/2026 (Nghị quyết 29/2026/NQ-HĐND, Điều 2.2).",
              "kind": "source_fact",
              "sourceIds": [
                "nq_29_2026_hdnd",
                "nq_29_2026_trang_van_ban"
              ],
              "verification": {
                "status": "source_checked",
                "checkedOn": "2026-12-16",
                "note": "Đối chiếu trực tiếp Nghị quyết 29/2026/NQ-HĐND, Điều 2.2: 30.000 đồng/người/lượt, hiệu lực từ 01/10/2026 theo Điều 6.1; không gồm phí gửi xe. Chưa xác nhận tại chỗ với đơn vị quản lý."
              }
            }
          ],
          "rules": [
            {
              "text": "Donatourist ghi phí gửi xe khoảng 10.000 đồng/xe máy và 30.000–50.000 đồng/ô tô trong bài tháng 02/2026. Đây là khoản riêng ngoài vé tham quan và chưa xác nhận hiện hành; hỏi giá tại điểm gửi xe.",
              "kind": "source_fact",
              "sourceIds": [
                "donatourist_bach_dinh_2026"
              ],
              "verification": {
                "status": "partial",
                "checkedOn": "2026-12-15",
                "note": "Không thuộc Nghị quyết 29/2026; mức giá lấy từ bài du lịch cũ, chưa xác nhận hiện hành với đơn vị quản lý."
              }
            },
            {
              "text": "Miễn phí cho trẻ em; học sinh, sinh viên; người khuyết tật đặc biệt nặng; người thuộc hộ nghèo, hộ cận nghèo. Giảm 50% cho một số nhóm, gồm người có công, người cao tuổi và người khuyết tật. Hỏi quầy vé về giấy tờ cần mang theo.",
              "kind": "source_fact",
              "sourceIds": [
                "nq_29_2026_hdnd",
                "baotintuc_nq29_2026"
              ],
              "verification": {
                "status": "source_checked",
                "checkedOn": "2026-12-16",
                "note": "Đối chiếu trực tiếp Nghị quyết 29/2026/NQ-HĐND, Điều 3 (Công báo TP.HCM số 303+304, 01/10/2026). Cách áp dụng tại quầy và giấy tờ cần xuất trình chưa xác nhận."
              }
            }
          ],
          "accessibility": [
            {
              "text": "Có đường xe lên tới tiền sảnh và lối đi bộ 146 bậc tam cấp.",
              "kind": "source_fact",
              "sourceIds": [
                "vi_wiki_bach_dinh",
                "donatourist_bach_dinh_2026"
              ],
              "verification": {
                "status": "source_checked",
                "checkedOn": "2026-12-15"
              }
            }
          ]
        },
        "groupIds": [
          "van-hoa-di-san"
        ],
        "content": {
          "copyType": "editorial_draft",
          "introduction": "Bạch Dinh là dinh thự kiểu Pháp trên sườn Núi Lớn, còn gọi là Villa Blanche. Tường trắng, mái ngói và hàng cửa vòm giúp người xem hình dung một khúc lịch sử của thành phố biển.",
          "distinctiveness": "Di tích kiến trúc nằm trên sườn đồi, nhìn về phía Bãi Trước; phù hợp cho chuyến đi chậm nửa buổi.",
          "experiences": [
            "Xem mặt tiền và hàng cửa vòm từ sân trước, rồi đi vòng quanh để so sánh các mặt.",
            "Vào khu trưng bày mở cho khách để xem hiện vật và cách bố trí không gian bên trong.",
            "Kết hợp với đoạn dạo Bãi Trước trong cùng buổi."
          ],
          "preparation": [
            "Kiểm tra giờ mở cửa và quy định chụp ảnh tại di tích trước khi đi.",
            "Lối lên có dốc và bậc, nên mang giày bám tốt, nhất là sau mưa."
          ]
        },
        "location": {
          "address": {
            "text": "Trần Phú, phường Vũng Tàu, TP. Hồ Chí Minh. Số nhà chưa thống nhất: 6 (Ghiền Vũng Tàu 5/2025) hoặc 4–6 (Donatourist 2/2026).",
            "sourceIds": [
              "ghienvungtau_bach_dinh_2025",
              "donatourist_bach_dinh_2026",
              "vi_wiki_bach_dinh"
            ],
            "verification": {
              "status": "partial",
              "checkedOn": "2026-12-15",
              "note": "Số nhà khác nhau giữa nguồn; chưa xác nhận với đơn vị quản lý."
            }
          },
          "coordinates": {
            "latitude": 10.3507372,
            "longitude": 107.0686418,
            "pointType": "attraction",
            "sourceIds": ["osm_bach_dinh"],
            "verification": {
              "status": "source-backed",
              "checkedOn": "2026-12-16",
              "note": "Tọa độ đại diện hình học công trình Bạch Dinh. Apple Maps marker cách khoảng 3 m nhưng lineage chưa chứng minh; pin này chỉ tham khảo tòa nhà, không phải cổng, bãi xe hay lối lên."
            }
          }
        },
        "facts": [
          {
            "id": "bach-dinh-build-years",
            "text": "Bạch Dinh khởi công năm 1898 và hoàn thành năm 1902; tên Villa Blanche theo tên vợ Toàn quyền Paul Doumer.",
            "kind": "source_fact",
            "sourceIds": [
              "vi_wiki_bach_dinh"
            ],
            "verification": {
              "status": "source_checked",
              "checkedOn": "2026-12-15"
            }
          },
          {
            "id": "bach-dinh-heritage-status",
            "text": "Bạch Dinh được Bộ Văn hóa – Thông tin công nhận là di tích lịch sử – văn hóa quốc gia ngày 4/8/1992.",
            "kind": "source_fact",
            "sourceIds": [
              "vi_wiki_bach_dinh"
            ],
            "verification": {
              "status": "source_checked",
              "checkedOn": "2026-12-15"
            }
          },
          {
            "id": "bach-dinh-thanh-thai",
            "text": "Vua Thành Thái từng bị chính quyền thuộc địa giam lỏng tại Bạch Dinh đầu thế kỷ 20.",
            "kind": "source_fact",
            "sourceIds": [
              "vi_wiki_bach_dinh",
              "brvt_portal_bach_dinh"
            ],
            "verification": {
              "status": "source_checked",
              "checkedOn": "2026-12-15"
            }
          },
          {
            "id": "bach-dinh-bao-tang",
            "text": "Từ năm 1991, một phần Bạch Dinh được dùng làm bảo tàng.",
            "kind": "source_fact",
            "sourceIds": [
              "brvt_portal_bach_dinh"
            ],
            "verification": {
              "status": "source_checked",
              "checkedOn": "2026-12-15"
            }
          }
        ],
        "media": [
          {
            "role": "primary",
            "file": "images/vung-tau/bach-dinh-2013.webp",
            "alt": "Mặt tiền Bạch Dinh ba tầng với cửa vòm và lan can, ảnh chụp năm 2013.",
            "width": 1600,
            "height": 1116,
            "originalWidth": 4268,
            "originalHeight": 2978,
            "author": "Balou46",
            "sourceUrl": "https://commons.wikimedia.org/wiki/File:VN-vungtau-bach-dinh-1.jpg",
            "workTitle": "VN-vungtau-bach-dinh-1.jpg",
            "license": "CC BY-SA 3.0",
            "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
            "rightsStatus": "approved",
            "sourceIds": [
              "vungtau_image_bach_dinh_2013"
            ],
            "year": "2013",
            "note": "Ảnh chụp năm 2013.",
            "verification": {
              "status": "verified",
              "checkedOn": "2026-12-15",
              "note": "Đã đối chiếu với trang hồ sơ ảnh trên Wikimedia Commons; ảnh được tối ưu WebP, không cắt."
            }
          },
          {
            "role": "secondary",
            "file": "images/vung-tau/bach-dinh.webp",
            "alt": "Bạch Dinh giữa tán cây trong khuôn viên, ảnh tư liệu.",
            "width": 898,
            "height": 1600,
            "originalWidth": 2048,
            "originalHeight": 3648,
            "author": "trungydang",
            "sourceUrl": "https://commons.wikimedia.org/wiki/File:Bach_dinh,_duong_Tran_phu,_tp_Vung_tau,_Vietnam_-_panoramio.jpg",
            "workTitle": "Bach dinh, duong Tran phu, tp Vung tau, Vietnam - panoramio.jpg",
            "license": "CC BY 3.0",
            "licenseUrl": "https://creativecommons.org/licenses/by/3.0/",
            "rightsStatus": "approved",
            "sourceIds": [
              "vungtau_image_bach_dinh"
            ],
            "dateLabel": "ảnh tư liệu, ngày chụp chưa xác nhận",
            "note": "Ảnh tư liệu nhìn Bạch Dinh qua tán cây; ngày chụp chưa xác nhận.",
            "verification": {
              "status": "verified",
              "checkedOn": "2026-12-15",
              "note": "Đã đối chiếu với trang hồ sơ ảnh trên Wikimedia Commons; ảnh được tối ưu WebP, không cắt."
            }
          }
        ],
        "sources": [
          "vnat_vung_tau_48h",
          "nq_29_2026_hdnd",
          "baotintuc_nq29_2026",
          "brvt_portal_bach_dinh",
          "baotangbrvt_gio_mo_cua"
        ],
        "verification": {
          "status": "editorial_research",
          "checkedOn": "2026-12-15",
          "note": "Phí vé theo Nghị quyết 29/2026 (hiệu lực 01/10/2026); giờ mở cửa còn mâu thuẫn giữa nguồn và chưa xác nhận với đơn vị quản lý; nội quy và pin chưa xác minh; ảnh đã duyệt ở media. Chưa có tọa độ đủ điều kiện nên chưa hiện nút Maps."
        },
        "interests": [
          "van-hoa",
          "chup-anh"
        ],
        "recommendationReason": "Mái ngói, tường trắng và cửa vòm cùng vị trí trên sườn Núi Lớn kể một phần lịch sử kiến trúc thành phố."
      },
      {
        "id": "bai-truoc",
        "destinationId": "vung-tau",
        "name": "Bãi Trước",
        "mapsSearch": {
          "query": "Bãi Trước, Vũng Tàu",
          "note": "Liên kết tìm theo tên, không phải vị trí đã xác minh; kiểm tra đúng điểm trước khi đi."
        },
        "groupIds": [
          "bien-do-pho"
        ],
        "content": {
          "copyType": "editorial_draft",
          "introduction": "Bãi Trước nằm trong một vịnh nhỏ giữa Núi Lớn và Núi Nhỏ, sát khu phố. Thuyền neo trong vịnh và đường Quang Trung chạy dọc bờ, nên đi dạo ở đây dễ hơn là tìm một bãi tắm.",
          "distinctiveness": "Bờ vịnh và phố nằm sát nhau, nên đây là nơi đi bộ ngắm biển và ngắm hoàng hôn hơn là điểm tắm.",
          "experiences": [
            "Đi dọc đường Quang Trung để nhìn thuyền trong vịnh.",
            "Tìm một chỗ thoáng cuối buổi chiều để ngắm mặt trời lặn trên vịnh.",
            "Nối với Bạch Dinh nếu đi theo hướng đường Trần Phú.",
            "Buổi sớm nhìn ghe về: có hôm ghe nhỏ cập bờ Bãi Trước và ngư dân gỡ cá khỏi lưới trước khi đưa ra chợ. Đây là hoạt động tự phát của ngư dân, không có giờ cố định cho khách."
          ],
          "preparation": [
            "Công viên Bãi Trước đang được chỉnh trang; chọn lối đi đang mở và tránh khu vực có rào chắn.",
            "Bãi Trước phù hợp để dạo hơn là tắm; nếu muốn xuống nước, hãy chọn khu vực có cứu hộ và làm theo hướng dẫn tại chỗ.",
            "Quan sát cảnh ghe về từ lối dạo công cộng; không bước vào chỗ kéo lưới hoặc bốc cá."
          ]
        },
        "location": {
          "address": {
            "text": "Dải bờ biển Bãi Trước; nguồn VNAT nhắc tuyến ven biển Trần Phú và Quang Trung.",
            "sourceIds": [
              "vnat_vung_tau_48h",
              "vnat_city_vung_tau_2021"
            ],
            "verification": {
              "status": "partial",
              "checkedOn": "2026-12-12",
              "note": "Chưa xác định pin tuyến đi bộ/lối vào cụ thể."
            }
          },
          "coordinates": {
            "latitude": 10.3439165,
            "longitude": 107.0740738,
            "pointType": "area_reference",
            "sourceIds": ["osm_bai_truoc_area"],
            "verification": {
              "status": "source-backed",
              "checkedOn": "2026-12-16",
              "note": "Điểm đại diện hình học bờ bãi/vịnh; chỉ vị trí tham khảo, không phải điểm dạo hoặc lối xuống nước."
            }
          }
        },
        "facts": [
          {
            "id": "bai-truoc-chinh-trang",
            "text": "Công viên Bãi Trước đang được chỉnh trang. Kế hoạch công bố tháng 11/2026 dự kiến đưa công viên vào phục vụ từ 1/1/2027; chưa có xác nhận đã mở lại.",
            "kind": "source_fact",
            "sourceIds": [
              "ttbc_hcm_bai_truoc_2026",
              "dantri_bai_truoc_2026"
            ],
            "verification": {
              "status": "source_checked",
              "checkedOn": "2026-12-15"
            }
          },
          {
            "id": "bai-truoc-ghe-ve-buoi-som",
            "text": "Phóng sự SGGP ngày 13/11/2026 ghi cảnh ghe nhỏ ở Bãi Trước ra khơi khoảng 4–5 giờ và về bờ khoảng 6 giờ trong mùa cá trích trái vụ; lịch thay đổi theo ngày và theo mùa.",
            "kind": "source_fact",
            "sourceIds": [
              "sggp_bai_truoc_ghe_ve_2026"
            ],
            "verification": {
              "status": "source_checked",
              "checkedOn": "2026-12-22"
            }
          }
        ],
        "media": [
          {
            "role": "primary",
            "file": "images/vung-tau/bai-truoc-2022.webp",
            "alt": "Vịnh Bãi Trước nhìn từ Núi Lớn, Vũng Tàu.",
            "width": 1280,
            "height": 853,
            "author": "NDTK08",
            "sourceUrl": "https://commons.wikimedia.org/wiki/File:Bai_Truoc_Vung_Tau.jpg",
            "workTitle": "Bai Truoc Vung Tau.jpg",
            "license": "CC BY 4.0",
            "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
            "rightsStatus": "approved",
            "sourceIds": [
              "vungtau_image_bai_truoc_2022"
            ],
            "year": "2022",
            "note": "Ảnh tư liệu nhìn Bãi Trước từ Núi Lớn, tháng 5/2022.",
            "verification": {
              "status": "verified",
              "checkedOn": "2026-12-16",
              "note": "Đã mở ảnh, đối chiếu hồ sơ Wikimedia Commons và kích thước WebP. Ảnh tư liệu; ghi đúng năm chụp, không mô tả hiện trạng sau chỉnh trang."
            }
          },
          {
            "role": "secondary",
            "file": "images/vung-tau/bai-truoc-tu-lieu.webp",
            "alt": "Bãi biển Bãi Trước với dãy nhà cao tầng và sườn đồi xanh",
            "width": 1200,
            "height": 900,
            "author": "Hữu Sơn",
            "sourceUrl": "https://commons.wikimedia.org/wiki/File:Bai_Truoc,_Vung_Tau.jpg",
            "workTitle": "Bai Truoc, Vung Tau.jpg",
            "license": "Public domain",
            "licenseUrl": "https://commons.wikimedia.org/wiki/File:Bai_Truoc,_Vung_Tau.jpg",
            "rightsStatus": "approved",
            "sourceIds": [
              "vungtau_image_bai_truoc_2011_huu_son"
            ],
            "dateLabel": "ảnh tư liệu, ngày chụp chưa xác nhận",
            "note": "Ảnh tư liệu Bãi Trước; ngày chụp chưa xác nhận, không mô tả hiện trạng sau chỉnh trang.",
            "verification": {
              "status": "verified",
              "checkedOn": "2026-12-15",
              "note": "Đã mở ảnh, đối chiếu hồ sơ Wikimedia Commons và kích thước WebP. Ảnh tư liệu; không mô tả hiện trạng."
            }
          }
        ],
        "sources": [
          "vnat_vung_tau_48h",
          "vnat_city_vung_tau_2021",
          "ttbc_hcm_bai_truoc_2026",
          "dantri_bai_truoc_2026",
          "sggp_bai_truoc_ghe_ve_2026"
        ],
        "verification": {
          "status": "editorial_research",
          "checkedOn": "2026-12-15",
          "note": "Chưa khảo sát lối đi, pin tuyến, access, tiện ích hoặc ảnh/quyền."
        },
        "interests": [
          "thien-nhien",
          "yen-tinh",
          "chup-anh"
        ],
        "recommendationReason": "Bờ vịnh sát khu phố, hợp để ngắm thuyền và hoàng hôn; nếu muốn yên tĩnh, hãy chọn giờ vắng."
      },
      {
        "id": "hai-dang-vung-tau",
        "destinationId": "vung-tau",
        "name": "Hải đăng Vũng Tàu",
        "mapsSearch": {
          "query": "Hải đăng Vũng Tàu",
          "note": "Liên kết tìm theo tên, không phải vị trí đã xác minh; kiểm tra đúng điểm trước khi đi."
        },
        "practicalInfo": {
          "openingHours": {
            "text": "vungtau.travel ghi khuôn viên mở 7:00–22:00 và giờ leo tháp đèn 7:30–17:00 trong bài tháng 05/2026. Đây là khung giờ theo một nguồn du lịch, chưa được đơn vị quản lý xác nhận; hỏi trước chuyến đi.",
            "kind": "source_fact",
            "sourceIds": [
              "vungtau_travel_hai_dang_2026"
            ],
            "verification": {
              "status": "partial",
              "checkedOn": "2026-12-15",
              "note": "Chưa xác nhận với đơn vị quản lý; giờ có thể thay đổi. Hỏi trước khi đi."
            }
          },
          "rules": [
            {
              "text": "vungtau.travel ghi có thu phí gửi xe trong bài tháng 05/2026 nhưng không nêu mức; hỏi giá trước khi gửi. Cuối tuần có thể đông khách.",
              "kind": "source_fact",
              "sourceIds": [
                "vungtau_travel_hai_dang_2026"
              ],
              "verification": {
                "status": "partial",
                "checkedOn": "2026-12-15",
                "note": "vungtau.travel (5/2026) ghi cuối tuần đông khách và có thu phí gửi xe; mức giá không có trong phần đã mở lại. INTOUR (1/2026) ghi 5.000–10.000 đồng/xe máy nhưng phần này chưa mở lại được."
              }
            }
          ],
          "accessibility": [
            {
              "text": "Đường lên núi dốc, nhiều khúc cua; trong tháp có 55 bậc xoắn ốc.",
              "kind": "source_fact",
              "sourceIds": [
                "vungtau_travel_hai_dang_2026",
                "intour_hai_dang_2026"
              ],
              "verification": {
                "status": "source_checked",
                "checkedOn": "2026-12-15"
              }
            }
          ]
        },
        "groupIds": [
          "canh-quan-kham-pha"
        ],
        "content": {
          "copyType": "editorial_draft",
          "introduction": "Hải đăng Vũng Tàu đứng trên đỉnh Núi Nhỏ, nhìn xuống phố biển. Ngọn đèn dẫn đường cho tàu thuyền và là dấu mốc dễ nhận trên tuyến lên núi.",
          "distinctiveness": "Điểm ngắm thành phố từ trên cao, gắn với lịch sử hàng hải thay vì không gian bãi tắm.",
          "experiences": [
            "Đi bộ hoặc đi xe lên, dừng ở các khúc cua để nhìn xuống phố biển.",
            "Quan sát tháp từ khu vực mở cho khách; giờ leo tháp đèn theo quy định riêng."
          ],
          "preparation": [
            "Đường lên dốc và có nhiều khúc cua; đi chậm, nhất là khi mặt đường ướt.",
            "Không mặc định được vào tháp đèn; kiểm tra giờ tham quan trước khi đến."
          ]
        },
        "location": {
          "address": {
            "text": "40 Hải Đăng, Phường Vũng Tàu, TP. Hồ Chí Minh (vungtau.travel, 5/2026); lối lên từ đường Hạ Long, rẽ vào đường Hải Đăng.",
            "sourceIds": [
              "vungtau_travel_hai_dang_2026",
              "vi_wiki_hai_dang"
            ],
            "verification": {
              "status": "source_checked",
              "checkedOn": "2026-12-15",
              "note": "Một số nguồn chỉ ghi đỉnh Núi Nhỏ; cổng vào và bãi gửi xe chưa khảo sát."
            }
          },
          "coordinates": {
            "latitude": 10.3341077,
            "longitude": 107.0776554,
            "pointType": "attraction",
            "sourceIds": ["osm_hai_dang"],
            "verification": {
              "status": "source-backed",
              "checkedOn": "2026-12-16",
              "note": "OpenStreetMap ánh xạ thân hải đăng; tọa độ Apple/Wikidata/Wikipedia gần nhau chưa chứng minh lineage độc lập. Pin tham khảo tháp, không phải bãi xe hay lối vào/điểm tiếp cận."
            }
          }
        },
        "facts": [
          {
            "id": "hai-dang-lich-su",
            "text": "Người Pháp xây hải đăng năm 1862 trên Núi Nhỏ. Tháp được xây lại và dời lên vị trí hiện nay vào đầu thế kỷ 20.",
            "kind": "source_fact",
            "sourceIds": [
              "vi_wiki_hai_dang",
              "baotangbrvt_hai_dang"
            ],
            "verification": {
              "status": "source_checked",
              "checkedOn": "2026-12-15"
            }
          }
        ],
        "media": [
          {
            "role": "primary",
            "file": "images/vung-tau/hai-dang-2012.webp",
            "alt": "Tháp trắng Hải đăng Vũng Tàu nhìn từ chân tháp; ảnh tư liệu năm 2012.",
            "width": 1200,
            "height": 1600,
            "originalWidth": 2736,
            "originalHeight": 3648,
            "author": "BrightRaven",
            "sourceUrl": "https://commons.wikimedia.org/wiki/File:Vung_Tau_lighthouse.JPG",
            "workTitle": "Vung Tau lighthouse.JPG",
            "license": "CC BY 3.0",
            "licenseUrl": "https://creativecommons.org/licenses/by/3.0/",
            "rightsStatus": "approved",
            "sourceIds": [
              "vungtau_image_hai_dang_2012"
            ],
            "year": "2012",
            "note": "Ảnh tư liệu năm 2012.",
            "verification": {
              "status": "verified",
              "checkedOn": "2026-12-15",
              "note": "Mở tệp gốc trên Wikimedia Commons, xác nhận đúng tháp, năm, tác giả và giấy phép; giảm kích thước và chuyển WebP, không cắt ảnh."
            }
          },
          {
            "role": "secondary",
            "file": "images/vung-tau/hai-dang.webp",
            "alt": "Hải đăng Vũng Tàu, thân tháp trắng và đèn trên đỉnh, ảnh tư liệu năm 2010.",
            "width": 1065,
            "height": 1600,
            "originalWidth": 3056,
            "originalHeight": 4592,
            "author": "Hoangvantoanajc",
            "sourceUrl": "https://commons.wikimedia.org/wiki/File:H%E1%BA%A3i_%C4%91%C4%83ng_V%C5%A9ng_T%C3%A0u.JPG",
            "workTitle": "Hải đăng Vũng Tàu.JPG",
            "license": "CC BY-SA 3.0",
            "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
            "rightsStatus": "approved",
            "sourceIds": [
              "vungtau_image_hai_dang"
            ],
            "year": "2010",
            "note": "Ảnh tư liệu chụp năm 2010.",
            "verification": {
              "status": "verified",
              "checkedOn": "2026-12-15",
              "note": "Đã đối chiếu với trang hồ sơ ảnh trên Wikimedia Commons; ảnh được tối ưu WebP, không cắt."
            }
          }
        ],
        "sources": [
          "vnat_vung_tau_48h",
          "vnat_doi_con_heo_2019",
          "baotangbrvt_hai_dang"
        ],
        "verification": {
          "status": "editorial_research",
          "checkedOn": "2026-12-15",
          "note": "Giờ và giá đã đối chiếu nguồn 2025–2026, chưa xác nhận với đơn vị quản lý; quyền vào trong tháp chưa xác minh. Tọa độ OSM và Wikidata khớp nhưng Wikidata lấy từ vi.wiki nên chưa đủ độc lập, chưa đặt coordinates; ảnh đã duyệt ở media."
        },
        "interests": [
          "thien-nhien",
          "chup-anh",
          "phieu-luu",
          "van-hoa"
        ],
        "recommendationReason": "Ngọn tháp trắng trên Núi Nhỏ gắn với lịch sử hàng hải, còn đường lên mở ra góc nhìn xuống phố biển."
      },
      {
        "id": "mui-nghinh-phong",
        "destinationId": "vung-tau",
        "name": "Mũi Nghinh Phong",
        "mapsSearch": {
          "query": "Mũi Nghinh Phong, Vũng Tàu",
          "note": "Liên kết tìm theo tên, không phải vị trí đã xác minh; kiểm tra đúng điểm trước khi đi."
        },
        "groupIds": [
          "canh-quan-kham-pha"
        ],
        "content": {
          "copyType": "editorial_draft",
          "introduction": "Mũi Nghinh Phong là một mũi đá nhô ra biển gần Tượng Chúa Kitô Vua. Đứng ở lối được phép, bạn thấy đường bờ, sóng và sườn núi ở hai phía.",
          "distinctiveness": "Mũi đất nhiều gió, hợp để ngắm cảnh từ bờ hơn là xuống nước hay leo mép đá.",
          "experiences": [
            "Ngắm đường bờ từ lối đi được phép và giữ khoảng cách với mép đá.",
            "Nếu đi cùng chuyến lên Tượng Chúa, dành riêng một khoảng thời gian cho mũi đất vì phần leo bậc đã tốn sức."
          ],
          "preparation": [
            "Tránh các lối đá ướt; dừng lại nếu gió mạnh hoặc trời mưa.",
            "Không vượt rào, không xuống bãi vắng và không xuống nước ở nơi không có chỉ dẫn."
          ]
        },
        "location": {
          "address": {
            "text": "Khu đường Hạ Long và Núi Nhỏ theo nguồn du lịch; lối vào cụ thể chưa được xác nhận, nên hỏi tại chỗ.",
            "sourceIds": [
              "vnat_vung_tau_48h",
              "ba_vung_tau_hai_ngay_2024"
            ],
            "verification": {
              "status": "partial",
              "checkedOn": "2026-12-12",
              "note": "Không dùng geotag ảnh làm pin mũi hoặc cổng."
            }
          },
          "coordinates": {
            "latitude": 10.3204661,
            "longitude": 107.0837210,
            "pointType": "attraction",
            "sourceIds": ["osm_mui_nghinh_phong"],
            "verification": {
              "status": "source-backed",
              "checkedOn": "2026-12-16",
              "note": "Node địa vật mũi đất; tham khảo mũi đá, không phải Cổng Trời, đường lên hay điểm vào an toàn."
            }
          }
        },
        "facts": [],
        "media": [
          {
            "role": "primary",
            "file": "images/vung-tau/mui-nghinh-phong-2026.webp",
            "alt": "Đường bờ đá và bãi cát dưới chân Mũi Nghinh Phong nhìn từ trên cao.",
            "width": 1600,
            "height": 900,
            "originalWidth": 2048,
            "originalHeight": 1152,
            "author": "Chuhai07",
            "sourceUrl": "https://commons.wikimedia.org/wiki/File:M%C5%A9i_Nghinh_Phong_05022026.jpg",
            "workTitle": "Mũi Nghinh Phong 05022026.jpg",
            "license": "CC0 1.0",
            "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
            "rightsStatus": "approved",
            "sourceIds": [
              "vungtau_image_nghinh_phong_2026"
            ],
            "year": "2026",
            "dateLabel": "chụp ngày 2/5/2026",
            "note": "Ảnh chụp ngày 2/5/2026, nhìn từ trên cao.",
            "verification": {
              "status": "verified",
              "checkedOn": "2026-12-15",
              "note": "Đã đối chiếu với trang hồ sơ ảnh trên Wikimedia Commons; ảnh được tối ưu WebP, không cắt."
            }
          },
          {
            "role": "secondary",
            "file": "images/vung-tau/nghinh-phong.webp",
            "alt": "Mũi Nghinh Phong nhìn từ khu vực Tượng Chúa Kitô Vua, ảnh tư liệu năm 2010.",
            "width": 1600,
            "height": 1065,
            "originalWidth": 4592,
            "originalHeight": 3056,
            "author": "Hoangvantoanajc",
            "sourceUrl": "https://commons.wikimedia.org/wiki/File:M%C5%A9i_Nghinh_Phong.JPG",
            "workTitle": "Mũi Nghinh Phong.JPG",
            "license": "CC BY-SA 3.0",
            "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
            "rightsStatus": "approved",
            "sourceIds": [
              "vungtau_image_nghinh_phong"
            ],
            "year": "2010",
            "note": "Ảnh tư liệu chụp năm 2010; góc nhìn từ Tượng Chúa.",
            "verification": {
              "status": "verified",
              "checkedOn": "2026-12-15",
              "note": "Đã đối chiếu với trang hồ sơ ảnh trên Wikimedia Commons; ảnh được tối ưu WebP, không cắt."
            }
          }
        ],
        "sources": [
          "vnat_vung_tau_48h",
          "ba_vung_tau_hai_ngay_2024",
          "sodl_nghinh_phong_2024",
          "sggp_nghinh_phong_2025",
          "vnexpress_nghinh_phong_2023"
        ],
        "verification": {
          "status": "editorial_research",
          "checkedOn": "2026-12-15",
          "note": "Tọa độ OpenStreetMap (10,32047; 107,08372) mới có một nguồn nên chưa xác minh; tuyến hiện hành, access, cảnh báo và ảnh/quyền chưa xác minh."
        },
        "interests": [
          "thien-nhien",
          "chup-anh",
          "phieu-luu"
        ],
        "recommendationReason": "Mũi đá nhô ra giữa biển và sườn núi cho góc nhìn hai phía; chỉ đứng ở lối được phép."
      },
      {
        "id": "tuong-chua-kito-vua",
        "destinationId": "vung-tau",
        "name": "Tượng Chúa Kitô Vua",
        "mapsSearch": {
          "query": "Tượng Chúa Kitô Vua, Vũng Tàu",
          "note": "Liên kết tìm theo tên, không phải vị trí đã xác minh; kiểm tra đúng điểm trước khi đi."
        },
        "mapsDirections": {
          "url": "https://www.google.com/maps/dir/?api=1&destination=T%C6%B0%E1%BB%A3ng+%C4%91%C3%A0i+Ch%C3%BAa+Kit%C3%B4",
          "hint": "Liên kết chỉ đường do Trung tâm Hành hương Chúa Kitô Vua đặt trên trang của Trung tâm.",
          "note": "Liên kết chỉ đường do Trung tâm Hành hương Chúa Kitô Vua cung cấp; điểm đến theo tên.",
          "sourceId": "kitovungtau_noi_quy"
        },
        "groupIds": [
          "canh-quan-kham-pha",
          "van-hoa-di-san"
        ],
        "content": {
          "copyType": "editorial_draft",
          "introduction": "Tượng Chúa Kitô Vua đứng trên Núi Nhỏ, hướng ra biển. Lối lên qua nhiều bậc đá; chỉ vào bên trong tượng khi Trung tâm Hành hương cho phép.",
          "distinctiveness": "Vừa là điểm leo bậc ngắm cảnh, vừa là nơi hành hương cần giữ yên tĩnh.",
          "experiences": [
            "Đi chậm và nghỉ ở các điểm dọc lối lên, nơi có thể nhìn xuống phố.",
            "Nếu vào bên trong tượng, làm theo hướng dẫn của Trung tâm; không cần leo tiếp nếu thấy không thoải mái."
          ],
          "preparation": [
            "Chọn giày bám tốt, mang nước và mặc trang phục kín đáo khi vào khu thờ tự.",
            "Nếu có Thánh lễ hoặc hoạt động hành hương, nên kiểm tra lịch của Trung tâm trước khi đi."
          ]
        },
        "location": {
          "address": {
            "text": "Núi Nhỏ, phường Vũng Tàu, TP. Hồ Chí Minh; cổng leo từ phía Bãi Sau theo đường Thùy Vân hoặc từ Bãi Trước theo đường Hạ Long (Wikipedia tiếng Việt, VnGuide).",
            "sourceIds": [
              "vi_wiki_tuong_chua",
              "vnguide_tuong_chua",
              "vutago_tuong_chua_2026"
            ],
            "verification": {
              "status": "source_checked",
              "checkedOn": "2026-12-15",
              "note": "Một số nguồn ghi phường 2 thay vì phường Vũng Tàu."
            }
          },
          "coordinates": {
            "latitude": 10.3265017,
            "longitude": 107.0845208,
            "pointType": "attraction",
            "sourceIds": ["osm_tuong_chua"],
            "verification": {
              "status": "source-backed",
              "checkedOn": "2026-12-16",
              "note": "Tọa độ tham khảo thân tượng trên đỉnh. Wikipedia/VnGuide khác nhau và chưa truy nguyên lineage; tuyệt đối không dùng làm cổng hoặc điểm bắt đầu leo bậc."
            }
          }
        },
        "facts": [
          {
            "id": "tuong-chua-so-lieu",
            "text": "Tượng cao 32 m, sải tay 18,4 m.",
            "kind": "source_fact",
            "sourceIds": [
              "kitovungtau_lich_su"
            ],
            "verification": {
              "status": "source_checked",
              "checkedOn": "2026-12-15"
            }
          }
        ],
        "practicalInfo": {
          "openingHours": {
            "text": "Các bài du lịch năm 2026 ghi giờ tham quan 7:00–17:00, có nghỉ trưa; lịch cụ thể giữa các nguồn khác nhau. Trung tâm Hành hương chưa xác nhận khung giờ này, nên liên hệ trước khi đến.",
            "kind": "source_fact",
            "sourceIds": [
              "vutago_tuong_chua_2026",
              "vesun_tuong_chua_2026",
              "vnguide_tuong_chua"
            ],
            "verification": {
              "status": "partial",
              "checkedOn": "2026-12-15",
              "note": "Chưa xác nhận với đơn vị quản lý; giờ có thể thay đổi. Hỏi trước khi đi."
            }
          },
          "suggestedDuration": {
            "value": 1.5,
            "unit": "giờ",
            "text": "Khoảng 1–2 giờ để leo bộ và tham quan.",
            "kind": "editorial_hint",
            "sourceIds": [],
            "verification": {
              "status": "editorial_research",
              "checkedOn": "2026-12-15"
            }
          },
          "accessibility": [
            {
              "text": "Gần 900 bậc đá từ chân núi lên khu tượng, theo Trung tâm Hành hương. Bên trong tượng có 133 bậc xoắn ốc hẹp, đi một chiều.",
              "kind": "source_fact",
              "sourceIds": [
                "kitovungtau_lich_su",
                "vnguide_tuong_chua"
              ],
              "verification": {
                "status": "source_checked",
                "checkedOn": "2026-12-15"
              }
            }
          ],
          "rules": [
            {
              "text": "Ăn mặc lịch sự, kín đáo khi vào Trung tâm; làm theo hướng dẫn tại chỗ nếu muốn vào bên trong tượng.",
              "kind": "source_fact",
              "sourceIds": [
                "kitovungtau_noi_quy"
              ],
              "verification": {
                "status": "source_checked",
                "checkedOn": "2026-12-15"
              }
            }
          ],
          "safetyNotes": [
            {
              "text": "Đường đá trơn khi mưa; VUTAGO khuyên hạn chế đi vào mùa mưa.",
              "kind": "source_fact",
              "sourceIds": [
                "vutago_tuong_chua_2026"
              ],
              "verification": {
                "status": "source_checked",
                "checkedOn": "2026-12-15"
              }
            }
          ]
        },
        "media": [
          {
            "role": "primary",
            "file": "images/vung-tau/tuong-chua-2026.webp",
            "alt": "Tượng Chúa Kitô Vua từ trên cao, phía sau là sườn núi và phố Vũng Tàu.",
            "width": 1600,
            "height": 900,
            "author": "Chuhai07",
            "sourceUrl": "https://commons.wikimedia.org/wiki/File:%E1%BA%A2nh_ch%E1%BB%A5p_t%E1%BB%AB_tr%C3%AAn_cao_T%C6%B0%E1%BB%A3ng_Ch%C3%BAa_Kit%C3%B4_Vua_TPVT_05022026.jpg",
            "workTitle": "Ảnh chụp từ trên cao Tượng Chúa Kitô Vua TPVT 05022026.jpg",
            "license": "CC0 1.0",
            "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
            "rightsStatus": "approved",
            "sourceIds": [
              "vungtau_image_tuong_chua_2026"
            ],
            "dateLabel": "ngày chụp chưa xác nhận",
            "note": "Ảnh tư liệu chụp từ trên cao; ngày chụp chưa xác nhận.",
            "verification": {
              "status": "verified",
              "checkedOn": "2026-12-16",
              "note": "Đã mở ảnh, đối chiếu hồ sơ Wikimedia Commons và kích thước WebP. Giấy phép ảnh theo hồ sơ Wikimedia Commons. Giấy phép này không bao gồm quyền tác giả của công trình kiến trúc hoặc tác phẩm tạo hình xuất hiện trong ảnh; quyền đó chưa được xác minh riêng. Phạm vi nội bộ của Dạo Việt: giới thiệu địa danh trên website phi thương mại, ghi rõ tác giả và nguồn (căn cứ tham khảo: Điều 25 Luật Sở hữu trí tuệ, ngoại lệ chụp ảnh tác phẩm được trưng bày nơi công cộng; phạm vi áp dụng với tác phẩm kiến trúc và tạo hình cần luật sư xác nhận)."
            },
            "useContext": "noncommercial-editorial"
          },
          {
            "role": "secondary",
            "file": "images/vung-tau/tuong-chua-tu-lieu.webp",
            "alt": "Tượng Chúa Kitô Vua giữa cây cỏ trên đồi",
            "width": 800,
            "height": 1200,
            "author": "Balou46",
            "sourceUrl": "https://commons.wikimedia.org/wiki/File:VN-vungtau-christus-statue.jpg",
            "workTitle": "VN-vungtau-christus-statue.jpg",
            "license": "CC BY-SA 3.0",
            "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
            "rightsStatus": "approved",
            "sourceIds": [
              "vungtau_image_tuong_chua_2013_balou46"
            ],
            "year": "2013",
            "note": "Ảnh tư liệu Tượng Chúa Kitô Vua, chụp năm 2013.",
            "verification": {
              "status": "verified",
              "checkedOn": "2026-12-15",
              "note": "Đã mở ảnh, đối chiếu hồ sơ Wikimedia Commons và kích thước WebP. Ảnh tư liệu; không mô tả hiện trạng."
            },
            "useContext": "noncommercial-editorial"
          }
        ],
        "sources": [
          "vnat_vung_tau_48h",
          "kitovungtau_lich_su",
          "kitovungtau_noi_quy"
        ],
        "verification": {
          "status": "editorial_research",
          "checkedOn": "2026-12-15",
          "note": "Giờ và quy định đã đối chiếu nguồn 2022–2026, chưa xác nhận với Ban quản lý. Nút chỉ đường là liên kết của Trung tâm; tọa độ tượng không dùng như lối vào. Ảnh/quyền chưa có (chờ Dot)."
        },
        "interests": [
          "van-hoa",
          "phieu-luu",
          "chup-anh"
        ],
        "recommendationReason": "Tượng trên Núi Nhỏ kết hợp dấu mốc kiến trúc tôn giáo với hành trình bậc đá; khu vực bên trong có thể không mở."
      },
      {
        "id": "dinh-than-thang-tam",
        "destinationId": "vung-tau",
        "name": "Đình thần Thắng Tam",
        "mapsSearch": {
          "query": "Đình thần Thắng Tam, Vũng Tàu",
          "note": "Liên kết tìm theo tên. Giờ hiển thị trên bản đồ có thể khác nguồn; xem mục Thông tin thực tế."
        },
        "practicalInfo": {
          "openingHours": {
            "text": "Giờ đón khách chưa được xác nhận; hỏi Ban quản lý trước khi đến, nhất là khi muốn ghé vào ngày lễ.",
            "kind": "source_fact",
            "sourceIds": [
              "lalago_dinh_thang_tam_2025",
              "crystalbay_dinh_2024",
              "google_maps_dinh_thang_tam_2026"
            ],
            "verification": {
              "status": "partial",
              "checkedOn": "2026-12-15",
              "note": "Chưa xác nhận với đơn vị quản lý. Hỏi trước khi đi."
            }
          },
          "rules": [
            {
              "text": "Ăn mặc lịch sự, giữ yên lặng và hỏi trước khi chụp ảnh trong khu thờ tự.",
              "kind": "editorial_hint",
              "sourceIds": [],
              "verification": {
                "status": "editorial_research",
                "checkedOn": "2026-12-15"
              }
            }
          ]
        },
        "groupIds": [
          "van-hoa-di-san"
        ],
        "content": {
          "copyType": "editorial_draft",
          "introduction": "Đình thần Thắng Tam nằm cùng các không gian thờ tự khác của làng biển, gồm Lăng Ông Nam Hải và Miếu Bà Ngũ Hành. Người đến xem nên phân biệt ba không gian này, thay vì chỉ ghé qua cổng đình.",
          "distinctiveness": "Một quần thể tín ngưỡng của cư dân làng biển, không phải không gian trưng bày thông thường.",
          "experiences": [
            "Quan sát mái ngói, sân đình và các khu mở cho khách; đọc biển giới thiệu nếu có.",
            "Ghé vào dịp lễ hội để thấy sinh hoạt tín ngưỡng, nhưng giữ khoảng cách với người đang cúng lễ."
          ],
          "preparation": [
            "Ăn mặc lịch sự, nói khẽ và hỏi trước khi chụp ảnh tại khu thờ tự.",
            "Lịch lễ tính theo âm lịch; kiểm tra với Ban quản lý trước khi đến dự."
          ]
        },
        "location": {
          "address": {
            "text": "77A Hoàng Hoa Thám, phường Vũng Tàu, TP. Hồ Chí Minh (Wikipedia tiếng Việt; Bảo tàng BR–VT).",
            "sourceIds": [
              "vi_wiki_dinh_thang_tam",
              "baotangbrvt_dinh_thang_tam"
            ],
            "verification": {
              "status": "source_checked",
              "checkedOn": "2026-12-15",
              "note": "Một blog 8/2024 ghi số 3 Hoàng Hoa Thám và giờ 6:00–18:00, không dùng. Nguồn cũ ghi phường Thắng Tam."
            }
          },
          "coordinates": {
            "latitude": 10.3403396,
            "longitude": 107.0831087,
            "pointType": "attraction",
            "sourceIds": ["osm_dinh_thang_tam"],
            "verification": {
              "status": "source-backed",
              "checkedOn": "2026-12-16",
              "note": "Tâm hình học OSM của khu đình; Wikidata gần đó không có tham chiếu. Chỉ vị trí tham khảo khu di tích, không phải cổng khách."
            }
          }
        },
        "facts": [
          {
            "id": "thang-tam-heritage-status",
            "text": "Đình thần Thắng Tam được công nhận là di tích lịch sử – văn hóa quốc gia ngày 25/3/1991 theo Quyết định 457 của Bộ Văn hóa – Thông tin.",
            "kind": "source_fact",
            "sourceIds": [
              "vi_wiki_dinh_thang_tam"
            ],
            "verification": {
              "status": "source_checked",
              "checkedOn": "2026-12-15"
            }
          },
          {
            "id": "thang-tam-founding",
            "text": "Đình được khởi dựng năm 1820; Lăng Ông Nam Hải tạo lập năm 1824 và Miếu Bà Ngũ Hành năm 1832.",
            "kind": "source_fact",
            "sourceIds": [
              "vi_wiki_dinh_thang_tam",
              "baotangbrvt_dinh_thang_tam"
            ],
            "verification": {
              "status": "source_checked",
              "checkedOn": "2026-12-15"
            }
          },
          {
            "id": "thang-tam-le-hoi",
            "text": "Lễ Nghinh Ông theo lịch âm, khoảng 16–18 tháng 8 hằng năm. Ngày cụ thể từng năm nên hỏi Ban quản lý.",
            "kind": "source_fact",
            "sourceIds": [
              "vi_wiki_dinh_thang_tam",
              "baotangbrvt_dinh_thang_tam"
            ],
            "verification": {
              "status": "source_checked",
              "checkedOn": "2026-12-15"
            }
          }
        ],
        "media": [
          {
            "role": "primary",
            "file": "images/vung-tau/dinh-thang-tam-2016.webp",
            "alt": "Sân và ngôi Tiền Hiền của Đình Thắng Tam, mái ngói đỏ và tượng sư đá, ảnh chụp năm 2016.",
            "width": 1600,
            "height": 901,
            "originalWidth": 5472,
            "originalHeight": 3080,
            "author": "ixmatex wu",
            "sourceUrl": "https://commons.wikimedia.org/wiki/File:Thang_Tam_communal_house,_Vung_Tau_(31601786266).jpg",
            "workTitle": "Thang Tam communal house, Vung Tau (31601786266).jpg",
            "license": "CC BY 2.0",
            "licenseUrl": "https://creativecommons.org/licenses/by/2.0/",
            "rightsStatus": "approved",
            "sourceIds": [
              "vungtau_image_dinh_thang_tam_2016"
            ],
            "year": "2016",
            "note": "Ảnh chụp năm 2016.",
            "verification": {
              "status": "verified",
              "checkedOn": "2026-12-15",
              "note": "Đã đối chiếu với trang hồ sơ ảnh trên Wikimedia Commons; ảnh được tối ưu WebP, không cắt."
            }
          },
          {
            "role": "secondary",
            "file": "images/vung-tau/dinh-thang-tam.webp",
            "alt": "Cổng vào Đình Thắng Tam, ảnh tư liệu ngày 18 tháng 5 năm 2014.",
            "width": 1600,
            "height": 1200,
            "originalWidth": 2048,
            "originalHeight": 1536,
            "author": "Phương Huy",
            "sourceUrl": "https://commons.wikimedia.org/wiki/File:%C4%90%C3%ACnh_Th%E1%BA%AFng_Tam_ng%C3%A0y_18_th%C3%A1ng_5_n%C4%83m_2014_(C%E1%BB%95ng_v%C3%A0o).jpg",
            "workTitle": "Đình Thắng Tam ngày 18 tháng 5 năm 2014 (Cổng vào).jpg",
            "license": "CC BY-SA 4.0",
            "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
            "rightsStatus": "approved",
            "sourceIds": [
              "vungtau_image_dinh_thang_tam"
            ],
            "year": "2014",
            "note": "Ảnh tư liệu năm 2014; đây là cổng vào đình.",
            "verification": {
              "status": "verified",
              "checkedOn": "2026-12-15",
              "note": "Đã đối chiếu với trang hồ sơ ảnh trên Wikimedia Commons; ảnh được tối ưu WebP, không cắt."
            }
          }
        ],
        "sources": [
          "vietnamnet_thangtam_2025",
          "baotangbrvt_dinh_thang_tam"
        ],
        "verification": {
          "status": "editorial_research",
          "checkedOn": "2026-12-15",
          "note": "Giờ và giá đã đối chiếu nguồn 2024–2025 (chủ yếu blog), chưa xác nhận với Ban quản lý; chưa đủ nguồn độc lập để coi là vị trí đã xác minh, nên chỉ hiện liên kết tìm theo tên; ảnh đã duyệt ở media."
        },
        "interests": [
          "van-hoa",
          "yen-tinh"
        ],
        "recommendationReason": "Đình, Lăng Ông Nam Hải và Miếu Bà Ngũ Hành cho thấy tín ngưỡng làng biển; đây là không gian thờ tự."
      }
,
      {
        "id": "nha-lon-long-son",
        "destinationId": "vung-tau",
        "name": "Nhà Lớn Long Sơn (Đền Ông Trần)",
        "mapsSearch": {
          "query": "Nhà Lớn Long Sơn, xã Long Sơn, TP. Hồ Chí Minh",
          "note": "Liên kết tìm theo tên, không phải toạ độ đã xác minh; kiểm tra đúng lối vào trước khi đi."
        },
        "groupIds": [
          "van-hoa-di-san",
          "am-thuc-doi-song"
        ],
        "content": {
          "copyType": "editorial_draft",
          "introduction": "Ngoài tuyến dạo bán đảo, Nhà Lớn trên đảo Long Sơn kể một câu chuyện khác về Vũng Tàu: cách một cộng đồng lập làng và gìn giữ nếp sinh hoạt tín ngưỡng qua nhiều thế hệ.",
          "distinctiveness": "Quần thể nằm ở sườn Núi Nứa, do Ông Trần, tên thật Lê Văn Mưu, khởi dựng cùng cộng đồng trong giai đoạn 1910–1929. Kiến trúc, sân và các lớp nhà tạo thành một không gian sinh hoạt cộng đồng, không chỉ một ngôi đền đứng riêng.",
          "experiences": [
            "Đi từ cổng vào qua sân, nhìn cách các lớp nhà nối với nhau thay vì chỉ đứng trước một công trình.",
            "Dành thời gian quan sát nếp sinh hoạt tại chỗ; đây là không gian cộng đồng đang được sử dụng, không phải phông chụp ảnh.",
            "Đi bộ một vòng khuôn viên để thấy quần thể nằm dưới chân Núi Nứa."
          ],
          "preparation": [
            "Chọn trang phục lịch sự khi vào khu thờ tự.",
            "Hỏi người trông coi trước khi chụp ảnh ở khu thờ tự và kiểm tra giờ, lối vào tại chỗ.",
            "Không tự suy ra lịch lễ dương lịch từ ngày âm lịch."
          ]
        },
        "location": {
          "address": {
            "text": "Xã Long Sơn, TP. Hồ Chí Minh",
            "sourceIds": [
              "hcm_portal_nha_lon_long_son"
            ],
            "verification": {
              "status": "source_checked",
              "checkedOn": "2026-12-20",
              "note": "Địa danh hành chính theo cổng du lịch thành phố; số nhà và lối vào chưa xác minh."
            }
          },
          "coordinates": {
            "latitude": 10.4544,
            "longitude": 107.09624,
            "pointType": "attraction",
            "sourceIds": [
              "osm_nha_lon_long_son"
            ],
            "verification": {
              "status": "source-backed",
              "checkedOn": "2026-12-20",
              "note": "Điểm đại diện hình học quần thể theo OSM way 614449966; chỉ pin tham khảo, không phải cổng hay lối vào khu thờ tự."
            }
          }
        },
        "facts": [
          {
            "id": "nha-lon-long-son-build",
            "text": "Quần thể do Ông Trần (Lê Văn Mưu) khởi dựng cùng cộng đồng trong giai đoạn 1910–1929.",
            "kind": "source_fact",
            "sourceIds": [
              "cdt_nha_lon_long_son"
            ],
            "verification": {
              "status": "source_checked",
              "checkedOn": "2026-12-20"
            }
          },
          {
            "id": "nha-lon-long-son-vị-tri",
            "text": "Quần thể nằm ở sườn Núi Nứa, xã Long Sơn, TP. Hồ Chí Minh.",
            "kind": "source_fact",
            "sourceIds": [
              "hcm_portal_nha_lon_long_son"
            ],
            "verification": {
              "status": "source_checked",
              "checkedOn": "2026-12-20"
            }
          }
        ],
        "media": [
          {
            "role": "primary",
            "file": "images/vung-tau/nha-lon-long-son.webp",
            "alt": "Lối nhìn về cổng Đền Ông Trần, phía trước là lối đi và hàng cây hai bên.",
            "width": 1600,
            "height": 1200,
            "originalWidth": 4608,
            "originalHeight": 3456,
            "author": "Bùi Thụy Đào Nguyên",
            "workTitle": "Đền_Ông_Trần.jpg",
            "sourceUrl": "https://commons.wikimedia.org/wiki/File:%C4%90%E1%BB%81n_%C3%94ng_Tr%E1%BA%A7n.jpg",
            "license": "CC BY-SA 3.0",
            "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
            "rightsStatus": "approved",
            "sourceIds": [
              "commons_nha_lon_long_son"
            ],
            "year": "2013",
            "note": "Ảnh tư liệu chụp năm 2013 từ phía ngoài; không dùng toạ độ máy ảnh làm toạ độ cổng.",
            "verification": {
              "status": "verified",
              "checkedOn": "2026-12-20",
              "note": "Đối chiếu hồ sơ Wikimedia Commons: tác giả, ngày chụp và giấy phép khớp; ảnh chuyển WebP, không cắt."
            }
          }
        ],
        "sources": [
          "cdt_nha_lon_long_son",
          "hcm_portal_nha_lon_long_son",
          "visitvungtau_nha_lon_long_son",
          "commons_nha_lon_long_son"
        ],
        "verification": {
          "status": "editorial_research",
          "checkedOn": "2026-12-20",
          "note": "Nội dung biên tập theo ba nguồn trong gói của Dot; giờ mở cửa và giá vé để trống vì chưa có nguồn đồng nhất. Toạ độ là điểm đại diện quần thể, không phải cổng. Ảnh đã duyệt ở media."
        },
        "interests": [
          "van-hoa",
          "chup-anh"
        ],
        "recommendationReason": "Quần thể cho thấy cách một cộng đồng lập làng và giữ nếp sinh hoạt tín ngưỡng, khác với tuyến dạo bán đảo."
      }
,
      {
        "id": "ho-may-park",
        "destinationId": "vung-tau",
        "name": "Hồ Mây Park",
        "mapsSearch": {
          "query": "Ga cáp treo Hồ Mây Park, 1A Trần Phú, Vũng Tàu",
          "note": "Liên kết tìm theo tên ga dưới chân Núi Lớn, không phải toạ độ công viên trên núi; kiểm tra lối vào và giờ chạy trước khi đi."
        },
        "groupIds": [
          "vui-choi-giai-tri"
        ],
        "content": {
          "copyType": "editorial_draft",
          "introduction": "Từ phố biển lên Núi Lớn bằng cáp treo, Hồ Mây mang đến một góc nhìn Vũng Tàu từ trên cao cùng các lựa chọn vui chơi có vé.",
          "distinctiveness": "Khu du lịch nằm trên Núi Lớn. Tuyến cáp treo xuất phát từ đường Trần Phú mang đến góc nhìn khác với việc đi dạo dọc Bãi Trước.",
          "experiences": [
            "Đi cáp treo từ ga dưới chân núi để thấy thành phố thu nhỏ dần phía sau.",
            "Đơn vị vận hành phân biệt vé ngắm cảnh Royal Garden và vé tham quan vui chơi trọn gói; chọn theo nhu cầu thật, không mặc định mọi người phải mua cùng một gói.",
            "Nếu muốn kết hợp vui chơi và ngắm cảnh, chừa một buổi và đọc giới hạn chiều cao, điều kiện vận hành, lịch của từng hoạt động khi đặt vé."
          ],
          "preparation": [
            "Xem trang vé chính thức trước khi tính ngân sách; bảng giá và khuyến mãi thay đổi theo thời điểm.",
            "Không coi ảnh cáp treo năm 2011 là ảnh thiết bị hiện nay.",
            "Hỏi giờ chạy cáp treo và giờ khu trò chơi tại chỗ; hai khung giờ này khác nhau."
          ]
        },
        "location": {
          "address": {
            "text": "Ga cáp treo dưới chân Núi Lớn, 1A Trần Phú, phường Vũng Tàu, TP. Hồ Chí Minh",
            "sourceIds": [
              "hcm_portal_ho_may_park"
            ],
            "verification": {
              "status": "source_checked",
              "checkedOn": "2026-12-20",
              "note": "Địa chỉ theo cổng du lịch thành phố; lối vào ga và bãi xe chưa xác minh."
            }
          },
          "coordinates": {
            "latitude": 10.35947,
            "longitude": 107.06765,
            "pointType": "attraction",
            "sourceIds": [
              "osm_ho_may_park"
            ],
            "verification": {
              "status": "source-backed",
              "checkedOn": "2026-12-20",
              "note": "OSM node 7403730668 đại diện công viên trên núi; không phải ga dưới chân núi và không dùng để dẫn xe tới."
            }
          }
        },
        "facts": [
          {
            "id": "ho-may-park-hours",
            "text": "Khung giờ công bố ngày 20/12/2026: 08:00–22:00, khu trò chơi 08:00–18:00; kiểm tra lại trước khi đi.",
            "kind": "source_fact",
            "sourceIds": [
              "homaypark_ve_2026",
              "homaypark_tron_goi"
            ],
            "verification": {
              "status": "source_checked",
              "checkedOn": "2026-12-20"
            }
          },
          {
            "id": "ho-may-park-price",
            "text": "Có vé ngắm cảnh Royal Garden và vé trọn gói vui chơi; giá thay đổi theo loại vé, chiều cao và khuyến mãi nên không đưa vào dự toán.",
            "kind": "source_fact",
            "sourceIds": [
              "homaypark_ve_2026"
            ],
            "verification": {
              "status": "source_checked",
              "checkedOn": "2026-12-20"
            }
          }
        ],
        "media": [
          {
            "role": "primary",
            "file": "images/vung-tau/ho-may-park.webp",
            "alt": "Cabin cáp treo trên sườn Núi Lớn tại Vũng Tàu.",
            "width": 1600,
            "height": 1200,
            "originalWidth": 2592,
            "originalHeight": 1944,
            "author": "Phó Nháy",
            "workTitle": "Cable cars to Cloud Lake Theme Park in Vung Tau.jpg",
            "sourceUrl": "https://commons.wikimedia.org/wiki/File:Cable_cars_to_Cloud_Lake_Theme_Park_in_Vung_Tau.jpg",
            "license": "Public domain (PD-user)",
            "licenseUrl": "https://commons.wikimedia.org/wiki/Template:PD-user",
            "rightsStatus": "approved",
            "sourceIds": [
              "commons_ho_may_park"
            ],
            "year": "2011",
            "note": "Ảnh tư liệu năm 2011 của tuyến cáp treo, không xác nhận trang thiết bị hay lịch hiện nay.",
            "verification": {
              "status": "verified",
              "checkedOn": "2026-12-20",
              "note": "Đối chiếu hồ sơ Commons: tác giả, ngày chụp và thẻ giấy phép khớp; ảnh chuyển WebP, giữ toàn khung."
            }
          }
        ],
        "sources": [
          "homaypark_ve_2026",
          "homaypark_tron_goi",
          "hcm_portal_ho_may_park",
          "osm_ho_may_park",
          "commons_ho_may_park"
        ],
        "verification": {
          "status": "editorial_research",
          "checkedOn": "2026-12-20",
          "note": "Đối chiếu nguồn công khai ngày 20/12/2026, chưa gọi điện hay mua vé; toạ độ là điểm đại diện công viên trên núi, không phải ga dưới. Giá không đưa vào dự toán."
        },
        "interests": [
          "vui-choi",
          "thien-nhien",
          "chup-anh"
        ],
        "recommendationReason": "Cáp treo lên Núi Lớn cho góc nhìn thành phố từ trên cao, khác hẳn một buổi dạo dọc Bãi Trước."
      },
      {
        "id": "thich-ca-phat-dai",
        "destinationId": "vung-tau",
        "name": "Thích Ca Phật Đài",
        "mapsSearch": {
          "query": "Thích Ca Phật Đài, Trần Phú, Vũng Tàu",
          "note": "Tìm theo tên điểm; toạ độ trong dữ liệu là điểm tham khảo khu vực, không phải cổng."
        },
        "groupIds": [
          "van-hoa-di-san"
        ],
        "content": {
          "copyType": "editorial_draft",
          "introduction": "Trên triền Núi Lớn, quần thể Thích Ca Phật Đài là một điểm dừng tìm hiểu kiến trúc và không gian Phật giáo của thành phố biển.",
          "distinctiveness": "Theo cổng du lịch địa phương, quần thể được xây dựng từ năm 1961 và khánh thành năm 1963. Các lớp công trình phân bố theo sườn núi, kết hợp không gian thờ tự, tượng và bảo tháp.",
          "experiences": [
            "Đi qua cổng rồi quan sát cách cảnh quan và công trình tôn giáo nối tiếp nhau theo sườn núi.",
            "Đây là cách tìm hiểu Vũng Tàu khác với bãi biển: nhịp đi chậm, nhiều bậc và khoảng lặng.",
            "Giữ yên lặng ở nơi hành lễ và hỏi trước khi chụp ảnh trong khu thờ tự."
          ],
          "preparation": [
            "Chọn trang phục lịch sự khi vào khu thờ tự.",
            "Có bậc dốc nên cân nhắc sức khỏe và khả năng đi bộ của cả nhóm.",
            "Không mặc định mọi khu vực đều đón khách cùng giờ; tra tên điểm trên bản đồ và xác nhận lịch mở tại chỗ."
          ]
        },
        "location": {
          "address": {
            "text": "Đường Trần Phú, Vũng Tàu, TP. Hồ Chí Minh",
            "sourceIds": [
              "visitvungtau_thich_ca_phat_dai"
            ],
            "verification": {
              "status": "source_checked",
              "checkedOn": "2026-12-20",
              "note": "Tên đường theo cổng du lịch; số nhà và cổng chưa xác minh."
            }
          },
          "coordinates": {
            "latitude": 10.37406,
            "longitude": 107.07079,
            "pointType": "attraction",
            "sourceIds": [
              "osm_thich_ca_phat_dai"
            ],
            "verification": {
              "status": "source-backed",
              "checkedOn": "2026-12-20",
              "note": "OSM way 270569236 là Thiền Lâm Tự trong khu vực; điểm tham khảo gần quần thể, không xác nhận cổng."
            }
          }
        },
        "facts": [
          {
            "id": "thich-ca-phat-dai-build",
            "text": "Quần thể xây từ năm 1961 và khánh thành năm 1963 theo cổng du lịch Vũng Tàu.",
            "kind": "source_fact",
            "sourceIds": [
              "visitvungtau_thich_ca_phat_dai"
            ],
            "verification": {
              "status": "source_checked",
              "checkedOn": "2026-12-20"
            }
          },
          {
            "id": "thich-ca-phat-dai-hours",
            "text": "Giờ mở cửa và giá vé chưa có nguồn rõ — hỏi tại chỗ trước khi lên.",
            "kind": "source_fact",
            "sourceIds": [
              "visitvungtau_thich_ca_phat_dai"
            ],
            "verification": {
              "status": "source_checked",
              "checkedOn": "2026-12-20"
            }
          }
        ],
        "media": [
          {
            "role": "primary",
            "file": "images/vung-tau/thich-ca-phat-dai.webp",
            "alt": "Cổng Thích Ca Phật Đài với băng rôn lễ Phật đản năm 2014.",
            "width": 1600,
            "height": 1200,
            "originalWidth": 2048,
            "originalHeight": 1536,
            "author": "Phương Huy",
            "workTitle": "Chùa Thiền Lâm Tự (cổng vào Thích Ca Phật Đài), 19-5-2014 (1).jpg",
            "sourceUrl": "https://commons.wikimedia.org/wiki/File:Ch%C3%B9a_Thi%E1%BB%81n_L%C3%A2m_T%E1%BB%B1_%28c%E1%BB%95ng_v%C3%A0o_Th%C3%ADch_Ca_Ph%E1%BA%ADt_%C4%90%C3%A0i%29%2C_V%C5%A9ng_T%C3%A0u%2C_ng%C3%A0y_19_th%C3%A1ng_5_n%C4%83m_2014_%281%29.jpg",
            "license": "CC BY-SA 4.0",
            "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
            "rightsStatus": "approved",
            "sourceIds": [
              "commons_thich_ca_phat_dai"
            ],
            "year": "2014",
            "note": "Ảnh tư liệu cổng có băng rôn lễ Phật đản 2014; không phải sự kiện hiện tại và không cho biết hiện trạng hôm nay.",
            "verification": {
              "status": "verified",
              "checkedOn": "2026-12-20",
              "note": "Đối chiếu hồ sơ Commons: tác giả, ngày chụp, giấy phép khớp; không cắt, không xoá chữ trên băng rôn."
            }
          }
        ],
        "sources": [
          "visitvungtau_thich_ca_phat_dai",
          "osm_thich_ca_phat_dai",
          "commons_thich_ca_phat_dai"
        ],
        "verification": {
          "status": "editorial_research",
          "checkedOn": "2026-12-20",
          "note": "Đối chiếu nguồn công khai, chưa đi thực địa; giờ mở cửa và giá vé đang để trống vì chưa có nguồn rõ. Ảnh là cổng chụp năm 2014, đã ghi chú băng rôn."
        },
        "interests": [
          "van-hoa",
          "yen-tinh"
        ],
        "recommendationReason": "Các lớp công trình theo sườn Núi Lớn cho thấy Vũng Tàu ngoài bãi biển, ở một nhịp đi chậm hơn."
      }
,
      {
        "id": "bao-tang-ba-ria-vung-tau",
        "destinationId": "vung-tau",
        "name": "Bảo tàng Bà Rịa – Vũng Tàu",
        "mapsSearch": {
          "query": "Bảo tàng Bà Rịa - Vũng Tàu, số 4 Trần Phú",
          "note": "Liên kết tìm theo tên và địa chỉ; kiểm tra lối vào chính trước khi đi."
        },
        "groupIds": [
          "van-hoa-di-san"
        ],
        "content": {
          "copyType": "editorial_draft",
          "introduction": "Nằm trên đường Trần Phú, bảo tàng kể lại lịch sử và đời sống vùng biển qua các bộ sưu tập khảo cổ, văn hóa và nghệ thuật.",
          "distinctiveness": "Theo cổng du lịch địa phương, bảo tàng khánh thành ngày 11/07/2020 và tập hợp hiện vật khảo cổ, văn hóa, lịch sử của vùng đất ven biển. Đây là điểm bổ sung cho hành trình ngoài trời khi muốn hiểu thêm về đất và người Vũng Tàu.",
          "experiences": [
            "Dành một chặng riêng để xem các chủ đề trưng bày về khảo cổ, văn hóa và lịch sử của vùng.",
            "Đọc phần giới thiệu từng bộ sưu tập trước khi xem hiện vật để nối được bối cảnh địa phương.",
            "Coi bảo tàng là lựa chọn thay thế khi trời mưa hoặc nắng gắt, thay vì chỉ ngắm cảnh ngoài trời."
          ],
          "preparation": [
            "Kiểm tra lịch tham quan trên trang của bảo tàng trước khi đi; các trang hiện chưa công bố cùng một khung giờ.",
            "Hỏi quy định chụp ảnh trong phòng trưng bày, nhất là khu có hiện vật gốc.",
            "Đi bộ trong khuôn viên và giữ khoảng cách với hiện vật trưng bày ngoài trời."
          ]
        },
        "location": {
          "address": {
            "text": "Số 4 Trần Phú, phường 1, TP. Hồ Chí Minh",
            "sourceIds": [
              "baotangbrvt_lien_he",
              "visitvungtau_bao_tang_brvt"
            ],
            "verification": {
              "status": "source_checked",
              "checkedOn": "2026-12-20",
              "note": "Số nhà theo trang liên hệ của bảo tàng và cổng du lịch; lối vào cụ thể chưa xác minh."
            }
          },
          "coordinates": {
            "latitude": 10.35054,
            "longitude": 107.06968,
            "pointType": "attraction",
            "sourceIds": [
              "osm_bao_tang_brvt"
            ],
            "verification": {
              "status": "source-backed",
              "checkedOn": "2026-12-20",
              "note": "Tâm tòa nhà theo OSM way 580493869; chỉ pin tham khảo, không phải cổng."
            }
          }
        },
        "facts": [
          {
            "id": "baotang-brvt-khanh-thanh",
            "text": "Bảo tàng khánh thành ngày 11/07/2020 theo cổng du lịch địa phương.",
            "kind": "source_fact",
            "sourceIds": [
              "visitvungtau_bao_tang_brvt"
            ],
            "verification": {
              "status": "source_checked",
              "checkedOn": "2026-12-20"
            }
          },
          {
            "id": "baotang-brvt-dia-chi",
            "text": "Địa chỉ: số 4 Trần Phú, phường 1, TP. Hồ Chí Minh.",
            "kind": "source_fact",
            "sourceIds": [
              "baotangbrvt_lien_he"
            ],
            "verification": {
              "status": "source_checked",
              "checkedOn": "2026-12-20"
            }
          },
          {
            "id": "baotang-brvt-gio",
            "text": "Giờ mở cửa chưa chốt: trang giờ mở cửa của bảo tàng chưa đối chiếu được lịch hiện hành — hỏi trực tiếp trước khi đi.",
            "kind": "editorial_hint",
            "sourceIds": [],
            "verification": {
              "status": "editorial_research",
              "checkedOn": "2026-12-20"
            }
          }
        ],
        "media": [
          {
            "role": "primary",
            "file": "images/vung-tau/bao-tang-ba-ria-vung-tau.webp",
            "alt": "Tòa nhà Bảo tàng Bà Rịa – Vũng Tàu màu sáng, mặt cong và dãy cửa kính, nền trời xanh.",
            "width": 1600,
            "height": 1200,
            "originalWidth": 4032,
            "originalHeight": 3024,
            "author": "Xuanphuocle",
            "workTitle": "Ba Ria - Vung Tau museum 030324.jpg",
            "sourceUrl": "https://commons.wikimedia.org/wiki/File:Ba_Ria_-_Vung_Tau_museum_030324.jpg",
            "license": "CC0 1.0",
            "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
            "rightsStatus": "approved",
            "sourceIds": [
              "commons_bao_tang_brvt"
            ],
            "year": "2024",
            "note": "Ảnh chụp ngày 03/03/2024 từ phía trước tòa nhà; không cho biết lịch trưng bày hiện nay.",
            "verification": {
              "status": "verified",
              "checkedOn": "2026-12-20",
              "note": "Đối chiếu hồ sơ Wikimedia Commons: tác giả, ngày chụp và thẻ giấy phép khớp; ảnh chuyển WebP, giữ toàn khung, không cắt."
            }
          }
        ],
        "sources": [
          "visitvungtau_bao_tang_brvt",
          "baotangbrvt_lien_he",
          "baotangbrvt_gio_mo_cua_2026",
          "osm_bao_tang_brvt",
          "commons_bao_tang_brvt"
        ],
        "verification": {
          "status": "editorial_research",
          "checkedOn": "2026-12-20",
          "note": "Nội dung biên tập theo ba nguồn trong hồ sơ Gói 03; giờ mở cửa và giá vé để trống vì các trang của bảo tàng chưa đồng nhất. Toạ độ là tâm tòa nhà, không phải cổng."
        },
        "interests": [
          "van-hoa",
          "yen-tinh"
        ],
        "recommendationReason": "Một chặng trong nhà để hiểu lớp khảo cổ, văn hóa và lịch sử của vùng biển, khác với các điểm ngắm cảnh ngoài trời."
      },
      {
        "id": "xom-chai-long-son",
        "destinationId": "vung-tau",
        "name": "Xóm chài Long Sơn",
        "mapsSearch": {
          "query": "Xóm chài Long Sơn, Vũng Tàu",
          "note": "Liên kết tìm theo tên khu vực; chưa xác minh bến hay đơn vị đón khách cụ thể."
        },
        "groupIds": [
          "am-thuc-doi-song"
        ],
        "content": {
          "copyType": "editorial_draft",
          "introduction": "Ở vùng nước lợ Long Sơn, nghề nuôi thủy sản và những nhà bè mở ra một cách tìm hiểu khác về đời sống, món ăn và sinh kế của cư dân ven biển.",
          "distinctiveness": "Tư liệu của ngành du lịch ghi nhận nghề nuôi hàu, sò, cá trên vùng nước lợ gắn với các mô hình tham quan, chế biến và ẩm thực nhà bè ở xã đảo Long Sơn. Đây là khu vực trải nghiệm, không phải một quán cụ thể, và không phải mọi bè đều đón khách.",
          "experiences": [
            "Tìm hiểu cách người dân nuôi hàu, sò, cá trên vùng nước lợ trước khi ngồi vào bàn ăn.",
            "Chọn cơ sở tiếp khách rõ ràng, hỏi trước món và cách di chuyển bằng tàu nếu cần ra bè.",
            "Đi dạo khu vực bến và quan sát sinh hoạt buổi sớm thay vì chỉ dừng ở bữa ăn."
          ],
          "preparation": [
            "Không tự ý bước lên bè nuôi khi chưa được người trông coi đồng ý; đây là không gian sản xuất.",
            "Hỏi rõ chi phí tàu, món ăn và khung giờ trước khi tham gia để tránh phát sinh.",
            "Không mặc định mọi bè đều đón khách; kiểm tra thông tin của từng cơ sở."
          ]
        },
        "location": {
          "address": {
            "text": "Xã đảo Long Sơn, TP. Hồ Chí Minh",
            "sourceIds": [
              "nongthon_xom_chai_long_son"
            ],
            "verification": {
              "status": "source_checked",
              "checkedOn": "2026-12-20",
              "note": "Phạm vi khu vực theo tư liệu du lịch nông thôn; bến và đơn vị đón khách chưa xác minh."
            }
          }
        },
        "facts": [
          {
            "id": "xom-chai-long-son-khu-vuc",
            "text": "Khu vực xã đảo Long Sơn, nơi có nghề nuôi thủy sản trên vùng nước lợ và các nhà bè phục vụ ăn uống.",
            "kind": "source_fact",
            "sourceIds": [
              "nongthon_xom_chai_long_son"
            ],
            "verification": {
              "status": "source_checked",
              "checkedOn": "2026-12-20"
            }
          },
          {
            "id": "xom-chai-long-son-gio-gia",
            "text": "Không niêm yết giờ và giá chung: hỏi trực tiếp cơ sở tiếp khách trước khi đi.",
            "kind": "editorial_hint",
            "sourceIds": [],
            "verification": {
              "status": "editorial_research",
              "checkedOn": "2026-12-20"
            }
          }
        ],
        "media": [
          {
            "role": "primary",
            "file": "images/vung-tau/xom-chai-long-son.webp",
            "alt": "Những nhà bè nuôi cá và tàu thuyền xếp dọc mặt nước ở vùng Long Sơn, phía sau là hàng cây.",
            "width": 1600,
            "height": 1200,
            "originalWidth": 4608,
            "originalHeight": 3456,
            "author": "Bùi Thụy Đào Nguyên",
            "workTitle": "Bè cá Long Sơn.jpg",
            "sourceUrl": "https://commons.wikimedia.org/wiki/File:B%C3%A8_c%C3%A1_Long_S%C6%A1n.jpg",
            "license": "CC BY-SA 3.0",
            "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
            "rightsStatus": "approved",
            "sourceIds": [
              "commons_xom_chai_long_son"
            ],
            "year": "2013",
            "note": "Ảnh tư liệu chụp ngày 18/08/2013, chỉ mô tả bè nuôi cá — không phải nhà hàng và không đại diện hiện trạng năm 2026.",
            "verification": {
              "status": "verified",
              "checkedOn": "2026-12-20",
              "note": "Đối chiếu hồ sơ Wikimedia Commons: tác giả, ngày chụp và thẻ giấy phép khớp; ảnh chuyển WebP, giữ toàn khung, không cắt."
            }
          }
        ],
        "sources": [
          "nongthon_xom_chai_long_son",
          "langbelongson_cha_va",
          "commons_xom_chai_long_son"
        ],
        "verification": {
          "status": "editorial_research",
          "checkedOn": "2026-12-20",
          "note": "Không có toạ độ đã xác minh cho bến hoặc đơn vị đón khách; chỉ dùng tìm kiếm theo tên khu vực. Ảnh là bè nuôi cá năm 2013."
        },
        "interests": [
          "am-thuc",
          "van-hoa"
        ],
        "recommendationReason": "Một cách hiểu Vũng Tàu qua sinh kế và bữa ăn của cư dân vùng nước lợ, không lặp lại các điểm ngắm cảnh."
      },
      {
        "id": "hon-ba",
        "destinationId": "vung-tau",
        "name": "Hòn Bà",
        "mapsSearch": {
          "query": "Hòn Bà, Vũng Tàu",
          "note": "Liên kết tìm theo tên; toạ độ đảo không phải điểm xuất phát hay lối đi bộ."
        },
        "groupIds": [
          "canh-quan-kham-pha"
        ],
        "content": {
          "copyType": "editorial_draft",
          "introduction": "Hòn Bà là đảo đá nhỏ ngoài Bãi Sau, gắn với ngôi miếu và cảnh quan con đường đá chỉ hiện ra khi thủy triều xuống.",
          "distinctiveness": "Có thể ngắm đảo từ đất liền mà không cần ra đảo. Miếu trên đảo gắn với tín ngưỡng biển của cư dân địa phương, còn bờ đá và mặt nước tạo một cảnh quan riêng của vùng.",
          "experiences": [
            "Ngắm đảo và miếu từ bờ hoặc từ các điểm cao gần Mũi Nghinh Phong, không cần vượt biển.",
            "Quan sát con đường đá và bãi đá khi thủy triều xuống thấp, đúng khung nước rút.",
            "Tìm hiểu tín ngưỡng biển gắn với miếu trên đảo qua phần giới thiệu tại chỗ."
          ],
          "preparation": [
            "Xem dự báo thủy triều và cảnh báo tại chỗ; chỉ đi khi được phép và thấy an toàn, quay lại trước khi nước dâng.",
            "Không đi theo lịch rằm cố định và không lập lịch vượt biển mặc định.",
            "Nếu chưa xác định được điều kiện, chỉ quan sát từ bờ và giữ khoảng cách với mép đá."
          ]
        },
        "location": {
          "address": {
            "text": "Ngoài Bãi Sau, gần Mũi Nghinh Phong, TP. Hồ Chí Minh",
            "sourceIds": [
              "visitvungtau_hon_ba"
            ],
            "verification": {
              "status": "source_checked",
              "checkedOn": "2026-12-20",
              "note": "Vị trí tương đối theo cổng du lịch; không phải địa chỉ lối vào."
            }
          },
          "coordinates": {
            "latitude": 10.32387,
            "longitude": 107.08931,
            "pointType": "area_reference",
            "sourceIds": [
              "osm_hon_ba"
            ],
            "verification": {
              "status": "source-backed",
              "checkedOn": "2026-12-20",
              "note": "Đại diện hình học đảo theo OSM way 121194575; không phải điểm xuất phát hay lối đi bộ."
            }
          }
        },
        "facts": [
          {
            "id": "hon-ba-vi-tri",
            "text": "Đảo đá nhỏ nằm ngoài Bãi Sau, gần Mũi Nghinh Phong.",
            "kind": "source_fact",
            "sourceIds": [
              "visitvungtau_hon_ba"
            ],
            "verification": {
              "status": "source_checked",
              "checkedOn": "2026-12-20"
            }
          },
          {
            "id": "hon-ba-thuy-trieu",
            "text": "Điều kiện ra đảo phụ thuộc thủy triều; cần xem cảnh báo và chỉ đi khi được phép.",
            "kind": "source_fact",
            "sourceIds": [
              "visitvungtau_thuy_trieu_hon_ba"
            ],
            "verification": {
              "status": "source_checked",
              "checkedOn": "2026-12-20"
            }
          }
        ],
        "media": [
          {
            "role": "primary",
            "file": "images/vung-tau/hon-ba.webp",
            "alt": "Hòn Bà nhìn từ trên cao: đảo đá nhỏ có ngôi miếu, phía sau là mặt biển rộng và đường ven biển.",
            "width": 1600,
            "height": 1200,
            "originalWidth": 3648,
            "originalHeight": 2736,
            "author": "BrightRaven",
            "workTitle": "Vung Tau Hon Ba.JPG",
            "sourceUrl": "https://commons.wikimedia.org/wiki/File:Vung_Tau_Hon_Ba.JPG",
            "license": "CC BY 3.0",
            "licenseUrl": "https://creativecommons.org/licenses/by/3.0/",
            "rightsStatus": "approved",
            "sourceIds": [
              "commons_hon_ba"
            ],
            "year": "2012",
            "note": "Ảnh chụp ngày 29/08/2012 từ khu vực tượng Chúa; không dùng vị trí máy ảnh làm pin và không cho biết điều kiện thủy triều hiện nay.",
            "verification": {
              "status": "verified",
              "checkedOn": "2026-12-20",
              "note": "Đối chiếu hồ sơ Wikimedia Commons: tác giả, ngày chụp và thẻ giấy phép khớp; ảnh chuyển WebP, giữ toàn khung, không cắt."
            }
          }
        ],
        "sources": [
          "visitvungtau_hon_ba",
          "hcm_portal_mieu_hon_ba",
          "visitvungtau_thuy_trieu_hon_ba",
          "osm_hon_ba",
          "commons_hon_ba"
        ],
        "verification": {
          "status": "editorial_research",
          "checkedOn": "2026-12-20",
          "note": "Toạ độ là đại diện hình học đảo, không phải điểm xuất phát; điều kiện ra đảo luôn phải kiểm tra tại chỗ."
        },
        "interests": [
          "thien-nhien",
          "chup-anh"
        ],
        "recommendationReason": "Một điểm ngắm biển có câu chuyện tín ngưỡng, kèm lưu ý an toàn rõ ràng về thủy triều."
      },
      {
        "id": "cho-xom-luoi",
        "destinationId": "vung-tau",
        "name": "Chợ Xóm Lưới",
        "mapsSearch": {
          "query": "Chợ Xóm Lưới, Nguyễn Công Trứ, Vũng Tàu",
          "note": "Liên kết tìm theo tên chợ; toạ độ chỉ để nhận biết khu chợ, không phải cổng hay quầy cụ thể."
        },
        "groupIds": [
          "am-thuc-doi-song"
        ],
        "content": {
          "copyType": "editorial_draft",
          "introduction": "Ở góc Nguyễn Công Trứ và Phan Bội Châu gần Bãi Trước, Chợ Xóm Lưới là nơi mua hải sản tươi ngay trong phố. Có thể chọn hải sản tại quầy rồi hỏi sạp có nhận hấp, nướng hoặc đóng gói mang đi không.",
          "distinctiveness": "Chợ bán và chế biến hải sản trong nội đô, khác xóm nuôi bè Long Sơn và khác chợ đêm hải sản dọc Bãi Sau. Trải nghiệm ở đây là đi chợ, chọn hàng theo ngày rồi ăn ngay trong phố.",
          "experiences": [
            "Đi một vòng các quầy hải sản để xem loại hàng theo ngày trước khi chọn mua.",
            "Hỏi trước sạp có nhận hấp, nướng hoặc đóng gói mang đi, và chỗ ngồi ăn nếu có.",
            "Đi bộ ra khu Bãi Trước gần đó sau khi mua để nối chuyến dạo phố."
          ],
          "preparation": [
            "Hỏi giá theo cân và phí chế biến, đóng gói trước khi chốt; mỗi sạp có cách tính riêng.",
            "Giờ và mặt hàng khác nhau theo từng sạp, nên đừng mặc định cả chợ mở cùng một khung giờ.",
            "Không có giá hay giờ chung được ghi ở đây: kiểm tra trực tiếp tại quầy."
          ]
        },
        "location": {
          "address": {
            "text": "Khu giao đường Nguyễn Công Trứ và Phan Bội Châu, phường Vũng Tàu, TP. Hồ Chí Minh",
            "sourceIds": [
              "osm_cho_xom_luoi",
              "hcm_cho_xom_luoi"
            ],
            "verification": {
              "status": "source_checked",
              "checkedOn": "2026-12-18",
              "note": "Vị trí khu chợ theo OpenStreetMap và cổng du lịch thành phố; không phải cổng hay quầy cụ thể."
            }
          },
          "coordinates": {
            "latitude": 10.3414775,
            "longitude": 107.0760829,
            "pointType": "area_reference",
            "sourceIds": [
              "osm_cho_xom_luoi"
            ],
            "verification": {
              "status": "source-backed",
              "checkedOn": "2026-12-18",
              "note": "Node OSM 2649575440 ghi amenity=marketplace; © OpenStreetMap contributors; chỉ để nhận biết khu chợ."
            }
          }
        },
        "facts": [
          {
            "id": "cho-xom-luoi-vi-tri",
            "text": "Chợ nằm ở khu giao Nguyễn Công Trứ và Phan Bội Châu, phường Vũng Tàu, TP. Hồ Chí Minh.",
            "kind": "source_fact",
            "sourceIds": [
              "osm_cho_xom_luoi",
              "hcm_cho_xom_luoi"
            ],
            "verification": {
              "status": "source_checked",
              "checkedOn": "2026-12-18"
            }
          },
          {
            "id": "cho-xom-luoi-che-bien",
            "text": "Nhiều sạp nhận hấp, nướng hoặc đóng gói hải sản mua tại chợ, nhưng mỗi sạp có cách làm và phí riêng.",
            "kind": "source_fact",
            "sourceIds": [
              "tuoitre_cho_xom_luoi"
            ],
            "verification": {
              "status": "source_checked",
              "checkedOn": "2026-12-18"
            }
          },
          {
            "id": "cho-xom-luoi-gia-gio",
            "text": "Không niêm yết giá hay giờ chung: hỏi trực tiếp tại quầy trước khi mua.",
            "kind": "editorial_hint",
            "sourceIds": [],
            "verification": {
              "status": "editorial_research",
              "checkedOn": "2026-12-18"
            }
          }
        ],
        "photoReferenceId": "hcm_cho_xom_luoi",
        "media": [],
        "sources": [
          "osm_cho_xom_luoi",
          "hcm_cho_xom_luoi",
          "hdnd_cho_xom_luoi",
          "tuoitre_cho_xom_luoi",
          "youtube_phangiap_xom_luoi"
        ],
        "verification": {
          "status": "editorial_research",
          "checkedOn": "2026-12-18",
          "note": "Toạ độ là điểm tham khảo của khu chợ theo OSM. Ảnh minh hoạ dẫn tới trang gốc của cổng du lịch thành phố, không sao chép vào repo."
        },
        "interests": [
          "am-thuc"
        ],
        "recommendationReason": "Một bữa hải sản ngay trong phố, khác các điểm ngắm cảnh và khác xóm bè Long Sơn."
      },
      {
        "id": "aqua-adventure",
        "destinationId": "vung-tau",
        "name": "Sun World Vũng Tàu Aqua Adventure",
        "mapsSearch": {
          "query": "Sun World Vung Tau Aqua Adventure",
          "note": "Mở đúng điểm theo tên trên Google Maps; toạ độ là điểm tham khảo của khu công viên, không phải cổng hay quầy vé."
        },
        "groupIds": [
          "vui-choi-giai-tri"
        ],
        "content": {
          "copyType": "editorial_draft",
          "introduction": "Aqua Adventure là công viên nước ven biển trong khu Blanca City, trên đường 3 Tháng 2. Hồ tạo sóng, sông lười và các cụm đường trượt tạo lựa chọn cho người muốn thư giãn hoặc thử cảm giác mạnh.",
          "distinctiveness": "Đây là công viên nước có vé, khác Hồ Mây trên Núi Lớn và khác việc tắm biển tự do. Cả khu gồm nhiều cụm trò, nên cách đi là chọn khu theo độ tuổi và sức của nhóm thay vì thử hết trong một lượt.",
          "experiences": [
            "Đi một vòng để xem các cụm trò và mức nước trước khi chọn chỗ chơi lâu.",
            "Dành một chặng cho sông lười hoặc hồ tạo sóng nếu đi cùng trẻ nhỏ và người lớn tuổi.",
            "Ra phía bờ biển cạnh khu công viên vào cuối buổi để đổi không khí."
          ],
          "preparation": [
            "Kiểm lịch vận hành và điều kiện từng trò trước khi mua vé; lịch có thể đổi theo mùa.",
            "Đọc giới hạn chiều cao, quy định đồ bơi và nơi gửi đồ ngay tại cổng.",
            "Không ghi giá vé cố định ở đây: bảng giá thay đổi theo ngày thường, cuối tuần và combo."
          ]
        },
        "location": {
          "address": {
            "text": "Khu đô thị Blanca City, đường 3 Tháng 2, phường Phước Thắng, TP. Hồ Chí Minh",
            "sourceIds": [
              "sunworld_vung_tau",
              "sunworld_chi_dan"
            ],
            "verification": {
              "status": "source_checked",
              "checkedOn": "2026-12-18",
              "note": "Địa chỉ theo trang nhà vận hành; chưa xác minh cổng khách cụ thể."
            }
          },
          "coordinates": {
            "latitude": 10.3801639,
            "longitude": 107.1356945,
            "pointType": "area_reference",
            "sourceIds": [
              "sunworld_vung_tau"
            ],
            "verification": {
              "status": "source-backed",
              "checkedOn": "2026-12-18",
              "note": "Cặp POI mang đúng tên công viên trong bản đồ nhúng của trang nhà vận hành (Google CID 7715324814447892368); không phải cổng hay quầy vé."
            }
          }
        },
        "facts": [
          {
            "id": "aqua-adventure-vi-tri",
            "text": "Công viên nước nằm trong khu đô thị Blanca City, đường 3 Tháng 2, phường Phước Thắng, TP. Hồ Chí Minh.",
            "kind": "source_fact",
            "sourceIds": [
              "sunworld_vung_tau",
              "sungroup_khai_truong_2026"
            ],
            "verification": {
              "status": "source_checked",
              "checkedOn": "2026-12-18"
            }
          },
          {
            "id": "aqua-adventure-khai-truong",
            "text": "Sun Group công bố khai trương công viên ngày 12/02/2026.",
            "kind": "source_fact",
            "sourceIds": [
              "sungroup_khai_truong_2026"
            ],
            "verification": {
              "status": "source_checked",
              "checkedOn": "2026-12-18"
            }
          },
          {
            "id": "aqua-adventure-lich-van-hanh",
            "text": "Lịch vận hành chính thức được công bố từ ngày 19/10/2026; giờ và giá vẫn phải kiểm tra lại trước khi đi.",
            "kind": "source_fact",
            "sourceIds": [
              "sunworld_lich_van_hanh_2026"
            ],
            "verification": {
              "status": "source_checked",
              "checkedOn": "2026-12-18"
            }
          },
          {
            "id": "aqua-adventure-gia-gio",
            "text": "Không ghi giờ mở cửa hay giá vé cố định ở đây: bảng giá thay đổi theo ngày và theo combo.",
            "kind": "editorial_hint",
            "sourceIds": [],
            "verification": {
              "status": "editorial_research",
              "checkedOn": "2026-12-18"
            }
          }
        ],
        "photoReferenceId": "sungroup_khai_truong_2026",
        "media": [],
        "sources": [
          "sunworld_vung_tau",
          "sunworld_chi_dan",
          "sungroup_khai_truong_2026",
          "sunworld_lich_van_hanh_2026",
          "youtube_dongta_aqua_26112026",
          "youtube_dongta_aqua_23082026"
        ],
        "verification": {
          "status": "editorial_research",
          "checkedOn": "2026-12-18",
          "note": "Toạ độ là điểm tham khảo của khu công viên. Ảnh minh hoạ dẫn tới bài công bố của Sun Group, không sao chép vào repo."
        },
        "interests": [
          "phieu-luu"
        ],
        "recommendationReason": "Một buổi chơi nước có vé, dành cho nhóm muốn vận động thay vì chỉ ngồi ngắm biển."
      }
    ],
    "sources": [
      {
        "id": "vungtau_image_bai_sau_2023",
        "title": "Bờ biển Bãi Sau gần Hòn Bà, Vũng Tàu.",
        "publisher": "Wikimedia Commons",
        "url": "https://commons.wikimedia.org/wiki/File:%E1%BA%A2nh_%C4%91%E1%BA%B9p_V%C5%A9ng_T%C3%A0u_-_Bi%E1%BB%83n_b%C3%A3i_sau_-_G%E1%BA%A7n_H%C3%B2n_B%C3%A0.jpg",
        "checkedOn": "2026-12-16",
        "scope": "Ảnh tư liệu; ghi đúng năm chụp, không mô tả hiện trạng sau chỉnh trang."
      },
      {
        "id": "vungtau_image_bai_truoc_2022",
        "title": "Vịnh Bãi Trước nhìn từ Núi Lớn, Vũng Tàu.",
        "publisher": "Wikimedia Commons",
        "url": "https://commons.wikimedia.org/wiki/File:Bai_Truoc_Vung_Tau.jpg",
        "checkedOn": "2026-12-16",
        "scope": "Ảnh tư liệu; ghi đúng năm chụp, không mô tả hiện trạng sau chỉnh trang."
      },
      {
        "id": "vungtau_image_tam_thang_2026",
        "title": "Tháp Tam Thắng nhìn từ phía quảng trường Vũng Tàu.",
        "publisher": "Wikimedia Commons",
        "url": "https://commons.wikimedia.org/wiki/File:Th%C3%A1p_Tam_Th%E1%BA%AFng,_chi%E1%BB%81u_17-01-2026.png",
        "checkedOn": "2026-12-16",
        "scope": "Giấy phép ảnh theo hồ sơ Wikimedia Commons. Giấy phép này không bao gồm quyền tác giả của công trình kiến trúc hoặc tác phẩm tạo hình xuất hiện trong ảnh; quyền đó chưa được xác minh riêng. Phạm vi nội bộ của Dạo Việt: giới thiệu địa danh trên website phi thương mại, ghi rõ tác giả và nguồn (căn cứ tham khảo: Điều 25 Luật Sở hữu trí tuệ, ngoại lệ chụp ảnh tác phẩm được trưng bày nơi công cộng; phạm vi áp dụng với tác phẩm kiến trúc và tạo hình cần luật sư xác nhận)."
      },
      {
        "id": "vungtau_image_tuong_chua_2026",
        "title": "Tượng Chúa Kitô Vua từ trên cao, phía sau là sườn núi và phố Vũng Tàu.",
        "publisher": "Wikimedia Commons",
        "url": "https://commons.wikimedia.org/wiki/File:%E1%BA%A2nh_ch%E1%BB%A5p_t%E1%BB%AB_tr%C3%AAn_cao_T%C6%B0%E1%BB%A3ng_Ch%C3%BAa_Kit%C3%B4_Vua_TPVT_05022026.jpg",
        "checkedOn": "2026-12-16",
        "scope": "Giấy phép ảnh theo hồ sơ Wikimedia Commons. Giấy phép này không bao gồm quyền tác giả của công trình kiến trúc hoặc tác phẩm tạo hình xuất hiện trong ảnh; quyền đó chưa được xác minh riêng. Phạm vi nội bộ của Dạo Việt: giới thiệu địa danh trên website phi thương mại, ghi rõ tác giả và nguồn (căn cứ tham khảo: Điều 25 Luật Sở hữu trí tuệ, ngoại lệ chụp ảnh tác phẩm được trưng bày nơi công cộng; phạm vi áp dụng với tác phẩm kiến trúc và tạo hình cần luật sư xác nhận)."
      },
      {
        "id": "vungtau_image_bai_sau_2013_balou46",
        "title": "VN-vungtau-bai-sau-1.jpg (Strand Vung Tau)",
        "publisher": "Wikimedia Commons",
        "url": "https://commons.wikimedia.org/wiki/File:VN-vungtau-bai-sau-1.jpg",
        "checkedOn": "2026-12-15",
        "scope": "Ảnh tư liệu Bãi Sau, chụp năm 2013 (Commons ghi ngày 2/3/2013); tác giả Balou46, CC BY-SA 3.0; đã giảm kích thước và chuyển WebP."
      },
      {
        "id": "vungtau_image_bai_truoc_2011_huu_son",
        "title": "Bai Truoc, Vung Tau.jpg (Bãi Trước)",
        "publisher": "Wikimedia Commons",
        "url": "https://commons.wikimedia.org/wiki/File:Bai_Truoc,_Vung_Tau.jpg",
        "checkedOn": "2026-12-15",
        "scope": "Ảnh tư liệu Bãi Trước; năm 2011 là năm đăng ảnh gốc lên Wikipedia tiếng Việt, chưa xác nhận là năm chụp; tác giả Hữu Sơn, public domain; đã giảm kích thước và chuyển WebP."
      },
      {
        "id": "vungtau_image_tuong_chua_2013_balou46",
        "title": "VN-vungtau-christus-statue.jpg (Christus-Statue, Vung Tau)",
        "publisher": "Wikimedia Commons",
        "url": "https://commons.wikimedia.org/wiki/File:VN-vungtau-christus-statue.jpg",
        "checkedOn": "2026-12-15",
        "scope": "Ảnh tư liệu Tượng Chúa Kitô Vua, chụp năm 2013 (Commons ghi ngày 2/3/2013); tác giả Balou46, CC BY-SA 3.0; đã giảm kích thước và chuyển WebP."
      },
      {
        "id": "vnat_vung_tau_48h",
        "title": "What to do in Vung Tau in 48 hours?",
        "publisher": "Vietnam National Authority of Tourism",
        "url": "https://vietnamtourism.gov.vn/en/post/19933",
        "publishedOn": "2024-05-05",
        "checkedOn": "2026-12-12",
        "scope": "Chưa xác nhận lại thông tin hiện hành. Bãi biển, Bạch Dinh và gợi ý chuyến ngắn ngày; thông tin vận hành trong bài không được coi là hiện hành."
      },
      {
        "id": "bai_sau_safety_2025",
        "title": "Bãi Sau sẵn sàng đón khách dịp lễ 30/4",
        "publisher": "Báo Bà Rịa–Vũng Tàu",
        "url": "https://baobariavungtau.com.vn/du-lich/202504/bai-sau-san-sang-don-khach-dip-le-304-15-1040134/index.htm",
        "publishedOn": "2025-04",
        "checkedOn": "2026-12-12",
        "scope": "Chưa xác nhận lại thông tin hiện hành. Tường thuật an toàn/cứu hộ theo thời điểm bài viết; không phải hướng dẫn hiện thời."
      },
      {
        "id": "tamthang_sggp_2025",
        "title": "Tháp Tam Thắng Vũng Tàu – kỷ lục thần tốc trong 75 ngày",
        "publisher": "Báo Sài Gòn Giải Phóng",
        "url": "https://www.sggp.org.vn/thap-tam-thang-vung-tau-ky-luc-than-toc-trong-75-ngay-post811202.html",
        "publishedOn": "2025-09-01",
        "checkedOn": "2026-12-12",
        "scope": "Ngày khánh thành, mô tả tháp và số liệu kiến trúc được báo chí nêu."
      },
      {
        "id": "tamthang_tinnhanh_2025",
        "title": "Biểu tượng mới của Vũng Tàu được kiến tạo bởi Sun Group và nhân tài kiến trúc châu Âu",
        "publisher": "Tin nhanh Chứng khoán",
        "url": "https://www.tinnhanhchungkhoan.vn/bieu-tuong-moi-cua-vung-tau-duoc-kien-tao-boi-sun-group-va-nhan-tai-kien-truc-chau-au-post376061.html",
        "publishedOn": "2025-09-05",
        "checkedOn": "2026-12-12",
        "scope": "Mô tả công trình/tiện ích khi khánh thành; không xác nhận tình trạng vận hành hiện nay."
      },
      {
        "id": "vnat_city_vung_tau_2021",
        "title": "Thành phố Vũng Tàu (Bà Rịa - Vũng Tàu) hướng đến đô thị du lịch của cả nước",
        "publisher": "Vietnam National Authority of Tourism",
        "url": "https://vietnamtourism.gov.vn/post/36929",
        "publishedOn": "2021-06-20",
        "checkedOn": "2026-12-12",
        "scope": "Chưa xác nhận lại thông tin hiện hành. Mô tả Bãi Trước/Bãi Sau và một số di tích; dữ kiện hành chính/vận hành cũ không được coi là hiện hành."
      },
      {
        "id": "vnat_doi_con_heo_2019",
        "title": "Ba Ria-Vung Tau: New destination for visitors",
        "publisher": "Vietnam National Authority of Tourism",
        "url": "https://vietnamtourism.gov.vn/en/post/13849",
        "publishedOn": "2019-05-12",
        "checkedOn": "2026-12-12",
        "scope": "Chưa xác nhận lại thông tin hiện hành. VNAT nhắc Hải đăng như biểu tượng và điểm nhìn; không dùng như xác nhận mở cửa hoặc access hiện tại."
      },
      {
        "id": "ba_vung_tau_hai_ngay_2024",
        "title": "Hai ngày rong ruổi ở Vũng Tàu",
        "publisher": "Báo Bà Rịa–Vũng Tàu",
        "url": "https://www.baobariavungtau.com.vn/du-lich/202407/hai-ngay-rong-ruoi-o-vung-tau-1016664/index.htm",
        "publishedOn": "2024-07",
        "checkedOn": "2026-12-12",
        "scope": "Chưa xác nhận lại thông tin hiện hành. Nguồn phát hiện/ghép hành trình và điểm đến; không thay xác minh thực tế."
      },
      {
        "id": "vietnamnet_thangtam_2025",
        "title": "Ngôi đình hơn 200 tuổi gắn với lịch sử khai phá vùng biển nổi tiếng Việt Nam",
        "publisher": "VietnamNet",
        "url": "https://vietnamnet.vn/ngoi-dinh-hon-200-tuoi-gan-voi-lich-su-khai-pha-vung-bien-noi-tieng-viet-nam-2430305.html",
        "publishedOn": "2025-08-11",
        "checkedOn": "2026-12-12",
        "scope": "Chưa xác nhận lại thông tin hiện hành. Thông tin lịch sử/kiến trúc có dẫn Ban quản lý; chưa thay hồ sơ di tích/trao đổi trực tiếp."
      },
      {
        "id": "vungtau_image_bach_dinh",
        "title": "Ảnh bach-dinh trên Wikimedia Commons",
        "publisher": "Wikimedia Commons",
        "url": "https://commons.wikimedia.org/wiki/File:Bach_dinh,_duong_Tran_phu,_tp_Vung_tau,_Vietnam_-_panoramio.jpg",
        "publishedOn": "2014",
        "checkedOn": "2026-12-15",
        "scope": "trungydang; CC BY 3.0; đối chiếu với trang hồ sơ ảnh trên Wikimedia Commons."
      },
      {
        "id": "vungtau_image_hai_dang_2012",
        "title": "Vung Tau lighthouse.JPG",
        "publisher": "Wikimedia Commons",
        "url": "https://commons.wikimedia.org/wiki/File:Vung_Tau_lighthouse.JPG",
        "publishedOn": "2012-12-03",
        "checkedOn": "2026-12-15",
        "scope": "BrightRaven; CC BY 3.0; ảnh tư liệu, đã giảm kích thước và chuyển WebP."
      },
      {
        "id": "vungtau_image_hai_dang",
        "title": "Ảnh hai-dang-vung-tau trên Wikimedia Commons",
        "publisher": "Wikimedia Commons",
        "url": "https://commons.wikimedia.org/wiki/File:H%E1%BA%A3i_%C4%91%C4%83ng_V%C5%A9ng_T%C3%A0u.JPG",
        "publishedOn": "2010",
        "checkedOn": "2026-12-15",
        "scope": "Hoangvantoanajc; CC BY-SA 3.0; đối chiếu với trang hồ sơ ảnh trên Wikimedia Commons."
      },
      {
        "id": "vungtau_image_nghinh_phong",
        "title": "Ảnh mui-nghinh-phong trên Wikimedia Commons",
        "publisher": "Wikimedia Commons",
        "url": "https://commons.wikimedia.org/wiki/File:M%C5%A9i_Nghinh_Phong.JPG",
        "publishedOn": "2010",
        "checkedOn": "2026-12-15",
        "scope": "Hoangvantoanajc; CC BY-SA 3.0; đối chiếu với trang hồ sơ ảnh trên Wikimedia Commons."
      },
      {
        "id": "vungtau_image_dinh_thang_tam",
        "title": "Ảnh dinh-than-thang-tam trên Wikimedia Commons",
        "publisher": "Wikimedia Commons",
        "url": "https://commons.wikimedia.org/wiki/File:%C4%90%C3%ACnh_Th%E1%BA%AFng_Tam_ng%C3%A0y_18_th%C3%A1ng_5_n%C4%83m_2014_(C%E1%BB%95ng_v%C3%A0o).jpg",
        "publishedOn": "2014",
        "checkedOn": "2026-12-15",
        "scope": "Phương Huy; CC BY-SA 4.0; đối chiếu với trang hồ sơ ảnh trên Wikimedia Commons."
      },
      {
        "id": "vungtau_image_bach_dinh_2013",
        "title": "File:VN-vungtau-bach-dinh-1.jpg trên Wikimedia Commons",
        "publisher": "Wikimedia Commons",
        "url": "https://commons.wikimedia.org/wiki/File:VN-vungtau-bach-dinh-1.jpg",
        "publishedOn": "2013-03-02",
        "checkedOn": "2026-12-15",
        "scope": "Balou46; CC BY-SA 3.0; đối chiếu với trang hồ sơ ảnh trên Wikimedia Commons."
      },
      {
        "id": "vungtau_image_dinh_thang_tam_2016",
        "title": "File:Thang Tam communal house, Vung Tau (31601786266).jpg trên Wikimedia Commons",
        "publisher": "Wikimedia Commons",
        "url": "https://commons.wikimedia.org/wiki/File:Thang_Tam_communal_house,_Vung_Tau_(31601786266).jpg",
        "publishedOn": "2016-12-03",
        "checkedOn": "2026-12-15",
        "scope": "ixmatex wu (Flickr); CC BY 2.0; đối chiếu với trang hồ sơ ảnh trên Wikimedia Commons."
      },
      {
        "id": "vungtau_image_nghinh_phong_2026",
        "title": "File:Mũi Nghinh Phong 05022026.jpg trên Wikimedia Commons",
        "publisher": "Wikimedia Commons",
        "url": "https://commons.wikimedia.org/wiki/File:M%C5%A9i_Nghinh_Phong_05022026.jpg",
        "publishedOn": "2026-05-02",
        "checkedOn": "2026-12-15",
        "scope": "Chuhai07; CC0 1.0; đối chiếu với trang hồ sơ ảnh trên Wikimedia Commons."
      },
      {
        "id": "donatourist_bach_dinh_2026",
        "title": "Bạch Dinh – Ngôi biệt thự tráng lệ, biểu tượng của lịch sử",
        "publisher": "Donatourist",
        "url": "https://donatourist.com/bach-dinh-ngoi-biet-thu-trang-le-bieu-tuong-cua-lich-su",
        "publishedOn": "2026-02-10",
        "checkedOn": "2026-12-15",
        "scope": "Số 4–6 Trần Phú; giờ 7:00–17:00; giá gửi xe. Bài tự nêu có thể thay đổi."
      },
      {
        "id": "ghienvungtau_bach_dinh_2025",
        "title": "Review Bạch Dinh Vũng Tàu – Biệt thự Pháp cổ giữa lòng phố biển",
        "publisher": "Ghiền Vũng Tàu",
        "url": "https://ghienvungtau.com/bach-dinh-vung-tau/",
        "publishedOn": "2025-05-23",
        "checkedOn": "2026-12-15",
        "scope": "Giờ mở cửa có nghỉ trưa 11:30–13:30 (khác với Donatourist); chỉ là blog."
      },
      {
        "id": "vi_wiki_bach_dinh",
        "title": "Bạch Dinh – Wikipedia tiếng Việt",
        "publisher": "Wikipedia tiếng Việt",
        "url": "https://vi.wikipedia.org/wiki/B%E1%BA%A1ch_Dinh",
        "checkedOn": "2026-12-15",
        "scope": "Lịch sử xây dựng 1898–1902, xếp hạng di tích 4/8/1992, 146 bậc, 3 tầng. Không dùng cho giờ/giá hiện hành."
      },
      {
        "id": "vi_wiki_tuong_chua",
        "title": "Tượng Chúa Kitô Vua (Vũng Tàu) – Wikipedia tiếng Việt",
        "publisher": "Wikipedia tiếng Việt",
        "url": "https://vi.wikipedia.org/wiki/T%C6%B0%E1%BB%A3ng_Ch%C3%BAa_Kit%C3%B4_Vua_(V%C5%A9ng_T%C3%A0u)",
        "checkedOn": "2026-12-15",
        "scope": "Lịch sử khởi công 1972–1974, khánh thành 1/12/1995, tọa độ 10°19′35″B 107°05′02″Đ."
      },
      {
        "id": "vi_wiki_hai_dang",
        "title": "Hải đăng Vũng Tàu – Wikipedia tiếng Việt",
        "publisher": "Wikipedia tiếng Việt",
        "url": "https://vi.wikipedia.org/wiki/H%E1%BA%A3i_%C4%91%C4%83ng_V%C5%A9ng_T%C3%A0u",
        "checkedOn": "2026-12-15",
        "scope": "Khánh thành 15/8/1862; tháp 18 m. Tọa độ trong hộp thông tin ghi sai vị trí nên không dùng."
      },
      {
        "id": "vi_wiki_dinh_thang_tam",
        "title": "Đình thần Thắng Tam – Wikipedia tiếng Việt",
        "publisher": "Wikipedia tiếng Việt",
        "url": "https://vi.wikipedia.org/wiki/%C4%90%C3%ACnh_th%E1%BA%A7n_Th%E1%BA%AFng_Tam",
        "checkedOn": "2026-12-15",
        "scope": "Địa chỉ 77A Hoàng Hoa Thám; xếp hạng 25/3/1991 (QĐ 457); khởi dựng 1820; trùng tu 1965; lễ hội chính."
      },
      {
        "id": "wikidata_hai_dang",
        "title": "Vũng Tàu Lighthouse (Q16480605) – Wikidata",
        "publisher": "Wikidata",
        "url": "https://www.wikidata.org/wiki/Q16480605",
        "checkedOn": "2026-12-15",
        "scope": "Tọa độ hải đăng; tham chiếu ghi nhập từ Wikipedia tiếng Việt, chưa đủ độc lập."
      },
      {
        "id": "wikidata_dinh_thang_tam",
        "title": "Thắng Tam communal house (Q138466306) – Wikidata",
        "publisher": "Wikidata",
        "url": "https://www.wikidata.org/wiki/Q138466306",
        "checkedOn": "2026-12-15",
        "scope": "Tọa độ 10,340239; 107,083051. Không có tham chiếu; dùng cùng OpenStreetMap để đối chiếu."
      },
      {
        "id": "osm_tuong_chua",
        "title": "Christ of Vung Tau – OpenStreetMap (way 235008112)",
        "publisher": "OpenStreetMap",
        "url": "https://www.openstreetmap.org/way/235008112",
        "checkedOn": "2026-12-16",
        "scope": "Tọa độ tham khảo thân tượng 10.3265017, 107.0845208; sử dụng source-backed, không phải lối bắt đầu cầu thang; tọa độ nguồn khác chưa chứng minh độc lập."
      },
      {
        "id": "osm_hai_dang",
        "title": "Vung Tau Lighthouse – OpenStreetMap (way 229301316)",
        "publisher": "OpenStreetMap",
        "url": "https://www.openstreetmap.org/way/229301316",
        "checkedOn": "2026-12-16",
        "scope": "Way hải đăng; tâm hình học 10.3341077, 107.0776554 làm vị trí tham khảo thân tháp. Wikidata/Wikipedia và Apple Maps có thể không độc lập; không phải điểm đỗ xe/lối vào."
      },
      {
        "id": "osm_dinh_thang_tam",
        "title": "Thang Tam communal house – OpenStreetMap (way 221463920)",
        "publisher": "OpenStreetMap",
        "url": "https://www.openstreetmap.org/way/221463920",
        "checkedOn": "2026-12-16",
        "scope": "Way khu đình; tâm hình học 10.3403396, 107.0831087 làm vị trí tham khảo. Wikidata gần đó không có tham chiếu; không phải cổng khách."
      },
      {
        "id": "osm_bach_dinh",
        "title": "Villa Blanche (Bạch Dinh) — OpenStreetMap way 220753354",
        "publisher": "OpenStreetMap",
        "url": "https://www.openstreetmap.org/way/220753354",
        "checkedOn": "2026-12-16",
        "scope": "Tọa độ đại diện hình học công trình (10.3507372, 107.0686418); vị trí tham khảo, không phải cổng/bãi xe; chưa xác minh độc lập."
      },
      {
        "id": "osm_bai_sau_area",
        "title": "Bãi Sau — OpenStreetMap way 234800751",
        "publisher": "OpenStreetMap",
        "url": "https://www.openstreetmap.org/way/234800751",
        "checkedOn": "2026-12-16",
        "scope": "Tọa độ đại diện hình học dải bãi (10.3426751, 107.0959866); không chọn đoạn xuống bãi hoặc lối vào cụ thể."
      },
      {
        "id": "osm_tam_thang_sculpture",
        "title": "Tháp Quảng trường Tam Thắng — OpenStreetMap way 1576620834",
        "publisher": "OpenStreetMap",
        "url": "https://www.openstreetmap.org/way/1576620834",
        "checkedOn": "2026-12-16",
        "scope": "Tọa độ đại diện hình học tác phẩm (10.3454439, 107.0973453); pin tham khảo công trình, không phải điểm tiếp cận quảng trường."
      },
      {
        "id": "osm_bai_truoc_area",
        "title": "Bãi Trước — OpenStreetMap way 220821647",
        "publisher": "OpenStreetMap",
        "url": "https://www.openstreetmap.org/way/220821647",
        "checkedOn": "2026-12-16",
        "scope": "Tọa độ đại diện hình học bờ bãi/vịnh (10.3439165, 107.0740738); không phải lối dạo/cổng cụ thể."
      },
      {
        "id": "osm_mui_nghinh_phong",
        "title": "Mũi Nghinh Phong — OpenStreetMap node 11133773905",
        "publisher": "OpenStreetMap",
        "url": "https://www.openstreetmap.org/node/11133773905",
        "checkedOn": "2026-12-16",
        "scope": "Node địa vật mũi đất (10.3204661, 107.0837210); tham khảo địa hình, không phải Cổng Trời, lối đi hay điểm vào an toàn."
      },
      {
        "id": "google_maps_bach_dinh_2026",
        "title": "Bạch Dinh – Google Maps (kết quả tìm kiếm)",
        "publisher": "Google Maps",
        "url": "https://www.google.com/maps/search/?api=1&query=B%E1%BA%A1ch%20Dinh%2C%20V%C5%A9ng%20T%C3%A0u",
        "checkedOn": "2026-12-15",
        "scope": "Hồ sơ bản đồ ghi giờ khác các nguồn khác; không dùng làm giờ chính thức."
      },
      {
        "id": "google_maps_dinh_thang_tam_2026",
        "title": "Đình Thắng Tam – Google Maps (kết quả tìm kiếm)",
        "publisher": "Google Maps",
        "url": "https://www.google.com/maps/search/?api=1&query=%C4%90%C3%ACnh%20th%E1%BA%A7n%20Th%E1%BA%AFng%20Tam%2C%20V%C5%A9ng%20T%C3%A0u",
        "checkedOn": "2026-12-15",
        "scope": "Hồ sơ bản đồ ghi giờ khác các nguồn khác; không dùng làm giờ chính thức."
      },
      {
        "id": "vinwonders_tuong_chua_2025",
        "title": "Tượng đài Chúa Kito – Điểm đến không thể bỏ qua tại Vũng Tàu",
        "publisher": "VinWonders",
        "url": "https://vinwonders.com/vi/wonderpedia/news/tuong-dai-chua-kito-vung-tau/",
        "publishedOn": "2025-08-05",
        "checkedOn": "2026-12-15",
        "scope": "Chưa xác nhận lại thông tin hiện hành. Chỉ nêu trong ghi chú mâu thuẫn về năm khánh thành; không dùng làm căn cứ giờ/giá."
      },
      {
        "id": "vnguide_tuong_chua",
        "title": "Tượng Chúa Kitô Vua Vũng Tàu – leo Núi Nhỏ ngắm biển từ vai Chúa",
        "publisher": "VnGuide",
        "url": "https://vnguide.vn/entertainment/jesus-christ-statue-vung-tau-11950036",
        "checkedOn": "2026-12-15",
        "scope": "Quy định trang phục, 133 bậc trong tượng, khu leo có thể đóng khi mưa lớn. Ngày đăng không rõ."
      },
      {
        "id": "vutago_tuong_chua_2026",
        "title": "Tượng chúa Kito Vũng Tàu: Kinh nghiệm đi và lưu ý gì?",
        "publisher": "VUTAGO",
        "url": "https://vutago.vn/tuong-chua-kito-vung-tau/",
        "publishedOn": "2026-07-22",
        "checkedOn": "2026-12-15",
        "scope": "Giờ 7:00–17:00 có nghỉ trưa; bỏ giày dép và túi xách bên ngoài. Bài tự nêu có thể thay đổi."
      },
      {
        "id": "vesun_tuong_chua_2026",
        "title": "Chinh Phục Tượng Chúa Kito Vua & Hải Đăng Vũng Tàu 2026",
        "publisher": "Vesun World Vũng Tàu",
        "url": "https://vesunworldvungtau.com/chinh-phuc-tuong-chua-kito-vua-va-ngon-hai-dang-vung-tau/",
        "publishedOn": "2026-01-20",
        "checkedOn": "2026-12-15",
        "scope": "Giờ 7:00–11:30 và 13:30–17:00; bỏ giày và nón khi vào trong tượng."
      },
      {
        "id": "vungtau_travel_hai_dang_2026",
        "title": "Hải Đăng Vũng Tàu: Tham Quan, Check-In & Kinh Nghiệm A-Z",
        "publisher": "vungtau.travel",
        "url": "https://vungtau.travel/dia-diem-du-lich/hai-dang",
        "publishedOn": "2026-05-19",
        "checkedOn": "2026-12-15",
        "scope": "Địa chỉ 40 Hải Đăng; khuôn viên 7:00–22:00; tháp 7:30–17:00; miễn phí vào cổng; đường dốc và cua gắt."
      },
      {
        "id": "intour_hai_dang_2026",
        "title": "Hải Đăng Vũng Tàu: Kinh Nghiệm Du Lịch, Đường Đi & Lưu Ý Tham Quan",
        "publisher": "INTOUR",
        "url": "https://intour.com.vn/cam-nang-du-lich/hai-dang-vung-tau.html",
        "publishedOn": "2026-01-06",
        "checkedOn": "2026-12-15",
        "scope": "Nguồn mô tả lịch sử, kiến trúc và 55 bậc xoắn ốc. Phí gửi xe và giờ mở cửa chưa được xác nhận."
      },
      {
        "id": "lalago_dinh_thang_tam_2025",
        "title": "Viếng Đình Thần Thắng Tam Vũng Tàu: Cầu bình an, tài lộc cho năm mới",
        "publisher": "Lalago",
        "url": "https://lalago.vn/dinh-than-thang-tam/",
        "publishedOn": "2025-05-12",
        "checkedOn": "2026-12-15",
        "scope": "Địa chỉ 77A Hoàng Hoa Thám; giờ 7:00–11:30 và 13:30–17:00; miễn phí; quy định chụp ảnh."
      },
      {
        "id": "crystalbay_dinh_2024",
        "title": "Đình thần Thắng Tam (Vũng Tàu): Hơn cả một điểm đến tâm linh",
        "publisher": "Crystal Bay",
        "url": "https://crystalbay.com/dinh-than-thang-tam-vung-tau-hon-ca-mot-diem-den-tam-linh-n51215.html",
        "publishedOn": "2024-09-13",
        "checkedOn": "2026-12-15",
        "scope": "Giờ 7:00–11:30 và 13:30–17:00; lễ hội Nghinh Ông 16–18 tháng 8 âm lịch; quy định trang phục và chụp ảnh."
      },
      {
        "id": "crystalbay_top10_2024",
        "title": "Top 10 điểm đến tâm linh nổi tiếng ở thành phố Vũng Tàu",
        "publisher": "Crystal Bay",
        "url": "https://crystalbay.com/top-10-diem-den-tam-linh-noi-tieng-o-thanh-pho-vung-tau-n51007.html",
        "publishedOn": "2024-08-27",
        "checkedOn": "2026-12-15",
        "scope": "Chưa xác nhận lại thông tin hiện hành. Ghi giờ 6:00–18:00 và địa chỉ số 3 Hoàng Hoa Thám, khác các nguồn khác; chỉ dùng để ghi nhận mâu thuẫn."
      },
      {
        "id": "nq_29_2026_hdnd",
        "title": "Nghị quyết 29/2026/NQ-HĐND quy định phí tham quan di tích lịch sử và các bảo tàng do Sở Văn hóa và Thể thao TP. Hồ Chí Minh quản lý (PDF, Công báo 303+304)",
        "publisher": "HĐND TP. Hồ Chí Minh",
        "url": "https://tphcm.cdnchinhphu.vn/document/2026/10/8/292026nq-hdnd-17914300272591444856588.pdf#page=2",
        "publishedOn": "2026-08-27",
        "checkedOn": "2026-12-16",
        "scope": "Văn bản gốc (Công báo TP.HCM số 303+304, 01/10/2026). Điều 2.2: Bạch Dinh 30.000 đồng/người/lượt. Điều 3.1: miễn cho trẻ em; học sinh, sinh viên; người khuyết tật đặc biệt nặng; hộ nghèo và hộ cận nghèo. Điều 3.2: giảm 50% cho các nhóm đủ điều kiện, gồm người có công, người cao tuổi và người khuyết tật. Điều 6.1: hiệu lực từ 01/10/2026. Phí này không gồm gửi xe."
      },
      {
        "id": "nq_29_2026_trang_van_ban",
        "title": "Văn bản số 29/2026/NQ-HĐND – Cổng văn bản điều hành TP. Hồ Chí Minh",
        "publisher": "Văn phòng UBND TP. Hồ Chí Minh",
        "url": "https://tphcm.chinhphu.vn/van-ban-dieu-hanh/5285.htm",
        "publishedOn": "2026-08-27",
        "checkedOn": "2026-12-15",
        "scope": "Xác nhận số ký hiệu, ngày ban hành 27/08/2026 và ngày có hiệu lực 01/10/2026."
      },
      {
        "id": "baovanhoa_thuy_van_2025",
        "title": "Tháp Tam Thắng chính thức mở cửa, đánh thức không gian biển Thùy Vân",
        "publisher": "Báo Văn Hóa",
        "url": "https://baovanhoa.vn/du-lich/thap-tam-thang-chinh-thuc-mo-cua-danh-thuc-khong-gian-bien-thuy-van-190046.html",
        "checkedOn": "2026-12-15",
        "scope": "Khánh thành dự án chỉnh trang Thùy Vân ngày 19/12/2025."
      },
      {
        "id": "baovanhoa_tam_thang_quoc_khanh",
        "title": "Tháp Tam Thắng Vũng Tàu: những cột trụ hướng ra biển",
        "publisher": "Báo Văn Hóa",
        "url": "https://baovanhoa.vn/thap-tam-thang-vung-tau-ky-luc-than-toc-trong-75-ngay-165344.html",
        "checkedOn": "2026-12-15",
        "scope": "Mốc khánh thành quảng trường ngày 2/9/2025 và kiến trúc 143 trụ."
      },
      {
        "id": "ttbc_hcm_bai_truoc_2026",
        "title": "Vũng Tàu chỉnh trang công viên Bãi Trước",
        "publisher": "Trung tâm Báo chí TP.HCM",
        "url": "https://ttbc-hcm.gov.vn/vung-tau-chinh-trang-cong-vien-bai-truoc-lam-moi-quang-truong-trung-tam-1022650.html",
        "checkedOn": "2026-12-15",
        "scope": "Kế hoạch chỉnh trang, dự kiến đưa công viên vào phục vụ từ 1/1/2027."
      },
      {
        "id": "kitovungtau_lich_su",
        "title": "Lịch sử hình thành, phát triển",
        "publisher": "Trung tâm Hành hương Chúa Kitô Vua",
        "url": "https://kitovungtau.com/page/lich-su-hinh-thanh-phat-trien.html",
        "checkedOn": "2026-12-15",
        "scope": "Trang chính thức của đơn vị quản lý về quá trình khởi công và làm phép khánh thành tượng."
      },
      {
        "id": "kitovungtau_noi_quy",
        "title": "Nội quy Khách tham quan – Trung tâm Hành hương Chúa Kitô Vua",
        "publisher": "Trung tâm Hành hương Chúa Kitô Vua",
        "url": "https://kitovungtau.com/page/noi-quy-khach-tham-quan.html",
        "checkedOn": "2026-12-15",
        "scope": "Trang phục lịch sự, kín đáo; có hướng dẫn trang phục vào tượng; có nút Chỉ Đường đến tượng. Trang không ghi giờ tham quan; lịch Thánh lễ và chầu không dùng để suy giờ."
      },
      {
        "id": "bai_sau_noi_quy_2024",
        "title": "Tắm biển mùa hè, du khách cần lưu ý gì? (Trung tâm quản lý và hỗ trợ khách du lịch TP Vũng Tàu)",
        "publisher": "Báo Bà Rịa–Vũng Tàu",
        "url": "https://baobariavungtau.com.vn/du-lich/202405/tam-bien-mua-he-du-khach-can-luu-y-gi-1010078/index.htm",
        "checkedOn": "2026-12-15",
        "scope": "Ngày đăng 10/5/2024. Nêu ao xoáy, dòng rip ở Bãi Sau và nội quy niêm yết (không tắm sau 17h, không tắm gần cờ đen). Không dùng làm cảnh báo hiện hành."
      },
      {
        "id": "sggp_phuong_vung_tau_cuu_ho_2026",
        "title": "Phường Vũng Tàu: Cứu 9 du khách tắm biển bị lọt ao xoáy, sóng đánh xa bờ",
        "publisher": "Báo Sài Gòn Giải Phóng",
        "url": "https://www.sggp.org.vn/phuong-vung-tau-cuu-9-du-khach-tam-bien-bi-lot-ao-xoay-song-danh-xa-bo-post831958.html",
        "checkedOn": "2026-12-15",
        "scope": "Ngày 4/1/2026, báo cáo của Trung tâm Văn hóa – Thể thao và Du lịch phường Vũng Tàu: cứu hộ trực tại bãi, cắm cờ hiệu ở ao xoáy. Phản ánh dịp Tết dương lịch 2026."
      },
      {
        "id": "sggp_bai_truoc_ghe_ve_2026",
        "title": "Rộn ràng mùa cá trích trái vụ ở biển Vũng Tàu",
        "publisher": "Báo Sài Gòn Giải Phóng",
        "url": "https://www.sggp.org.vn/ron-rang-mua-ca-trich-trai-vu-o-bien-vung-tau-post881565.html",
        "publishedOn": "2026-11-13",
        "checkedOn": "2026-12-22",
        "scope": "Phóng sự tại vùng biển Bãi Trước: ghe nhỏ ra khơi khoảng 4–5 giờ, về bờ khoảng 6 giờ, ngư dân kéo lưới và gỡ cá rồi đưa ra chợ trong mùa cá trích trái vụ tháng 11/2026. Nguồn mô tả hoạt động tự phát theo ngày/mùa, không phải lịch cố định cho khách."
      },
      {
        "id": "dantri_bai_truoc_2026",
        "title": "Vũng Tàu đầu tư hàng chục tỷ đồng nâng cấp các công viên",
        "publisher": "Báo Dân trí",
        "url": "https://dantri.com.vn/thoi-su/vung-tau-dau-tu-hang-chuc-ty-dong-nang-cap-cac-cong-vien-20261105133447713.htm",
        "checkedOn": "2026-12-15",
        "scope": "Ngày 5/11/2026: UBND phường Vũng Tàu phê duyệt chỉnh trang đô thị 2026 (4 địa điểm, 31,8 tỷ đồng); Công viên Bãi Trước khoảng 12,3 tỷ đồng, thực hiện 2026–2027."
      },
      {
        "id": "sodl_nghinh_phong_2024",
        "title": "Vũng Tàu: Khu 'Đất vàng' Mũi Nghinh Phong được quy hoạch khu du lịch chất lượng cao",
        "publisher": "Sở Du lịch Bà Rịa–Vũng Tàu (trang thông tin)",
        "url": "https://sodl.baria-vungtau.gov.vn/article?item=3bffbeb6b66ef467600009a51d38565d",
        "checkedOn": "2026-12-15",
        "scope": "Đăng 21/8/2024: đồ án quy hoạch 1/500 khu Mũi Nghinh Phong, khoảng 13,8 ha, tối đa 10 tầng; giữ tầm nhìn tới Bãi Sau, Núi Nhỏ và tượng Chúa. Đây là quy hoạch, không phải thông báo khởi công."
      },
      {
        "id": "thoibaotaichinh_nghinh_phong_2024",
        "title": "Mũi Nghinh Phong được quy hoạch thành tổ hợp du lịch và nghỉ dưỡng cao cấp",
        "publisher": "Thời báo Tài chính Việt Nam",
        "url": "https://thoibaotaichinhvietnam.vn/ba-ria-vung-tau-mui-nghinh-phong-duoc-quy-hoach-thanh-to-hop-du-lich-va-nghi-duong-cao-cap-157760.html",
        "checkedOn": "2026-12-15",
        "scope": "Ngày 22/8/2024: quyết định phê duyệt đồ án ngày 5/8/2024; tối đa khoảng 3.000 người du khách và phục vụ; dự kiến đấu giá quyền sử dụng đất."
      },
      {
        "id": "sggp_nghinh_phong_2025",
        "title": "Phường Vũng Tàu: Doanh thu du lịch 11 tháng đạt 5.825 tỷ đồng",
        "publisher": "Báo Sài Gòn Giải Phóng",
        "url": "https://www.sggp.org.vn/phuong-vung-tau-doanh-thu-du-lich-11-thang-dat-5825-ty-dong-post826535.html",
        "checkedOn": "2026-12-15",
        "scope": "Ngày 2/12/2025: UBND phường cho biết đang rà soát điều chỉnh quy hoạch khu đất Mũi Nghinh Phong. Bài không khẳng định khởi công."
      },
      {
        "id": "vnexpress_nghinh_phong_2023",
        "title": "Đổ xô đến mũi Nghinh Phong đón bình minh",
        "publisher": "VnExpress",
        "url": "https://vnexpress.net/do-xo-den-mui-nghinh-phong-don-binh-minh-4674887.html",
        "checkedOn": "2026-12-15",
        "scope": "Ngày 21/12/2023: Trung tâm quản lý khách du lịch TP Vũng Tàu cho biết mũi là điểm tự phát, chưa có kế hoạch cụ thể. Tình trạng 2023; cần kiểm tra tại chỗ."
      },
      {
        "id": "baotangbrvt_hai_dang",
        "title": "Lịch sử cột Hải đăng Vũng Tàu",
        "publisher": "Bảo tàng – Thư viện tỉnh Bà Rịa–Vũng Tàu",
        "url": "https://www.baotangbrvt.org.vn/lich-su-cot-hai-dang-vung-tau/",
        "checkedOn": "2026-12-15",
        "scope": "Lịch sử xây dựng từ năm 1862 (đặt viên đá đầu tiên 25/3/1862). Bài không nêu rõ năm dời lên vị trí hiện nay; nguồn khác ghi 1910 hoặc 1913."
      },
      {
        "id": "baotangbrvt_dinh_thang_tam",
        "title": "Khu Di tích Lịch sử Văn hóa Đình Thắng Tam Vũng Tàu",
        "publisher": "Bảo tàng – Thư viện tỉnh Bà Rịa–Vũng Tàu",
        "url": "https://www.baotangbrvt.org.vn/khu-di-tich-lich-su-van-hoa-dinh-thang-tam-vung-tau/",
        "checkedOn": "2026-12-15",
        "scope": "Trang 2020: cụm đình, Lăng Ông Nam Hải (1824), Miếu Bà Ngũ Hành (1832); xếp hạng quốc gia năm 1991; cốt cá Ông khoảng 18 m; lễ hội theo âm lịch."
      },
      {
        "id": "baotangbrvt_gio_mo_cua",
        "title": "Bảo Tàng Tỉnh Bà Rịa - Vũng Tàu (trang giờ mở cửa)",
        "publisher": "Bảo tàng – Thư viện tỉnh Bà Rịa–Vũng Tàu",
        "url": "https://baotangbrvt.org.vn/index.php?Action=view&Itemid=272&Module=Content&id=163",
        "checkedOn": "2026-12-15",
        "scope": "Trang cũ (2020) ghi 8:00–17:00 từ thứ 3 đến Chủ nhật. Không ghi rõ áp dụng cho Bạch Dinh; chỉ dùng để đối chiếu."
      },
      {
        "id": "brvt_portal_bach_dinh",
        "title": "Bạch Dinh",
        "publisher": "Cổng thông tin điện tử tỉnh Bà Rịa–Vũng Tàu",
        "url": "https://baria-vungtau.gov.vn/sphere/baria/vungtau/page/print.cpx?uuid=5b28ae6052568924f5613131",
        "checkedOn": "2026-12-15",
        "scope": "Trang mô tả di tích (cũ): kiến trúc, kích thước, 146 bậc đi bộ; giam lỏng vua Thành Thái; từ 1991 một phần làm bảo tàng. Không ghi giờ hay giá."
      },
      {
        "id": "baotintuc_nq29_2026",
        "title": "TP Hồ Chí Minh thông qua giá vé tham quan bảo tàng, di tích cao nhất 60.000 đồng",
        "publisher": "Báo Tin tức",
        "url": "https://baotintuc.vn/tp-ho-chi-minh-thong-qua-gia-ve-tham-quan-bao-tang-di-tich-cao-nhat-60000-dong-post1034695.html",
        "checkedOn": "2026-12-15",
        "scope": "Báo chí: tóm tắt kỳ họp HĐND ngày 27/8/2026 (không phải văn bản gốc). Bạch Dinh 30.000 đồng/người/lượt; nhóm miễn và giảm chỉ ở mức tóm tắt. Đối chiếu với văn bản gốc tại nq_29_2026_hdnd."
      },
      {
        "id": "cdt_nha_lon_long_son",
        "title": "Nhà Lớn Long Sơn — Kho dữ liệu Văn hóa số Quốc gia",
        "publisher": "cdt.gov.vn",
        "url": "https://cdt.gov.vn/data/nha-lon-long-son",
        "checkedOn": "2026-12-20",
        "scope": "Hồ sơ di tích: quần thể, giai đoạn khởi dựng và hiện trạng sử dụng."
      },
      {
        "id": "hcm_portal_nha_lon_long_son",
        "title": "Nhà Lớn Long Sơn — Cổng du lịch TP. Hồ Chí Minh",
        "publisher": "hello.hochiminhcity.gov.vn",
        "url": "https://hello.hochiminhcity.gov.vn/vi/discover/nha-lon-long-son",
        "checkedOn": "2026-12-20",
        "scope": "Khu vực và lịch sử; không dùng để khẳng định giờ mở cửa."
      },
      {
        "id": "visitvungtau_nha_lon_long_son",
        "title": "Nhà Lớn Long Sơn — Cổng du lịch Vũng Tàu",
        "publisher": "visitvungtau.travel",
        "url": "https://visitvungtau.travel/vi/nha-lon-long-son-4344",
        "checkedOn": "2026-12-20",
        "scope": "Bối cảnh di sản; không sao chép lịch/giờ khi nguồn chưa đồng nhất."
      },
      {
        "id": "osm_nha_lon_long_son",
        "title": "Nhà Lớn Long Sơn — OpenStreetMap way 614449966",
        "publisher": "OpenStreetMap",
        "url": "https://www.openstreetmap.org/way/614449966",
        "checkedOn": "2026-12-20",
        "scope": "Tọa độ đại diện hình học quần thể theo nguồn trong gói của Dot; không phải cổng hay lối vào khu thờ tự."
      },
      {
        "id": "commons_nha_lon_long_son",
        "title": "Đền Ông Trần — Wikimedia Commons",
        "publisher": "Wikimedia Commons",
        "url": "https://commons.wikimedia.org/wiki/File:%C4%90%E1%BB%81n_%C3%94ng_Tr%E1%BA%A7n.jpg",
        "checkedOn": "2026-12-20",
        "scope": "Hồ sơ ảnh: tác giả Bùi Thụy Đào Nguyên, chụp 2013-08-18, giấy phép CC BY-SA 3.0."
      },
      {
        "id": "homaypark_ve_2026",
        "title": "Hồ Mây Park — bảng vé 2026",
        "publisher": "homaypark.com",
        "url": "https://homaypark.com/ve-ho-may-park/",
        "checkedOn": "2026-12-20",
        "scope": "Đơn vị vận hành: khung giờ và các loại vé; giá niêm yết khác dữ liệu tổng hợp. Chưa mua thử vé."
      },
      {
        "id": "homaypark_tron_goi",
        "title": "Hồ Mây Park — vé tham quan vui chơi trọn gói",
        "publisher": "homaypark.com",
        "url": "https://homaypark.com/san-pham/ve-tham-quan-vui-choi-tron-goi-ho-may-park/",
        "checkedOn": "2026-12-20",
        "scope": "Đơn vị vận hành: giờ, điều kiện chiều cao, lịch và khuyến mãi; chưa mua thử vé."
      },
      {
        "id": "hcm_portal_ho_may_park",
        "title": "Hồ Mây Park — Cổng du lịch TP. Hồ Chí Minh",
        "publisher": "hello.hochiminhcity.gov.vn",
        "url": "https://hello.hochiminhcity.gov.vn/vi/discover/ho-may-park",
        "checkedOn": "2026-12-20",
        "scope": "Địa chỉ, trục cáp treo và loại hình khu du lịch."
      },
      {
        "id": "osm_ho_may_park",
        "title": "Hồ Mây Park — OpenStreetMap node 7403730668",
        "publisher": "OpenStreetMap",
        "url": "https://www.openstreetmap.org/node/7403730668",
        "checkedOn": "2026-12-20",
        "scope": "Đại diện công viên trên Núi Lớn; không phải ga cáp treo dưới chân núi, không dùng để dẫn xe tới."
      },
      {
        "id": "commons_ho_may_park",
        "title": "Cable cars to Cloud Lake Theme Park in Vung Tau — Wikimedia Commons",
        "publisher": "Wikimedia Commons",
        "url": "https://commons.wikimedia.org/wiki/File:Cable_cars_to_Cloud_Lake_Theme_Park_in_Vung_Tau.jpg",
        "checkedOn": "2026-12-20",
        "scope": "Hồ sơ ảnh: tác giả Phó Nháy, chụp 2011-08-19, PD-user; ảnh tư liệu tuyến cáp treo, không phải hiện trạng thiết bị."
      },
      {
        "id": "visitvungtau_thich_ca_phat_dai",
        "title": "Thích Ca Phật Đài — Cổng du lịch Vũng Tàu",
        "publisher": "visitvungtau.travel",
        "url": "https://visitvungtau.travel/vi/thich-ca-phat-dai-4358",
        "checkedOn": "2026-12-20",
        "scope": "Năm xây dựng/khánh thành, bối cảnh kiến trúc và vị trí; không công bố giờ mở cửa rõ."
      },
      {
        "id": "osm_thich_ca_phat_dai",
        "title": "Thiền Lâm Tự — OpenStreetMap way 270569236",
        "publisher": "OpenStreetMap",
        "url": "https://www.openstreetmap.org/way/270569236",
        "checkedOn": "2026-12-20",
        "scope": "Vị trí tham khảo khu vực chùa trong quần thể; không xác nhận cổng hay lối vào."
      },
      {
        "id": "commons_thich_ca_phat_dai",
        "title": "Chùa Thiền Lâm Tự (cổng vào Thích Ca Phật Đài), 2014 — Wikimedia Commons",
        "publisher": "Wikimedia Commons",
        "url": "https://commons.wikimedia.org/wiki/File:Ch%C3%B9a_Thi%E1%BB%81n_L%C3%A2m_T%E1%BB%B1_%28c%E1%BB%95ng_v%C3%A0o_Th%C3%ADch_Ca_Ph%E1%BA%ADt_%C4%90%C3%A0i%29%2C_V%C5%A9ng_T%C3%A0u%2C_ng%C3%A0y_19_th%C3%A1ng_5_n%C4%83m_2014_%281%29.jpg",
        "checkedOn": "2026-12-20",
        "scope": "Hồ sơ ảnh: tác giả Phương Huy, chụp 2014-05-19, CC BY-SA 4.0; ảnh cổng có băng rôn lễ Phật đản 2014, không phải sự kiện hiện tại."
      }
,
      {
        "id": "visitvungtau_bao_tang_brvt",
        "title": "Bảo tàng Bà Rịa – Vũng Tàu — Cổng du lịch Vũng Tàu",
        "publisher": "visitvungtau.travel",
        "url": "https://visitvungtau.travel/vi/bao-tang-vung-tau-4338",
        "checkedOn": "2026-12-20",
        "scope": "Địa chỉ, thời điểm khánh thành 11/07/2020 và chủ đề trưng bày."
      },
      {
        "id": "baotangbrvt_lien_he",
        "title": "Bảo tàng Bà Rịa – Vũng Tàu — Liên hệ",
        "publisher": "baotangbrvt.org.vn",
        "url": "https://www.baotangbrvt.org.vn/lien-he/",
        "checkedOn": "2026-12-20",
        "scope": "Địa chỉ số 4 Trần Phú của đơn vị quản lý."
      },
      {
        "id": "baotangbrvt_gio_mo_cua_2026",
        "title": "Bảo tàng Bà Rịa – Vũng Tàu — Giờ mở cửa",
        "publisher": "baotangbrvt.org.vn",
        "url": "https://baotangbrvt.org.vn/gio-mo-cua/",
        "checkedOn": "2026-12-20",
        "scope": "Trang giờ mở cửa của bảo tàng; chưa đối chiếu được lịch hiện hành nên không đặt giờ cố định."
      },
      {
        "id": "osm_bao_tang_brvt",
        "title": "Bảo tàng Bà Rịa – Vũng Tàu — OpenStreetMap way 580493869",
        "publisher": "OpenStreetMap",
        "url": "https://www.openstreetmap.org/way/580493869",
        "checkedOn": "2026-12-20",
        "scope": "Tâm tòa nhà bảo tàng; chỉ pin tham khảo, không phải cổng hay lối vào."
      },
      {
        "id": "commons_bao_tang_brvt",
        "title": "Ba Ria - Vung Tau museum 030324.jpg — Wikimedia Commons",
        "publisher": "Wikimedia Commons",
        "url": "https://commons.wikimedia.org/wiki/File:Ba_Ria_-_Vung_Tau_museum_030324.jpg",
        "checkedOn": "2026-12-20",
        "scope": "Hồ sơ ảnh: tác giả Xuanphuocle, chụp 2024-03-03, giấy phép CC0 1.0."
      },
      {
        "id": "nongthon_xom_chai_long_son",
        "title": "Xóm chài Long Sơn và làng nghề mức một nắng Phước Tỉnh — mô hình du lịch nông nghiệp ven biển",
        "publisher": "nongthon.vietnamtourism.gov.vn",
        "url": "https://nongthon.vietnamtourism.gov.vn/xom-chai-long-son-va-lang-nghe-muc-mot-nang-phuoc-tinh-mo-hinh-du-lich-nong-nghiep-nong-thon-tieu-bieu-vung-ven-bien-vung-tau/",
        "checkedOn": "2026-12-20",
        "scope": "Nghề nuôi hàu, sò, cá trên vùng nước lợ và các mô hình tham quan, ẩm thực nhà bè ở Long Sơn."
      },
      {
        "id": "langbelongson_cha_va",
        "title": "Làng bè Long Sơn — Chà vá",
        "publisher": "langbelongson.com",
        "url": "https://langbelongson.com/cha-va",
        "checkedOn": "2026-12-20",
        "scope": "Ví dụ một đơn vị tiếp khách tại khu vực; không mặc định đại diện toàn vùng."
      },
      {
        "id": "commons_xom_chai_long_son",
        "title": "Bè cá Long Sơn.jpg — Wikimedia Commons",
        "publisher": "Wikimedia Commons",
        "url": "https://commons.wikimedia.org/wiki/File:B%C3%A8_c%C3%A1_Long_S%C6%A1n.jpg",
        "checkedOn": "2026-12-20",
        "scope": "Hồ sơ ảnh: tác giả Bùi Thụy Đào Nguyên, chụp 2013-08-18, giấy phép CC BY-SA 3.0."
      },
      {
        "id": "visitvungtau_hon_ba",
        "title": "Hòn Bà Vũng Tàu — Cổng du lịch Vũng Tàu",
        "publisher": "visitvungtau.travel",
        "url": "https://visitvungtau.travel/vi/hon-ba-vung-tau-4290",
        "checkedOn": "2026-12-20",
        "scope": "Vị trí đảo ngoài Bãi Sau, miếu trên đảo và cảnh quan bờ đá."
      },
      {
        "id": "hcm_portal_mieu_hon_ba",
        "title": "Miếu Hòn Bà — Cổng du lịch TP. Hồ Chí Minh",
        "publisher": "hello.hochiminhcity.gov.vn",
        "url": "https://hello.hochiminhcity.gov.vn/vi/discover/mieu-hon-ba",
        "checkedOn": "2026-12-20",
        "scope": "Tín ngưỡng biển gắn với miếu trên đảo."
      },
      {
        "id": "visitvungtau_thuy_trieu_hon_ba",
        "title": "Lịch nước rút Hòn Bà — thời điểm an toàn và lưu ý",
        "publisher": "visitvungtau.travel",
        "url": "https://visitvungtau.travel/vi/lich-nuoc-rut-hon-ba-vung-tau-thoi-diem-an-toan-va-luu-y-18551",
        "checkedOn": "2026-12-20",
        "scope": "Điều kiện đi ra đảo phụ thuộc thủy triều; cần xem cảnh báo và chỉ đi khi được phép."
      },
      {
        "id": "osm_hon_ba",
        "title": "Hòn Bà — OpenStreetMap way 121194575",
        "publisher": "OpenStreetMap",
        "url": "https://www.openstreetmap.org/way/121194575",
        "checkedOn": "2026-12-20",
        "scope": "Đại diện hình học đảo; không phải điểm xuất phát hay lối đi bộ."
      },
      {
        "id": "commons_hon_ba",
        "title": "Vung Tau Hon Ba.JPG — Wikimedia Commons",
        "publisher": "Wikimedia Commons",
        "url": "https://commons.wikimedia.org/wiki/File:Vung_Tau_Hon_Ba.JPG",
        "checkedOn": "2026-12-20",
        "scope": "Hồ sơ ảnh: tác giả BrightRaven, chụp 2012-08-29, giấy phép CC BY 3.0."
      },
      {
        "id": "osm_cho_xom_luoi",
        "title": "Chợ Xóm Lưới — OpenStreetMap node 2649575440",
        "publisher": "OpenStreetMap",
        "url": "https://www.openstreetmap.org/node/2649575440",
        "checkedOn": "2026-12-18",
        "scope": "Vị trí khu chợ (amenity=marketplace); © OpenStreetMap contributors; chỉ để nhận biết khu chợ, không phải cổng hay quầy cụ thể."
      },
      {
        "id": "hcm_cho_xom_luoi",
        "title": "Chợ hải sản Xóm Lưới — Cổng du lịch TP. Hồ Chí Minh",
        "publisher": "hello.hochiminhcity.gov.vn",
        "url": "https://hello.hochiminhcity.gov.vn/vi/discover/cho-hai-san-xom-luoi",
        "checkedOn": "2026-12-18",
        "scope": "Vị trí khu chợ trong nội đô, việc mua và chế biến hải sản tại chợ; trang có ảnh thực địa dùng làm ảnh tham chiếu."
      },
      {
        "id": "hdnd_cho_xom_luoi",
        "title": "Phó Chủ tịch HĐND TP.HCM kiểm tra an toàn thực phẩm chợ Xóm Lưới",
        "publisher": "hdnd.hochiminhcity.gov.vn",
        "url": "https://hdnd.hochiminhcity.gov.vn/tin-tuc/tin-tong-hop/pho-chu-tich-hdnd-tp-hcm-huynh-thanh-nhan-kiem-tra-an-toan-thuc-pham-cho-xom-luoi",
        "checkedOn": "2026-12-18",
        "scope": "Ghi nhận chợ đang hoạt động và được kiểm tra an toàn thực phẩm ngày 11/08/2026; không thay cho kiểm tra tại chỗ."
      },
      {
        "id": "tuoitre_cho_xom_luoi",
        "title": "Muốn ăn hải sản Vũng Tàu nướng theo mùi khói bếp, vào chợ Xóm Lưới",
        "publisher": "tuoitre.vn",
        "url": "https://tuoitre.vn/muon-an-hai-san-vung-tau-nuong-theo-mui-khoi-bep-vao-cho-xom-luoi-202507241556153.htm",
        "checkedOn": "2026-12-18",
        "scope": "Cách người bán nhận hấp, nướng hải sản tại chợ."
      },
      {
        "id": "youtube_phangiap_xom_luoi",
        "title": "Du Lịch Tự Túc Mua Hải Sản Chợ Xóm Lưới Và Chế Biến Tại Chổ Day 2 — Phan Giap, 14/08/2019",
        "publisher": "YouTube",
        "url": "https://www.youtube.com/watch?v=PSYwIjt6yFg",
        "checkedOn": "2026-12-18",
        "scope": "Video gắn giấy phép Creative Commons – Ghi công (CC BY 4.0); nguồn khung hình minh hoạ, không phải ảnh chụp cho trang này."
      },
      {
        "id": "sunworld_vung_tau",
        "title": "Sun World Vũng Tàu — trang nhà vận hành",
        "publisher": "sunworld.vn",
        "url": "https://sunworld.vn/vi/vung-tau",
        "checkedOn": "2026-12-18",
        "scope": "Tên, vị trí trong khu Blanca City và cặp toạ độ POI của công viên nước trên bản đồ nhúng."
      },
      {
        "id": "sunworld_chi_dan",
        "title": "Chỉ dẫn chi tiết đến Sun World Vũng Tàu từ mọi hướng",
        "publisher": "sunworld.vn",
        "url": "https://sunworld.vn/vi/vung-tau/tin-tuc-sunworld/chi-dan-chi-tiet-den-sun-world-vung-tau-tu-moi-danh-thang-16655",
        "checkedOn": "2026-12-18",
        "scope": "Đường vào khu đô thị Blanca City trên đường 3 Tháng 2."
      },
      {
        "id": "sungroup_khai_truong_2026",
        "title": "Công viên đạt kỷ lục thế giới của Sun Group chính thức khai trương tại Vũng Tàu",
        "publisher": "sungroup.com.vn",
        "url": "https://sungroup.com.vn/tin-tuc/cong-vien-dat-ky-luc-the-gioi-cua-sun-group-chinh-thuc-khai-truong-tai-vung-tau-9751",
        "checkedOn": "2026-12-18",
        "scope": "Ngày khai trương 12/02/2026, quy mô khu công viên nước và bộ ảnh do Sun Group công bố (dùng làm ảnh tham chiếu)."
      },
      {
        "id": "sunworld_lich_van_hanh_2026",
        "title": "Lịch vận hành chính thức công viên nước Sun World Vũng Tàu từ ngày 19/10/2026",
        "publisher": "sunworld.vn",
        "url": "https://sunworld.vn/vi/vung-tau/tin-tuc-sunworld/lich-van-hanh-chinh-thuc-cong-vien-nuoc-sun-world-vung-tau-tu-ngay-19-10-2026-32937",
        "checkedOn": "2026-12-18",
        "scope": "Mốc công bố lịch vận hành chính thức; giờ và giá vẫn phải kiểm tra lại trước khi đi."
      },
      {
        "id": "youtube_dongta_aqua_26112026",
        "title": "Khám phá Aqua Adventure Vũng Tàu — Dong-Ta, 26/11/2026",
        "publisher": "YouTube",
        "url": "https://www.youtube.com/watch?v=0Q6w6V1DTuo",
        "checkedOn": "2026-12-18",
        "scope": "Video gắn giấy phép Creative Commons – Ghi công (CC BY 4.0); nguồn khung hình chính, không phải ảnh quảng cáo."
      },
      {
        "id": "youtube_dongta_aqua_23082026",
        "title": "Review Aqua Adventure Blanca City Vũng Tàu — Dong-Ta, 23/08/2026",
        "publisher": "YouTube",
        "url": "https://www.youtube.com/watch?v=9O4oc5HyUls",
        "checkedOn": "2026-12-18",
        "scope": "Video gắn giấy phép Creative Commons – Ghi công (CC BY 4.0); nguồn hai khung hình phụ."
      }
    ]
  };

  function buildGoogleMapsUrl(place, sourceRecords = VUNG_TAU_DATA.sources) {
    if (!place || !Array.isArray(sourceRecords)) return null;
    const knownSources = new Map(sourceRecords.map((source) => [source.id, source]));
    const candidates = [place.accessPoint?.coordinates, place.location?.coordinates];
    for (const [candidateIndex, point] of candidates.entries()) {
      if (candidateIndex === 0 && (!place.accessPoint || typeof place.accessPoint.label !== 'string' || !place.accessPoint.label.trim())) continue;
      if (!point || point.verification?.status !== 'verified') continue;
      if (!Number.isFinite(point.latitude) || !Number.isFinite(point.longitude)) continue;
      if (point.latitude < VUNG_TAU_COORDINATE_BOUNDS.minLat || point.latitude > VUNG_TAU_COORDINATE_BOUNDS.maxLat || point.longitude < VUNG_TAU_COORDINATE_BOUNDS.minLng || point.longitude > VUNG_TAU_COORDINATE_BOUNDS.maxLng) continue;
      if (!VUNG_TAU_POINT_TYPES.includes(point.pointType) || !isIsoCalendarDate(point.verifiedOn) || !isIsoCalendarDate(point.verification.checkedOn) || point.verifiedOn !== point.verification.checkedOn) continue;
      if (candidateIndex === 0 && !['entrance', 'public_access'].includes(point.pointType)) continue;
      if (candidateIndex === 1 && point.pointType !== 'attraction') continue;
      if (!Array.isArray(point.sourceIds) || new Set(point.sourceIds).size < 2) continue;
      const sources = point.sourceIds.map((id) => knownSources.get(id));
      if (sources.some((source) => !source || !source.url || typeof source.publisher !== 'string' || !source.publisher.trim() || !isIsoCalendarDate(source.checkedOn))) continue;
      const publishers = new Set(sources.map((source) => source.publisher.trim().toLocaleLowerCase()));
      if (publishers.size < 2) continue;
      return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${point.latitude},${point.longitude}`)}`;
    }
    return null;
  }

  // Liên kết chỉ đường do nguồn đặt (điểm đến theo tên); không phải tọa độ đã xác minh.
  function buildGoogleMapsDirectionsUrl(place, sourceRecords = VUNG_TAU_DATA.sources) {
    const directions = place && place.mapsDirections;
    if (!directions || typeof directions.url !== 'string' || !/^https:\/\/www\.google\.com\/maps\/dir\/\?api=1&destination=[^&\s]+$/.test(directions.url)) return null;
    if (typeof directions.hint !== 'string' || !directions.hint.trim() || !Array.isArray(sourceRecords)) return null;
    const source = sourceRecords.find((item) => item.id === directions.sourceId);
    if (!source || !source.url || !source.publisher || !/^\d{4}-\d{2}-\d{2}$/.test(source.checkedOn || '')) return null;
    return directions.url;
  }

  // Liên kết tìm kiếm theo tên và khu vực; không phải tọa độ đã xác minh.
  function buildGoogleMapsSearchUrl(place) {
    const query = place && place.mapsSearch && typeof place.mapsSearch.query === 'string' ? place.mapsSearch.query.trim() : '';
    if (!query) return null;
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
  }

  return { VUNG_TAU_DATA, VUNG_TAU_COORDINATE_BOUNDS, VUNG_TAU_POINT_TYPES, buildGoogleMapsUrl, buildGoogleMapsDirectionsUrl, buildGoogleMapsSearchUrl };
});

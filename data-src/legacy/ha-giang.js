/*
 * Dữ liệu 19 địa danh Hà Giang — Qua miền đá (Dạo Việt). Nguồn ảnh Wikimedia Commons đã xác minh giấy phép.
 */
(function registerModule(root, factory) {
  if (typeof module !== 'undefined' && module.exports) module.exports = factory();
  else root.DAO_VIET_HA_GIANG = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function createModule() {
  'use strict';

  const HA_GIANG_COORDINATE_BOUNDS = Object.freeze({"minLat": 22.2, "maxLat": 23.6, "minLng": 104.3, "maxLng": 105.9});
  const HA_GIANG_POINT_TYPES = Object.freeze(['entrance', 'attraction', 'public_access', 'area_reference']);

  const HA_GIANG_DATA = {
  "destination": {
    "id": "ha-giang",
    "name": "Hà Giang",
    "countryCode": "VN",
    "language": "vi"
  },
  "groups": [
    {
      "id": "cung-duong-deo",
      "name": "Đèo và núi đá"
    },
    {
      "id": "song-hem-vuc",
      "name": "Sông và hẻm vực"
    },
    {
      "id": "van-hoa-di-san",
      "name": "Văn hóa và di sản"
    },
    {
      "id": "ruong-bac-thang",
      "name": "Ruộng bậc thang"
    },
    {
      "id": "ban-lang-cao-nguyen",
      "name": "Bản làng và cao nguyên"
    }
  ],
  "places": [
    {
      "id": "deo-ma-pi-leng",
      "destinationId": "ha-giang",
      "name": "Đèo Mã Pí Lèng",
      "groupIds": [
        "cung-duong-deo"
      ],
      "interests": [
        "thien-nhien",
        "chup-anh",
        "phieu-luu"
      ],
      "recommendationReason": "Cung đường đèo đá vôi hùng vĩ nối Đồng Văn và Mèo Vạc, nổi tiếng với tầm nhìn thẳng xuống hẻm vực.",
      "mapsSearch": {
        "query": "Đèo Mã Pí Lèng, Hà Giang, Việt Nam",
        "note": "Liên kết tìm theo tên; kiểm tra đúng điểm dừng an toàn trên đèo trước khi đi."
      },
      "content": {
        "copyType": "editorial_draft",
        "introduction": "Mã Pí Lèng nằm trên cung đường Hạnh Phúc nối Đồng Văn với Mèo Vạc, uốn lượn dọc sườn núi đá vôi dựng đứng. Dừng chân tại các điểm ngắm cảnh an toàn trên đèo giúp bạn cảm nhận trọn quy mô của cao nguyên đá.",
        "distinctiveness": "Sự giao thoa giữa vách đá xám tai mèo, mây núi trôi thấp và dải sông Nho Quế xanh phía sâu dưới chân đèo.",
        "experiences": [
          "Ghé sớm hoặc cuối chiều khi sương mù còn lững lờ qua sườn núi để quan sát tầng đá thay đổi sắc độ.",
          "Dừng xe đúng vị trí lề rộng an toàn, tránh đứng giữa lòng đường đèo khi chụp ảnh.",
          "Kết hợp với chuyến ngắm hẻm Tu Sản phía dưới để thấy cùng một địa hình từ hai góc nhìn."
        ],
        "preparation": [
          "Kiểm tra thời tiết và tầm nhìn trước khi chạy đèo; sương dày hoặc mưa làm đường trơn trượt.",
          "Mang áo khoác chắn gió kể cả ngày nắng vì gió trên đỉnh đèo khá lạnh."
        ]
      },
      "location": {
        "address": {
          "text": "Quốc lộ 4C (đường Hạnh Phúc), nối khu vực Đồng Văn và Mèo Vạc (vùng Hà Giang).",
          "sourceIds": [
            "wiki_vi_ma_pi_leng"
          ],
          "verification": {
            "status": "partial",
            "checkedOn": "2026-12-21",
            "note": "Tọa độ tham khảo trên đèo; không thay thế điểm dừng xe đã xác minh."
          }
        },
        "coordinates": {
          "latitude": 23.240808,
          "longitude": 105.410942,
          "pointType": "area_reference",
          "sourceIds": [
            "wiki_vi_ma_pi_leng"
          ],
          "verification": {
            "status": "source-backed",
            "checkedOn": "2026-12-21",
            "note": "Tọa độ đèo từ Wikipedia tiếng Việt."
          }
        }
      },
      "facts": [
        {
          "id": "ma-pi-leng-road",
          "text": "Đèo Mã Pí Lèng thuộc Quốc lộ 4C (đường Hạnh Phúc), là một trong những đoạn đèo hiểm trở và nổi tiếng nhất vùng núi phía Bắc.",
          "kind": "source_fact",
          "sourceIds": [
            "wiki_vi_ma_pi_leng"
          ],
          "verification": {
            "status": "source_checked",
            "checkedOn": "2026-12-21"
          }
        }
      ],
      "practicalInfo": {
        "suggestedDuration": {
          "text": "Khoảng 45–90 phút nếu dừng ngắm cảnh và chụp ảnh ở nhiều khúc cua an toàn.",
          "kind": "editorial_hint"
        },
        "safetyNotes": [
          {
            "text": "Chỉ dừng tại bãi hoặc lề đường rộng, kiểm tra phanh xe trước khi đổ đèo và hạn chế đi khi trời tối hoặc sương mù đặc.",
            "kind": "editorial_hint"
          }
        ],
        "accessibility": [
          {
            "text": "Trên bản đồ hiện hành sau sắp xếp hành chính, khu vực này thuộc tỉnh Tuyên Quang; tên vùng du lịch Hà Giang vẫn được giữ để tiện tra cứu.",
            "kind": "editorial_hint"
          }
        ]
      },
      "sources": [
        "wiki_vi_ma_pi_leng"
      ],
      "media": [
        {
          "role": "primary",
          "file": "images/ha-giang/deo-ma-pi-leng.webp",
          "alt": "Cung đường đèo Mã Pí Lèng uốn quanh sườn núi đá vôi chìm trong mây.",
          "width": 1400,
          "height": 933,
          "year": "2022",
          "dateLabel": "ảnh chụp năm 2022",
          "note": "Cung đường đèo trên Quốc lộ 4C giữa tầng mây thấp.",
          "author": "NKSTTSSHNVN",
          "workTitle": "Đèo Mã Pí Lèng 2022",
          "sourceUrl": "https://commons.wikimedia.org/wiki/File:%C4%90%C3%A8o_M%C3%A3_P%C3%AD_L%C3%A8ng_2022.jpg",
          "sourceLabel": "Wikimedia Commons",
          "license": "CC BY-SA 4.0",
          "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
          "modification": "Đã đổi kích thước, bỏ metadata và chuyển sang WebP để tải nhanh hơn.",
          "rightsStatus": "approved",
          "sha256": "623435955bd79e990d1e453d9930b6cced67922f487b88c45fbb8a0858dcc07c",
          "sourceIds": [
            "commons_ha_giang_deo_ma_pi_leng"
          ]
        }
      ]
    },
    {
      "id": "song-nho-que",
      "destinationId": "ha-giang",
      "name": "Sông Nho Quế và Hẻm Tu Sản",
      "groupIds": [
        "song-hem-vuc",
        "cung-duong-deo"
      ],
      "interests": [
        "thien-nhien",
        "chup-anh",
        "phieu-luu"
      ],
      "recommendationReason": "Dải sông xanh ngọc luồn giữa hai vách đá dựng đứng sâu thẳm ngay dưới chân đèo Mã Pí Lèng.",
      "mapsSearch": {
        "query": "Hẻm Tu Sản Sông Nho Quế, Hà Giang, Việt Nam",
        "note": "Liên kết tìm theo tên; hỏi trước bến thuyền hoạt động trước khi xuống hẻm."
      },
      "content": {
        "copyType": "editorial_draft",
        "introduction": "Từ trên đèo Mã Pí Lèng nhìn xuống, dòng Nho Quế mảnh như sợi chỉ xanh len qua khe núi. Khi đi xuống gần mặt nước ở đoạn hẻm Tu Sản, hai bên là vách đá cao vút tạo nên cảm giác choáng ngợp và yên ắng.",
        "distinctiveness": "Không gian hẻm vực đá vôi sắc nét, màu nước thay đổi rõ rệt theo mùa mưa và mùa khô.",
        "experiences": [
          "Quan sát hẻm vực từ trên cao ở khu vực đèo trước, sau đó cân nhắc xuống bến thuyền nếu thời tiết ổn định.",
          "Chụp ảnh với đường cong vách núi làm khung thay vì chỉ chụp sát mặt nước.",
          "Dành thêm thời gian lắng nghe tiếng gió vọng trong hẻm vực khi thuyền tắt máy."
        ],
        "preparation": [
          "Luôn mặc áo phao khi đi thuyền và kiểm tra trước đường xuống bến, giá vé cũng như lịch chạy theo mùa.",
          "Đường dẫn xuống lòng sông dốc và nhiều khúc cua, không nên tự lái nếu chưa quen đường đèo."
        ]
      },
      "location": {
        "address": {
          "text": "Dọc chân đèo Mã Pí Lèng, khu vực Đồng Văn – Mèo Vạc (vùng Hà Giang).",
          "sourceIds": [
            "wiki_vi_nho_que"
          ],
          "verification": {
            "status": "partial",
            "checkedOn": "2026-12-21",
            "note": "Tọa độ là điểm tham khảo dọc dòng sông Nho Quế, không phải bến thuyền cụ thể."
          }
        },
        "coordinates": {
          "latitude": 23.136758,
          "longitude": 105.530373,
          "pointType": "area_reference",
          "sourceIds": [
            "wiki_vi_nho_que"
          ],
          "verification": {
            "status": "source-backed",
            "checkedOn": "2026-12-21",
            "note": "Điểm tham khảo dọc sông Nho Quế từ Wikipedia tiếng Việt; không chỉ định bến tàu."
          }
        }
      },
      "facts": [
        {
          "id": "nho-que-source",
          "text": "Sông Nho Quế bắt nguồn từ vùng núi Nghiêm Sơn (Vân Nam, Trung Quốc) và chảy vào lãnh thổ Việt Nam qua khu vực Lũng Cú – Đồng Văn – Mèo Vạc.",
          "kind": "source_fact",
          "sourceIds": [
            "wiki_vi_nho_que"
          ],
          "verification": {
            "status": "source_checked",
            "checkedOn": "2026-12-21"
          }
        }
      ],
      "practicalInfo": {
        "suggestedDuration": {
          "text": "Khoảng 2–3 giờ nếu kết hợp xuống bến và đi thuyền qua hẻm Tu Sản.",
          "kind": "editorial_hint"
        },
        "safetyNotes": [
          {
            "text": "Kiểm tra tình trạng dòng chảy và thông báo an toàn mùa mưa lũ trước khi đặt thuyền.",
            "kind": "editorial_hint"
          }
        ],
        "ticketPrices": [
          {
            "text": "Giá vé thuyền và xe trung chuyển thay đổi theo bến và thời điểm; hỏi trực tiếp đơn vị vận hành tại chỗ.",
            "kind": "editorial_hint"
          }
        ]
      },
      "sources": [
        "wiki_vi_nho_que"
      ],
      "media": [
        {
          "role": "primary",
          "file": "images/ha-giang/song-nho-que.webp",
          "alt": "Hẻm Tu Sản nhìn từ trên cao với dòng sông Nho Quế len giữa hai vách đá dựng đứng.",
          "width": 1400,
          "height": 788,
          "year": "2022",
          "dateLabel": "ảnh chụp năm 2022",
          "note": "Hẻm Tu Sản và dòng Nho Quế lúc chiều muộn.",
          "author": "NKSTTSSHNVN",
          "workTitle": "Hẻm Tu Sản 2-2022",
          "sourceUrl": "https://commons.wikimedia.org/wiki/File:H%E1%BA%BBm_Tu_S%E1%BA%A3n_2-2022.jpg",
          "sourceLabel": "Wikimedia Commons",
          "license": "CC BY-SA 4.0",
          "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
          "modification": "Đã đổi kích thước, bỏ metadata và chuyển sang WebP để tải nhanh hơn.",
          "rightsStatus": "approved",
          "sha256": "736e94b8b1caa4a1556a06f9b80347c89b68022f3ef6b31fcbbe91d198b74005",
          "sourceIds": [
            "commons_ha_giang_song_nho_que"
          ]
        }
      ]
    },
    {
      "id": "cot-co-lung-cu",
      "destinationId": "ha-giang",
      "name": "Cột cờ Lũng Cú",
      "groupIds": [
        "van-hoa-di-san",
        "cung-duong-deo"
      ],
      "interests": [
        "van-hoa",
        "chup-anh",
        "thien-nhien"
      ],
      "recommendationReason": "Biểu tượng gần điểm cực Bắc Việt Nam trên đỉnh núi Rồng, mở ra tầm nhìn rộng xuống hai hồ nước và bản làng dưới thung lũng.",
      "mapsSearch": {
        "query": "Cột cờ Lũng Cú, Hà Giang, Việt Nam",
        "note": "Liên kết tìm theo tên; xác minh bãi đỗ xe và đường đi hiện tại."
      },
      "content": {
        "copyType": "editorial_draft",
        "introduction": "Đứng trên đỉnh núi Rồng ở độ cao gần 1.500 m, Cột cờ Lũng Cú là điểm dừng mang nhiều ý nghĩa với những chuyến đi vùng cực Bắc. Từ chân cột cờ, đường chân trời mở rộng ra các dãy núi đá vôi và mái nhà nhỏ nép bên thung lũng.",
        "distinctiveness": "Cột cờ hình bát giác với phù điêu hoa văn trống đồng Đông Sơn, nhìn xuống cảnh quan vùng biên yên bình.",
        "experiences": [
          "Leo chậm theo các bậc đá để dừng nghỉ và quan sát bản làng phía dưới thay đổi góc nhìn theo từng chặng.",
          "Ghé thăm hai hồ nước dưới chân núi thường được người dân ví như hai mắt rồng.",
          "Nên đi buổi sáng để trời quang hơn trước khi mây chiều kéo về."
        ],
        "preparation": [
          "Chuẩn bị giày bám tốt và nước uống vì đoạn leo bậc khá dài.",
          "Giữ thái độ trang nghiêm tại khu vực cột cờ và tôn trọng quy định tại điểm di tích biên giới."
        ]
      },
      "location": {
        "address": {
          "text": "Đỉnh núi Rồng, khu vực Lũng Cú (vùng Hà Giang).",
          "sourceIds": [
            "wiki_vi_lung_cu"
          ],
          "verification": {
            "status": "partial",
            "checkedOn": "2026-12-21",
            "note": "Tọa độ tháp cột cờ từ Wikipedia tiếng Việt."
          }
        },
        "coordinates": {
          "latitude": 23.367944,
          "longitude": 105.315633,
          "pointType": "attraction",
          "sourceIds": [
            "wiki_vi_lung_cu"
          ],
          "verification": {
            "status": "source-backed",
            "checkedOn": "2026-12-21",
            "note": "Tọa độ cột cờ Lũng Cú từ Wikipedia tiếng Việt."
          }
        }
      },
      "facts": [
        {
          "id": "lung-cu-elevation",
          "text": "Cột cờ Lũng Cú được xây dựng trên đỉnh núi Rồng ở khu vực xã Lũng Cú, vùng biên giới phía Bắc Việt Nam.",
          "kind": "source_fact",
          "sourceIds": [
            "wiki_vi_lung_cu"
          ],
          "verification": {
            "status": "source_checked",
            "checkedOn": "2026-12-21"
          }
        }
      ],
      "practicalInfo": {
        "suggestedDuration": {
          "text": "Khoảng 1–1,5 giờ cho việc gửi xe, leo bậc và ngắm cảnh.",
          "kind": "editorial_hint"
        },
        "ticketPrices": [
          {
            "text": "Xác minh trực tiếp phí tham quan, gửi xe và xe điện tại quầy vé khi đến nơi.",
            "kind": "editorial_hint"
          }
        ],
        "accessibility": [
          {
            "text": "Có nhiều bậc đá liên tiếp; người gặp khó khăn khi đi bộ có thể hỏi dịch vụ xe điện lên một phần dốc.",
            "kind": "editorial_hint"
          }
        ]
      },
      "sources": [
        "wiki_vi_lung_cu"
      ],
      "media": [
        {
          "role": "primary",
          "file": "images/ha-giang/cot-co-lung-cu.webp",
          "alt": "Toàn cảnh núi Rồng với Cột cờ Lũng Cú và con đường bậc thang uốn lượn lên đỉnh.",
          "width": 1400,
          "height": 788,
          "year": "2013",
          "dateLabel": "ảnh chụp năm 2013",
          "note": "Toàn cảnh núi Rồng và Cột cờ Lũng Cú nhìn từ phía chân núi.",
          "author": "Khoitran1957",
          "workTitle": "Toàn cảnh",
          "sourceUrl": "https://commons.wikimedia.org/wiki/File:To%C3%A0n_c%E1%BA%A3nh.jpg",
          "sourceLabel": "Wikimedia Commons",
          "license": "CC BY-SA 4.0",
          "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
          "modification": "Đã đổi kích thước, bỏ metadata và chuyển sang WebP để tải nhanh hơn.",
          "rightsStatus": "approved",
          "sha256": "1b140ab6b52e0d8e043d7e685cf88c948efb31e2faebacf4f284570f6b074399",
          "sourceIds": [
            "commons_ha_giang_cot_co_lung_cu"
          ]
        }
      ]
    },
    {
      "id": "pho-co-dong-van",
      "destinationId": "ha-giang",
      "name": "Phố cổ Đồng Văn",
      "groupIds": [
        "van-hoa-di-san"
      ],
      "interests": [
        "van-hoa",
        "am-thuc",
        "yen-tinh",
        "chup-anh"
      ],
      "recommendationReason": "Cụm nhà trình tường mái ngói âm dương lâu đời nép giữa thung lũng đá, thích hợp để đi bộ chậm buổi sáng hoặc tối.",
      "mapsSearch": {
        "query": "Phố cổ Đồng Văn, Hà Giang, Việt Nam",
        "note": "Liên kết tìm theo tên; đi bộ khám phá là cách phù hợp nhất."
      },
      "content": {
        "copyType": "editorial_draft",
        "introduction": "Phố cổ Đồng Văn nhỏ gọn nhưng giữ lại nét kiến trúc đặc trưng của cao nguyên đá: tường đất trình màu vàng nâu, mái ngói âm dương phủ rêu và khung cửa gỗ sẫm màu. Buổi sáng sớm ở đây yên tĩnh và đậm nhịp sinh hoạt địa phương.",
        "distinctiveness": "Không gian giao thoa giữa kiến trúc người Hoa, người Mông, người Tày cùng những dãy núi đá bao bọc ngay sau dãy nhà.",
        "experiences": [
          "Đi bộ chậm qua từng ngôi nhà cổ buổi sáng trước khi đông khách để nhìn rõ kết cấu gỗ và ngói rêu.",
          "Ngồi lại ở một quán cà phê nhỏ nhìn ra khoảng sân lát đá và dòng người đi chợ.",
          "Nếu trùng ngày chợ phiên vùng cao, ghé sớm để quan sát nhịp mua bán nông sản và vải vóc."
        ],
        "preparation": [
          "Buổi tối ở vùng núi có thể xuống lạnh nhanh, nên chuẩn bị thêm áo ấm.",
          "Xin phép trước khi chụp ảnh cận mặt người dân hoặc không gian sinh hoạt bên trong nhà riêng."
        ]
      },
      "location": {
        "address": {
          "text": "Trung tâm khu vực Đồng Văn (vùng Hà Giang).",
          "sourceIds": [
            "wiki_vi_pho_co_dong_van"
          ],
          "verification": {
            "status": "partial",
            "checkedOn": "2026-12-21",
            "note": "Tọa độ trung tâm khu phố cổ từ Wikipedia tiếng Việt."
          }
        },
        "coordinates": {
          "latitude": 23.281778,
          "longitude": 105.359894,
          "pointType": "area_reference",
          "sourceIds": [
            "wiki_vi_pho_co_dong_van"
          ],
          "verification": {
            "status": "source-backed",
            "checkedOn": "2026-12-21",
            "note": "Tọa độ khu vực Phố cổ Đồng Văn từ Wikipedia tiếng Việt."
          }
        }
      },
      "facts": [
        {
          "id": "dong-van-architecture",
          "text": "Phố cổ Đồng Văn hình thành từ đầu thế kỷ XX với những nếp nhà trình tường lợp ngói âm dương đặc trưng của vùng cao nguyên đá.",
          "kind": "source_fact",
          "sourceIds": [
            "wiki_vi_pho_co_dong_van"
          ],
          "verification": {
            "status": "source_checked",
            "checkedOn": "2026-12-21"
          }
        }
      ],
      "practicalInfo": {
        "suggestedDuration": {
          "text": "Khoảng 1–2 giờ để đi bộ, chụp ảnh và nghỉ chân uống nước.",
          "kind": "editorial_hint"
        },
        "openingHours": {
          "text": "Không gian phố đi bộ mở tự do; giờ mở của từng quán ăn, quán cà phê và nhà cổ có thể khác nhau.",
          "kind": "editorial_hint"
        }
      },
      "sources": [
        "wiki_vi_pho_co_dong_van"
      ],
      "media": [
        {
          "role": "primary",
          "file": "images/ha-giang/pho-co-dong-van.webp",
          "alt": "Dãy nhà cổ mái ngói âm dương và tường vàng tại Phố cổ Đồng Văn dưới nền núi xanh.",
          "width": 1400,
          "height": 788,
          "year": "2013",
          "dateLabel": "ảnh chụp năm 2013",
          "note": "Nếp nhà mái ngói âm dương và khoảng sân lát đá ở Đồng Văn.",
          "author": "Khoitran1957",
          "workTitle": "Phỗ Cổ",
          "sourceUrl": "https://commons.wikimedia.org/wiki/File:Ph%E1%BB%97_C%E1%BB%95.jpg",
          "sourceLabel": "Wikimedia Commons",
          "license": "CC BY-SA 4.0",
          "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
          "modification": "Đã đổi kích thước, bỏ metadata và chuyển sang WebP để tải nhanh hơn.",
          "rightsStatus": "approved",
          "sha256": "5453f159cfbb1c5dc3ee66fbaf16a6045fc87c4e5f988e4d1fbd73ca6444f3ef",
          "sourceIds": [
            "commons_ha_giang_pho_co_dong_van"
          ]
        }
      ]
    },
    {
      "id": "dinh-vua-meo",
      "destinationId": "ha-giang",
      "name": "Dinh thự họ Vương (Sà Phìn)",
      "groupIds": [
        "van-hoa-di-san"
      ],
      "interests": [
        "van-hoa",
        "chup-anh",
        "yen-tinh"
      ],
      "recommendationReason": "Công trình kiến trúc đá và gỗ sa mộc quý hiếm nằm trong thung lũng Sà Phìn, gắn với lịch sử vùng Đồng Văn.",
      "mapsSearch": {
        "query": "Dinh thự họ Vương, Sà Phìn, Hà Giang, Việt Nam",
        "note": "Liên kết tìm theo tên; đối chiếu biển chỉ dẫn tại thung lũng Sà Phìn."
      },
      "content": {
        "copyType": "editorial_draft",
        "introduction": "Nằm lọt giữa thung lũng Sà Phìn xanh bóng cây sa mộc, dinh thự họ Vương là một trong những công trình kiến trúc đặc sắc nhất cao nguyên đá. Thiết kế khép kín với nhiều sân trong, tường đá dày và họa tiết chạm khắc tinh xảo phản ánh giao thoa văn hóa của vùng biên đầu thế kỷ XX.",
        "distinctiveness": "Tổ hợp nhà gỗ – đá nhiều nếp nối tiếp nhau, từ cổng vòm chạm hoa văn đến dãy kho, khu sinh hoạt và tháp canh.",
        "experiences": [
          "Quan sát kỹ cổng chính với mái ngói uốn cong và những bức phù điêu tròn hai bên trước khi bước vào sân trong.",
          "Dành thời gian đọc các bảng giới thiệu lịch sử để hiểu bối cảnh xây dựng và cấu trúc phòng thủ.",
          "Giữ nhịp bước yên tĩnh trong các gian gỗ cũ để cảm nhận mùi gỗ và ánh sáng qua giếng trời."
        ],
        "preparation": [
          "Không chạm vào các mảng chạm khắc gỗ cổ hoặc dựa vào lan can lâu năm.",
          "Kiểm tra giờ mở cửa và mức vé tham quan ngay tại cổng di tích."
        ]
      },
      "location": {
        "address": {
          "text": "Thung lũng Sà Phìn, dọc Quốc lộ 4C (phía tây Đồng Văn, vùng Hà Giang).",
          "sourceIds": [
            "wiki_vi_dinh_vuong",
            "osm_dinh_vua_meo"
          ],
          "verification": {
            "status": "partial",
            "checkedOn": "2026-12-21",
            "note": "Đối chiếu tọa độ Wikipedia tiếng Việt và OpenStreetMap."
          }
        },
        "coordinates": {
          "latitude": 23.256248,
          "longitude": 105.262089,
          "pointType": "attraction",
          "sourceIds": [
            "osm_dinh_vua_meo",
            "wiki_vi_dinh_vuong"
          ],
          "verification": {
            "status": "source-backed",
            "checkedOn": "2026-12-21",
            "note": "Khớp giữa OSM (23.256248, 105.262089) và Wikipedia tiếng Việt (23.256492, 105.262146)."
          }
        }
      },
      "facts": [
        {
          "id": "vuong-palace-context",
          "text": "Dinh thự họ Vương tọa lạc tại thung lũng Sà Phìn, kết hợp các yếu tố kiến trúc truyền thống của người Mông, người Hoa và ảnh hưởng kiến trúc Pháp đầu thế kỷ XX.",
          "kind": "source_fact",
          "sourceIds": [
            "wiki_vi_dinh_vuong"
          ],
          "verification": {
            "status": "source_checked",
            "checkedOn": "2026-12-21"
          }
        }
      ],
      "practicalInfo": {
        "suggestedDuration": {
          "text": "Khoảng 45–75 phút để tham quan các sân và đọc tư liệu.",
          "kind": "editorial_hint"
        },
        "ticketPrices": [
          {
            "text": "Xác minh mức vé tham quan và quy định miễn giảm trực tiếp tại quầy vé di tích.",
            "kind": "editorial_hint"
          }
        ]
      },
      "sources": [
        "wiki_vi_dinh_vuong",
        "osm_dinh_vua_meo"
      ],
      "media": [
        {
          "role": "primary",
          "file": "images/ha-giang/dinh-vua-meo.webp",
          "alt": "Cổng chính Dinh thự họ Vương tại Sà Phìn với tường trắng, mái ngói cong và cặp phù điêu tròn.",
          "width": 1400,
          "height": 933,
          "year": "2022",
          "dateLabel": "ảnh chụp năm 2022",
          "note": "Cổng chính dinh thự họ Vương trong thung lũng Sà Phìn.",
          "author": "NKSTTSSHNVN",
          "workTitle": "Dinh vua Mèo, Hà Giang - NKS",
          "sourceUrl": "https://commons.wikimedia.org/wiki/File:Dinh_vua_M%C3%A8o,_H%C3%A0_Giang_-_NKS.jpg",
          "sourceLabel": "Wikimedia Commons",
          "license": "CC BY-SA 4.0",
          "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
          "modification": "Đã đổi kích thước, bỏ metadata và chuyển sang WebP để tải nhanh hơn.",
          "rightsStatus": "approved",
          "sha256": "bb556e06af7a96fcc9c62935b9a6d21cfff7d19877a5dbb5bd84058a1ac56d9d",
          "sourceIds": [
            "commons_ha_giang_dinh_vua_meo"
          ]
        }
      ]
    },
    {
      "id": "hoang-su-phi",
      "destinationId": "ha-giang",
      "name": "Ruộng bậc thang Hoàng Su Phì (Bản Luốc)",
      "groupIds": [
        "ruong-bac-thang",
        "cung-duong-deo"
      ],
      "interests": [
        "thien-nhien",
        "chup-anh",
        "yen-tinh",
        "van-hoa"
      ],
      "recommendationReason": "Những sườn núi xếp tầng ruộng lúa trải dài qua mây mù vùng Tây Hà Giang, rực rỡ nhất mùa nước đổ và mùa lúa chín.",
      "mapsSearch": {
        "query": "Bản Luốc Hoàng Su Phì, Việt Nam",
        "note": "Liên kết tìm theo tên; đường vào bản nhỏ và dốc, kiểm tra thời tiết trước."
      },
      "content": {
        "copyType": "editorial_draft",
        "introduction": "Khác với sắc xám của cao nguyên đá Đồng Văn, Hoàng Su Phì mở ra một miền núi xanh thẫm và mềm mại hơn với những triền ruộng bậc thang uốn lượn theo sườn đồi. Ở Bản Luốc, ruộng nối tiếp ruộng từ thung lũng lên tới tận tầng mây.",
        "distinctiveness": "Cảnh quan nông nghiệp vùng cao thay đổi rõ rệt theo mùa: bóng nước lấp lánh đầu mùa cấy, xanh mướt giữa hè và vàng rực độ tháng 9–10.",
        "experiences": [
          "Ghé sớm để bắt gặp mây còn đọng dưới thung lũng và ánh nắng đầu tiên chiếu qua từng thửa ruộng.",
          "Đi bộ dọc lối mòn đã có sẵn quanh bản, không bước vào ruộng lúa của người dân.",
          "Kết hợp tìm hiểu nếp sống và nghề nông bản địa nếu có thời gian ở lại qua đêm."
        ],
        "preparation": [
          "Đường vào các xã vùng cao như Bản Luốc có nhiều đoạn dốc và hẹp, nên cân nhắc phương tiện phù hợp và hỏi thăm đường trước khi đi.",
          "Tôn trọng đất canh tác và ranh giới nhà dân."
        ]
      },
      "location": {
        "address": {
          "text": "Khu vực Bản Luốc, Hoàng Su Phì (phía tây vùng Hà Giang).",
          "sourceIds": [
            "osm_ban_luoc"
          ],
          "verification": {
            "status": "partial",
            "checkedOn": "2026-12-21",
            "note": "Tọa độ đại diện khu vực Bản Luốc trên OpenStreetMap."
          }
        },
        "coordinates": {
          "latitude": 22.695679,
          "longitude": 104.676736,
          "pointType": "area_reference",
          "sourceIds": [
            "osm_ban_luoc"
          ],
          "verification": {
            "status": "source-backed",
            "checkedOn": "2026-12-21",
            "note": "Điểm tham khảo Bản Luốc trên OpenStreetMap."
          }
        }
      },
      "facts": [
        {
          "id": "hsp-terraces",
          "text": "Bản Luốc là một trong những khu vực ruộng bậc thang tiêu biểu của Hoàng Su Phì, nằm trên sườn núi phía tây vùng Hà Giang.",
          "kind": "source_fact",
          "sourceIds": [
            "osm_ban_luoc"
          ],
          "verification": {
            "status": "source_checked",
            "checkedOn": "2026-12-21"
          }
        }
      ],
      "practicalInfo": {
        "suggestedDuration": {
          "text": "Nên dành nửa ngày đến một ngày trọn vẹn vì đường di chuyển từ trung tâm khá xa.",
          "kind": "editorial_hint"
        },
        "safetyNotes": [
          {
            "text": "Kiểm tra dự báo mưa lũ trước khi đi vào mùa hè; đường đất dốc dễ sạt lở hoặc trơn trượt.",
            "kind": "editorial_hint"
          }
        ]
      },
      "sources": [
        "osm_ban_luoc"
      ],
      "media": [
        {
          "role": "primary",
          "file": "images/ha-giang/hoang-su-phi.webp",
          "alt": "Những triền ruộng bậc thang Bản Luốc mùa lúa chín trải dài qua sườn núi Hoàng Su Phì dưới mây trời.",
          "width": 1400,
          "height": 933,
          "year": "2022",
          "dateLabel": "ảnh chụp năm 2022",
          "note": "Ruộng bậc thang Bản Luốc ở Hoàng Su Phì mùa lúa ngả vàng.",
          "author": "NKSTTSSHNVN",
          "workTitle": "Bản Luốc - NKS",
          "sourceUrl": "https://commons.wikimedia.org/wiki/File:B%E1%BA%A3n_Lu%E1%BB%91c_-_NKS.jpg",
          "sourceLabel": "Wikimedia Commons",
          "license": "CC BY-SA 4.0",
          "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
          "modification": "Đã đổi kích thước, bỏ metadata và chuyển sang WebP để tải nhanh hơn.",
          "rightsStatus": "approved",
          "sha256": "458e62ae33c0ee98f815192b612d6ee46ab3ea939c43f49cabd269a3a144e805",
          "sourceIds": [
            "commons_ha_giang_hoang_su_phi"
          ]
        }
      ]
    },
    {
      "id": "doc-tham-ma",
      "destinationId": "ha-giang",
      "name": "Dốc Thẩm Mã",
      "groupIds": [
        "cung-duong-deo"
      ],
      "interests": [
        "thien-nhien",
        "chup-anh",
        "phieu-luu"
      ],
      "recommendationReason": "Con dốc chữ chi nhiều khúc cua uốn giữa hẻm núi đá vôi trên Quốc lộ 4C nối Yên Minh và Phố Cáo.",
      "mapsSearch": {
        "query": "Dốc Thẩm Mã, Hà Giang, Việt Nam",
        "note": "Liên kết tìm theo tên; kiểm tra đúng lối vào và điều kiện đường đi trước khi khởi hành."
      },
      "content": {
        "copyType": "editorial_draft",
        "introduction": "Dốc Thẩm Mã là đoạn đường uốn lượn liên tiếp qua sườn núi đá vôi trên hành trình lên Đồng Văn. Nhìn từ điểm cao phía trên, mặt đường xám mảnh vắt qua những tầng núi đối lập rõ rệt với mảng cây xanh thung lũng.",
        "distinctiveness": "Tương truyền đây là nơi người dân xưa thử sức ngựa thồ hàng sau khi vượt dốc lên cao nguyên đá.",
        "experiences": [
          "Dừng tại bãi đất rộng phía đỉnh dốc để quan sát trọn những khúc cua chữ chi.",
          "Ghé vào buổi sáng nắng xiên hoặc cuối chiều để thấy bóng núi đổ dài lên mặt đường.",
          "Kết hợp hành trình qua Phố Cáo và thung lũng Sủng Là ngay phía trước."
        ],
        "preparation": [
          "Không dừng xe giữa lòng đường cong khuất tầm nhìn khi chụp ảnh.",
          "Giữ số thấp và tốc độ vừa phải khi đổ dốc, đặc biệt sau mưa."
        ]
      },
      "location": {
        "address": {
          "text": "Quốc lộ 4C, khu vực xã Phố Bảng – Phố Cáo (vùng Hà Giang).",
          "sourceIds": [
            "commons_ha_giang_doc_tham_ma"
          ],
          "verification": {
            "status": "partial",
            "checkedOn": "2026-12-21",
            "note": "Tọa độ tham khảo khu vực; không thay thế điểm đỗ xe hoặc cổng vào đã kiểm chứng thực địa."
          }
        },
        "coordinates": {
          "latitude": 23.168999,
          "longitude": 105.194166,
          "pointType": "area_reference",
          "sourceIds": [
            "commons_ha_giang_doc_tham_ma"
          ],
          "verification": {
            "status": "source-backed",
            "checkedOn": "2026-12-21",
            "note": "Tọa độ Dốc Thẩm Mã từ OpenStreetMap."
          }
        }
      },
      "facts": [
        {
          "id": "doc-tham-ma-fact-1",
          "text": "Dốc Thẩm Mã nằm trên Quốc lộ 4C — trục đường Hạnh Phúc dẫn từ Quản Bạ, Yên Minh tới Đồng Văn.",
          "kind": "editorial_draft",
          "sourceIds": [
            "commons_ha_giang_doc_tham_ma"
          ],
          "verification": {
            "status": "partial",
            "checkedOn": "2026-12-21"
          }
        }
      ],
      "practicalInfo": {
        "suggestedDuration": {
          "text": "20–40 phút ngắm cảnh tại điểm dừng an toàn trên đỉnh dốc.",
          "kind": "editorial_hint"
        },
        "safetyNotes": [
          {
            "text": "Khuất tầm nhìn ở nhiều khúc cua; chú ý xe khách và xe tải chở vật liệu khi sang đường.",
            "kind": "editorial_hint"
          }
        ],
        "accessibility": [
          {
            "text": "Trên bản đồ hiện hành sau sắp xếp hành chính, khu vực Hà Giang thuộc tỉnh Tuyên Quang; tên vùng du lịch Hà Giang vẫn được giữ để tiện tra cứu.",
            "kind": "editorial_hint"
          }
        ]
      },
      "sources": [
        "commons_ha_giang_doc_tham_ma"
      ],
      "media": [
        {
          "role": "primary",
          "file": "images/ha-giang/doc-tham-ma.webp",
          "alt": "Những khúc cua chữ chi uốn lượn của dốc Thẩm Mã giữa sườn núi đá vôi.",
          "width": 1400,
          "height": 933,
          "year": "2022",
          "dateLabel": "ảnh chụp năm 2022",
          "note": "Góc nhìn từ trên cao xuống các vòng cua dốc Thẩm Mã.",
          "author": "NKSTTSSHNVN",
          "workTitle": "Dốc Thẩm Mã 2022 - NKS",
          "sourceUrl": "https://commons.wikimedia.org/wiki/File:D%E1%BB%91c_Th%E1%BA%A9m_M%C3%A3_2022_-_NKS.jpg",
          "sourceLabel": "Wikimedia Commons",
          "license": "CC BY-SA 4.0",
          "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
          "modification": "Đã đổi kích thước, bỏ metadata và chuyển sang WebP để tải nhanh hơn.",
          "rightsStatus": "approved",
          "sha256": "d2d3ea28f07c257fcb79de455893f28e34fa74d3a4d384ff1415bad1b58078a1",
          "sourceIds": [
            "commons_ha_giang_doc_tham_ma"
          ]
        }
      ]
    },
    {
      "id": "doc-bac-sum",
      "destinationId": "ha-giang",
      "name": "Dốc Bắc Sum",
      "groupIds": [
        "cung-duong-deo"
      ],
      "interests": [
        "thien-nhien",
        "phieu-luu",
        "chup-anh"
      ],
      "recommendationReason": "Cửa ngõ mở màn cao nguyên đá với dải núi cao, thung lũng sương mù và tầm nhìn rộng về Quản Bạ.",
      "mapsSearch": {
        "query": "Dốc Bắc Sum, Quản Bạ, Hà Giang, Việt Nam",
        "note": "Liên kết tìm theo tên; kiểm tra đúng lối vào và điều kiện đường đi trước khi khởi hành."
      },
      "content": {
        "copyType": "editorial_draft",
        "introduction": "Dốc Bắc Sum đánh dấu bước chuyển rõ rệt từ thung lũng thấp lên vùng núi cao phía Bắc Hà Giang. Vào sáng sớm, mây thường vắt ngang lưng chừng núi, mở ra những lớp xanh mờ nối tiếp tới tận chân trời.",
        "distinctiveness": "Là con dốc dài mở đường vào Cổng trời Quản Bạ và toàn bộ Công viên địa chất toàn cầu.",
        "experiences": [
          "Đi sớm để bắt gặp mây lùa qua sườn dốc và thung lũng Minh Tân bên dưới.",
          "Nghỉ chân tại các trạm dừng ven đường, thưởng thức chè nóng hoặc ngô luộc."
        ],
        "preparation": [
          "Sương mù dày vào sáng sớm và cuối thu làm tầm nhìn giảm nhanh.",
          "Chuẩn bị áo khoác nhẹ vì nhiệt độ giảm rõ khi vượt lên đỉnh dốc."
        ]
      },
      "location": {
        "address": {
          "text": "Quốc lộ 4C, khu vực xã Minh Tân (vùng Quản Bạ, Hà Giang).",
          "sourceIds": [
            "commons_ha_giang_doc_bac_sum"
          ],
          "verification": {
            "status": "partial",
            "checkedOn": "2026-12-21",
            "note": "Tọa độ tham khảo khu vực; không thay thế điểm đỗ xe hoặc cổng vào đã kiểm chứng thực địa."
          }
        },
        "coordinates": {
          "latitude": 22.988169,
          "longitude": 104.9359,
          "pointType": "area_reference",
          "sourceIds": [
            "commons_ha_giang_doc_bac_sum"
          ],
          "verification": {
            "status": "source-backed",
            "checkedOn": "2026-12-21",
            "note": "Tọa độ Dốc Bắc Sum từ OpenStreetMap."
          }
        }
      },
      "facts": [
        {
          "id": "doc-bac-sum-fact-1",
          "text": "Dốc Bắc Sum là một trong những đoạn đèo dốc dài đầu tiên trên cung đường từ trung tâm Hà Giang đi Quản Bạ.",
          "kind": "editorial_draft",
          "sourceIds": [
            "commons_ha_giang_doc_bac_sum"
          ],
          "verification": {
            "status": "partial",
            "checkedOn": "2026-12-21"
          }
        }
      ],
      "practicalInfo": {
        "suggestedDuration": {
          "text": "20–30 phút dừng nghỉ và quan sát thung lũng.",
          "kind": "editorial_hint"
        },
        "safetyNotes": [
          {
            "text": "Bật đèn chiếu gần khi gặp sương mù và tránh vượt xe tại các khúc cua gắt.",
            "kind": "editorial_hint"
          }
        ],
        "accessibility": [
          {
            "text": "Trên bản đồ hiện hành sau sắp xếp hành chính, khu vực Hà Giang thuộc tỉnh Tuyên Quang; tên vùng du lịch Hà Giang vẫn được giữ để tiện tra cứu.",
            "kind": "editorial_hint"
          }
        ]
      },
      "sources": [
        "commons_ha_giang_doc_bac_sum"
      ],
      "media": [
        {
          "role": "primary",
          "file": "images/ha-giang/doc-bac-sum.webp",
          "alt": "Thung lũng núi cao phủ mây xanh nhìn từ dốc Bắc Sum.",
          "width": 1400,
          "height": 933,
          "year": "2019",
          "dateLabel": "ảnh chụp năm 2019",
          "note": "Tầng mây vắt qua đỉnh núi bên sườn dốc Bắc Sum.",
          "author": "Sketyl none",
          "workTitle": "Dốc Bắc Sum (46762031595)",
          "sourceUrl": "https://commons.wikimedia.org/wiki/File:D%E1%BB%91c_B%E1%BA%AFc_Sum_(46762031595).jpg",
          "sourceLabel": "Wikimedia Commons",
          "license": "CC BY 2.0",
          "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
          "modification": "Đã đổi kích thước, bỏ metadata và chuyển sang WebP để tải nhanh hơn.",
          "rightsStatus": "approved",
          "sha256": "f694c8e4d895c9ad0f7a5ee1cae4bdb2d6bbfe5bf17d86741d23dab5ee697dd8",
          "sourceIds": [
            "commons_ha_giang_doc_bac_sum"
          ]
        }
      ]
    },
    {
      "id": "nui-doi-quan-ba",
      "destinationId": "ha-giang",
      "name": "Núi Đôi Quản Bạ",
      "groupIds": [
        "cung-duong-deo",
        "ban-lang-cao-nguyen"
      ],
      "interests": [
        "thien-nhien",
        "chup-anh",
        "gia-dinh"
      ],
      "recommendationReason": "Hai ngọn đồi đá vôi tròn đều nhô lên giữa cánh đồng Tam Sơn xanh mướt — biểu tượng mở màn Quản Bạ.",
      "mapsSearch": {
        "query": "Núi Đôi Quản Bạ, Hà Giang, Việt Nam",
        "note": "Liên kết tìm theo tên; kiểm tra đúng lối vào và điều kiện đường đi trước khi khởi hành."
      },
      "content": {
        "copyType": "editorial_draft",
        "introduction": "Nhìn từ đài quan sát Cổng trời Quản Bạ, hai ngọn đồi đá vôi xanh tròn nằm cân đối giữa thung lũng lúa và mái nhà nhỏ Tam Sơn. Màu sắc cánh đồng thay đổi theo mùa cấy, mùa xanh và mùa gặt.",
        "distinctiveness": "Cảnh quan địa mạo karst đặc trưng gắn với truyền thuyết Núi Cô Tiên của cư dân vùng cao.",
        "experiences": [
          "Đứng tại đài quan sát trên cao để nhìn trọn hai ngọn núi ôm lấy cánh đồng.",
          "Dạo xuống trung tâm Tam Sơn để cảm nhận nhịp sống hiền hòa dưới chân núi."
        ],
        "preparation": [
          "Mùa lúa vàng tháng 9–10 và ngày quang mây cho góc nhìn sâu hơn.",
          "Cần kiểm tra thời tiết vì sương mù có thể che khuất hai đỉnh đồi."
        ]
      },
      "location": {
        "address": {
          "text": "Thị trấn Tam Sơn cũ, khu vực Quản Bạ (vùng Hà Giang).",
          "sourceIds": [
            "commons_ha_giang_nui_doi_quan_ba"
          ],
          "verification": {
            "status": "partial",
            "checkedOn": "2026-12-21",
            "note": "Tọa độ tham khảo khu vực; không thay thế điểm đỗ xe hoặc cổng vào đã kiểm chứng thực địa."
          }
        },
        "coordinates": {
          "latitude": 23.065024,
          "longitude": 104.992577,
          "pointType": "area_reference",
          "sourceIds": [
            "commons_ha_giang_nui_doi_quan_ba"
          ],
          "verification": {
            "status": "source-backed",
            "checkedOn": "2026-12-21",
            "note": "Tọa độ khu vực Tam Sơn – Núi Đôi Quản Bạ từ OpenStreetMap."
          }
        }
      },
      "facts": [
        {
          "id": "nui-doi-quan-ba-fact-1",
          "text": "Núi Đôi nằm trong khu vực thung lũng Tam Sơn, điểm dừng quen thuộc trên cung đường Quản Bạ – Yên Minh.",
          "kind": "editorial_draft",
          "sourceIds": [
            "commons_ha_giang_nui_doi_quan_ba"
          ],
          "verification": {
            "status": "partial",
            "checkedOn": "2026-12-21"
          }
        }
      ],
      "practicalInfo": {
        "suggestedDuration": {
          "text": "30–45 phút tại đài ngắm cảnh và khu vực thung lũng.",
          "kind": "editorial_hint"
        },
        "safetyNotes": [
          {
            "text": "Bậc thang lên đài ngắm cảnh có thể trơn khi trời ẩm.",
            "kind": "editorial_hint"
          }
        ],
        "accessibility": [
          {
            "text": "Trên bản đồ hiện hành sau sắp xếp hành chính, khu vực Hà Giang thuộc tỉnh Tuyên Quang; tên vùng du lịch Hà Giang vẫn được giữ để tiện tra cứu.",
            "kind": "editorial_hint"
          }
        ]
      },
      "sources": [
        "commons_ha_giang_nui_doi_quan_ba"
      ],
      "media": [
        {
          "role": "primary",
          "file": "images/ha-giang/nui-doi-quan-ba.webp",
          "alt": "Hai ngọn núi đôi xanh tròn nổi bật giữa cánh đồng và thị trấn Tam Sơn, Quản Bạ.",
          "width": 1400,
          "height": 933,
          "year": "2019",
          "dateLabel": "ảnh chụp năm 2019",
          "note": "Toàn cảnh thung lũng Tam Sơn và cụm Núi Đôi Quản Bạ.",
          "author": "Sketyl none",
          "workTitle": "Núi Cô Tiên, Quản Bạ (47742798901)",
          "sourceUrl": "https://commons.wikimedia.org/wiki/File:N%C3%BAi_C%C3%B4_Ti%C3%AAn,_Qu%E1%BA%A3n_B%E1%BA%A1_(47742798901).jpg",
          "sourceLabel": "Wikimedia Commons",
          "license": "CC BY 2.0",
          "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
          "modification": "Đã đổi kích thước, bỏ metadata và chuyển sang WebP để tải nhanh hơn.",
          "rightsStatus": "approved",
          "sha256": "84de88f5707eadf7b2eb524afbcd4531c20b708fb50ad338567dceb0a0892fd3",
          "sourceIds": [
            "commons_ha_giang_nui_doi_quan_ba"
          ]
        }
      ]
    },
    {
      "id": "bai-da-mat-trang",
      "destinationId": "ha-giang",
      "name": "Bãi đá Mặt Trăng Đồng Văn",
      "groupIds": [
        "cung-duong-deo",
        "ban-lang-cao-nguyen"
      ],
      "interests": [
        "thien-nhien",
        "phieu-luu",
        "chup-anh"
      ],
      "recommendationReason": "Cánh đồng đá tai mèo xám nhấp nhô như bề mặt hành tinh khác giữa vùng lõi Công viên địa chất.",
      "mapsSearch": {
        "query": "Cao nguyên đá Đồng Văn, Hà Giang, Việt Nam",
        "note": "Liên kết tìm theo tên; kiểm tra đúng lối vào và điều kiện đường đi trước khi khởi hành."
      },
      "content": {
        "copyType": "editorial_draft",
        "introduction": "Những dải đá vôi sắc cạnh, phủ màu xám bạc kéo dài nối tiếp qua triền núi tạo nên khung cảnh tĩnh lặng và hoang sơ đặc trưng của cao nguyên đá. Nơi đây giúp người đi chậm hiểu vì sao cư dân gọi vùng đất này là miền đá.",
        "distinctiveness": "Địa hình karst cổ phong hóa hàng triệu năm tạo ra các sống đá sắc, lởm chởm không lẫn với vùng núi khác.",
        "experiences": [
          "Quan sát cấu trúc vân đá và các bụi cây nhỏ bám trong khe đá.",
          "Chụp toàn cảnh vào lúc trời có mây xốp để tách rõ lớp núi đá phía sau."
        ],
        "preparation": [
          "Mang giày đế bám chắc vì mặt đá tai mèo sắc và dễ gây trơn trượt.",
          "Không leo ra sát mép vách đá hoặc bẻ đá làm kỷ niệm."
        ]
      },
      "location": {
        "address": {
          "text": "Khu vực vùng lõi cao nguyên đá Đồng Văn (vùng Hà Giang).",
          "sourceIds": [
            "commons_ha_giang_bai_da_mat_trang"
          ],
          "verification": {
            "status": "partial",
            "checkedOn": "2026-12-21",
            "note": "Tọa độ tham khảo khu vực; không thay thế điểm đỗ xe hoặc cổng vào đã kiểm chứng thực địa."
          }
        },
        "coordinates": {
          "latitude": 23.280947,
          "longitude": 105.363972,
          "pointType": "area_reference",
          "sourceIds": [
            "commons_ha_giang_bai_da_mat_trang"
          ],
          "verification": {
            "status": "source-backed",
            "checkedOn": "2026-12-21",
            "note": "Tọa độ tham khảo vùng lõi Cao nguyên đá Đồng Văn từ Wikipedia tiếng Việt."
          }
        }
      },
      "facts": [
        {
          "id": "bai-da-mat-trang-fact-1",
          "text": "Bãi đá nằm trong vùng cảnh quan đá vôi thuộc Công viên địa chất toàn cầu Cao nguyên đá Đồng Văn.",
          "kind": "editorial_draft",
          "sourceIds": [
            "commons_ha_giang_bai_da_mat_trang"
          ],
          "verification": {
            "status": "partial",
            "checkedOn": "2026-12-21"
          }
        }
      ],
      "practicalInfo": {
        "suggestedDuration": {
          "text": "30–60 phút dạo ngắm quanh lối đi an toàn.",
          "kind": "editorial_hint"
        },
        "safetyNotes": [
          {
            "text": "Đá tai mèo rất sắc; tránh chạy nhảy hoặc đi lại khi trời tối.",
            "kind": "editorial_hint"
          }
        ],
        "accessibility": [
          {
            "text": "Trên bản đồ hiện hành sau sắp xếp hành chính, khu vực Hà Giang thuộc tỉnh Tuyên Quang; tên vùng du lịch Hà Giang vẫn được giữ để tiện tra cứu.",
            "kind": "editorial_hint"
          }
        ]
      },
      "sources": [
        "commons_ha_giang_bai_da_mat_trang"
      ],
      "media": [
        {
          "role": "primary",
          "file": "images/ha-giang/bai-da-mat-trang.webp",
          "alt": "Bãi đá tai mèo xám nhấp nhô trước nền những đỉnh núi đá vôi Đồng Văn.",
          "width": 1400,
          "height": 933,
          "year": "2022",
          "dateLabel": "ảnh chụp năm 2022",
          "note": "Địa hình đá tai mèo đặc trưng tại Đồng Văn.",
          "author": "NKSTTSSHNVN",
          "workTitle": "Bãi đá mặt trăng Đồng Văn - NKS",
          "sourceUrl": "https://commons.wikimedia.org/wiki/File:B%C3%A3i_%C4%91%C3%A1_m%E1%BA%B7t_tr%C4%83ng_%C4%90%E1%BB%93ng_V%C4%83n_-_NKS.jpg",
          "sourceLabel": "Wikimedia Commons",
          "license": "CC BY-SA 4.0",
          "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
          "modification": "Đã đổi kích thước, bỏ metadata và chuyển sang WebP để tải nhanh hơn.",
          "rightsStatus": "approved",
          "sha256": "f1d6e03257b8524354e1a72065eeaf42962367ec6519ce455b4caa1cce45d982",
          "sourceIds": [
            "commons_ha_giang_bai_da_mat_trang"
          ]
        }
      ]
    },
    {
      "id": "thung-lung-du-gia",
      "destinationId": "ha-giang",
      "name": "Thung lũng Du Già",
      "groupIds": [
        "song-hem-vuc",
        "ruong-bac-thang",
        "ban-lang-cao-nguyen"
      ],
      "interests": [
        "thien-nhien",
        "binh-yen",
        "chup-anh"
      ],
      "recommendationReason": "Thung lũng lúa xanh – vàng bình yên ôm quanh bởi núi đá và mây sớm, lý tưởng để đi chậm và ở lại một đêm.",
      "mapsSearch": {
        "query": "Du Già, Hà Giang, Việt Nam",
        "note": "Liên kết tìm theo tên; kiểm tra đúng lối vào và điều kiện đường đi trước khi khởi hành."
      },
      "content": {
        "copyType": "editorial_draft",
        "introduction": "Rời xa những cung đèo đông xe, Du Già mở ra một thung lũng rộng với con đường nhỏ chạy giữa ruộng lúa, mái nhà sàn gỗ và dãy núi mờ mây bao quanh. Nhịp sống chậm rãi khiến nhiều du khách chọn dừng lại nghỉ qua đêm thay vì chỉ đi lướt qua.",
        "distinctiveness": "Sự kết hợp hài hòa giữa đồng lúa thung lũng, nhà sàn truyền thống và không gian núi đá yên tĩnh.",
        "experiences": [
          "Tản bộ theo lối nhỏ giữa ruộng lúa vào sáng sớm khi sương còn vắt ngang sườn núi.",
          "Dừng nghỉ uống trà bên mái hiên gỗ và trò chuyện cùng chủ nhà bản địa."
        ],
        "preparation": [
          "Đường vào Du Già có nhiều đoạn hẹp và dốc, nên đi ban ngày.",
          "Kiểm tra chỗ nghỉ và nhiên liệu xe trước khi rẽ vào thung lũng."
        ]
      },
      "location": {
        "address": {
          "text": "Khu vực xã Du Già (trước đây thuộc Yên Minh, vùng Hà Giang).",
          "sourceIds": [
            "commons_ha_giang_thung_lung_du_gia"
          ],
          "verification": {
            "status": "partial",
            "checkedOn": "2026-12-21",
            "note": "Tọa độ tham khảo khu vực; không thay thế điểm đỗ xe hoặc cổng vào đã kiểm chứng thực địa."
          }
        },
        "coordinates": {
          "latitude": 22.929595,
          "longitude": 105.226962,
          "pointType": "area_reference",
          "sourceIds": [
            "commons_ha_giang_thung_lung_du_gia"
          ],
          "verification": {
            "status": "source-backed",
            "checkedOn": "2026-12-21",
            "note": "Tọa độ thung lũng Du Già từ OpenStreetMap."
          }
        }
      },
      "facts": [
        {
          "id": "thung-lung-du-gia-fact-1",
          "text": "Du Già nằm trên tuyến nhánh phía nam cung vòng Hà Giang, nổi tiếng với cảnh quan thung lũng và cộng đồng bản địa.",
          "kind": "editorial_draft",
          "sourceIds": [
            "commons_ha_giang_thung_lung_du_gia"
          ],
          "verification": {
            "status": "partial",
            "checkedOn": "2026-12-21"
          }
        }
      ],
      "practicalInfo": {
        "suggestedDuration": {
          "text": "Nửa ngày đến một đêm nghỉ dưỡng yên tĩnh.",
          "kind": "editorial_hint"
        },
        "safetyNotes": [
          {
            "text": "Giữ gìn vệ sinh đồng lúa, không xả rác và hỏi ý kiến khi chụp ảnh gần nhà dân.",
            "kind": "editorial_hint"
          }
        ],
        "accessibility": [
          {
            "text": "Trên bản đồ hiện hành sau sắp xếp hành chính, khu vực Hà Giang thuộc tỉnh Tuyên Quang; tên vùng du lịch Hà Giang vẫn được giữ để tiện tra cứu.",
            "kind": "editorial_hint"
          }
        ]
      },
      "sources": [
        "commons_ha_giang_thung_lung_du_gia"
      ],
      "media": [
        {
          "role": "primary",
          "file": "images/ha-giang/thung-lung-du-gia.webp",
          "alt": "Thung lũng lúa chín vàng ở Du Già với nếp nhà sàn gỗ dưới làn mây núi.",
          "width": 1400,
          "height": 933,
          "year": "2023",
          "dateLabel": "ảnh chụp năm 2023",
          "note": "Cánh đồng lúa chín vàng và sương sớm tại Du Già.",
          "author": "NKSTTSSHNVN",
          "workTitle": "Du Già",
          "sourceUrl": "https://commons.wikimedia.org/wiki/File:Du_Gi%C3%A0.jpg",
          "sourceLabel": "Wikimedia Commons",
          "license": "CC BY-SA 4.0",
          "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
          "modification": "Đã đổi kích thước, bỏ metadata và chuyển sang WebP để tải nhanh hơn.",
          "rightsStatus": "approved",
          "sha256": "da6d44efaa8f8c7fe973369a58679e81046570af698b3e5417d95958aa713f1a",
          "sourceIds": [
            "commons_ha_giang_thung_lung_du_gia"
          ]
        }
      ]
    },
    {
      "id": "giang-chu-phin",
      "destinationId": "ha-giang",
      "name": "Bản Giàng Chu Phìn",
      "groupIds": [
        "ban-lang-cao-nguyen",
        "song-hem-vuc"
      ],
      "interests": [
        "thien-nhien",
        "van-hoa",
        "chup-anh"
      ],
      "recommendationReason": "Thung lũng cao nguyên vắng vẻ gần Mèo Vạc với cung đường đất mảnh lượn qua nương ngô và sườn núi đá.",
      "mapsSearch": {
        "query": "Giàng Chu Phìn, Mèo Vạc, Hà Giang, Việt Nam",
        "note": "Liên kết tìm theo tên; kiểm tra đúng lối vào và điều kiện đường đi trước khi khởi hành."
      },
      "content": {
        "copyType": "editorial_draft",
        "introduction": "Giàng Chu Phìn mang vẻ đẹp tĩnh lặng của vùng cao biên viễn: những sườn núi dốc đứng khép lại quanh thảm xanh nương rẫy và con đường nhỏ men theo triền đồi. Đây là góc nhìn chân thực về đời sống nương rẫy người Mông ngoài trục đường chính.",
        "distinctiveness": "Không gian thung lũng ít du khách, tách biệt với các điểm check-in đông đúc quanh Mã Pí Lèng.",
        "experiences": [
          "Quan sát cách người dân canh tác nương ngô xen giữa đá vôi trên triền dốc.",
          "Ngắm toàn cảnh thung lũng khi nắng chiều rọi xiên qua khe núi."
        ],
        "preparation": [
          "Tôn trọng không gian sinh hoạt của bản làng, hỏi trước nếu muốn chụp ảnh người dân.",
          "Chuẩn bị nước uống và kiểm tra lốp xe khi đi các tuyến đường nhánh."
        ]
      },
      "location": {
        "address": {
          "text": "Khu vực Giàng Chu Phìn, Mèo Vạc (vùng Hà Giang).",
          "sourceIds": [
            "commons_ha_giang_giang_chu_phin"
          ],
          "verification": {
            "status": "partial",
            "checkedOn": "2026-12-21",
            "note": "Tọa độ tham khảo khu vực; không thay thế điểm đỗ xe hoặc cổng vào đã kiểm chứng thực địa."
          }
        },
        "coordinates": {
          "latitude": 23.164376,
          "longitude": 105.408771,
          "pointType": "area_reference",
          "sourceIds": [
            "commons_ha_giang_giang_chu_phin"
          ],
          "verification": {
            "status": "source-backed",
            "checkedOn": "2026-12-21",
            "note": "Tọa độ tham khảo khu vực trung tâm Mèo Vạc từ OpenStreetMap; chưa xác minh riêng tọa độ điểm ngắm."
          }
        }
      },
      "facts": [
        {
          "id": "giang-chu-phin-fact-1",
          "text": "Giàng Chu Phìn là một xã vùng cao thuộc khu vực Mèo Vạc, phía bắc cung đường Hạnh Phúc.",
          "kind": "editorial_draft",
          "sourceIds": [
            "commons_ha_giang_giang_chu_phin"
          ],
          "verification": {
            "status": "partial",
            "checkedOn": "2026-12-21"
          }
        }
      ],
      "practicalInfo": {
        "suggestedDuration": {
          "text": "30–60 phút dừng ngắm cảnh dọc tuyến đường cao nguyên.",
          "kind": "editorial_hint"
        },
        "safetyNotes": [
          {
            "text": "Hạn chế đi sâu vào đường nhánh lạ khi trời sắp tối hoặc có mưa lớn.",
            "kind": "editorial_hint"
          }
        ],
        "accessibility": [
          {
            "text": "Trên bản đồ hiện hành sau sắp xếp hành chính, khu vực Hà Giang thuộc tỉnh Tuyên Quang; tên vùng du lịch Hà Giang vẫn được giữ để tiện tra cứu.",
            "kind": "editorial_hint"
          }
        ]
      },
      "sources": [
        "commons_ha_giang_giang_chu_phin"
      ],
      "media": [
        {
          "role": "primary",
          "file": "images/ha-giang/giang-chu-phin.webp",
          "alt": "Thung lũng xanh trải dài giữa hai dãy núi đá vôi cao tại Giàng Chu Phìn, Mèo Vạc.",
          "width": 1400,
          "height": 933,
          "year": "2023",
          "dateLabel": "ảnh chụp năm 2023",
          "note": "Khung cảnh thung lũng và sườn núi khu vực Giàng Chu Phìn.",
          "author": "Benjamin Smith",
          "workTitle": "Giàng Chu Phìn - 01",
          "sourceUrl": "https://commons.wikimedia.org/wiki/File:Gi%C3%A0ng_Chu_Ph%C3%ACn_-_01.jpg",
          "sourceLabel": "Wikimedia Commons",
          "license": "CC BY-SA 4.0",
          "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
          "modification": "Đã đổi kích thước, bỏ metadata và chuyển sang WebP để tải nhanh hơn.",
          "rightsStatus": "approved",
          "sha256": "938c784fa525368a2c844ecd5a4cdff7d37a0624a130465e34a5186f33e68af8",
          "sourceIds": [
            "commons_ha_giang_giang_chu_phin"
          ]
        }
      ]
    },
    {
      "id": "cho-phien-meo-vac",
      "destinationId": "ha-giang",
      "name": "Chợ phiên Mèo Vạc",
      "groupIds": [
        "van-hoa-di-san",
        "ban-lang-cao-nguyen"
      ],
      "interests": [
        "van-hoa",
        "am-thuc",
        "chup-anh"
      ],
      "recommendationReason": "Phiên chợ vùng cao rực rỡ sắc thổ cẩm, nơi cư dân các dân tộc vùng cực Bắc tụ họp mỗi cuối tuần.",
      "mapsSearch": {
        "query": "Chợ trung tâm Mèo Vạc, Hà Giang, Việt Nam",
        "note": "Liên kết tìm theo tên; kiểm tra đúng lối vào và điều kiện đường đi trước khi khởi hành."
      },
      "content": {
        "copyType": "editorial_draft",
        "introduction": "Chợ phiên Mèo Vạc là nhịp đập văn hóa của cả vùng núi đá: sáng sớm người dân từ khắp các sườn núi mang nông sản, vải lanh, bánh ngô và sản vật địa phương xuống chợ. Không khí vừa nhộn nhịp vừa ấm áp sắc màu trang phục truyền thống.",
        "distinctiveness": "Là một trong những chợ phiên vùng cao lớn và giàu bản sắc nhất trên Cao nguyên đá Đồng Văn.",
        "experiences": [
          "Đi chợ từ sớm khi hàng quán mới bày và sương vẫn còn phủ quanh thị trấn.",
          "Nếm thử thắng cố, mèn mén, xôi ngũ sắc hoặc bánh tam giác mạch tại các quầy địa phương."
        ],
        "preparation": [
          "Lịch chợ thường họp sáng Chủ nhật — nên kiểm tra trước ngày đi để không lỡ phiên.",
          "Mang tiền mặt lẻ và xin phép lịch sự trước khi chụp chân dung cận mặt."
        ]
      },
      "location": {
        "address": {
          "text": "Khu vực trung tâm Mèo Vạc (vùng Hà Giang).",
          "sourceIds": [
            "commons_ha_giang_cho_phien_meo_vac"
          ],
          "verification": {
            "status": "partial",
            "checkedOn": "2026-12-21",
            "note": "Tọa độ tham khảo khu vực; không thay thế điểm đỗ xe hoặc cổng vào đã kiểm chứng thực địa."
          }
        },
        "coordinates": {
          "latitude": 23.164376,
          "longitude": 105.408771,
          "pointType": "area_reference",
          "sourceIds": [
            "commons_ha_giang_cho_phien_meo_vac"
          ],
          "verification": {
            "status": "source-backed",
            "checkedOn": "2026-12-21",
            "note": "Tọa độ Chợ trung tâm Mèo Vạc từ OpenStreetMap."
          }
        }
      },
      "facts": [
        {
          "id": "cho-phien-meo-vac-fact-1",
          "text": "Chợ trung tâm Mèo Vạc là nơi giao thương, gặp gỡ quen thuộc của đồng bào Mông, Dao, Lô Lô, Giáy trong vùng.",
          "kind": "editorial_draft",
          "sourceIds": [
            "commons_ha_giang_cho_phien_meo_vac"
          ],
          "verification": {
            "status": "partial",
            "checkedOn": "2026-12-21"
          }
        }
      ],
      "practicalInfo": {
        "suggestedDuration": {
          "text": "1–2 giờ dạo chợ và thưởng thức ẩm thực.",
          "kind": "editorial_hint"
        },
        "safetyNotes": [
          {
            "text": "Giữ tư trang gọn gàng ở khu vực đông người và chọn hàng ăn nóng chín.",
            "kind": "editorial_hint"
          }
        ],
        "accessibility": [
          {
            "text": "Trên bản đồ hiện hành sau sắp xếp hành chính, khu vực Hà Giang thuộc tỉnh Tuyên Quang; tên vùng du lịch Hà Giang vẫn được giữ để tiện tra cứu.",
            "kind": "editorial_hint"
          }
        ]
      },
      "sources": [
        "commons_ha_giang_cho_phien_meo_vac"
      ],
      "media": [
        {
          "role": "primary",
          "file": "images/ha-giang/cho-phien-meo-vac.webp",
          "alt": "Phụ nữ vùng cao trong trang phục thổ cẩm rực rỡ tại chợ phiên Mèo Vạc.",
          "width": 1400,
          "height": 933,
          "year": "2023",
          "dateLabel": "ảnh chụp năm 2023",
          "note": "Không khí sinh hoạt và trang phục sắc màu tại chợ Mèo Vạc.",
          "author": "Benjamin Smith",
          "workTitle": "Mèo Vạc market - 01",
          "sourceUrl": "https://commons.wikimedia.org/wiki/File:M%C3%A8o_V%E1%BA%A1c_market_-_01.jpg",
          "sourceLabel": "Wikimedia Commons",
          "license": "CC BY-SA 4.0",
          "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
          "modification": "Đã đổi kích thước, bỏ metadata và chuyển sang WebP để tải nhanh hơn.",
          "rightsStatus": "approved",
          "sha256": "d9b0804afa23835f2529ce866761691d982383ea4c6cd3cd0baae9df962ba70a",
          "sourceIds": [
            "commons_ha_giang_cho_phien_meo_vac"
          ]
        }
      ]
    },
    {
      "id": "cho-tinh-khau-vai",
      "destinationId": "ha-giang",
      "name": "Chợ tình Khâu Vai",
      "groupIds": [
        "van-hoa-di-san"
      ],
      "interests": [
        "van-hoa",
        "lich-su",
        "chup-anh"
      ],
      "recommendationReason": "Phiên chợ giao duyên độc đáo gắn với truyền thuyết tình yêu vùng cao, họp rộn ràng vào dịp 27/3 âm lịch.",
      "mapsSearch": {
        "query": "Khâu Vai, Mèo Vạc, Hà Giang, Việt Nam",
        "note": "Liên kết tìm theo tên; kiểm tra đúng lối vào và điều kiện đường đi trước khi khởi hành."
      },
      "content": {
        "copyType": "editorial_draft",
        "introduction": "Khâu Vai nổi tiếng với phiên chợ phong lưu có lịch sử lâu đời, nơi những người thương cũ gặp lại nhau trong lời hát giao duyên và tiếng khèn giữa núi đá. Ngoài ngày hội chính, bản làng và đường vào Khâu Vai vẫn giữ nét trầm lắng, mộc mạc.",
        "distinctiveness": "Một biểu tượng văn hóa nhân văn đặc sắc của cộng đồng dân tộc vùng đông nam Mèo Vạc.",
        "experiences": [
          "Nếu trùng dịp lễ hội 27/3 âm lịch, hòa mình vào không gian khèn, sáo và trang phục truyền thống.",
          "Ngày thường có thể ghé tìm hiểu mê cung đá và cung đường đèo yên vắng quanh vùng."
        ],
        "preparation": [
          "Dịp lễ hội rất đông — nên đặt chỗ nghỉ sớm tại Mèo Vạc hoặc khu vực lân cận.",
          "Chú ý tôn trọng phong tục địa phương khi giao lưu cùng người dân."
        ]
      },
      "location": {
        "address": {
          "text": "Khu vực xã Khâu Vai, Mèo Vạc (vùng Hà Giang).",
          "sourceIds": [
            "commons_ha_giang_cho_tinh_khau_vai"
          ],
          "verification": {
            "status": "partial",
            "checkedOn": "2026-12-21",
            "note": "Tọa độ tham khảo khu vực; không thay thế điểm đỗ xe hoặc cổng vào đã kiểm chứng thực địa."
          }
        },
        "coordinates": {
          "latitude": 23.065,
          "longitude": 105.483,
          "pointType": "area_reference",
          "sourceIds": [
            "commons_ha_giang_cho_tinh_khau_vai"
          ],
          "verification": {
            "status": "source-backed",
            "checkedOn": "2026-12-21",
            "note": "Tọa độ Khâu Vai từ Wikipedia tiếng Việt."
          }
        }
      },
      "facts": [
        {
          "id": "cho-tinh-khau-vai-fact-1",
          "text": "Lễ hội chợ tình Khâu Vai thường gắn với ngày 27 tháng 3 âm lịch hằng năm.",
          "kind": "editorial_draft",
          "sourceIds": [
            "commons_ha_giang_cho_tinh_khau_vai"
          ],
          "verification": {
            "status": "partial",
            "checkedOn": "2026-12-21"
          }
        }
      ],
      "practicalInfo": {
        "suggestedDuration": {
          "text": "1–2 giờ tham quan (lâu hơn vào dịp lễ hội).",
          "kind": "editorial_hint"
        },
        "safetyNotes": [
          {
            "text": "Đường đến Khâu Vai có nhiều đoạn đèo hẹp; nên hạn chế di chuyển ban đêm.",
            "kind": "editorial_hint"
          }
        ],
        "accessibility": [
          {
            "text": "Trên bản đồ hiện hành sau sắp xếp hành chính, khu vực Hà Giang thuộc tỉnh Tuyên Quang; tên vùng du lịch Hà Giang vẫn được giữ để tiện tra cứu.",
            "kind": "editorial_hint"
          }
        ]
      },
      "sources": [
        "commons_ha_giang_cho_tinh_khau_vai"
      ],
      "media": [
        {
          "role": "primary",
          "file": "images/ha-giang/cho-tinh-khau-vai.webp",
          "alt": "Đông đảo người dân vùng cao trong trang phục truyền thống dạo chợ tình Khâu Vai.",
          "width": 1400,
          "height": 933,
          "year": "2011",
          "dateLabel": "ảnh chụp năm 2011",
          "note": "Không khí lễ hội và sinh hoạt cộng đồng tại chợ tình Khâu Vai.",
          "author": "Hoangvantoanajc",
          "workTitle": "Chợ tình Khau Vai",
          "sourceUrl": "https://commons.wikimedia.org/wiki/File:Ch%E1%BB%A3_t%C3%ACnh_Khau_Vai.jpg",
          "sourceLabel": "Wikimedia Commons",
          "license": "CC BY-SA 3.0",
          "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
          "modification": "Đã đổi kích thước, bỏ metadata và chuyển sang WebP để tải nhanh hơn.",
          "rightsStatus": "approved",
          "sha256": "b532993d50dcf44de1977e355a0f804c43c5b8bb9ffae85dd1a44b3bfe4fa31e",
          "sourceIds": [
            "commons_ha_giang_cho_tinh_khau_vai"
          ]
        }
      ]
    },
    {
      "id": "cot-moc-km0-ha-giang",
      "destinationId": "ha-giang",
      "name": "Cột mốc Km0 Hà Giang",
      "groupIds": [
        "van-hoa-di-san"
      ],
      "interests": [
        "lich-su",
        "chup-anh",
        "binh-yen"
      ],
      "recommendationReason": "Điểm khởi đầu mang tính biểu tượng của hành trình khám phá cao nguyên đá ngay trung tâm thành phố.",
      "mapsSearch": {
        "query": "Cột mốc Km0 Hà Giang, Việt Nam",
        "note": "Liên kết tìm theo tên; kiểm tra đúng lối vào và điều kiện đường đi trước khi khởi hành."
      },
      "content": {
        "copyType": "editorial_draft",
        "introduction": "Với nhiều người lần đầu đặt chân tới cực Bắc, cột mốc Km0 là nơi bắt đầu đúng nghĩa cho chuyến đi chậm qua miền đá. Nằm bên bờ sông Lô rợp bóng cây, khu công viên thoáng đãng phù hợp để dạo bộ trước giờ xuất phát lên Quản Bạ.",
        "distinctiveness": "Mốc khởi đầu trục Quốc lộ 2 và là dấu hẹn quen thuộc của mọi hành trình vòng cung Hà Giang.",
        "experiences": [
          "Chụp ảnh kỷ niệm mở đầu chuyến đi dưới hàng cây rợp mát bên công viên 26/3.",
          "Dạo dọc bờ sông Lô gần đó và thưởng thức bữa sáng địa phương trước khi lên đèo."
        ],
        "preparation": [
          "Có thể hơi đông vào sáng cuối tuần; ghé sớm giúp không gian thoáng hơn.",
          "Chuẩn bị sẵn xăng, nước và áo mưa trước khi rời khu trung tâm."
        ]
      },
      "location": {
        "address": {
          "text": "Công viên 26/3, đường Nguyễn Trãi, khu vực trung tâm Hà Giang.",
          "sourceIds": [
            "commons_ha_giang_cot_moc_km0_ha_giang"
          ],
          "verification": {
            "status": "partial",
            "checkedOn": "2026-12-21",
            "note": "Tọa độ tham khảo khu vực; không thay thế điểm đỗ xe hoặc cổng vào đã kiểm chứng thực địa."
          }
        },
        "coordinates": {
          "latitude": 22.8168,
          "longitude": 104.980738,
          "pointType": "area_reference",
          "sourceIds": [
            "commons_ha_giang_cot_moc_km0_ha_giang"
          ],
          "verification": {
            "status": "source-backed",
            "checkedOn": "2026-12-21",
            "note": "Tọa độ tham khảo khu vực trung tâm Hà Giang từ Wikipedia tiếng Việt."
          }
        }
      },
      "facts": [
        {
          "id": "cot-moc-km0-ha-giang-fact-1",
          "text": "Cột mốc Km0 nằm ngay công viên đối diện quảng trường 26/3 bên sông Lô.",
          "kind": "editorial_draft",
          "sourceIds": [
            "commons_ha_giang_cot_moc_km0_ha_giang"
          ],
          "verification": {
            "status": "partial",
            "checkedOn": "2026-12-21"
          }
        }
      ],
      "practicalInfo": {
        "suggestedDuration": {
          "text": "15–30 phút dừng chân trước khi khởi hành lên cao nguyên đá.",
          "kind": "editorial_hint"
        },
        "safetyNotes": [
          {
            "text": "Chú ý quan sát xe cộ khi qua đường Nguyễn Trãi phía trước công viên.",
            "kind": "editorial_hint"
          }
        ],
        "accessibility": [
          {
            "text": "Trên bản đồ hiện hành sau sắp xếp hành chính, khu vực Hà Giang thuộc tỉnh Tuyên Quang; tên vùng du lịch Hà Giang vẫn được giữ để tiện tra cứu.",
            "kind": "editorial_hint"
          }
        ]
      },
      "sources": [
        "commons_ha_giang_cot_moc_km0_ha_giang"
      ],
      "media": [
        {
          "role": "primary",
          "file": "images/ha-giang/cot-moc-km0-ha-giang.webp",
          "alt": "Cột mốc đá Km0 Hà Giang đặt dưới hàng cây xanh tại khu công viên trung tâm.",
          "width": 1400,
          "height": 933,
          "year": "2014",
          "dateLabel": "ảnh chụp năm 2014",
          "note": "Điểm khởi hành quen thuộc của hành trình Hà Giang.",
          "author": "Vuong Tri Binh",
          "workTitle": "Ha Giang Km0 in 2014 01",
          "sourceUrl": "https://commons.wikimedia.org/wiki/File:Ha_Giang_Km0_in_2014_01.jpg",
          "sourceLabel": "Wikimedia Commons",
          "license": "CC BY-SA 4.0",
          "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
          "modification": "Đã đổi kích thước, bỏ metadata và chuyển sang WebP để tải nhanh hơn.",
          "rightsStatus": "approved",
          "sha256": "04508162d46bbc1c542af1b9473ca51f6e81bc281ea355113536963ee3514dcf",
          "sourceIds": [
            "commons_ha_giang_cot_moc_km0_ha_giang"
          ]
        }
      ]
    },
    {
      "id": "cau-treo-ban-nhung",
      "destinationId": "ha-giang",
      "name": "Cầu treo Bản Nhùng",
      "groupIds": [
        "song-hem-vuc",
        "ruong-bac-thang"
      ],
      "interests": [
        "thien-nhien",
        "binh-yen",
        "chup-anh"
      ],
      "recommendationReason": "Cây cầu treo mộc mạc bắc qua dòng suối đá trắng xóa giữa thung lũng xanh rì và ruộng lúa Hoàng Su Phì.",
      "mapsSearch": {
        "query": "Bản Nhùng, Hoàng Su Phì, Hà Giang, Việt Nam",
        "note": "Liên kết tìm theo tên; kiểm tra đúng lối vào và điều kiện đường đi trước khi khởi hành."
      },
      "content": {
        "copyType": "editorial_draft",
        "introduction": "Bắc qua khe suối đá mát lạnh chảy xiết dưới tán rừng xanh, cầu treo Bản Nhùng nối những triền ruộng bậc thang hai bên bờ. Tiếng nước va vào đá và sắc lúa ven bờ mang đến cảm giác tách biệt hoàn toàn với phố thị.",
        "distinctiveness": "Sự kết hợp giản dị giữa cây cầu dân sinh treo dây thép, suối đá trong và bậc ruộng núi rừng.",
        "experiences": [
          "Đứng giữa cầu nghe tiếng suối chảy và ngắm bậc ruộng lúa men theo triền dốc.",
          "Dạo chậm dọc bờ suối vào ngày khô ráo để cảm nhận không khí mát lạnh."
        ],
        "preparation": [
          "Mùa mưa nước suối dâng nhanh — tuyệt đối không xuống lội dòng chảy xiết.",
          "Đi bộ qua cầu chậm rãi khi mặt cầu ẩm."
        ]
      },
      "location": {
        "address": {
          "text": "Khu vực xã Bản Nhùng, Hoàng Su Phì (vùng Hà Giang).",
          "sourceIds": [
            "commons_ha_giang_cau_treo_ban_nhung"
          ],
          "verification": {
            "status": "partial",
            "checkedOn": "2026-12-21",
            "note": "Tọa độ tham khảo khu vực; không thay thế điểm đỗ xe hoặc cổng vào đã kiểm chứng thực địa."
          }
        },
        "coordinates": {
          "latitude": 22.74278,
          "longitude": 104.680053,
          "pointType": "area_reference",
          "sourceIds": [
            "commons_ha_giang_cau_treo_ban_nhung"
          ],
          "verification": {
            "status": "source-backed",
            "checkedOn": "2026-12-21",
            "note": "Tọa độ tham khảo khu vực trung tâm Hoàng Su Phì từ OpenStreetMap; chưa xác minh riêng tọa độ cầu treo."
          }
        }
      },
      "facts": [
        {
          "id": "cau-treo-ban-nhung-fact-1",
          "text": "Bản Nhùng thuộc khu vực vùng núi phía tây Hoàng Su Phì, nổi tiếng với cảnh quan suối rừng và ruộng bậc thang.",
          "kind": "editorial_draft",
          "sourceIds": [
            "commons_ha_giang_cau_treo_ban_nhung"
          ],
          "verification": {
            "status": "partial",
            "checkedOn": "2026-12-21"
          }
        }
      ],
      "practicalInfo": {
        "suggestedDuration": {
          "text": "20–40 phút dừng chân và đi dạo.",
          "kind": "editorial_hint"
        },
        "safetyNotes": [
          {
            "text": "Không tụ tập quá đông người cùng lúc trên nhịp cầu treo; cẩn thận trơn trượt.",
            "kind": "editorial_hint"
          }
        ],
        "accessibility": [
          {
            "text": "Trên bản đồ hiện hành sau sắp xếp hành chính, khu vực Hà Giang thuộc tỉnh Tuyên Quang; tên vùng du lịch Hà Giang vẫn được giữ để tiện tra cứu.",
            "kind": "editorial_hint"
          }
        ]
      },
      "sources": [
        "commons_ha_giang_cau_treo_ban_nhung"
      ],
      "media": [
        {
          "role": "primary",
          "file": "images/ha-giang/cau-treo-ban-nhung.webp",
          "alt": "Cây cầu treo dân sinh bắc ngang dòng suối đá trắng xóa giữa rừng cây và ruộng lúa Hoàng Su Phì.",
          "width": 1400,
          "height": 933,
          "year": "2022",
          "dateLabel": "ảnh chụp năm 2022",
          "note": "Khung cảnh cầu treo và suối đá khu vực Bản Nhùng.",
          "author": "NKSTTSSHNVN",
          "workTitle": "Cầu treo Bản Nhùng - NKS",
          "sourceUrl": "https://commons.wikimedia.org/wiki/File:C%E1%BA%A7u_treo_B%E1%BA%A3n_Nh%C3%B9ng_-_NKS.jpg",
          "sourceLabel": "Wikimedia Commons",
          "license": "CC BY-SA 4.0",
          "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
          "modification": "Đã đổi kích thước, bỏ metadata và chuyển sang WebP để tải nhanh hơn.",
          "rightsStatus": "approved",
          "sha256": "960d3199e4666c2cff71952762d87f8a98c90ada24d178cee06869901a078321",
          "sourceIds": [
            "commons_ha_giang_cau_treo_ban_nhung"
          ]
        }
      ]
    },
    {
      "id": "ruong-bac-thang-yen-minh",
      "destinationId": "ha-giang",
      "name": "Ruộng bậc thang Yên Minh",
      "groupIds": [
        "ruong-bac-thang",
        "ban-lang-cao-nguyen"
      ],
      "interests": [
        "thien-nhien",
        "chup-anh",
        "binh-yen"
      ],
      "recommendationReason": "Những dải ruộng bậc thang uốn lượn mềm mại giữa núi rừng Yên Minh, xanh mát mùa nước và óng ả mùa thu.",
      "mapsSearch": {
        "query": "Yên Minh, Hà Giang, Việt Nam",
        "note": "Liên kết tìm theo tên; kiểm tra đúng lối vào và điều kiện đường đi trước khi khởi hành."
      },
      "content": {
        "copyType": "editorial_draft",
        "introduction": "Không dốc đứng như vùng cao phía tây, ruộng bậc thang Yên Minh trải nhẹ theo sườn đồi thoáng đãng bên trục đường đi Đồng Văn. Vào dịp cuối hè đầu thu, các lớp lúa chuyển từ xanh ngọc sang vàng dịu dưới nền trời rộng.",
        "distinctiveness": "Nhịp đường cong mềm mại của ruộng lúa xen kẽ nương chè, rừng thông và lối mòn ven đồi.",
        "experiences": [
          "Dừng ngắm cảnh trên triền đồi cao để thấy toàn bộ các tầng ruộng nối tiếp nhau.",
          "Kết hợp với hành trình qua rừng thông Yên Minh và dốc Thẩm Mã."
        ],
        "preparation": [
          "Mùa lúa đẹp thường rơi vào khoảng tháng 8–10 tùy thời tiết từng năm.",
          "Đi chậm, tránh giẫm vào bờ ruộng canh tác của người dân."
        ]
      },
      "location": {
        "address": {
          "text": "Khu vực Yên Minh trên tuyến Quản Bạ – Đồng Văn (vùng Hà Giang).",
          "sourceIds": [
            "commons_ha_giang_ruong_bac_thang_yen_minh"
          ],
          "verification": {
            "status": "partial",
            "checkedOn": "2026-12-21",
            "note": "Tọa độ tham khảo khu vực; không thay thế điểm đỗ xe hoặc cổng vào đã kiểm chứng thực địa."
          }
        },
        "coordinates": {
          "latitude": 23.117204,
          "longitude": 105.149123,
          "pointType": "area_reference",
          "sourceIds": [
            "commons_ha_giang_ruong_bac_thang_yen_minh"
          ],
          "verification": {
            "status": "source-backed",
            "checkedOn": "2026-12-21",
            "note": "Tọa độ khu vực xã Yên Minh từ OpenStreetMap."
          }
        }
      },
      "facts": [
        {
          "id": "ruong-bac-thang-yen-minh-fact-1",
          "text": "Yên Minh là điểm dừng trung chuyển quan trọng nằm giữa Quản Bạ và cao nguyên đá Đồng Văn.",
          "kind": "editorial_draft",
          "sourceIds": [
            "commons_ha_giang_ruong_bac_thang_yen_minh"
          ],
          "verification": {
            "status": "partial",
            "checkedOn": "2026-12-21"
          }
        }
      ],
      "practicalInfo": {
        "suggestedDuration": {
          "text": "20–40 phút ngắm cảnh dọc đường.",
          "kind": "editorial_hint"
        },
        "safetyNotes": [
          {
            "text": "Giữ khoảng cách với mép đường đèo và chỉ dừng xe tại bãi bằng phẳng.",
            "kind": "editorial_hint"
          }
        ],
        "accessibility": [
          {
            "text": "Trên bản đồ hiện hành sau sắp xếp hành chính, khu vực Hà Giang thuộc tỉnh Tuyên Quang; tên vùng du lịch Hà Giang vẫn được giữ để tiện tra cứu.",
            "kind": "editorial_hint"
          }
        ]
      },
      "sources": [
        "commons_ha_giang_ruong_bac_thang_yen_minh"
      ],
      "media": [
        {
          "role": "primary",
          "file": "images/ha-giang/ruong-bac-thang-yen-minh.webp",
          "alt": "Các tầng ruộng bậc thang xanh ngắt và ngả vàng uốn lượn giữa sườn đồi Yên Minh.",
          "width": 1400,
          "height": 933,
          "year": "2018",
          "dateLabel": "ảnh chụp năm 2018",
          "note": "Ruộng bậc thang Yên Minh chuyển sắc vào đầu thu.",
          "author": "The original uploader was BacLuong at Vietnamese Wikipedia.",
          "workTitle": "Autumn comes on TerraceField-YenMinh HaGiang Vietnam",
          "sourceUrl": "https://commons.wikimedia.org/wiki/File:Autumn_comes_on_TerraceField-YenMinh_HaGiang_Vietnam.jpg",
          "sourceLabel": "Wikimedia Commons",
          "license": "Public domain",
          "licenseUrl": "https://commons.wikimedia.org",
          "modification": "Đã đổi kích thước, bỏ metadata và chuyển sang WebP để tải nhanh hơn.",
          "rightsStatus": "approved",
          "sha256": "51443982c63b06b5daf01259bbe3b20d94dbd4a1d92058fc95fa2f0ab0562f10",
          "sourceIds": [
            "commons_ha_giang_ruong_bac_thang_yen_minh"
          ]
        }
      ]
    },
    {
      "id": "thung-lung-pa-vi",
      "destinationId": "ha-giang",
      "name": "Thung lũng Pả Vi",
      "groupIds": [
        "song-hem-vuc",
        "ban-lang-cao-nguyen",
        "van-hoa-di-san"
      ],
      "interests": [
        "thien-nhien",
        "van-hoa",
        "binh-yen"
      ],
      "recommendationReason": "Thung lũng bằng phẳng dưới chân đèo Mã Pí Lèng với đồng cỏ xanh, nếp nhà trình tường người Mông và bầu không khí tĩnh lặng.",
      "mapsSearch": {
        "query": "Pả Vi, Mèo Vạc, Hà Giang, Việt Nam",
        "note": "Liên kết tìm theo tên; kiểm tra đúng lối vào và điều kiện đường đi trước khi khởi hành."
      },
      "content": {
        "copyType": "editorial_draft",
        "introduction": "Nằm ngay dưới chân đèo Mã Pí Lèng và kề bên lối xuống sông Nho Quế, Pả Vi mở ra khoảng thung lũng dịu mắt giữa hai bức tường núi đá cao. Buổi sáng, khói bếp và sương nhẹ vờn qua đồng xanh tạo cảm giác yên ả khó quên.",
        "distinctiveness": "Là điểm dừng nghỉ lý tưởng kết nối đèo Mã Pí Lèng, hẻm Tu Sản và làng văn hóa Pả Vi Hạ.",
        "experiences": [
          "Dạo bộ buổi sáng qua các lối đá quanh làng trình tường người Mông.",
          "Ngồi ngắm ánh nắng xuyên qua khe núi phía Mã Pí Lèng sau một ngày đi đèo."
        ],
        "preparation": [
          "Đặt trước nơi lưu trú nếu định nghỉ đêm mùa cao điểm hoa tam giác mạch.",
          "Mang áo ấm vì ban đêm trong thung lũng khá lạnh."
        ]
      },
      "location": {
        "address": {
          "text": "Khu vực Pả Vi, Quốc lộ 4C, Mèo Vạc (vùng Hà Giang).",
          "sourceIds": [
            "commons_ha_giang_thung_lung_pa_vi"
          ],
          "verification": {
            "status": "partial",
            "checkedOn": "2026-12-21",
            "note": "Tọa độ tham khảo khu vực; không thay thế điểm đỗ xe hoặc cổng vào đã kiểm chứng thực địa."
          }
        },
        "coordinates": {
          "latitude": 23.206305,
          "longitude": 105.416669,
          "pointType": "area_reference",
          "sourceIds": [
            "commons_ha_giang_thung_lung_pa_vi"
          ],
          "verification": {
            "status": "source-backed",
            "checkedOn": "2026-12-21",
            "note": "Tọa độ Pả Vi từ OpenStreetMap."
          }
        }
      },
      "facts": [
        {
          "id": "thung-lung-pa-vi-fact-1",
          "text": "Pả Vi nằm trên tuyến Quốc lộ 4C giữa chân đèo Mã Pí Lèng và thị trấn Mèo Vạc.",
          "kind": "editorial_draft",
          "sourceIds": [
            "commons_ha_giang_thung_lung_pa_vi"
          ],
          "verification": {
            "status": "partial",
            "checkedOn": "2026-12-21"
          }
        }
      ],
      "practicalInfo": {
        "suggestedDuration": {
          "text": "1 giờ dạo làng hoặc nghỉ qua đêm.",
          "kind": "editorial_hint"
        },
        "safetyNotes": [
          {
            "text": "Giữ trật tự yên tĩnh vào buổi tối trong khu vực làng cộng đồng.",
            "kind": "editorial_hint"
          }
        ],
        "accessibility": [
          {
            "text": "Trên bản đồ hiện hành sau sắp xếp hành chính, khu vực Hà Giang thuộc tỉnh Tuyên Quang; tên vùng du lịch Hà Giang vẫn được giữ để tiện tra cứu.",
            "kind": "editorial_hint"
          }
        ]
      },
      "sources": [
        "commons_ha_giang_thung_lung_pa_vi"
      ],
      "media": [
        {
          "role": "primary",
          "file": "images/ha-giang/thung-lung-pa-vi.webp",
          "alt": "Thung lũng Pả Vi xanh mướt với những ụ rơm dưới chân dãy núi đá vôi Mèo Vạc.",
          "width": 1400,
          "height": 933,
          "year": "2019",
          "dateLabel": "ảnh chụp năm 2019",
          "note": "Đồng xanh và dãy núi đá bao quanh thung lũng Pả Vi.",
          "author": "BacLuong",
          "workTitle": "Ancient river valley in PaVi HaGiang Vietnam",
          "sourceUrl": "https://commons.wikimedia.org/wiki/File:Ancient_river_valley_in_PaVi_HaGiang_Vietnam.jpg",
          "sourceLabel": "Wikimedia Commons",
          "license": "CC BY-SA 4.0",
          "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
          "modification": "Đã đổi kích thước, bỏ metadata và chuyển sang WebP để tải nhanh hơn.",
          "rightsStatus": "approved",
          "sha256": "fb0b422f148d71c5e9b1b9253010f61f6f53570515ae1445ceb2369b97f1a0ac",
          "sourceIds": [
            "commons_ha_giang_thung_lung_pa_vi"
          ]
        }
      ]
    },
    {
      "id": "cao-nguyen-sa-phin",
      "destinationId": "ha-giang",
      "name": "Cao nguyên Sà Phìn",
      "groupIds": [
        "ban-lang-cao-nguyen",
        "cung-duong-deo"
      ],
      "interests": [
        "thien-nhien",
        "van-hoa",
        "chup-anh"
      ],
      "recommendationReason": "Thung lũng đá vôi bao quanh bởi những đỉnh chóp nhọn cân đối và hàng sa mộc trầm mặc cạnh Dinh thự họ Vương.",
      "mapsSearch": {
        "query": "Sà Phìn, Đồng Văn, Hà Giang, Việt Nam",
        "note": "Liên kết tìm theo tên; kiểm tra đúng lối vào và điều kiện đường đi trước khi khởi hành."
      },
      "content": {
        "copyType": "editorial_draft",
        "introduction": "Sà Phìn gây ấn tượng với những ngọn núi đá vôi hình chóp vây quanh thung lũng yên tĩnh, điểm xuyết hàng cây sa mộc cao vút và nếp nhà cổ. Khung cảnh mang nét trầm mặc, sâu lắng hơn khi tách khỏi tuyến đường xe cộ chính.",
        "distinctiveness": "Địa mạo núi chóp cân đối kết hợp cùng không gian lịch sử xung quanh Dinh thự họ Vương.",
        "experiences": [
          "Đi dạo chậm quanh đường đồi để quan sát dáng núi chóp Sà Phìn từ xa.",
          "Kết hợp tham quan Dinh thự họ Vương ngay trong cùng thung lũng."
        ],
        "preparation": [
          "Buổi sáng nắng nhẹ cho màu núi và hàng thông sa mộc lên rõ nét nhất.",
          "Mùa đông có thể xuất hiện sương muối sớm trên mặt đất."
        ]
      },
      "location": {
        "address": {
          "text": "Thung lũng Sà Phìn, Đồng Văn (vùng Hà Giang).",
          "sourceIds": [
            "commons_ha_giang_cao_nguyen_sa_phin"
          ],
          "verification": {
            "status": "partial",
            "checkedOn": "2026-12-21",
            "note": "Tọa độ tham khảo khu vực; không thay thế điểm đỗ xe hoặc cổng vào đã kiểm chứng thực địa."
          }
        },
        "coordinates": {
          "latitude": 23.258056,
          "longitude": 105.248611,
          "pointType": "area_reference",
          "sourceIds": [
            "commons_ha_giang_cao_nguyen_sa_phin"
          ],
          "verification": {
            "status": "source-backed",
            "checkedOn": "2026-12-21",
            "note": "Tọa độ Sà Phìn từ Wikipedia tiếng Việt."
          }
        }
      },
      "facts": [
        {
          "id": "cao-nguyen-sa-phin-fact-1",
          "text": "Sà Phìn là vùng thung lũng gắn liền với lịch sử di tích kiến trúc nghệ thuật Dinh thự họ Vương.",
          "kind": "editorial_draft",
          "sourceIds": [
            "commons_ha_giang_cao_nguyen_sa_phin"
          ],
          "verification": {
            "status": "partial",
            "checkedOn": "2026-12-21"
          }
        }
      ],
      "practicalInfo": {
        "suggestedDuration": {
          "text": "30–60 phút dạo ngắm cùng lượt thăm Dinh thự họ Vương.",
          "kind": "editorial_hint"
        },
        "safetyNotes": [
          {
            "text": "Giữ vệ sinh môi trường và không tự ý đi vào đất canh tác của người dân.",
            "kind": "editorial_hint"
          }
        ],
        "accessibility": [
          {
            "text": "Trên bản đồ hiện hành sau sắp xếp hành chính, khu vực Hà Giang thuộc tỉnh Tuyên Quang; tên vùng du lịch Hà Giang vẫn được giữ để tiện tra cứu.",
            "kind": "editorial_hint"
          }
        ]
      },
      "sources": [
        "commons_ha_giang_cao_nguyen_sa_phin"
      ],
      "media": [
        {
          "role": "primary",
          "file": "images/ha-giang/cao-nguyen-sa-phin.webp",
          "alt": "Những ngọn núi đá vôi hình chóp phủ cây xanh bao lấy thung lũng và hàng sa mộc tại Sà Phìn.",
          "width": 1400,
          "height": 933,
          "year": "2015",
          "dateLabel": "ảnh chụp năm 2015",
          "note": "Cảnh quan núi chóp và bản làng vùng thung lũng Sà Phìn.",
          "author": "BacLuong at Vietnamese Wikipedia",
          "workTitle": "SaPhin HaGiang Vietnam",
          "sourceUrl": "https://commons.wikimedia.org/wiki/File:SaPhin_HaGiang_Vietnam.JPG",
          "sourceLabel": "Wikimedia Commons",
          "license": "Public domain",
          "licenseUrl": "https://commons.wikimedia.org",
          "modification": "Đã đổi kích thước, bỏ metadata và chuyển sang WebP để tải nhanh hơn.",
          "rightsStatus": "approved",
          "sha256": "f83d8125f2b92148ad7e6a8988751af66fa8632f837c82cc3e2168c0eeff715e",
          "sourceIds": [
            "commons_ha_giang_cao_nguyen_sa_phin"
          ]
        }
      ]
    }
  ],
  "sources": [
    {
      "id": "wiki_vi_ma_pi_leng",
      "title": "Đèo Mã Pí Lèng",
      "publisher": "Wikipedia tiếng Việt",
      "url": "https://vi.wikipedia.org/wiki/%C4%90%C3%A8o_M%C3%A3_P%C3%AD_L%C3%A8ng",
      "checkedOn": "2026-12-21"
    },
    {
      "id": "wiki_vi_nho_que",
      "title": "Sông Nho Quế",
      "publisher": "Wikipedia tiếng Việt",
      "url": "https://vi.wikipedia.org/wiki/S%C3%B4ng_Nho_Qu%E1%BA%BF",
      "checkedOn": "2026-12-21"
    },
    {
      "id": "wiki_vi_lung_cu",
      "title": "Cột cờ Lũng Cú",
      "publisher": "Wikipedia tiếng Việt",
      "url": "https://vi.wikipedia.org/wiki/C%E1%BB%99t_c%E1%BB%9D_L%C5%A9ng_C%C3%BA",
      "checkedOn": "2026-12-21"
    },
    {
      "id": "wiki_vi_pho_co_dong_van",
      "title": "Phố cổ Đồng Văn",
      "publisher": "Wikipedia tiếng Việt",
      "url": "https://vi.wikipedia.org/wiki/Ph%E1%BB%91_c%E1%BB%95_%C4%90%E1%BB%93ng_V%C4%83n",
      "checkedOn": "2026-12-21"
    },
    {
      "id": "wiki_vi_dinh_vuong",
      "title": "Dinh thự họ Vương",
      "publisher": "Wikipedia tiếng Việt",
      "url": "https://vi.wikipedia.org/wiki/Dinh_th%E1%BB%B1_h%E1%BB%8D_V%C6%B0%C6%A1ng",
      "checkedOn": "2026-12-21"
    },
    {
      "id": "osm_dinh_vua_meo",
      "title": "Dinh Vua Mèo trên OpenStreetMap",
      "publisher": "OpenStreetMap contributors",
      "url": "https://www.openstreetmap.org/search?query=23.2562484,105.2620885",
      "checkedOn": "2026-12-21"
    },
    {
      "id": "osm_ban_luoc",
      "title": "Bản Luốc (Hoàng Su Phì) trên OpenStreetMap",
      "publisher": "OpenStreetMap contributors",
      "url": "https://www.openstreetmap.org/search?query=22.6956793,104.6767359",
      "checkedOn": "2026-12-21"
    },
    {
      "id": "wiki_en_dong_van_geopark",
      "title": "Đồng Văn Karst Plateau Geopark",
      "publisher": "Wikipedia tiếng Anh",
      "url": "https://en.wikipedia.org/wiki/%C4%90%E1%BB%93ng_V%C4%83n_Karst_Plateau_Geopark",
      "checkedOn": "2026-12-21"
    },
    {
      "id": "commons_ha_giang_deo_ma_pi_leng",
      "title": "Ảnh Wikimedia Commons: Đèo Mã Pí Lèng 2022",
      "publisher": "Wikimedia Commons",
      "url": "https://commons.wikimedia.org/wiki/File:%C4%90%C3%A8o_M%C3%A3_P%C3%AD_L%C3%A8ng_2022.jpg",
      "publishedOn": "2022-04-05",
      "checkedOn": "2026-12-21"
    },
    {
      "id": "commons_ha_giang_song_nho_que",
      "title": "Ảnh Wikimedia Commons: Hẻm Tu Sản 2-2022",
      "publisher": "Wikimedia Commons",
      "url": "https://commons.wikimedia.org/wiki/File:H%E1%BA%BBm_Tu_S%E1%BA%A3n_2-2022.jpg",
      "publishedOn": "2022-04-05",
      "checkedOn": "2026-12-21"
    },
    {
      "id": "commons_ha_giang_cot_co_lung_cu",
      "title": "Ảnh Wikimedia Commons: Toàn cảnh Cột cờ Lũng Cú",
      "publisher": "Wikimedia Commons",
      "url": "https://commons.wikimedia.org/wiki/File:To%C3%A0n_c%E1%BA%A3nh.jpg",
      "publishedOn": "2013-09-07",
      "checkedOn": "2026-12-21"
    },
    {
      "id": "commons_ha_giang_pho_co_dong_van",
      "title": "Ảnh Wikimedia Commons: Phố cổ Đồng Văn",
      "publisher": "Wikimedia Commons",
      "url": "https://commons.wikimedia.org/wiki/File:Ph%E1%BB%97_C%E1%BB%95.jpg",
      "publishedOn": "2013-09-07",
      "checkedOn": "2026-12-21"
    },
    {
      "id": "commons_ha_giang_dinh_vua_meo",
      "title": "Ảnh Wikimedia Commons: Dinh vua Mèo, Hà Giang",
      "publisher": "Wikimedia Commons",
      "url": "https://commons.wikimedia.org/wiki/File:Dinh_vua_M%C3%A8o,_H%C3%A0_Giang_-_NKS.jpg",
      "publishedOn": "2022-04-14",
      "checkedOn": "2026-12-21"
    },
    {
      "id": "commons_ha_giang_hoang_su_phi",
      "title": "Ảnh Wikimedia Commons: Ruộng bậc thang Bản Luốc",
      "publisher": "Wikimedia Commons",
      "url": "https://commons.wikimedia.org/wiki/File:B%E1%BA%A3n_Lu%E1%BB%91c_-_NKS.jpg",
      "publishedOn": "2022-09-30",
      "checkedOn": "2026-12-21"
    },
    {
      "id": "commons_ha_giang_doc_tham_ma",
      "title": "Ảnh Wikimedia Commons: Dốc Thẩm Mã 2022 - NKS.jpg",
      "publisher": "Wikimedia Commons",
      "url": "https://commons.wikimedia.org/wiki/File:D%E1%BB%91c_Th%E1%BA%A9m_M%C3%A3_2022_-_NKS.jpg",
      "publishedOn": "2022-04-14",
      "checkedOn": "2026-12-21"
    },
    {
      "id": "commons_ha_giang_doc_bac_sum",
      "title": "Ảnh Wikimedia Commons: Dốc Bắc Sum (46762031595).jpg",
      "publisher": "Wikimedia Commons",
      "url": "https://commons.wikimedia.org/wiki/File:D%E1%BB%91c_B%E1%BA%AFc_Sum_(46762031595).jpg",
      "publishedOn": "2019-04-15",
      "checkedOn": "2026-12-21"
    },
    {
      "id": "commons_ha_giang_nui_doi_quan_ba",
      "title": "Ảnh Wikimedia Commons: Núi Cô Tiên, Quản Bạ (47742798901).jpg",
      "publisher": "Wikimedia Commons",
      "url": "https://commons.wikimedia.org/wiki/File:N%C3%BAi_C%C3%B4_Ti%C3%AAn,_Qu%E1%BA%A3n_B%E1%BA%A1_(47742798901).jpg",
      "publishedOn": "2019-04-15",
      "checkedOn": "2026-12-21"
    },
    {
      "id": "commons_ha_giang_bai_da_mat_trang",
      "title": "Ảnh Wikimedia Commons: Bãi đá mặt trăng Đồng Văn - NKS.jpg",
      "publisher": "Wikimedia Commons",
      "url": "https://commons.wikimedia.org/wiki/File:B%C3%A3i_%C4%91%C3%A1_m%E1%BA%B7t_tr%C4%83ng_%C4%90%E1%BB%93ng_V%C4%83n_-_NKS.jpg",
      "publishedOn": "2022-12-22",
      "checkedOn": "2026-12-21"
    },
    {
      "id": "commons_ha_giang_thung_lung_du_gia",
      "title": "Ảnh Wikimedia Commons: Du Già.jpg",
      "publisher": "Wikimedia Commons",
      "url": "https://commons.wikimedia.org/wiki/File:Du_Gi%C3%A0.jpg",
      "publishedOn": "2023-01-04",
      "checkedOn": "2026-12-21"
    },
    {
      "id": "commons_ha_giang_giang_chu_phin",
      "title": "Ảnh Wikimedia Commons: Giàng Chu Phìn - 01.jpg",
      "publisher": "Wikimedia Commons",
      "url": "https://commons.wikimedia.org/wiki/File:Gi%C3%A0ng_Chu_Ph%C3%ACn_-_01.jpg",
      "publishedOn": "2023-04-16",
      "checkedOn": "2026-12-21"
    },
    {
      "id": "commons_ha_giang_cho_phien_meo_vac",
      "title": "Ảnh Wikimedia Commons: Mèo Vạc market - 01.jpg",
      "publisher": "Wikimedia Commons",
      "url": "https://commons.wikimedia.org/wiki/File:M%C3%A8o_V%E1%BA%A1c_market_-_01.jpg",
      "publishedOn": "2023-04-16",
      "checkedOn": "2026-12-21"
    },
    {
      "id": "commons_ha_giang_cho_tinh_khau_vai",
      "title": "Ảnh Wikimedia Commons: Chợ tình Khau Vai.jpg",
      "publisher": "Wikimedia Commons",
      "url": "https://commons.wikimedia.org/wiki/File:Ch%E1%BB%A3_t%C3%ACnh_Khau_Vai.jpg",
      "publishedOn": "2011-04-29",
      "checkedOn": "2026-12-21"
    },
    {
      "id": "commons_ha_giang_cot_moc_km0_ha_giang",
      "title": "Ảnh Wikimedia Commons: Ha Giang Km0 in 2014 01.jpg",
      "publisher": "Wikimedia Commons",
      "url": "https://commons.wikimedia.org/wiki/File:Ha_Giang_Km0_in_2014_01.jpg",
      "publishedOn": "2014-12-05",
      "checkedOn": "2026-12-21"
    },
    {
      "id": "commons_ha_giang_cau_treo_ban_nhung",
      "title": "Ảnh Wikimedia Commons: Cầu treo Bản Nhùng - NKS.jpg",
      "publisher": "Wikimedia Commons",
      "url": "https://commons.wikimedia.org/wiki/File:C%E1%BA%A7u_treo_B%E1%BA%A3n_Nh%C3%B9ng_-_NKS.jpg",
      "publishedOn": "2022-09-30",
      "checkedOn": "2026-12-21"
    },
    {
      "id": "commons_ha_giang_ruong_bac_thang_yen_minh",
      "title": "Ảnh Wikimedia Commons: Autumn comes on TerraceField-YenMinh HaGiang Vietnam.jpg",
      "publisher": "Wikimedia Commons",
      "url": "https://commons.wikimedia.org/wiki/File:Autumn_comes_on_TerraceField-YenMinh_HaGiang_Vietnam.jpg",
      "publishedOn": "4 May 2018",
      "checkedOn": "2026-12-21"
    },
    {
      "id": "commons_ha_giang_thung_lung_pa_vi",
      "title": "Ảnh Wikimedia Commons: Ancient river valley in PaVi HaGiang Vietnam.jpg",
      "publisher": "Wikimedia Commons",
      "url": "https://commons.wikimedia.org/wiki/File:Ancient_river_valley_in_PaVi_HaGiang_Vietnam.jpg",
      "publishedOn": "2019-01-01",
      "checkedOn": "2026-12-21"
    },
    {
      "id": "commons_ha_giang_cao_nguyen_sa_phin",
      "title": "Ảnh Wikimedia Commons: SaPhin HaGiang Vietnam.JPG",
      "publisher": "Wikimedia Commons",
      "url": "https://commons.wikimedia.org/wiki/File:SaPhin_HaGiang_Vietnam.JPG",
      "publishedOn": "14 Decembe",
      "checkedOn": "2026-12-21"
    }
  ]
};

  function buildGoogleMapsUrl(place) {
    const point = place && place.accessPoint && place.accessPoint.verification && place.accessPoint.verification.status === 'verified'
      ? place.accessPoint
      : place && place.location && place.location.coordinates && place.location.coordinates.verification && place.location.coordinates.verification.status === 'source-backed'
        ? place.location.coordinates
        : null;
    if (!point || typeof point.latitude !== 'number' || typeof point.longitude !== 'number') return null;
    if (point.latitude < HA_GIANG_COORDINATE_BOUNDS.minLat || point.latitude > HA_GIANG_COORDINATE_BOUNDS.maxLat || point.longitude < HA_GIANG_COORDINATE_BOUNDS.minLng || point.longitude > HA_GIANG_COORDINATE_BOUNDS.maxLng) return null;
    return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(point.latitude + ',' + point.longitude);
  }

  function buildGoogleMapsDirectionsUrl() { return null; }

  function buildGoogleMapsSearchUrl(place) {
    const query = place && place.mapsSearch && place.mapsSearch.query;
    if (!query || typeof query !== 'string') return null;
    return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(query.trim());
  }

  return {
    HA_GIANG_DATA,
    HA_GIANG_COORDINATE_BOUNDS,
    HA_GIANG_POINT_TYPES,
    buildGoogleMapsUrl,
    buildGoogleMapsDirectionsUrl,
    buildGoogleMapsSearchUrl
  };
});

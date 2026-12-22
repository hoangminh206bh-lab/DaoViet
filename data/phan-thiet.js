/*
 * Dữ liệu 19 địa danh Phan Thiết — Miền nắng gió (Dạo Việt). Nguồn ảnh Wikimedia Commons đã xác minh giấy phép.
 */
(function registerModule(root, factory) {
  if (typeof module !== 'undefined' && module.exports) module.exports = factory();
  else root.DAO_VIET_PHAN_THIET = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function createModule() {
  'use strict';

  const PHAN_THIET_COORDINATE_BOUNDS = Object.freeze({"minLat": 10.4, "maxLat": 11.5, "minLng": 107.5, "maxLng": 109.1});
  const PHAN_THIET_POINT_TYPES = Object.freeze(['entrance', 'attraction', 'public_access', 'area_reference']);

  const PHAN_THIET_DATA = {
  "destination": {
    "id": "phan-thiet",
    "name": "Phan Thiết",
    "countryCode": "VN",
    "language": "vi"
  },
  "groups": [
    {
      "id": "bien-va-gio",
      "name": "Biển và gió"
    },
    {
      "id": "doi-cat-canh-quan",
      "name": "Đồi cát và cảnh quan"
    },
    {
      "id": "lang-chai-doi-song",
      "name": "Làng chài và đời sống"
    },
    {
      "id": "di-san-cham",
      "name": "Di sản và tâm linh"
    },
    {
      "id": "nui-dao-kien-truc",
      "name": "Núi, đảo và kiến trúc"
    }
  ],
  "places": [
    {
      "id": "mui-ne",
      "destinationId": "phan-thiet",
      "name": "Biển Mũi Né",
      "groupIds": [
        "bien-va-gio"
      ],
      "interests": [
        "thien-nhien",
        "vui-choi",
        "yen-tinh",
        "chup-anh"
      ],
      "recommendationReason": "Dải bờ biển đầy nắng và gió ổn định của Phan Thiết, nổi tiếng với diều lướt ván và những buổi sáng bình yên.",
      "mapsSearch": {
        "query": "Mũi Né, Phan Thiết, Việt Nam",
        "note": "Liên kết tìm theo tên; chọn đúng đoạn bãi biển công cộng trước khi xuống nước."
      },
      "content": {
        "copyType": "editorial_draft",
        "introduction": "Mũi Né gắn liền với nắng nhiều, gió biển đều và đường bờ cong dài. Nếu buổi sáng yên ả phù hợp để đi chân trần dọc mép sóng, thì khi gió lên vào buổi trưa và chiều, mặt biển trở thành sân chơi đầy màu sắc của các môn thể thao gió.",
        "distinctiveness": "Sự đối lập thú vị giữa hàng dừa rì rào trên bờ và những cánh diều lướt gió trên mặt biển xanh.",
        "experiences": [
          "Đi dạo dọc mép nước sáng sớm khi mặt biển lặng và ánh nắng còn dịu.",
          "Ngắm lướt ván diều vào khung giờ có gió mạnh hơn ở khu vực chuyên dụng.",
          "Theo dõi chiều cao sóng và chọn đoạn bãi an toàn, tránh khu vực có nhiều ván diều ra vào."
        ],
        "preparation": [
          "Mang mũ, kính râm và kem chống nắng vì nắng vùng biển Phan Thiết khá gắt ngay từ giữa buổi sáng.",
          "Hỏi kỹ giá thuê dụng cụ hoặc lớp hướng dẫn thể thao biển trước khi tham gia."
        ]
      },
      "location": {
        "address": {
          "text": "Khu vực ven biển Mũi Né, phía đông bắc Phan Thiết.",
          "sourceIds": [
            "wiki_en_mui_ne"
          ],
          "verification": {
            "status": "partial",
            "checkedOn": "2026-12-21",
            "note": "Tọa độ đại diện khu vực Mũi Né từ Wikipedia tiếng Anh."
          }
        },
        "coordinates": {
          "latitude": 10.933333,
          "longitude": 108.283333,
          "pointType": "area_reference",
          "sourceIds": [
            "wiki_en_mui_ne"
          ],
          "verification": {
            "status": "source-backed",
            "checkedOn": "2026-12-21",
            "note": "Điểm tham khảo khu vực Mũi Né."
          }
        }
      },
      "facts": [
        {
          "id": "mui-ne-wind",
          "text": "Mũi Né là khu vực ven biển nổi tiếng về hoạt động lướt ván diều và lướt ván buồm nhờ điều kiện gió biển thuận lợi.",
          "kind": "source_fact",
          "sourceIds": [
            "wiki_en_mui_ne"
          ],
          "verification": {
            "status": "source_checked",
            "checkedOn": "2026-12-21"
          }
        }
      ],
      "practicalInfo": {
        "suggestedDuration": {
          "text": "Khoảng 1–3 giờ tùy bạn muốn đi dạo ngắm biển hay trải nghiệm thể thao gió.",
          "kind": "editorial_hint"
        },
        "accessibility": [
          {
            "text": "Trên bản đồ hiện hành sau sắp xếp hành chính, khu vực Phan Thiết thuộc tỉnh Lâm Đồng; Dạo Việt giữ tên vùng biển Phan Thiết để dễ tìm kiếm.",
            "kind": "editorial_hint"
          }
        ]
      },
      "sources": [
        "wiki_en_mui_ne"
      ],
      "media": [
        {
          "role": "primary",
          "file": "images/phan-thiet/mui-ne.webp",
          "alt": "Cánh diều lướt ván màu vàng nổi bật trên bãi biển Mũi Né dưới trời xanh.",
          "width": 1400,
          "height": 933,
          "year": "2008",
          "dateLabel": "ảnh chụp năm 2008",
          "note": "Hoạt động thể thao gió đặc trưng dọc bờ biển Mũi Né.",
          "author": "Vyacheslav Argenberg",
          "workTitle": "Vietnam, Mui Ne, Kiteboarding kite on the beach",
          "sourceUrl": "https://commons.wikimedia.org/wiki/File:Vietnam,_Mui_Ne,_Kiteboarding_kite_on_the_beach.jpg",
          "sourceLabel": "Wikimedia Commons",
          "license": "CC BY 4.0",
          "licenseUrl": "https://creativecommons.org/licenses/by/4.0",
          "modification": "Đã đổi kích thước, bỏ metadata và chuyển sang WebP để tải nhanh hơn.",
          "rightsStatus": "approved",
          "sha256": "05287a405ea9a2d1df89d07d08221e79867b0be696bbe8f059ff6da3791a9f04",
          "sourceIds": [
            "commons_phan_thiet_mui_ne"
          ]
        }
      ]
    },
    {
      "id": "bau-trang",
      "destinationId": "phan-thiet",
      "name": "Bàu Trắng",
      "groupIds": [
        "doi-cat-canh-quan"
      ],
      "interests": [
        "thien-nhien",
        "chup-anh",
        "phieu-luu"
      ],
      "recommendationReason": "Hồ nước ngọt yên ả nằm giữa những triền cát trắng mênh mông — khung cảnh tương phản hiếm gặp trên cung đường biển Phan Thiết.",
      "mapsSearch": {
        "query": "Bàu Trắng, Phan Thiết, Việt Nam",
        "note": "Liên kết tìm theo tên; đi cung đường ven biển cẩn thận đoạn nhiều cát và gió."
      },
      "content": {
        "copyType": "editorial_draft",
        "introduction": "Cách trung tâm Mũi Né một quãng chạy xe dọc cung đường ven biển, Bàu Trắng gây ấn tượng ngay lập tức khi những đồi cát trắng ngà mở ra cạnh mặt hồ nước xanh phẳng lặng. Nơi đây đẹp nhất vào bình minh khi bóng cát còn dài và không khí còn mát.",
        "distinctiveness": "Màu nước xanh thẫm tương phản trực diện với sắc cát trắng sáng thay đổi hình dáng theo hướng gió mỗi ngày.",
        "experiences": [
          "Ghé sớm trước bình minh để thấy ánh sáng đầu ngày quét qua sống đồi cát.",
          "Đi bộ ven triền cát để ngắm mặt hồ từ trên cao thay vì chỉ dừng ở chân đồi.",
          "Hỏi rõ giá và điều kiện an toàn nếu muốn trải nghiệm xe địa hình hoặc xe jeep trên cát."
        ],
        "preparation": [
          "Mang đủ nước uống, kính râm và khăn chắn bụi vì khu vực rất thoáng và nhiều gió cát.",
          "Cất máy ảnh cẩn thận trong túi kín khi gió thổi mạnh để tránh cát mịn lọt vào ống kính."
        ]
      },
      "location": {
        "address": {
          "text": "Khu vực Hòa Thắng, phía đông bắc Mũi Né (vùng Phan Thiết).",
          "sourceIds": [
            "osm_bau_trang",
            "wiki_vi_bau_trang"
          ],
          "verification": {
            "status": "partial",
            "checkedOn": "2026-12-21",
            "note": "Tọa độ từ OpenStreetMap; đại diện khu vực hồ và đồi cát."
          }
        },
        "coordinates": {
          "latitude": 11.067931,
          "longitude": 108.41636,
          "pointType": "area_reference",
          "sourceIds": [
            "osm_bau_trang"
          ],
          "verification": {
            "status": "source-backed",
            "checkedOn": "2026-12-21",
            "note": "Điểm tham khảo khu vực Bàu Trắng trên OpenStreetMap."
          }
        }
      },
      "facts": [
        {
          "id": "bau-trang-landscape",
          "text": "Bàu Trắng là quần thể hồ nước ngọt nằm giữa các triền cát trắng lớn ven biển khu vực Hòa Thắng.",
          "kind": "source_fact",
          "sourceIds": [
            "wiki_vi_bau_trang"
          ],
          "verification": {
            "status": "source_checked",
            "checkedOn": "2026-12-21"
          }
        }
      ],
      "practicalInfo": {
        "suggestedDuration": {
          "text": "Khoảng 1,5–2 giờ vào sáng sớm hoặc chiều muộn.",
          "kind": "editorial_hint"
        },
        "ticketPrices": [
          {
            "text": "Xác minh trực tiếp phí vào cổng, gửi xe và dịch vụ xe trên cát tại điểm đến.",
            "kind": "editorial_hint"
          }
        ]
      },
      "sources": [
        "osm_bau_trang",
        "wiki_vi_bau_trang"
      ],
      "media": [
        {
          "role": "primary",
          "file": "images/phan-thiet/bau-trang.webp",
          "alt": "Hồ nước xanh trải ngang giữa những triền cát trắng mịn tại Bàu Trắng.",
          "width": 1400,
          "height": 788,
          "year": "2016",
          "dateLabel": "ảnh chụp năm 2016",
          "note": "Mặt hồ nước ngọt nằm cạnh đồi cát trắng ở Bàu Trắng.",
          "author": "Hưng Hồ Bá from 08 Bạch Đằng TP Huế, Việt Nam",
          "workTitle": "Bàu Trắng (28680306740)",
          "sourceUrl": "https://commons.wikimedia.org/wiki/File:B%C3%A0u_Tr%E1%BA%AFng_(28680306740).jpg",
          "sourceLabel": "Wikimedia Commons",
          "license": "CC BY 2.0",
          "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
          "modification": "Đã đổi kích thước, bỏ metadata và chuyển sang WebP để tải nhanh hơn.",
          "rightsStatus": "approved",
          "sha256": "4b2f16ff36ba013e4cdbdb85c864bd4d2f3a19835b6d9885cc881b459bbefc78",
          "sourceIds": [
            "commons_phan_thiet_bau_trang"
          ]
        }
      ]
    },
    {
      "id": "doi-cat-bay",
      "destinationId": "phan-thiet",
      "name": "Đồi cát bay Mũi Né",
      "groupIds": [
        "doi-cat-canh-quan"
      ],
      "interests": [
        "thien-nhien",
        "chup-anh",
        "vui-choi"
      ],
      "recommendationReason": "Triền cát vàng đỏ sát Mũi Né, nơi gió biển liên tục tạo nên những đường vân cát mới mỗi ngày.",
      "mapsSearch": {
        "query": "Đồi cát bay Mũi Né, Phan Thiết, Việt Nam",
        "note": "Liên kết tìm theo tên; gửi xe tại khu vực có niêm yết rõ ràng."
      },
      "content": {
        "copyType": "editorial_draft",
        "introduction": "Nằm gần khu dân cư Mũi Né hơn Bàu Trắng, Đồi cát bay nổi bật với sắc cát vàng cam ấm áp. Điểm thú vị nhất là đi bộ dọc sống cát vào cuối chiều để nhìn gió xóa dấu chân cũ và tạo nên những gợn sóng nhỏ trải đều khắp mặt đồi.",
        "distinctiveness": "Đường vân cát và sắc độ thay đổi rõ rệt từ vàng sáng buổi trưa sang cam sẫm khi mặt trời hạ thấp.",
        "experiences": [
          "Ghé lúc sáng sớm hoặc trước hoàng hôn để tránh cát nóng rát chân.",
          "Thử trượt cát bằng tấm nhựa thuê tại chỗ nếu đi cùng nhóm bạn (nhớ hỏi giá trước).",
          "Đi xa hơn khỏi khu vực đông người vài phút để tìm một sống cát còn nguyên vân gió."
        ],
        "preparation": [
          "Cát trưa rất nóng, không phù hợp để đi chân trần.",
          "Giữ tư trang gọn nhẹ khi trượt cát và thống nhất trước phí gửi xe, thuê ván."
        ]
      },
      "location": {
        "address": {
          "text": "Khu vực Mũi Né, gần tuyến đường ven biển đi Hòn Rơm (vùng Phan Thiết).",
          "sourceIds": [
            "osm_doi_cat_bay"
          ],
          "verification": {
            "status": "partial",
            "checkedOn": "2026-12-21",
            "note": "Tọa độ từ OpenStreetMap; khu vực đồi cát rộng."
          }
        },
        "coordinates": {
          "latitude": 10.949071,
          "longitude": 108.295364,
          "pointType": "area_reference",
          "sourceIds": [
            "osm_doi_cat_bay"
          ],
          "verification": {
            "status": "source-backed",
            "checkedOn": "2026-12-21",
            "note": "Điểm tham khảo Đồi cát bay Mũi Né trên OpenStreetMap."
          }
        }
      },
      "facts": [
        {
          "id": "red-dunes-name",
          "text": "Đồi cát bay được gọi như vậy vì hướng gió thổi thường xuyên làm thay đổi hình dáng bề mặt các triền cát.",
          "kind": "source_fact",
          "sourceIds": [
            "osm_doi_cat_bay"
          ],
          "verification": {
            "status": "source_checked",
            "checkedOn": "2026-12-21"
          }
        }
      ],
      "practicalInfo": {
        "suggestedDuration": {
          "text": "Khoảng 45–90 phút vào sáng sớm hoặc hoàng hôn.",
          "kind": "editorial_hint"
        },
        "safetyNotes": [
          {
            "text": "Mang nước uống và tránh ở giữa đồi cát vào khung giờ nắng gắt nhất (11:00–14:30).",
            "kind": "editorial_hint"
          }
        ]
      },
      "sources": [
        "osm_doi_cat_bay"
      ],
      "media": [
        {
          "role": "primary",
          "file": "images/phan-thiet/doi-cat-bay.webp",
          "alt": "Người cầm tấm ván trượt bước trên sống cát vàng mịn đầy vân gió ở Đồi cát bay Mũi Né.",
          "width": 1400,
          "height": 933,
          "year": "2008",
          "dateLabel": "ảnh chụp năm 2008",
          "note": "Những đường vân gió trên triền cát vàng Mũi Né.",
          "author": "Vyacheslav Argenberg",
          "workTitle": "Vietnam, Mui Ne sand dunes",
          "sourceUrl": "https://commons.wikimedia.org/wiki/File:Vietnam,_Mui_Ne_sand_dunes.jpg",
          "sourceLabel": "Wikimedia Commons",
          "license": "CC BY 4.0",
          "licenseUrl": "https://creativecommons.org/licenses/by/4.0",
          "modification": "Đã đổi kích thước, bỏ metadata và chuyển sang WebP để tải nhanh hơn.",
          "rightsStatus": "approved",
          "sha256": "f2d9ead18394e02b2713853831e24d74114ba2365b32d89d2aad703d121f2f11",
          "sourceIds": [
            "commons_phan_thiet_doi_cat_bay"
          ]
        }
      ]
    },
    {
      "id": "suoi-tien-mui-ne",
      "destinationId": "phan-thiet",
      "name": "Suối Tiên Mũi Né",
      "groupIds": [
        "doi-cat-canh-quan"
      ],
      "interests": [
        "thien-nhien",
        "chup-anh",
        "yen-tinh"
      ],
      "recommendationReason": "Con suối cạn chảy giữa những vách cát đỏ và đá trắng kỳ lạ, tạo thành lối đi bộ mát chân hiếm có.",
      "mapsSearch": {
        "query": "Suối Tiên Mũi Né, Phan Thiết, Việt Nam",
        "note": "Liên kết tìm theo tên; đi bộ ngược dòng suối vào buổi sáng để dịu nắng."
      },
      "content": {
        "copyType": "editorial_draft",
        "introduction": "Suối Tiên là một khe suối nhỏ chỉ ngập ngang mắt cá chân, len lỏi giữa hàng dừa và những vách cát bị xói mòn thành hai lớp màu đỏ cam – trắng ngà. Cảm giác lội chậm dưới làn nước mát trong khi hai bên là tầng địa chất sắc nét khiến nơi đây rất khác các điểm biển thông thường.",
        "distinctiveness": "Tổ hợp màu sắc hiếm gặp: nước nhuộm nâu đỏ nhạt, cát đáy mịn và vách cát vôi xen kẽ dưới tán cây xanh.",
        "experiences": [
          "Xách dép hoặc mang dép quai hậu có độ bám để lội ngược dòng nước nông.",
          "Dừng lại quan sát các vân địa chất đỏ – trắng ở đoạn giữa thay vì vội đi hết chiều dài suối.",
          "Đi buổi sáng sớm khi ánh nắng chiếu xiên lên vách cát tạo độ tương phản tự nhiên."
        ],
        "preparation": [
          "Không leo trèo lên các vách cát yếu để bảo vệ cảnh quan và tránh trượt ngã.",
          "Mang theo khăn nhỏ và túi đựng dép; xác minh giá vé hoặc phí gửi xe tại cổng vào."
        ]
      },
      "location": {
        "address": {
          "text": "Dọc trục đường Huỳnh Thúc Kháng, khu vực Hàm Tiến – Mũi Né (vùng Phan Thiết).",
          "sourceIds": [
            "osm_suoi_tien",
            "wiki_vi_suoi_tien"
          ],
          "verification": {
            "status": "partial",
            "checkedOn": "2026-12-21",
            "note": "Đối chiếu tọa độ giữa OSM và Wikipedia tiếng Việt."
          }
        },
        "coordinates": {
          "latitude": 10.952008,
          "longitude": 108.256701,
          "pointType": "area_reference",
          "sourceIds": [
            "osm_suoi_tien",
            "wiki_vi_suoi_tien"
          ],
          "verification": {
            "status": "source-backed",
            "checkedOn": "2026-12-21",
            "note": "OSM (10.952008, 108.256701) và Wikipedia tiếng Việt (10.955463, 108.259088) cùng nằm trên trục suối."
          }
        }
      },
      "facts": [
        {
          "id": "suoi-tien-geology",
          "text": "Suối Tiên (còn gọi là Suối Hồng) nổi tiếng với dòng nước cạn chảy qua khu vực đồi cát và vách thạch nhũ đất sét – cát pha màu đỏ trắng.",
          "kind": "source_fact",
          "sourceIds": [
            "wiki_vi_suoi_tien"
          ],
          "verification": {
            "status": "source_checked",
            "checkedOn": "2026-12-21"
          }
        }
      ],
      "practicalInfo": {
        "suggestedDuration": {
          "text": "Khoảng 45–60 phút đi bộ thong thả dọc suối.",
          "kind": "editorial_hint"
        },
        "safetyNotes": [
          {
            "text": "Tránh xuống suối khi có mưa lớn do nước khe có thể chảy xiết hơn bình thường.",
            "kind": "editorial_hint"
          }
        ]
      },
      "sources": [
        "osm_suoi_tien",
        "wiki_vi_suoi_tien"
      ],
      "media": [
        {
          "role": "primary",
          "file": "images/phan-thiet/suoi-tien-mui-ne.webp",
          "alt": "Dòng suối cạn uốn quanh vách cát đỏ và đá trắng tại Suối Tiên Mũi Né.",
          "width": 1400,
          "height": 933,
          "year": "2011",
          "dateLabel": "ảnh chụp năm 2011",
          "note": "Vách cát đỏ và trắng dọc con suối cạn ở Mũi Né.",
          "author": "Jean-Marie Hullot",
          "workTitle": "SuốiTiên(Mũi Né)JMHullot",
          "sourceUrl": "https://commons.wikimedia.org/wiki/File:Su%E1%BB%91iTi%C3%AAn(M%C5%A9i_N%C3%A9)JMHullot.jpg",
          "sourceLabel": "Wikimedia Commons",
          "license": "CC BY 3.0",
          "licenseUrl": "https://creativecommons.org/licenses/by/3.0",
          "modification": "Đã đổi kích thước, bỏ metadata và chuyển sang WebP để tải nhanh hơn.",
          "rightsStatus": "approved",
          "sha256": "8d97079d6a5e341bea72c822726610e47e2114166b5dc34078d394c7ca9371e8",
          "sourceIds": [
            "commons_phan_thiet_suoi_tien_mui_ne"
          ]
        }
      ]
    },
    {
      "id": "lang-chai-mui-ne",
      "destinationId": "phan-thiet",
      "name": "Làng chài Mũi Né",
      "groupIds": [
        "lang-chai-doi-song"
      ],
      "interests": [
        "am-thuc",
        "van-hoa",
        "chup-anh"
      ],
      "recommendationReason": "Nhịp sống miền biển thật nhất ở Phan Thiết với hàng trăm thuyền đánh cá neo đậu trên vịnh sáng sớm.",
      "mapsSearch": {
        "query": "Làng chài Mũi Né, Huỳnh Thúc Kháng, Phan Thiết, Việt Nam",
        "note": "Liên kết tìm theo tên; ghé buổi sáng sớm để thấy thuyền cá cập bờ."
      },
      "content": {
        "copyType": "editorial_draft",
        "introduction": "Nếu muốn hiểu Mũi Né vượt ra ngoài những khu nghỉ dưỡng ven đường, hãy ghé làng chài vào buổi sớm. Khi thuyền thúng và tàu cá vừa trở về vịnh, không gian rộn rã tiếng gọi nhau, mùi biển mặn và ánh nắng bạc phản chiếu lấp lánh trên mặt nước.",
        "distinctiveness": "Góc nhìn toàn cảnh từ trên đường Huỳnh Thúc Kháng xuống cảng neo thuyền tự nhiên đông đúc và sống động.",
        "experiences": [
          "Đứng quan sát toàn cảnh hàng trăm chiếc thuyền neo trên vịnh từ phía vỉa hè cao trên đường Huỳnh Thúc Kháng.",
          "Xuống bãi sớm để xem nhịp phân loại hải sản, giữ khoảng cách để không cản trở người lao động.",
          "Nếu mua hải sản tươi, hỏi kỹ giá trước khi chọn và kiểm tra nơi chế biến gần đó."
        ],
        "preparation": [
          "Mang dép dễ vệ sinh nếu đi xuống gần mép nước buổi sáng.",
          "Chụp ảnh tôn trọng đời sống lao động của ngư dân, không chặn lối kéo thuyền hoặc rổ cá."
        ]
      },
      "location": {
        "address": {
          "text": "Dọc đường Huỳnh Thúc Kháng, khu vực vịnh Mũi Né (vùng Phan Thiết).",
          "sourceIds": [
            "osm_lang_chai_mui_ne"
          ],
          "verification": {
            "status": "partial",
            "checkedOn": "2026-12-21",
            "note": "Tọa độ đại diện khu vực làng chài trên OpenStreetMap."
          }
        },
        "coordinates": {
          "latitude": 10.940984,
          "longitude": 108.279361,
          "pointType": "area_reference",
          "sourceIds": [
            "osm_lang_chai_mui_ne"
          ],
          "verification": {
            "status": "source-backed",
            "checkedOn": "2026-12-21",
            "note": "Điểm tham khảo Làng chài Mũi Né trên OpenStreetMap."
          }
        }
      },
      "facts": [
        {
          "id": "mui-ne-harbor",
          "text": "Làng chài Mũi Né là nơi neo đậu và trung chuyển hải sản truyền thống của ngư dân khu vực vịnh Mũi Né.",
          "kind": "source_fact",
          "sourceIds": [
            "osm_lang_chai_mui_ne"
          ],
          "verification": {
            "status": "source_checked",
            "checkedOn": "2026-12-21"
          }
        }
      ],
      "practicalInfo": {
        "suggestedDuration": {
          "text": "Khoảng 30–60 phút vào buổi sáng sớm (6:00–8:00) hoặc chiều muộn.",
          "kind": "editorial_hint"
        },
        "openingHours": {
          "text": "Không gian mở; hoạt động mua bán hải sản nhộn nhịp nhất vào buổi sáng khi thuyền cập bến.",
          "kind": "editorial_hint"
        }
      },
      "sources": [
        "osm_lang_chai_mui_ne"
      ],
      "media": [
        {
          "role": "primary",
          "file": "images/phan-thiet/lang-chai-mui-ne.webp",
          "alt": "Hàng chục chiếc thuyền cá neo đậu trên mặt biển lấp lánh ánh nắng tại vịnh Mũi Né.",
          "width": 1400,
          "height": 933,
          "year": "2008",
          "dateLabel": "ảnh chụp năm 2008",
          "note": "Tàu thuyền đánh cá neo đậu trên vịnh Mũi Né.",
          "author": "Vyacheslav Argenberg",
          "workTitle": "Vietnam, Fishing boats in Mui Ne harbor",
          "sourceUrl": "https://commons.wikimedia.org/wiki/File:Vietnam,_Fishing_boats_in_Mui_Ne_harbor.jpg",
          "sourceLabel": "Wikimedia Commons",
          "license": "CC BY 4.0",
          "licenseUrl": "https://creativecommons.org/licenses/by/4.0",
          "modification": "Đã đổi kích thước, bỏ metadata và chuyển sang WebP để tải nhanh hơn.",
          "rightsStatus": "approved",
          "sha256": "3a33f5f40a5c7eb828c2dd74886e1e725eb2b8246c512b1df539f9085fc831de",
          "sourceIds": [
            "commons_phan_thiet_lang_chai_mui_ne"
          ]
        }
      ]
    },
    {
      "id": "thap-po-sah-inu",
      "destinationId": "phan-thiet",
      "name": "Tháp Pô Sah Inư",
      "groupIds": [
        "di-san-cham"
      ],
      "interests": [
        "van-hoa",
        "chup-anh",
        "yen-tinh"
      ],
      "recommendationReason": "Cụm tháp gạch Chăm cổ trên đồi Bà Nài nhìn xuống vịnh Phan Thiết, nổi bật với tỷ lệ kiến trúc thanh thoát.",
      "mapsSearch": {
        "query": "Tháp Pô Sah Inư, Nguyễn Thông, Phan Thiết, Việt Nam",
        "note": "Liên kết tìm theo tên; đi đường Nguyễn Thông từ trung tâm Phan Thiết ra Mũi Né."
      },
      "content": {
        "copyType": "editorial_draft",
        "introduction": "Trên ngọn đồi Bà Nài trên tuyến đường nối trung tâm Phan Thiết với Mũi Né, cụm tháp Pô Sah Inư mang vẻ trầm lắng của thời gian. Những khối gạch đỏ nung được xếp khít không lộ mạch vữa nổi bật dưới nền trời xanh cao và gió biển thổi qua tán cây.",
        "distinctiveness": "Cụm kiến trúc Chăm phong cách Hòa Lai thanh gọn, nhìn xuống một góc vịnh và thành phố Phan Thiết.",
        "experiences": [
          "Quan sát kỹ các mảng gạch trang trí cửa vòm và đường gờ giật cấp quanh thân tháp.",
          "Dừng lại trên khoảng sân đồi để đón gió biển và nhìn ra hướng bờ vịnh.",
          "Ghé buổi chiều muộn khi ánh nắng xiên làm sắc gạch đỏ trở nên ấm và dịu hơn."
        ],
        "preparation": [
          "Ăn mặc lịch sự, giữ không gian yên tĩnh khi tham quan khu di tích tín ngưỡng của đồng bào Chăm.",
          "Xác minh giờ mở cửa và giá vé tham quan tại cổng trước khi lên đồi."
        ]
      },
      "location": {
        "address": {
          "text": "Đồi Bà Nài, đường Nguyễn Thông, phường Phú Thủy (Phan Thiết).",
          "sourceIds": [
            "osm_thap_po_sah_inu"
          ],
          "verification": {
            "status": "partial",
            "checkedOn": "2026-12-21",
            "note": "Tọa độ từ OpenStreetMap; xác minh lối gửi xe tại cổng di tích."
          }
        },
        "coordinates": {
          "latitude": 10.936054,
          "longitude": 108.146122,
          "pointType": "attraction",
          "sourceIds": [
            "osm_thap_po_sah_inu"
          ],
          "verification": {
            "status": "source-backed",
            "checkedOn": "2026-12-21",
            "note": "Tọa độ Tháp Po Sah Inư trên OpenStreetMap."
          }
        }
      },
      "facts": [
        {
          "id": "poshanu-location",
          "text": "Tháp Pô Sah Inư nằm trên đồi Bà Nài, dọc đường Nguyễn Thông trên tuyến nối trung tâm Phan Thiết ra khu vực Mũi Né.",
          "kind": "source_fact",
          "sourceIds": [
            "osm_thap_po_sah_inu"
          ],
          "verification": {
            "status": "source_checked",
            "checkedOn": "2026-12-21"
          }
        }
      ],
      "practicalInfo": {
        "suggestedDuration": {
          "text": "Khoảng 45–60 phút để tham quan các tháp và ngắm toàn cảnh từ đồi.",
          "kind": "editorial_hint"
        },
        "ticketPrices": [
          {
            "text": "Xác minh trực tiếp phí tham quan và gửi xe tại quầy vé khu di tích.",
            "kind": "editorial_hint"
          }
        ]
      },
      "sources": [
        "osm_thap_po_sah_inu"
      ],
      "media": [
        {
          "role": "primary",
          "file": "images/phan-thiet/thap-po-sah-inu.webp",
          "alt": "Ngọn tháp gạch đỏ Chăm cổ Pô Sah Inư vươn lên giữa hàng cây xanh dưới nền trời Phan Thiết.",
          "width": 1400,
          "height": 933,
          "year": "2011",
          "dateLabel": "ảnh chụp năm 2011",
          "note": "Kiến trúc gạch đỏ cổ tại cụm tháp Pô Sah Inư.",
          "author": "Jean-Marie Hullot",
          "workTitle": "Po Sha Inu, Vietnam",
          "sourceUrl": "https://commons.wikimedia.org/wiki/File:Po_Sha_Inu,_Vietnam.jpg",
          "sourceLabel": "Wikimedia Commons",
          "license": "CC BY 3.0",
          "licenseUrl": "https://creativecommons.org/licenses/by/3.0",
          "modification": "Đã đổi kích thước, bỏ metadata và chuyển sang WebP để tải nhanh hơn.",
          "rightsStatus": "approved",
          "sha256": "689fb7e62aaa2036b97b31c2cdce9d131f62731eddc16808ad88eb17bbde02f4",
          "sourceIds": [
            "commons_phan_thiet_thap_po_sah_inu"
          ]
        }
      ]
    },
    {
      "id": "bai-da-ong-dia",
      "destinationId": "phan-thiet",
      "name": "Bãi đá Ông Địa",
      "groupIds": [
        "bien-va-gio"
      ],
      "interests": [
        "bien",
        "chup-anh",
        "binh-yen"
      ],
      "recommendationReason": "Bờ biển thoai thoải xen những ghềnh đá tròn tự nhiên nhô ra sóng nước giữa trung tâm Phan Thiết và Mũi Né.",
      "mapsSearch": {
        "query": "Bãi đá Ông Địa, Phan Thiết, Việt Nam",
        "note": "Liên kết tìm theo tên; kiểm tra đúng lối vào và điều kiện đường đi trước khi khởi hành."
      },
      "content": {
        "copyType": "editorial_draft",
        "introduction": "Bãi đá Ông Địa nằm dọc trục đường ven biển Nguyễn Thông, nơi những mỏm đá tròn vươn ra đón sóng bên bờ cát vàng. Vào cuối chiều, người dân địa phương và du khách thường ra đây hóng gió và ngắm đường bờ biển kéo dài về phía Mũi Né.",
        "distinctiveness": "Là điểm giao hòa giữa kè đá ven bờ, sóng nhẹ dễ dạo biển và tầm nhìn hướng vịnh rộng mở.",
        "experiences": [
          "Dạo bộ dọc ghềnh đá khi thủy triều thấp để cảm nhận gió biển mát rượi.",
          "Ngắm bình minh hoặc buổi chiều dịu nắng nhìn về phía bờ cát Hàm Tiến."
        ],
        "preparation": [
          "Đá có rêu trơn khi sóng ướt — mang giày bám tốt nếu đứng gần mép nước.",
          "Tránh tắm ở đoạn đá ngầm khi có sóng lớn."
        ]
      },
      "location": {
        "address": {
          "text": "Đường Nguyễn Thông, khu vực Phú Thủy – Hàm Tiến (Phan Thiết).",
          "sourceIds": [
            "commons_phan_thiet_bai_da_ong_dia"
          ],
          "verification": {
            "status": "partial",
            "checkedOn": "2026-12-21",
            "note": "Tọa độ tham khảo khu vực; không thay thế điểm đỗ xe hoặc cổng vào đã kiểm chứng thực địa."
          }
        },
        "coordinates": {
          "latitude": 10.936849,
          "longitude": 108.184252,
          "pointType": "area_reference",
          "sourceIds": [
            "commons_phan_thiet_bai_da_ong_dia"
          ],
          "verification": {
            "status": "source-backed",
            "checkedOn": "2026-12-21",
            "note": "Tọa độ Bãi đá Ông Địa từ OpenStreetMap."
          }
        }
      },
      "facts": [
        {
          "id": "bai-da-ong-dia-fact-1",
          "text": "Bãi đá Ông Địa nằm trên trục đường nối trung tâm Phan Thiết tới khu du lịch Hàm Tiến – Mũi Né.",
          "kind": "editorial_draft",
          "sourceIds": [
            "commons_phan_thiet_bai_da_ong_dia"
          ],
          "verification": {
            "status": "partial",
            "checkedOn": "2026-12-21"
          }
        }
      ],
      "practicalInfo": {
        "suggestedDuration": {
          "text": "30–60 phút dạo biển và chụp ảnh.",
          "kind": "editorial_hint"
        },
        "safetyNotes": [
          {
            "text": "Quan sát mực nước triều và không leo lên mỏm đá cao khi gió mạnh.",
            "kind": "editorial_hint"
          }
        ],
        "accessibility": [
          {
            "text": "Trên bản đồ hiện hành sau sắp xếp hành chính, khu vực Phan Thiết – Bình Thuận cũ thuộc tỉnh Lâm Đồng; tên vùng biển Phan Thiết vẫn được giữ để tiện tra cứu.",
            "kind": "editorial_hint"
          }
        ]
      },
      "sources": [
        "commons_phan_thiet_bai_da_ong_dia"
      ],
      "media": [
        {
          "role": "primary",
          "file": "images/phan-thiet/bai-da-ong-dia.webp",
          "alt": "Bờ cát thoai thoải và kè đá tại bãi đá Ông Địa hướng ra biển xanh Phan Thiết.",
          "width": 1400,
          "height": 933,
          "year": "2026",
          "dateLabel": "ảnh chụp năm 2026",
          "note": "Khung cảnh bờ biển và ghềnh đá Ông Địa.",
          "author": "Bánhmỳchảo",
          "workTitle": "Bãi đá ông Địa (14724)",
          "sourceUrl": "https://commons.wikimedia.org/wiki/File:B%C3%A3i_%C4%91%C3%A1_%C3%B4ng_%C4%90%E1%BB%8Ba_(14724).jpg",
          "sourceLabel": "Wikimedia Commons",
          "license": "CC0",
          "licenseUrl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
          "modification": "Đã đổi kích thước, bỏ metadata và chuyển sang WebP để tải nhanh hơn.",
          "rightsStatus": "approved",
          "sha256": "5d76fe9cf706cc40aa6ca5729028b9845fbd5a82e15ee1e8cf438eb02885a406",
          "sourceIds": [
            "commons_phan_thiet_bai_da_ong_dia"
          ]
        }
      ]
    },
    {
      "id": "bai-bien-co-thach",
      "destinationId": "phan-thiet",
      "name": "Biển Cổ Thạch",
      "groupIds": [
        "bien-va-gio",
        "doi-cat-canh-quan"
      ],
      "interests": [
        "bien",
        "thien-nhien",
        "chup-anh"
      ],
      "recommendationReason": "Bờ đá tự nhiên nhiều màu sắc và hình thù bên làn nước trong, nổi tiếng với cảnh rêu xanh và hoàng hôn rực rỡ.",
      "mapsSearch": {
        "query": "Bãi biển Cổ Thạch, Tuy Phong, Việt Nam",
        "note": "Liên kết tìm theo tên; kiểm tra đúng lối vào và điều kiện đường đi trước khi khởi hành."
      },
      "content": {
        "copyType": "editorial_draft",
        "introduction": "Cổ Thạch gây ấn tượng với những bãi đá cuội tròn và khối đá lớn trải dọc bờ cát, biến đổi sắc thái mạnh mẽ theo từng buổi trong ngày. Đặc biệt khi nắng xuống sát đường chân trời, mặt biển và đá đen óng ánh ánh cam rực.",
        "distinctiveness": "Địa hình đá cuội bảy màu và mùa rêu xanh tự nhiên (thường vào khoảng tháng 2–3 hằng năm).",
        "experiences": [
          "Đón bình minh hoặc hoàng hôn trên ghềnh đá để ngắm phản chiếu mặt nước.",
          "Kết hợp tham quan Chùa Cổ Thạch (Chùa Hang) nằm ngay sát sườn đồi đá."
        ],
        "preparation": [
          "Mặt đá phủ rêu rất trơn trượt, nên bước chậm và hạn chế đi chân trần.",
          "Giữ gìn vẻ tự nhiên, không nhặt đá màu mang về."
        ]
      },
      "location": {
        "address": {
          "text": "Khu vực Cổ Thạch, Tuy Phong (vùng biển phía bắc Phan Thiết).",
          "sourceIds": [
            "commons_phan_thiet_bai_bien_co_thach"
          ],
          "verification": {
            "status": "partial",
            "checkedOn": "2026-12-21",
            "note": "Tọa độ tham khảo khu vực; không thay thế điểm đỗ xe hoặc cổng vào đã kiểm chứng thực địa."
          }
        },
        "coordinates": {
          "latitude": 11.176667,
          "longitude": 108.713972,
          "pointType": "area_reference",
          "sourceIds": [
            "commons_phan_thiet_bai_bien_co_thach"
          ],
          "verification": {
            "status": "source-backed",
            "checkedOn": "2026-12-21",
            "note": "Tọa độ Cổ Thạch từ Wikipedia tiếng Việt."
          }
        }
      },
      "facts": [
        {
          "id": "bai-bien-co-thach-fact-1",
          "text": "Bãi biển Cổ Thạch nằm ở khu vực Liên Hương – Tuy Phong, phía bắc Phan Thiết.",
          "kind": "editorial_draft",
          "sourceIds": [
            "commons_phan_thiet_bai_bien_co_thach"
          ],
          "verification": {
            "status": "partial",
            "checkedOn": "2026-12-21"
          }
        }
      ],
      "practicalInfo": {
        "suggestedDuration": {
          "text": "1–2 giờ dạo biển và ngắm hoàng hôn.",
          "kind": "editorial_hint"
        },
        "safetyNotes": [
          {
            "text": "Chú ý sóng lớn bất ngờ trên các tảng đá ven mép nước.",
            "kind": "editorial_hint"
          }
        ],
        "accessibility": [
          {
            "text": "Trên bản đồ hiện hành sau sắp xếp hành chính, khu vực Phan Thiết – Bình Thuận cũ thuộc tỉnh Lâm Đồng; tên vùng biển Phan Thiết vẫn được giữ để tiện tra cứu.",
            "kind": "editorial_hint"
          }
        ]
      },
      "sources": [
        "commons_phan_thiet_bai_bien_co_thach"
      ],
      "media": [
        {
          "role": "primary",
          "file": "images/phan-thiet/bai-bien-co-thach.webp",
          "alt": "Hoàng hôn cam rực buông xuống trên ghềnh đá ven biển Cổ Thạch.",
          "width": 1400,
          "height": 933,
          "year": "2014",
          "dateLabel": "ảnh chụp năm 2014",
          "note": "Ánh hoàng hôn trên bờ đá biển Cổ Thạch.",
          "author": "son do",
          "workTitle": "Biển Cổ Thạch (14306461541)",
          "sourceUrl": "https://commons.wikimedia.org/wiki/File:Bi%E1%BB%83n_C%E1%BB%95_Th%E1%BA%A1ch_(14306461541).jpg",
          "sourceLabel": "Wikimedia Commons",
          "license": "CC BY 2.0",
          "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
          "modification": "Đã đổi kích thước, bỏ metadata và chuyển sang WebP để tải nhanh hơn.",
          "rightsStatus": "approved",
          "sha256": "173d65840f881cff9ec2b694330171d0e1ed2849649e5b2bbaf7e6495dc19060",
          "sourceIds": [
            "commons_phan_thiet_bai_bien_co_thach"
          ]
        }
      ]
    },
    {
      "id": "thac-ta-pua",
      "destinationId": "phan-thiet",
      "name": "Thác Tà Pứa",
      "groupIds": [
        "doi-cat-canh-quan",
        "nui-dao-kien-truc"
      ],
      "interests": [
        "thien-nhien",
        "phieu-luu",
        "chup-anh"
      ],
      "recommendationReason": "Dòng thác trắng xóa đổ xuống giữa vách đá phủ rừng xanh mát ở vùng núi phía tây, tương phản hẳn với biển nắng.",
      "mapsSearch": {
        "query": "Thác Tà Pứa, Đức Linh, Việt Nam",
        "note": "Liên kết tìm theo tên; kiểm tra đúng lối vào và điều kiện đường đi trước khi khởi hành."
      },
      "content": {
        "copyType": "editorial_draft",
        "introduction": "Ít ai ngờ ngay trong vùng nắng gió vẫn có một dải thác rừng xanh ngắt tuôn xuống hồ đá mát lạnh. Cung đường đèo Tà Pứa dẫn vào thác mở ra cảm giác đổi gió trọn vẹn nếu bạn muốn rời bờ biển một ngày.",
        "distinctiveness": "Mảng thiên nhiên rừng núi – thác nước tươi mát bổ sung sắc xanh hiếm có cho hành trình Phan Thiết.",
        "experiences": [
          "Đứng ở khoảng đất an toàn phía dưới cảm nhận hơi nước mát và tiếng thác đổ.",
          "Kết hợp đi đèo Tà Pứa và dừng ngắm thung lũng núi rừng từ trên cao."
        ],
        "preparation": [
          "Đường xuống chân thác ẩm ướt, nên mang giày chống trượt và áo khoác nhẹ.",
          "Kiểm tra thời tiết trước khi đi vì mùa mưa nước xiết hơn."
        ]
      },
      "location": {
        "address": {
          "text": "Khu vực đèo Tà Pứa, Nghị Đức – Đức Linh (vùng núi tây Phan Thiết).",
          "sourceIds": [
            "commons_phan_thiet_thac_ta_pua"
          ],
          "verification": {
            "status": "partial",
            "checkedOn": "2026-12-21",
            "note": "Tọa độ tham khảo khu vực; không thay thế điểm đỗ xe hoặc cổng vào đã kiểm chứng thực địa."
          }
        },
        "coordinates": {
          "latitude": 11.299825,
          "longitude": 107.663601,
          "pointType": "area_reference",
          "sourceIds": [
            "commons_phan_thiet_thac_ta_pua"
          ],
          "verification": {
            "status": "source-backed",
            "checkedOn": "2026-12-21",
            "note": "Tọa độ Thác trượt Tà Pứa từ OpenStreetMap."
          }
        }
      },
      "facts": [
        {
          "id": "thac-ta-pua-fact-1",
          "text": "Thác Tà Pứa nằm gần cung đường đèo Tà Pứa nối vùng núi phía tây Bình Thuận cũ với Lâm Đồng.",
          "kind": "editorial_draft",
          "sourceIds": [
            "commons_phan_thiet_thac_ta_pua"
          ],
          "verification": {
            "status": "partial",
            "checkedOn": "2026-12-21"
          }
        }
      ],
      "practicalInfo": {
        "suggestedDuration": {
          "text": "1–2 giờ tham quan kết hợp cung đèo.",
          "kind": "editorial_hint"
        },
        "safetyNotes": [
          {
            "text": "Không bơi ra giữa vực nước sâu dưới chân thác hoặc leo lên đỉnh vách đá ướt.",
            "kind": "editorial_hint"
          }
        ],
        "accessibility": [
          {
            "text": "Trên bản đồ hiện hành sau sắp xếp hành chính, khu vực Phan Thiết – Bình Thuận cũ thuộc tỉnh Lâm Đồng; tên vùng biển Phan Thiết vẫn được giữ để tiện tra cứu.",
            "kind": "editorial_hint"
          }
        ]
      },
      "sources": [
        "commons_phan_thiet_thac_ta_pua"
      ],
      "media": [
        {
          "role": "primary",
          "file": "images/phan-thiet/thac-ta-pua.webp",
          "alt": "Dòng thác trắng xóa đổ từ vách đá cao xuống hồ nước xanh giữa rừng Tà Pứa.",
          "width": 1400,
          "height": 933,
          "year": "2026",
          "dateLabel": "ảnh chụp năm 2026",
          "note": "Khung cảnh dòng thác mưa bay Tà Pứa giữa vách đá rừng xanh.",
          "author": "Kinkyoii",
          "workTitle": "Thác mưa bay Tà Pứa",
          "sourceUrl": "https://commons.wikimedia.org/wiki/File:Th%C3%A1c_m%C6%B0a_bay_T%C3%A0_P%E1%BB%A9a.jpg",
          "sourceLabel": "Wikimedia Commons",
          "license": "CC BY-SA 4.0",
          "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
          "modification": "Đã đổi kích thước, bỏ metadata và chuyển sang WebP để tải nhanh hơn.",
          "rightsStatus": "approved",
          "sha256": "56ba15ecb533a54b855216c22b8d05d9d1ebd87a745f7de8e20464f0b73f52c5",
          "sourceIds": [
            "commons_phan_thiet_thac_ta_pua"
          ]
        }
      ]
    },
    {
      "id": "toan-canh-phan-thiet",
      "destinationId": "phan-thiet",
      "name": "Bãi Đồi Dương & Phố biển Phan Thiết",
      "groupIds": [
        "lang-chai-doi-song",
        "bien-va-gio"
      ],
      "interests": [
        "bien",
        "binh-yen",
        "gia-dinh"
      ],
      "recommendationReason": "Góc nhìn bao quát đường cong vịnh Phan Thiết, cửa cảng cá và bãi biển công cộng Đồi Dương rợp bóng dương.",
      "mapsSearch": {
        "query": "Bãi biển Đồi Dương, Phan Thiết, Việt Nam",
        "note": "Liên kết tìm theo tên; kiểm tra đúng lối vào và điều kiện đường đi trước khi khởi hành."
      },
      "content": {
        "copyType": "editorial_draft",
        "introduction": "Từ điểm cao nhìn xuống vịnh, Phan Thiết hiện ra bình dị với dải bờ cát dài, những mái ngói đỏ thấp tầng và hàng tàu cá neo đậu nơi cửa biển. Đồi Dương là nơi người dân địa phương dạo bộ, hóng mát mỗi chiều muộn.",
        "distinctiveness": "Không khí phố biển đời thường, gần gũi và dễ kết nối tới chợ, Trường Dục Thanh và Dinh Vạn Thủy Tú.",
        "experiences": [
          "Tản bộ dưới hàng dương rợp bóng và tắm biển buổi sáng sớm khi nắng còn dịu.",
          "Ghé ăn vặt phố biển gần trung tâm như bánh tráng nướng mắm ruốc, răng mực nướng."
        ],
        "preparation": [
          "Mang nón, kem chống nắng và nước uống nếu đi dạo buổi trưa.",
          "Lịch tắm biển đẹp nhất vào sáng sớm hoặc sau 16h."
        ]
      },
      "location": {
        "address": {
          "text": "Khu vực đường Lê Lợi – Đồi Dương, trung tâm Phan Thiết.",
          "sourceIds": [
            "commons_phan_thiet_toan_canh_phan_thiet"
          ],
          "verification": {
            "status": "partial",
            "checkedOn": "2026-12-21",
            "note": "Tọa độ tham khảo khu vực; không thay thế điểm đỗ xe hoặc cổng vào đã kiểm chứng thực địa."
          }
        },
        "coordinates": {
          "latitude": 10.924648,
          "longitude": 108.113635,
          "pointType": "area_reference",
          "sourceIds": [
            "commons_phan_thiet_toan_canh_phan_thiet"
          ],
          "verification": {
            "status": "source-backed",
            "checkedOn": "2026-12-21",
            "note": "Tọa độ Bãi biển Đồi Dương từ OpenStreetMap."
          }
        }
      },
      "facts": [
        {
          "id": "toan-canh-phan-thiet-fact-1",
          "text": "Đồi Dương là bãi biển công cộng lâu đời nằm ngay sát trung tâm đô thị Phan Thiết.",
          "kind": "editorial_draft",
          "sourceIds": [
            "commons_phan_thiet_toan_canh_phan_thiet"
          ],
          "verification": {
            "status": "partial",
            "checkedOn": "2026-12-21"
          }
        }
      ],
      "practicalInfo": {
        "suggestedDuration": {
          "text": "1–2 giờ dạo biển và khám phá trung tâm.",
          "kind": "editorial_hint"
        },
        "safetyNotes": [
          {
            "text": "Giữ gìn vệ sinh bãi biển và chú ý cờ cảnh báo sóng gió theo mùa.",
            "kind": "editorial_hint"
          }
        ],
        "accessibility": [
          {
            "text": "Trên bản đồ hiện hành sau sắp xếp hành chính, khu vực Phan Thiết – Bình Thuận cũ thuộc tỉnh Lâm Đồng; tên vùng biển Phan Thiết vẫn được giữ để tiện tra cứu.",
            "kind": "editorial_hint"
          }
        ]
      },
      "sources": [
        "commons_phan_thiet_toan_canh_phan_thiet"
      ],
      "media": [
        {
          "role": "primary",
          "file": "images/phan-thiet/toan-canh-phan-thiet.webp",
          "alt": "Toàn cảnh đường bờ vịnh và phố biển Phan Thiết nhìn từ trên cao dưới bầu trời xanh.",
          "width": 1400,
          "height": 933,
          "year": "Commons",
          "dateLabel": "nguồn Wikimedia Commons",
          "note": "Góc nhìn toàn cảnh vịnh và trung tâm phố biển Phan Thiết.",
          "author": "Đông Sơn (thảo luận)",
          "workTitle": "Toàn cảnh TP.Phan Thiết, Bình Thuận",
          "sourceUrl": "https://commons.wikimedia.org/wiki/File:To%C3%A0n_c%E1%BA%A3nh_TP.Phan_Thi%E1%BA%BFt,_B%C3%ACnh_Thu%E1%BA%ADn.JPG",
          "sourceLabel": "Wikimedia Commons",
          "license": "CC BY-SA 3.0",
          "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
          "modification": "Đã đổi kích thước, bỏ metadata và chuyển sang WebP để tải nhanh hơn.",
          "rightsStatus": "approved",
          "sha256": "3b148ff7902c8384ecb5bfdde771e8005038779226af46382345cf78319176d8",
          "sourceIds": [
            "commons_phan_thiet_toan_canh_phan_thiet"
          ]
        }
      ]
    },
    {
      "id": "canh-dong-dien-gio-tuy-phong",
      "destinationId": "phan-thiet",
      "name": "Cánh đồng điện gió Tuy Phong",
      "groupIds": [
        "lang-chai-doi-song",
        "doi-cat-canh-quan"
      ],
      "interests": [
        "thien-nhien",
        "chup-anh",
        "binh-yen"
      ],
      "recommendationReason": "Những trụ turbine gió trắng cao vút xoay chậm trên sườn đồi khô nắng — nét đặc trưng của miền gió lớn ven biển.",
      "mapsSearch": {
        "query": "Điện gió Tuy Phong, Việt Nam",
        "note": "Liên kết tìm theo tên; kiểm tra đúng lối vào và điều kiện đường đi trước khi khởi hành."
      },
      "content": {
        "copyType": "editorial_draft",
        "introduction": "Dọc vùng đất đầy nắng gió Tuy Phong, những cánh quạt turbine khổng lồ nổi bật giữa nền trời xanh thẳm và sườn đồi xương rồng. Đây là minh chứng sinh động nhất cho biệt danh miền nắng gió của dải đất duyên hải này.",
        "distinctiveness": "Cảnh quan tối giản, hiện đại giữa vùng đồi khô cát ven biển ít nơi khác có.",
        "experiences": [
          "Dừng ngắm cảnh từ tuyến đường công cộng ven đồi vào buổi sáng hoặc chiều nắng xiên.",
          "Kết hợp trên cùng tuyến đường khám phá Cổ Thạch và Bàu Trắng."
        ],
        "preparation": [
          "Không đi vào khuôn viên kỹ thuật của nhà máy điện gió.",
          "Mang kính râm và nước vì nắng gió ở đây khá gắt."
        ]
      },
      "location": {
        "address": {
          "text": "Khu vực Bình Thạnh – Liên Hương, Tuy Phong (phía bắc Phan Thiết).",
          "sourceIds": [
            "commons_phan_thiet_canh_dong_dien_gio_tuy_phong"
          ],
          "verification": {
            "status": "partial",
            "checkedOn": "2026-12-21",
            "note": "Tọa độ tham khảo khu vực; không thay thế điểm đỗ xe hoặc cổng vào đã kiểm chứng thực địa."
          }
        },
        "coordinates": {
          "latitude": 11.230297,
          "longitude": 108.71951,
          "pointType": "area_reference",
          "sourceIds": [
            "commons_phan_thiet_canh_dong_dien_gio_tuy_phong"
          ],
          "verification": {
            "status": "source-backed",
            "checkedOn": "2026-12-21",
            "note": "Tọa độ tham khảo khu vực Tuy Phong từ OpenStreetMap; chưa xác minh điểm dừng riêng."
          }
        }
      },
      "facts": [
        {
          "id": "canh-dong-dien-gio-tuy-phong-fact-1",
          "text": "Khu vực Tuy Phong là một trong những vùng tiên phong khai thác năng lượng gió tại dải ven biển Nam Trung Bộ.",
          "kind": "editorial_draft",
          "sourceIds": [
            "commons_phan_thiet_canh_dong_dien_gio_tuy_phong"
          ],
          "verification": {
            "status": "partial",
            "checkedOn": "2026-12-21"
          }
        }
      ],
      "practicalInfo": {
        "suggestedDuration": {
          "text": "20–30 phút dừng ngắm và chụp ảnh dọc tuyến đường.",
          "kind": "editorial_hint"
        },
        "safetyNotes": [
          {
            "text": "Chú ý gió giật mạnh khi đứng chụp ảnh sát lề đường.",
            "kind": "editorial_hint"
          }
        ],
        "accessibility": [
          {
            "text": "Trên bản đồ hiện hành sau sắp xếp hành chính, khu vực Phan Thiết – Bình Thuận cũ thuộc tỉnh Lâm Đồng; tên vùng biển Phan Thiết vẫn được giữ để tiện tra cứu.",
            "kind": "editorial_hint"
          }
        ]
      },
      "sources": [
        "commons_phan_thiet_canh_dong_dien_gio_tuy_phong"
      ],
      "media": [
        {
          "role": "primary",
          "file": "images/phan-thiet/canh-dong-dien-gio-tuy-phong.webp",
          "alt": "Những trụ điện gió trắng vươn cao trên sườn đồi khô nắng với bụi xương rồng tại Tuy Phong.",
          "width": 1400,
          "height": 933,
          "year": "2015",
          "dateLabel": "ảnh chụp năm 2015",
          "note": "Cánh đồng điện gió vùng Tuy Phong.",
          "author": "Linhcandng (thảo luận)",
          "workTitle": "Phong điện Tuy Phong, Bình Thuận",
          "sourceUrl": "https://commons.wikimedia.org/wiki/File:Phong_%C4%91i%E1%BB%87n_Tuy_Phong,_B%C3%ACnh_Thu%E1%BA%ADn.jpeg",
          "sourceLabel": "Wikimedia Commons",
          "license": "CC BY-SA 3.0",
          "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
          "modification": "Đã đổi kích thước, bỏ metadata và chuyển sang WebP để tải nhanh hơn.",
          "rightsStatus": "approved",
          "sha256": "34759df035d5949ec1fc316893e0fdcdb418aa6599b223ac56132de4ad3b0b05",
          "sourceIds": [
            "commons_phan_thiet_canh_dong_dien_gio_tuy_phong"
          ]
        }
      ]
    },
    {
      "id": "hai-dang-ke-ga",
      "destinationId": "phan-thiet",
      "name": "Hải đăng Kê Gà",
      "groupIds": [
        "di-san-cham",
        "bien-va-gio",
        "nui-dao-kien-truc"
      ],
      "interests": [
        "lich-su",
        "bien",
        "chup-anh"
      ],
      "recommendationReason": "Ngọn hải đăng đá cổ đứng sừng sững trên hòn đảo đá hoa cương nhỏ giữa sóng biển, đặc biệt đẹp lúc bình minh.",
      "mapsSearch": {
        "query": "Hải đăng Kê Gà, Việt Nam",
        "note": "Liên kết tìm theo tên; kiểm tra đúng lối vào và điều kiện đường đi trước khi khởi hành."
      },
      "content": {
        "copyType": "editorial_draft",
        "introduction": "Hải đăng Kê Gà nằm trên hòn đảo đá hoa cương nhỏ tách biệt bờ biển một khoảng ngắn. Trong ánh bình minh hồng vàng, dáng tháp đá cổ vươn lên giữa những tảng đá xám và mặt biển lấp lánh tạo nên một trong những khung hình biểu tượng của miền biển.",
        "distinctiveness": "Là một trong những ngọn hải đăng đá lâu đời nhất Việt Nam, xây từ cuối thế kỷ XIX.",
        "experiences": [
          "Đón bình minh từ bờ biển đối diện để ngắm tháp hải đăng in bóng giữa bầu trời rực sáng.",
          "Tìm hiểu lịch sử hàng hải khi đi thuyền sang đảo (tùy điều kiện biển êm và quy định mở cửa)."
        ],
        "preparation": [
          "Kiểm tra sóng gió và lịch hoạt động của thuyền/ca nô ra đảo trước khi đi.",
          "Luôn mặc áo phao đầy đủ khi di chuyển qua mặt biển."
        ]
      },
      "location": {
        "address": {
          "text": "Mũi Kê Gà, khu vực Tân Thành (phía nam Phan Thiết).",
          "sourceIds": [
            "commons_phan_thiet_hai_dang_ke_ga"
          ],
          "verification": {
            "status": "partial",
            "checkedOn": "2026-12-21",
            "note": "Tọa độ tham khảo khu vực; không thay thế điểm đỗ xe hoặc cổng vào đã kiểm chứng thực địa."
          }
        },
        "coordinates": {
          "latitude": 10.713538,
          "longitude": 107.981604,
          "pointType": "area_reference",
          "sourceIds": [
            "commons_phan_thiet_hai_dang_ke_ga"
          ],
          "verification": {
            "status": "source-backed",
            "checkedOn": "2026-12-21",
            "note": "Tọa độ mũi/đảo Kê Gà từ OpenStreetMap."
          }
        }
      },
      "facts": [
        {
          "id": "hai-dang-ke-ga-fact-1",
          "text": "Kê Gà cách trung tâm Phan Thiết khoảng hơn 30 km về phía nam theo cung đường ven biển.",
          "kind": "editorial_draft",
          "sourceIds": [
            "commons_phan_thiet_hai_dang_ke_ga"
          ],
          "verification": {
            "status": "partial",
            "checkedOn": "2026-12-21"
          }
        }
      ],
      "practicalInfo": {
        "suggestedDuration": {
          "text": "1,5–2,5 giờ bao gồm thời gian di chuyển ven biển.",
          "kind": "editorial_hint"
        },
        "safetyNotes": [
          {
            "text": "Không tự ý lội nước sang đảo khi thủy triều lên hoặc sóng động.",
            "kind": "editorial_hint"
          }
        ],
        "accessibility": [
          {
            "text": "Trên bản đồ hiện hành sau sắp xếp hành chính, khu vực Phan Thiết – Bình Thuận cũ thuộc tỉnh Lâm Đồng; tên vùng biển Phan Thiết vẫn được giữ để tiện tra cứu.",
            "kind": "editorial_hint"
          }
        ]
      },
      "sources": [
        "commons_phan_thiet_hai_dang_ke_ga"
      ],
      "media": [
        {
          "role": "primary",
          "file": "images/phan-thiet/hai-dang-ke-ga.webp",
          "alt": "Ngọn hải đăng Kê Gà vươn cao trên đảo đá hoa cương giữa bầu trời bình minh hồng vàng.",
          "width": 1400,
          "height": 933,
          "year": "2022",
          "dateLabel": "ảnh chụp năm 2022",
          "note": "Hải đăng Kê Gà trong ánh bình minh.",
          "author": "Vietnam Photo Tours | An Bui",
          "workTitle": "Ke Ga Lighthouse in early morning of Phan Thiet, Binh Thuan, Vietnam",
          "sourceUrl": "https://commons.wikimedia.org/wiki/File:Ke_Ga_Lighthouse_in_early_morning_of_Phan_Thiet,_Binh_Thuan,_Vietnam.jpg",
          "sourceLabel": "Wikimedia Commons",
          "license": "CC BY 2.0",
          "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
          "modification": "Đã đổi kích thước, bỏ metadata và chuyển sang WebP để tải nhanh hơn.",
          "rightsStatus": "approved",
          "sha256": "9db6f9dc6029c2b5709e5abc92d1f48283ff98fe5412a00de99391e76fd86e55",
          "sourceIds": [
            "commons_phan_thiet_hai_dang_ke_ga"
          ]
        }
      ]
    },
    {
      "id": "dinh-van-thuy-tu",
      "destinationId": "phan-thiet",
      "name": "Dinh Vạn Thủy Tú",
      "groupIds": [
        "di-san-cham",
        "lang-chai-doi-song"
      ],
      "interests": [
        "lich-su",
        "van-hoa",
        "gia-dinh"
      ],
      "recommendationReason": "Ngôi dinh cổ thờ cá Ông lưu giữ bộ xương cá voi khổng lồ — linh hồn tín ngưỡng miền biển Phan Thiết.",
      "mapsSearch": {
        "query": "Dinh Vạn Thủy Tú, Phan Thiết, Việt Nam",
        "note": "Liên kết tìm theo tên; kiểm tra đúng lối vào và điều kiện đường đi trước khi khởi hành."
      },
      "content": {
        "copyType": "editorial_draft",
        "introduction": "Dinh Vạn Thủy Tú là nơi thể hiện rõ nhất đời sống tâm linh gắn với biển cả của ngư dân Phan Thiết. Không gian trầm mặc, hương khói nhẹ và gian trưng bày bộ xương cá Ông dài hàng chục mét giúp du khách hiểu sâu hơn về văn hóa vạn chài.",
        "distinctiveness": "Là nơi lưu giữ bộ xương cá voi (cá Ông) lớn bậc nhất Đông Nam Á cùng nhiều sắc phong cổ.",
        "experiences": [
          "Tham quan gian thờ chính và khu trưng bày bộ xương cá voi cổ.",
          "Lắng nghe câu chuyện tín ngưỡng thờ thần Nam Hải của cư dân vùng biển."
        ],
        "preparation": [
          "Ăn mặc lịch sự, kín đáo và giữ trật tự nhẹ nhàng khi vào nơi thờ tự.",
          "Kiểm tra giờ mở cửa buổi sáng và buổi chiều trước khi ghé."
        ]
      },
      "location": {
        "address": {
          "text": "Đường Ngư Ông, khu vực trung tâm Phan Thiết.",
          "sourceIds": [
            "commons_phan_thiet_dinh_van_thuy_tu"
          ],
          "verification": {
            "status": "partial",
            "checkedOn": "2026-12-21",
            "note": "Tọa độ tham khảo khu vực; không thay thế điểm đỗ xe hoặc cổng vào đã kiểm chứng thực địa."
          }
        },
        "coordinates": {
          "latitude": 10.923194,
          "longitude": 108.10005,
          "pointType": "area_reference",
          "sourceIds": [
            "commons_phan_thiet_dinh_van_thuy_tu"
          ],
          "verification": {
            "status": "source-backed",
            "checkedOn": "2026-12-21",
            "note": "Tọa độ Dinh Vạn Thủy Tú từ OpenStreetMap."
          }
        }
      },
      "facts": [
        {
          "id": "dinh-van-thuy-tu-fact-1",
          "text": "Dinh Vạn Thủy Tú được lập từ thế kỷ XVIII tại khu vực phường Đức Thắng cũ, trung tâm Phan Thiết.",
          "kind": "editorial_draft",
          "sourceIds": [
            "commons_phan_thiet_dinh_van_thuy_tu"
          ],
          "verification": {
            "status": "partial",
            "checkedOn": "2026-12-21"
          }
        }
      ],
      "practicalInfo": {
        "suggestedDuration": {
          "text": "45–60 phút tham quan.",
          "kind": "editorial_hint"
        },
        "safetyNotes": [
          {
            "text": "Không chạm tay vào hiện vật trưng bày và tuân thủ quy định chụp ảnh tại khu thờ tự.",
            "kind": "editorial_hint"
          }
        ],
        "accessibility": [
          {
            "text": "Trên bản đồ hiện hành sau sắp xếp hành chính, khu vực Phan Thiết – Bình Thuận cũ thuộc tỉnh Lâm Đồng; tên vùng biển Phan Thiết vẫn được giữ để tiện tra cứu.",
            "kind": "editorial_hint"
          }
        ]
      },
      "sources": [
        "commons_phan_thiet_dinh_van_thuy_tu"
      ],
      "media": [
        {
          "role": "primary",
          "file": "images/phan-thiet/dinh-van-thuy-tu.webp",
          "alt": "Bộ xương cá voi khổng lồ trưng bày trang trọng bên trong Dinh Vạn Thủy Tú.",
          "width": 1400,
          "height": 933,
          "year": "2016",
          "dateLabel": "ảnh chụp năm 2016",
          "note": "Hiện vật xương cá Ông bên trong khu trưng bày Dinh Vạn Thủy Tú.",
          "author": "Photographer: Mosbatho",
          "workTitle": "Balaenoptera physalus skeleton in the Van Thuy Tu Temple",
          "sourceUrl": "https://commons.wikimedia.org/wiki/File:Balaenoptera_physalus_skeleton_in_the_Van_Thuy_Tu_Temple.jpg",
          "sourceLabel": "Wikimedia Commons",
          "license": "CC BY 4.0",
          "licenseUrl": "https://creativecommons.org/licenses/by/4.0",
          "modification": "Đã đổi kích thước, bỏ metadata và chuyển sang WebP để tải nhanh hơn.",
          "rightsStatus": "approved",
          "sha256": "3ebe3ff0af3267faf6dbe3957680863daf32a414492e979a82b8e681ecea5520",
          "sourceIds": [
            "commons_phan_thiet_dinh_van_thuy_tu"
          ]
        }
      ]
    },
    {
      "id": "truong-duc-thanh",
      "destinationId": "phan-thiet",
      "name": "Trường Dục Thanh",
      "groupIds": [
        "di-san-cham"
      ],
      "interests": [
        "lich-su",
        "van-hoa",
        "gia-dinh"
      ],
      "recommendationReason": "Ngôi trường gỗ cổ rợp bóng cây bên sông Cà Ty — dấu ấn lịch sử nơi thầy giáo Nguyễn Tất Thành từng dạy học năm 1910.",
      "mapsSearch": {
        "query": "Trường Dục Thanh, Phan Thiết, Việt Nam",
        "note": "Liên kết tìm theo tên; kiểm tra đúng lối vào và điều kiện đường đi trước khi khởi hành."
      },
      "content": {
        "copyType": "editorial_draft",
        "introduction": "Bước qua cổng nhỏ vào khuôn viên Trường Dục Thanh, không gian phố thị dịu lại nhường chỗ cho những nếp nhà gỗ trầm ấm, hàng cây khế cổ thụ và khoảng sân cỏ xanh yên tĩnh. Từng gian lớp học cũ vẫn gợi nhớ tinh thần hiếu học của vùng đất này.",
        "distinctiveness": "Di tích lịch sử – văn hóa quốc gia gắn với quãng thời gian dạy học của Chủ tịch Hồ Chí Minh năm 1910.",
        "experiences": [
          "Dạo qua dãy nhà học gỗ cũ, nhà Ngư và khu vườn yên ả phía sau.",
          "Kết hợp ghé thăm Bảo tàng Hồ Chí Minh gần sát khuôn viên trường."
        ],
        "preparation": [
          "Trang phục lịch sự, giữ thái độ trang nghiêm trong khu di tích.",
          "Nên kiểm tra khung giờ nghỉ trưa trước khi sắp lịch."
        ]
      },
      "location": {
        "address": {
          "text": "Đường Trưng Nhị, trung tâm Phan Thiết.",
          "sourceIds": [
            "commons_phan_thiet_truong_duc_thanh"
          ],
          "verification": {
            "status": "partial",
            "checkedOn": "2026-12-21",
            "note": "Tọa độ tham khảo khu vực; không thay thế điểm đỗ xe hoặc cổng vào đã kiểm chứng thực địa."
          }
        },
        "coordinates": {
          "latitude": 10.928247,
          "longitude": 108.096051,
          "pointType": "area_reference",
          "sourceIds": [
            "commons_phan_thiet_truong_duc_thanh"
          ],
          "verification": {
            "status": "source-backed",
            "checkedOn": "2026-12-21",
            "note": "Tọa độ Trường Dục Thanh từ OpenStreetMap."
          }
        }
      },
      "facts": [
        {
          "id": "truong-duc-thanh-fact-1",
          "text": "Trường Dục Thanh được thành lập năm 1907 hưởng ứng phong trào Duy Tân tại Phan Thiết.",
          "kind": "editorial_draft",
          "sourceIds": [
            "commons_phan_thiet_truong_duc_thanh"
          ],
          "verification": {
            "status": "partial",
            "checkedOn": "2026-12-21"
          }
        }
      ],
      "practicalInfo": {
        "suggestedDuration": {
          "text": "45–60 phút tham quan.",
          "kind": "editorial_hint"
        },
        "safetyNotes": [
          {
            "text": "Đi nhẹ, nói khẽ và giữ gìn vệ sinh trong khuôn viên cây xanh.",
            "kind": "editorial_hint"
          }
        ],
        "accessibility": [
          {
            "text": "Trên bản đồ hiện hành sau sắp xếp hành chính, khu vực Phan Thiết – Bình Thuận cũ thuộc tỉnh Lâm Đồng; tên vùng biển Phan Thiết vẫn được giữ để tiện tra cứu.",
            "kind": "editorial_hint"
          }
        ]
      },
      "sources": [
        "commons_phan_thiet_truong_duc_thanh"
      ],
      "media": [
        {
          "role": "primary",
          "file": "images/phan-thiet/truong-duc-thanh.webp",
          "alt": "Những nếp nhà gỗ cổ truyền và sân cỏ xanh rợp bóng cây tại khuôn viên Trường Dục Thanh.",
          "width": 1400,
          "height": 933,
          "year": "Commons",
          "dateLabel": "nguồn Wikimedia Commons",
          "note": "Kiến trúc gỗ cổ tại khu di tích Trường Dục Thanh.",
          "author": "Tazadeperla (thảo luận)",
          "workTitle": "Cổng trường Dục Thanh",
          "sourceUrl": "https://commons.wikimedia.org/wiki/File:C%E1%BB%95ng_tr%C6%B0%E1%BB%9Dng_D%E1%BB%A5c_Thanh.jpg",
          "sourceLabel": "Wikimedia Commons",
          "license": "CC BY-SA 3.0",
          "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
          "modification": "Đã đổi kích thước, bỏ metadata và chuyển sang WebP để tải nhanh hơn.",
          "rightsStatus": "approved",
          "sha256": "447be3345c41857d950693271cad239ea64c6a7af4cc5ed94a24115319554adc",
          "sourceIds": [
            "commons_phan_thiet_truong_duc_thanh"
          ]
        }
      ]
    },
    {
      "id": "nui-ta-cu",
      "destinationId": "phan-thiet",
      "name": "Chùa Núi Tà Cú",
      "groupIds": [
        "nui-dao-kien-truc",
        "di-san-cham"
      ],
      "interests": [
        "van-hoa",
        "thien-nhien",
        "binh-yen"
      ],
      "recommendationReason": "Quần thể chùa cổ thanh tịnh ẩn giữa rừng cây trên triền núi Tà Cú, nổi tiếng với bộ tượng Di Đà Tam Tôn và tượng Phật nằm.",
      "mapsSearch": {
        "query": "Núi Tà Cú, Việt Nam",
        "note": "Liên kết tìm theo tên; kiểm tra đúng lối vào và điều kiện đường đi trước khi khởi hành."
      },
      "content": {
        "copyType": "editorial_draft",
        "introduction": "Tách rời bãi biển bằng dãy rừng xanh mát mẻ, cụm chùa Linh Sơn Trường Thọ trên núi Tà Cú mang không khí trang nghiêm và trong lành. Từ trên cao nhìn xuống, đồng bằng thanh long và đường chân trời phía biển trải rộng dưới làn sương mỏng.",
        "distinctiveness": "Tượng Phật nhập niết bàn trắng khổng lồ và quần thể tượng cổ ẩn mình dưới tán rừng già.",
        "experiences": [
          "Lên núi bằng cáp treo hoặc đường mòn để hít thở không khí rừng mát.",
          "Viếng cụm tượng Di Đà Tam Tôn và ngắm toàn cảnh đồng bằng từ sân chùa."
        ],
        "preparation": [
          "Mang giày đi bộ êm và trang phục lịch sự kín đáo khi lên chùa.",
          "Kiểm tra giờ hoạt động cáp treo buổi chiều để xuống núi kịp lúc."
        ]
      },
      "location": {
        "address": {
          "text": "Khu vực núi Tà Cú, Hàm Thuận Nam (phía tây nam Phan Thiết).",
          "sourceIds": [
            "commons_phan_thiet_nui_ta_cu"
          ],
          "verification": {
            "status": "partial",
            "checkedOn": "2026-12-21",
            "note": "Tọa độ tham khảo khu vực; không thay thế điểm đỗ xe hoặc cổng vào đã kiểm chứng thực địa."
          }
        },
        "coordinates": {
          "latitude": 10.828056,
          "longitude": 107.882778,
          "pointType": "area_reference",
          "sourceIds": [
            "commons_phan_thiet_nui_ta_cu"
          ],
          "verification": {
            "status": "source-backed",
            "checkedOn": "2026-12-21",
            "note": "Tọa độ Núi Tà Cú từ Wikipedia tiếng Việt."
          }
        }
      },
      "facts": [
        {
          "id": "nui-ta-cu-fact-1",
          "text": "Núi Tà Cú nằm cách trung tâm Phan Thiết khoảng hơn 25–30 km về phía tây nam.",
          "kind": "editorial_draft",
          "sourceIds": [
            "commons_phan_thiet_nui_ta_cu"
          ],
          "verification": {
            "status": "partial",
            "checkedOn": "2026-12-21"
          }
        }
      ],
      "practicalInfo": {
        "suggestedDuration": {
          "text": "2–3 giờ tham quan.",
          "kind": "editorial_hint"
        },
        "safetyNotes": [
          {
            "text": "Bậc đá trên núi có thể trơn sau mưa; đi chậm và giữ nước uống.",
            "kind": "editorial_hint"
          }
        ],
        "accessibility": [
          {
            "text": "Trên bản đồ hiện hành sau sắp xếp hành chính, khu vực Phan Thiết – Bình Thuận cũ thuộc tỉnh Lâm Đồng; tên vùng biển Phan Thiết vẫn được giữ để tiện tra cứu.",
            "kind": "editorial_hint"
          }
        ]
      },
      "sources": [
        "commons_phan_thiet_nui_ta_cu"
      ],
      "media": [
        {
          "role": "primary",
          "file": "images/phan-thiet/nui-ta-cu.webp",
          "alt": "Bộ ba tượng Phật trắng Di Đà Tam Tôn đứng uy nghiêm giữa tán cây xanh trên núi Tà Cú.",
          "width": 1400,
          "height": 933,
          "year": "2011",
          "dateLabel": "ảnh chụp năm 2011",
          "note": "Tượng Di Đà Tam Tôn tại khu chùa trên núi Tà Cú.",
          "author": "ChieuTimViet",
          "workTitle": "Di đà tam tôn - panoramio",
          "sourceUrl": "https://commons.wikimedia.org/wiki/File:Di_%C4%91%C3%A0_tam_t%C3%B4n_-_panoramio.jpg",
          "sourceLabel": "Wikimedia Commons",
          "license": "CC BY 3.0",
          "licenseUrl": "https://creativecommons.org/licenses/by/3.0",
          "modification": "Đã đổi kích thước, bỏ metadata và chuyển sang WebP để tải nhanh hơn.",
          "rightsStatus": "approved",
          "sha256": "1877f70fd54dcdaa64ba10db33c30fc62bc4e87eb12973ae813984a71ee65afc",
          "sourceIds": [
            "commons_phan_thiet_nui_ta_cu"
          ]
        }
      ]
    },
    {
      "id": "ga-phan-thiet",
      "destinationId": "phan-thiet",
      "name": "Ga Phan Thiết",
      "groupIds": [
        "nui-dao-kien-truc",
        "lang-chai-doi-song"
      ],
      "interests": [
        "lich-su",
        "chup-anh",
        "gia-dinh"
      ],
      "recommendationReason": "Nhà ga đường sắt sáng thoáng, sạch sẽ — cửa ngõ thuận tiện đón chuyến tàu từ TP.HCM tới phố biển.",
      "mapsSearch": {
        "query": "Ga Phan Thiết, Việt Nam",
        "note": "Liên kết tìm theo tên; kiểm tra đúng lối vào và điều kiện đường đi trước khi khởi hành."
      },
      "content": {
        "copyType": "editorial_draft",
        "introduction": "Với nhiều du khách chọn đi chậm bằng tàu hỏa, Ga Phan Thiết là ấn tượng đầu tiên về sự gần gũi của thành phố biển. Mặt tiền mái chữ A mang họa tiết truyền thống dễ nhận diện, thuận tiện bắt taxi hoặc xe trung chuyển vào trung tâm và Mũi Né.",
        "distinctiveness": "Đầu mối đường sắt nhánh nối trực tiếp vào trung tâm Phan Thiết, tách biệt với ga Bình Thuận (Mương Mán).",
        "experiences": [
          "Trải nghiệm hành trình tàu hỏa SPT2/SPT1 từ TP.HCM rồi đặt chân ngay vào trung tâm phố biển.",
          "Ghi lại góc ảnh mở đầu chuyến đi dưới mặt tiền mái nhọn mang nét văn hóa Chăm."
        ],
        "preparation": [
          "Phân biệt rõ vé dừng tại Ga Phan Thiết với Ga Bình Thuận để tránh xuống nhầm ga.",
          "Kiểm tra giờ tàu chạy trước ngày về ít nhất 30–45 phút."
        ]
      },
      "location": {
        "address": {
          "text": "Đường Lê Duẩn, khu vực Phong Nẫm (Phan Thiết).",
          "sourceIds": [
            "commons_phan_thiet_ga_phan_thiet"
          ],
          "verification": {
            "status": "partial",
            "checkedOn": "2026-12-21",
            "note": "Tọa độ tham khảo khu vực; không thay thế điểm đỗ xe hoặc cổng vào đã kiểm chứng thực địa."
          }
        },
        "coordinates": {
          "latitude": 10.941836,
          "longitude": 108.08232,
          "pointType": "area_reference",
          "sourceIds": [
            "commons_phan_thiet_ga_phan_thiet"
          ],
          "verification": {
            "status": "source-backed",
            "checkedOn": "2026-12-21",
            "note": "Tọa độ Ga Phan Thiết từ OpenStreetMap."
          }
        }
      },
      "facts": [
        {
          "id": "ga-phan-thiet-fact-1",
          "text": "Ga Phan Thiết nằm trên tuyến đường sắt nhánh ngắn nối vào trung tâm thành phố.",
          "kind": "editorial_draft",
          "sourceIds": [
            "commons_phan_thiet_ga_phan_thiet"
          ],
          "verification": {
            "status": "partial",
            "checkedOn": "2026-12-21"
          }
        }
      ],
      "practicalInfo": {
        "suggestedDuration": {
          "text": "15–30 phút trung chuyển đầu hoặc cuối chuyến đi.",
          "kind": "editorial_hint"
        },
        "safetyNotes": [
          {
            "text": "Chú ý hành lý gọn gàng ở sảnh đón taxi đông người.",
            "kind": "editorial_hint"
          }
        ],
        "accessibility": [
          {
            "text": "Trên bản đồ hiện hành sau sắp xếp hành chính, khu vực Phan Thiết – Bình Thuận cũ thuộc tỉnh Lâm Đồng; tên vùng biển Phan Thiết vẫn được giữ để tiện tra cứu.",
            "kind": "editorial_hint"
          }
        ]
      },
      "sources": [
        "commons_phan_thiet_ga_phan_thiet"
      ],
      "media": [
        {
          "role": "primary",
          "file": "images/phan-thiet/ga-phan-thiet.webp",
          "alt": "Mặt tiền mái chữ A sáng sủa và sân đón khách tại Ga Phan Thiết.",
          "width": 1400,
          "height": 933,
          "year": "2025",
          "dateLabel": "ảnh chụp năm 2025",
          "note": "Mặt tiền Ga Phan Thiết năm 2025.",
          "author": "MinhVN123",
          "workTitle": "Phan Thiet Station 2025",
          "sourceUrl": "https://commons.wikimedia.org/wiki/File:Phan_Thiet_Station_2025.jpg",
          "sourceLabel": "Wikimedia Commons",
          "license": "CC BY 4.0",
          "licenseUrl": "https://creativecommons.org/licenses/by/4.0",
          "modification": "Đã đổi kích thước, bỏ metadata và chuyển sang WebP để tải nhanh hơn.",
          "rightsStatus": "approved",
          "sha256": "26de34cc25150e2d044cccdb4aa4fd4a2cb6bd254bc7fed2c4bdffe31f313a2a",
          "sourceIds": [
            "commons_phan_thiet_ga_phan_thiet"
          ]
        }
      ]
    },
    {
      "id": "nha-tho-phan-thiet",
      "destinationId": "phan-thiet",
      "name": "Nhà thờ Chính tòa Phan Thiết",
      "groupIds": [
        "di-san-cham",
        "nui-dao-kien-truc"
      ],
      "interests": [
        "van-hoa",
        "lich-su",
        "chup-anh"
      ],
      "recommendationReason": "Công trình tôn giáo mang nét kiến trúc hiện đại sáng thoáng với sân rộng và sắc xanh dương đặc trưng giữa phố biển.",
      "mapsSearch": {
        "query": "Nhà thờ chính tòa Phan Thiết, Việt Nam",
        "note": "Liên kết tìm theo tên; kiểm tra đúng lối vào và điều kiện đường đi trước khi khởi hành."
      },
      "content": {
        "copyType": "editorial_draft",
        "introduction": "Nằm gần khu phố cũ trung tâm, Nhà thờ Chính tòa Giáo phận Phan Thiết nổi bật với mặt tiền mái dốc sắc trắng vàng và cổng xanh dương thanh thoát. Vào các buổi chiều cuối tuần, khoảng sân rộng trước nhà thờ mang đến cảm giác yên bình và cộng đồng ấm áp.",
        "distinctiveness": "Là nhà thờ chính tòa của Giáo phận Phan Thiết với đường nét kiến trúc gọn gàng, ngập ánh sáng.",
        "experiences": [
          "Ghé chụp ảnh mặt tiền từ khoảng sân rộng khi trời nắng nhẹ buổi sáng.",
          "Kết hợp dạo phố trung tâm tới Dinh Vạn Thủy Tú và Trường Dục Thanh gần đó."
        ],
        "preparation": [
          "Tránh làm ồn hoặc đi lại trong giờ thánh lễ nếu chỉ tham quan kiến trúc.",
          "Ăn mặc lịch sự khi bước vào khuôn viên tôn giáo."
        ]
      },
      "location": {
        "address": {
          "text": "Số 1A đường Hàn Thuyên, trung tâm Phan Thiết.",
          "sourceIds": [
            "commons_phan_thiet_nha_tho_phan_thiet"
          ],
          "verification": {
            "status": "partial",
            "checkedOn": "2026-12-21",
            "note": "Tọa độ tham khảo khu vực; không thay thế điểm đỗ xe hoặc cổng vào đã kiểm chứng thực địa."
          }
        },
        "coordinates": {
          "latitude": 10.921788,
          "longitude": 108.095048,
          "pointType": "area_reference",
          "sourceIds": [
            "commons_phan_thiet_nha_tho_phan_thiet"
          ],
          "verification": {
            "status": "source-backed",
            "checkedOn": "2026-12-21",
            "note": "Tọa độ Nhà thờ Chính tòa Phan Thiết từ OpenStreetMap."
          }
        }
      },
      "facts": [
        {
          "id": "nha-tho-phan-thiet-fact-1",
          "text": "Nhà thờ nằm tại đường Hàn Thuyên, rất gần sông Cà Ty và trung tâm thành phố.",
          "kind": "editorial_draft",
          "sourceIds": [
            "commons_phan_thiet_nha_tho_phan_thiet"
          ],
          "verification": {
            "status": "partial",
            "checkedOn": "2026-12-21"
          }
        }
      ],
      "practicalInfo": {
        "suggestedDuration": {
          "text": "20–30 phút dừng tham quan bên ngoài.",
          "kind": "editorial_hint"
        },
        "safetyNotes": [
          {
            "text": "Chú ý xe cộ lưu thông quanh khu vực cổng vào đường Hàn Thuyên.",
            "kind": "editorial_hint"
          }
        ],
        "accessibility": [
          {
            "text": "Trên bản đồ hiện hành sau sắp xếp hành chính, khu vực Phan Thiết – Bình Thuận cũ thuộc tỉnh Lâm Đồng; tên vùng biển Phan Thiết vẫn được giữ để tiện tra cứu.",
            "kind": "editorial_hint"
          }
        ]
      },
      "sources": [
        "commons_phan_thiet_nha_tho_phan_thiet"
      ],
      "media": [
        {
          "role": "primary",
          "file": "images/phan-thiet/nha-tho-phan-thiet.webp",
          "alt": "Mặt tiền tam giác sáng thoáng và cổng xanh của Nhà thờ Chính tòa Phan Thiết.",
          "width": 1400,
          "height": 933,
          "year": "2021",
          "dateLabel": "ảnh chụp năm 2021",
          "note": "Kiến trúc mặt tiền Nhà thờ Chính tòa Phan Thiết.",
          "author": "Maynardnguyen",
          "workTitle": "Nhà thờ chính tòa Giáo phận Phan Thiết",
          "sourceUrl": "https://commons.wikimedia.org/wiki/File:Nh%C3%A0_th%E1%BB%9D_ch%C3%ADnh_t%C3%B2a_Gi%C3%A1o_ph%E1%BA%ADn_Phan_Thi%E1%BA%BFt.jpg",
          "sourceLabel": "Wikimedia Commons",
          "license": "CC BY-SA 4.0",
          "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
          "modification": "Đã đổi kích thước, bỏ metadata và chuyển sang WebP để tải nhanh hơn.",
          "rightsStatus": "approved",
          "sha256": "8ac69de89b8214371e7044bfebf34f1bd1f57a75e0f4780842ed1a913236a633",
          "sourceIds": [
            "commons_phan_thiet_nha_tho_phan_thiet"
          ]
        }
      ]
    },
    {
      "id": "dao-phu-quy",
      "destinationId": "phan-thiet",
      "name": "Đảo Phú Quý",
      "groupIds": [
        "nui-dao-kien-truc",
        "bien-va-gio"
      ],
      "interests": [
        "bien",
        "phieu-luu",
        "chup-anh"
      ],
      "recommendationReason": "Hòn đảo nhỏ giữa biển khơi nổi bật với nước biển xanh ngọc, vách đá núi lửa và không khí làng chài mộc mạc.",
      "mapsSearch": {
        "query": "Đảo Phú Quý, Việt Nam",
        "note": "Liên kết tìm theo tên; kiểm tra đúng lối vào và điều kiện đường đi trước khi khởi hành."
      },
      "content": {
        "copyType": "editorial_draft",
        "introduction": "Nằm tách biệt ngoài khơi, Phú Quý đón du khách bằng làn nước trong thấu đáy, những triền đá núi lửa đen và mái nhà nhỏ trải thấp dưới gió biển. Nhìn từ các điểm cao như núi Cao Cát, toàn bộ đường cong bờ vịnh mở ra xanh ngắt.",
        "distinctiveness": "Cảnh quan đảo núi lửa hoang sơ với nhịp sống yên ả và hải sản tươi ngon quanh cảng.",
        "experiences": [
          "Đi tàu cao tốc sáng sớm từ cảng Phan Thiết để có trọn 2–3 ngày khám phá đảo.",
          "Ngắm toàn cảnh bờ biển xanh biếc từ khu chùa Linh Sơn trên núi Cao Cát."
        ],
        "preparation": [
          "Theo dõi chặt chẽ dự báo thời tiết biển; tàu có thể hoãn khi gió mùa đông bắc mạnh.",
          "Chuẩn bị thuốc say sóng và đặt trước chỗ nghỉ mùa cao điểm."
        ]
      },
      "location": {
        "address": {
          "text": "Đảo Phú Quý (cách cảng Phan Thiết khoảng hơn 2 giờ tàu cao tốc).",
          "sourceIds": [
            "commons_phan_thiet_dao_phu_quy"
          ],
          "verification": {
            "status": "partial",
            "checkedOn": "2026-12-21",
            "note": "Tọa độ tham khảo khu vực; không thay thế điểm đỗ xe hoặc cổng vào đã kiểm chứng thực địa."
          }
        },
        "coordinates": {
          "latitude": 10.517448,
          "longitude": 108.932851,
          "pointType": "area_reference",
          "sourceIds": [
            "commons_phan_thiet_dao_phu_quy"
          ],
          "verification": {
            "status": "source-backed",
            "checkedOn": "2026-12-21",
            "note": "Tọa độ đảo Phú Quý từ OpenStreetMap."
          }
        }
      },
      "facts": [
        {
          "id": "dao-phu-quy-fact-1",
          "text": "Phú Quý là huyện đảo cũ nằm ngoài khơi phía đông nam Phan Thiết.",
          "kind": "editorial_draft",
          "sourceIds": [
            "commons_phan_thiet_dao_phu_quy"
          ],
          "verification": {
            "status": "partial",
            "checkedOn": "2026-12-21"
          }
        }
      ],
      "practicalInfo": {
        "suggestedDuration": {
          "text": "2 ngày 1 đêm hoặc 3 ngày 2 đêm.",
          "kind": "editorial_hint"
        },
        "safetyNotes": [
          {
            "text": "Luôn mặc áo phao khi đi ca nô qua các hòn nhỏ và giữ gìn rạn san hô.",
            "kind": "editorial_hint"
          }
        ],
        "accessibility": [
          {
            "text": "Trên bản đồ hiện hành sau sắp xếp hành chính, khu vực Phan Thiết – Bình Thuận cũ thuộc tỉnh Lâm Đồng; tên vùng biển Phan Thiết vẫn được giữ để tiện tra cứu.",
            "kind": "editorial_hint"
          }
        ]
      },
      "sources": [
        "commons_phan_thiet_dao_phu_quy"
      ],
      "media": [
        {
          "role": "primary",
          "file": "images/phan-thiet/dao-phu-quy.webp",
          "alt": "Đường bờ biển xanh ngọc và làng chài nhìn từ trên cao tại đảo Phú Quý.",
          "width": 1400,
          "height": 933,
          "year": "2010",
          "dateLabel": "ảnh chụp năm 2010",
          "note": "Tầm nhìn ra vịnh biển xanh trong từ chùa Linh Sơn, Phú Quý.",
          "author": "Thái Nhi at vi.wikipedia",
          "workTitle": "Chualinhsonphuquy",
          "sourceUrl": "https://commons.wikimedia.org/wiki/File:Chualinhsonphuquy.jpg",
          "sourceLabel": "Wikimedia Commons",
          "license": "Public domain",
          "licenseUrl": "https://commons.wikimedia.org",
          "modification": "Đã đổi kích thước, bỏ metadata và chuyển sang WebP để tải nhanh hơn.",
          "rightsStatus": "approved",
          "sha256": "1ffcc0e2d3c02fe21c56932771a9d75192ff99bda8b54accf48f5fd8aa12a398",
          "sourceIds": [
            "commons_phan_thiet_dao_phu_quy"
          ]
        }
      ]
    },
    {
      "id": "bai-ca-duoc",
      "destinationId": "phan-thiet",
      "name": "Bãi Cà Dược (Linh Thứu)",
      "groupIds": [
        "bien-va-gio",
        "doi-cat-canh-quan"
      ],
      "interests": [
        "bien",
        "binh-yen",
        "chup-anh"
      ],
      "recommendationReason": "Góc nhìn từ đồi đá Linh Thứu mở ra dải biển xanh trong vắng vẻ và bãi cát trải dài dưới chân vách đá.",
      "mapsSearch": {
        "query": "Cổ Thạch, Tuy Phong, Việt Nam",
        "note": "Liên kết tìm theo tên; kiểm tra đúng lối vào và điều kiện đường đi trước khi khởi hành."
      },
      "content": {
        "copyType": "editorial_draft",
        "introduction": "Bãi Cà Dược nhìn từ đỉnh đồi đá Linh Thứu đem lại khoảng lặng quý giá giữa hành trình nắng gió: chỉ có mảng biển xanh biếc, những tảng đá hoa cương xám và con đường cát nhỏ men theo sườn dốc.",
        "distinctiveness": "Tầm nhìn cao thoáng ra đại dương kết hợp địa hình bụi cây khô đặc trưng vùng bán khô hạn.",
        "experiences": [
          "Leo chậm lên điểm cao buổi sáng để tận hưởng làn gió mát và ánh nắng trong.",
          "Kết hợp với chuyến ghé thăm bãi đá Cổ Thạch và đồi điện gió gần đó."
        ],
        "preparation": [
          "Mang giày thể thao bám tốt vì đường dốc sỏi nhỏ khá rời.",
          "Đem theo nước uống và đội mũ rộng vành."
        ]
      },
      "location": {
        "address": {
          "text": "Khu vực đồi Linh Thứu – Cổ Thạch, Tuy Phong (vùng biển bắc Phan Thiết).",
          "sourceIds": [
            "commons_phan_thiet_bai_ca_duoc"
          ],
          "verification": {
            "status": "partial",
            "checkedOn": "2026-12-21",
            "note": "Tọa độ tham khảo khu vực; không thay thế điểm đỗ xe hoặc cổng vào đã kiểm chứng thực địa."
          }
        },
        "coordinates": {
          "latitude": 11.179474,
          "longitude": 108.715835,
          "pointType": "area_reference",
          "sourceIds": [
            "commons_phan_thiet_bai_ca_duoc"
          ],
          "verification": {
            "status": "source-backed",
            "checkedOn": "2026-12-21",
            "note": "Tọa độ tham khảo khu vực đồi đá Cổ Thạch từ OpenStreetMap."
          }
        }
      },
      "facts": [
        {
          "id": "bai-ca-duoc-fact-1",
          "text": "Khu vực đồi Linh Thứu nằm cạnh cụm thắng cảnh Cổ Thạch phía bắc Phan Thiết.",
          "kind": "editorial_draft",
          "sourceIds": [
            "commons_phan_thiet_bai_ca_duoc"
          ],
          "verification": {
            "status": "partial",
            "checkedOn": "2026-12-21"
          }
        }
      ],
      "practicalInfo": {
        "suggestedDuration": {
          "text": "30–60 phút dạo đồi và ngắm biển.",
          "kind": "editorial_hint"
        },
        "safetyNotes": [
          {
            "text": "Không bước sát rìa vách đá dốc khi gió thổi mạnh.",
            "kind": "editorial_hint"
          }
        ],
        "accessibility": [
          {
            "text": "Trên bản đồ hiện hành sau sắp xếp hành chính, khu vực Phan Thiết – Bình Thuận cũ thuộc tỉnh Lâm Đồng; tên vùng biển Phan Thiết vẫn được giữ để tiện tra cứu.",
            "kind": "editorial_hint"
          }
        ]
      },
      "sources": [
        "commons_phan_thiet_bai_ca_duoc"
      ],
      "media": [
        {
          "role": "primary",
          "file": "images/phan-thiet/bai-ca-duoc.webp",
          "alt": "Mặt biển xanh thẳm trải dài nhìn từ sườn đồi đá Linh Thứu hướng về bãi Cà Dược.",
          "width": 1400,
          "height": 933,
          "year": "Commons",
          "dateLabel": "nguồn Wikimedia Commons",
          "note": "Tầm nhìn ra biển từ đỉnh Linh Thứu.",
          "author": "Liftold (thảo luận)",
          "workTitle": "Bãi Cà Dược nhìn từ đỉnh Linh Thứu",
          "sourceUrl": "https://commons.wikimedia.org/wiki/File:B%C3%A3i_C%C3%A0_D%C6%B0%E1%BB%A3c_nh%C3%ACn_t%E1%BB%AB_%C4%91%E1%BB%89nh_Linh_Th%E1%BB%A9u.jpg",
          "sourceLabel": "Wikimedia Commons",
          "license": "CC BY 3.0",
          "licenseUrl": "https://creativecommons.org/licenses/by/3.0",
          "modification": "Đã đổi kích thước, bỏ metadata và chuyển sang WebP để tải nhanh hơn.",
          "rightsStatus": "approved",
          "sha256": "9730cf07090d46039b5bedbad6b4bb8f6daf1e816958d80ac2fbd87c0160750c",
          "sourceIds": [
            "commons_phan_thiet_bai_ca_duoc"
          ]
        }
      ]
    }
  ],
  "sources": [
    {
      "id": "wiki_en_mui_ne",
      "title": "Mũi Né",
      "publisher": "Wikipedia tiếng Anh",
      "url": "https://en.wikipedia.org/wiki/M%C5%A9i_N%C3%A9",
      "checkedOn": "2026-12-21"
    },
    {
      "id": "wiki_vi_bau_trang",
      "title": "Bàu Trắng",
      "publisher": "Wikipedia tiếng Việt",
      "url": "https://vi.wikipedia.org/wiki/B%C3%A0u_Tr%E1%BA%AFng",
      "checkedOn": "2026-12-21"
    },
    {
      "id": "wiki_vi_suoi_tien",
      "title": "Suối Tiên (Mũi Né)",
      "publisher": "Wikipedia tiếng Việt",
      "url": "https://vi.wikipedia.org/wiki/Su%E1%BB%91i_Ti%C3%AAn_(M%C5%A9i_N%C3%A9)",
      "checkedOn": "2026-12-21"
    },
    {
      "id": "osm_bau_trang",
      "title": "Bàu Trắng trên OpenStreetMap",
      "publisher": "OpenStreetMap contributors",
      "url": "https://www.openstreetmap.org/search?query=11.0679312,108.4163598",
      "checkedOn": "2026-12-21"
    },
    {
      "id": "osm_doi_cat_bay",
      "title": "Đồi cát bay Mũi Né trên OpenStreetMap",
      "publisher": "OpenStreetMap contributors",
      "url": "https://www.openstreetmap.org/search?query=10.9490710,108.2953639",
      "checkedOn": "2026-12-21"
    },
    {
      "id": "osm_suoi_tien",
      "title": "Suối Tiên Mũi Né trên OpenStreetMap",
      "publisher": "OpenStreetMap contributors",
      "url": "https://www.openstreetmap.org/search?query=10.9520082,108.2567008",
      "checkedOn": "2026-12-21"
    },
    {
      "id": "osm_lang_chai_mui_ne",
      "title": "Làng chài Mũi Né trên OpenStreetMap",
      "publisher": "OpenStreetMap contributors",
      "url": "https://www.openstreetmap.org/search?query=10.9409844,108.2793613",
      "checkedOn": "2026-12-21"
    },
    {
      "id": "osm_thap_po_sah_inu",
      "title": "Tháp Po Sah Inư trên OpenStreetMap",
      "publisher": "OpenStreetMap contributors",
      "url": "https://www.openstreetmap.org/search?query=10.9360535,108.1461223",
      "checkedOn": "2026-12-21"
    },
    {
      "id": "commons_phan_thiet_mui_ne",
      "title": "Ảnh Wikimedia Commons: Mũi Né kiteboarding beach",
      "publisher": "Wikimedia Commons",
      "url": "https://commons.wikimedia.org/wiki/File:Vietnam,_Mui_Ne,_Kiteboarding_kite_on_the_beach.jpg",
      "publishedOn": "2008-02-25",
      "checkedOn": "2026-12-21"
    },
    {
      "id": "commons_phan_thiet_bau_trang",
      "title": "Ảnh Wikimedia Commons: Bàu Trắng",
      "publisher": "Wikimedia Commons",
      "url": "https://commons.wikimedia.org/wiki/File:B%C3%A0u_Tr%E1%BA%AFng_(28680306740).jpg",
      "publishedOn": "2016-07-03",
      "checkedOn": "2026-12-21"
    },
    {
      "id": "commons_phan_thiet_doi_cat_bay",
      "title": "Ảnh Wikimedia Commons: Đồi cát Mũi Né",
      "publisher": "Wikimedia Commons",
      "url": "https://commons.wikimedia.org/wiki/File:Vietnam,_Mui_Ne_sand_dunes.jpg",
      "publishedOn": "2008-02-26",
      "checkedOn": "2026-12-21"
    },
    {
      "id": "commons_phan_thiet_suoi_tien_mui_ne",
      "title": "Ảnh Wikimedia Commons: Suối Tiên Mũi Né",
      "publisher": "Wikimedia Commons",
      "url": "https://commons.wikimedia.org/wiki/File:Su%E1%BB%91iTi%C3%AAn(M%C5%A9i_N%C3%A9)JMHullot.jpg",
      "publishedOn": "2011-08-19",
      "checkedOn": "2026-12-21"
    },
    {
      "id": "commons_phan_thiet_lang_chai_mui_ne",
      "title": "Ảnh Wikimedia Commons: Thuyền đánh cá Làng chài Mũi Né",
      "publisher": "Wikimedia Commons",
      "url": "https://commons.wikimedia.org/wiki/File:Vietnam,_Fishing_boats_in_Mui_Ne_harbor.jpg",
      "publishedOn": "2008-02-26",
      "checkedOn": "2026-12-21"
    },
    {
      "id": "commons_phan_thiet_thap_po_sah_inu",
      "title": "Ảnh Wikimedia Commons: Tháp Po Sah Inư",
      "publisher": "Wikimedia Commons",
      "url": "https://commons.wikimedia.org/wiki/File:Po_Sha_Inu,_Vietnam.jpg",
      "publishedOn": "2011-08-21",
      "checkedOn": "2026-12-21"
    },
    {
      "id": "commons_phan_thiet_bai_da_ong_dia",
      "title": "Ảnh Wikimedia Commons: Bãi đá ông Địa (14724).jpg",
      "publisher": "Wikimedia Commons",
      "url": "https://commons.wikimedia.org/wiki/File:B%C3%A3i_%C4%91%C3%A1_%C3%B4ng_%C4%90%E1%BB%8Ba_(14724).jpg",
      "publishedOn": "Taken on 2",
      "checkedOn": "2026-12-21"
    },
    {
      "id": "commons_phan_thiet_bai_bien_co_thach",
      "title": "Ảnh Wikimedia Commons: Biển Cổ Thạch (14306461541).jpg",
      "publisher": "Wikimedia Commons",
      "url": "https://commons.wikimedia.org/wiki/File:Bi%E1%BB%83n_C%E1%BB%95_Th%E1%BA%A1ch_(14306461541).jpg",
      "publishedOn": "2014-05-24",
      "checkedOn": "2026-12-21"
    },
    {
      "id": "commons_phan_thiet_thac_ta_pua",
      "title": "Ảnh Wikimedia Commons: Thác mưa bay Tà Pứa.jpg",
      "publisher": "Wikimedia Commons",
      "url": "https://commons.wikimedia.org/wiki/File:Th%C3%A1c_m%C6%B0a_bay_T%C3%A0_P%E1%BB%A9a.jpg",
      "publishedOn": "2026-12-13",
      "checkedOn": "2026-12-21"
    },
    {
      "id": "commons_phan_thiet_toan_canh_phan_thiet",
      "title": "Ảnh Wikimedia Commons: Toàn cảnh TP.Phan Thiết, Bình Thuận.JPG",
      "publisher": "Wikimedia Commons",
      "url": "https://commons.wikimedia.org/wiki/File:To%C3%A0n_c%E1%BA%A3nh_TP.Phan_Thi%E1%BA%BFt,_B%C3%ACnh_Thu%E1%BA%ADn.JPG",
      "publishedOn": "2026-12-21",
      "checkedOn": "2026-12-21"
    },
    {
      "id": "commons_phan_thiet_canh_dong_dien_gio_tuy_phong",
      "title": "Ảnh Wikimedia Commons: Phong điện Tuy Phong, Bình Thuận.jpeg",
      "publisher": "Wikimedia Commons",
      "url": "https://commons.wikimedia.org/wiki/File:Phong_%C4%91i%E1%BB%87n_Tuy_Phong,_B%C3%ACnh_Thu%E1%BA%ADn.jpeg",
      "publishedOn": "2015-02-13",
      "checkedOn": "2026-12-21"
    },
    {
      "id": "commons_phan_thiet_hai_dang_ke_ga",
      "title": "Ảnh Wikimedia Commons: Ke Ga Lighthouse in early morning of Phan Thiet, Binh Thuan, Vietnam.jpg",
      "publisher": "Wikimedia Commons",
      "url": "https://commons.wikimedia.org/wiki/File:Ke_Ga_Lighthouse_in_early_morning_of_Phan_Thiet,_Binh_Thuan,_Vietnam.jpg",
      "publishedOn": "2022-09-20",
      "checkedOn": "2026-12-21"
    },
    {
      "id": "commons_phan_thiet_dinh_van_thuy_tu",
      "title": "Ảnh Wikimedia Commons: Balaenoptera physalus skeleton in the Van Thuy Tu Temple.jpg",
      "publisher": "Wikimedia Commons",
      "url": "https://commons.wikimedia.org/wiki/File:Balaenoptera_physalus_skeleton_in_the_Van_Thuy_Tu_Temple.jpg",
      "publishedOn": "2016",
      "checkedOn": "2026-12-21"
    },
    {
      "id": "commons_phan_thiet_truong_duc_thanh",
      "title": "Ảnh Wikimedia Commons: Cổng trường Dục Thanh.jpg",
      "publisher": "Wikimedia Commons",
      "url": "https://commons.wikimedia.org/wiki/File:C%E1%BB%95ng_tr%C6%B0%E1%BB%9Dng_D%E1%BB%A5c_Thanh.jpg",
      "publishedOn": "2026-12-21",
      "checkedOn": "2026-12-21"
    },
    {
      "id": "commons_phan_thiet_nui_ta_cu",
      "title": "Ảnh Wikimedia Commons: Di đà tam tôn - panoramio.jpg",
      "publisher": "Wikimedia Commons",
      "url": "https://commons.wikimedia.org/wiki/File:Di_%C4%91%C3%A0_tam_t%C3%B4n_-_panoramio.jpg",
      "publishedOn": "Taken on 1",
      "checkedOn": "2026-12-21"
    },
    {
      "id": "commons_phan_thiet_ga_phan_thiet",
      "title": "Ảnh Wikimedia Commons: Phan Thiet Station 2025.jpg",
      "publisher": "Wikimedia Commons",
      "url": "https://commons.wikimedia.org/wiki/File:Phan_Thiet_Station_2025.jpg",
      "publishedOn": "2025-06-01",
      "checkedOn": "2026-12-21"
    },
    {
      "id": "commons_phan_thiet_nha_tho_phan_thiet",
      "title": "Ảnh Wikimedia Commons: Nhà thờ chính tòa Giáo phận Phan Thiết.jpg",
      "publisher": "Wikimedia Commons",
      "url": "https://commons.wikimedia.org/wiki/File:Nh%C3%A0_th%E1%BB%9D_ch%C3%ADnh_t%C3%B2a_Gi%C3%A1o_ph%E1%BA%ADn_Phan_Thi%E1%BA%BFt.jpg",
      "publishedOn": "2021-06-18",
      "checkedOn": "2026-12-21"
    },
    {
      "id": "commons_phan_thiet_dao_phu_quy",
      "title": "Ảnh Wikimedia Commons: Chualinhsonphuquy.jpg",
      "publisher": "Wikimedia Commons",
      "url": "https://commons.wikimedia.org/wiki/File:Chualinhsonphuquy.jpg",
      "publishedOn": "23 Decembe",
      "checkedOn": "2026-12-21"
    },
    {
      "id": "commons_phan_thiet_bai_ca_duoc",
      "title": "Ảnh Wikimedia Commons: Bãi Cà Dược nhìn từ đỉnh Linh Thứu.jpg",
      "publisher": "Wikimedia Commons",
      "url": "https://commons.wikimedia.org/wiki/File:B%C3%A3i_C%C3%A0_D%C6%B0%E1%BB%A3c_nh%C3%ACn_t%E1%BB%AB_%C4%91%E1%BB%89nh_Linh_Th%E1%BB%A9u.jpg",
      "publishedOn": "2026-12-21",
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
    if (point.latitude < PHAN_THIET_COORDINATE_BOUNDS.minLat || point.latitude > PHAN_THIET_COORDINATE_BOUNDS.maxLat || point.longitude < PHAN_THIET_COORDINATE_BOUNDS.minLng || point.longitude > PHAN_THIET_COORDINATE_BOUNDS.maxLng) return null;
    return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(point.latitude + ',' + point.longitude);
  }

  function buildGoogleMapsDirectionsUrl() { return null; }

  function buildGoogleMapsSearchUrl(place) {
    const query = place && place.mapsSearch && place.mapsSearch.query;
    if (!query || typeof query !== 'string') return null;
    return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(query.trim());
  }

  return {
    PHAN_THIET_DATA,
    PHAN_THIET_COORDINATE_BOUNDS,
    PHAN_THIET_POINT_TYPES,
    buildGoogleMapsUrl,
    buildGoogleMapsDirectionsUrl,
    buildGoogleMapsSearchUrl
  };
});

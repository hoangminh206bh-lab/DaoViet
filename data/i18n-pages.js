/* Bản dịch cho planner, bản đồ ảnh, tour 3D, liên hệ và trang chi tiết.
 * Gộp vào từ điển gốc (data/i18n-strings.js) — khoá vẫn là câu tiếng Việt. */
(() => {
  const base = window.DV_I18N_STRINGS;
  if (!base || !base.strings) return;
  const add = {
    en: {
      'Xem ảnh tại nguồn': 'See the photo at its source',
      'Ảnh tham chiếu': 'Reference photo',
      /* planner */
      'Bỏ qua điều hướng, đến Lên kế hoạch chuyến đi': 'Skip navigation, go to Plan your trip',
      'Lưu trên thiết bị này': 'Saved on this device',
      'LÊN KẾ HOẠCH': 'PLAN',
      'chuyến đi': 'your trip',
      'Chọn nơi đến, thêm sở thích nếu muốn, rồi nhận lịch trình có thể chỉnh sửa. Bản nháp chỉ lưu trên thiết bị này.':
        'Choose where to go, add interests if you like, then get an itinerary you can edit. The draft stays on this device.',
      'Cần bật JavaScript để dùng công cụ này. Trang khám phá địa danh vẫn dùng được từ trang chủ.':
        'This tool needs JavaScript. You can still explore places from the home page.',
      'BƯỚC 1': 'STEP 1', 'BƯỚC 2 · TUỲ CHỌN': 'STEP 2 · OPTIONAL', 'BƯỚC 3': 'STEP 3',
      'Thông tin chuyến đi': 'Trip details',
      'Điểm đến': 'Destination',
      'Tự chọn ở cả hai vùng': 'Pick places in both regions myself',
      'Bạn có thể đổi vùng bất cứ lúc nào; lịch đã xếp sẽ được giữ nguyên.':
        'You can change region any time; what is already scheduled stays.',
      'Số người': 'Travelers', 'Số ngày': 'Days',
      'Tên chuyến, ngày đi và tuỳ chọn khác': 'Trip name, start date and more',
      'Tên chuyến đi': 'Trip name', 'Ngày bắt đầu': 'Start date',
      'Điểm xuất phát': 'Starting point',
      'Không dùng GPS/geocoding; điểm này chỉ gửi sang Google Maps khi bạn chủ động mở chỉ đường.':
        'No GPS or geocoding; this point is only sent to Google Maps when you open directions.',
      'Phương tiện chính': 'Main transport',
      'Xe máy': 'Motorbike', 'Ô tô / taxi': 'Car / taxi', 'Phương tiện công cộng': 'Public transport',
      'Đi bộ': 'Walking', 'Xe đạp': 'Bicycle',
      'Ngân sách tối đa · cả nhóm': 'Budget cap · whole group', 'VND · tuỳ chọn': 'VND · optional',
      'Lịch chỉ so sánh chi phí đã biết; khoản trống không được xem là 0 hay bảo đảm nằm trong mức này.':
        'The plan only compares known costs; blank items are not zero and do not prove you stay under the cap.',
      'Sở thích': 'Interests', 'Chọn sở thích và nhịp đi': 'Pick interests and pace',
      'Chưa có sở thích': 'No interests yet', 'Cân bằng': 'Balanced',
      'Bạn có thể bỏ qua để dùng nhịp cân bằng. Các lựa chọn ở đây chỉ áp dụng cho chuyến đi này.':
        'You can skip this and use the balanced pace. Choices here apply to this trip only.',
      'Sở thích đã lưu trên Dạo Việt có thể dùng để gợi ý; thay đổi trong chuyến đi này không ghi đè hồ sơ chung.':
        'Saved interests can inform suggestions; changes here do not overwrite your profile.',
      'Nạp sở thích đã lưu': 'Load saved interests',
      'Nhịp đi mong muốn': 'Preferred pace',
      'Thong thả': 'Relaxed', 'Ít điểm, nhiều khoảng nghỉ': 'Fewer stops, more breaks',
      'Chừa thời gian phát sinh': 'Leave room for the unexpected',
      'Nhiều trải nghiệm': 'Packed', 'Vẫn cần tự cân nhắc sức': 'Still pace yourself',
      'Nhận lịch trình': 'Get an itinerary', 'Tạo lịch gợi ý': 'Suggest a plan',
      'Tôi muốn tự xếp': 'I want to arrange it myself',
      'Đang xếp tay. Gợi ý không xoá điểm bạn đã tự chọn; bạn có thể đổi sang xếp tay bất cứ lúc nào.':
        'Manual mode. Suggestions never delete your own picks; you can switch back any time.',
      'Nhập ngân sách để so sánh phần chi phí đã biết.': 'Enter a budget to compare known costs.',
      'HÀNH TRÌNH CỦA BẠN': 'YOUR ITINERARY', 'LƯU CỤC BỘ': 'SAVED LOCALLY',
      'GỢI Ý CÓ THỂ CHỈNH SỬA': 'SUGGESTIONS YOU CAN EDIT',
      'Lịch trình': 'Itinerary', 'Thêm ngày': 'Add day',
      'Chưa có điểm dừng': 'No stops yet', 'Ngày chưa chọn': 'No day selected',
      '＋ Thêm điểm dừng hoặc yêu thích': '＋ Add a stop or a favorite',
      'Làm mới gợi ý ngày này': 'Refresh this day',
      'Thêm điểm dừng để xem ước tính thời lượng và cảnh báo.':
        'Add a stop to see time estimates and warnings.',
      'Ghi chú trong ngày': 'Notes for this day',
      'Ngày này chưa có điểm dừng.': 'This day has no stops yet.',
      'Tạo lịch gợi ý hoặc thêm địa danh vào ngày đang chọn.':
        'Suggest a plan, or add a place to the selected day.',
      'Chỗ nghỉ & điểm xuất phát hôm nay': 'Where you stay & today’s starting point',
      'Tìm khu lưu trú quanh lịch hôm nay': 'Find a base near today’s plan',
      'Thêm điểm dừng để nhận gợi ý khu vực.': 'Add a stop to get an area suggestion.',
      'Khu vực tìm kiếm': 'Search area', 'gợi ý từ điểm đã chọn': 'suggested from your stops',
      'Tìm chỗ nghỉ trên Google Maps': 'Find a stay on Google Maps',
      'Tìm phòng trên Booking.com': 'Find rooms on Booking.com',
      'Chỗ nghỉ bạn đã chọn / điểm xuất phát hôm nay': 'Your stay / today’s starting point',
      'Mở chặng tới điểm đầu': 'Open the leg to the first stop',
      'Dùng chỗ nghỉ này làm điểm đầu cho mọi ngày': 'Use this stay as the start of every day',
      'Tuỳ chọn tuyến & bản đồ': 'Route options & map',
      'Đo và sắp xếp chặng': 'Measure and order legs',
      'Chưa có dữ liệu tuyến': 'No route data yet',
      'A · Điểm đi': 'A · From', 'B · Điểm đến': 'B · To',
      'Chọn điểm trong ngày…': 'Choose a stop in the day…',
      'Đi qua (tuỳ chọn, chọn nhiều điểm trong ngày)': 'Via (optional, pick several stops)',
      'Giữ Ctrl (Windows/Linux) hoặc Command (Mac) để chọn nhiều điểm. Thứ tự trên lịch vẫn do bạn tự sắp xếp.':
        'Hold Ctrl (Windows/Linux) or Command (Mac) to pick several. You still set the order.',
      'Đo chim bay': 'Measure straight-line', 'Gợi ý thứ tự sơ bộ': 'Suggest a rough order',
      'Mở Google Maps': 'Open Google Maps', 'Áp dụng thứ tự sơ bộ': 'Apply the rough order',
      'Chia sẻ tóm tắt': 'Share a summary', 'In lịch': 'Print plan', 'Tải JSON': 'Download JSON',
      'Thêm địa danh & yêu thích': 'Add places & favorites', '39 địa danh': '39 places',
      'Chọn điểm dừng': 'Choose a stop',
      'Thêm điểm vào ngày đang chọn. Thứ tự do bạn sắp xếp.':
        'Adds to the selected day. You decide the order.',
      'Yêu thích đã lưu': 'Saved favorites',
      'Không có yêu thích để thêm': 'No favorites to add',
      '✦ Hợp sở thích': '✦ Matches your interests',
      'VỊ TRÍ THAM KHẢO CÓ NGUỒN': 'SOURCED REFERENCE LOCATION',
      'So sánh độ gần': 'Compare distances', 'ước tính chim bay': 'straight-line estimate',
      'Sắp xếp từ điểm mốc': 'Sort from an anchor', 'Chọn địa danh làm mốc…': 'Choose an anchor place…',
      'Sắp gần nhất trước': 'Nearest first', 'Khôi phục': 'Restore',
      'Gợi ý cụm gần nhau · ≤5 km': 'Nearby cluster · ≤5 km',
      'Đang tải địa danh…': 'Loading places…',
      'Tìm theo tên · kiểm tra đúng pin trước khi đi': 'Search by name · check the pin before you go',
      'Chưa thấy điểm phù hợp.': 'No matching stop yet.',
      'Thử đổi từ khoá hoặc bộ lọc để xem các địa danh khác.':
        'Try another keyword or filter to see other places.',
      'Xoá bộ lọc': 'Clear filters',
      'Bản đồ điểm đến': 'Map of the places',
      'PIN THAM KHẢO CÓ NGUỒN · KHÔNG ĐỒNG NGHĨA LỐI VÀO': 'SOURCED REFERENCE PIN · NOT AN ENTRANCE',
      'Kiểm tra pin': 'Check the pin',
      'Đang trong lịch': 'In your plan',
      'Vị trí tham khảo theo nguồn · không nhất thiết là lối vào':
        'Sourced reference location · not necessarily the entrance',
      'Lối vào/điểm tiếp cận đã xác minh': 'Verified entrance',
      'Đường chim bay · không phải đường bộ': 'Straight line · not a road route',
      'Mở trang địa danh để đọc nội dung, ảnh và nguồn tham khảo hiện có.':
        'Open the place page for text, photos and current sources.',
      'CHI PHÍ ĐÃ BIẾT': 'KNOWN COSTS', 'Dự toán': 'Budget estimate',
      'Tổng các khoản đã có số liệu': 'Total of items with numbers',
      'Chưa có số liệu': 'No numbers yet', 'Chưa tính bình quân': 'No per-person figure yet',
      'Chưa đặt mức trần': 'No cap set',
      'Khoản chưa có số liệu được để trống, không tính là miễn phí.':
        'Items without numbers stay blank and are not counted as free.',
      'Cập nhật theo đầu vào hiện tại': 'Update from current inputs', 'Giữ số cũ': 'Keep old numbers',
      'Chi tiết các khoản & cách tính': 'Cost lines & how they are worked out',
      'Đi lại, chưa gồm nhiên liệu': 'Transport, fuel not included',
      'Nhiên liệu': 'Fuel', 'Phí đường & gửi xe': 'Tolls & parking',
      'Lưu trú · tổng tiền phòng': 'Stay · total room cost', 'Vé tham quan': 'Tickets',
      'Dịch vụ / hoạt động': 'Services / activities', 'Ăn uống': 'Food & drink',
      'Dự phòng': 'Buffer', 'Khoản khác': 'Other',
      'Ước tính phòng, nếu cần': 'Room estimate, if useful',
      'Số phòng': 'Rooms', 'Số đêm': 'Nights', 'Giá / phòng / đêm': 'Price / room / night',
      'Chưa nhập giá phòng.': 'No room price entered yet.',
      'Ghi tổng phòng × đêm vào Lưu trú': 'Write rooms × nights into Stay',
      'Vé có nguồn kiểm chứng': 'Tickets with checked sources',
      'Theo danh mục': 'By category', 'Dùng giá vé chuẩn (đ/người)': 'Use the standard ticket price (VND/person)',
      'TRÊN THIẾT BỊ NÀY': 'ON THIS DEVICE', 'Kế hoạch đã lưu': 'Saved plans',
      'Mở một kế hoạch': 'Open a plan', 'Chưa có kế hoạch đã lưu': 'No saved plan yet',
      'Mở': 'Open', 'Xoá bản lưu': 'Delete the saved copy', 'Lưu kế hoạch này': 'Save this plan',
      '＋ Chuyến đi mới': '＋ New trip',
      'Bản nháp được lưu riêng trên trình duyệt này.': 'The draft is saved in this browser only.',
      'Riêng tư theo mặc định': 'Private by default',
      'CHỈ NHỮNG GÌ BẠN CHỌN': 'ONLY WHAT YOU CHOOSE',
      'Chia sẻ lịch trình': 'Share the itinerary', 'Sao chép nội dung': 'Copy the text',
      'Mở bảng chia sẻ': 'Open the share sheet',
      'THAY MỘT ĐIỂM · KHÔNG ĐỔI CÁC ĐIỂM KHÁC': 'SWAP ONE STOP · THE OTHERS STAY',
      'Chọn địa danh thay thế': 'Choose a replacement', 'Địa danh thay thế': 'Replacement place',
      'Thay điểm này': 'Replace this stop', 'Huỷ': 'Cancel',
      'Người lớn': 'Adult', 'Trẻ em theo hạng giá': 'Child (by price tier)',
      'Nhập số khách để xem phép tính.': 'Enter the number of guests to see the math.',

      /* liên hệ */
      '← Về trang chủ Dạo Việt': '← Dạo Việt home',
      'KẾT NỐI VỚI DẠO VIỆT': 'GET IN TOUCH WITH DAO VIET',
      'Liên hệ với Dạo Việt': 'Contact Dạo Việt',
      'Có góp ý, báo lỗi hoặc muốn phản ánh về hình ảnh? Gửi tin nhắn cho Dạo Việt tại đây.':
        'Have a suggestion, a bug or a photo concern? Send Dạo Việt a message here.',
      'Để trống mục này': 'Leave this field empty',
      'Họ và tên': 'Full name', 'Email': 'Email',
      'Bạn muốn liên hệ về việc gì?': 'What is this about?',
      'Chọn một nội dung': 'Choose a topic',
      'Góp ý nội dung': 'Content feedback', 'Báo lỗi website': 'Website bug',
      'Thông tin địa danh': 'Place information',
      'Hình ảnh / ghi công / yêu cầu gỡ ảnh': 'Photos / credit / removal request',
      'Khác': 'Other', 'Nội dung': 'Message',
      'Thông tin bạn cung cấp chỉ được sử dụng để tiếp nhận và xử lý phản hồi. Vui lòng không gửi mật khẩu hoặc thông tin cá nhân nhạy cảm.':
        'Your details are used only to receive and handle this message. Please do not send passwords or sensitive personal data.',
      'Biểu mẫu chưa gửi được vì trình duyệt đang tắt JavaScript. Hãy bật JavaScript rồi thử lại.':
        'The form cannot send because JavaScript is off. Turn it on and try again.',
      'LIÊN HỆ DẠO VIỆT': 'CONTACT DAO VIET',
      'Gửi phản hồi cho Dạo Việt': 'Send feedback to Dạo Việt',
      'Hãy mở': 'Open the',
      'trang liên hệ': 'contact page',
      'để gửi phản hồi và xem trạng thái sau khi bấm gửi.':
        'to send feedback and see the status after sending.',

      /* bản đồ ảnh */
      'Bản đồ ảnh · 7 điểm đã đối chiếu': 'Photo map · 7 verified spots',
      'Một không gian, bảy điểm dừng': 'One scene, seven stops',
      'Toàn cảnh': 'Overview',
      'Tất cả (8)': 'All (8)',
      'Biển và dạo phố (3)': 'Sea & town walks (3)',
      'Cảnh quan và khám phá (3)': 'Landscape & discovery (3)',
      'Văn hoá và di sản (3)': 'Culture & heritage (3)',
      'Bước vào không gian': 'Step into the scene',
      'Chọn một địa danh ở danh sách hoặc trên ảnh để xem ảnh, mô tả ngắn và mở trang chi tiết.':
        'Pick a place from the list or the photo to see its image, a short description and the detail page.',
      'trên ảnh': 'on the photo', 'chưa định vị': 'not located',
      'Đã đối chiếu trên ảnh: ': 'Checked on the photo: ',
      'Chưa định vị được trên các ảnh hiện có.': 'Not located in the available views.',
      'Trang chi tiết:': 'Detail page:'
    },

    'zh-Hans': {
      'Xem ảnh tại nguồn': '在原出处查看照片',
      'Ảnh tham chiếu': '参考照片',
      'Núi, đồi chè, hai thác, thung lũng, hồ rừng, vườn hoa và tuyến cáp treo qua tán thông.': '山峦、茶园、两道瀑布、山谷、林中湖、花园，以及穿越松林的缆车。',
      'Bỏ qua điều hướng, đến Lên kế hoạch chuyến đi': '跳过导航，前往规划行程',
      'Lưu trên thiết bị này': '保存在此设备',
      'LÊN KẾ HOẠCH': '规划', 'chuyến đi': '你的旅程',
      'Chọn nơi đến, thêm sở thích nếu muốn, rồi nhận lịch trình có thể chỉnh sửa. Bản nháp chỉ lưu trên thiết bị này.':
        '选择目的地，按需添加兴趣，然后获得可编辑的行程。草稿只保存在此设备。',
      'Thông tin chuyến đi': '行程信息', 'Điểm đến': '目的地',
      'Tự chọn ở cả hai vùng': '自行选择两个地区的地点',
      'Bạn có thể đổi vùng bất cứ lúc nào; lịch đã xếp sẽ được giữ nguyên.':
        '随时可以切换地区，已排好的内容会保留。',
      'Tên chuyến, ngày đi và tuỳ chọn khác': '行程名称、出发日期等',
      'Tên chuyến đi': '行程名称', 'Ngày bắt đầu': '出发日期',
      'Điểm xuất phát': '出发地点',
      'Không dùng GPS/geocoding; điểm này chỉ gửi sang Google Maps khi bạn chủ động mở chỉ đường.':
        '不使用 GPS 或地理编码；只有你主动打开导航时才会发送到 Google 地图。',
      'Xe máy': '摩托车', 'Ô tô / taxi': '汽车 / 出租车', 'Phương tiện công cộng': '公共交通',
      'Đi bộ': '步行', 'Xe đạp': '自行车',
      'Ngân sách tối đa · cả nhóm': '预算上限 · 全组', 'VND · tuỳ chọn': '越南盾 · 可选',
      'Lịch chỉ so sánh chi phí đã biết; khoản trống không được xem là 0 hay bảo đảm nằm trong mức này.':
        '行程只比较已知费用；空白项不等于 0，也不保证在预算内。',
      'Chưa có sở thích': '暂无兴趣', 'Cân bằng': '均衡',
      'Bạn có thể bỏ qua để dùng nhịp cân bằng. Các lựa chọn ở đây chỉ áp dụng cho chuyến đi này.':
        '可以跳过，使用均衡节奏。此处的选择只用于本次行程。',
      'Nhịp đi mong muốn': '理想节奏',
      'Thong thả': '轻松', 'Ít điểm, nhiều khoảng nghỉ': '少几个点，多些休息',
      'Chừa thời gian phát sinh': '留出机动时间',
      'Nhiều trải nghiệm': '丰富体验', 'Vẫn cần tự cân nhắc sức': '仍需量力而行',
      'Nhận lịch trình': '获取行程', 'Tạo lịch gợi ý': '生成建议行程',
      'Tôi muốn tự xếp': '我想自己安排',
      'Đang xếp tay. Gợi ý không xoá điểm bạn đã tự chọn; bạn có thể đổi sang xếp tay bất cứ lúc nào.':
        '手动模式。推荐不会删除你已选的点，随时可切回手动。',
      'HÀNH TRÌNH CỦA BẠN': '你的行程', 'LƯU CỤC BỘ': '本地保存',
      'GỢI Ý CÓ THỂ CHỈNH SỬA': '可编辑的建议',
      'Lịch trình': '行程', 'Thêm ngày': '添加一天',
      'Chưa có điểm dừng': '还没有停留点', 'Ngày chưa chọn': '未选择日期',
      '＋ Thêm điểm dừng hoặc yêu thích': '＋ 添加停留点或收藏',
      'Làm mới gợi ý ngày này': '刷新这一天的建议',
      'Thêm điểm dừng để xem ước tính thời lượng và cảnh báo.':
        '添加停留点即可查看时长估计与提醒。',
      'Tìm khu lưu trú quanh lịch hôm nay': '查找今天行程附近的住宿',
      'Khu vực tìm kiếm': '搜索区域', 'gợi ý từ điểm đã chọn': '根据所选地点推荐',
      'Tìm chỗ nghỉ trên Google Maps': '在 Google 地图上查找住宿',
      'Tìm phòng trên Booking.com': '在 Booking.com 查找房间',
      'Chỗ nghỉ bạn đã chọn / điểm xuất phát hôm nay': '你的住宿 / 今天的出发地',
      'Mở chặng tới điểm đầu': '打开到第一站的路线',
      'Dùng chỗ nghỉ này làm điểm đầu cho mọi ngày': '以这处住宿作为每天的起点',
      'Tuỳ chọn tuyến & bản đồ': '路线选项与地图',
      'Đo và sắp xếp chặng': '测量并排序各段',
      'Chưa có dữ liệu tuyến': '暂无路线数据',
      'A · Điểm đi': 'A · 起点', 'B · Điểm đến': 'B · 终点',
      'Chọn điểm trong ngày…': '选择当天的地点…',
      'Đi qua (tuỳ chọn, chọn nhiều điểm trong ngày)': '途经（可选，可多选）',
      'Giữ Ctrl (Windows/Linux) hoặc Command (Mac) để chọn nhiều điểm. Thứ tự trên lịch vẫn do bạn tự sắp xếp.':
        '按住 Ctrl（Windows/Linux）或 Command（Mac）可多选。顺序仍由你安排。',
      'Mở Google Maps': '打开 Google 地图', 'Áp dụng thứ tự sơ bộ': '应用初步顺序',
      'Chia sẻ tóm tắt': '分享摘要', 'In lịch': '打印行程', 'Tải JSON': '下载 JSON',
      'Thêm địa danh & yêu thích': '添加地点与收藏', '39 địa danh': '39 个地点',
      'Chọn điểm dừng': '选择停留点',
      'Thêm điểm vào ngày đang chọn. Thứ tự do bạn sắp xếp.':
        '加入所选日期。顺序由你安排。',
      'Không có yêu thích để thêm': '没有可添加的收藏',
      '✦ Hợp sở thích': '✦ 符合你的兴趣',
      'VỊ TRÍ THAM KHẢO CÓ NGUỒN': '有来源的参考位置',
      'So sánh độ gần': '比较距离', 'ước tính chim bay': '直线估计',
      'Sắp xếp từ điểm mốc': '按基准点排序', 'Chọn địa danh làm mốc…': '选择基准地点…',
      'Sắp gần nhất trước': '最近的优先', 'Khôi phục': '恢复',
      'Gợi ý cụm gần nhau · ≤5 km': '邻近成组 · ≤5 公里',
      'Đang tải địa danh…': '正在载入地点…',
      'Tìm theo tên · kiểm tra đúng pin trước khi đi': '按名称搜索 · 出发前核对位置',
      'Thử đổi từ khoá hoặc bộ lọc để xem các địa danh khác.':
        '换个关键词或筛选条件看看其他地点。',
      'Bản đồ điểm đến': '地点地图',
      'PIN THAM KHẢO CÓ NGUỒN · KHÔNG ĐỒNG NGHĨA LỐI VÀO': '有来源的参考标记 · 并非入口',
      'Kiểm tra pin': '核对标记',
      'Đang trong lịch': '已在行程中',
      'Vị trí tham khảo theo nguồn · không nhất thiết là lối vào':
        '有来源的参考位置 · 不一定是入口',
      'Lối vào/điểm tiếp cận đã xác minh': '已核实的入口',
      'Đường chim bay · không phải đường bộ': '直线 · 非道路路线',
      'Mở trang địa danh để đọc nội dung, ảnh và nguồn tham khảo hiện có.':
        '打开地点页查看文字、照片和现有来源。',
      'Tổng các khoản đã có số liệu': '已有数字的项目合计',
      'Chưa có số liệu': '暂无数字', 'Chưa tính bình quân': '尚无人均数字',
      'Chưa đặt mức trần': '未设上限',
      'Khoản chưa có số liệu được để trống, không tính là miễn phí.':
        '没有数字的项目留空，不算免费。',
      'Chi tiết các khoản & cách tính': '费用明细与计算方式',
      'Đi lại, chưa gồm nhiên liệu': '交通（不含油费）',
      'Nhiên liệu': '油费', 'Phí đường & gửi xe': '过路费与停车费',
      'Lưu trú · tổng tiền phòng': '住宿 · 房费合计', 'Vé tham quan': '门票',
      'Dịch vụ / hoạt động': '服务 / 活动', 'Ăn uống': '餐饮',
      'Dự phòng': '备用金', 'Khoản khác': '其他',
      'Ước tính phòng, nếu cần': '房费估算（可选）',
      'Số phòng': '房间数', 'Số đêm': '晚数', 'Giá / phòng / đêm': '每间每晚价格',
      'Vé có nguồn kiểm chứng': '有来源可核的门票',
      'Theo danh mục': '按类别', 'Dùng giá vé chuẩn (đ/người)': '使用标准票价（越南盾/人）',
      'TRÊN THIẾT BỊ NÀY': '在此设备上', 'Kế hoạch đã lưu': '已保存的计划',
      'Mở một kế hoạch': '打开计划', 'Chưa có kế hoạch đã lưu': '还没有保存的计划',
      'Mở': '打开', 'Xoá bản lưu': '删除保存的版本', 'Lưu kế hoạch này': '保存此计划',
      '＋ Chuyến đi mới': '＋ 新行程',
      'CHỈ NHỮNG GÌ BẠN CHỌN': '只有你选择的内容',
      'Chia sẻ lịch trình': '分享行程', 'Sao chép nội dung': '复制内容',
      'Mở bảng chia sẻ': '打开分享面板',
      'THAY MỘT ĐIỂM · KHÔNG ĐỔI CÁC ĐIỂM KHÁC': '替换一个点 · 其他不变',
      'Chọn địa danh thay thế': '选择替换地点', 'Địa danh thay thế': '替换的地点',
      'Thay điểm này': '替换此点', 'Huỷ': '取消',
      'Người lớn': '成人', 'Trẻ em theo hạng giá': '儿童（按票价档）',
      '← Về trang chủ Dạo Việt': '← Dạo Việt 首页',
      'KẾT NỐI VỚI DẠO VIỆT': '与 Dạo Việt 联系',
      'Liên hệ với Dạo Việt': '联系 Dạo Việt',
      'Có góp ý, báo lỗi hoặc muốn phản ánh về hình ảnh? Gửi tin nhắn cho Dạo Việt tại đây.':
        '有建议、错误报告或照片问题？在这里给 Dạo Việt 留言。',
      'Họ và tên': '姓名', 'Email': '电子邮箱',
      'Bạn muốn liên hệ về việc gì?': '你想咨询什么？',
      'Chọn một nội dung': '选择一个主题',
      'Góp ý nội dung': '内容建议', 'Báo lỗi website': '网站错误',
      'Thông tin địa danh': '地点信息',
      'Hình ảnh / ghi công / yêu cầu gỡ ảnh': '照片 / 署名 / 移除请求',
      'Khác': '其他', 'Nội dung': '留言',
      'Thông tin bạn cung cấp chỉ được sử dụng để tiếp nhận và xử lý phản hồi. Vui lòng không gửi mật khẩu hoặc thông tin cá nhân nhạy cảm.':
        '你的信息仅用于接收和处理此留言。请勿发送密码或敏感个人信息。',
      'Gửi phản hồi cho Dạo Việt': '向 Dạo Việt 发送留言',
      'Hãy mở': '请打开',
      'trang liên hệ': '联系页面',
      'để gửi phản hồi và xem trạng thái sau khi bấm gửi.':
        '发送留言并查看发送后的状态。',
      'Bản đồ ảnh · 7 điểm đã đối chiếu': '图片地图 · 7 个已核对地点',
      'Một không gian, bảy điểm dừng': '一个场景，七个停留点',
      'Toàn cảnh': '全景',
      'Tất cả (8)': '全部（8）',
      'Biển và dạo phố (3)': '海边与街区漫步（3）',
      'Cảnh quan và khám phá (3)': '景观与探索（3）',
      'Văn hoá và di sản (3)': '文化与遗产（3）',
      'Bước vào không gian': '走进场景',
      'Chọn một địa danh ở danh sách hoặc trên ảnh để xem ảnh, mô tả ngắn và mở trang chi tiết.':
        '从列表或照片中选择地点，查看图片、简介并打开详情页。',
      'Đã đối chiếu trên ảnh: ': '已在照片上核对：',
    },

    ko: {
      'Xem ảnh tại nguồn': '원문에서 사진 보기',
      'Ảnh tham chiếu': '참고 사진',
      'Bỏ qua điều hướng, đến Lên kế hoạch chuyến đi': '탐색 건너뛰고 여행 계획으로 이동',
      'Lưu trên thiết bị này': '이 기기에 저장됨',
      'LÊN KẾ HOẠCH': '계획', 'chuyến đi': '여행',
      'Chọn nơi đến, thêm sở thích nếu muốn, rồi nhận lịch trình có thể chỉnh sửa. Bản nháp chỉ lưu trên thiết bị này.':
        '목적지를 고르고 원하면 관심사를 더한 뒤 수정 가능한 일정을 받으세요. 초안은 이 기기에만 저장됩니다.',
      'Cần bật JavaScript để dùng công cụ này. Trang khám phá địa danh vẫn dùng được từ trang chủ.':
        '이 도구는 JavaScript가 필요합니다. 홈에서 장소는 계속 둘러볼 수 있습니다.',
      'BƯỚC 1': '1단계', 'BƯỚC 2 · TUỲ CHỌN': '2단계 · 선택', 'BƯỚC 3': '3단계',
      'Thông tin chuyến đi': '여행 정보', 'Điểm đến': '목적지',
      'Tự chọn ở cả hai vùng': '두 지역에서 직접 고르기',
      'Bạn có thể đổi vùng bất cứ lúc nào; lịch đã xếp sẽ được giữ nguyên.':
        '언제든 지역을 바꿀 수 있고, 이미 짠 일정은 유지됩니다.',
      'Số người': '인원', 'Số ngày': '일수',
      'Tên chuyến, ngày đi và tuỳ chọn khác': '여행 이름, 시작일 등',
      'Tên chuyến đi': '여행 이름', 'Ngày bắt đầu': '시작일',
      'Điểm xuất phát': '출발 지점',
      'Không dùng GPS/geocoding; điểm này chỉ gửi sang Google Maps khi bạn chủ động mở chỉ đường.':
        'GPS나 지오코딩을 쓰지 않습니다. 길찾기를 열 때만 Google 지도로 전송됩니다.',
      'Phương tiện chính': '주요 이동 수단',
      'Xe máy': '오토바이', 'Ô tô / taxi': '자동차 / 택시', 'Phương tiện công cộng': '대중교통',
      'Đi bộ': '도보', 'Xe đạp': '자전거',
      'Ngân sách tối đa · cả nhóm': '예산 상한 · 일행 전체', 'VND · tuỳ chọn': 'VND · 선택',
      'Lịch chỉ so sánh chi phí đã biết; khoản trống không được xem là 0 hay bảo đảm nằm trong mức này.':
        '아는 비용만 비교합니다. 빈 항목은 0이 아니며 예산 안이라는 보장도 아닙니다.',
      'Sở thích': '관심사', 'Chọn sở thích và nhịp đi': '관심사와 속도 고르기',
      'Chưa có sở thích': '관심사 없음', 'Cân bằng': '균형',
      'Bạn có thể bỏ qua để dùng nhịp cân bằng. Các lựa chọn ở đây chỉ áp dụng cho chuyến đi này.':
        '건너뛰면 균형 속도가 적용됩니다. 여기 선택은 이번 여행에만 적용됩니다.',
      'Sở thích đã lưu trên Dạo Việt có thể dùng để gợi ý; thay đổi trong chuyến đi này không ghi đè hồ sơ chung.':
        '저장된 관심사는 추천에 쓰일 수 있지만, 이번 변경은 프로필을 덮어쓰지 않습니다.',
      'Nạp sở thích đã lưu': '저장된 관심사 불러오기',
      'Nhịp đi mong muốn': '원하는 속도',
      'Thong thả': '여유롭게', 'Ít điểm, nhiều khoảng nghỉ': '적게 보고 많이 쉬기',
      'Chừa thời gian phát sinh': '변수 대비 시간 두기',
      'Nhiều trải nghiệm': '알차게', 'Vẫn cần tự cân nhắc sức': '체력은 스스로 조절',
      'Nhận lịch trình': '일정 받기', 'Tạo lịch gợi ý': '추천 일정 만들기',
      'Tôi muốn tự xếp': '직접 짜겠습니다',
      'Đang xếp tay. Gợi ý không xoá điểm bạn đã tự chọn; bạn có thể đổi sang xếp tay bất cứ lúc nào.':
        '수동 모드입니다. 추천은 직접 고른 장소를 지우지 않으며 언제든 바꿀 수 있습니다.',
      'Nhập ngân sách để so sánh phần chi phí đã biết.': '예산을 입력하면 아는 비용과 비교합니다.',
      'HÀNH TRÌNH CỦA BẠN': '나의 일정', 'LƯU CỤC BỘ': '로컬 저장',
      'GỢI Ý CÓ THỂ CHỈNH SỬA': '수정 가능한 추천',
      'Lịch trình': '일정', 'Thêm ngày': '일자 추가',
      'Chưa có điểm dừng': '아직 들를 곳 없음', 'Ngày chưa chọn': '선택한 날짜 없음',
      '＋ Thêm điểm dừng hoặc yêu thích': '＋ 장소나 즐겨찾기 추가',
      'Làm mới gợi ý ngày này': '이 날 추천 새로 고침',
      'Thêm điểm dừng để xem ước tính thời lượng và cảnh báo.':
        '장소를 추가하면 소요 시간과 주의 사항을 볼 수 있습니다.',
      'Ghi chú trong ngày': '그날 메모',
      'Ngày này chưa có điểm dừng.': '이 날은 아직 장소가 없습니다.',
      'Tạo lịch gợi ý hoặc thêm địa danh vào ngày đang chọn.':
        '추천 일정을 만들거나 선택한 날짜에 장소를 추가하세요.',
      'Chỗ nghỉ & điểm xuất phát hôm nay': '숙소와 오늘의 출발지',
      'Tìm khu lưu trú quanh lịch hôm nay': '오늘 일정 근처 숙소 찾기',
      'Thêm điểm dừng để nhận gợi ý khu vực.': '장소를 추가하면 검색 지역을 제안합니다.',
      'Khu vực tìm kiếm': '검색 지역', 'gợi ý từ điểm đã chọn': '선택한 장소 기준 제안',
      'Tìm chỗ nghỉ trên Google Maps': 'Google 지도에서 숙소 찾기',
      'Tìm phòng trên Booking.com': 'Booking.com에서 객실 찾기',
      'Chỗ nghỉ bạn đã chọn / điểm xuất phát hôm nay': '내 숙소 / 오늘의 출발지',
      'Mở chặng tới điểm đầu': '첫 장소까지 경로 열기',
      'Dùng chỗ nghỉ này làm điểm đầu cho mọi ngày': '이 숙소를 매일의 출발지로 사용',
      'Tuỳ chọn tuyến & bản đồ': '경로 옵션과 지도',
      'Đo và sắp xếp chặng': '구간 측정과 정렬',
      'Chưa có dữ liệu tuyến': '경로 데이터 없음',
      'A · Điểm đi': 'A · 출발', 'B · Điểm đến': 'B · 도착',
      'Chọn điểm trong ngày…': '그날 장소 선택…',
      'Đi qua (tuỳ chọn, chọn nhiều điểm trong ngày)': '경유(선택, 여러 곳 가능)',
      'Giữ Ctrl (Windows/Linux) hoặc Command (Mac) để chọn nhiều điểm. Thứ tự trên lịch vẫn do bạn tự sắp xếp.':
        'Ctrl(Windows/Linux) 또는 Command(Mac)으로 여러 곳을 고르세요. 순서는 직접 정합니다.',
      'Đo chim bay': '직선 거리 측정', 'Gợi ý thứ tự sơ bộ': '대략 순서 제안',
      'Mở Google Maps': 'Google 지도 열기', 'Áp dụng thứ tự sơ bộ': '대략 순서 적용',
      'Chia sẻ tóm tắt': '요약 공유', 'In lịch': '일정 인쇄', 'Tải JSON': 'JSON 내려받기',
      'Thêm địa danh & yêu thích': '장소와 즐겨찾기 추가', '39 địa danh': '장소 39곳',
      'Chọn điểm dừng': '장소 고르기',
      'Thêm điểm vào ngày đang chọn. Thứ tự do bạn sắp xếp.':
        '선택한 날짜에 추가됩니다. 순서는 직접 정하세요.',
      'Yêu thích đã lưu': '저장한 즐겨찾기',
      'Không có yêu thích để thêm': '추가할 즐겨찾기 없음',
      '✦ Hợp sở thích': '✦ 관심사와 맞음',
      'VỊ TRÍ THAM KHẢO CÓ NGUỒN': '출처 있는 참고 위치',
      'So sánh độ gần': '거리 비교', 'ước tính chim bay': '직선 추정',
      'Sắp xếp từ điểm mốc': '기준점에서 정렬', 'Chọn địa danh làm mốc…': '기준 장소 선택…',
      'Sắp gần nhất trước': '가까운 순', 'Khôi phục': '복원',
      'Gợi ý cụm gần nhau · ≤5 km': '인접 묶음 · 5km 이내',
      'Đang tải địa danh…': '장소 불러오는 중…',
      'Tìm theo tên · kiểm tra đúng pin trước khi đi': '이름으로 검색 · 출발 전 위치 확인',
      'Chưa thấy điểm phù hợp.': '맞는 장소가 아직 없습니다.',
      'Thử đổi từ khoá hoặc bộ lọc để xem các địa danh khác.':
        '다른 검색어나 필터로 다른 장소를 보세요.',
      'Xoá bộ lọc': '필터 지우기',
      'Bản đồ điểm đến': '장소 지도',
      'PIN THAM KHẢO CÓ NGUỒN · KHÔNG ĐỒNG NGHĨA LỐI VÀO': '출처 있는 참고 핀 · 입구 아님',
      'Kiểm tra pin': '핀 확인',
      'Đang trong lịch': '일정에 포함됨',
      'Vị trí tham khảo theo nguồn · không nhất thiết là lối vào':
        '출처 있는 참고 위치 · 입구와 다를 수 있음',
      'Lối vào/điểm tiếp cận đã xác minh': '확인된 입구',
      'Đường chim bay · không phải đường bộ': '직선 · 도로 경로 아님',
      'Mở trang địa danh để đọc nội dung, ảnh và nguồn tham khảo hiện có.':
        '장소 페이지에서 글, 사진, 출처를 확인하세요.',
      'CHI PHÍ ĐÃ BIẾT': '알려진 비용', 'Dự toán': '비용 추정',
      'Tổng các khoản đã có số liệu': '숫자가 있는 항목 합계',
      'Chưa có số liệu': '숫자 없음', 'Chưa tính bình quân': '1인당 금액 없음',
      'Chưa đặt mức trần': '상한 없음',
      'Khoản chưa có số liệu được để trống, không tính là miễn phí.':
        '숫자가 없는 항목은 비워 두며 무료로 계산하지 않습니다.',
      'Cập nhật theo đầu vào hiện tại': '현재 입력으로 갱신', 'Giữ số cũ': '이전 숫자 유지',
      'Chi tiết các khoản & cách tính': '항목별 비용과 계산 방식',
      'Đi lại, chưa gồm nhiên liệu': '이동(연료 제외)',
      'Nhiên liệu': '연료', 'Phí đường & gửi xe': '통행료·주차비',
      'Lưu trú · tổng tiền phòng': '숙박 · 객실 총액', 'Vé tham quan': '입장권',
      'Dịch vụ / hoạt động': '서비스 / 활동', 'Ăn uống': '식비',
      'Dự phòng': '예비비', 'Khoản khác': '기타',
      'Ước tính phòng, nếu cần': '객실비 추정(선택)',
      'Số phòng': '객실 수', 'Số đêm': '숙박일', 'Giá / phòng / đêm': '객실 1박 요금',
      'Chưa nhập giá phòng.': '객실 요금이 아직 없습니다.',
      'Ghi tổng phòng × đêm vào Lưu trú': '객실 × 숙박일을 숙박비에 반영',
      'Vé có nguồn kiểm chứng': '출처가 확인된 입장권',
      'Theo danh mục': '카테고리별', 'Dùng giá vé chuẩn (đ/người)': '표준 요금 사용(동/인)',
      'TRÊN THIẾT BỊ NÀY': '이 기기에서', 'Kế hoạch đã lưu': '저장한 계획',
      'Mở một kế hoạch': '계획 열기', 'Chưa có kế hoạch đã lưu': '저장한 계획 없음',
      'Mở': '열기', 'Xoá bản lưu': '저장본 삭제', 'Lưu kế hoạch này': '이 계획 저장',
      '＋ Chuyến đi mới': '＋ 새 여행',
      'Bản nháp được lưu riêng trên trình duyệt này.': '초안은 이 브라우저에만 저장됩니다.',
      'Riêng tư theo mặc định': '기본이 비공개',
      'CHỈ NHỮNG GÌ BẠN CHỌN': '당신이 고른 것만',
      'Chia sẻ lịch trình': '일정 공유', 'Sao chép nội dung': '내용 복사',
      'Mở bảng chia sẻ': '공유 시트 열기',
      'THAY MỘT ĐIỂM · KHÔNG ĐỔI CÁC ĐIỂM KHÁC': '한 곳 교체 · 나머지는 그대로',
      'Chọn địa danh thay thế': '대체 장소 선택', 'Địa danh thay thế': '대체 장소',
      'Thay điểm này': '이 장소 교체', 'Huỷ': '취소',
      'Người lớn': '성인', 'Trẻ em theo hạng giá': '어린이(요금 등급별)',
      'Nhập số khách để xem phép tính.': '인원을 입력하면 계산을 볼 수 있습니다.',

      '← Về trang chủ Dạo Việt': '← Dạo Việt 홈',
      'KẾT NỐI VỚI DẠO VIỆT': 'DẠO VIỆT에 문의하기',
      'Liên hệ với Dạo Việt': 'Dạo Việt 문의',
      'Có góp ý, báo lỗi hoặc muốn phản ánh về hình ảnh? Gửi tin nhắn cho Dạo Việt tại đây.':
        '제안이나 오류, 사진 관련 문의가 있나요? 여기에서 Dạo Việt에 메시지를 보내세요.',
      'Để trống mục này': '비워 두세요',
      'Họ và tên': '이름', 'Email': '이메일',
      'Bạn muốn liên hệ về việc gì?': '어떤 내용인가요?',
      'Chọn một nội dung': '주제 선택',
      'Góp ý nội dung': '콘텐츠 의견', 'Báo lỗi website': '웹사이트 오류',
      'Thông tin địa danh': '장소 정보',
      'Hình ảnh / ghi công / yêu cầu gỡ ảnh': '사진 / 출처 표기 / 삭제 요청',
      'Khác': '기타', 'Nội dung': '내용',
      'Thông tin bạn cung cấp chỉ được sử dụng để tiếp nhận và xử lý phản hồi. Vui lòng không gửi mật khẩu hoặc thông tin cá nhân nhạy cảm.':
        '보내주신 정보는 이 문의를 접수하고 처리하는 데만 사용됩니다. 비밀번호나 민감한 개인정보는 보내지 마세요.',
      'Biểu mẫu chưa gửi được vì trình duyệt đang tắt JavaScript. Hãy bật JavaScript rồi thử lại.':
        '브라우저에서 JavaScript가 꺼져 있어 전송할 수 없습니다. 켠 뒤 다시 시도하세요.',
      'LIÊN HỆ DẠO VIỆT': 'DẠO VIỆT 문의',
      'Gửi phản hồi cho Dạo Việt': 'Dạo Việt에 의견 보내기',
      'Hãy mở': '열어 주세요:',
      'trang liên hệ': '문의 페이지',
      'để gửi phản hồi và xem trạng thái sau khi bấm gửi.':
        '메시지를 보내고 전송 후 상태를 확인하세요.',

      'Bản đồ ảnh · 7 điểm đã đối chiếu': '사진 지도 · 확인된 장소 7곳',
      'Một không gian, bảy điểm dừng': '하나의 장면, 일곱 곳',
      'Toàn cảnh': '전체 보기',
      'Tất cả (8)': '전체 (8)',
      'Biển và dạo phố (3)': '바다와 시내 산책 (3)',
      'Cảnh quan và khám phá (3)': '풍경과 탐험 (3)',
      'Văn hoá và di sản (3)': '문화와 유산 (3)',
      'Bước vào không gian': '장면 속으로',
      'Chọn một địa danh ở danh sách hoặc trên ảnh để xem ảnh, mô tả ngắn và mở trang chi tiết.':
        '목록이나 사진에서 장소를 골라 사진, 짧은 설명, 상세 페이지를 보세요.',
      'trên ảnh': '사진에 있음', 'chưa định vị': '위치 미확인',
      'Đã đối chiếu trên ảnh: ': '사진에서 확인한 위치: ',
      'Chưa định vị được trên các ảnh hiện có.': '현재 사진에서는 위치를 확인하지 못했습니다.',
      'Trang chi tiết:': '상세 페이지:'
    },

    ja: {
      'Xem ảnh tại nguồn': '元のページで写真を見る',
      'Ảnh tham chiếu': '参考写真',
      'Bỏ qua điều hướng, đến Lên kế hoạch chuyến đi': 'ナビゲーションを飛ばして旅の計画へ',
      'Lưu trên thiết bị này': 'この端末に保存',
      'LÊN KẾ HOẠCH': '計画', 'chuyến đi': '旅',
      'Chọn nơi đến, thêm sở thích nếu muốn, rồi nhận lịch trình có thể chỉnh sửa. Bản nháp chỉ lưu trên thiết bị này.':
        '行き先を選び、必要なら興味を加えて、編集できる旅程を受け取れます。下書きはこの端末にのみ保存されます。',
      'Thông tin chuyến đi': '旅の情報', 'Điểm đến': '目的地',
      'Tự chọn ở cả hai vùng': '2つの地域から自分で選ぶ',
      'Bạn có thể đổi vùng bất cứ lúc nào; lịch đã xếp sẽ được giữ nguyên.':
        '地域はいつでも変更でき、組んだ予定はそのまま残ります。',
      'Tên chuyến, ngày đi và tuỳ chọn khác': '旅の名前、出発日など',
      'Tên chuyến đi': '旅の名前', 'Ngày bắt đầu': '出発日',
      'Điểm xuất phát': '出発地点',
      'Không dùng GPS/geocoding; điểm này chỉ gửi sang Google Maps khi bạn chủ động mở chỉ đường.':
        'GPS やジオコーディングは使いません。経路を開いたときだけ Google マップに送られます。',
      'Xe máy': 'バイク', 'Ô tô / taxi': '車 / タクシー', 'Phương tiện công cộng': '公共交通',
      'Đi bộ': '徒歩', 'Xe đạp': '自転車',
      'Ngân sách tối đa · cả nhóm': '予算上限 · グループ全体', 'VND · tuỳ chọn': 'VND · 任意',
      'Lịch chỉ so sánh chi phí đã biết; khoản trống không được xem là 0 hay bảo đảm nằm trong mức này.':
        '分かっている費用だけを比べます。空欄は 0 ではなく、予算内である保証でもありません。',
      'Chưa có sở thích': '興味は未設定', 'Cân bằng': 'バランス',
      'Bạn có thể bỏ qua để dùng nhịp cân bằng. Các lựa chọn ở đây chỉ áp dụng cho chuyến đi này.':
        '飛ばせばバランスのペースになります。ここでの選択はこの旅だけに適用されます。',
      'Nhịp đi mong muốn': '希望するペース',
      'Thong thả': 'ゆったり', 'Ít điểm, nhiều khoảng nghỉ': '少なめに、休憩多め',
      'Chừa thời gian phát sinh': '余裕を持たせる',
      'Nhiều trải nghiệm': 'たっぷり体験', 'Vẫn cần tự cân nhắc sức': '体力は自分で調整',
      'Nhận lịch trình': '旅程を受け取る', 'Tạo lịch gợi ý': '提案を作る',
      'Tôi muốn tự xếp': '自分で組みたい',
      'Đang xếp tay. Gợi ý không xoá điểm bạn đã tự chọn; bạn có thể đổi sang xếp tay bất cứ lúc nào.':
        '手動モードです。提案が自分で選んだ場所を消すことはなく、いつでも切り替えられます。',
      'HÀNH TRÌNH CỦA BẠN': 'あなたの旅程', 'LƯU CỤC BỘ': '端末に保存',
      'GỢI Ý CÓ THỂ CHỈNH SỬA': '編集できる提案',
      'Lịch trình': '旅程', 'Thêm ngày': '日を追加',
      'Chưa có điểm dừng': '立ち寄り先はまだありません', 'Ngày chưa chọn': '日付が未選択',
      '＋ Thêm điểm dừng hoặc yêu thích': '＋ 立ち寄り先やお気に入りを追加',
      'Làm mới gợi ý ngày này': 'この日の提案を作り直す',
      'Thêm điểm dừng để xem ước tính thời lượng và cảnh báo.':
        '立ち寄り先を追加すると所要時間と注意点が見られます。',
      'Tìm khu lưu trú quanh lịch hôm nay': '今日の予定周辺で宿を探す',
      'Tìm chỗ nghỉ trên Google Maps': 'Google マップで宿を探す',
      'Tìm phòng trên Booking.com': 'Booking.com で部屋を探す',
      'Chỗ nghỉ bạn đã chọn / điểm xuất phát hôm nay': '選んだ宿 / 今日の出発地',
      'Mở chặng tới điểm đầu': '最初の場所までの経路を開く',
      'Dùng chỗ nghỉ này làm điểm đầu cho mọi ngày': 'この宿を毎日の出発地にする',
      'Tuỳ chọn tuyến & bản đồ': '経路オプションと地図',
      'Đo và sắp xếp chặng': '区間を測って並べる',
      'Chưa có dữ liệu tuyến': '経路データなし',
      'A · Điểm đi': 'A · 出発', 'B · Điểm đến': 'B · 到着',
      'Chọn điểm trong ngày…': 'その日の場所を選択…',
      'Đi qua (tuỳ chọn, chọn nhiều điểm trong ngày)': '経由（任意・複数可）',
      'Giữ Ctrl (Windows/Linux) hoặc Command (Mac) để chọn nhiều điểm. Thứ tự trên lịch vẫn do bạn tự sắp xếp.':
        'Ctrl（Windows/Linux）または Command（Mac）で複数選べます。順番は自分で決められます。',
      'Mở Google Maps': 'Google マップを開く', 'Áp dụng thứ tự sơ bộ': 'その順番を適用',
      'Chia sẻ tóm tắt': '概要を共有', 'In lịch': '旅程を印刷', 'Tải JSON': 'JSON を保存',
      'Thêm địa danh & yêu thích': 'スポットとお気に入りを追加', '39 địa danh': '39 か所',
      'Chọn điểm dừng': '立ち寄り先を選ぶ',
      'Thêm điểm vào ngày đang chọn. Thứ tự do bạn sắp xếp.':
        '選択中の日に追加します。順番は自分で決められます。',
      'Không có yêu thích để thêm': '追加できるお気に入りがありません',
      '✦ Hợp sở thích': '✦ 興味に合う',
      'VỊ TRÍ THAM KHẢO CÓ NGUỒN': '出典のある参考位置',
      'So sánh độ gần': '距離を比べる', 'ước tính chim bay': '直線の推定',
      'Sắp xếp từ điểm mốc': '基準地点から並べる', 'Chọn địa danh làm mốc…': '基準のスポットを選択…',
      'Sắp gần nhất trước': '近い順', 'Khôi phục': '元に戻す',
      'Gợi ý cụm gần nhau · ≤5 km': '近接クラスタ · 5km 以内',
      'Đang tải địa danh…': 'スポットを読み込み中…',
      'Tìm theo tên · kiểm tra đúng pin trước khi đi': '名前で検索 · 出発前に位置を確認',
      'Bản đồ điểm đến': 'スポットの地図',
      'PIN THAM KHẢO CÓ NGUỒN · KHÔNG ĐỒNG NGHĨA LỐI VÀO': '出典のある参考ピン · 入口ではありません',
      'Kiểm tra pin': 'ピンを確認',
      'Đang trong lịch': '旅程に入っています',
      'Vị trí tham khảo theo nguồn · không nhất thiết là lối vào':
        '出典のある参考位置 · 入口とは限りません',
      'Lối vào/điểm tiếp cận đã xác minh': '確認済みの入口',
      'Đường chim bay · không phải đường bộ': '直線 · 道路経路ではありません',
      'Mở trang địa danh để đọc nội dung, ảnh và nguồn tham khảo hiện có.':
        'スポットのページで文章、写真、出典を確認できます。',
      'Tổng các khoản đã có số liệu': '数値がある項目の合計',
      'Chưa có số liệu': '数値なし', 'Chưa tính bình quân': '1人あたりは未計算',
      'Chưa đặt mức trần': '上限未設定',
      'Khoản chưa có số liệu được để trống, không tính là miễn phí.':
        '数値のない項目は空欄のままで、無料としては数えません。',
      'Chi tiết các khoản & cách tính': '費用の内訳と計算方法',
      'Đi lại, chưa gồm nhiên liệu': '移動（燃料別）',
      'Nhiên liệu': '燃料', 'Phí đường & gửi xe': '通行料・駐車料',
      'Lưu trú · tổng tiền phòng': '宿泊 · 室料合計', 'Vé tham quan': '入場料',
      'Dịch vụ / hoạt động': 'サービス / 体験', 'Ăn uống': '食事',
      'Dự phòng': '予備費', 'Khoản khác': 'その他',
      'Ước tính phòng, nếu cần': '室料の見積もり（任意）',
      'Số phòng': '部屋数', 'Số đêm': '泊数', 'Giá / phòng / đêm': '1室1泊の料金',
      'Vé có nguồn kiểm chứng': '出典を確認した入場料',
      'Theo danh mục': 'カテゴリ別', 'Dùng giá vé chuẩn (đ/người)': '標準料金を使う（ドン/人）',
      'TRÊN THIẾT BỊ NÀY': 'この端末で', 'Kế hoạch đã lưu': '保存した計画',
      'Mở một kế hoạch': '計画を開く', 'Chưa có kế hoạch đã lưu': '保存した計画はありません',
      'Mở': '開く', 'Xoá bản lưu': '保存版を削除', 'Lưu kế hoạch này': 'この計画を保存',
      '＋ Chuyến đi mới': '＋ 新しい旅',
      'CHỈ NHỮNG GÌ BẠN CHỌN': 'あなたが選んだものだけ',
      'Chia sẻ lịch trình': '旅程を共有', 'Sao chép nội dung': '内容をコピー',
      'Mở bảng chia sẻ': '共有シートを開く',
      'THAY MỘT ĐIỂM · KHÔNG ĐỔI CÁC ĐIỂM KHÁC': '1か所だけ入れ替え · 他はそのまま',
      'Chọn địa danh thay thế': '代わりのスポットを選ぶ', 'Địa danh thay thế': '代わりのスポット',
      'Thay điểm này': 'この場所を入れ替え', 'Huỷ': 'キャンセル',
      'Người lớn': '大人', 'Trẻ em theo hạng giá': '子ども（料金区分）',
      '← Về trang chủ Dạo Việt': '← Dạo Việt ホーム',
      'KẾT NỐI VỚI DẠO VIỆT': 'DẠO VIỆT へのお問い合わせ',
      'Liên hệ với Dạo Việt': 'Dạo Việt へのお問い合わせ',
      'Có góp ý, báo lỗi hoặc muốn phản ánh về hình ảnh? Gửi tin nhắn cho Dạo Việt tại đây.':
        'ご意見、不具合、写真についての連絡はこちらから Dạo Việt へお送りください。',
      'Họ và tên': 'お名前', 'Email': 'メールアドレス',
      'Bạn muốn liên hệ về việc gì?': 'お問い合わせの内容は？',
      'Chọn một nội dung': '内容を選ぶ',
      'Góp ý nội dung': '内容への意見', 'Báo lỗi website': 'サイトの不具合',
      'Thông tin địa danh': 'スポット情報',
      'Hình ảnh / ghi công / yêu cầu gỡ ảnh': '写真 / クレジット / 削除依頼',
      'Khác': 'その他', 'Nội dung': '内容',
      'Thông tin bạn cung cấp chỉ được sử dụng để tiếp nhận và xử lý phản hồi. Vui lòng không gửi mật khẩu hoặc thông tin cá nhân nhạy cảm.':
        'いただいた情報はお問い合わせの受付と対応にのみ使います。パスワードや機微な個人情報は送らないでください。',
      'Gửi phản hồi cho Dạo Việt': 'Dạo Việt に意見を送る',
      'Hãy mở': '開いてください：',
      'trang liên hệ': 'お問い合わせページ',
      'để gửi phản hồi và xem trạng thái sau khi bấm gửi.':
        'を開いて意見を送り、送信後の状態を確認してください。',
      'Bản đồ ảnh · 7 điểm đã đối chiếu': '写真マップ · 確認済み 7 か所',
      'Một không gian, bảy điểm dừng': 'ひとつの景色、7つの立ち寄り先',
      'Toàn cảnh': '全体表示',
      'Tất cả (8)': 'すべて（8）',
      'Biển và dạo phố (3)': '海と街歩き（3）',
      'Cảnh quan và khám phá (3)': '景観と発見（3）',
      'Văn hoá và di sản (3)': '文化と遺産（3）',
      'Bước vào không gian': '景色に入る',
      'Chọn một địa danh ở danh sách hoặc trên ảnh để xem ảnh, mô tả ngắn và mở trang chi tiết.':
        '一覧または写真からスポットを選ぶと、写真と短い説明、詳細ページを開けます。',
      'Đã đối chiếu trên ảnh: ': '写真で確認した位置：',
    }
  };

  for (const code of Object.keys(add)) {
    if (!base.strings[code]) base.strings[code] = {};
    Object.assign(base.strings[code], add[code]);
  }
})();

(function () {
  const base = window.DV_I18N_STRINGS;
  if (!base || !base.strings) return;
  const fill = {
    'zh-Hans': {
      'Cần bật JavaScript để dùng công cụ này. Trang khám phá địa danh vẫn dùng được từ trang chủ.': '此工具需要 JavaScript。你仍可从首页浏览地点。',
      'BƯỚC 1': '第 1 步',
      'BƯỚC 2 · TUỲ CHỌN': '第 2 步（可选）',
      'BƯỚC 3': '第 3 步',
      'Số người': '人数',
      'Số ngày': '天数',
      'Phương tiện chính': '主要交通方式',
      'Sở thích': '兴趣',
      'Chọn sở thích và nhịp đi': '选择兴趣与节奏',
      'Sở thích đã lưu trên Dạo Việt có thể dùng để gợi ý; thay đổi trong chuyến đi này không ghi đè hồ sơ chung.': '已保存的兴趣可用于推荐；本次修改不会覆盖你的档案。',
      'Nạp sở thích đã lưu': '载入已保存的兴趣',
      'Nhập ngân sách để so sánh phần chi phí đã biết.': '输入预算以比较已知费用。',
      'Ghi chú trong ngày': '当天备注',
      'Ngày này chưa có điểm dừng.': '这一天还没有停留点。',
      'Tạo lịch gợi ý hoặc thêm địa danh vào ngày đang chọn.': '生成建议行程，或把地点加入所选日期。',
      'Chỗ nghỉ & điểm xuất phát hôm nay': '住宿与今天的出发地',
      'Thêm điểm dừng để nhận gợi ý khu vực.': '添加停留点后会推荐搜索区域。',
      'Khu vực tìm kiếm': '搜索区域',
      'gợi ý từ điểm đã chọn': '根据所选地点推荐',
      'Đo chim bay': '直线测量',
      'Gợi ý thứ tự sơ bộ': '建议初步顺序',
      'Yêu thích đã lưu': '已保存的收藏',
      'Chưa thấy điểm phù hợp.': '还没有匹配的停留点。',
      'Thử đổi từ khoá hoặc bộ lọc để xem các địa danh khác.': '换个关键词或筛选条件看看其他地点。',
      'Xoá bộ lọc': '清除筛选',
      'CHI PHÍ ĐÃ BIẾT': '已知费用',
      'Dự toán': '费用估算',
      'Cập nhật theo đầu vào hiện tại': '按当前输入更新',
      'Giữ số cũ': '保留原数字',
      'Chưa nhập giá phòng.': '尚未输入房价。',
      'Ghi tổng phòng × đêm vào Lưu trú': '把房间数 × 晚数写入住宿',
      'Bản nháp được lưu riêng trên trình duyệt này.': '草稿仅保存在此浏览器。',
      'Riêng tư theo mặc định': '默认私密',
      'Nhập số khách để xem phép tính.': '输入人数即可查看计算。',
      'Để trống mục này': '请留空',
      'Biểu mẫu chưa gửi được vì trình duyệt đang tắt JavaScript. Hãy bật JavaScript rồi thử lại.': '浏览器关闭了 JavaScript，表单无法发送。请开启后重试。',
      'LIÊN HỆ DẠO VIỆT': '联系 DẠO VIỆT',
      'trên ảnh': '在照片上',
      'chưa định vị': '未定位',
      'Chưa định vị được trên các ảnh hiện có.': '现有视角中未能定位。',
      'Trang chi tiết:': '详情页：',
    },
    'ja': {
      'Núi, đồi chè, hai thác, thung lũng, hồ rừng, vườn hoa và tuyến cáp treo qua tán thông.': '山、茶畑、二つの滝、渓谷、森の湖、花の庭、そして松林の上を通るロープウェイ。',
      'Cần bật JavaScript để dùng công cụ này. Trang khám phá địa danh vẫn dùng được từ trang chủ.': 'このツールには JavaScript が必要です。ホームからスポットは引き続き見られます。',
      'BƯỚC 1': 'ステップ 1',
      'BƯỚC 2 · TUỲ CHỌN': 'ステップ 2 · 任意',
      'BƯỚC 3': 'ステップ 3',
      'Số người': '人数',
      'Số ngày': '日数',
      'Phương tiện chính': '主な移動手段',
      'Sở thích': '興味',
      'Chọn sở thích và nhịp đi': '興味とペースを選ぶ',
      'Sở thích đã lưu trên Dạo Việt có thể dùng để gợi ý; thay đổi trong chuyến đi này không ghi đè hồ sơ chung.': '保存した興味は提案に使えますが、この変更でプロフィールは上書きされません。',
      'Nạp sở thích đã lưu': '保存した興味を読み込む',
      'Nhập ngân sách để so sánh phần chi phí đã biết.': '予算を入力すると既知の費用と比較できます。',
      'Ghi chú trong ngày': 'この日のメモ',
      'Ngày này chưa có điểm dừng.': 'この日はまだ立ち寄り先がありません。',
      'Tạo lịch gợi ý hoặc thêm địa danh vào ngày đang chọn.': '提案を作るか、選択中の日にスポットを追加してください。',
      'Chỗ nghỉ & điểm xuất phát hôm nay': '宿と今日の出発地',
      'Thêm điểm dừng để nhận gợi ý khu vực.': '立ち寄り先を追加すると検索エリアを提案します。',
      'Khu vực tìm kiếm': '検索エリア',
      'gợi ý từ điểm đã chọn': '選んだ場所からの提案',
      'Đo chim bay': '直線距離を測る',
      'Gợi ý thứ tự sơ bộ': 'おおよその順番を提案',
      'Yêu thích đã lưu': '保存したお気に入り',
      'Chưa thấy điểm phù hợp.': '該当する立ち寄り先がまだありません。',
      'Thử đổi từ khoá hoặc bộ lọc để xem các địa danh khác.': '別のキーワードや絞り込みで他のスポットを見てください。',
      'Xoá bộ lọc': '絞り込みを解除',
      'CHI PHÍ ĐÃ BIẾT': 'わかっている費用',
      'Dự toán': '費用の見積もり',
      'Cập nhật theo đầu vào hiện tại': '現在の入力で更新',
      'Giữ số cũ': '以前の数値を残す',
      'Chưa nhập giá phòng.': '室料はまだ未入力です。',
      'Ghi tổng phòng × đêm vào Lưu trú': '部屋数 × 泊数を宿泊費に反映',
      'Bản nháp được lưu riêng trên trình duyệt này.': '下書きはこのブラウザにのみ保存されます。',
      'Riêng tư theo mặc định': '既定で非公開',
      'Nhập số khách để xem phép tính.': '人数を入力すると計算が見られます。',
      'Để trống mục này': '空欄のままにしてください',
      'Biểu mẫu chưa gửi được vì trình duyệt đang tắt JavaScript. Hãy bật JavaScript rồi thử lại.': 'ブラウザで JavaScript が無効のため送信できません。有効にしてから再度お試しください。',
      'LIÊN HỆ DẠO VIỆT': 'DẠO VIỆT へのお問い合わせ',
      'trên ảnh': '写真内',
      'chưa định vị': '位置未確認',
      'Chưa định vị được trên các ảnh hiện có.': '現在の写真では位置を確認できませんでした。',
      'Trang chi tiết:': '詳細ページ：',
    },
  };
  for (const code of Object.keys(fill)) Object.assign(base.strings[code] || (base.strings[code] = {}), fill[code]);
})();

(function () {
  const base = window.DV_I18N_STRINGS;
  if (!base || !base.strings) return;
  const extra = {
    en: {
      '__plannerTitle__': 'Plan your <em>trip</em>',
      'Chưa chọn sở thích': 'No interests selected',
      'Hành trình mới': 'New trip',
      'Bỏ ước tính Datanla': 'Remove the Datanla estimate',
      'Thêm ngày': 'Add day',
      'Xoá': 'Delete',
      'Lưu': 'Save',
      'Đóng': 'Close',
      'Mở rộng': 'Expand',
      'Thu gọn': 'Collapse'
    },
    'zh-Hans': {
      '__plannerTitle__': '规划<em>你的旅程</em>',
      'Chưa chọn sở thích': '尚未选择兴趣',
      'Hành trình mới': '新行程',
      'Bỏ ước tính Datanla': '移除 Datanla 估算',
      'Thêm ngày': '添加一天',
      'Xoá': '删除', 'Lưu': '保存', 'Đóng': '关闭',
      'Mở rộng': '展开', 'Thu gọn': '收起'
    },
    ko: {
      '__plannerTitle__': '여행 <em>계획</em>',
      'Chưa chọn sở thích': '선택한 관심사 없음',
      'Hành trình mới': '새 여행',
      'Bỏ ước tính Datanla': '달라트란이 추정치 삭제 대신 Datanla 추정치 삭제',
      'Thêm ngày': '일자 추가',
      'Xoá': '삭제', 'Lưu': '저장', 'Đóng': '닫기',
      'Mở rộng': '펼치기', 'Thu gọn': '접기'
    },
    ja: {
      '__plannerTitle__': '旅の<em>計画</em>',
      'Chưa chọn sở thích': '興味は未選択',
      'Hành trình mới': '新しい旅',
      'Bỏ ước tính Datanla': 'Datanla の見積もりを削除',
      'Thêm ngày': '日を追加',
      'Xoá': '削除', 'Lưu': '保存', 'Đóng': '閉じる',
      'Mở rộng': '展開', 'Thu gọn': '折りたたむ'
    }
  };
  for (const code of Object.keys(extra)) Object.assign(base.strings[code] || (base.strings[code] = {}), extra[code]);
})();

(function () {
  const base = window.DV_I18N_STRINGS;
  if (!base || !base.strings) return;
  const extra = {
    en: {
      'Chưa có điểm dừng.': 'No stops yet.',
      'Ngày bắt đầu chưa chọn': 'Start date not set',
      'Bình quân/người: chưa tính.': 'Average per person: not calculated yet.',
      'Thêm điểm dừng để xem ước tính thời lượng và cảnh báo theo ngày.':
        'Add stops to see time estimates and warnings for each day.'
    },
    'zh-Hans': {
      'Chưa có điểm dừng.': '尚无停留点。',
      'Ngày bắt đầu chưa chọn': '未选择出发日期',
      'Bình quân/người: chưa tính.': '人均：尚未计算。',
      'Thêm điểm dừng để xem ước tính thời lượng và cảnh báo theo ngày.':
        '添加停留点即可查看每天的时间估计和提醒。'
    },
    ko: {
      'Chưa có điểm dừng.': '아직 장소가 없습니다.',
      'Ngày bắt đầu chưa chọn': '시작일 미선택',
      'Bình quân/người: chưa tính.': '1인 평균: 아직 계산하지 않음.',
      'Thêm điểm dừng để xem ước tính thời lượng và cảnh báo theo ngày.':
        '장소를 추가하면 날짜별 소요 시간과 주의 사항을 볼 수 있습니다.'
    },
    ja: {
      'Chưa có điểm dừng.': '立ち寄り先はまだありません。',
      'Ngày bắt đầu chưa chọn': '出発日が未選択',
      'Bình quân/người: chưa tính.': '1人あたり：まだ計算していません。',
      'Thêm điểm dừng để xem ước tính thời lượng và cảnh báo theo ngày.':
        '立ち寄り先を追加すると、日ごとの所要時間と注意点が見られます。'
    }
  };
  for (const code of Object.keys(extra)) Object.assign(base.strings[code] || (base.strings[code] = {}), extra[code]);
})();

(function () {
  const base = window.DV_I18N_STRINGS;
  if (!base || !base.strings) return;
  const extra = {
    en: {'Đang xếp tay. Gợi ý là tuỳ chọn; các điểm bạn tự chọn sẽ được giữ lại.': 'Manual mode. Suggestions are optional; the stops you pick yourself are kept.'},
    'zh-Hans': {'Đang xếp tay. Gợi ý là tuỳ chọn; các điểm bạn tự chọn sẽ được giữ lại.': '手动模式。推荐是可选的，你自己选的点会保留。'},
    ko: {'Đang xếp tay. Gợi ý là tuỳ chọn; các điểm bạn tự chọn sẽ được giữ lại.': '수동 모드입니다. 추천은 선택 사항이며 직접 고른 장소는 유지됩니다.'},
    ja: {'Đang xếp tay. Gợi ý là tuỳ chọn; các điểm bạn tự chọn sẽ được giữ lại.': '手動モードです。提案は任意で、自分で選んだ場所は残ります。'}
  };
  for (const code of Object.keys(extra)) Object.assign(base.strings[code] || (base.strings[code] = {}), extra[code]);
})();

(function () {
  const base = window.DV_I18N_STRINGS;
  if (!base || !base.strings) return;
  const extra = {
    en: {
      'Bản dịch biên tập': 'Edited translation',
      'Phần nội dung dài bên dưới là bản gốc tiếng Việt.':
        'The longer content below is the original Vietnamese text.',
      'Thiên nhiên, núi rừng': 'Nature and mountains',
      'Cảnh đẹp, chụp ảnh': 'Views and photography',
      'Yên tĩnh, thư giãn': 'Quiet and relaxing',
      'Phiêu lưu, khám phá': 'Adventure and exploring',
      'Văn hóa, lịch sử': 'Culture and history',
      'Ẩm thực, đời sống': 'Food and daily life',
      'Dạo phố và không gian ven hồ': 'Town walks and lakeside space',
      'Ẩm thực và chợ đêm': 'Food and the night market',
      'Núi, đồi chè, thác, thung lũng, hồ rừng và vườn hoa — sáu cảnh quan ngoại thành khác nhau.':
        'Mountains, tea hills, a waterfall, a valley, a forest lake and a flower garden — six different landscapes outside town.',
      'Bảy điểm kể những lớp kiến trúc, tín ngưỡng và lịch sử đô thị Đà Lạt.':
        'Seven places tracing the architecture, beliefs and urban history of Da Lat.',
      'Ba điểm dạo ven hồ và quảng trường: mặt nước, hàng cây và nhịp phố cùng hiện diện.':
        'Three waterside and square walks: water, tree lines and the town rhythm in one place.',
      'Ba điểm: chợ đêm trung tâm, một quán cà phê phin trong khu Hòa Bình và bảo tàng trà ở Cầu Đất, cho trải nghiệm ẩm thực và nhịp phố.':
        'Three stops: the central night market, a phin coffee café in the Hoa Binh area and a tea museum in Cau Dat, for food and the rhythm of the town.',
      'Biển và dạo phố': 'Sea and town walks',
      'Cảnh quan và khám phá': 'Landscape and discovery',
      'Văn hóa và di sản': 'Culture and heritage',
      'Vui chơi và giải trí': 'Play and entertainment',
      'Vui chơi, giải trí': 'Play and entertainment',
      'Ẩm thực và đời sống địa phương': 'Food and local life',
      'Ẩm thực và đời sống': 'Food and local life',
      'Chọn nhóm để lọc. Một địa danh có thể thuộc nhiều nhóm.':
        'Filter by theme. A place can belong to more than one.',
      'DẠO VIỆT · HIGHLANDS': 'DAO VIET · HIGHLANDS',
      'DẠO VIỆT · THÀNH PHỐ BIỂN': 'DAO VIET · COASTAL CITY',
      'Xem 23 địa danh': 'See 23 places',
      'Xem 16 địa danh': 'See 16 places',
      '23 địa danh Đà Lạt': '23 places in Da Lat',
      '16 địa danh Vũng Tàu': '16 places in Vung Tau',
      '23 địa danh · 4 nhóm trải nghiệm': '23 places · 4 experience themes',
      '16 địa danh · 5 nhóm trải nghiệm': '16 places · 5 experience themes',
      'Bản đồ ảnh': 'Photo map'
    },
    'zh-Hans': {
      'Bản dịch biên tập': '编辑译文',
      'Phần nội dung dài bên dưới là bản gốc tiếng Việt.':
        '下方较长的内容为越南语原文。',
      'Thiên nhiên, núi rừng': '自然与山林',
      'Cảnh đẹp, chụp ảnh': '风景与摄影',
      'Yên tĩnh, thư giãn': '安静放松',
      'Phiêu lưu, khám phá': '探险与发现',
      'Văn hóa, lịch sử': '文化与历史',
      'Ẩm thực, đời sống': '美食与生活',
      'Dạo phố và không gian ven hồ': '街区漫步与湖畔',
      'Ẩm thực và chợ đêm': '美食与夜市',
      'Núi, đồi chè, thác, thung lũng, hồ rừng và vườn hoa — sáu cảnh quan ngoại thành khác nhau.':
        '山、茶园、瀑布、山谷、森林湖与花园——六种不同的郊外景观。',
      'Bảy điểm kể những lớp kiến trúc, tín ngưỡng và lịch sử đô thị Đà Lạt.':
        '七处地点讲述大叻的建筑、信仰与城市历史。',
      'Ba điểm dạo ven hồ và quảng trường: mặt nước, hàng cây và nhịp phố cùng hiện diện.':
        '三处湖畔与广场漫步点：水面、林荫与街市节奏同在。',
      'Một điểm trải nghiệm ẩm thực và hoạt động chợ vào buổi tối。':
        '一处体验美食与夜市生活的地点。',
      'Ba điểm: chợ đêm trung tâm, một quán cà phê phin trong khu Hòa Bình và bảo tàng trà ở Cầu Đất, cho trải nghiệm ẩm thực và nhịp phố.':
        '三处地点：市中心的夜市、Hòa Bình 街区的一家滴漏咖啡馆，以及 Cầu Đất 的一座茶博物馆，兼顾美食与街区节奏。',
      'Biển và dạo phố': '海边与街区漫步',
      'Cảnh quan và khám phá': '景观与探索',
      'Văn hóa và di sản': '文化与遗产',
      'Vui chơi và giải trí': '游乐与娱乐',
      'Vui chơi, giải trí': '游乐与娱乐',
      'Ẩm thực và đời sống địa phương': '饮食与本地生活',
      'Ẩm thực và đời sống': '饮食与本地生活',
      'Chọn nhóm để lọc. Một địa danh có thể thuộc nhiều nhóm.':
        '按主题筛选。一个地点可以属于多个主题。',
      'DẠO VIỆT · HIGHLANDS': 'DẠO VIỆT · 高原',
      'DẠO VIỆT · THÀNH PHỐ BIỂN': 'DẠO VIỆT · 海滨城市',
      'Xem 23 địa danh': '查看 23 个地点',
      'Xem 16 địa danh': '查看 16 个地点',
      '23 địa danh Đà Lạt': '大叻 23 个地点',
      '16 địa danh Vũng Tàu': '头顿 16 个地点',
      '23 địa danh · 4 nhóm trải nghiệm': '23 个地点 · 4 个体验主题',
      '16 địa danh · 5 nhóm trải nghiệm': '16 个地点 · 5 个体验主题',
      'Bản đồ ảnh': '图片地图'
    },
    ko: {
      'Bản dịch biên tập': '편집 번역',
      'Phần nội dung dài bên dưới là bản gốc tiếng Việt.':
        '아래의 긴 내용은 베트남어 원문입니다.',
      'Thiên nhiên, núi rừng': '자연과 산',
      'Cảnh đẹp, chụp ảnh': '풍경과 사진',
      'Yên tĩnh, thư giãn': '조용하고 여유',
      'Phiêu lưu, khám phá': '모험과 탐험',
      'Văn hóa, lịch sử': '문화와 역사',
      'Ẩm thực, đời sống': '음식과 생활',
      'Dạo phố và không gian ven hồ': '시내 산책과 호숫가',
      'Ẩm thực và chợ đêm': '음식과 야시장',
      'Núi, đồi chè, thác, thung lũng, hồ rừng và vườn hoa — sáu cảnh quan ngoại thành khác nhau.':
        '산, 차밭, 폭포, 계곡, 숲속 호수, 꽃밭 — 교외의 서로 다른 여섯 풍경.',
      'Bảy điểm kể những lớp kiến trúc, tín ngưỡng và lịch sử đô thị Đà Lạt.':
        '달랏의 건축과 신앙, 도시 역사를 보여 주는 일곱 곳.',
      'Ba điểm dạo ven hồ và quảng trường: mặt nước, hàng cây và nhịp phố cùng hiện diện.':
        '호숫가와 광장을 잇는 세 곳: 물, 가로수, 도시의 리듬이 함께 있습니다.',
      'Ba điểm: chợ đêm trung tâm, một quán cà phê phin trong khu Hòa Bình và bảo tàng trà ở Cầu Đất, cho trải nghiệm ẩm thực và nhịp phố.':
        '세 곳: 중심가의 야시장, 호아빈 구역의 핀 커피 카페, 그리고 Cầu Đất의 차 박물관으로, 음식과 거리의 분위기를 함께 느낄 수 있습니다.',
      'Biển và dạo phố': '바다와 시내 산책',
      'Cảnh quan và khám phá': '풍경과 탐험',
      'Văn hóa và di sản': '문화와 유산',
      'Vui chơi và giải trí': '놀이와 여가',
      'Vui chơi, giải trí': '놀이와 여가',
      'Ẩm thực và đời sống địa phương': '음식과 지역 생활',
      'Ẩm thực và đời sống': '음식과 지역 생활',
      'Chọn nhóm để lọc. Một địa danh có thể thuộc nhiều nhóm.':
        '테마로 걸러 보세요. 한 장소가 여러 테마에 속할 수 있습니다.',
      'DẠO VIỆT · HIGHLANDS': 'DẠO VIỆT · 고원',
      'DẠO VIỆT · THÀNH PHỐ BIỂN': 'DẠO VIỆT · 해안 도시',
      'Xem 23 địa danh': '장소 23곳 보기',
      'Xem 16 địa danh': '장소 16곳 보기',
      '23 địa danh Đà Lạt': '달랏 장소 23곳',
      '16 địa danh Vũng Tàu': '붕따우 장소 16곳',
      '23 địa danh · 4 nhóm trải nghiệm': '장소 23곳 · 체험 테마 4가지',
      '16 địa danh · 5 nhóm trải nghiệm': '장소 16곳 · 체험 테마 5가지',
      'Bản đồ ảnh': '사진 지도'
    },
    ja: {
      'Bản dịch biên tập': '編集された翻訳',
      'Phần nội dung dài bên dưới là bản gốc tiếng Việt.':
        '以下の長い本文はベトナム語の原文です。',
      'Thiên nhiên, núi rừng': '自然と山',
      'Cảnh đẹp, chụp ảnh': '景色と写真',
      'Yên tĩnh, thư giãn': '静けさと休息',
      'Phiêu lưu, khám phá': '冒険と発見',
      'Văn hóa, lịch sử': '文化と歴史',
      'Ẩm thực, đời sống': '食と暮らし',
      'Dạo phố và không gian ven hồ': '街歩きと湖畔',
      'Ẩm thực và chợ đêm': '食と夜市',
      'Núi, đồi chè, thác, thung lũng, hồ rừng và vườn hoa — sáu cảnh quan ngoại thành khác nhau.':
        '山、茶畑、滝、谷、森の湖、花園 — 郊外の六つの異なる風景。',
      'Bảy điểm kể những lớp kiến trúc, tín ngưỡng và lịch sử đô thị Đà Lạt.':
        'ダラットの建築、信仰、都市の歴史を伝える七つの場所。',
      'Ba điểm dạo ven hồ và quảng trường: mặt nước, hàng cây và nhịp phố cùng hiện diện.':
        '湖沿いと広場の三つの散歩スポット。水面、並木、街のリズムが重なります。',
      'Ba điểm: chợ đêm trung tâm, một quán cà phê phin trong khu Hòa Bình và bảo tàng trà ở Cầu Đất, cho trải nghiệm ẩm thực và nhịp phố.':
        '3 か所：中心部の夜市、ホアビン地区のフィンコーヒーの店、そして Cầu Đất の茶博物館。食事と街のリズムが楽しめます。',
      'Biển và dạo phố': '海と街歩き',
      'Cảnh quan và khám phá': '景観と発見',
      'Văn hóa và di sản': '文化と遺産',
      'Vui chơi và giải trí': '遊びと娯楽',
      'Vui chơi, giải trí': '遊びと娯楽',
      'Ẩm thực và đời sống địa phương': '食と地域の暮らし',
      'Ẩm thực và đời sống': '食と地域の暮らし',
      'Chọn nhóm để lọc. Một địa danh có thể thuộc nhiều nhóm.':
        'テーマで絞り込めます。ひとつの場所が複数のテーマに属することもあります。',
      'DẠO VIỆT · HIGHLANDS': 'DẠO VIỆT · 高原',
      'DẠO VIỆT · THÀNH PHỐ BIỂN': 'DẠO VIỆT · 海辺の町',
      'Xem 23 địa danh': '23 か所を見る',
      'Xem 16 địa danh': '16 か所を見る',
      '23 địa danh Đà Lạt': 'ダラットの 23 か所',
      '16 địa danh Vũng Tàu': 'ブンタウの 16 か所',
      '23 địa danh · 4 nhóm trải nghiệm': '23 か所 · 4 つの体験テーマ',
      '16 địa danh · 5 nhóm trải nghiệm': '16 か所 · 5 つの体験テーマ',
      'Bản đồ ảnh': '写真マップ'
    }
  };
  for (const code of Object.keys(extra)) Object.assign(base.strings[code] || (base.strings[code] = {}), extra[code]);
})();

(function () {
  const base = window.DV_I18N_STRINGS;
  if (!base || !base.strings) return;
  const extra = {
    'en': {
      'Núi, đồi chè, hai thác, thung lũng, hồ rừng, vườn hoa và tuyến cáp treo qua tán thông.': 'Mountains, tea hills, two waterfalls, a valley, a forest lake, a flower garden and a cable car above the pine canopy.',
      'Bạn vừa gửi hoặc thử gửi quá nhanh. Vui lòng chờ vài giây rồi thử lại; nội dung vẫn được giữ.': 'Your last message went out (or was tried) too quickly. Wait a few seconds and try again; your text is kept.',
      'Chưa thể gửi phản hồi. Hãy sao chép nội dung trước khi tải lại trang rồi thử lại.': 'I could not send the feedback. Copy your text before reloading, then try again.',
      'Chưa thể xác nhận phản hồi đã được gửi. Nội dung vẫn được giữ. Hãy chờ một lúc trước khi thử lại để tránh gửi trùng.': 'The message could not be confirmed as sent. Your text is kept. Wait a moment before retrying to avoid duplicates.',
      'Gửi phản hồi thành công! Cảm ơn bạn đã đóng góp ý kiến giúp Dạo Việt ngày càng hoàn thiện.': 'Feedback sent. Thank you for helping Dạo Việt improve.',
      'Không thể gửi phản hồi. Nội dung vẫn được giữ để bạn thử lại. Nếu lỗi tiếp diễn, hãy báo cho Dạo Việt.': 'Feedback could not be sent. Your text is kept so you can retry. If it keeps failing, tell Dạo Việt.',
      'Không thể gửi từ trình duyệt này. Hãy mở trang bằng trình duyệt thông thường; nội dung vẫn được giữ.': 'This browser cannot send the form. Open the page in a normal browser; your text is kept.',
      'Không thể gửi yêu cầu này. Vui lòng thử lại sau.': 'This request could not be sent. Please try again later.',
      'Thiết bị đang mất kết nối mạng. Nội dung vẫn được giữ. Hãy kết nối lại rồi thử gửi.': 'The device is offline. Your text is kept. Reconnect and try again.',
      'Tạm thời không thể gửi phản hồi. Nội dung vẫn được giữ. Vui lòng thử lại sau.': 'Feedback cannot be sent right now. Your text is kept. Please try again later.',
      'Vui lòng kiểm tra lại họ tên, email, loại liên hệ và nội dung.': 'Please check the name, email, topic and message.',
      'Đang gửi phản hồi…': 'Sending feedback…',
      'Đang gửi…': 'Sending…',
      'Đã lưu vào Danh sách yêu thích.': 'Saved to your favorites.',
      'Đã bỏ lưu khỏi Danh sách yêu thích.': 'Removed from your favorites.',
      'Trình duyệt đang chặn lưu trữ; thay đổi chỉ được giữ tạm trong trang này.': 'The browser is blocking storage; changes only last while this page is open.',
      'Đã lưu': 'Saved',
      '♥ Đã lưu': '♥ Saved',
    },
    'zh-Hans': {
      'Bạn vừa gửi hoặc thử gửi quá nhanh. Vui lòng chờ vài giây rồi thử lại; nội dung vẫn được giữ.': '发送过于频繁。请等几秒后重试；内容会保留。',
      'Chưa thể gửi phản hồi. Hãy sao chép nội dung trước khi tải lại trang rồi thử lại.': '无法发送留言。请先复制内容，再重载页面重试。',
      'Chưa thể xác nhận phản hồi đã được gửi. Nội dung vẫn được giữ. Hãy chờ một lúc trước khi thử lại để tránh gửi trùng.': '无法确认留言是否已发送。内容会保留。请稍后再试，以免重复发送。',
      'Gửi phản hồi thành công! Cảm ơn bạn đã đóng góp ý kiến giúp Dạo Việt ngày càng hoàn thiện.': '留言已发送。感谢你帮助 Dạo Việt 改进。',
      'Không thể gửi phản hồi. Nội dung vẫn được giữ để bạn thử lại. Nếu lỗi tiếp diễn, hãy báo cho Dạo Việt.': '无法发送留言。内容会保留以便重试。若一直失败，请告知 Dạo Việt。',
      'Không thể gửi từ trình duyệt này. Hãy mở trang bằng trình duyệt thông thường; nội dung vẫn được giữ.': '此浏览器无法发送表单。请用普通浏览器打开页面；内容会保留。',
      'Không thể gửi yêu cầu này. Vui lòng thử lại sau.': '无法发送此请求。请稍后再试。',
      'Thiết bị đang mất kết nối mạng. Nội dung vẫn được giữ. Hãy kết nối lại rồi thử gửi.': '设备已断网。内容会保留。请联网后重试。',
      'Tạm thời không thể gửi phản hồi. Nội dung vẫn được giữ. Vui lòng thử lại sau.': '暂时无法发送留言。内容会保留。请稍后再试。',
      'Vui lòng kiểm tra lại họ tên, email, loại liên hệ và nội dung.': '请检查姓名、电子邮箱、主题和内容。',
      'Đang gửi phản hồi…': '正在发送留言…',
      'Đang gửi…': '正在发送…',
      'Đã lưu vào Danh sách yêu thích.': '已保存到收藏。',
      'Đã bỏ lưu khỏi Danh sách yêu thích.': '已从收藏中移除。',
      'Trình duyệt đang chặn lưu trữ; thay đổi chỉ được giữ tạm trong trang này.': '浏览器阻止了存储；改动仅在本次打开期间有效。',
      'Đã lưu': '已保存',
      '♥ Đã lưu': '♥ 已保存',
    },
    'ko': {
      'Núi, đồi chè, hai thác, thung lũng, hồ rừng, vườn hoa và tuyến cáp treo qua tán thông.': '산, 차밭, 두 개의 폭포, 계곡, 숲속 호수, 꽃 정원과 소나무 숲 위를 지나는 케이블카.',
      'Bạn vừa gửi hoặc thử gửi quá nhanh. Vui lòng chờ vài giây rồi thử lại; nội dung vẫn được giữ.': '너무 빠르게 보냈습니다. 몇 초 뒤 다시 시도하세요. 내용은 유지됩니다.',
      'Chưa thể gửi phản hồi. Hãy sao chép nội dung trước khi tải lại trang rồi thử lại.': '의견을 보내지 못했습니다. 내용을 복사한 뒤 새로 고침하고 다시 시도하세요.',
      'Chưa thể xác nhận phản hồi đã được gửi. Nội dung vẫn được giữ. Hãy chờ một lúc trước khi thử lại để tránh gửi trùng.': '전송 여부를 확인하지 못했습니다. 내용은 유지됩니다. 중복을 피하려면 잠시 뒤 다시 시도하세요.',
      'Gửi phản hồi thành công! Cảm ơn bạn đã đóng góp ý kiến giúp Dạo Việt ngày càng hoàn thiện.': '의견을 보냈습니다. Dạo Việt을 개선하는 데 도움을 주셔서 감사합니다.',
      'Không thể gửi phản hồi. Nội dung vẫn được giữ để bạn thử lại. Nếu lỗi tiếp diễn, hãy báo cho Dạo Việt.': '의견을 보내지 못했습니다. 내용은 유지되니 다시 시도하세요. 계속 실패하면 Dạo Việt에 알려 주세요.',
      'Không thể gửi từ trình duyệt này. Hãy mở trang bằng trình duyệt thông thường; nội dung vẫn được giữ.': '이 브라우저에서는 보낼 수 없습니다. 일반 브라우저로 페이지를 여세요. 내용은 유지됩니다.',
      'Không thể gửi yêu cầu này. Vui lòng thử lại sau.': '이 요청을 보낼 수 없습니다. 잠시 뒤 다시 시도하세요.',
      'Thiết bị đang mất kết nối mạng. Nội dung vẫn được giữ. Hãy kết nối lại rồi thử gửi.': '기기가 오프라인입니다. 내용은 유지됩니다. 연결한 뒤 다시 시도하세요.',
      'Tạm thời không thể gửi phản hồi. Nội dung vẫn được giữ. Vui lòng thử lại sau.': '지금은 의견을 보낼 수 없습니다. 내용은 유지됩니다. 잠시 뒤 다시 시도하세요.',
      'Vui lòng kiểm tra lại họ tên, email, loại liên hệ và nội dung.': '이름, 이메일, 주제, 내용을 확인하세요.',
      'Đang gửi phản hồi…': '의견 보내는 중…',
      'Đang gửi…': '보내는 중…',
      'Đã lưu vào Danh sách yêu thích.': '즐겨찾기에 저장했습니다.',
      'Đã bỏ lưu khỏi Danh sách yêu thích.': '즐겨찾기에서 뺐습니다.',
      'Trình duyệt đang chặn lưu trữ; thay đổi chỉ được giữ tạm trong trang này.': '브라우저가 저장을 막고 있습니다. 변경은 이 페이지를 여는 동안만 유지됩니다.',
      'Đã lưu': '저장됨',
      '♥ Đã lưu': '♥ 저장됨',
    },
    'ja': {
      'Bạn vừa gửi hoặc thử gửi quá nhanh. Vui lòng chờ vài giây rồi thử lại; nội dung vẫn được giữ.': '送信が早すぎます。数秒待ってからもう一度お試しください。内容は保持されます。',
      'Chưa thể gửi phản hồi. Hãy sao chép nội dung trước khi tải lại trang rồi thử lại.': '意見を送れませんでした。内容をコピーしてから再読み込みし、もう一度お試しください。',
      'Chưa thể xác nhận phản hồi đã được gửi. Nội dung vẫn được giữ. Hãy chờ một lúc trước khi thử lại để tránh gửi trùng.': '送信できたか確認できませんでした。内容は保持されます。重複を避けるため少し待ってから再試行してください。',
      'Gửi phản hồi thành công! Cảm ơn bạn đã đóng góp ý kiến giúp Dạo Việt ngày càng hoàn thiện.': '意見を送信しました。Dạo Việt の改善にご協力いただきありがとうございます。',
      'Không thể gửi phản hồi. Nội dung vẫn được giữ để bạn thử lại. Nếu lỗi tiếp diễn, hãy báo cho Dạo Việt.': '意見を送れませんでした。内容は保持されているので再試行してください。繰り返し失敗する場合は Dạo Việt までお知らせください。',
      'Không thể gửi từ trình duyệt này. Hãy mở trang bằng trình duyệt thông thường; nội dung vẫn được giữ.': 'このブラウザからは送信できません。通常のブラウザでページを開いてください。内容は保持されます。',
      'Không thể gửi yêu cầu này. Vui lòng thử lại sau.': 'このリクエストを送信できませんでした。しばらくしてから再試行してください。',
      'Thiết bị đang mất kết nối mạng. Nội dung vẫn được giữ. Hãy kết nối lại rồi thử gửi.': '端末がオフラインです。内容は保持されます。接続してから再度お試しください。',
      'Tạm thời không thể gửi phản hồi. Nội dung vẫn được giữ. Vui lòng thử lại sau.': '現在意見を送信できません。内容は保持されます。しばらくしてから再試行してください。',
      'Vui lòng kiểm tra lại họ tên, email, loại liên hệ và nội dung.': 'お名前、メールアドレス、内容の種類、本文をご確認ください。',
      'Đang gửi phản hồi…': '意見を送信中…',
      'Đang gửi…': '送信中…',
      'Đã lưu vào Danh sách yêu thích.': 'お気に入りに保存しました。',
      'Đã bỏ lưu khỏi Danh sách yêu thích.': 'お気に入りから外しました。',
      'Trình duyệt đang chặn lưu trữ; thay đổi chỉ được giữ tạm trong trang này.': 'ブラウザが保存をブロックしています。変更はこのページを開いている間だけ有効です。',
      'Đã lưu': '保存済み',
      '♥ Đã lưu': '♥ 保存済み',
    },
  };
  for (const code of Object.keys(extra)) Object.assign(base.strings[code] || (base.strings[code] = {}), extra[code]);
})();

(function () {
  const base = window.DV_I18N_STRINGS;
  if (!base || !base.strings) return;
  const extra = {
    'en': {
      '← Tổng quan Đà Lạt': '← Da Lat overview',
      '← Tổng quan Vũng Tàu': '← Vung Tau overview',
      'Du lịch ảo • Trải nghiệm 3D': 'Virtual tour • 3D experience',
      'Khám phá phố núi theo nhịp của bạn': 'Explore the hill town at your own pace',
      'Trang này đưa bạn đi qua': 'This page walks you through',
      'Cuộn để đi tiếp ↓': 'Scroll to continue ↓',
      'Cách khám phá và thông tin trước khi đi': 'How to explore, and what to know before you go',
      'Camera theo nhịp cuộn': 'The camera follows your scroll',
      'Mỗi lần cuộn, khung cảnh trượt sang nơi kế tiếp; dừng lại thì khung hình đứng yên.': 'Each scroll moves the scene to the next place; stop and the frame holds still.',
      'Các': 'The',
      'điểm dừng': 'stops',
      'Ảnh, câu chuyện và thông tin tham quan của từng nơi.': 'Photos, stories and visiting details for each place.',
      'Điều hướng linh hoạt': 'Flexible navigation',
      'Cuộn chuột, vuốt màn hình, phím mũi tên hoặc bấm các chấm bên phải.': 'Scroll, swipe, use the arrow keys, or tap the dots on the right.',
      'Mẹo trước khi đi': 'Before you go',
      'Thời tiết, mùa hoa, món ăn và đường lên phố núi.': 'Weather, flower seasons, food and the road up to the hills.',
      'Mở đầu': 'Intro',
      'Bắt đầu hành trình': 'Start the journey',
      'Sẵn sàng lên đường?': 'Ready to set off?',
      'Hẹn bạn trên': 'See you in',
      'phố núi': 'the hill town',
      'Thời điểm đẹp': 'Best time',
      'Mùa khô khoảng tháng 11 – 3. Cuối năm dã quỳ nở vàng; đầu năm có mai anh đào.': 'The dry season runs roughly November to March. Wild sunflowers bloom yellow late in the year; cherry blossoms appear early.',
      'Thời tiết': 'Weather',
      'Mát quanh năm, khoảng 15 – 25°C. Sáng sớm và tối khá lạnh, nhớ mang áo khoác.': 'Cool all year, around 15–25°C. Early mornings and evenings are chilly, so bring a jacket.',
      'Ăn gì': 'What to eat',
      'Bánh tráng nướng, lẩu gà lá é, bánh căn, sữa đậu nành nóng, dâu tây, atisô và cà phê.': 'Grilled rice paper, chicken hotpot with basil, rice cakes, hot soy milk, strawberries, artichoke and coffee.',
      'Di chuyển': 'Getting around',
      'Sân bay Liên Khương cách trung tâm ≈ 30 km; đi xe khách từ TP.HCM ≈ 300 km. Trong phố thuê xe máy hoặc taxi.': 'Lien Khuong airport is about 30 km from the center; coaches from Ho Chi Minh City cover about 300 km. In town, rent a motorbike or take a taxi.',
      '↑ Về điểm xuất phát': '↑ Back to the start',
      'Danh sách địa danh →': 'List of places →',
      'Nền trang Langbiang —': 'Langbiang background —',
      'Nền cảnh 3D Quảng trường Lâm Viên —': '3D scene of Lam Vien Square —',
      'Tour 3D cần JavaScript. Bạn vẫn có thể xem': 'The 3D tour needs JavaScript. You can still open',
      'danh sách địa danh Đà Lạt': 'the list of Da Lat places',
      'Bỏ qua phần mở đầu': 'Skip the intro',
      'Về Vũng Tàu': 'Back to Vung Tau',
      'Vũng Tàu · Hành trình ven biển': 'Vung Tau · Coastal journey',
      'Từ đỉnh Núi Nhỏ': 'From the top of Nui Nho',
      'ra biển': 'out to the sea',
      'Cùng nhìn một bán đảo từ ba góc: địa hình nối núi với biển, nhịp sống dọc hai bờ và ký ức của phố biển.': 'See one peninsula from three angles: land meeting sea, daily life along both shores, and the memory of a coastal town.',
      'Chọn góc khám phá': 'Choose an angle',
      'Bắt đầu ở Hải đăng': 'Start at the lighthouse',
      'Bản đồ': 'Map',
      'Đọc không gian phố biển': 'Read the coastal town',
      'Một bán đảo, ba góc nhìn': 'One peninsula, three views',
      'Toàn cảnh': 'Overview',
      'Núi và mũi đá': 'Hills and headlands',
      'Hai bờ biển': 'Two shores',
      'Ký ức phố biển': 'Memory of a coastal town',
      'Đọc cả bán đảo': 'Read the whole peninsula',
      'So sánh vùng đồi phía nam, bờ biển mở phía đông và vịnh được ôm phía tây. Hãy để ý nơi kiến trúc và địa hình gặp nhau.': 'Compare the southern hills, the open eastern shore and the bay cupped to the west. Notice where buildings meet the land.',
      'Bắt đầu khám phá': 'Start exploring',
      'Vị trí tham khảo từ catalog, chưa xác minh lối vào. Bản đồ không chỉ đường.': 'Reference locations from the catalog, entrances not verified. The map does not give directions.',
      'Nguồn địa hình': 'Terrain source',
      'Biển Đông': 'East Sea',
      'Trên cao · Núi Nhỏ': 'Up high · Nui Nho',
      'Ngọn đèn': 'The lighthouse',
      'trên núi': 'on the hill',
      'Ảnh tư liệu năm 2012': 'Archive photo, 2012',
      'Ảnh tư liệu năm 2013': 'Archive photo, 2013',
      'Ảnh tư liệu năm 2016': 'Archive photo, 2016',
      'Ảnh tư liệu năm 2022': 'Archive photo, 2022',
      'Ảnh tư liệu năm 2023': 'Archive photo, 2023',
      'Ảnh tư liệu năm 2026': 'Archive photo, 2026',
      'Dấu xưa bên vịnh · Núi Lớn': 'Old traces by the bay · Nui Lon',
      'Nhìn kỹ hàng cửa vòm.': 'Look closely at the arcade.',
      'Lên kế hoạch cho chuyến đi của bạn.': 'Plan your own trip.',
      'Chọn góc khám phá khác': 'Choose another angle',
      'Lập kế hoạch chuyến đi': 'Plan a trip',
      'Về danh sách địa danh': 'Back to the place list',
      'Nguồn ảnh và bản đồ': 'Photo and map sources',
      'Khung mở đầu:': 'Opening frame:',
      'Lướt 3D Vũng Tàu': 'Vung Tau in 3D',
      'Kéo hoặc vuốt ngang trên ảnh, lăn chuột hay dùng phím ← → để đổi điểm dừng.': 'Drag or swipe across the photo, scroll, or use the ← → keys to change stop.',
      'Không tải được hành trình.': 'The journey could not load.',
      'Xem các địa danh': 'See the places',
      'Bật JavaScript để lướt hành trình, hoặc': 'Turn on JavaScript to glide through the journey, or',
      'xem các địa danh': 'see the places',
      'Xem chi tiết →': 'See details →',
      '← Trước': '← Previous',
      'Sau →': 'Next →',
      'Trang chủ Dạo Việt': 'Dạo Việt home',
    },
    'zh-Hans': {
      '← Tổng quan Đà Lạt': '← 大叻概览',
      '← Tổng quan Vũng Tàu': '← 头顿概览',
      'Du lịch ảo • Trải nghiệm 3D': '虚拟旅行 • 3D 体验',
      'Khám phá phố núi theo nhịp của bạn': '按自己的节奏探索山城',
      'Trang này đưa bạn đi qua': '本页带你走过',
      'Cuộn để đi tiếp ↓': '滚动继续 ↓',
      'Cách khám phá và thông tin trước khi đi': '如何浏览与出发前须知',
      'Camera theo nhịp cuộn': '镜头跟随滚动',
      'Mỗi lần cuộn, khung cảnh trượt sang nơi kế tiếp; dừng lại thì khung hình đứng yên.': '每次滚动，场景滑向下一处；停下时画面静止。',
      'Các': '各个',
      'điểm dừng': '停留点',
      'Ảnh, câu chuyện và thông tin tham quan của từng nơi.': '每个地点的照片、故事和参观信息。',
      'Điều hướng linh hoạt': '灵活浏览',
      'Cuộn chuột, vuốt màn hình, phím mũi tên hoặc bấm các chấm bên phải.': '滚动、滑动、方向键，或点击右侧圆点。',
      'Mẹo trước khi đi': '出发前小贴士',
      'Thời tiết, mùa hoa, món ăn và đường lên phố núi.': '天气、花季、美食与上山的路。',
      'Mở đầu': '开场',
      'Bắt đầu hành trình': '开始旅程',
      'Sẵn sàng lên đường?': '准备出发了吗？',
      'Hẹn bạn trên': '与你相约',
      'phố núi': '山城',
      'Thời điểm đẹp': '最佳时节',
      'Mùa khô khoảng tháng 11 – 3. Cuối năm dã quỳ nở vàng; đầu năm có mai anh đào.': '旱季约在 11 月至 3 月。年末野向日葵盛开成金色，年初有樱花。',
      'Thời tiết': '天气',
      'Mát quanh năm, khoảng 15 – 25°C. Sáng sớm và tối khá lạnh, nhớ mang áo khoác.': '全年凉爽，约 15–25°C。清晨和夜晚较冷，记得带外套。',
      'Ăn gì': '吃什么',
      'Bánh tráng nướng, lẩu gà lá é, bánh căn, sữa đậu nành nóng, dâu tây, atisô và cà phê.': '烤米纸、罗勒叶鸡火锅、小煎饼、热豆浆、草莓、洋蓟和咖啡。',
      'Di chuyển': '交通',
      'Sân bay Liên Khương cách trung tâm ≈ 30 km; đi xe khách từ TP.HCM ≈ 300 km. Trong phố thuê xe máy hoặc taxi.': '莲姜机场距市中心约 30 公里；从胡志明市乘大巴约 300 公里。市内可租摩托车或打车。',
      '↑ Về điểm xuất phát': '↑ 回到起点',
      'Danh sách địa danh →': '地点列表 →',
      'Nền trang Langbiang —': 'Langbiang 背景 —',
      'Nền cảnh 3D Quảng trường Lâm Viên —': '林苑广场 3D 场景 —',
      'Tour 3D cần JavaScript. Bạn vẫn có thể xem': '3D 导览需要 JavaScript。你仍可以打开',
      'danh sách địa danh Đà Lạt': '大叻地点列表',
      'Bỏ qua phần mở đầu': '跳过开场',
      'Về Vũng Tàu': '返回头顿',
      'Vũng Tàu · Hành trình ven biển': '头顿 · 海岸旅程',
      'Từ đỉnh Núi Nhỏ': '从小山山顶',
      'ra biển': '走向大海',
      'Cùng nhìn một bán đảo từ ba góc: địa hình nối núi với biển, nhịp sống dọc hai bờ và ký ức của phố biển.': '从三个角度认识同一个半岛：山海相接的地形、两岸的生活节奏，以及海滨城市的记忆。',
      'Chọn góc khám phá': '选择视角',
      'Bắt đầu ở Hải đăng': '从灯塔开始',
      'Bản đồ': '地图',
      'Đọc không gian phố biển': '读懂海滨空间',
      'Một bán đảo, ba góc nhìn': '一个半岛，三种视角',
      'Toàn cảnh': '全景',
      'Núi và mũi đá': '山与岬角',
      'Hai bờ biển': '两道海岸',
      'Ký ức phố biển': '海滨城市的记忆',
      'Đọc cả bán đảo': '纵览整个半岛',
      'So sánh vùng đồi phía nam, bờ biển mở phía đông và vịnh được ôm phía tây. Hãy để ý nơi kiến trúc và địa hình gặp nhau.': '比较南部的丘陵、东侧开阔的海岸与西侧环抱的海湾。留意建筑与地形相接之处。',
      'Bắt đầu khám phá': '开始探索',
      'Vị trí tham khảo từ catalog, chưa xác minh lối vào. Bản đồ không chỉ đường.': '位置来自目录，入口未经核实。地图不提供导航。',
      'Nguồn địa hình': '地形来源',
      'Biển Đông': 'Biển Đông',
      'Trên cao · Núi Nhỏ': '高处 · 小山',
      'Ngọn đèn': '灯塔',
      'trên núi': '在山上',
      'Ảnh tư liệu năm 2012': '资料照片，2012 年',
      'Ảnh tư liệu năm 2013': '资料照片，2013 年',
      'Ảnh tư liệu năm 2016': '资料照片，2016 年',
      'Ảnh tư liệu năm 2022': '资料照片，2022 年',
      'Ảnh tư liệu năm 2023': '资料照片，2023 年',
      'Ảnh tư liệu năm 2026': '资料照片，2026 年',
      'Dấu xưa bên vịnh · Núi Lớn': '湾畔旧迹 · 大山',
      'Nhìn kỹ hàng cửa vòm.': '留意那一排拱门。',
      'Lên kế hoạch cho chuyến đi của bạn.': '规划你的行程。',
      'Chọn góc khám phá khác': '换个视角',
      'Lập kế hoạch chuyến đi': '规划行程',
      'Về danh sách địa danh': '返回地点列表',
      'Nguồn ảnh và bản đồ': '照片与地图来源',
      'Khung mở đầu:': '开场画面：',
      'Lướt 3D Vũng Tàu': '头顿 3D',
      'Kéo hoặc vuốt ngang trên ảnh, lăn chuột hay dùng phím ← → để đổi điểm dừng.': '在图片上拖动或滑动、滚轮，或用 ← → 键切换停留点。',
      'Không tải được hành trình.': '无法载入旅程。',
      'Xem các địa danh': '查看地点',
      'Bật JavaScript để lướt hành trình, hoặc': '开启 JavaScript 即可浏览旅程，或',
      'xem các địa danh': '查看地点',
      'Xem chi tiết →': '查看详情 →',
      '← Trước': '← 上一个',
      'Sau →': '下一个 →',
      'Trang chủ Dạo Việt': 'Dạo Việt 首页',
    },
    'ko': {
      '← Tổng quan Đà Lạt': '← 달랏 개요',
      '← Tổng quan Vũng Tàu': '← 붕따우 개요',
      'Du lịch ảo • Trải nghiệm 3D': '가상 여행 • 3D 체험',
      'Khám phá phố núi theo nhịp của bạn': '원하는 속도로 산간 도시를 둘러보세요',
      'Trang này đưa bạn đi qua': '이 페이지는 당신을 안내합니다:',
      'Cuộn để đi tiếp ↓': '스크롤해서 계속 ↓',
      'Cách khám phá và thông tin trước khi đi': '둘러보는 방법과 출발 전 정보',
      'Camera theo nhịp cuộn': '스크롤에 따라 움직이는 카메라',
      'Mỗi lần cuộn, khung cảnh trượt sang nơi kế tiếp; dừng lại thì khung hình đứng yên.': '스크롤할 때마다 장면이 다음 곳으로 이동하고, 멈추면 화면이 그대로입니다.',
      'Các': '각',
      'điểm dừng': '장소',
      'Ảnh, câu chuyện và thông tin tham quan của từng nơi.': '장소마다 사진, 이야기, 방문 정보가 있습니다.',
      'Điều hướng linh hoạt': '유연한 탐색',
      'Cuộn chuột, vuốt màn hình, phím mũi tên hoặc bấm các chấm bên phải.': '스크롤, 스와이프, 방향키, 또는 오른쪽 점을 누르세요.',
      'Mẹo trước khi đi': '출발 전 팁',
      'Thời tiết, mùa hoa, món ăn và đường lên phố núi.': '날씨, 꽃철, 음식, 산길 등.',
      'Mở đầu': '시작',
      'Bắt đầu hành trình': '여정 시작',
      'Sẵn sàng lên đường?': '떠날 준비 되셨나요?',
      'Hẹn bạn trên': '다시 만나요,',
      'phố núi': '산간 도시',
      'Thời điểm đẹp': '좋은 시기',
      'Mùa khô khoảng tháng 11 – 3. Cuối năm dã quỳ nở vàng; đầu năm có mai anh đào.': '건기는 대략 11월–3월입니다. 연말에는 야생 해바라기가 노랗게 피고, 연초에는 벚꽃이 핍니다.',
      'Thời tiết': '날씨',
      'Mát quanh năm, khoảng 15 – 25°C. Sáng sớm và tối khá lạnh, nhớ mang áo khoác.': '연중 서늘하며 15–25°C 정도입니다. 아침저녁은 쌀쌀하니 겉옷을 챙기세요.',
      'Ăn gì': '무엇을 먹을까',
      'Bánh tráng nướng, lẩu gà lá é, bánh căn, sữa đậu nành nóng, dâu tây, atisô và cà phê.': '반짱느엉(구운 라이스페이퍼), 바질 닭전골, 반깐, 따뜻한 두유, 딸기, 아티초크, 커피.',
      'Di chuyển': '이동',
      'Sân bay Liên Khương cách trung tâm ≈ 30 km; đi xe khách từ TP.HCM ≈ 300 km. Trong phố thuê xe máy hoặc taxi.': '리엔크엉 공항은 시내에서 약 30km, 호찌민시에서 버스로 약 300km입니다. 시내에서는 오토바이를 빌리거나 택시를 이용하세요.',
      '↑ Về điểm xuất phát': '↑ 처음으로',
      'Danh sách địa danh →': '장소 목록 →',
      'Nền trang Langbiang —': '랑비앙 배경 —',
      'Nền cảnh 3D Quảng trường Lâm Viên —': '람비엔 광장 3D 장면 —',
      'Tour 3D cần JavaScript. Bạn vẫn có thể xem': '3D 투어는 JavaScript가 필요합니다. 그래도 볼 수 있습니다:',
      'danh sách địa danh Đà Lạt': '달랏 장소 목록',
      'Bỏ qua phần mở đầu': '도입부 건너뛰기',
      'Về Vũng Tàu': '붕따우로',
      'Vũng Tàu · Hành trình ven biển': '붕따우 · 해안 여정',
      'Từ đỉnh Núi Nhỏ': '누이노 꼭대기에서',
      'ra biển': '바다로',
      'Cùng nhìn một bán đảo từ ba góc: địa hình nối núi với biển, nhịp sống dọc hai bờ và ký ức của phố biển.': '하나의 반도를 세 각도로 봅니다. 산과 바다가 만나는 지형, 두 해안의 생활, 해안 도시의 기억.',
      'Chọn góc khám phá': '시점 고르기',
      'Bắt đầu ở Hải đăng': '등대에서 시작',
      'Bản đồ': '지도',
      'Đọc không gian phố biển': '해안 도시 읽기',
      'Một bán đảo, ba góc nhìn': '반도 하나, 세 가지 시점',
      'Toàn cảnh': '전체 보기',
      'Núi và mũi đá': '산과 곶',
      'Hai bờ biển': '두 해안',
      'Ký ức phố biển': '해안 도시의 기억',
      'Đọc cả bán đảo': '반도 전체 읽기',
      'So sánh vùng đồi phía nam, bờ biển mở phía đông và vịnh được ôm phía tây. Hãy để ý nơi kiến trúc và địa hình gặp nhau.': '남쪽 구릉, 동쪽의 열린 해안, 서쪽의 감싸인 만을 비교해 보세요. 건축과 지형이 만나는 지점을 눈여겨보세요.',
      'Bắt đầu khám phá': '탐험 시작',
      'Vị trí tham khảo từ catalog, chưa xác minh lối vào. Bản đồ không chỉ đường.': '카탈로그의 참고 위치이며 입구는 확인되지 않았습니다. 지도는 길안내를 하지 않습니다.',
      'Nguồn địa hình': '지형 출처',
      'Biển Đông': 'Biển Đông (비엔동)',
      'Trên cao · Núi Nhỏ': '높은 곳 · 누이노',
      'Ngọn đèn': '등대',
      'trên núi': '산 위',
      'Ảnh tư liệu năm 2012': '자료 사진, 2012년',
      'Ảnh tư liệu năm 2013': '자료 사진, 2013년',
      'Ảnh tư liệu năm 2016': '자료 사진, 2016년',
      'Ảnh tư liệu năm 2022': '자료 사진, 2022년',
      'Ảnh tư liệu năm 2023': '자료 사진, 2023년',
      'Ảnh tư liệu năm 2026': '자료 사진, 2026년',
      'Dấu xưa bên vịnh · Núi Lớn': '만의 옛 흔적 · 누이런',
      'Nhìn kỹ hàng cửa vòm.': '아치 창문 줄을 자세히 보세요.',
      'Lên kế hoạch cho chuyến đi của bạn.': '여행을 계획해 보세요.',
      'Chọn góc khám phá khác': '다른 시점 고르기',
      'Lập kế hoạch chuyến đi': '여행 계획',
      'Về danh sách địa danh': '장소 목록으로',
      'Nguồn ảnh và bản đồ': '사진·지도 출처',
      'Khung mở đầu:': '오프닝 장면:',
      'Lướt 3D Vũng Tàu': '붕따우 3D',
      'Kéo hoặc vuốt ngang trên ảnh, lăn chuột hay dùng phím ← → để đổi điểm dừng.': '사진을 드래그하거나 스와이프하고, 휠을 굴리거나 ← → 키로 장소를 바꾸세요.',
      'Không tải được hành trình.': '여정을 불러오지 못했습니다.',
      'Xem các địa danh': '장소 보기',
      'Bật JavaScript để lướt hành trình, hoặc': 'JavaScript를 켜면 여정을 볼 수 있습니다. 또는',
      'xem các địa danh': '장소 보기',
      'Xem chi tiết →': '자세히 보기 →',
      '← Trước': '← 이전',
      'Sau →': '다음 →',
      'Trang chủ Dạo Việt': 'Dạo Việt 홈',
    },
    'ja': {
      '← Tổng quan Đà Lạt': '← ダラット概要',
      '← Tổng quan Vũng Tàu': '← ブンタウ概要',
      'Du lịch ảo • Trải nghiệm 3D': 'バーチャル旅行 • 3D 体験',
      'Khám phá phố núi theo nhịp của bạn': '自分のペースで山の街を巡る',
      'Trang này đưa bạn đi qua': 'このページでは次の場所を巡ります：',
      'Cuộn để đi tiếp ↓': 'スクロールして続ける ↓',
      'Cách khám phá và thông tin trước khi đi': '巡り方と出発前の情報',
      'Camera theo nhịp cuộn': 'スクロールに合わせて動くカメラ',
      'Mỗi lần cuộn, khung cảnh trượt sang nơi kế tiếp; dừng lại thì khung hình đứng yên.': 'スクロールするたびに景色が次へ移り、止めれば画面は静止します。',
      'Các': '各',
      'điểm dừng': '立ち寄り先',
      'Ảnh, câu chuyện và thông tin tham quan của từng nơi.': '各スポットの写真、物語、見学情報。',
      'Điều hướng linh hoạt': '自由な操作',
      'Cuộn chuột, vuốt màn hình, phím mũi tên hoặc bấm các chấm bên phải.': 'スクロール、スワイプ、矢印キー、右側のドットで操作できます。',
      'Mẹo trước khi đi': '出発前のヒント',
      'Thời tiết, mùa hoa, món ăn và đường lên phố núi.': '天気、花の季節、食べ物、山道のこと。',
      'Mở đầu': '導入',
      'Bắt đầu hành trình': '旅を始める',
      'Sẵn sàng lên đường?': '出発の準備はできましたか？',
      'Hẹn bạn trên': 'また会いましょう、',
      'phố núi': '山の街',
      'Thời điểm đẹp': '良い時期',
      'Mùa khô khoảng tháng 11 – 3. Cuối năm dã quỳ nở vàng; đầu năm có mai anh đào.': '乾季はおおよそ11月〜3月。年末は野生のヒマワリが黄色く咲き、年明けには桜が咲きます。',
      'Thời tiết': '天気',
      'Mát quanh năm, khoảng 15 – 25°C. Sáng sớm và tối khá lạnh, nhớ mang áo khoác.': '年間を通して涼しく15〜25°C。朝晩は冷えるので上着をお持ちください。',
      'Ăn gì': '何を食べる',
      'Bánh tráng nướng, lẩu gà lá é, bánh căn, sữa đậu nành nóng, dâu tây, atisô và cà phê.': 'バインチャン・ヌオン（焼きライスペーパー）、バジル入り鶏鍋、バインカン、温かい豆乳、いちご、アーティチョーク、コーヒー。',
      'Di chuyển': '移動',
      'Sân bay Liên Khương cách trung tâm ≈ 30 km; đi xe khách từ TP.HCM ≈ 300 km. Trong phố thuê xe máy hoặc taxi.': 'リエンクオン空港は中心部から約30km、ホーチミン市からバスで約300km。市内はバイクを借りるかタクシーを利用します。',
      '↑ Về điểm xuất phát': '↑ 最初へ戻る',
      'Danh sách địa danh →': 'スポット一覧 →',
      'Nền trang Langbiang —': 'ラン biang 背景 —',
      'Nền cảnh 3D Quảng trường Lâm Viên —': 'ラムビエン広場の 3D シーン —',
      'Tour 3D cần JavaScript. Bạn vẫn có thể xem': '3D ツアーには JavaScript が必要です。代わりにこちらをご覧ください：',
      'danh sách địa danh Đà Lạt': 'ダラットのスポット一覧',
      'Bỏ qua phần mở đầu': '導入をスキップ',
      'Về Vũng Tàu': 'ブンタウへ戻る',
      'Vũng Tàu · Hành trình ven biển': 'ブンタウ · 海辺の旅',
      'Từ đỉnh Núi Nhỏ': 'ヌイニョーの頂から',
      'ra biển': '海へ',
      'Cùng nhìn một bán đảo từ ba góc: địa hình nối núi với biển, nhịp sống dọc hai bờ và ký ức của phố biển.': 'ひとつの半島を三つの視点で見ます。山と海が出会う地形、二つの岸の暮らし、海辺の町の記憶。',
      'Chọn góc khám phá': '視点を選ぶ',
      'Bắt đầu ở Hải đăng': '灯台から始める',
      'Bản đồ': '地図',
      'Đọc không gian phố biển': '海辺の町を読む',
      'Một bán đảo, ba góc nhìn': 'ひとつの半島、三つの視点',
      'Toàn cảnh': '全体',
      'Núi và mũi đá': '山と岬',
      'Hai bờ biển': '二つの海岸',
      'Ký ức phố biển': '海辺の町の記憶',
      'Đọc cả bán đảo': '半島全体を読む',
      'So sánh vùng đồi phía nam, bờ biển mở phía đông và vịnh được ôm phía tây. Hãy để ý nơi kiến trúc và địa hình gặp nhau.': '南の丘陵、東の開けた海岸、西に抱かれた湾を比べます。建物と地形が出会う場所に注目してください。',
      'Bắt đầu khám phá': '探索を始める',
      'Vị trí tham khảo từ catalog, chưa xác minh lối vào. Bản đồ không chỉ đường.': '位置はカタログ由来の参考で、入口は未確認です。地図は経路案内をしません。',
      'Nguồn địa hình': '地形の出典',
      'Biển Đông': 'Biển Đông（ビエンドン）',
      'Trên cao · Núi Nhỏ': '高台 · ヌイニョー',
      'Ngọn đèn': '灯台',
      'trên núi': '山の上',
      'Ảnh tư liệu năm 2012': '記録写真 2012年',
      'Ảnh tư liệu năm 2013': '記録写真 2013年',
      'Ảnh tư liệu năm 2016': '記録写真 2016年',
      'Ảnh tư liệu năm 2022': '記録写真 2022年',
      'Ảnh tư liệu năm 2023': '記録写真 2023年',
      'Ảnh tư liệu năm 2026': '記録写真 2026年',
      'Dấu xưa bên vịnh · Núi Lớn': '湾のほとりの面影 · ヌイロン',
      'Nhìn kỹ hàng cửa vòm.': 'アーチ窓の並びをよく見てください。',
      'Lên kế hoạch cho chuyến đi của bạn.': '旅の計画を立てましょう。',
      'Chọn góc khám phá khác': '別の視点を選ぶ',
      'Lập kế hoạch chuyến đi': '旅の計画',
      'Về danh sách địa danh': 'スポット一覧へ',
      'Nguồn ảnh và bản đồ': '写真と地図の出典',
      'Khung mở đầu:': '冒頭の画面：',
      'Lướt 3D Vũng Tàu': 'ブンタウ 3D',
      'Kéo hoặc vuốt ngang trên ảnh, lăn chuột hay dùng phím ← → để đổi điểm dừng.': '写真をドラッグ／スワイプ、ホイール、または ← → キーで立ち寄り先を変えられます。',
      'Không tải được hành trình.': '旅を読み込めませんでした。',
      'Xem các địa danh': 'スポットを見る',
      'Bật JavaScript để lướt hành trình, hoặc': 'JavaScript を有効にすると旅を巡れます。または',
      'xem các địa danh': 'スポットを見る',
      'Xem chi tiết →': '詳細を見る →',
      '← Trước': '← 前へ',
      'Sau →': '次へ →',
      'Trang chủ Dạo Việt': 'Dạo Việt ホーム',
    },
  };
  for (const code of Object.keys(extra)) Object.assign(base.strings[code] || (base.strings[code] = {}), extra[code]);
})();

(function () {
  const base = window.DV_I18N_STRINGS;
  if (!base || !base.strings) return;
  const extra = {
    'en': {
      'ĐÀ LẠT': 'DA LAT',
      'DẠO VIỆT · 8 ĐIỂM DỪNG': 'DAO VIET · 8 STOPS',
      'Đọc chi tiết →': 'Read more →',
      'Đọc chi tiết': 'Read more',
    },
    'zh-Hans': {
      'ĐÀ LẠT': '大叻',
      'DẠO VIỆT · 8 ĐIỂM DỪNG': 'DẠO VIỆT · 8 个停留点',
      'Đọc chi tiết →': '阅读详情 →',
      'Đọc chi tiết': '阅读详情',
    },
    'ko': {
      'ĐÀ LẠT': '달랏',
      'DẠO VIỆT · 8 ĐIỂM DỪNG': 'DẠO VIỆT · 장소 8곳',
      'Đọc chi tiết →': '자세히 읽기 →',
      'Đọc chi tiết': '자세히 읽기',
    },
    'ja': {
      'ĐÀ LẠT': 'ダラット',
      'DẠO VIỆT · 8 ĐIỂM DỪNG': 'DẠO VIỆT · 8 か所',
      'Đọc chi tiết →': '詳しく読む →',
      'Đọc chi tiết': '詳しく読む',
    },
  };
  for (const code of Object.keys(extra)) Object.assign(base.strings[code] || (base.strings[code] = {}), extra[code]);
})();

/* Bổ sung: liên kết trang chi tiết, trạng thái planner, nhóm và hạng mục địa danh. */
(function () {
  if (!window.DV_I18N_STRINGS) return;
  var S = window.DV_I18N_STRINGS.strings;
  Object.assign(S["en"] || (S["en"] = {}), {
 "Tìm trên bản đồ ↗": "Open in Google Maps ↗",
 "Xem địa danh này trong 3D →": "See this place in 3D →",
 "Gợi ý trải nghiệm của Dạo Việt": "Dạo Việt's visiting tip",
 "Chưa tìm thấy điểm dừng": "No stops found yet",
 "Lựa chọn sẽ được lưu trên trình duyệt này khi bạn thay đổi.": "Your choices are saved in this browser when you change them.",
 "Biểu mẫu đã thay đổi nhưng kết quả này được giữ nguyên. Chọn “Xem gợi ý” để cập nhật.": "The form changed, but this result was kept. Choose “Show suggestions” to update it.",
 "Toàn cảnh": "Full view",
 "Khoảng nghỉ, giờ hẹn hoặc điều cần nhớ…": "Breaks, meeting times, anything to remember…",
 "Thiên nhiên và ngoài trời": "Nature and the outdoors",
 "Văn hóa, lịch sử và kiến trúc": "Culture, history and architecture",
 "Dạo phố và không gian ven hồ": "Town walks and lakeside spaces",
 "Ẩm thực và chợ đêm": "Food and the night market",
 "Biển và dạo phố": "Sea and town walks",
 "Cảnh quan và khám phá": "Scenery and discovery",
 "Văn hóa và di sản": "Culture and heritage",
 "BIỆT ĐIỆN LỊCH SỬ": "HISTORIC VILLA",
 "CAO NGUYÊN VÀ ĐƯỜNG LÊN NÚI": "HIGHLANDS AND THE ROAD UP",
 "DI TÍCH KIẾN TRÚC VÀ ĐƯỜNG SẮT": "ARCHITECTURE AND THE RAILWAY",
 "HỒ NƯỚC VÀ KHU DU LỊCH QUỐC GIA": "LAKE AND NATIONAL PARK",
 "HỒ NƯỚC VÀ KHU VUI CHƠI GIA ĐÌNH": "LAKE AND FAMILY PARK",
 "KHÔNG GIAN THIỀN BÊN HỒ TUYỀN LÂM": "ZEN BY TUYEN LAM LAKE",
 "KIẾN TRÚC BÊN HỒ": "ARCHITECTURE BY THE LAKE",
 "KIẾN TRÚC TÔN GIÁO": "RELIGIOUS ARCHITECTURE",
 "KIẾN TRÚC VÀ TÍN NGƯỠNG": "ARCHITECTURE AND BELIEF",
 "MẶT NƯỚC GIỮA LÒNG ĐÀ LẠT": "WATER AT THE HEART OF DA LAT",
 "THÁC NƯỚC VÀ TRẢI NGHIỆM NGOÀI TRỜI": "WATERFALL AND THE OUTDOORS",
 "VƯỜN HOA VÀ CẢNH QUAN": "FLOWER GARDEN AND SCENERY",
 "ĐỒI CHÈ NGOẠI Ô": "TEA HILLS ON THE OUTSKIRTS",
 "ẨM THỰC VÀ CHỢ ĐÊM": "FOOD AND THE NIGHT MARKET"
});
  Object.assign(S["zh-Hans"] || (S["zh-Hans"] = {}), {
 "Tìm trên bản đồ ↗": "在地图中查看 ↗",
 "Xem địa danh này trong 3D →": "在 3D 中查看此地 →",
 "Gợi ý trải nghiệm của Dạo Việt": "Dạo Việt 的到访建议",
 "Chưa tìm thấy điểm dừng": "尚未找到停留点",
 "Lựa chọn sẽ được lưu trên trình duyệt này khi bạn thay đổi.": "更改后，选择会保存在此浏览器中。",
 "Biểu mẫu đã thay đổi nhưng kết quả này được giữ nguyên. Chọn “Xem gợi ý” để cập nhật.": "表单已更改，但此结果保持不变。选择“查看建议”以更新。",
 "Toàn cảnh": "全景",
 "Khoảng nghỉ, giờ hẹn hoặc điều cần nhớ…": "休息、约定时间或需要记住的事…",
 "Thiên nhiên và ngoài trời": "自然与户外",
 "Văn hóa, lịch sử và kiến trúc": "文化、历史与建筑",
 "Dạo phố và không gian ven hồ": "街区漫步与湖畔空间",
 "Ẩm thực và chợ đêm": "美食与夜市",
 "Biển và dạo phố": "大海与街区漫步",
 "Cảnh quan và khám phá": "风景与探索",
 "Văn hóa và di sản": "文化与遗产",
 "BIỆT ĐIỆN LỊCH SỬ": "历史别墅",
 "CAO NGUYÊN VÀ ĐƯỜNG LÊN NÚI": "高原与上山公路",
 "DI TÍCH KIẾN TRÚC VÀ ĐƯỜNG SẮT": "建筑与铁路遗迹",
 "HỒ NƯỚC VÀ KHU DU LỊCH QUỐC GIA": "湖泊与国家公园",
 "HỒ NƯỚC VÀ KHU VUI CHƠI GIA ĐÌNH": "湖泊与家庭乐园",
 "KHÔNG GIAN THIỀN BÊN HỒ TUYỀN LÂM": "泉林湖畔的禅意空间",
 "KIẾN TRÚC BÊN HỒ": "湖畔建筑",
 "KIẾN TRÚC TÔN GIÁO": "宗教建筑",
 "KIẾN TRÚC VÀ TÍN NGƯỠNG": "建筑与信仰",
 "MẶT NƯỚC GIỮA LÒNG ĐÀ LẠT": "大叻市中心的湖面",
 "THÁC NƯỚC VÀ TRẢI NGHIỆM NGOÀI TRỜI": "瀑布与户外体验",
 "VƯỜN HOA VÀ CẢNH QUAN": "花园与景观",
 "ĐỒI CHÈ NGOẠI Ô": "郊外的茶园",
 "ẨM THỰC VÀ CHỢ ĐÊM": "美食与夜市"
});
  Object.assign(S["ko"] || (S["ko"] = {}), {
 "Tìm trên bản đồ ↗": "지도에서 보기 ↗",
 "Xem địa danh này trong 3D →": "3D로 이 장소 보기 →",
 "Gợi ý trải nghiệm của Dạo Việt": "Dạo Việt 방문 팁",
 "Chưa tìm thấy điểm dừng": "아직 찾은 장소가 없습니다",
 "Lựa chọn sẽ được lưu trên trình duyệt này khi bạn thay đổi.": "변경한 선택은 이 브라우저에 저장됩니다.",
 "Biểu mẫu đã thay đổi nhưng kết quả này được giữ nguyên. Chọn “Xem gợi ý” để cập nhật.": "입력이 바뀌었지만 이 결과는 그대로입니다. “추천 보기”를 눌러 갱신하세요.",
 "Toàn cảnh": "전체 보기",
 "Khoảng nghỉ, giờ hẹn hoặc điều cần nhớ…": "휴식, 약속 시간, 기억할 일…",
 "Thiên nhiên và ngoài trời": "자연과 야외",
 "Văn hóa, lịch sử và kiến trúc": "문화, 역사, 건축",
 "Dạo phố và không gian ven hồ": "거리 산책과 호숫가 공간",
 "Ẩm thực và chợ đêm": "음식과 야시장",
 "Biển và dạo phố": "바다와 거리 산책",
 "Cảnh quan và khám phá": "풍경과 탐험",
 "Văn hóa và di sản": "문화와 유산",
 "BIỆT ĐIỆN LỊCH SỬ": "역사적 별장",
 "CAO NGUYÊN VÀ ĐƯỜNG LÊN NÚI": "고원과 등산로",
 "DI TÍCH KIẾN TRÚC VÀ ĐƯỜNG SẮT": "건축과 철도 유산",
 "HỒ NƯỚC VÀ KHU DU LỊCH QUỐC GIA": "호수와 국립공원",
 "HỒ NƯỚC VÀ KHU VUI CHƠI GIA ĐÌNH": "호수와 가족 공원",
 "KHÔNG GIAN THIỀN BÊN HỒ TUYỀN LÂM": "뚜옌럼 호수 옆 선원",
 "KIẾN TRÚC BÊN HỒ": "호숫가 건축",
 "KIẾN TRÚC TÔN GIÁO": "종교 건축",
 "KIẾN TRÚC VÀ TÍN NGƯỠNG": "건축과 신앙",
 "MẶT NƯỚC GIỮA LÒNG ĐÀ LẠT": "달랏 중심의 호수",
 "THÁC NƯỚC VÀ TRẢI NGHIỆM NGOÀI TRỜI": "폭포와 야외 체험",
 "VƯỜN HOA VÀ CẢNH QUAN": "꽃밭과 경관",
 "ĐỒI CHÈ NGOẠI Ô": "외곽의 차밭",
 "ẨM THỰC VÀ CHỢ ĐÊM": "음식과 야시장"
});
  Object.assign(S["ja"] || (S["ja"] = {}), {
 "Tìm trên bản đồ ↗": "地図で見る ↗",
 "Xem địa danh này trong 3D →": "この場所を 3D で見る →",
 "Gợi ý trải nghiệm của Dạo Việt": "Dạo Việt の訪問のヒント",
 "Chưa tìm thấy điểm dừng": "まだ立ち寄り先が見つかりません",
 "Lựa chọn sẽ được lưu trên trình duyệt này khi bạn thay đổi.": "変更した選択はこのブラウザに保存されます。",
 "Biểu mẫu đã thay đổi nhưng kết quả này được giữ nguyên. Chọn “Xem gợi ý” để cập nhật.": "入力が変わりましたが、この結果はそのままです。「おすすめを見る」で更新してください。",
 "Toàn cảnh": "全景",
 "Khoảng nghỉ, giờ hẹn hoặc điều cần nhớ…": "休憩、待ち合わせ、覚えておくこと…",
 "Thiên nhiên và ngoài trời": "自然と野外",
 "Văn hóa, lịch sử và kiến trúc": "文化・歴史・建築",
 "Dạo phố và không gian ven hồ": "街歩きと湖畔の空間",
 "Ẩm thực và chợ đêm": "食とナイトマーケット",
 "Biển và dạo phố": "海と街歩き",
 "Cảnh quan và khám phá": "景色と探索",
 "Văn hóa và di sản": "文化と遺産",
 "BIỆT ĐIỆN LỊCH SỬ": "歴史的別荘",
 "CAO NGUYÊN VÀ ĐƯỜNG LÊN NÚI": "高原と山道",
 "DI TÍCH KIẾN TRÚC VÀ ĐƯỜNG SẮT": "建築と鉄道の遺産",
 "HỒ NƯỚC VÀ KHU DU LỊCH QUỐC GIA": "湖と国立公園",
 "HỒ NƯỚC VÀ KHU VUI CHƠI GIA ĐÌNH": "湖とファミリーパーク",
 "KHÔNG GIAN THIỀN BÊN HỒ TUYỀN LÂM": "トゥエンラム湖畔の禅の空間",
 "KIẾN TRÚC BÊN HỒ": "湖畔の建築",
 "KIẾN TRÚC TÔN GIÁO": "宗教建築",
 "KIẾN TRÚC VÀ TÍN NGƯỠNG": "建築と信仰",
 "MẶT NƯỚC GIỮA LÒNG ĐÀ LẠT": "ダラット中心の水面",
 "THÁC NƯỚC VÀ TRẢI NGHIỆM NGOÀI TRỜI": "滝と屋外体験",
 "VƯỜN HOA VÀ CẢNH QUAN": "花の庭と景観",
 "ĐỒI CHÈ NGOẠI Ô": "郊外の茶園",
 "ẨM THỰC VÀ CHỢ ĐÊM": "食とナイトマーケット"
});
})();

/* Bổ sung: nhãn động của planner và bản đồ. */
(function () {
  if (!window.DV_I18N_STRINGS) return;
  var S = window.DV_I18N_STRINGS.strings;
  Object.assign(S["en"] || (S["en"] = {}), {
 "Tỷ lệ phần dự chi đang tính so với mức trần; không gồm khoản cần rà soát hoặc còn thiếu": "Share of the planned budget against the cap; excludes items to review or still missing",
 "Ghi chú riêng cho điểm này…": "Your own note for this stop…",
 "Chọn địa danh làm mốc…": "Choose a landmark…",
 "Chọn địa danh thay thế…": "Choose a replacement place…"
});
  Object.assign(S["zh-Hans"] || (S["zh-Hans"] = {}), {
 "Tỷ lệ phần dự chi đang tính so với mức trần; không gồm khoản cần rà soát hoặc còn thiếu": "已计入预算占上限的比例；不含待核对或尚缺的项目",
 "Ghi chú riêng cho điểm này…": "为此停留点添加备注…",
 "Chọn địa danh làm mốc…": "选择地标…",
 "Chọn địa danh thay thế…": "选择替换地点…"
});
  Object.assign(S["ko"] || (S["ko"] = {}), {
 "Tỷ lệ phần dự chi đang tính so với mức trần; không gồm khoản cần rà soát hoặc còn thiếu": "상한 대비 집계된 예산 비율입니다. 검토가 필요하거나 빠진 항목은 제외됩니다",
 "Ghi chú riêng cho điểm này…": "이 장소에 남길 메모…",
 "Chọn địa danh làm mốc…": "기준 지명 선택…",
 "Chọn địa danh thay thế…": "대체 장소 선택…"
});
  Object.assign(S["ja"] || (S["ja"] = {}), {
 "Tỷ lệ phần dự chi đang tính so với mức trần; không gồm khoản cần rà soát hoặc còn thiếu": "上限に対する計上済み予算の割合。要確認や未定の項目は含みません",
 "Ghi chú riêng cho điểm này…": "この立ち寄り先のメモ…",
 "Chọn địa danh làm mốc…": "目印の地名を選ぶ…",
 "Chọn địa danh thay thế…": "代わりの場所を選ぶ…"
});
})();

/* Bổ sung: nhãn vùng (landmark) và phần giữ chỗ của biểu mẫu. */
(function () {
  if (!window.DV_I18N_STRINGS) return;
  var S = window.DV_I18N_STRINGS.strings;
  Object.assign(S["en"] || (S["en"] = {}), {
 "Nhóm địa danh": "Place groups",
 "Đường dẫn": "Breadcrumb",
 "Thông tin nhanh": "Quick facts",
 "Chưa nhập": "Not entered"
});
  Object.assign(S["zh-Hans"] || (S["zh-Hans"] = {}), {
 "Nhóm địa danh": "地点分组",
 "Đường dẫn": "面包屑导航",
 "Thông tin nhanh": "快速信息",
 "Chưa nhập": "未填写"
});
  Object.assign(S["ko"] || (S["ko"] = {}), {
 "Nhóm địa danh": "장소 그룹",
 "Đường dẫn": "이동 경로",
 "Thông tin nhanh": "한눈에 보기",
 "Chưa nhập": "입력 없음"
});
  Object.assign(S["ja"] || (S["ja"] = {}), {
 "Nhóm địa danh": "スポットのグループ",
 "Đường dẫn": "パンくずリスト",
 "Thông tin nhanh": "概要",
 "Chưa nhập": "未入力"
});
})();

/* Bổ sung: nhãn điều hướng, tìm kiếm, liên kết nguồn. */
(function () {
  if (!window.DV_I18N_STRINGS) return;
  var S = window.DV_I18N_STRINGS.strings;
  Object.assign(S["en"] || (S["en"] = {}), {
 "Điều hướng": "Navigation",
 "Điều hướng chính": "Main navigation",
 "Điều hướng địa danh": "Place navigation",
 "Lọc địa danh theo nhóm": "Filter places by group",
 "Nhập tên địa danh…": "Search for a place…",
 "Danh sách địa danh": "List of places",
 "Mở danh sách yêu thích": "Open your saved places",
 "Mở menu điều hướng": "Open the navigation menu"
});
  Object.assign(S["zh-Hans"] || (S["zh-Hans"] = {}), {
 "Điều hướng": "导航",
 "Điều hướng chính": "主导航",
 "Điều hướng địa danh": "地点导航",
 "Lọc địa danh theo nhóm": "按分组筛选地点",
 "Nhập tên địa danh…": "输入地点名称…",
 "Danh sách địa danh": "地点列表",
 "Mở danh sách yêu thích": "打开收藏列表",
 "Mở menu điều hướng": "打开导航菜单"
});
  Object.assign(S["ko"] || (S["ko"] = {}), {
 "Điều hướng": "내비게이션",
 "Điều hướng chính": "주요 내비게이션",
 "Điều hướng địa danh": "장소 내비게이션",
 "Lọc địa danh theo nhóm": "그룹별로 장소 필터",
 "Nhập tên địa danh…": "장소 이름 입력…",
 "Danh sách địa danh": "장소 목록",
 "Mở danh sách yêu thích": "즐겨찾기 목록 열기",
 "Mở menu điều hướng": "내비게이션 메뉴 열기"
});
  Object.assign(S["ja"] || (S["ja"] = {}), {
 "Điều hướng": "ナビゲーション",
 "Điều hướng chính": "メインナビゲーション",
 "Điều hướng địa danh": "スポットのナビゲーション",
 "Lọc địa danh theo nhóm": "グループでスポットを絞り込む",
 "Nhập tên địa danh…": "スポット名を入力…",
 "Danh sách địa danh": "スポット一覧",
 "Mở danh sách yêu thích": "お気に入り一覧を開く",
 "Mở menu điều hướng": "ナビゲーションメニューを開く"
});
})();

/* Bổ sung: nhãn vùng viết hoa thường trong HTML (CSS mới viết hoa khi hiển thị). */
(function () {
  if (!window.DV_I18N_STRINGS) return;
  var S = window.DV_I18N_STRINGS.strings;
  Object.assign(S["en"] || (S["en"] = {}), {
 "Dạo Việt · Thành phố biển": "Dạo Việt · Coastal city",
 "Dạo Việt · Cao nguyên": "Dạo Việt · Highlands"
});
  Object.assign(S["zh-Hans"] || (S["zh-Hans"] = {}), {
 "Dạo Việt · Thành phố biển": "Dạo Việt · 海滨城市",
 "Dạo Việt · Cao nguyên": "Dạo Việt · 高原"
});
  Object.assign(S["ko"] || (S["ko"] = {}), {
 "Dạo Việt · Thành phố biển": "Dạo Việt · 해안 도시",
 "Dạo Việt · Cao nguyên": "Dạo Việt · 고원"
});
  Object.assign(S["ja"] || (S["ja"] = {}), {
 "Dạo Việt · Thành phố biển": "Dạo Việt · 海辺の町",
 "Dạo Việt · Cao nguyên": "Dạo Việt · 高原"
});
})();

/* Bổ sung: nhãn mục thực tế, phản hồi và ghi công. */
(function () {
  if (!window.DV_I18N_STRINGS) return;
  var S = window.DV_I18N_STRINGS.strings;
  Object.assign(S["en"] || (S["en"] = {}), {
 "Điểm được khen": "What visitors praise",
 "Điểm chưa hài lòng": "What visitors found lacking",
 "Nguồn:": "Source:",
 "Giấy phép:": "Licence:",
 "Thông tin thực tế": "Practical details"
});
  Object.assign(S["zh-Hans"] || (S["zh-Hans"] = {}), {
 "Điểm được khen": "好评之处",
 "Điểm chưa hài lòng": "不足之处",
 "Nguồn:": "来源：",
 "Giấy phép:": "许可：",
 "Thông tin thực tế": "实用信息"
});
  Object.assign(S["ko"] || (S["ko"] = {}), {
 "Điểm được khen": "좋았던 점",
 "Điểm chưa hài lòng": "아쉬웠던 점",
 "Nguồn:": "출처:",
 "Giấy phép:": "라이선스:",
 "Thông tin thực tế": "실용 정보"
});
  Object.assign(S["ja"] || (S["ja"] = {}), {
 "Điểm được khen": "評価されている点",
 "Điểm chưa hài lòng": "物足りない点",
 "Nguồn:": "出典：",
 "Giấy phép:": "ライセンス：",
 "Thông tin thực tế": "実用情報"
});
  /* trang chủ, hai vùng, bản đồ ảnh, lộ trình ven biển, tour 3D */
  Object.assign(S["en"] || (S["en"] = {}), {
 "Qua hồ giữa phố, lên đồi chè, rồi dừng lại nghe gió trong rừng thông.": "Past the lake in the middle of town, up to the tea hills, then pause to hear the wind in the pines.",
 "Theo bờ biển đến mũi đá, rồi nhìn phố từ ngọn hải đăng trên Núi Nhỏ.": "Follow the coast to the headland, then look down on the town from the lighthouse on Small Mountain.",
 "Rừng thông trong sương, hồ giữa phố và những con dốc để dạo theo nhịp riêng.": "Pine forest in the mist, a lake in the middle of town and slopes to walk at your own pace.",
 "Hoàng hôn trên biển, dải phản chiếu và những mỏm đá bên bờ phố biển.": "Sunset over the sea, reflected light and rocky outcrops beside a seaside town.",
 "Lựa chọn chỉ lưu trên trình duyệt của bạn; Dạo Việt không gửi sở thích hay yêu thích đi nơi khác.": "Your choices stay in this browser only; Dạo Việt does not send your interests or favorites anywhere.",
 "Ảnh flycam thật của bán đảo Vũng Tàu. Năm địa danh đã đối chiếu trên ảnh; chín địa danh còn lại mở ngay từ danh sách vì chưa xác định được trên các góc ảnh hiện có.": "A real drone photo of the Vung Tau peninsula. Five places have been checked against the image; the other nine open straight from the list because they could not be located in the available angles.",
 "⤢ Toàn cảnh": "⤢ Full view",
 "Giấy phép Pexels": "Pexels licence",
 "Bãi Sau nhìn về Núi Nhỏ": "Back Beach looking towards Small Mountain",
 "Vũng Tàu — đi chậm, nhìn kỹ.": "Vung Tau — go slowly, look closely.",
 "DẠO VIỆT · 8 ĐIỂM DỪNG": "DAO VIET · 8 STOPS",
 "Mẹo du lịch": "Travel tips",
 "Tiếp tục góc nhìn": "Continue to the next view",
 "Chọn góc khám phá khác": "Choose another perspective",
 "Đọc cả bán đảo": "Read the whole peninsula",
 "So sánh vùng đồi phía nam, bờ biển mở phía đông và vịnh được ôm phía tây. Hãy để ý nơi kiến trúc và địa hình gặp nhau.": "Compare the southern hills, the open eastern shore and the bay held to the west. Notice where architecture and landform meet.",
 "Từ trên cao xuống mép sóng": "From the heights to the water's edge",
 "Ba điểm ở phía nam bán đảo giúp nhìn rõ sự tiếp nối giữa Núi Nhỏ và mũi đá. Hãy so sánh đường chân trời khi nhìn từ trên cao với đường bờ ở thấp hơn.": "Three stops in the south of the peninsula show how Small Mountain runs on into the headland. Compare the skyline seen from above with the shoreline lower down.",
 "Hai mặt của một thành phố biển": "Two faces of a seaside city",
 "Bãi Sau mở ra biển phía đông, còn Bãi Trước nằm bên vịnh phía tây. So sánh cách không gian công cộng, đường dạo và mặt nước gặp nhau ở hai bờ.": "Back Beach opens to the eastern sea while Front Beach sits on the western bay. Compare how public space, promenades and water meet on the two shores.",
 "Hai lớp ký ức của phố biển": "Two layers of memory in a seaside town",
 "Từ không gian thờ tự của cộng đồng làng biển đến dinh thự trên sườn Núi Lớn: quan sát sự khác biệt giữa mái ngói, sân đình và hàng cửa vòm.": "From the communal worship space of a fishing village to a mansion on the slope of Big Mountain: note the difference between tiled roofs, a courtyard and a row of arched windows.",
 "Chọn một chủ đề để làm nổi các điểm trên bản đồ, rồi tiếp tục câu chuyện. Các số chỉ thứ tự nội dung, không phải tuyến đường đề xuất.": "Choose a theme to highlight places on the map, then carry on with the story. The numbers show the order of the content, not a suggested route."
});
  /* trang chủ, hai vùng, bản đồ ảnh, lộ trình ven biển, tour 3D */
  Object.assign(S["zh-Hans"] || (S["zh-Hans"] = {}), {
 "Qua hồ giữa phố, lên đồi chè, rồi dừng lại nghe gió trong rừng thông.": "穿过市中心的湖，上到茶园，再停下来听松林里的风声。",
 "Theo bờ biển đến mũi đá, rồi nhìn phố từ ngọn hải đăng trên Núi Nhỏ.": "沿海岸走到岩岬，再从小山上的灯塔俯瞰城镇。",
 "Rừng thông trong sương, hồ giữa phố và những con dốc để dạo theo nhịp riêng.": "雾中的松林、城中的湖，还有可以按自己步调漫步的坡道。",
 "Hoàng hôn trên biển, dải phản chiếu và những mỏm đá bên bờ phố biển.": "海上落日、倒映的光带，以及海滨城镇岸边的礁石。",
 "Lựa chọn chỉ lưu trên trình duyệt của bạn; Dạo Việt không gửi sở thích hay yêu thích đi nơi khác.": "你的选择只保存在本浏览器；Dạo Việt 不会把兴趣或收藏发送到别处。",
 "Ảnh flycam thật của bán đảo Vũng Tàu. Năm địa danh đã đối chiếu trên ảnh; chín địa danh còn lại mở ngay từ danh sách vì chưa xác định được trên các góc ảnh hiện có.": "这是一张头顿半岛的真实航拍图。五个地点已在图上核对位置；另外九个因现有角度无法确认，可直接从列表打开。",
 "⤢ Toàn cảnh": "⤢ 全景",
 "Giấy phép Pexels": "Pexels 许可",
 "Bãi Sau nhìn về Núi Nhỏ": "后滩望向小山",
 "Vũng Tàu — đi chậm, nhìn kỹ.": "头顿——慢下来，仔细看。",
 "DẠO VIỆT · 8 ĐIỂM DỪNG": "DẠO VIỆT · 8 个停留点",
 "Mẹo du lịch": "旅行小贴士",
 "Tiếp tục góc nhìn": "继续下一个视角",
 "Chọn góc khám phá khác": "换一个探索视角",
 "Đọc cả bán đảo": "读整座半岛",
 "So sánh vùng đồi phía nam, bờ biển mở phía đông và vịnh được ôm phía tây. Hãy để ý nơi kiến trúc và địa hình gặp nhau.": "比较南部的丘陵、东侧开阔的海岸与西侧环抱的海湾，留意建筑与地形相交之处。",
 "Từ trên cao xuống mép sóng": "从高处到浪边",
 "Ba điểm ở phía nam bán đảo giúp nhìn rõ sự tiếp nối giữa Núi Nhỏ và mũi đá. Hãy so sánh đường chân trời khi nhìn từ trên cao với đường bờ ở thấp hơn.": "半岛南部的三个点能看清小山与岩岬如何相连。不妨把俯瞰的天际线与低处的海岸线作比较。",
 "Hai mặt của một thành phố biển": "一座海滨城市的两面",
 "Bãi Sau mở ra biển phía đông, còn Bãi Trước nằm bên vịnh phía tây. So sánh cách không gian công cộng, đường dạo và mặt nước gặp nhau ở hai bờ.": "后滩面向东侧大海，前滩位于西侧海湾。比较两岸公共空间、步道与水面相接的方式。",
 "Hai lớp ký ức của phố biển": "海滨城镇的两层记忆",
 "Từ không gian thờ tự của cộng đồng làng biển đến dinh thự trên sườn Núi Lớn: quan sát sự khác biệt giữa mái ngói, sân đình và hàng cửa vòm.": "从渔村社群的祭祀空间到大山山坡上的宅邸：留意瓦顶、亭院与拱窗之间的差别。",
 "Chọn một chủ đề để làm nổi các điểm trên bản đồ, rồi tiếp tục câu chuyện. Các số chỉ thứ tự nội dung, không phải tuyến đường đề xuất.": "选择一个主题来凸显地图上的地点，再继续故事。数字只是内容顺序，不是建议路线。"
});
  /* trang chủ, hai vùng, bản đồ ảnh, lộ trình ven biển, tour 3D */
  Object.assign(S["ko"] || (S["ko"] = {}), {
 "Qua hồ giữa phố, lên đồi chè, rồi dừng lại nghe gió trong rừng thông.": "도심 한가운데 호수를 지나 차밭 언덕에 오르고, 소나무 숲의 바람 소리에 귀를 기울여 보세요.",
 "Theo bờ biển đến mũi đá, rồi nhìn phố từ ngọn hải đăng trên Núi Nhỏ.": "해안을 따라 곶까지 걷고, 작은 산 위 등대에서 마을을 내려다보세요.",
 "Rừng thông trong sương, hồ giữa phố và những con dốc để dạo theo nhịp riêng.": "안개 낀 소나무 숲, 도심의 호수, 그리고 자기 속도로 걸을 수 있는 비탈길.",
 "Hoàng hôn trên biển, dải phản chiếu và những mỏm đá bên bờ phố biển.": "바다 위 노을과 반사된 빛, 해안 마을 가장자리의 바위들.",
 "Lựa chọn chỉ lưu trên trình duyệt của bạn; Dạo Việt không gửi sở thích hay yêu thích đi nơi khác.": "선택은 이 브라우저에만 저장되며, Dạo Việt은 관심사나 즐겨찾기를 다른 곳으로 보내지 않습니다.",
 "Ảnh flycam thật của bán đảo Vũng Tàu. Năm địa danh đã đối chiếu trên ảnh; chín địa danh còn lại mở ngay từ danh sách vì chưa xác định được trên các góc ảnh hiện có.": "붕따우 반도의 실제 드론 항공 사진입니다. 다섯 곳은 사진에서 위치를 대조했고, 나머지 아홉 곳은 현재 각도에서 확인할 수 없어 목록에서 바로 열 수 있습니다.",
 "⤢ Toàn cảnh": "⤢ 전체 보기",
 "Giấy phép Pexels": "Pexels 라이선스",
 "Bãi Sau nhìn về Núi Nhỏ": "작은 산을 바라보는 바이사우",
 "Vũng Tàu — đi chậm, nhìn kỹ.": "붕따우 — 천천히, 자세히.",
 "DẠO VIỆT · 8 ĐIỂM DỪNG": "DẠO VIỆT · 8개 지점",
 "Mẹo du lịch": "여행 팁",
 "Tiếp tục góc nhìn": "다음 시각으로 이어가기",
 "Chọn góc khám phá khác": "다른 시각 고르기",
 "Đọc cả bán đảo": "반도 전체 읽기",
 "So sánh vùng đồi phía nam, bờ biển mở phía đông và vịnh được ôm phía tây. Hãy để ý nơi kiến trúc và địa hình gặp nhau.": "남쪽의 언덕 지대, 동쪽의 열린 해안, 서쪽으로 감싸인 만을 비교해 보세요. 건축과 지형이 만나는 지점을 눈여겨보면 좋습니다.",
 "Từ trên cao xuống mép sóng": "높은 곳에서 파도 끝까지",
 "Ba điểm ở phía nam bán đảo giúp nhìn rõ sự tiếp nối giữa Núi Nhỏ và mũi đá. Hãy so sánh đường chân trời khi nhìn từ trên cao với đường bờ ở thấp hơn.": "반도 남쪽의 세 지점에서 작은 산이 곶으로 이어지는 모습을 볼 수 있습니다. 위에서 본 지평선과 낮은 곳의 해안선을 비교해 보세요.",
 "Hai mặt của một thành phố biển": "한 해안 도시의 두 얼굴",
 "Bãi Sau mở ra biển phía đông, còn Bãi Trước nằm bên vịnh phía tây. So sánh cách không gian công cộng, đường dạo và mặt nước gặp nhau ở hai bờ.": "바이사우는 동쪽 바다로 열려 있고 프론트 비치는 서쪽 만에 자리합니다. 두 해안에서 공공 공간과 산책로, 물이 만나는 방식을 비교해 보세요.",
 "Hai lớp ký ức của phố biển": "해안 마을의 두 겹 기억",
 "Từ không gian thờ tự của cộng đồng làng biển đến dinh thự trên sườn Núi Lớn: quan sát sự khác biệt giữa mái ngói, sân đình và hàng cửa vòm.": "어촌 공동체의 제례 공간에서 누이런 산 비탈의 저택까지: 기와지붕과 마을 당의 마당, 아치 창의 차이를 살펴보세요.",
 "Chọn một chủ đề để làm nổi các điểm trên bản đồ, rồi tiếp tục câu chuyện. Các số chỉ thứ tự nội dung, không phải tuyến đường đề xuất.": "주제를 골라 지도 위 장소를 강조한 뒤 이야기를 이어가세요. 숫자는 내용 순서일 뿐 권장 경로가 아닙니다."
});
  /* trang chủ, hai vùng, bản đồ ảnh, lộ trình ven biển, tour 3D */
  Object.assign(S["ja"] || (S["ja"] = {}), {
 "Qua hồ giữa phố, lên đồi chè, rồi dừng lại nghe gió trong rừng thông.": "町の真ん中の湖を抜け、茶畑の丘へ上がり、松林の風の音に耳を澄ませてみましょう。",
 "Theo bờ biển đến mũi đá, rồi nhìn phố từ ngọn hải đăng trên Núi Nhỏ.": "海岸沿いに岬まで歩き、小山の灯台から町を見下ろしましょう。",
 "Rừng thông trong sương, hồ giữa phố và những con dốc để dạo theo nhịp riêng.": "霧の松林、町の真ん中の湖、そして自分の歩幅で歩ける坂道。",
 "Hoàng hôn trên biển, dải phản chiếu và những mỏm đá bên bờ phố biển.": "海に沈む夕日と反射する光、海辺の町の岸辺の岩。",
 "Lựa chọn chỉ lưu trên trình duyệt của bạn; Dạo Việt không gửi sở thích hay yêu thích đi nơi khác.": "選択はこのブラウザにだけ保存され、Dạo Việt が興味やお気に入りを外部へ送ることはありません。",
 "Ảnh flycam thật của bán đảo Vũng Tàu. Năm địa danh đã đối chiếu trên ảnh; chín địa danh còn lại mở ngay từ danh sách vì chưa xác định được trên các góc ảnh hiện có.": "ブンタウ半島の実際の空撮写真です。5か所は写真上で位置を照合済み、残る9か所は現有のアングルでは確認できないため一覧から直接開けます。",
 "⤢ Toàn cảnh": "⤢ 全景",
 "Giấy phép Pexels": "Pexels ライセンス",
 "Bãi Sau nhìn về Núi Nhỏ": "小山を望むバイサウ",
 "Vũng Tàu — đi chậm, nhìn kỹ.": "ブンタウ — ゆっくり、よく見て。",
 "DẠO VIỆT · 8 ĐIỂM DỪNG": "DẠO VIỆT · 8スポット",
 "Mẹo du lịch": "旅のヒント",
 "Tiếp tục góc nhìn": "次の視点へ進む",
 "Chọn góc khám phá khác": "別の視点を選ぶ",
 "Đọc cả bán đảo": "半島全体を読む",
 "So sánh vùng đồi phía nam, bờ biển mở phía đông và vịnh được ôm phía tây. Hãy để ý nơi kiến trúc và địa hình gặp nhau.": "南の丘陵地、東の開けた海岸、西に抱かれた湾を比べてみましょう。建築と地形が出会う場所に注目してください。",
 "Từ trên cao xuống mép sóng": "高みから波打ち際へ",
 "Ba điểm ở phía nam bán đảo giúp nhìn rõ sự tiếp nối giữa Núi Nhỏ và mũi đá. Hãy so sánh đường chân trời khi nhìn từ trên cao với đường bờ ở thấp hơn.": "半島南部の3か所では、小山が岬へと続く様子がよく分かります。上から見たスカイラインと低い位置の海岸線を見比べてみてください。",
 "Hai mặt của một thành phố biển": "海辺の町の二つの顔",
 "Bãi Sau mở ra biển phía đông, còn Bãi Trước nằm bên vịnh phía tây. So sánh cách không gian công cộng, đường dạo và mặt nước gặp nhau ở hai bờ.": "バイサウは東の海に開け、フロントビーチは西の湾に面しています。二つの岸で公共空間、遊歩道、水面がどう出会うかを比べてみましょう。",
 "Hai lớp ký ức của phố biển": "海辺の町の二層の記憶",
 "Từ không gian thờ tự của cộng đồng làng biển đến dinh thự trên sườn Núi Lớn: quan sát sự khác biệt giữa mái ngói, sân đình và hàng cửa vòm.": "漁村の信仰の場からヌイロン山の山腹の邸宅まで、瓦屋根、境内の庭、アーチ窓の違いに注目してみましょう。",
 "Chọn một chủ đề để làm nổi các điểm trên bản đồ, rồi tiếp tục câu chuyện. Các số chỉ thứ tự nội dung, không phải tuyến đường đề xuất.": "テーマを選ぶと地図上の地点が強調されます。そのまま物語を続けてください。数字は内容の順序で、推奨ルートではありません。"
});
  /* lộ trình ven biển: nhãn chương và đoạn văn */
  Object.assign(S["en"] || (S["en"] = {}), {
 "Hải đăng": "Lighthouse",
 "Tượng Chúa": "Christ statue",
  "Đình Thắng Tam": "Thang Tam house",
 "Bãi Trước": "Front Beach",
 "Bãi Sau": "Back Beach",
  "Trên cao · Núi Nhỏ": "Up high · Small Mountain",
 "Trên đỉnh Núi Nhỏ": "On the summit of Small Mountain",
 "Nơi đất gặp biển": "Where land meets sea",
 "Dọc bờ biển phía đông": "Along the eastern shore",
 "Phố gặp biển · Thùy Vân": "Town meets sea · Thuy Van",
 "Vịnh phía tây": "The western bay",
 "Từ chân tháp nhìn lên, thân tháp trắng nổi bật trên nền trời. Rời tầm mắt khỏi ngọn đèn, sườn Núi Nhỏ mở ra những khoảng nhìn xuống thành phố biển.": "Look up from the foot of the tower and the white shaft stands out against the sky. Lift your eyes from the lamp and the slope of Small Mountain opens views down over the seaside city.",
 "Từ những bậc đá trên sườn núi, góc nhìn dần mở ra về phía biển. Đây cũng là nơi hành hương: hãy giữ yên tĩnh và xem nội quy trước khi lên tượng.": "From the stone steps on the mountainside the view gradually opens to the sea. This is also a place of pilgrimage: keep quiet and read the rules before climbing to the statue.",
 "Tầm nhìn mở ra theo đường bờ: đất nhô về phía biển, sóng trắng đứt thành từng vệt trên dải đá. Đây là lúc nhìn đường nét của bờ, không chỉ nhìn ra chân trời.": "The view follows the shoreline: land reaching into the sea, white surf breaking in streaks across the rocks. This is the moment to look at the shape of the coast, not only at the horizon.",
 "Ở phía biển mở, bãi cát và những mỏm đá gần Hòn Bà tạo nên hai nhịp rất khác nhau. Ảnh tư liệu ghi lại một góc bờ trước đợt chỉnh trang Thùy Vân; xem thông tin điểm đến trước khi ghé.": "On the open sea side, the sand and the outcrops near Hon Ba set two very different rhythms. The archive photo shows the shore before the Thuy Van upgrade; check the place details before you go.",
 "Những trụ trắng của Tháp Tam Thắng đứng giữa không gian quảng trường. Nhìn từ phía phố rồi từ phía biển sẽ thấy dáng công trình thay đổi theo góc nhìn.": "The white columns of Tam Thang tower stand in the open square. Look from the town side, then from the sea side, and the structure changes shape with the angle.",
 "Qua sân và những mái ngói, câu chuyện của cư dân làng biển hiện ra qua không gian tín ngưỡng. Đây là nơi thờ tự đang hoạt động; ghé với sự tôn trọng và giữ yên tĩnh.": "Through the courtyard and tiled roofs, the story of the fishing community shows in its place of worship. This is an active shrine; visit with respect and keep quiet.",
 "Nhìn từ Núi Lớn, bờ vịnh ôm sát những dãy phố và thuyền neo. Bức ảnh năm 2022 là một lát cắt của ký ức bờ biển, không phải thông báo hiện trạng công viên.": "Seen from Big Mountain, the bay's edge hugs the rows of houses and the anchored boats. The 2022 photo is a slice of seaside memory, not a statement of the park's current condition.",
 "Ở sườn Núi Lớn, nhịp khám phá chậm lại. Từ sân trước, có thể thấy hàng cửa vòm, lan can và các mặt của biệt thự trắng. Vịnh Bãi Trước nằm về phía dưới sườn đồi.": "On the slope of Big Mountain the pace slows. From the forecourt you can see the row of arched windows, the balustrade and the several faces of the white mansion, with Front Beach bay below the hillside."
});
  /* lộ trình ven biển: nhãn chương và đoạn văn */
  Object.assign(S["zh-Hans"] || (S["zh-Hans"] = {}), {
 "Hải đăng": "灯塔",
 "Tượng Chúa": "基督像",
 "Tam Thắng": "三胜",
 "Đình Thắng Tam": "胜三亭",
 "Bãi Trước": "前滩",
 "Bãi Sau": "后滩",
 "Bạch Dinh": "白宫",
 "Trên cao · Núi Nhỏ": "高处 · 小山",
 "Trên đỉnh Núi Nhỏ": "小山之巅",
 "Nơi đất gặp biển": "陆地与海相遇之处",
 "Dọc bờ biển phía đông": "沿东侧海岸",
 "Phố gặp biển · Thùy Vân": "城与海相接 · Thùy Vân",
 "Vịnh phía tây": "西侧海湾",
 "Từ chân tháp nhìn lên, thân tháp trắng nổi bật trên nền trời. Rời tầm mắt khỏi ngọn đèn, sườn Núi Nhỏ mở ra những khoảng nhìn xuống thành phố biển.": "从塔下仰望，白色塔身在天幕上格外分明。把目光从灯上移开，小山的坡面便展开几处俯瞰海滨城市的视野。",
 "Từ những bậc đá trên sườn núi, góc nhìn dần mở ra về phía biển. Đây cũng là nơi hành hương: hãy giữ yên tĩnh và xem nội quy trước khi lên tượng.": "从山坡的石阶上，视野渐渐向海面展开。这里也是朝圣之地：请保持安静，登像前先看规定。",
 "Tầm nhìn mở ra theo đường bờ: đất nhô về phía biển, sóng trắng đứt thành từng vệt trên dải đá. Đây là lúc nhìn đường nét của bờ, không chỉ nhìn ra chân trời.": "视野顺着海岸展开：陆地伸向海面，白浪在岩带上断成一道道。此刻不妨看海岸的线条，而不只是远望天际。",
 "Ở phía biển mở, bãi cát và những mỏm đá gần Hòn Bà tạo nên hai nhịp rất khác nhau. Ảnh tư liệu ghi lại một góc bờ trước đợt chỉnh trang Thùy Vân; xem thông tin điểm đến trước khi ghé.": "在开阔的外海一侧，沙滩与婆岛附近的礁石形成两种截然不同的节奏。资料照片记录的是 Thùy Vân 整治前的一角海岸；前往前请先查看景点信息。",
 "Những trụ trắng của Tháp Tam Thắng đứng giữa không gian quảng trường. Nhìn từ phía phố rồi từ phía biển sẽ thấy dáng công trình thay đổi theo góc nhìn.": "三胜塔的白色柱群立在广场之中。先从城市一侧看，再到海边一侧看，会发现建筑的轮廓随视角而变化。",
 "Qua sân và những mái ngói, câu chuyện của cư dân làng biển hiện ra qua không gian tín ngưỡng. Đây là nơi thờ tự đang hoạt động; ghé với sự tôn trọng và giữ yên tĩnh.": "穿过庭院与瓦顶，渔村居民的故事在祭祀空间里显现。这里是仍在使用的祭祀场所，请怀着尊重前来并保持安静。",
 "Nhìn từ Núi Lớn, bờ vịnh ôm sát những dãy phố và thuyền neo. Bức ảnh năm 2022 là một lát cắt của ký ức bờ biển, không phải thông báo hiện trạng công viên.": "从大山望去，湾岸紧贴着成排的房舍与停泊的船只。2022年的照片只是海岸记忆的一个切片，并不代表公园如今的状况。",
 "Ở sườn Núi Lớn, nhịp khám phá chậm lại. Từ sân trước, có thể thấy hàng cửa vòm, lan can và các mặt của biệt thự trắng. Vịnh Bãi Trước nằm về phía dưới sườn đồi.": "在大山山坡上，探索的节奏慢了下来。从庭院可以看见拱窗、栏杆与白色宅邸的几个立面，前滩海湾就在坡下。"
});
  /* lộ trình ven biển: nhãn chương và đoạn văn */
  Object.assign(S["ko"] || (S["ko"] = {}), {
 "Hải đăng": "등대",
 "Tượng Chúa": "그리스도상",
 "Tam Thắng": "땀탕",
 "Đình Thắng Tam": "탕땀 마을 당",
 "Bãi Trước": "프론트 비치",
 "Bãi Sau": "바이사우",
 "Bạch Dinh": "박딘",
 "Trên cao · Núi Nhỏ": "높은 곳 · 누이뇨 산",
 "Trên đỉnh Núi Nhỏ": "누이뇨 산 정상",
 "Nơi đất gặp biển": "땅이 바다를 만나는 곳",
 "Dọc bờ biển phía đông": "동쪽 해안을 따라",
 "Phố gặp biển · Thùy Vân": "도시가 바다를 만나는 곳 · 투이번",
 "Vịnh phía tây": "서쪽 만",
 "Từ chân tháp nhìn lên, thân tháp trắng nổi bật trên nền trời. Rời tầm mắt khỏi ngọn đèn, sườn Núi Nhỏ mở ra những khoảng nhìn xuống thành phố biển.": "탑 아래에서 올려다보면 하얀 탑신이 하늘을 배경으로 또렷합니다. 등불에서 시선을 내리면 누이뇨 산 비탈이 바다 도시를 내려다보는 몇 개의 시야를 열어 줍니다.",
 "Từ những bậc đá trên sườn núi, góc nhìn dần mở ra về phía biển. Đây cũng là nơi hành hương: hãy giữ yên tĩnh và xem nội quy trước khi lên tượng.": "산비탈 돌계단을 오르면 시야가 서서히 바다 쪽으로 열립니다. 이곳은 순례지이기도 하니 조용히 하고 상에 오르기 전에 규정을 확인하세요.",
 "Tầm nhìn mở ra theo đường bờ: đất nhô về phía biển, sóng trắng đứt thành từng vệt trên dải đá. Đây là lúc nhìn đường nét của bờ, không chỉ nhìn ra chân trời.": "시야가 해안선을 따라 열립니다. 땅이 바다로 뻗고, 흰 파도가 바위 지대 위에서 줄무늬로 부서집니다. 지평선만 보지 말고 해안의 선을 살펴볼 시간입니다.",
 "Ở phía biển mở, bãi cát và những mỏm đá gần Hòn Bà tạo nên hai nhịp rất khác nhau. Ảnh tư liệu ghi lại một góc bờ trước đợt chỉnh trang Thùy Vân; xem thông tin điểm đến trước khi ghé.": "탁 트인 바다 쪽에서 모래사장과 혼바 근처의 바위들은 서로 다른 두 리듬을 만듭니다. 자료 사진은 투이번 거리 정비 전 해안의 한 모습이며, 방문 전에 장소 정보를 확인하세요.",
 "Những trụ trắng của Tháp Tam Thắng đứng giữa không gian quảng trường. Nhìn từ phía phố rồi từ phía biển sẽ thấy dáng công trình thay đổi theo góc nhìn.": "땀탕 탑의 흰 기둥들이 광장 한가운데 서 있습니다. 도시 쪽에서 본 뒤 바다 쪽에서 보면 구조물의 모습이 각도에 따라 달라집니다.",
 "Qua sân và những mái ngói, câu chuyện của cư dân làng biển hiện ra qua không gian tín ngưỡng. Đây là nơi thờ tự đang hoạt động; ghé với sự tôn trọng và giữ yên tĩnh.": "마당과 기와지붕을 지나면 어촌 주민의 이야기가 제례 공간을 통해 드러납니다. 지금도 예배가 이루어지는 곳이니 존중하는 마음으로 조용히 방문하세요.",
 "Nhìn từ Núi Lớn, bờ vịnh ôm sát những dãy phố và thuyền neo. Bức ảnh năm 2022 là một lát cắt của ký ức bờ biển, không phải thông báo hiện trạng công viên.": "누이런 산에서 보면 만의 가장자리가 늘어선 집들과 정박한 배들을 감싸 안습니다. 2022년 사진은 해안 기억의 한 조각일 뿐, 공원의 현재 상태를 알리는 자료가 아닙니다.",
 "Ở sườn Núi Lớn, nhịp khám phá chậm lại. Từ sân trước, có thể thấy hàng cửa vòm, lan can và các mặt của biệt thự trắng. Vịnh Bãi Trước nằm về phía dưới sườn đồi.": "누이런 산 비탈에서는 걸음이 느려집니다. 앞뜰에서 아치 창과 난간, 하얀 저택의 여러 면을 볼 수 있고, 비탈 아래로 프론트 비치 만이 펼쳐집니다."
});
  /* lộ trình ven biển: nhãn chương và đoạn văn */
  Object.assign(S["ja"] || (S["ja"] = {}), {
 "Hải đăng": "灯台",
 "Tượng Chúa": "キリスト像",
 "Tam Thắng": "タンタム",
 "Đình Thắng Tam": "タンタムの祠",
 "Bãi Trước": "フロントビーチ",
 "Bãi Sau": "バイサウ",
 "Bạch Dinh": "バックディン",
 "Trên cao · Núi Nhỏ": "高み · ヌイニョー山",
 "Trên đỉnh Núi Nhỏ": "ヌイニョー山の頂にて",
 "Nơi đất gặp biển": "陸が海に出会う場所",
 "Dọc bờ biển phía đông": "東の海岸沿い",
 "Phố gặp biển · Thùy Vân": "町が海に出会う · トゥイヴァン",
 "Vịnh phía tây": "西の湾",
 "Từ chân tháp nhìn lên, thân tháp trắng nổi bật trên nền trời. Rời tầm mắt khỏi ngọn đèn, sườn Núi Nhỏ mở ra những khoảng nhìn xuống thành phố biển.": "塔の足元から見上げると、白い塔身が空を背景にくっきり浮かびます。灯りから目を移すと、ヌイニョー山の山腹が海辺の町を見下ろす眺めを開いてくれます。",
 "Từ những bậc đá trên sườn núi, góc nhìn dần mở ra về phía biển. Đây cũng là nơi hành hương: hãy giữ yên tĩnh và xem nội quy trước khi lên tượng.": "山腹の石段を上ると、視界が少しずつ海へ開けていきます。ここは巡礼の場所でもあるので、静かにし、像に上る前に規則を確認してください。",
 "Tầm nhìn mở ra theo đường bờ: đất nhô về phía biển, sóng trắng đứt thành từng vệt trên dải đá. Đây là lúc nhìn đường nét của bờ, không chỉ nhìn ra chân trời.": "視界は海岸線に沿って開けます。陸が海へ突き出し、白い波が岩の帯の上で筋になって砕けます。水平線だけでなく、岸の線を見る時間です。",
 "Ở phía biển mở, bãi cát và những mỏm đá gần Hòn Bà tạo nên hai nhịp rất khác nhau. Ảnh tư liệu ghi lại một góc bờ trước đợt chỉnh trang Thùy Vân; xem thông tin điểm đến trước khi ghé.": "開けた海側では、砂浜とホンバー付近の岩場がまったく異なる二つのリズムを作っています。写真はトゥイヴァン通り整備前の岸辺の一コマなので、訪れる前にスポット情報を確認してください。",
 "Những trụ trắng của Tháp Tam Thắng đứng giữa không gian quảng trường. Nhìn từ phía phố rồi từ phía biển sẽ thấy dáng công trình thay đổi theo góc nhìn.": "タンタム塔の白い柱が広場の空間に立っています。町側から、そして海側から眺めると、角度によって構造物の姿が変わって見えます。",
 "Qua sân và những mái ngói, câu chuyện của cư dân làng biển hiện ra qua không gian tín ngưỡng. Đây là nơi thờ tự đang hoạt động; ghé với sự tôn trọng và giữ yên tĩnh.": "境内と瓦屋根を通して、漁村の人々の物語が信仰の空間に表れます。現役の祭祀の場なので、敬意をもって静かに訪れてください。",
 "Nhìn từ Núi Lớn, bờ vịnh ôm sát những dãy phố và thuyền neo. Bức ảnh năm 2022 là một lát cắt của ký ức bờ biển, không phải thông báo hiện trạng công viên.": "ヌイロン山から見ると、湾の縁が並ぶ家々と停泊する船を抱き込んでいます。2022年の写真は海辺の記憶の一片であり、公園の現在の様子を示すものではありません。",
 "Ở sườn Núi Lớn, nhịp khám phá chậm lại. Từ sân trước, có thể thấy hàng cửa vòm, lan can và các mặt của biệt thự trắng. Vịnh Bãi Trước nằm về phía dưới sườn đồi.": "ヌイロン山の山腹では歩みがゆっくりになります。前庭からはアーチ窓、手すり、白い邸宅のいくつもの面が見え、丘の下にフロントビーチの湾が広がります。"
});
  /* trang lên kế hoạch: phần giải thích và nhãn số liệu */
  Object.assign(S["en"] || (S["en"] = {}), {
 "Chưa đặt mức trần. Gợi ý chỉ dùng giá nguồn hoặc khoản bạn đã nhập; khoản chưa biết vẫn để trống.": "No cap set. Suggestions use source prices or the amounts you entered only; anything unknown stays blank.",
 "Thứ tự trong lịch là do bạn chọn. Google Maps mở từng chặng; Dạo Việt không tính đường bộ hoặc thời gian lái xe. Ước tính tham quan tại điểm được ghi riêng và không gồm thời gian di chuyển.": "The order in the schedule is your choice. Google Maps opens each leg; Dạo Việt does not calculate road distance or driving time. Time estimates at a stop are noted separately and exclude travel.",
 "Tóm tắt gồm tên chuyến, vùng/ngày, điểm dừng và ghi chú bạn nhập; không lấy điểm xuất phát, chỗ nghỉ, ngân sách, nhiên liệu hay sở thích. Hãy kiểm tra tên và ghi chú trước khi chia sẻ.": "The summary contains the trip name, region and days, the stops and the notes you entered; it leaves out your starting point, accommodation, budget, fuel and interests. Check the name and notes before sharing.",
 "Điểm và thứ tự do bạn tự xếp. Dạo Việt không xác minh giờ mở cửa, giá, pin hoặc tuyến đường.": "You choose the places and the order. Dạo Việt does not verify opening hours, prices, pins or routes.",
 "Chưa nhập/đối chiếu (không tính là miễn phí): đi lại (không gồm nhiên liệu), nhiên liệu, phí đường & gửi xe, lưu trú (tổng), vé tham quan, dịch vụ / hoạt động, ăn uống, dự phòng, khoản khác.": "Not entered or checked (blank is not treated as free): transport (excluding fuel), fuel, road and parking fees, accommodation (total), admission, services and activities, food, contingency, other.",
 "Chưa nhập/đối chiếu: đi lại (không gồm nhiên liệu), nhiên liệu, phí đường & gửi xe, lưu trú (tổng), vé tham quan, dịch vụ / hoạt động, ăn uống, dự phòng, khoản khác. Khoản trống không được tính là 0 đồng.": "Not entered or checked: transport (excluding fuel), fuel, road and parking fees, accommodation (total), admission, services and activities, food, contingency, other. A blank line is not counted as zero.",
 "Không đăng nhập, không xin vị trí. Kế hoạch và các con số do bạn nhập chỉ lưu cục bộ trên trình duyệt này.": "No sign-in, no location request. The plan and the figures you enter are stored only in this browser.",
 "Không tự suy đoán giá, phòng trống, giờ mở cửa, quãng đường bộ hoặc thời gian di chuyển.": "It does not guess prices, room availability, opening hours, walking distance or travel time.",
 "Không đưa điểm xuất phát, chỗ nghỉ, ngân sách, nhiên liệu hay sở thích vào bản tóm tắt. Tên chuyến và ghi chú bạn tự nhập vẫn có thể chứa thông tin riêng; hãy xem lại nội dung bên dưới trước khi chia sẻ.": "Your starting point, accommodation, budget, fuel and interests are left out of the summary. The trip name and notes you type may still contain personal details, so review the content below before sharing.",
 "Các lựa chọn cùng vùng được xếp theo sở thích và độ gần tham khảo. Pin không phải đường vào.": "Options in the same region are ordered by your interests and approximate closeness. A pin is not an entrance.",
 "chưa có số liệu": "no figures yet"
});
  /* trang lên kế hoạch: phần giải thích và nhãn số liệu */
  Object.assign(S["zh-Hans"] || (S["zh-Hans"] = {}), {
 "Chưa đặt mức trần. Gợi ý chỉ dùng giá nguồn hoặc khoản bạn đã nhập; khoản chưa biết vẫn để trống.": "尚未设定上限。建议只用来源价格或你已填写的金额；未知项留空。",
 "Thứ tự trong lịch là do bạn chọn. Google Maps mở từng chặng; Dạo Việt không tính đường bộ hoặc thời gian lái xe. Ước tính tham quan tại điểm được ghi riêng và không gồm thời gian di chuyển.": "行程顺序由你安排。Google 地图逐段打开；Dạo Việt 不计算陆路距离或驾驶时间。景点停留时间是单独标注的，不含路上时间。",
 "Tóm tắt gồm tên chuyến, vùng/ngày, điểm dừng và ghi chú bạn nhập; không lấy điểm xuất phát, chỗ nghỉ, ngân sách, nhiên liệu hay sở thích. Hãy kiểm tra tên và ghi chú trước khi chia sẻ.": "摘要包含行程名称、地区与天数、停留点和你填写的备注；不含出发地、住宿、预算、油费与偏好。分享前请先核对名称与备注。",
 "Điểm và thứ tự do bạn tự xếp. Dạo Việt không xác minh giờ mở cửa, giá, pin hoặc tuyến đường.": "地点与顺序由你排定。Dạo Việt 不核实开放时间、价格、地图标记或路线。",
 "Chưa nhập/đối chiếu (không tính là miễn phí): đi lại (không gồm nhiên liệu), nhiên liệu, phí đường & gửi xe, lưu trú (tổng), vé tham quan, dịch vụ / hoạt động, ăn uống, dự phòng, khoản khác.": "未填写或未核对（空项不等于免费）：交通（不含油费）、油费、过路与停车费、住宿（合计）、门票、服务与活动、餐饮、备用金、其他。",
 "Chưa nhập/đối chiếu: đi lại (không gồm nhiên liệu), nhiên liệu, phí đường & gửi xe, lưu trú (tổng), vé tham quan, dịch vụ / hoạt động, ăn uống, dự phòng, khoản khác. Khoản trống không được tính là 0 đồng.": "未填写或未核对：交通（不含油费）、油费、过路与停车费、住宿（合计）、门票、服务与活动、餐饮、备用金、其他。空项不按 0 计。",
 "Không đăng nhập, không xin vị trí. Kế hoạch và các con số do bạn nhập chỉ lưu cục bộ trên trình duyệt này.": "无需登录，也不索取位置。计划与你填写的数字只保存在本浏览器。",
 "Không tự suy đoán giá, phòng trống, giờ mở cửa, quãng đường bộ hoặc thời gian di chuyển.": "不猜测价格、空房、开放时间、步行距离或通行时间。",
 "Không đưa điểm xuất phát, chỗ nghỉ, ngân sách, nhiên liệu hay sở thích vào bản tóm tắt. Tên chuyến và ghi chú bạn tự nhập vẫn có thể chứa thông tin riêng; hãy xem lại nội dung bên dưới trước khi chia sẻ.": "摘要不含出发地、住宿、预算、油费与偏好。你输入的行程名称与备注仍可能含私人信息，分享前请先查看下方内容。",
 "Các lựa chọn cùng vùng được xếp theo sở thích và độ gần tham khảo. Pin không phải đường vào.": "同一地区的选项按你的兴趣与大致远近排序。地图标记并不等于入口。",
 "chưa có số liệu": "暂无数字"
});
  /* trang lên kế hoạch: phần giải thích và nhãn số liệu */
  Object.assign(S["ko"] || (S["ko"] = {}), {
 "Chưa đặt mức trần. Gợi ý chỉ dùng giá nguồn hoặc khoản bạn đã nhập; khoản chưa biết vẫn để trống.": "상한을 정하지 않았습니다. 제안은 출처 가격이나 직접 입력한 금액만 사용하며, 모르는 항목은 비워 둡니다.",
 "Thứ tự trong lịch là do bạn chọn. Google Maps mở từng chặng; Dạo Việt không tính đường bộ hoặc thời gian lái xe. Ước tính tham quan tại điểm được ghi riêng và không gồm thời gian di chuyển.": "일정 순서는 직접 정합니다. Google 지도는 구간별로 열리며, Dạo Việt은 육로 거리나 운전 시간을 계산하지 않습니다. 지점의 관람 예상 시간은 따로 표시되며 이동 시간은 포함하지 않습니다.",
 "Tóm tắt gồm tên chuyến, vùng/ngày, điểm dừng và ghi chú bạn nhập; không lấy điểm xuất phát, chỗ nghỉ, ngân sách, nhiên liệu hay sở thích. Hãy kiểm tra tên và ghi chú trước khi chia sẻ.": "요약에는 여행 이름, 지역과 일수, 들르는 곳, 직접 입력한 메모가 담기며 출발지, 숙소, 예산, 연료, 관심사는 포함되지 않습니다. 공유 전에 이름과 메모를 확인하세요.",
 "Điểm và thứ tự do bạn tự xếp. Dạo Việt không xác minh giờ mở cửa, giá, pin hoặc tuyến đường.": "장소와 순서는 직접 정합니다. Dạo Việt은 운영 시간, 가격, 지도 핀, 경로를 확인해 주지 않습니다.",
 "Chưa nhập/đối chiếu (không tính là miễn phí): đi lại (không gồm nhiên liệu), nhiên liệu, phí đường & gửi xe, lưu trú (tổng), vé tham quan, dịch vụ / hoạt động, ăn uống, dự phòng, khoản khác.": "입력하지 않았거나 확인하지 않은 항목(빈칸은 무료가 아님): 교통(연료 제외), 연료, 통행료와 주차비, 숙박(합계), 입장료, 서비스와 활동, 식비, 예비비, 기타.",
 "Chưa nhập/đối chiếu: đi lại (không gồm nhiên liệu), nhiên liệu, phí đường & gửi xe, lưu trú (tổng), vé tham quan, dịch vụ / hoạt động, ăn uống, dự phòng, khoản khác. Khoản trống không được tính là 0 đồng.": "입력하지 않았거나 확인하지 않은 항목: 교통(연료 제외), 연료, 통행료와 주차비, 숙박(합계), 입장료, 서비스와 활동, 식비, 예비비, 기타. 빈칸은 0동으로 계산하지 않습니다.",
 "Không đăng nhập, không xin vị trí. Kế hoạch và các con số do bạn nhập chỉ lưu cục bộ trên trình duyệt này.": "로그인도, 위치 요청도 없습니다. 계획과 입력한 숫자는 이 브라우저에만 저장됩니다.",
 "Không tự suy đoán giá, phòng trống, giờ mở cửa, quãng đường bộ hoặc thời gian di chuyển.": "가격, 빈방, 운영 시간, 도보 거리, 이동 시간을 추측하지 않습니다.",
 "Không đưa điểm xuất phát, chỗ nghỉ, ngân sách, nhiên liệu hay sở thích vào bản tóm tắt. Tên chuyến và ghi chú bạn tự nhập vẫn có thể chứa thông tin riêng; hãy xem lại nội dung bên dưới trước khi chia sẻ.": "요약에는 출발지, 숙소, 예산, 연료, 관심사가 들어가지 않습니다. 직접 입력한 여행 이름과 메모에는 개인 정보가 남을 수 있으니 공유 전에 아래 내용을 확인하세요.",
 "Các lựa chọn cùng vùng được xếp theo sở thích và độ gần tham khảo. Pin không phải đường vào.": "같은 지역의 선택지는 관심사와 대략적인 거리에 따라 정렬됩니다. 지도 핀이 곧 입구는 아닙니다.",
 "chưa có số liệu": "아직 숫자 없음"
});
  /* trang lên kế hoạch: phần giải thích và nhãn số liệu */
  Object.assign(S["ja"] || (S["ja"] = {}), {
 "Chưa đặt mức trần. Gợi ý chỉ dùng giá nguồn hoặc khoản bạn đã nhập; khoản chưa biết vẫn để trống.": "上限は未設定です。提案は出典の価格か入力済みの金額だけを使い、不明な項目は空欄のままにします。",
 "Thứ tự trong lịch là do bạn chọn. Google Maps mở từng chặng; Dạo Việt không tính đường bộ hoặc thời gian lái xe. Ước tính tham quan tại điểm được ghi riêng và không gồm thời gian di chuyển.": "順番はご自身で決められます。Google マップは区間ごとに開き、Dạo Việt は陸路の距離や運転時間を計算しません。滞在時間の目安は別に示し、移動時間は含みません。",
 "Tóm tắt gồm tên chuyến, vùng/ngày, điểm dừng và ghi chú bạn nhập; không lấy điểm xuất phát, chỗ nghỉ, ngân sách, nhiên liệu hay sở thích. Hãy kiểm tra tên và ghi chú trước khi chia sẻ.": "概要には旅の名前、地域と日数、立ち寄り先、入力したメモが入り、出発地・宿・予算・燃料・興味は含みません。共有前に名前とメモを確認してください。",
 "Điểm và thứ tự do bạn tự xếp. Dạo Việt không xác minh giờ mở cửa, giá, pin hoặc tuyến đường.": "場所と順番はご自身で並べます。Dạo Việt は開館時間、価格、ピン、経路を確認するものではありません。",
 "Chưa nhập/đối chiếu (không tính là miễn phí): đi lại (không gồm nhiên liệu), nhiên liệu, phí đường & gửi xe, lưu trú (tổng), vé tham quan, dịch vụ / hoạt động, ăn uống, dự phòng, khoản khác.": "未入力・未確認（空欄は無料ではありません）：移動（燃料を除く）、燃料、通行料・駐車料、宿泊（合計）、入場料、サービス・体験、食事、予備費、その他。",
 "Chưa nhập/đối chiếu: đi lại (không gồm nhiên liệu), nhiên liệu, phí đường & gửi xe, lưu trú (tổng), vé tham quan, dịch vụ / hoạt động, ăn uống, dự phòng, khoản khác. Khoản trống không được tính là 0 đồng.": "未入力・未確認：移動（燃料を除く）、燃料、通行料・駐車料、宿泊（合計）、入場料、サービス・体験、食事、予備費、その他。空欄は0ドンとして計算しません。",
 "Không đăng nhập, không xin vị trí. Kế hoạch và các con số do bạn nhập chỉ lưu cục bộ trên trình duyệt này.": "ログインも位置情報の要求もありません。計画と入力した数値はこのブラウザにだけ保存されます。",
 "Không tự suy đoán giá, phòng trống, giờ mở cửa, quãng đường bộ hoặc thời gian di chuyển.": "価格、空室、開館時間、徒歩距離、移動時間を推測することはありません。",
 "Không đưa điểm xuất phát, chỗ nghỉ, ngân sách, nhiên liệu hay sở thích vào bản tóm tắt. Tên chuyến và ghi chú bạn tự nhập vẫn có thể chứa thông tin riêng; hãy xem lại nội dung bên dưới trước khi chia sẻ.": "出発地、宿、予算、燃料、興味は概要に含みません。入力した旅の名前やメモには個人的な情報が残ることがあるため、共有前に下の内容を確認してください。",
 "Các lựa chọn cùng vùng được xếp theo sở thích và độ gần tham khảo. Pin không phải đường vào.": "同じ地域の候補は興味とおおよその近さで並びます。ピンは入口ではありません。",
 "chưa có số liệu": "数値なし"
});
  /* nhãn chủ đề ở lộ trình ven biển */
  Object.assign(S["en"] || (S["en"] = {}), {
 "Tam Thắng": "Tam Thang tower",
 "Bạch Dinh": "White Palace"
});
  /* nhãn chủ đề ở lộ trình ven biển */
  Object.assign(S["zh-Hans"] || (S["zh-Hans"] = {}), {
 "Tam Thắng": "三胜塔",
 "Bạch Dinh": "白宫"
});
  /* nhãn chủ đề ở lộ trình ven biển */
  Object.assign(S["ko"] || (S["ko"] = {}), {
 "Tam Thắng": "땀탕 탑",
 "Bạch Dinh": "백궁"
});
  /* nhãn chủ đề ở lộ trình ven biển */
  Object.assign(S["ja"] || (S["ja"] = {}), {
 "Tam Thắng": "タンタム塔",
 "Bạch Dinh": "白宮"
});
  /* tên vùng và nhãn địa hình */
  Object.assign(S["en"] || (S["en"] = {}), {
 "Đà Lạt": "Da Lat",
 "Vũng Tàu": "Vung Tau",
 "Núi Nhỏ": "Small Mountain",
 "Núi Lớn": "Big Mountain",
 "Mũi đá": "Headland"
});
  /* tên vùng và nhãn địa hình */
  Object.assign(S["zh-Hans"] || (S["zh-Hans"] = {}), {
 "Đà Lạt": "大叻",
 "Vũng Tàu": "头顿",
 "Núi Nhỏ": "小山",
 "Núi Lớn": "大山",
 "Mũi đá": "岩岬"
});
  /* tên vùng và nhãn địa hình */
  Object.assign(S["ko"] || (S["ko"] = {}), {
 "Đà Lạt": "달랏",
 "Vũng Tàu": "붕따우",
 "Núi Nhỏ": "작은 산",
 "Núi Lớn": "큰 산",
 "Mũi đá": "바위 곶"
});
  /* tên vùng và nhãn địa hình */
  Object.assign(S["ja"] || (S["ja"] = {}), {
 "Đà Lạt": "ダラット",
 "Vũng Tàu": "ブンタウ",
 "Núi Nhỏ": "ヌイニョー山（小山）",
 "Núi Lớn": "ヌイロン山（大山）",
 "Mũi đá": "岩の岬"
});

  /* Hotfix mobile: labels and catalog-only detail link. */
  Object.assign(S["en"] || (S["en"] = {}), {
  "Ba góc ảnh, bảy điểm dừng": "Three photo views, seven stops",
  "Ba góc ảnh thực tế của Vũng Tàu. Bảy địa danh có ghim; chín địa danh còn lại có thể mở từ danh sách.": "Three real views of Vung Tau. Seven places have pins; the other nine open from the list.",
  "Nhóm này chưa có địa danh được định vị trên ảnh. Chọn địa danh trong danh sách để xem chi tiết.": "No place in this group has been located on the photos yet. Choose a place from the list for details.",
  "Xem trong danh mục Đà Lạt →": "See in the Da Lat catalog →",
  "Nguồn ảnh": "Photo source",
  "Ảnh tư liệu năm 2013.": "Archival photo from 2013."
});
  Object.assign(S["zh-Hans"] || (S["zh-Hans"] = {}), {
  "Ba góc ảnh, bảy điểm dừng": "三个照片视角，七个停留点",
  "Ba góc ảnh thực tế của Vũng Tàu. Bảy địa danh có ghim; chín địa danh còn lại có thể mở từ danh sách.": "头顿的三个真实照片视角。七个地点有标记，其余九个可从列表打开。",
  "Nhóm này chưa có địa danh được định vị trên ảnh. Chọn địa danh trong danh sách để xem chi tiết.": "本组暂无已在照片上定位的地点。请从列表选择地点查看详情。",
  "Xem trong danh mục Đà Lạt →": "在大叻目录中查看 →",
  "Nguồn ảnh": "照片来源",
  "Ảnh tư liệu năm 2013.": "2013 年资料照片。"
});
  Object.assign(S["ko"] || (S["ko"] = {}), {
  "Ba góc ảnh, bảy điểm dừng": "세 가지 사진 전망, 일곱 곳",
  "Ba góc ảnh thực tế của Vũng Tàu. Bảy địa danh có ghim; chín địa danh còn lại có thể mở từ danh sách.": "붕따우의 실제 사진 세 장입니다. 일곱 곳은 핀이 있고 나머지 아홉 곳은 목록에서 열 수 있습니다.",
  "Nhóm này chưa có địa danh được định vị trên ảnh. Chọn địa danh trong danh sách để xem chi tiết.": "이 그룹에는 사진에서 위치를 확인한 장소가 아직 없습니다. 목록에서 장소를 선택해 자세히 보세요.",
  "Xem trong danh mục Đà Lạt →": "달랏 목록에서 보기 →",
  "Nguồn ảnh": "사진 출처",
  "Ảnh tư liệu năm 2013.": "2013년 자료 사진."
});
  Object.assign(S["ja"] || (S["ja"] = {}), {
  "Ba góc ảnh, bảy điểm dừng": "3つの写真の視点、7つの立ち寄り先",
  "Ba góc ảnh thực tế của Vũng Tàu. Bảy địa danh có ghim; chín địa danh còn lại có thể mở từ danh sách.": "ブンタウの実際の写真3枚です。7か所にピンがあり、残る9か所は一覧から開けます。",
  "Nhóm này chưa có địa danh được định vị trên ảnh. Chọn địa danh trong danh sách để xem chi tiết.": "このグループには写真上で位置を確認した場所がまだありません。一覧から場所を選んで詳細をご覧ください。",
  "Xem trong danh mục Đà Lạt →": "ダラットの一覧で見る →",
  "Nguồn ảnh": "写真の出典",
  "Ảnh tư liệu năm 2013.": "2013年の資料写真。"
});
})();

/* Reviewed missing UI labels from full-site i18n audit, 21/12. */
(() => {
  const extras = {
  "en": {
    "Thêm một ngày vào lịch": "Add a day to the itinerary",
    "Thêm điểm dừng để Dạo Việt gợi ý khu vực tìm theo cụm điểm; hiện chưa có lựa chọn lưu trú nào được xác minh.": "Add stops to get area suggestions based on their location; no accommodation options have been verified yet.",
    "Chọn điểm tham chiếu hoặc cụm điểm để tìm nơi lưu trú": "Choose a reference stop or cluster to search for accommodation",
    "Chọn A → B từ các điểm trong ngày; có thể thêm điểm dừng và kéo-thả để đổi thứ tự.": "Choose A → B from the day's stops. Add stops and drag to reorder them.",
    "Chọn điểm đi…": "Choose starting point…",
    "Chọn điểm đến…": "Choose destination…",
    "Thêm ít nhất hai điểm vào ngày này để chọn A và B.": "Add at least two stops to this day to select A and B.",
    "Chưa có địa danh yêu thích. Lưu từ trang địa danh; danh sách đã lưu sẽ không bị thay đổi.": "No favorite places yet. Save places from their pages; your saved list will not be changed.",
    "Bản đồ chưa tải. Ghim trên bản đồ là vị trí tham khảo; có thể dùng ước tính đường chim bay sơ bộ, không xác nhận lối vào, đường bộ hoặc thời gian.": "The map has not loaded. Source-backed pins are reference locations; straight-line estimates are approximate and do not confirm entrances, routes or travel times.",
    "Chưa có điểm dừng nào có giá vé cấu trúc đã đối chiếu nguồn. Không có khoản nào được tự tính.": "No stop has structured ticket prices verified against a source. No amounts have been calculated automatically.",
    "Chưa có vé đủ căn cứ trong hành trình hiện tại.": "No tickets with sufficient supporting information in this itinerary yet.",
    "Chọn một phương án vé": "Choose a ticket option",
    "Thêm ước tính riêng vào dự toán": "Add a custom estimate to the budget",
    "Ảnh mở đầu Đà Lạt:": "Da Lat opening photo:",
    "Ảnh mở đầu Vũng Tàu:": "Vung Tau opening photo:",
    "Ảnh mở đầu và hai chương:": "Opening and two destination chapter photos:",
    "Chỉnh sửa: Ảnh đã tối ưu kích thước.": "Editing: image dimensions optimized.",
    "Chọn một hoặc nhiều sở thích": "Choose one or more interests"
  },
  "ja": {
    "Thêm một ngày vào lịch": "日程に1日追加",
    "Thêm điểm dừng để Dạo Việt gợi ý khu vực tìm theo cụm điểm; hiện chưa có lựa chọn lưu trú nào được xác minh.": "立ち寄り先を追加すると周辺の滞在エリアを提案します。確認済みの宿泊施設はまだありません。",
    "Chọn điểm tham chiếu hoặc cụm điểm để tìm nơi lưu trú": "宿泊先を探す基準地点または地点のまとまりを選択",
    "Chọn A → B từ các điểm trong ngày; có thể thêm điểm dừng và kéo-thả để đổi thứ tự.": "その日の立ち寄り先から A → B を選びます。地点を追加し、ドラッグして並べ替えられます。",
    "Chọn điểm đi…": "出発地点を選択…",
    "Chọn điểm đến…": "到着地点を選択…",
    "Thêm ít nhất hai điểm vào ngày này để chọn A và B.": "A と B を選ぶには、この日に少なくとも2地点を追加してください。",
    "Chưa có địa danh yêu thích. Lưu từ trang địa danh; danh sách đã lưu sẽ không bị thay đổi.": "お気に入りの地点はまだありません。各地点ページから保存できます。保存済みリストは変更されません。",
    "Bản đồ chưa tải. Ghim trên bản đồ là vị trí tham khảo; có thể dùng ước tính đường chim bay sơ bộ, không xác nhận lối vào, đường bộ hoặc thời gian.": "地図が読み込まれていません。出典のあるピンは参考位置です。直線距離は概算であり、入口・道路・所要時間を確認するものではありません。",
    "Chưa có điểm dừng nào có giá vé cấu trúc đã đối chiếu nguồn. Không có khoản nào được tự tính.": "出典を確認した構造化チケット料金のある地点はまだありません。金額は自動計算されていません。",
    "Chưa có vé đủ căn cứ trong hành trình hiện tại.": "現在の日程に十分な根拠のあるチケット情報はまだありません。",
    "Chọn một phương án vé": "チケットの選択肢を選ぶ",
    "Thêm ước tính riêng vào dự toán": "予算に独自の見積もりを追加",
    "Ảnh mở đầu Đà Lạt:": "ダラットの冒頭写真：",
    "Ảnh mở đầu Vũng Tàu:": "ブンタウの冒頭写真：",
    "Ảnh mở đầu và hai chương:": "冒頭と2つの地域紹介の写真：",
    "Chỉnh sửa: Ảnh đã tối ưu kích thước.": "編集：画像サイズを最適化。",
    "Chọn một hoặc nhiều sở thích": "興味のある項目を1つ以上選択"
  },
  "ko": {
    "Thêm một ngày vào lịch": "일정에 하루 추가",
    "Thêm điểm dừng để Dạo Việt gợi ý khu vực tìm theo cụm điểm; hiện chưa có lựa chọn lưu trú nào được xác minh.": "방문지를 추가하면 위치에 따라 숙박 지역을 제안합니다. 아직 확인된 숙소는 없습니다.",
    "Chọn điểm tham chiếu hoặc cụm điểm để tìm nơi lưu trú": "숙소를 검색할 기준 방문지 또는 방문지 그룹을 선택하세요",
    "Chọn A → B từ các điểm trong ngày; có thể thêm điểm dừng và kéo-thả để đổi thứ tự.": "하루 방문지에서 A → B를 선택하세요. 방문지를 추가하고 끌어서 순서를 변경할 수 있습니다.",
    "Chọn điểm đi…": "출발지 선택…",
    "Chọn điểm đến…": "도착지 선택…",
    "Thêm ít nhất hai điểm vào ngày này để chọn A và B.": "A와 B를 선택하려면 이 날에 방문지를 두 곳 이상 추가하세요.",
    "Chưa có địa danh yêu thích. Lưu từ trang địa danh; danh sách đã lưu sẽ không bị thay đổi.": "아직 즐겨찾는 장소가 없습니다. 장소 페이지에서 저장하세요. 저장된 목록은 변경되지 않습니다.",
    "Bản đồ chưa tải. Ghim trên bản đồ là vị trí tham khảo; có thể dùng ước tính đường chim bay sơ bộ, không xác nhận lối vào, đường bộ hoặc thời gian.": "지도가 로드되지 않았습니다. 출처가 있는 핀은 참고 위치입니다. 직선거리는 대략적인 추정치이며 입구, 도로 또는 소요 시간을 확인하지 않습니다.",
    "Chưa có điểm dừng nào có giá vé cấu trúc đã đối chiếu nguồn. Không có khoản nào được tự tính.": "출처를 확인한 구조화된 입장료가 있는 방문지가 없습니다. 자동 계산된 금액은 없습니다.",
    "Chưa có vé đủ căn cứ trong hành trình hiện tại.": "현재 일정에 근거가 충분한 입장권 정보가 없습니다.",
    "Chọn một phương án vé": "입장권 옵션 선택",
    "Thêm ước tính riêng vào dự toán": "예산에 직접 추정 비용 추가",
    "Ảnh mở đầu Đà Lạt:": "달랏 첫 사진:",
    "Ảnh mở đầu Vũng Tàu:": "붕따우 첫 사진:",
    "Ảnh mở đầu và hai chương:": "첫 사진 및 두 지역 소개 사진:",
    "Chỉnh sửa: Ảnh đã tối ưu kích thước.": "편집: 이미지 크기 최적화.",
    "Chọn một hoặc nhiều sở thích": "관심사를 하나 이상 선택하세요"
  },
  "zh-Hans": {
    "Thêm một ngày vào lịch": "添加一天行程",
    "Thêm điểm dừng để Dạo Việt gợi ý khu vực tìm theo cụm điểm; hiện chưa có lựa chọn lưu trú nào được xác minh.": "添加停留点后可按地点分布推荐住宿区域；目前尚无经核实的住宿选项。",
    "Chọn điểm tham chiếu hoặc cụm điểm để tìm nơi lưu trú": "选择参考地点或地点群以查找住宿",
    "Chọn A → B từ các điểm trong ngày; có thể thêm điểm dừng và kéo-thả để đổi thứ tự.": "从当天停留点中选择 A → B，可添加地点并拖动调整顺序。",
    "Chọn điểm đi…": "选择出发点…",
    "Chọn điểm đến…": "选择目的地…",
    "Thêm ít nhất hai điểm vào ngày này để chọn A và B.": "至少添加两个当天停留点，才能选择 A 和 B。",
    "Chưa có địa danh yêu thích. Lưu từ trang địa danh; danh sách đã lưu sẽ không bị thay đổi.": "暂无收藏地点。请在地点页面收藏；已保存列表不会被更改。",
    "Bản đồ chưa tải. Ghim trên bản đồ là vị trí tham khảo; có thể dùng ước tính đường chim bay sơ bộ, không xác nhận lối vào, đường bộ hoặc thời gian.": "地图尚未加载。有来源的图钉仅供位置参考；直线距离为初步估算，不确认入口、道路或耗时。",
    "Chưa có điểm dừng nào có giá vé cấu trúc đã đối chiếu nguồn. Không có khoản nào được tự tính.": "暂无已与来源核对的结构化票价地点。未自动计算任何费用。",
    "Chưa có vé đủ căn cứ trong hành trình hiện tại.": "当前行程中暂无依据充分的门票信息。",
    "Chọn một phương án vé": "选择门票方案",
    "Thêm ước tính riêng vào dự toán": "将自定义估算加入预算",
    "Ảnh mở đầu Đà Lạt:": "大叻开场照片：",
    "Ảnh mở đầu Vũng Tàu:": "头顿开场照片：",
    "Ảnh mở đầu và hai chương:": "开场及两个地区章节照片：",
    "Chỉnh sửa: Ảnh đã tối ưu kích thước.": "编辑：已优化图片尺寸。",
    "Chọn một hoặc nhiều sở thích": "选择一个或多个兴趣"
  }
};
  const strings = window.DV_I18N_STRINGS?.strings;
  if (!strings) return;
  Object.entries(extras).forEach(([lang, labels]) => Object.assign(strings[lang], labels));
})();

/* Planner generated-state controls and semantic heading. */
(() => { const strings = window.DV_I18N_STRINGS?.strings; if (!strings) return; const extra = {
  "en": {
    "__planner_heading__": "Plan your <em>trip</em>",
    "Công cụ lập kế hoạch chuyến đi": "Trip planning tool",
    "Ba bước lên kế hoạch": "Three planning steps",
    "Giảm một ngày": "Remove a day",
    "Tăng một ngày": "Add a day",
    "Chọn cách lập lịch": "Choose planning mode",
    "Tạo lại lịch gợi ý": "Regenerate suggested itinerary",
    "Chuyển sang tự xếp": "Switch to manual planning",
    "Đang dùng gợi ý Dạo Việt. Mọi điểm vẫn có thể thêm, bỏ, thay hoặc kéo để xếp lại. Thay đổi sở thích, nhịp hay ngân sách không tự xếp lại; bấm làm mới nếu muốn áp dụng.": "Using Dạo Việt suggestions. Add, remove, replace or drag stops to reorder. Changing interests, pace or budget does not rearrange the itinerary automatically; refresh to apply changes.",
    "Chọn ngày trong lịch trình": "Choose itinerary day",
    "Ước tính thời gian và cảnh báo trong ngày": "Estimated time and daily warnings",
    "Chưa có cảnh báo từ các heuristic này; vẫn cần kiểm tra giờ mở cửa và đường thực tế.": "No warnings from these estimates; check actual opening hours and routes anyway.",
    "Điểm dừng, có thể kéo để sắp xếp": "Stops, drag to reorder",
    "Địa hình, chuẩn bị, an toàn & phí": "Terrain, preparation, safety & fees",
    "Tìm điểm trên Maps ↗": "Find place on Maps ↗",
    "Mở chặng này ↗": "Open this route ↗",
    "Chia sẻ và xuất hành trình": "Share and export itinerary",
    "Thêm địa danh, tìm trên bản đồ": "Add places, find on map",
    "Lưu kế hoạch và dự toán": "Save plan and budget",
    "Quyền riêng tư": "Privacy",
    "Dạo Việt — về trang chủ": "Dạo Việt — home"
  },
  "ja": {
    "__planner_heading__": "<em>旅行</em>を計画する",
    "Công cụ lập kế hoạch chuyến đi": "旅行計画ツール",
    "Ba bước lên kế hoạch": "計画の3ステップ",
    "Giảm một ngày": "1日減らす",
    "Tăng một ngày": "1日増やす",
    "Chọn cách lập lịch": "計画方法を選択",
    "Tạo lại lịch gợi ý": "提案日程を再作成",
    "Chuyển sang tự xếp": "手動計画に切り替える",
    "Đang dùng gợi ý Dạo Việt. Mọi điểm vẫn có thể thêm, bỏ, thay hoặc kéo để xếp lại. Thay đổi sở thích, nhịp hay ngân sách không tự xếp lại; bấm làm mới nếu muốn áp dụng.": "Dạo Việt の提案を使用中です。地点の追加・削除・置換・ドラッグによる並べ替えができます。興味、ペース、予算を変更しても自動で再配置されません。反映するには更新してください。",
    "Chọn ngày trong lịch trình": "日程の日を選択",
    "Ước tính thời gian và cảnh báo trong ngày": "所要時間の目安と当日の注意事項",
    "Chưa có cảnh báo từ các heuristic này; vẫn cần kiểm tra giờ mở cửa và đường thực tế.": "この簡易チェックによる警告はありません。実際の営業時間と経路は確認してください。",
    "Điểm dừng, có thể kéo để sắp xếp": "立ち寄り先、ドラッグで並べ替え",
    "Địa hình, chuẩn bị, an toàn & phí": "地形・準備・安全・料金",
    "Tìm điểm trên Maps ↗": "地図で地点を探す ↗",
    "Mở chặng này ↗": "この区間を開く ↗",
    "Chia sẻ và xuất hành trình": "旅程の共有とエクスポート",
    "Thêm địa danh, tìm trên bản đồ": "地点追加と地図検索",
    "Lưu kế hoạch và dự toán": "計画と予算の保存",
    "Quyền riêng tư": "プライバシー",
    "Dạo Việt — về trang chủ": "Dạo Việt — ホーム"
  },
  "ko": {
    "__planner_heading__": "<em>여행</em> 계획하기",
    "Công cụ lập kế hoạch chuyến đi": "여행 계획 도구",
    "Ba bước lên kế hoạch": "계획의 3단계",
    "Giảm một ngày": "하루 줄이기",
    "Tăng một ngày": "하루 늘리기",
    "Chọn cách lập lịch": "일정 작성 방식 선택",
    "Tạo lại lịch gợi ý": "추천 일정 다시 만들기",
    "Chuyển sang tự xếp": "직접 일정 작성으로 전환",
    "Đang dùng gợi ý Dạo Việt. Mọi điểm vẫn có thể thêm, bỏ, thay hoặc kéo để xếp lại. Thay đổi sở thích, nhịp hay ngân sách không tự xếp lại; bấm làm mới nếu muốn áp dụng.": "Dạo Việt 추천 일정을 사용 중입니다. 방문지를 추가, 삭제, 교체하거나 끌어서 순서를 바꿀 수 있습니다. 관심사, 속도, 예산 변경은 자동으로 일정을 재배치하지 않습니다. 적용하려면 새로 고치세요.",
    "Chọn ngày trong lịch trình": "일정 날짜 선택",
    "Ước tính thời gian và cảnh báo trong ngày": "예상 시간 및 당일 주의사항",
    "Chưa có cảnh báo từ các heuristic này; vẫn cần kiểm tra giờ mở cửa và đường thực tế.": "이 추정 기준에서 경고는 없지만 실제 영업시간과 경로를 확인하세요.",
    "Điểm dừng, có thể kéo để sắp xếp": "방문지, 끌어서 순서 변경",
    "Địa hình, chuẩn bị, an toàn & phí": "지형, 준비, 안전 및 비용",
    "Tìm điểm trên Maps ↗": "지도에서 장소 찾기 ↗",
    "Mở chặng này ↗": "이 구간 열기 ↗",
    "Chia sẻ và xuất hành trình": "일정 공유 및 내보내기",
    "Thêm địa danh, tìm trên bản đồ": "장소 추가 및 지도 검색",
    "Lưu kế hoạch và dự toán": "계획 및 예산 저장",
    "Quyền riêng tư": "개인정보 보호",
    "Dạo Việt — về trang chủ": "Dạo Việt — 홈"
  },
  "zh-Hans": {
    "__planner_heading__": "规划<em>行程</em>",
    "Công cụ lập kế hoạch chuyến đi": "行程规划工具",
    "Ba bước lên kế hoạch": "规划的三个步骤",
    "Giảm một ngày": "减少一天",
    "Tăng một ngày": "增加一天",
    "Chọn cách lập lịch": "选择规划方式",
    "Tạo lại lịch gợi ý": "重新生成推荐行程",
    "Chuyển sang tự xếp": "切换到手动规划",
    "Đang dùng gợi ý Dạo Việt. Mọi điểm vẫn có thể thêm, bỏ, thay hoặc kéo để xếp lại. Thay đổi sở thích, nhịp hay ngân sách không tự xếp lại; bấm làm mới nếu muốn áp dụng.": "正在使用 Dạo Việt 推荐。可添加、删除、替换或拖动地点。兴趣、节奏或预算更改不会自动重排行程；如需应用请刷新。",
    "Chọn ngày trong lịch trình": "选择行程日期",
    "Ước tính thời gian và cảnh báo trong ngày": "预计时间与当日提醒",
    "Chưa có cảnh báo từ các heuristic này; vẫn cần kiểm tra giờ mở cửa và đường thực tế.": "这些估算规则未产生提醒；仍需核实实际开放时间与路线。",
    "Điểm dừng, có thể kéo để sắp xếp": "停留点，可拖动排序",
    "Địa hình, chuẩn bị, an toàn & phí": "地形、准备、安全与费用",
    "Tìm điểm trên Maps ↗": "在地图上查找地点 ↗",
    "Mở chặng này ↗": "打开此路线 ↗",
    "Chia sẻ và xuất hành trình": "分享与导出行程",
    "Thêm địa danh, tìm trên bản đồ": "添加地点、在地图查找",
    "Lưu kế hoạch và dự toán": "保存计划和预算",
    "Quyền riêng tư": "隐私",
    "Dạo Việt — về trang chủ": "Dạo Việt — 首页"
  }
}; Object.entries(extra).forEach(([lang, labels]) => Object.assign(strings[lang], labels)); })();

/* Đợt 8 — nhãn sinh động của khối gợi ý sở thích và bảng yêu thích ở trang chủ.
 * Cùng quy ước: khoá là câu tiếng Việt gốc do JavaScript ghi vào DOM. */
(() => {
  const base = window.DV_I18N_STRINGS;
  if (!base || !base.strings) return;
  const add = {
  "en": {
    "Ảnh:": "Photo:",
    "Đã lưu trên trình duyệt này.": "Saved in this browser.",
    "Đã khôi phục lựa chọn.": "Your choices were restored.",
    "Lựa chọn sẽ được lưu trên trình duyệt này khi bạn thay đổi.": "Your choices are saved in this browser as soon as you change them.",
    "Trình duyệt đang chặn lưu trữ; lựa chọn chỉ được giữ tạm trong phiên này.": "This browser is blocking storage; your choices last only for this session.",
    "Trình duyệt đang chặn lưu trữ; thay đổi chỉ được giữ tạm trong phiên này.": "This browser is blocking storage; changes last only for this session.",
    "Đã bỏ địa danh cũ không còn trong dữ liệu.": "Removed an old place that is no longer in the data.",
    "Đang mở danh sách địa danh…": "Loading the place list…",
    "Chưa tải được danh sách địa danh. Lựa chọn của bạn vẫn còn; hãy thử tải lại.": "Could not load the place list. Your choices are still here; try loading again.",
    "Thử tải lại": "Try loading again",
    "Đang mở danh sách yêu thích…": "Opening your favorites…",
    "Chưa tải được danh sách yêu thích. Hãy thử lại.": "Could not load your favorites. Please try again.",
    "Bạn chưa lưu địa danh nào. Hãy chọn “Lưu yêu thích” trên một thẻ gợi ý; mở chi tiết không tự lưu địa danh.": "You have not saved any place yet. Choose “Save to favorites” on a suggestion card; opening details does not save a place.",
    "Đã lưu yêu thích.": "Saved to favorites.",
    "Đã bỏ lưu yêu thích.": "Removed from favorites.",
    "Danh sách yêu thích đã được đồng bộ.": "Your favorites list is in sync.",
    "Đã xóa sở thích; vùng đất và yêu thích được giữ.": "Interests cleared; your destination and favorites are kept.",
    "Đã xóa sở thích.": "Interests cleared.",
    "Đã đặt lại bộ lọc; danh sách yêu thích không bị xóa.": "Filters reset; your favorites list is left untouched.",
    "Đã đặt lại bộ lọc.": "Filters reset.",
    "Chưa chọn sở thích. Hãy chọn một hoặc nhiều mục rồi xem gợi ý; yêu thích đã lưu vẫn được giữ riêng.": "No interests selected yet. Pick one or more, then view suggestions; saved favorites stay separate.",
    "Điểm dừng được gắn với những sở thích bạn đã chọn.": "A stop that is linked to the interests you picked."
  },
  "zh-Hans": {
    "Ảnh:": "照片：",
    "Đã lưu trên trình duyệt này.": "已保存在此浏览器。",
    "Đã khôi phục lựa chọn.": "已恢复您的选择。",
    "Lựa chọn sẽ được lưu trên trình duyệt này khi bạn thay đổi.": "您一更改，选择就会保存在此浏览器中。",
    "Trình duyệt đang chặn lưu trữ; lựa chọn chỉ được giữ tạm trong phiên này.": "浏览器正在阻止存储；选择仅在本会话中暂时保留。",
    "Trình duyệt đang chặn lưu trữ; thay đổi chỉ được giữ tạm trong phiên này.": "浏览器正在阻止存储；更改仅在本会话中暂时保留。",
    "Đã bỏ địa danh cũ không còn trong dữ liệu.": "已移除数据中不再存在的旧地点。",
    "Đang mở danh sách địa danh…": "正在加载地点列表…",
    "Chưa tải được danh sách địa danh. Lựa chọn của bạn vẫn còn; hãy thử tải lại.": "无法加载地点列表。您的选择仍然保留，请尝试重新加载。",
    "Thử tải lại": "重试加载",
    "Đang mở danh sách yêu thích…": "正在打开收藏列表…",
    "Chưa tải được danh sách yêu thích. Hãy thử lại.": "无法加载收藏列表，请重试。",
    "Bạn chưa lưu địa danh nào. Hãy chọn “Lưu yêu thích” trên một thẻ gợi ý; mở chi tiết không tự lưu địa danh.": "您还没有收藏任何地点。请在推荐卡片上选择“收藏”；打开详情不会自动收藏。",
    "Đã lưu yêu thích.": "已加入收藏。",
    "Đã bỏ lưu yêu thích.": "已取消收藏。",
    "Danh sách yêu thích đã được đồng bộ.": "收藏列表已同步。",
    "Đã xóa sở thích; vùng đất và yêu thích được giữ.": "已清除兴趣；目的地与收藏保持不变。",
    "Đã xóa sở thích.": "已清除兴趣。",
    "Đã đặt lại bộ lọc; danh sách yêu thích không bị xóa.": "已重置筛选；收藏列表未被删除。",
    "Đã đặt lại bộ lọc.": "已重置筛选。",
    "Chưa chọn sở thích. Hãy chọn một hoặc nhiều mục rồi xem gợi ý; yêu thích đã lưu vẫn được giữ riêng.": "尚未选择兴趣。请选一个或多个兴趣再查看推荐；已收藏的地点仍单独保留。",
    "Điểm dừng được gắn với những sở thích bạn đã chọn.": "这个停留点与您选择的兴趣相关。"
  },
  "ko": {
    "Ảnh:": "사진:",
    "Đã lưu trên trình duyệt này.": "이 브라우저에 저장되었습니다.",
    "Đã khôi phục lựa chọn.": "선택을 복원했습니다.",
    "Lựa chọn sẽ được lưu trên trình duyệt này khi bạn thay đổi.": "변경하는 즉시 이 브라우저에 선택이 저장됩니다.",
    "Trình duyệt đang chặn lưu trữ; lựa chọn chỉ được giữ tạm trong phiên này.": "브라우저가 저장을 차단하고 있어 선택은 이번 세션에서만 유지됩니다.",
    "Trình duyệt đang chặn lưu trữ; thay đổi chỉ được giữ tạm trong phiên này.": "브라우저가 저장을 차단하고 있어 변경 사항은 이번 세션에서만 유지됩니다.",
    "Đã bỏ địa danh cũ không còn trong dữ liệu.": "데이터에 더 이상 없는 이전 장소를 삭제했습니다.",
    "Đang mở danh sách địa danh…": "장소 목록을 불러오는 중…",
    "Chưa tải được danh sách địa danh. Lựa chọn của bạn vẫn còn; hãy thử tải lại.": "장소 목록을 불러오지 못했습니다. 선택은 그대로 있으니 다시 불러와 주세요.",
    "Thử tải lại": "다시 불러오기",
    "Đang mở danh sách yêu thích…": "즐겨찾기 목록을 여는 중…",
    "Chưa tải được danh sách yêu thích. Hãy thử lại.": "즐겨찾기 목록을 불러오지 못했습니다. 다시 시도해 주세요.",
    "Bạn chưa lưu địa danh nào. Hãy chọn “Lưu yêu thích” trên một thẻ gợi ý; mở chi tiết không tự lưu địa danh.": "아직 저장한 장소가 없습니다. 추천 카드에서 “즐겨찾기 저장”을 선택하세요. 상세를 열어도 자동 저장되지 않습니다.",
    "Đã lưu yêu thích.": "즐겨찾기에 저장했습니다.",
    "Đã bỏ lưu yêu thích.": "즐겨찾기에서 삭제했습니다.",
    "Danh sách yêu thích đã được đồng bộ.": "즐겨찾기 목록이 동기화되었습니다.",
    "Đã xóa sở thích; vùng đất và yêu thích được giữ.": "관심사를 지웠습니다. 지역과 즐겨찾기는 그대로 유지됩니다.",
    "Đã xóa sở thích.": "관심사를 지웠습니다.",
    "Đã đặt lại bộ lọc; danh sách yêu thích không bị xóa.": "필터를 초기화했습니다. 즐겨찾기 목록은 삭제되지 않았습니다.",
    "Đã đặt lại bộ lọc.": "필터를 초기화했습니다.",
    "Chưa chọn sở thích. Hãy chọn một hoặc nhiều mục rồi xem gợi ý; yêu thích đã lưu vẫn được giữ riêng.": "아직 선택한 관심사가 없습니다. 하나 이상 고른 뒤 추천을 확인하세요. 저장한 즐겨찾기는 따로 유지됩니다.",
    "Điểm dừng được gắn với những sở thích bạn đã chọn.": "선택한 관심사와 연결된 장소입니다."
  },
  "ja": {
    "Ảnh:": "写真:",
    "Đã lưu trên trình duyệt này.": "このブラウザに保存されています。",
    "Đã khôi phục lựa chọn.": "選択を復元しました。",
    "Lựa chọn sẽ được lưu trên trình duyệt này khi bạn thay đổi.": "変更すると、その選択はこのブラウザに保存されます。",
    "Trình duyệt đang chặn lưu trữ; lựa chọn chỉ được giữ tạm trong phiên này.": "ブラウザが保存をブロックしているため、選択はこのセッション内だけ保持されます。",
    "Trình duyệt đang chặn lưu trữ; thay đổi chỉ được giữ tạm trong phiên này.": "ブラウザが保存をブロックしているため、変更はこのセッション内だけ保持されます。",
    "Đã bỏ địa danh cũ không còn trong dữ liệu.": "データに存在しなくなった古い場所を削除しました。",
    "Đang mở danh sách địa danh…": "場所の一覧を読み込んでいます…",
    "Chưa tải được danh sách địa danh. Lựa chọn của bạn vẫn còn; hãy thử tải lại.": "場所の一覧を読み込めませんでした。選択は残っています。もう一度読み込んでください。",
    "Thử tải lại": "もう一度読み込む",
    "Đang mở danh sách yêu thích…": "お気に入りを開いています…",
    "Chưa tải được danh sách yêu thích. Hãy thử lại.": "お気に入りを読み込めませんでした。もう一度お試しください。",
    "Bạn chưa lưu địa danh nào. Hãy chọn “Lưu yêu thích” trên một thẻ gợi ý; mở chi tiết không tự lưu địa danh.": "まだ保存した場所はありません。おすすめカードの「お気に入りに保存」を選んでください。詳細を開いても自動保存はされません。",
    "Đã lưu yêu thích.": "お気に入りに保存しました。",
    "Đã bỏ lưu yêu thích.": "お気に入りから削除しました。",
    "Danh sách yêu thích đã được đồng bộ.": "お気に入り一覧を同期しました。",
    "Đã xóa sở thích; vùng đất và yêu thích được giữ.": "興味を消しました。地域とお気に入りはそのまま残ります。",
    "Đã xóa sở thích.": "興味を消しました。",
    "Đã đặt lại bộ lọc; danh sách yêu thích không bị xóa.": "絞り込みを初期化しました。お気に入り一覧は削除されていません。",
    "Đã đặt lại bộ lọc.": "絞り込みを初期化しました。",
    "Chưa chọn sở thích. Hãy chọn một hoặc nhiều mục rồi xem gợi ý; yêu thích đã lưu vẫn được giữ riêng.": "興味がまだ選ばれていません。1つ以上選んでからおすすめを見てください。保存済みのお気に入りは別に残ります。",
    "Điểm dừng được gắn với những sở thích bạn đã chọn.": "選んだ興味に関わる立ち寄り先です。"
  }
  };
  for (const code of Object.keys(add)) {
    if (!base.strings[code]) base.strings[code] = {};
    Object.assign(base.strings[code], add[code]);
  }
})();

/* Each row uses the same language order. Keep the original wording as the lookup key. */
(() => {
  const strings = window.DV_I18N_STRINGS?.strings;
  if (!strings) return;
  const labels = {
    "Điểm và thứ tự do bạn tự xếp. Dạo Việt không xác minh giờ mở cửa, giá, pin hoặc tuyến đường.": ["Your itinerary. Check opening hours, prices, map locations and routes before leaving.", "ご自身の旅程です。出発前に営業時間、料金、地図上の位置、経路をご確認ください。", "직접 정한 일정입니다. 출발 전 운영 시간, 요금, 위치와 경로를 확인하세요.", "行程由您安排，出发前请确认开放时间、价格、位置和路线。"],
    "Lưu ý": ["Note", "注意", "참고", "注意"],
    "Thông tin mới được đối chiếu một phần.": ["Only part of this information has been checked.", "一部の情報のみ確認済みです。", "정보의 일부만 확인되었습니다.", "仅核对了部分信息。"],
    "Cộng đúng hai vé riêng: vé tham quan Thác 1 và xe trượt khứ hồi. Dalattourist ghi xe trượt chưa gồm vé tham quan.": ["Dalattourist lists Falls 1 admission separately from the return coaster ride. Both are counted here.", "Dalattouristでは第1滝の入場券とコースター往復券は別料金です。ここでは両方を加算します。", "Dalattourist에서 제1폭포 입장권과 코스터 왕복권은 별도입니다. 두 요금을 합산합니다.", "据 Dalattourist，一号瀑布门票与往返滑车分开计费，此处已相加。"],
    "Cộng đúng hai vé riêng: vé tham quan Thác 1 và xe trượt một chiều. Dalattourist ghi xe trượt chưa gồm vé tham quan.": ["Dalattourist lists Falls 1 admission separately from the one-way coaster ride. Both are counted here.", "Dalattouristでは第1滝の入場券とコースター片道券は別料金です。ここでは両方を加算します。", "Dalattourist에서 제1폭포 입장권과 코스터 편도권은 별도입니다. 두 요금을 합산합니다.", "据 Dalattourist，一号瀑布门票与单程滑车分开计费，此处已相加。"],
    "Cập nhật ước tính riêng": ["Update estimate", "見積もりを更新", "예상 금액 수정", "更新估算"],
    "Cần ít nhất một khách có hạng giá và số người phải là số nguyên từ 0 đến 20.": ["Select a fare for at least one visitor. Enter whole numbers from 0 to 20.", "最低1名の料金区分を選び、0～20の整数を入力してください。", "최소 1명의 요금을 선택하고 0~20의 정수를 입력하세요.", "至少选择一名游客的票种，人数需为0至20的整数。"],
    "Vé xe trượt Thác 3 khứ hồi; Dalattourist ghi giá đã bao gồm vé tham quan. Không cộng thêm vé Thác 1.": ["Dalattourist includes admission in the Falls 3 return coaster fare. Do not add Falls 1 admission.", "Dalattouristの第3滝コースター往復券は入場料込みです。第1滝の入場券は加算しません。", "Dalattourist의 제3폭포 왕복 코스터 요금은 입장료를 포함합니다. 제1폭포 입장료를 더하지 마세요.", "据 Dalattourist，三号瀑布往返滑车票含门票，无需再加一号瀑布门票。"],
    "Vé tham quan khu vực Thác 1; không gồm xe trượt.": ["Falls 1 admission excludes the coaster.", "第1滝の入場料にコースターは含まれません。", "제1폭포 입장권에 코스터는 포함되지 않습니다.", "一号瀑布门票不含滑车。"],
    "Thác 3 · xe trượt khứ hồi (đã gồm vé tham quan)": ["Falls 3 · Return coaster (admission included)", "第3滝 · コースター往復（入場料込み）", "제3폭포 · 코스터 왕복(입장료 포함)", "三号瀑布 · 往返滑车（含门票）"],
    "Thác 1 · xe trượt khứ hồi + vé tham quan": ["Falls 1 · Return coaster + admission", "第1滝 · コースター往復＋入場券", "제1폭포 · 코스터 왕복 + 입장권", "一号瀑布 · 往返滑车和门票"],
    "Thác 1 · xe trượt một chiều + vé tham quan": ["Falls 1 · One-way coaster + admission", "第1滝 · コースター片道＋入場券", "제1폭포 · 코스터 편도 + 입장권", "一号瀑布 · 单程滑车和门票"],
    "Thác 1 · vé tham quan": ["Falls 1 · Admission", "第1滝 · 入場券", "제1폭포 · 입장권", "一号瀑布 · 门票"],
    "Ngày này có điểm ở nhiều vùng; cần tự kiểm tra chặng liên vùng, không có thời gian di chuyển được tính.": ["This day spans several regions. Check connections and allow extra travel time.", "複数の地域にまたがるため、別途移動手段と所要時間をご確認ください。", "여러 지역을 방문하는 날입니다. 교통편과 이동 시간을 별도로 확인하세요.", "当天跨地区，请另行确认交通方式并预留时间。"],
    "An toàn / thời tiết": ["Safety and weather", "安全と天気", "안전 및 날씨", "安全和天气"],
    "Địa hình / tiếp cận": ["Terrain and access", "地形とアクセス", "지형 및 접근성", "地形与通行"],
    "Quy định / phí": ["Rules and fees", "規則・料金", "규정 및 요금", "规定和费用"],
    "Thông tin thực tế trong danh mục": ["Visitor information", "見学案内", "방문 안내", "参观信息"],
    "Chưa có cảnh báo từ lịch hiện tại; vẫn cần kiểm tra giờ mở cửa và đường thực tế.": ["No issues flagged. Check opening hours and routes before leaving.", "現在の警告はありません。出発前に営業時間と経路をご確認ください。", "현재 경고가 없습니다. 출발 전 운영 시간과 경로를 확인하세요.", "暂无提醒。出发前请核实开放时间和路线。"],
    "Cao": ["Strenuous", "きつめ", "힘듦", "费力"],
    "Nhẹ đến vừa": ["Easy to moderate", "軽めから中程度", "가벼움~보통", "轻松至中等"],
    "Vừa đến cao": ["Moderate to strenuous", "中程度からきつめ", "보통~힘듦", "中等至费力"],
    "Ban ngày theo lịch vận hành; kiểm tra giờ và điều kiện từng trò trước khi vào": ["Daytime during operating hours. Check each ride’s hours and requirements", "日中の営業時間内。入場前に各施設の時間と利用条件を確認", "낮 영업시간에 각 시설의 이용 시간과 조건 확인", "白天营业时段内，入场前查看各项目时间和要求"],
    "Buổi sáng khi quầy còn hàng; hỏi giá theo cân và phí chế biến tại sạp": ["Morning while supplies last. Ask about price per kilo and preparation fees", "品物がある午前中。キロ単価と調理代を店で確認", "물건이 남아 있는 오전에 킬로당 가격과 조리비 문의", "上午趁有货时前往，向摊主询问每公斤价格和加工费"],
    "Chỉ đi khi thuỷ triều và đơn vị vận chuyển cho phép; không mặc định trong lịch": ["Only if tides and the operator permit. Leave off the default itinerary", "潮位と運航の許可を確認できた場合のみ。標準日程には含めない", "물때와 운항사 허가 확인 후에만 방문. 기본 일정에서 제외", "仅在潮汐条件和运营方允许时前往，默认不安排"],
    "Ban ngày; hỏi giờ phà và đơn vị đón khách trước khi ra đảo": ["Daytime. Confirm ferry times and visitor arrangements before crossing", "日中。渡航前にフェリーの時間と受入先を確認", "낮에 섬으로 가기 전 배 시간과 방문처 확인", "白天，上岛前确认渡轮时间和接待方"],
    "Ban ngày, sau khi kiểm tra giờ mở cửa của bảo tàng": ["Daytime after checking museum hours", "開館時間を確認して日中に", "박물관 개관 시간 확인 후 낮에 방문", "先查博物馆开放时间，白天前往"],
    "Ngoài giờ lễ; giữ yên tĩnh trong khuôn viên chùa": ["Outside ceremonies. Keep quiet in the temple grounds", "法要の時間を避け、境内では静かに", "법회 시간을 피해 경내에서 정숙 유지", "避开法会，在寺内保持安静"],
    "Buổi sáng sớm; kiểm tra giờ mở cổng khu du lịch trước": ["Early morning. Check gate opening times first", "早朝。事前に開門時間を確認", "이른 아침 방문 전 개장 시간 확인", "清晨，先查景区开门时间"],
    "Ban ngày, ngoài giờ lễ; hỏi lịch mở tại chỗ": ["Daytime outside ceremonies. Ask about hours on site", "日中の行事以外の時間。現地で開場時間を確認", "의식 시간을 피해 낮에 방문하고 현장에서 개방 시간 확인", "白天避开仪式，现场确认开放时间"],
    "Ban ngày; hỏi giờ cáp treo và giờ khu trò chơi trước": ["Daytime. Check cable car and ride hours first", "日中。ロープウェイと遊具の運行時間を事前に確認", "낮에 케이블카와 놀이 시설 운영 시간 사전 확인", "白天，先查缆车和游乐设施时间"],
    "Ban ngày; dự trù thêm thời gian di chuyển từ trung tâm": ["Daytime. Allow extra travel time from the center", "日中。中心部からの移動に余裕を持つ", "낮에 시내에서 오는 시간 넉넉히 잡기", "白天，从市中心出发请留足时间"],
    "Ban ngày, sau khi kiểm tra lối tham quan được mở": ["Daytime after checking that the visitor path is open", "見学路の開通を確認して日中に", "관람로 개방 확인 후 낮에 방문", "确认参观通道开放后白天前往"],
    "Ban ngày; hỏi người trông coi về giờ và lối vào": ["Daytime. Ask the caretaker about hours and access", "日中。管理人に時間と入口を確認", "낮에 관리인에게 시간과 입구 문의", "白天，向看管人员确认时间和入口"],
    "Ban ngày; tránh làm gián đoạn nghi lễ": ["Daytime. Avoid interrupting ceremonies", "日中。儀式を妨げないように", "낮에 방문하고 의식을 방해하지 않기", "白天，请勿打扰仪式"],
    "Buổi sáng, nếu Trung tâm mở đón khách": ["Morning if the center is open to visitors", "センターが開いていれば午前中に", "센터가 개방된 경우 오전", "中心对外开放时建议上午前往"],
    "Sáng hoặc chiều khi thời tiết và gió thuận": ["Morning or afternoon in fair weather and light winds", "天候と風が穏やかな午前か午後", "날씨와 바람이 좋은 오전이나 오후", "天气和风力适宜的上午或下午"],
    "Ban ngày, sau khi xác nhận giờ và lối tiếp cận": ["Daytime after confirming hours and access", "時間と進入路を確認して日中に", "시간과 진입로 확인 후 낮에 방문", "确认时间和入口后白天前往"],
    "Cuối buổi chiều để dạo/ngắm vịnh": ["Late afternoon for a stroll and bay views", "夕方に散策と湾の眺めを楽しむ", "늦은 오후 산책과 만 전망 감상", "傍晚散步赏海湾"],
    "Trong giờ mở cửa được đơn vị quản lý xác nhận": ["During opening hours confirmed by the operator", "管理者に確認した開場時間内", "관리자가 확인한 개방 시간 내", "管理方确认的开放时间内"],
    "Chiều muộn, nếu quảng trường đang mở": ["Late afternoon if the square is open", "広場が開いていれば夕方に", "광장이 개방된 경우 늦은 오후", "广场开放时建议傍晚前往"],
    "Sáng sớm hoặc chiều muộn; xem cờ cứu hộ trước khi xuống nước": ["Early morning or late afternoon. Check safety flags before swimming", "早朝か夕方。入水前に監視員の旗を確認", "이른 아침이나 늦은 오후에 입수 전 안전 깃발 확인", "清晨或傍晚，下水前查看救生旗"],
    "Sáng sớm hoặc đầu giờ chiều khi trời quang; hỏi giờ chạy trước": ["Early morning or early afternoon in clear weather. Check operating times first", "晴天の早朝か昼過ぎ。事前に運行時間を確認", "맑은 날 이른 아침이나 이른 오후에 운행 시간 확인 후 방문", "晴天清晨或午后较早时段，先查运行时间"],
    "Ban ngày, trong giờ mở cửa của bảo tàng; xác nhận gói và giờ trước khi đi": ["Daytime during museum hours. Check packages and times first", "日中の開館時間内。事前にプランと時間を確認", "낮 개관 시간에 방문하고 상품과 시간 사전 확인", "白天开放时段内，先确认套票和时间"],
    "Ban ngày, trong giờ mở cửa của bảo tàng; hỏi quầy vé trước": ["Daytime during museum hours. Ask the ticket desk first", "日中の開館時間内。事前に窓口に確認", "낮 개관 시간에 방문하고 매표소에 사전 문의", "白天开放时段内，先咨询售票处"],
    "Chiều tối; hỏi giờ mở cửa ngay tại quán": ["Early evening. Ask the café about opening hours", "夕方。営業時間は店に確認", "해 질 무렵에 방문하고 영업시간은 매장에 확인", "傍晚，营业时间请直接向店家确认"],
    "Buổi tối; thống nhất điểm hẹn nếu đi nhóm": ["Evening. Agree on a meeting point for groups", "夜。グループの場合は集合場所を決めておく", "저녁에 일행과 만날 장소를 미리 정하기", "晚上，结伴出行请约好集合点"],
    "Buổi sáng; tránh giờ lễ và xác nhận lịch": ["Morning. Check the schedule and avoid ceremonies", "午前中。予定を確認して行事を避ける", "오전에 일정을 확인하고 의식 시간 피하기", "建议上午，核对日程并避开仪式"],
    "Buổi sáng hoặc đầu giờ chiều; hỏi giờ lên tháp": ["Morning or early afternoon. Check tower access hours", "午前中か昼過ぎ。塔に登れる時間を確認", "오전이나 이른 오후에 탑 관람 시간 확인", "上午或午后较早时段，先查登塔时间"],
    "Ngoài giờ lễ; xem thông báo của Giáo phận": ["Outside services. Check diocesan notices", "礼拝時間を避け、教区のお知らせを確認", "미사 시간을 피해 교구 공지 확인", "避开礼拜时段，查看教区公告"],
    "Buổi sáng hoặc chiều mát, sau khi kiểm tra giờ mở cửa": ["Morning or cooler afternoon hours after checking opening times", "開園時間を確認し、午前中か涼しい夕方に", "개장 시간 확인 후 오전이나 선선한 오후", "先查开放时间，建议上午或凉爽的下午"],
    "Ban ngày; hỏi lịch và giá thuyền nếu đi": ["Daytime. Check boat times and fares if needed", "日中。乗船する場合は時刻と料金を確認", "낮에 배를 이용한다면 시간과 요금 확인", "白天，如需乘船请先查班次与票价"],
    "Ngoài giờ lễ, trong khung đón khách đã xác nhận": ["Outside ceremonies during confirmed visiting hours", "行事を避け、確認済みの見学時間内に", "의식 시간을 피해 확인된 관람 시간에 방문", "已确认的参观时段内，避开仪式"],
    "Buổi sáng hoặc đầu giờ chiều": ["Morning or early afternoon", "午前中または昼過ぎ", "오전 또는 이른 오후", "上午或午后较早时段"],
    "Trong giờ mở cửa đã xác nhận": ["During confirmed opening hours", "確認済みの営業時間内", "확인된 운영 시간 내", "已确认的开放时间内"],
    "Trong giờ tham quan đã xác nhận": ["During confirmed visiting hours", "確認済みの見学時間内", "확인된 관람 시간 내", "已确认的参观时段内"],
    "Ban ngày; hỏi cơ sở về lối khách trước": ["Daytime. Ask the operator about visitor access", "日中。見学者用の入口を事前に確認", "낮에 방문하고 방문객 출입구 사전 확인", "白天，先向经营方确认游客入口"],
    "Buổi sáng; hỏi lịch jeep trước khi đi": ["Morning. Check jeep times first", "午前中。ジープの運行時間を事前に確認", "오전 방문 전 지프 운행 시간 확인", "建议上午，先确认吉普车班次"],
    "Buổi sáng hoặc chiều muộn": ["Morning or late afternoon", "午前中または夕方", "오전 또는 늦은 오후", "上午或傍晚"],
    "Sáng sớm hoặc chiều muộn": ["Early morning or late afternoon", "早朝または夕方", "이른 아침 또는 늦은 오후", "清晨或傍晚"],
    "Phan Thiết · Miền nắng gió": ["Phan Thiet · Land of sun and wind", "Phan Thiết · 風と陽光の大地", "Phan Thiết · 햇살과 바람의 땅", "Phan Thiết · 阳光与海风之地"],
    "Đi tàu cao tốc sáng sớm từ cảng Phan Thiết để có trọn 2–3 ngày khám phá đảo.": ["Take the early speedboat from Phan Thiet port so you have a full 2–3 days on the island.", "ファンティエット港から早朝の高速船に乗れば、島で2〜3日をたっぷり過ごせます。", "판티엣 항에서 이른 아침 쾌속선을 타면 섬에서 2~3일을 온전히 보낼 수 있습니다.", "从藩切港乘清晨的快船出发，可在岛上玩足 2–3 天。"],
    "Ngắm toàn cảnh bờ biển xanh biếc từ khu chùa Linh Sơn trên núi Cao Cát.": ["See the whole blue coastline from Linh Son Pagoda on Cao Cat Mountain.", "カオカット山のリンソン寺から、青い海岸線を一望できます。", "까오깟산의 린선 사원에서 푸른 해안선을 한눈에 볼 수 있습니다.", "从高葛山上的灵山寺俯瞰整片碧蓝海岸。"],
    "← Hà Giang": ["← Ha Giang", "← ハザン", "← 하장", "← 河江"],
    "← Phan Thiết": ["← Phan Thiet", "← ファンティエット", "← 판티엣", "← 藩切"],
    "Hà Giang — Qua miền đá": ["Ha Giang: across the rocky highlands", "ハザン — 岩山の高原を越えて", "하장 — 바위 고원을 지나", "河江 — 穿越石山高原"],
    "Phan Thiết — Miền nắng gió": ["Phan Thiet: land of sun and wind", "ファンティエット — 風と陽光の大地", "판티엣 — 햇살과 바람의 땅", "藩切 — 阳光与海风之地"],
    "Kéo để xoay 360° · W/A/S/D để dạo bước · Bấm vào cổng đá để bước vào địa danh · Phím H ẩn thanh điều khiển": ["Drag to look around · W/A/S/D to walk · Click a gate to visit a place · Press H to hide the controls", "ドラッグで見回す · W/A/S/Dで歩く · 門をクリックして名所へ · Hキーで操作パネルを隠す", "드래그하여 둘러보기 · W/A/S/D로 걷기 · 문을 눌러 명소로 들어가기 · H 키로 조작 창 숨기기", "拖动环顾四周 · W/A/S/D 行走 · 点击石门进入景点 · 按 H 隐藏控制栏"],
    "Kéo để xoay 360° · W/A/S/D để dạo bước · Bấm vào cổng cảnh để bước vào địa danh · Phím H ẩn thanh điều khiển": ["Drag to look around · W/A/S/D to walk · Click a gate to visit a place · Press H to hide the controls", "ドラッグで見回す · W/A/S/Dで歩く · 門をクリックして名所へ · Hキーで操作パネルを隠す", "드래그하여 둘러보기 · W/A/S/D로 걷기 · 문을 눌러 명소로 들어가기 · H 키로 조작 창 숨기기", "拖动环顾四周 · W/A/S/D 行走 · 点击景门进入景点 · 按 H 隐藏控制栏"],
    "Thiết bị chưa hỗ trợ WebGL nên hệ thống hiển thị bộ sưu tập cổng cảnh trực tiếp. Bạn có thể mở từng địa danh bên dưới.": ["Your device cannot show the 3D view, so here is the list of places instead. Open any of them below.", "お使いの端末では3D表示ができないため、名所の一覧を表示しています。下から開いてください。", "이 기기에서는 3D 화면을 볼 수 없어 명소 목록을 대신 보여 드립니다. 아래에서 열어 보세요.", "您的设备无法显示 3D 画面，因此直接列出景点。可在下方逐个打开。"],
    "Hà Giang · Qua miền đá": ["Ha Giang · Across the rocky highlands", "Hà Giang · 岩山の高原を越えて", "Hà Giang · 바위 고원을 지나", "Hà Giang · 穿越石山高原"],
    "Sắp ra mắt": ["Coming soon", "近日公開", "공개 예정", "即将上线"],
    "Nhóm này chưa có địa danh được định vị trên ảnh. Chọn địa danh trong danh sách để xem chi tiết.": ["No pins for this group yet. Choose a place from the list for details.", "このグループにはまだピンがありません。一覧から場所を選んでください。", "이 그룹에는 핀이 없습니다. 목록에서 장소를 선택하세요.", "本组暂无标记，请从列表选择地点查看详情。"],
    "Không tải được ảnh. Chọn góc nhìn khác hoặc mở địa danh từ danh sách.": ["Photo unavailable. Choose another view or open a place from the list.", "写真を読み込めません。別の眺めか一覧から場所を選んでください。", "사진을 불러올 수 없습니다. 다른 보기나 목록에서 장소를 선택하세요.", "照片加载失败，请切换视角或从列表打开地点。"],
    "Không tìm thấy địa danh phù hợp. Thử tên khác hoặc chọn Tất cả.": ["No matching places. Try another name or select All.", "該当する場所がありません。別の名前か「すべて」をお試しください。", "일치하는 장소가 없습니다. 다른 이름이나 전체를 선택하세요.", "没有符合条件的地点，请尝试其他名称或选择全部。"],
    "Ghi chú được ẩn khi chia sẻ, trừ khi bạn chọn gửi kèm. Tệp JSON chứa toàn bộ kế hoạch, kể cả dữ liệu riêng tư.": ["Notes stay private unless you include them. The JSON file contains the entire plan, including private data.", "メモは選択した場合のみ共有します。JSONファイルには個人情報を含むプラン全体が入ります。", "메모는 선택한 경우에만 공유됩니다. JSON 파일에는 개인 정보를 포함한 전체 계획이 들어갑니다.", "默认不分享备注，除非主动勾选。JSON 文件包含完整计划，包括私人数据。"],
    "Đã đầy danh sách. Hãy xuất và xoá một bản lưu trước khi lưu chuyến mới.": ["The list is full. Export and delete a saved trip before saving a new one.", "保存上限です。既存の旅をエクスポートして削除してから保存してください。", "목록이 가득 찼습니다. 기존 여행을 내보낸 후 삭제하고 새 여행을 저장하세요.", "列表已满，请导出并删除一份旧计划再保存。"],
    "Chưa thêm điểm dừng": ["No stops yet", "立ち寄り先なし", "추가한 장소 없음", "尚未添加地点"],
    "Ghi chú ngày": ["Day notes", "この日のメモ", "일정 메모", "当日备注"],
    "Kèm ghi chú riêng của ngày và điểm dừng": ["Include private day and stop notes", "日ごと・場所ごとの個人メモも含める", "날짜별 및 장소별 개인 메모 포함", "包含每日和各站的私人备注"],
    "Bản tóm tắt có tên chuyến, ngày, giờ và địa danh. Kiểm tra nội dung trước khi chia sẻ. Ghi chú chỉ được thêm khi bạn chọn bên dưới.": ["The summary includes the trip name, dates, times and places. Check it before sharing. Notes are included only if you opt in below.", "旅の名前、日付、時刻、場所を共有します。内容を確認してください。メモは下で選択した場合のみ含まれます。", "여행 이름, 날짜, 시간과 장소가 포함됩니다. 공유 전에 확인하세요. 아래에서 선택한 경우에만 메모가 포함됩니다.", "摘要包括行程名、日期、时间和地点。分享前请核对，只有勾选下方选项才会包含备注。"],
    "Chuyển": ["Move", "移動", "옮기기", "移动"],
    "Chuyển sang": ["Move to", "移動先", "옮길 날짜", "移至"],
    "Giờ dự kiến": ["Planned time", "予定時刻", "예정 시간", "预计时间"],
    "Chưa có nơi nào hợp đủ mọi sở thích. Bạn có thể thử những gợi ý gần nhất bên dưới.": ["No place matches every interest. Here are the closest matches.", "すべての条件に合う場所はありません。近い候補をご覧ください。", "모든 관심사에 맞는 장소가 없어 가장 가까운 후보를 보여 드려요.", "暂无符合全部兴趣的地点，以下是最接近的推荐。"],
    "Thêm vào lịch": ["Add to trip", "旅程に追加", "일정에 추가", "加入行程"],
    "Đang lưu bản nháp trên thiết bị…": ["Saving draft on this device…", "この端末に下書きを保存中…", "기기에 임시 저장 중…", "正在此设备保存草稿…"],
    "Bản nháp đã lưu trên trình duyệt này. Bấm “Lưu kế hoạch này” để giữ một bản riêng.": ["Draft saved in this browser. Save the plan to keep a separate copy.", "下書きをこのブラウザーに保存しました。別に残すにはプランを保存してください。", "이 브라우저에 임시 저장했습니다. 별도 사본을 남기려면 계획을 저장하세요.", "草稿已保存在此浏览器。保存计划可另存副本。"],
    "Viết nội dung bạn muốn gửi. Nếu báo lỗi hoặc phản ánh hình ảnh, hãy ghi tên trang, vị trí liên quan và lý do (nếu có).": ["Write your message. For a bug or photo concern, include the page, location and any relevant details.", "内容を入力してください。不具合や写真に関するご連絡には、ページ名、該当箇所、理由を添えてください。", "내용을 작성해 주세요. 오류나 사진 관련 문의는 페이지 이름, 위치와 사유를 적어 주세요.", "请输入留言。如需反馈错误或照片问题，请注明页面、相关位置和原因。"],
    "ban@example.com": ["you@example.com", "taro@example.com", "name@example.com", "name@example.com"],
    "Tên của bạn": ["Your name", "お名前", "이름", "您的姓名"],
    "Không tìm thấy trang · Dạo Việt": ["Page not found · Dạo Việt", "ページが見つかりません · Dạo Việt", "페이지를 찾을 수 없습니다 · Dạo Việt", "找不到页面 · Dạo Việt"],
    "Trang này không còn ở đây": ["This page has moved or is unavailable", "ページが見つかりません", "페이지를 찾을 수 없어요", "找不到这个页面"],
    "Đường dẫn có thể đã đổi tên hoặc bị gõ thiếu. Bạn quay về trang chủ, hoặc chọn một vùng đất để đi tiếp.": ["The link may have changed or be incomplete. Head home or choose a region to keep exploring.", "リンクが変更されたか、一部が抜けている可能性があります。ホームに戻るか、地域を選んで旅を続けましょう。", "주소가 변경되었거나 일부가 빠졌을 수 있어요. 홈으로 돌아가거나 지역을 선택해 계속 둘러보세요.", "链接可能已更改或不完整。请返回首页或选择一个地区继续探索。"],
    "Đi tiếp": ["Explore more", "さらに探索", "더 둘러보기", "继续探索"],
    "Tour 3D Đà Lạt": ["Da Lat 3D tour", "ダラットの3Dツアー", "달랏 3D 투어", "大叻 3D 之旅"],
    "Cẩm nang quốc tế": ["International guide", "海外からの旅行ガイド", "해외 여행자 가이드", "国际游客指南"],
    "Bỏ qua điều hướng": ["Skip navigation", "ナビゲーションをスキップ", "탐색 건너뛰기", "跳过导航"],
    "Về trang chủ": ["Back home", "ホームに戻る", "홈으로", "返回首页"],
    "Các điểm để ghép thành một buổi hoặc một ngày; điều chỉnh theo giờ mở cửa và thời tiết.": ["Combine these stops for half a day or a full day. Check opening hours and the weather.", "営業時間と天気に合わせて、半日か一日のコースを組みましょう。", "영업시간과 날씨에 맞춰 반나절이나 하루 코스를 짜 보세요.", "可组合成半日或一日游，请按开放时间和天气调整。"],
    "Dạo trung tâm Đà Lạt": ["A walk through central Da Lat", "ダラット中心街を歩く", "달랏 도심 산책", "漫步大叻市中心"],
    "Chợ đêm": ["Night market", "夜市", "야시장", "夜市"],
    "Hồ và rừng thông": ["Lake and pine forest", "湖と松林", "호수와 소나무 숲", "湖泊与松林"],
    ". Chọn điểm dừng ven hồ phù hợp.": [". Choose a stop along the shore.", "。湖畔で立ち寄る場所を選んでください。", ". 호숫가에서 들를 곳을 고르세요.", "。选择合适的湖畔停留点。"],
    "Một buổi ở phố biển": ["A few hours by the sea", "海辺の街で過ごすひととき", "바닷가에서 보내는 한나절", "滨海半日游"],
    ". Kiểm tra giờ di tích và tình trạng lối đi.": [". Check visiting hours and access before you go.", "。見学時間と通行状況を確認してください。", ". 관람 시간과 통행 상황을 확인하세요.", "。请先确认参观时间及道路情况。"],
    "Rừng thông Đà Lạt · Nguyên Đoàn": ["Da Lat pines · Nguyên Đoàn", "ダラットの松林 · Nguyên Đoàn", "달랏 소나무 숲 · Nguyên Đoàn", "大叻松林 · Nguyên Đoàn"],
    "Hoàng hôn Vũng Tàu · Duy Quang": ["Vung Tau sunset · Duy Quang", "ブンタウの夕日 · Duy Quang", "붕따우의 일몰 · Duy Quang", "头顿日落 · Duy Quang"],
    "Góc nhìn toàn cảnh hồ và đường ven bờ. ·": ["Lake and shoreline road ·", "湖と湖畔の道 ·", "호수와 호숫가 도로 ·", "湖泊与环湖路 ·"],
    "Quảng trường Lâm Viên bên hồ Xuân Hương. ·": ["Lam Vien Square by Xuan Huong Lake ·", "スアンフーン湖畔のラムヴィエン広場 ·", "쑤언흐엉 호숫가 람비엔 광장 ·", "春香湖畔的林园广场 ·"],
    "Biển tên Langbiang tại khu vực núi. ·": ["Langbiang mountain sign ·", "ランビアン山の標識 ·", "랑비앙산 표지판 ·", "朗比安山标牌 ·"],
    "Một góc đồi chè Cầu Đất. ·": ["Cau Dat tea hills ·", "カウダットの茶畑 ·", "꺼우덧 차밭 ·", "求土茶山 ·"],
    "Mặt tiền nhà ga Đà Lạt. ·": ["Da Lat station façade ·", "ダラット駅正面 ·", "달랏역 정면 ·", "大叻火车站正面 ·"],
    "Không gian phòng tiếp tân bên trong Dinh Bảo Đại III. ·": ["Reception room, Bao Dai Palace III ·", "バオダイ第3宮殿の応接室 ·", "바오다이 제3궁 접견실 ·", "保大三号宫接待室 ·"],
    "Một góc thác và cầu đi bộ tại Datanla. ·": ["Datanla falls and footbridge ·", "ダタンラ滝と歩道橋 ·", "다딴라 폭포와 보행교 ·", "达坦拉瀑布与步行桥 ·"],
    "Ảnh tư liệu năm 2009. ·": ["Archive photo from 2009 ·", "2009年の記録写真 ·", "2009년 자료 사진 ·", "2009 年资料照片 ·"],
    "Phong cảnh nhìn về hồ và triền núi phía trước thiền viện. ·": ["Lake and hills in front of the monastery ·", "禅院前に広がる湖と山並み ·", "선원 앞 호수와 산자락 ·", "禅院前的湖泊与山坡 ·"],
    "Hồ Tuyền Lâm. ·": ["Tuyen Lam Lake ·", "トゥエンラム湖 ·", "뚜옌럼 호수 ·", "泉林湖 ·"],
    "Vườn hoa thành phố. ·": ["City flower garden ·", "市立花園 ·", "시립 꽃 정원 ·", "市花园 ·"],
    "Nhà thờ Chính tòa. ·": ["Da Lat Cathedral ·", "ダラット大聖堂 ·", "달랏 대성당 ·", "大叻主教座堂 ·"],
    "Chùa Linh Phước. ·": ["Linh Phuoc Pagoda ·", "リンフオック寺 ·", "린프억 사원 ·", "灵福寺 ·"],
    "Mặt đứng nhà thờ Domaine de Marie. ·": ["Domaine de Marie church façade ·", "ドメーヌ・ド・マリー教会正面 ·", "도멘 드 마리 성당 정면 ·", "玛丽修道院教堂正面 ·"],
    "Chợ Đà Lạt về đêm. ·": ["Da Lat market at night ·", "夜のダラット市場 ·", "밤의 달랏 시장 ·", "大叻市场夜景 ·"],
    "Nhịp sống làng biển": ["Life in the fishing village", "漁村の暮らし", "어촌의 일상", "渔村生活"],
    "cho ảnh, không xác nhận riêng quyền đối với tượng. Chuyển WebP, có cắt khung khi hiển thị.": ["for the photo only. Rights to the statue are separate. WebP, cropped for display.", "は写真のみ。像の権利は別です。WebP変換、表示時にトリミング。", "은 사진에만 적용됩니다. 조각상 권리는 별개입니다. WebP 변환 및 화면에 맞게 자름.", "仅适用于照片，雕像权利另计。转为 WebP，展示时裁剪。"],
    "Bản đồ minh họa:": ["Illustrated map:", "概略地図：", "약도:", "示意地图："],
    "giấy phép": ["licence", "ライセンス", "라이선스", "许可"],
    ". Lưới lấy mẫu ~90 m, tô bóng tĩnh nhìn từ trên, không phóng đại hình học. Bờ biển xấp xỉ; các điểm tham khảo từ": [". Approx. 90 m grid, static overhead shading, no vertical exaggeration. Approximate coast. Reference points from", "。約90m格子、真上からの陰影図、標高強調なし。海岸線は概略。地点の出典：", ". 약 90m 격자, 수직 과장 없는 평면 음영도. 해안선은 근사치입니다. 지점 출처", "。约90米网格，俯视静态晕渲，无垂直夸大。海岸线为近似值，地点参考自"],
    "Tiếp: Tượng Chúa": ["Next: Statue of Christ", "次へ：Tượng Chúa", "다음: Tượng Chúa", "下一站：Tượng Chúa"],
    "Tiếp: Nghinh Phong": ["Next: Nghinh Phong", "次へ：Nghinh Phong", "다음: Nghinh Phong", "下一站：Nghinh Phong"],
    "Tiếp: Bãi Sau": ["Next: Back Beach", "次へ：Bãi Sau", "다음: Bãi Sau", "下一站：Bãi Sau"],
    "Tiếp: Tam Thắng": ["Next: Tam Thang", "次へ：Tam Thắng", "다음: Tam Thắng", "下一站：Tam Thắng"],
    "Tiếp: Đình Thắng Tam": ["Next: Thang Tam Temple", "次へ：Đình Thắng Tam", "다음: Đình Thắng Tam", "下一站：Đình Thắng Tam"],
    "Tiếp: Bãi Trước": ["Next: Front Beach", "次へ：Bãi Trước", "다음: Bãi Trước", "下一站：Bãi Trước"],
    "Tiếp: Bạch Dinh": ["Next: Bach Dinh", "次へ：Bạch Dinh", "다음: Bạch Dinh", "下一站：Bạch Dinh"],
    "Thiên nhiên": ["Nature", "自然", "자연", "自然"],
    "Chụp ảnh": ["Photography", "写真", "사진", "摄影"],
    "Yên tĩnh": ["Quiet places", "静かな場所", "한적한 곳", "清静"],
    "Phiêu lưu": ["Adventure", "冒険", "모험", "探险"],
    "Văn hoá": ["Culture", "文化", "문화", "文化"],
    "Ẩm thực": ["Food", "グルメ", "음식", "美食"],
    "Vui chơi": ["Fun activities", "レジャー", "즐길 거리", "娱乐"],
    "Đà Lạt và Vũng Tàu cách xa nhau. Chặng liên tỉnh cần tự sắp xếp riêng; lịch này không tính thời gian hoặc phương tiện giữa hai vùng.": ["Da Lat and Vung Tau are far apart. Arrange transport and allow time between regions separately.", "ダラットとブンタウは離れています。地域間の交通手段と時間は別に確保してください。", "달랏과 붕따우는 멀리 떨어져 있어요. 두 지역 간 교통편과 시간은 따로 계획하세요.", "大叻和头顿相距较远，请单独安排城际交通并预留时间。"],
    "Tìm chỗ nghỉ tại vùng đã chọn trên Google Maps ↗": ["Find stays in this region on Google Maps ↗", "Google Mapsでこの地域の宿を探す ↗", "Google Maps에서 지역 숙소 찾기 ↗", "在 Google Maps 搜索本地区住宿 ↗"],
    "Chỗ nghỉ không được tự chọn từ danh sách. Nội dung chỉ gửi tới Google Maps khi bạn bấm nút; không dùng để tự tính khoảng cách.": ["Choose your own stay. Its name is only sent to Maps when you click. It is excluded from distance estimates.", "宿はご自身で選びます。宿名はクリック時のみMapsに送信され、距離計算には使いません。", "숙소는 직접 선택하세요. 이름은 클릭할 때만 Maps로 보내며 거리 계산에 쓰지 않습니다.", "请自行选择住宿。仅在点击时向 Maps 发送名称，不计入距离估算。"],
    "Gợi ý giữ nguyên điểm đầu và dựa trên khoảng cách thẳng. Hãy kiểm tra đường đi, thời gian và cổng vào trên Maps. Mỗi liên kết dùng tên địa danh và tối đa 3 điểm trung gian.": ["Suggestions keep your first stop and use straight-line distances. Check routes, times and entrances on Maps. Links use names and up to three intermediate stops.", "出発地を固定し、直線距離で順番を提案します。経路、時間、入口はMapsでご確認ください。地名を使い、経由地は最大3か所です。", "첫 지점을 유지하고 직선거리로 순서를 제안합니다. 실제 경로, 시간과 입구는 Maps에서 확인하세요. 지명과 최대 3개 경유지를 사용합니다.", "按直线距离建议顺序，保留首站。请在 Maps 确认路线、时间和入口。链接使用地名，最多含三个途经点。"],
    "Có thể đánh dấu điểm bắt buộc hoặc bỏ qua ngay trên thẻ địa danh.": ["Mark a place as essential or skip it on its card.", "カードで必須またはスキップを選べます。", "카드에서 필수 방문 또는 건너뛰기를 선택하세요.", "在卡片上标记必去或跳过。"],
    "☆ Bắt buộc": ["☆ Must visit", "☆ 必ず行く", "☆ 필수 방문", "☆ 必去"],
    "Bỏ qua": ["Skip", "スキップ", "건너뛰기", "跳过"],
    "Tìm trên Maps ↗": ["Find on Maps ↗", "Mapsで検索 ↗", "Maps에서 찾기 ↗", "在 Maps 查找 ↗"],
    "Chọn một ghim để xem nguồn. Vị trí chỉ để tham khảo, hãy kiểm tra lối vào và thời gian đi thực tế.": ["Select a pin for its source. Locations are approximate. Check the entrance and travel time.", "ピンを選ぶと出典を確認できます。位置は目安です。入口と移動時間を確認してください。", "핀을 선택해 출처를 보세요. 위치는 참고용입니다. 입구와 이동 시간을 확인하세요.", "选择标记查看来源。位置仅供参考，请确认入口和路程时间。"],
    "Khoản bạn nhập sẽ hiện nhãn “Bạn nhập”. Chọn cả nhóm hoặc mỗi người. Để trống nếu chưa biết. Khoản “Cần rà soát” được giữ lại nhưng tạm loại khỏi tổng đến khi bạn cập nhật, giữ hoặc bỏ.": ["Choose group or per-person costs. Leave unknowns blank. Apply estimates yourself. Items needing review stay saved but are excluded from totals until you update, keep or remove them.", "グループ全体か一人分を選び、不明な費用は空欄に。見積もりは手動で反映します。要確認の費用は保存され、更新・維持・削除するまで合計から除外されます。", "그룹 또는 1인 비용을 선택하고 모르면 비워 두세요. 예상 비용은 직접 적용하세요. 검토 항목은 저장되며 갱신, 유지 또는 삭제할 때까지 합계에서 제외됩니다.", "选择整组或人均费用，未知留空。估算需手动应用。待复核项会保留，在更新、保留或删除前不计入总额。"],
    "Bỏ khoản này": ["Remove expense", "費用を削除", "비용 삭제", "移除费用"],
    "Số đêm mặc định theo số ngày trừ một, có thể sửa. Giá phòng để trống đến khi bạn tra được; không có giá mặc định.": ["Nights default to days minus one. Adjust as needed and enter a room rate you have checked.", "宿泊数は日数より1少なく設定されます。必要に応じて変更し、確認した室料を入力してください。", "기본 숙박 수는 여행 일수보다 하루 적습니다. 필요에 따라 조정하고 확인한 객실 요금을 입력하세요.", "默认晚数为天数减一，可修改。请填写已确认的房价。"],
    "Chưa tính: cần giá mỗi phòng/đêm do bạn kiểm tra. Số dự chi lưu trú vẫn để trống, không được tính là miễn phí.": ["Enter a nightly room rate. A blank amount does not mean free accommodation.", "1室1泊の料金を入力してください。空欄は無料を意味しません。", "객실 1박 요금을 입력하세요. 빈칸은 무료가 아닙니다.", "请输入每间每晚的房价，空白不代表免费。"],
    "Bấm nút để ghi vào Vé tham quan; đơn giá vẫn có thể sửa.": ["Apply to admission costs. You can still edit the price.", "入場料に反映します。単価は後から変更できます。", "입장료에 적용합니다. 가격은 수정할 수 있습니다.", "应用到门票费用，单价仍可修改。"],
    "DALATTOURIST · GIÁ THEO SẢN PHẨM": ["DALATTOURIST · TICKET OPTIONS", "DALATTOURIST · 券種別料金", "DALATTOURIST · 티켓 종류", "DALATTOURIST · 票种"],
    "Đối chiếu 16/12/2026": ["Checked 16 Dec 2026", "2026年12月16日確認", "2026년 12월 16일 확인", "2026年12月16日核对"],
    "Giá đang hiển thị ở hai trang Dalattourist ngày 16/12/2026; không có ngày hiệu lực công bố. Kiểm tra lại trước khi đặt/mua.": ["Prices seen on two Dalattourist pages on 16 Dec 2026. No validity dates given. Check before buying.", "2026年12月16日、Dalattouristの2ページで確認。有効期間の記載なし。購入前に再確認してください。", "2026년 12월 16일 Dalattourist 두 페이지에서 확인한 가격입니다. 적용일이 없어 구매 전 확인하세요.", "2026年12月16日查阅两个 Dalattourist 页面，未注明有效期。购买前请确认。"],
    "Nhập riêng số người lớn và trẻ em được tính theo hạng giá Dalattourist; không tự suy từ tổng số khách. Trang đặt vé ghi trẻ dưới 100 cm miễn phí và hạng trẻ em từ 1 m đến dưới 1,4 m; điều kiện xe trượt còn tuỳ trò. Khách không được phân hạng sẽ không được tính, không mặc định là miễn phí.": ["Enter adult and child counts by ticket category. The booking page lists under 1 m as free and 1 m to under 1.4 m as children. Ride rules vary. Unclassified guests are excluded, not assumed free.", "券種別に人数を入力。予約ページでは1m未満は無料、1m以上1.4m未満は子供。乗車条件は別です。未分類の方は計算対象外で、無料とは限りません。", "티켓별 인원을 입력하세요. 예매 페이지 기준 1m 미만은 무료, 1m 이상 1.4m 미만은 어린이입니다. 탑승 조건은 다릅니다. 미분류 인원은 계산에서 빠지며 무료는 아닙니다.", "请按票种填写人数。订票页标明不足1米免费，1米至不足1.4米为儿童。乘坐条件各异。未分类者不计入估算，不代表免费。"],
    "Tôi sẽ không tính lại các khoản Datanla này trong những dòng vé/dịch vụ tự nhập bên trên.": ["I will not enter these Datanla costs again above.", "上の費用にダタンラの料金を重複入力しません。", "위 항목에 다딴라 비용을 중복 입력하지 않겠습니다.", "我不会在上方重复填写达坦拉费用。"],
    "Vé Thác 1 + xe trượt được cộng đúng hai sản phẩm riêng vì xe Thác 1 chưa gồm vé tham quan. Vé xe trượt Thác 3 đã gồm vé tham quan, nên không cộng thêm. Đây là phép tính theo sản phẩm bạn chọn, không phải báo giá hoặc cam kết tổng chi.": ["The Falls 1 ride requires separate admission. The Falls 3 ride includes it. This is an estimate for your selection only.", "第1滝の乗車券は入場料別、第3滝は入場料込み。選択内容に基づく目安です。", "1폭포 탑승권은 입장료 별도, 3폭포는 포함입니다. 선택한 항목의 예상액입니다.", "一号瀑布滑车需另付门票，三号已含。仅为所选项目估价。"],
    "Trang chọn vé Dalattourist ↗": ["Dalattourist tickets ↗", "Dalattouristのチケット ↗", "Dalattourist 티켓 ↗", "Dalattourist 选票 ↗"],
    "Trang khu du lịch Datanla ↗": ["Datanla visitor site ↗", "ダタンラ観光案内 ↗", "다딴라 관광 안내 ↗", "达坦拉景区 ↗"],
    "Nhiên liệu (tuỳ chọn)": ["Fuel (optional)", "燃料（任意）", "연료 (선택)", "燃油（可选）"],
    "Ước tính từ đường bộ và giá/L do bạn tự kiểm tra, không phải báo giá thực tế.": ["Estimate based on the road distance and price per litre you enter.", "入力した走行距離と燃料単価による目安です。", "입력한 주행 거리와 리터당 가격에 따른 예상액입니다.", "根据您填写的行驶距离和每升价格估算。"],
    "Mức tiêu hao (L/100 km)": ["Consumption (L/100 km)", "燃費（L/100 km）", "연료 소비량(L/100 km)", "油耗（升/100公里）"],
    "Giá nhiên liệu (đồng/L)": ["Fuel price (VND/L)", "燃料単価（VND/L）", "연료 가격(VND/L)", "油价（越盾/升）"],
    "Tổng quãng đường đường bộ (km)": ["Total road distance (km)", "総走行距離（km）", "총 주행 거리(km)", "总行驶距离（公里）"],
    "do bạn xác nhận": ["confirmed by you", "ご自身で確認", "직접 확인", "自行确认"],
    "Tự mở": ["Open", "開く：", "열기", "打开"],
    "để tra quãng đường rồi nhập vào đây. Dạo Việt không dùng khoảng cách chim bay thay đường lái xe.": ["to check driving distance. Enter it here. Straight-line estimates are not used.", "で走行距離を確認して入力してください。直線距離は使いません。", "에서 주행 거리를 확인한 후 입력하세요. 직선거리를 쓰지 않습니다.", "核对行驶距离后输入，不使用直线距离。"],
    "Chưa tính: cần mức tiêu hao, giá nhiên liệu, quãng đường đường bộ do bạn nhập.": ["Enter consumption, fuel price and road distance to estimate fuel costs.", "燃費、単価、走行距離を入力してください。", "연료 소비량, 가격, 주행 거리를 입력하세요.", "请输入油耗、油价和行驶距离。"],
    "Ghi riêng vào Nhiên liệu": ["Apply to fuel costs", "燃料費に反映", "연료비에 적용", "计入燃油费"],
    "KHOẢNG CÁCH THẲNG": ["STRAIGHT-LINE DISTANCE", "直線距離", "직선거리", "直线距离"],
    "Đo khoảng cách thẳng": ["Measure straight-line distance", "直線距離を測る", "직선거리 측정", "测量直线距离"],
    "ước tính đường thẳng": ["straight-line estimate", "直線距離の目安", "예상 직선거리", "直线距离估算"],
    "Giữ": ["Keep", "固定", "유지", "保留"],
    "Đang giữ": ["Kept", "固定中", "유지 중", "已保留"],
    "Đổi điểm": ["Swap stop", "入れ替え", "장소 변경", "更换地点"],
    "Gợi ý Dạo Việt": ["Suggested by Dạo Việt", "Dạo Việtのおすすめ", "Dạo Việt 추천", "Dạo Việt 推荐"],
    "Bạn đã chọn": ["Your choice", "選択済み", "직접 선택", "已选择"],
    "Bản nháp đã lưu trên trình duyệt này.": ["Draft saved in this browser.", "このブラウザーに下書きを保存しました。", "이 브라우저에 임시 저장했습니다.", "草稿已保存在此浏览器。"],
    "Tự kiểm tra phương tiện, đường vào, giờ mở cửa và thời tiết trong ngày. Pin tham khảo không phải cổng hoặc tuyến đường.": ["Check transport, access, hours and weather. Pins do not mark entrances or routes.", "交通、アクセス、営業時間、天候を確認してください。ピンは入口や経路を示しません。", "교통, 진입로, 운영 시간과 날씨를 확인하세요. 핀은 입구나 경로가 아닙니다.", "请核对交通、入口、开放时间和天气。标记不代表入口或路线。"],
    "Ghi chú nguồn trong danh mục · xác nhận lại giờ, phí và quy định": ["Source notes · confirm hours, fees and rules", "出典メモ · 時間、料金、規則を要確認", "출처 메모 · 시간, 요금, 규정 확인", "资料注释 · 请核对时间、费用和规定"],
    "Tìm quanh địa danh trên Maps hoặc Booking.com. Không có tên khách sạn, giá, đánh giá hoặc phòng trống trên Dạo Việt. Kiểm tra đường đi, ngày ở, số khách, giá và phòng trống tại dịch vụ bạn chọn.": ["Search near a stop on Maps or Booking.com. Check routes, dates, guests, prices and availability there.", "MapsやBooking.comで周辺の宿を検索し、経路、日程、人数、料金、空室をご確認ください。", "Maps나 Booking.com에서 주변 숙소를 찾고 경로, 날짜, 인원, 요금과 빈방을 확인하세요.", "在 Maps 或 Booking.com 搜索附近住宿，确认路线、日期、人数、价格和空房。"],
    "Các điểm được nhóm theo khoảng cách thẳng quanh một điểm mốc. Đây không phải quãng đường bộ hoặc thời gian lái xe.": ["Groups use straight-line distances from a central stop. Actual routes may be longer.", "基準地点からの直線距離でまとめています。実際の道のりは長くなる場合があります。", "기준점에서 직선거리로 묶었습니다. 실제 경로는 더 길 수 있습니다.", "按距中心点的直线距离分组，实际路程可能更长。"],
    "Chọn “Đo khoảng cách thẳng” để tính khoảng cách thẳng tham khảo. Tọa độ tham khảo có thể dùng cho phép tính sơ bộ, nhưng không đại diện lối vào, quãng đường bộ hay thời gian lái xe.": ["Measure the straight line between pins. Check actual entrances, road distance and travel time separately.", "ピン間の直線距離を測定します。入口、道のり、移動時間は別途ご確認ください。", "핀 사이 직선거리를 측정합니다. 입구, 실제 거리와 이동 시간은 별도로 확인하세요.", "测量标记间直线距离。入口、公路里程和行车时间请另行确认。"],
    "Tìm gần khu vực gợi ý trên Google Maps ↗": ["Search nearby on Google Maps ↗", "Google Mapsで周辺検索 ↗", "Google Maps에서 주변 검색 ↗", "在 Google Maps 搜索附近 ↗"],
    "Vị trí tham khảo theo nguồn · không nhất thiết là lối vào": ["Approximate location, not necessarily an entrance", "位置は目安で入口とは限りません", "참고 위치로 입구와 다를 수 있음", "参考位置，未必是入口"],
    "Bản nháp đã lưu trên trình duyệt": ["Draft saved in this browser", "このブラウザーに下書きを保存しました", "이 브라우저에 임시 저장됨", "草稿已保存在此浏览器"],
    "Nhẹ": ["Easy", "軽め", "가벼움", "轻松"],
    "Vừa": ["Moderate", "普通", "보통", "适中"],
    "Nặng": ["Strenuous", "きつめ", "힘듦", "费力"],
    "Hà Giang": ["Ha Giang", "ハザン", "하장", "河江"],
    "Phan Thiết": ["Phan Thiet", "ファンティエット", "판티엣", "藩切"],
    "Đèo và núi đá": ["Passes & karst peaks", "峠と石灰岩の山並み", "고개와 석회암 산", "山口与石山"],
    "Sông và hẻm vực": ["Rivers & canyons", "川と渓谷", "강과 협곡", "河流与峡谷"],
    "Ruộng bậc thang": ["Terraced fields", "棚田", "계단식 논", "梯田"],
    "Biển và gió": ["Sea & wind", "海と風", "바다와 바람", "海与风"],
    "Đồi cát và cảnh quan": ["Sand dunes & scenery", "砂丘と景観", "사구와 풍경", "沙丘与景观"],
    "Làng chài và đời sống": ["Fishing harbor & daily life", "漁港と暮らし", "어촌과 일상", "渔村与生活"],
    "Di sản Chăm": ["Cham heritage", "チャム遺産", "참파 유산", "占族遗产"],
    "03 · Qua miền đá": ["03 · Across rocky highlands", "03 · 石山高原を越えて", "03 · 바위 고원을 지나", "03 · 穿越石山高原"],
    "04 · Miền nắng gió": ["04 · Sun and wind", "04 · 風と陽光の大地", "04 · 햇살과 바람의 땅", "04 · 阳光与海风之地"],
    "Khám phá Hà Giang": ["Explore Ha Giang", "ハザンを探す", "하장 둘러보기", "探索河江"],
    "Khám phá Phan Thiết": ["Explore Phan Thiet", "ファンティエットを探す", "판티엣 둘러보기", "探索藩切"],
    "Tự chọn ở tất cả vùng": ["Any region", "すべての地域", "모든 지역 선택", "所有地区自选"],
    "Tất cả vùng đất": ["All regions", "すべての地域", "모든 지역", "所有地区"],
    "6 địa danh Hà Giang": ["6 places in Ha Giang", "ハザンの6スポット", "하장 6곳", "河江 6 处景点"],
    "6 địa danh Phan Thiết": ["6 places in Phan Thiet", "ファンティエットの6スポット", "판티엣 6곳", "藩切 6 处景点"],
    "Xem 6 địa danh": ["See 6 places", "6スポットを見る", "6곳 보기", "查看 6 处景点"],
    "Dạo Việt · Qua miền đá": ["Dạo Việt · Rocky highlands", "Dạo Việt · 石山高原", "Dạo Việt · 바위 고원", "Dạo Việt · 石山高原"],
    "Dạo Việt · Miền nắng gió": ["Dạo Việt · Sun and wind", "Dạo Việt · 陽光と風", "Dạo Việt · 햇살과 바람", "Dạo Việt · 阳光与海风"],
    "← Các địa danh Hà Giang": ["← Ha Giang places", "← ハザン一覧", "← 하장 목록", "← 河江景点"],
    "← Các địa danh Phan Thiết": ["← Phan Thiet places", "← ファンティエット一覧", "← 판티엣 목록", "← 藩切景点"],
    "Bản làng và cao nguyên": ["Villages & plateaus", "村と高原", "마을과 고원", "村落与高原"],
    "Núi, đảo và kiến trúc": ["Peaks, islands & landmarks", "山・島・建築", "산·섬·건축", "山岛与建筑"],
    "Di sản và tâm linh": ["Heritage & sacred sites", "遺産と信仰", "유산과 신앙", "遗产与信仰"],
    "19 địa danh · 5 nhóm trải nghiệm": ["19 places · 5 experience themes", "19スポット・5テーマ", "19곳 · 5개 테마", "19 处景点 · 5 个主题"],
    "19 địa danh Hà Giang": ["19 places in Ha Giang", "ハザンの19スポット", "하장 19곳", "河江 19 处景点"],
    "19 địa danh Phan Thiết": ["19 places in Phan Thiet", "ファンティエットの19スポット", "판티엣 19곳", "藩切 19 处景点"],
    "Bước vào không gian 3D": ["Enter 3D world", "3D空間へ入る", "3D 공간 들어가기", "进入 3D 空间"],
    "Không gian 3D": ["3D World", "3D空間", "3D 공간", "3D 空间"],
    "Hai chân trời mới": ["Two new horizons", "ふたつの新たな地平", "두 개의 새로운 지평", "两片新视野"],
    "Từ miền đá đến nắng gió": ["From limestone peaks to sea wind", "石山高原から海風へ", "바위 고원에서 해풍까지", "从石山高原到阳光海风"],
    "Xem thêm 2 vùng đất": ["Explore 2 more regions", "さらに2地域を見る", "2개 지역 더 보기", "查看更多 2 个地区"],
    "38 địa danh mới": ["38 new places", "新たな38スポット", "새로운 38곳", "新增 38 处景点"],
    "Không gian 3D tương tác": ["Interactive 3D worlds", "インタラクティブ3D空間", "인터랙티브 3D 공간", "交互式 3D 空间"],
    "Vượt dốc đá vôi, lặng ngắm sông Nho Quế giữa hẻm vực và bước qua mùa lúa vàng cao nguyên.": ["Cross limestone passes, gaze down at the emerald Nho Que River, and wander golden highland terraces.", "石灰岩の峠を越え、渓谷のニョークエ川と黄金色の棚田を巡る旅。", "석회암 고개를 넘어 뇨꿰강 협곡과 황금빛 계단식 논을 거닐어 보세요.", "翻越石灰岩山口，俯瞰碧绿儒桂河与高原金色梯田。"],
    "Đi giữa triền cát trắng Bàu Trắng, đón gió biển Mũi Né và ghé thăm di sản Chăm cổ kính.": ["Walk the ivory dunes of Bau Trang, feel Mui Ne sea breezes, and visit ancient Cham towers.", "白いバウチャン砂丘を歩き、ムイネーの潮風と古代チャム遺跡に出会う旅。", "바우짱 백사구를 거닐고 무이네 해풍과 고대 참파 탑을 만나보세요.", "漫步白沙丘，迎接美奈海风，探访古老占族塔群。"],
    "Bước vào": ["Step inside", "中に入る", "들어가기", "步入其中"],
    "Sáng mây": ["Cloudy dawn", "霧の朝", "구름 낀 아침", "云海清晨"],
    "Giữa trưa": ["Midday", "正午", "한낮", "正午"],
    "Hoàng hôn": ["Sunset", "夕暮れ", "노을", "日落"],
    "Bình minh": ["Sunrise", "日の出", "일출", "日出"],
    "Nắng trưa": ["Bright noon", "真昼の陽射し", "한낮 햇살", "正午阳光"],
    "▾ Ẩn điều khiển": ["▾ Hide controls", "▾ 操作を隠す", "▾ 조작 숨기기", "▾ 隐藏控制"],
    "▴ Hiện điều khiển": ["▴ Show controls", "▴ 操作を表示", "▴ 조작 보기", "▴ 显示控制"],
    "← Quay ra thế giới 3D": ["← Back to 3D world", "← 3D空間へ戻る", "← 3D 공간으로 돌아가기", "← 返回 3D 世界"],
    "← Điểm trước": ["← Previous stop", "← 前へ", "← 이전 장소", "← 上一处"],
    "Điểm tiếp →": ["Next stop →", "次へ →", "다음 장소 →", "下一处 →"],
    "♡ Lưu yêu thích": ["♡ Save favorite", "♡ お気に入り", "♡ 즐겨찾기", "♡ 收藏"],
    "♥ Đã lưu": ["♥ Saved", "♥ 保存済み", "♥ 저장됨", "♥ 已收藏"],
    "+ Thêm vào lịch trình": ["+ Add to planner", "+ 旅程に追加", "+ 일정에 추가", "+ 加入行程"],
    "Xem trang chi tiết →": ["Full detail page →", "詳細ページへ →", "상세 페이지 →", "查看详情页 →"],
    "Nên trải nghiệm": ["Things to experience", "おすすめの体験", "추천 체험", "值得体验"],
    "Lưu ý trước khi đi": ["Before you go", "訪問前の注意", "방문 전 유의사항", "行前提示"],
    "Thời lượng gợi ý": ["Suggested time", "所要時間の目安", "권장 소요 시간", "建议游玩时长"],
    "Đặt lại góc nhìn": ["Reset view", "視点をリセット", "시점 초기화", "重置视角"],
    "Âm thanh": ["Sound", "環境音", "소리", "音效"],
    "🔇 Âm thanh": ["🔇 Sound", "🔇 環境音", "🔇 소리", "🔇 音效"],
    "🔊 Âm thanh": ["🔊 Sound", "🔊 環境音", "🔊 소리", "🔊 音效"],
    "↺ Toàn cảnh": ["↺ Overview", "↺ 全体表示", "↺ 전체 보기", "↺ 全景"],
    "Cao nguyên đá 3D · 19 điểm": ["3D Karst Plateau · 19 stops", "3Dカルスト高原・19地点", "3D 카르스트 고원 · 19곳", "3D 喀斯特高原 · 19 处"],
    "Miền nắng gió 3D · 19 điểm": ["3D Sun & Coast · 19 stops", "3D太陽と海・19地点", "3D 해안과 사구 · 19곳", "3D 阳光海岸 · 19 处"],
    "Xem 19 địa danh": ["See 19 places", "19スポットを見る", "19곳 보기", "查看 19 处景点"],
    "Được truyền tai nhiều nhất": ["Most recommended by travelers", "旅人に語り継がれる名所", "여행자 입소문 명소", "最受口碑推荐"],
    "6 nơi ai đến Hà Giang cũng ghé": ["6 places every Ha Giang traveler visits", "ハザンで誰もが訪れる6つの名所", "하장에서 누구나 들르는 6곳", "去河江必访的 6 个地方"],
    "6 nơi ai đến Phan Thiết cũng ghé": ["6 places every Phan Thiet traveler visits", "ファンティエットで誰もが訪れる6つの名所", "판티엣에서 누구나 들르는 6곳", "去藩切必访的 6 个地方"],
    "Không cần đi hết mọi nơi — đây là những điểm dừng người bản địa và du khách truyền tai nhau mỗi lần trở lại.": [
      "You don't need to see everything — these are the stops locals and returning travelers consistently recommend first.",
      "すべてを回る必要はありません。地元の人やリピーターが真っ先に勧める定番の名所です。",
      "모든 곳을 다 돌 필요는 없습니다. 현지인과 재방문 여행자가 가장 먼저 권하는 대표 명소입니다.",
      "无需跑遍所有角落——这里是最受当地人与回头客口碑推荐的必停之选。"
    ],
    "Sáng sớm hoặc cuối chiều": ["Early morning or late afternoon", "早朝または夕方", "이른 아침 또는 늦은 오후", "清晨或傍晚"],
    "Buổi sáng nắng trong": ["Clear morning sun", "晴れた午前中", "맑은 오전", "晴朗上午"],
    "Giữa buổi sáng": ["Mid-morning", "午前中", "오전 중", "上午"],
    "Chiều nắng xiên": ["Late-afternoon light", "西日の差し込む午後", "해 질 녘 오후", "午后斜阳"],
    "Chiều tối & sáng Chủ nhật": ["Evening & Sunday morning", "夕方・日曜の朝市", "저녁과 일요일 아침", "傍晚及周日清晨"],
    "Quanh ngày": ["Any time of day", "終日", "종일", "全天皆宜"],
    "Bình minh sớm": ["Early sunrise", "日の出の早朝", "이른 일출 시간", "清晨日出"],
    "Chiều hoàng hôn": ["Sunset hour", "夕暮れどき", "해 질 무렵", "日落时分"],
    "Sáng sớm từ 5h30": ["Early morning from 5:30 AM", "早朝5時半頃から", "이른 아침 5시 30분부터", "清晨 5:30 起"],
    "Sáng mát hoặc đầu chiều": ["Cool morning or early afternoon", "涼しい朝または昼過ぎ", "선선한 아침 또는 이른 오후", "凉爽上午或初午"],
    "Chiều mát": ["Late afternoon breeze", "涼しい夕方", "선선한 오후", "傍晚凉风"],
    "Bình minh hoặc chiều lặng gió": ["Sunrise or calm afternoon", "日の出または風の穏やかな午後", "일출 또는 바람 잔잔한 오후", "日出或风平浪静的午后"],
    "Con đèo nhiều người nhắc đến nhất trên đường Hạnh Phúc — vách đá dựng đứng một bên, mây và hẻm vực xanh ngắt phía dưới.": [
      "The most talked-about pass on Happiness Road — sheer limestone cliffs above, drifting clouds and the emerald gorge below.",
      "幸福の道で最も語られる峠。切り立つ石灰岩の崖と、眼下に広がる雲とエメラルド色の渓谷。",
      "행복의 길에서 가장 많이 회자되는 고개. 한쪽은 깎아지른 절벽, 아래로는 구름과 에메랄드빛 협곡이 펼쳐집니다.",
      "幸福路上被提及最多的山口——一侧绝壁耸立，脚下云雾与碧绿峡谷绵延。"
    ],
    "Đoạn sông xanh ngọc kẹp giữa hai vách đá cao chót vót. Ngồi thuyền ngược vào hẻm mới thấy hết vẻ tĩnh lặng kỳ vĩ.": [
      "Jade-green water framed by towering canyon walls. Take a boat deep into Tu San Gorge to feel its monumental stillness.",
      "切り立つ岩壁に挟まれた翡翠色の川。船でトゥサン渓谷へ分け入ってこそ、その圧倒的な静けさを体感できます。",
      "우뚝 솟은 협곡 사이에 흐르는 비취빛 강. 배를 타고 뚜산 협곡 안쪽으로 들어가야 비로소 장엄한 고요가 느껴집니다.",
      "碧绿河水穿行于高耸绝壁之间。乘船驶入图产峡谷深处，方能感受它的壮阔静谧。"
    ],
    "Cột mốc tinh thần vùng cực Bắc ai đi lần đầu cũng muốn đặt chân, ngắm toàn cảnh núi đá và bản làng Lô Lô Chải bên dưới.": [
      "Vietnam's northernmost landmark every first-timer climbs for panoramic views over karst peaks and Lo Lo Chai village.",
      "初めての旅なら誰もが訪れたい最北端の象徴。頂上から石灰岩の山並みとロロチャイ村を一望できます。",
      "처음 하장을 찾는 여행자라면 누구나 오르는 최북단 상징. 정상에서 카르스트 봉우리와 롤로차이 마을이 한눈에 보입니다.",
      "初访河江必登的极北地标，登顶可俯瞰群山石林与山脚下的倮倮寨村落。"
    ],
    "Chín khúc cua uốn lượn kinh điển trên đường lên Đồng Văn. Điểm dừng quen thuộc nơi ai đi qua cũng ngoái lại nhìn cung đường vừa vượt.": [
      "Nine iconic hairpin bends climbing toward Dong Van — the classic turnout where everyone pauses to look back at the road.",
      "ドンヴァンへ続く伝説の九連ヘアピンカーブ。誰もが足を止めて越えてきた道を振り返る定番の展望地です。",
      "동반으로 오르는 길의 상징적인 아홉 굽이 고개. 지나온 산길을 뒤돌아보며 누구나 잠시 멈춰 서는 곳입니다.",
      "通往同文的经典九连发卡弯，几乎每位旅人都会在此停下回望刚翻越的山路。"
    ],
    "Những nếp nhà tường trình mái ngói âm dương hơn trăm tuổi. Ngồi uống ly cà phê nóng khi sương xuống là ký ức khó quên.": [
      "Century-old rammed-earth houses with yin-yang tiled roofs. Sipping hot coffee here as evening mist settles stays with you.",
      "百年以上続く版築土壁と陰陽瓦の町並み。夕霧の中で飲む熱いコーヒーは忘れられない記憶になります。",
      "100년 넘은 흙벽과 음양 기와집이 이어진 거리. 저녁 안개가 내려앉을 때 마시는 따뜻한 커피 한 잔이 오래 남습니다.",
      "百年夯土墙与阴阳瓦老屋错落其间，傍晚起雾时坐着喝杯热咖啡令人难忘。"
    ],
    "Kiến trúc gỗ đá độc đáo ẩn giữa thung lũng thông sa mộc — nơi lưu giữ câu chuyện lịch sử rõ nét nhất trên cao nguyên đá.": [
      "Distinctive stone-and-timber architecture tucked among fir trees, preserving the clearest history of the karst plateau.",
      "杉木立の谷間に佇む石と木の歴史的邸宅。岩の高原で最も色濃く時代を伝える建築遺産です。",
      "삼나무 숲 계곡에 자리한 돌과 나무의 고택. 바위 고원의 역사를 가장 선명하게 간직한 건축 유산입니다.",
      "隐于杉木山谷中的石木老宅，生动留存着岩石高原上最清晰的历史记忆。"
    ],
    "Triền cát trắng nối dài bên hồ nước ngọt lặng gió. Đi lúc trời vừa hửng sáng để đón nắng dịu và thấy trọn vẻ tĩnh của cung đường biển.": [
      "Sweeping white dunes beside a calm freshwater lotus lake — arrive at first light for gentle sun and quiet coastal stillness.",
      "穏やかな淡水湖のほとりに広がる白い砂丘。夜明け直後に訪れると、柔らかな光と静寂を味わえます。",
      "잔잔한 담수호 옆으로 끝없이 이어진 하얀 모래언덕. 해 뜰 무렵 찾으면 부드러운 빛과 고요한 풍경을 만납니다.",
      "洁白沙丘绵延在平静淡水湖畔，清晨微光时前往，最能感受阳光柔和与海岸宁静。"
    ],
    "Gió thổi đổi dáng vân cát mỗi ngày. Điểm đến ai ghé Mũi Né lần đầu cũng rủ nhau leo đồi cát lúc nắng chiều đổ màu cam ấm.": [
      "Wind reshapes the sand ripples daily — Mui Ne's classic sunset climb when late light turns the dunes warm amber.",
      "風とともに毎日姿を変える砂紋。夕暮れ時にオレンジ色の光を浴びて登るのがムイネー定番の体験です。",
      "바람을 따라 매일 결이 바뀌는 모래언덕. 노을이 주황빛으로 물드는 늦은 오후에 오르는 무이네 대표 코스입니다.",
      "风吹沙纹日日变换，黄昏时分在暖橙暮色中登沙丘是初访美奈的经典记忆。"
    ],
    "Nhịp sống thật nhất của phố biển: hàng trăm thúng chai, thuyền cá cập bờ trong nắng sớm và góc vịnh yên bình nhìn từ trên cao.": [
      "The town's truest morning rhythm: hundreds of basket boats and trawlers landing at dawn along a quiet bay overlook.",
      "港町の素顔に出会える朝の風景。朝日のなか数百の丸船と漁船が湾に集まり、高台からの眺めも格別です。",
      "어촌의 가장 진솔한 아침 풍경. 이른 햇살 아래 수백 척의 바구니배와 어선이 닿는 만을 위에서 내려다볼 수 있습니다.",
      "海港最真实的清晨节奏：朝日下数百只圆形竹篮船与渔船靠岸，俯瞰海湾宁静动人。"
    ],
    "Đi chân trần lội dòng suối cạn ngang mắt cá giữa những vách cát đỏ cam và đá vôi trắng — trải nghiệm rất riêng của vùng nắng gió.": [
      "Walk barefoot along an ankle-deep stream carved between red-orange sand cliffs and chalk-white formations.",
      "赤茶色の砂の崖と白い岩肌のあいだを流れる浅い小川を裸足で歩く、ファンティエットならではの体験です。",
      "붉은 모래 절벽과 하얀 석회암 사이로 흐르는 발목 깊이의 얕은 물길을 맨발로 걷는 특별한 체험입니다.",
      "赤足趟过脚踝深的浅溪，穿梭在红橙沙壁与洁白岩层之间，是阳光风城独有的体验。"
    ],
    "Cụm tháp gạch Chăm cổ trên đồi Bà Nài nhìn thẳng ra vịnh Phan Thiết — nơi lắng lại để hiểu chiều sâu văn hóa trước khi xuống biển.": [
      "Ancient red-brick Cham towers atop Ba Nai Hill overlooking Phan Thiet Bay — a quiet pause for heritage before the shore.",
      "バーナイの丘から湾を見渡す古代チャム王国の煉瓦塔群。海へ下りる前に土地の深い歴史に触れられます。",
      "바나이 언덕 위에서 판티엣 만을 굽어보는 고대 참파 붉은 벽돌 탑. 바다로 내려가기 전 역사의 깊이를 느끼는 곳입니다.",
      "巴奈山丘上俯瞰藩切湾的古老占族红砖塔群，在奔向海岸前先感受一段人文厚重。"
    ],
    "Ngọn hải đăng đá hoa cương cổ vươn cao trên hòn đảo nhỏ phía nam thành phố, nổi tiếng với biển trong và khoảnh khắc bình minh yên ả.": [
      "A historic granite lighthouse on a small southern islet, loved for clear water and peaceful sunrise horizons.",
      "南の小さな島に立つ歴史ある花崗岩の灯台。澄んだ海と穏やかな日の出の水平線で愛されています。",
      "도시 남쪽 작은 섬 위에 우뚝 선 고풍스러운 화강암 등대. 맑은 바다와 고요한 일출 풍경으로 사랑받습니다.",
      "矗立在城南小岛上的百年花岗岩灯塔，以清澈海水与宁静日出视野闻名。"
    ],
    "Gợi ý theo nhịp đi": ["Choose your pace", "旅のスタイルから選ぶ", "여행 스타일별 추천", "按节奏选择玩法"],
    "Lần đầu đi 2N1Đ": ["First visit · 2D1N highlights", "初めての2日1泊モデル", "첫 여행 1박 2일 추천", "首次 2天1夜 精选"],
    "Dốc Thẩm Mã, Dinh thự họ Vương, Phố cổ Đồng Văn, Đèo Mã Pí Lèng và Sông Nho Quế.": [
      "Tham Ma Slope, Vuong Mansion, Dong Van Old Quarter, Ma Pi Leng Pass, and Nho Que River.",
      "タムマー坂、ヴオン家邸宅、ドンヴァン旧市街、マーピーレン峠、ニョークエ川を巡る王道ルート。",
      "탐마 고개, 브엉 가문 저택, 동반 구시가지, 마피렝 고개, 뇨꿰강을 잇는 핵심 코스.",
      "坡马坡、王氏宅院、同文古镇、马皮楞山口与儒桂河核心线。"
    ],
    "Lên lịch trình": ["Plan itinerary", "旅程を作る", "일정 짜기", "定制行程"],
    "Săn mây và cung đèo": ["Cloud hunting & mountain passes", "雲海と峠を巡る", "운해와 산악 고개", "追云海与山路"],
    "Xem trước ánh sáng bình minh, giữa trưa và hoàng hôn trên 19 điểm dừng trong không gian 3D.": [
      "Preview dawn, midday, and sunset light across all 19 stops inside the 3D world.",
      "19スポットの夜明け・正午・夕暮れの光の移ろいを3D空間でひと足先に体験できます。",
      "19개 지점의 새벽, 한낮, 노을 빛 변화를 3D 공간에서 미리 살펴보세요.",
      "在 3D 空间内抢先预览 19 处地标清晨、正午与日落的光影变化。"
    ],
    "Văn hóa & chợ phiên": ["Culture & highland markets", "文化と高原の朝市", "문화와 고산 장터", "人文与高原集市"],
    "Lọc ngay các điểm di sản, kiến trúc trình tường và chợ phiên vùng cao để đi chậm hơn.": [
      "Filter heritage landmarks, rammed-earth houses, and highland markets for a slower pace.",
      "歴史遺産や土壁建築、高原の市場だけを絞り込んで、ゆっくり巡ることができます。",
      "유산 명소와 흙벽 건축, 고산 장터만 골라 여유롭게 둘러보세요.",
      "一键筛选文化遗产、夯土民居与高原集市，放慢脚步细看。"
    ],
    "Lọc điểm văn hóa": ["Filter cultural stops", "文化スポットで絞る", "문화 명소만 보기", "筛选人文景点"],
    "Suối Tiên, Làng chài Mũi Né, Đồi cát bay, Bàu Trắng và buổi chiều trên đồi Pô Sah Inư.": [
      "Fairy Stream, Mui Ne Fishing Harbor, Red Sand Dunes, Bau Trang, and sunset at Po Sah Inu Towers.",
      "妖精の渓流、ムイネー漁港、赤い砂丘、バウチャン、午後のポーサイヌ塔を巡る定番コース。",
      "요정의 샘, 무이네 어촌, 붉은 모래언덕, 바우짱, 포사이누 사원을 잇는 대표 코스.",
      "仙女溪、美奈渔村、红沙丘、白沙丘与婆萨努塔午后线。"
    ],
    "Đón bình minh & hoàng hôn": ["Sunrise & sunset routes", "日の出と夕暮れ", "일출과 노을 명소", "日出与日落路线"],
    "Thử góc nhìn và ánh sáng theo giờ trên 19 điểm dừng vùng biển nắng gió trong không gian 3D.": [
      "Preview viewpoints and golden-hour light across all 19 coastal stops in 3D.",
      "太陽と風の海辺にある19スポットの視点と光の表情を3Dで体験できます。",
      "햇살과 바람의 해안 19개 지점 시점과 시간대별 빛을 3D 공간에서 미리 감상하세요.",
      "在 3D 空间内体验阳光海岸 19 处地标不同时间的视角与光影。"
    ],
    "Đời sống & di sản Chăm": ["Coastal life & Cham heritage", "暮らしとチャム遺産", "어촌의 삶과 참파 유산", "渔港生活与占族遗产"],
    "Lọc ngay nhóm di sản, tâm linh và các điểm lịch sử lâu đời quanh phố biển Phan Thiết.": [
      "Filter Cham towers, historic schools, and sacred coastal sites around Phan Thiet.",
      "チャム遺跡や歴史建築、海辺の信仰スポットだけを絞り込んで探せます。",
      "참파 유산과 신앙 공간, 판티엣 해안의 역사 명소만 골라보세요.",
      "一键筛选占族古塔、历史遗迹与海滨信仰地标。"
    ],
    "Lọc điểm di sản": ["Filter heritage stops", "遺産スポットで絞る", "유산 명소만 보기", "筛选人文遗产"],
    "Vách đá vôi tai mèo, mây sớm trên cung đường đèo, dòng sông xanh trong hẻm vực và những triền ruộng bậc thang vùng cực Bắc.": [
      "Cat-ear limestone peaks, early mist curling over mountain passes, emerald canyon rivers, and northern terraced valleys.",
      "鋸歯状の石灰岩峰、峠を包む朝霧、渓谷を流れる翡翠色の川、そして最北の棚田。",
      "날카로운 석회암 봉우리와 산길의 아침 안개, 협곡을 흐르는 맑은 강, 최북단 계단식 논이 펼쳐집니다.",
      "喀斯特石峰、山路晨雾、峡谷碧水与极北层叠梯田。"
    ],
    "Biển đầy gió ở Mũi Né, triền cát trắng bên hồ nước ngọt, khe suối vách đỏ và dấu ấn tháp gạch Chăm trên đồi Bà Nài.": [
      "Wind-swept Mui Ne shores, white dunes framing freshwater lakes, red-walled streams, and ancient Cham towers on Ba Nai Hill.",
      "風渡るムイネーの海、淡水湖を縁取る白い砂丘、赤い崖の渓流、バーナイの丘の古代チャム塔。",
      "바람 가득한 무이네 바다와 담수호 옆 하얀 모래언덕, 붉은 절벽 계곡, 바나이 언덕의 고대 참파 탑.",
      "海风拂面的美奈海岸、淡水湖畔白沙丘、红崖溪谷与巴奈山古占婆塔。"
    ],
    "Hà Giang — qua miền đá, đi chậm, nhìn kỹ.": [
      "Ha Giang — across rocky highlands, go slowly, look closely.",
      "ハザン — 石山高原を越えて、ゆっくり歩き、じっくり見る。",
      "하장 — 바위 고원을 지나, 천천히 걷고 깊이 바라보다.",
      "河江 — 穿越石山高原，慢行，细看。"
    ],
    "Phan Thiết — miền nắng gió, đi chậm, nhìn kỹ.": [
      "Phan Thiet — sun and wind, go slowly, look closely.",
      "ファンティエット — 風と陽光の大地、ゆっくり歩き、じっくり見る。",
      "판티엣 — 햇살과 바람의 땅, 천천히 걷고 깊이 바라보다.",
      "藩切 — 阳光与海风之地，慢行，细看。"
    ],
    "Lưu ý địa giới: trên bản đồ hiện hành sau sắp xếp hành chính, khu vực Hà Giang thuộc tỉnh Tuyên Quang. Dạo Việt giữ tên gọi vùng du lịch quen thuộc để bạn dễ tra cứu và lập hành trình.": [
      "Boundary note: following current administrative updates, the Ha Giang area is part of Tuyen Quang province on official maps. Dạo Việt keeps the familiar travel region name for clarity.",
      "行政区分について：現在の行政再編後の地図ではハザン地域はトゥエンクアン省に属しますが、Dạo Việtでは旅の案内のため馴染み深い地域名を使用しています。",
      "행정구역 안내: 현행 행정 개편 지도상 하장 지역은 뚜옌꽝성에 속하지만, Dạo Việt은 여행자 편의를 위해 익숙한 지역명을 유지합니다.",
      "区划说明：按现行行政区划调整，河江地区在地图上归属宣光省；Dạo Việt 保留习惯旅游地名，方便查询与规划行程。"
    ],
    "Lưu ý địa giới: trên bản đồ hiện hành sau sắp xếp hành chính, khu vực Phan Thiết – Mũi Né – Bàu Trắng thuộc tỉnh Lâm Đồng. Dạo Việt giữ tên vùng biển Phan Thiết để bạn dễ tra cứu.": [
      "Boundary note: following current administrative updates, Phan Thiet – Mui Ne – Bau Trang belongs to Lam Dong province on official maps. Dạo Việt keeps the familiar coastal name for clarity.",
      "行政区分について：現在の行政再編後の地図ではファンティエット〜ムイネー〜バウチャン地域はラムドン省に属しますが、Dạo Việtでは馴染み深い海辺の地域名を維持しています。",
      "행정구역 안내: 현행 행정 개편 지도상 판티엣–무이네–바우짱 일대는 럼동성에 속하지만, Dạo Việt은 검색 편의를 위해 익숙한 해변 지역명을 유지합니다.",
      "区划说明：按现行行政区划调整，藩切—美奈—白沙丘一带在地图上归属林同省；Dạo Việt 保留熟悉的滨海地名以便检索。"
    ],
    "Điểm đến tiêu biểu": [
      "Featured destinations",
      "代表的なスポット",
      "대표 명소",
      "精选目的地"
    ],
    "Ba điểm dừng tiêu biểu trên cao nguyên đá để cảm nhận trọn cung đèo, hẻm vực và vùng cực Bắc.": [
      "Three signature stops across the karst plateau to take in high mountain passes, deep canyons, and the far north.",
      "カルスト高原の峠、深い渓谷、最北端の風土を味わえる代表的な3つの立ち寄り先です。",
      "카르스트 고원의 고갯길과 깊은 협곡, 최북단의 풍경을 온전히 느끼기 좋은 대표 명소 세 곳입니다.",
      "石山高原上的三处代表性停留点，带您感受盘山隘口、深邃峡谷与极北风光。"
    ],
    "Ba điểm dừng tiêu biểu để cảm nhận cát trắng, nhịp sống làng chài và nắng gió biển Mũi Né.": [
      "Three signature stops to experience white sand dunes, coastal fishing life, and the sun-swept Mui Ne shore.",
      "白い砂丘、漁村の暮らし、陽光と潮風に包まれるムイネーの海を体感できる代表的な3スポットです。",
      "하얀 모래언덕과 어촌의 일상, 햇살과 바람이 머무는 무이네 바다를 느끼기 좋은 대표 명소 세 곳입니다.",
      "三处代表性停留点，感受白沙丘、渔村日常与美奈阳光海风。"
    ],
    "Xem thêm thông tin": [
      "More details",
      "詳細を見る",
      "더 많은 정보 보기",
      "查看更多信息"
    ],
    "Xem chi tiết →": [
      "View details →",
      "詳細を見る →",
      "자세히 보기 →",
      "查看详情 →"
    ],
    "＋ Thêm vào chuyến đi": [
      "＋ Add to trip",
      "＋ 旅リストに追加",
      "＋ 여행 목록에 추가",
      "＋ 加入行程清单"
    ],
    "✓ Đã chọn": [
      "✓ Added",
      "✓ 選択済み",
      "✓ 선택됨",
      "✓ 已选入"
    ],
    "Thêm vào chuyến đi": [
      "Add to trip",
      "旅リストに追加",
      "여행 목록에 추가",
      "加入行程清单"
    ],
    "Đã chọn": [
      "Added",
      "選択済み",
      "선택됨",
      "已选入"
    ],
    "Chuyến đi": [
      "Trip list",
      "旅リスト",
      "여행 목록",
      "行程清单"
    ],
    "Danh sách chuyến đi": [
      "Trip selection",
      "旅の選択リスト",
      "내 여행 목록",
      "我的行程清单"
    ],
    "Điểm dừng đã chọn từ Dạo Việt": [
      "Selected places from Dạo Việt",
      "Dạo Việtで選んだ立ち寄り先",
      "Dạo Việt에서 선택한 장소",
      "从 Dạo Việt 选中的停留点"
    ],
    "＋ Thêm vào lịch hiện tại": [
      "＋ Add to current plan",
      "＋ 現在のプランに追加",
      "＋ 현재 일정에 추가",
      "＋ 加入当前行程"
    ],
    "↻ Tạo chuyến đi mới": [
      "↻ Start a new trip",
      "↻ 新しい旅を作成",
      "↻ 새 여행 만들기",
      "↻ 新建行程"
    ],
    "＋ Tạo lịch trình từ danh sách này": [
      "＋ Create itinerary from list",
      "＋ このリストから旅程を作成",
      "＋ 이 목록으로 일정 만들기",
      "＋ 根据此清单生成行程"
    ],
    "Xoá danh sách chọn": [
      "Clear selection",
      "選択リストを空にする",
      "선택 목록 비우기",
      "清空所选清单"
    ],
    "Tất cả vùng đất": [
      "All regions",
      "すべての地域",
      "모든 지역",
      "全部地区"
    ],
    "Tự chọn ở tất cả vùng": [
      "Pick across all regions",
      "全地域から自由に選ぶ",
      "모든 지역에서 직접 선택",
      "从全部地区自选"
    ],
    "Tạo lịch trình nhiều ngày cho cả 4 vùng đất": [
      "Build a multi-day itinerary across all 4 regions",
      "4地域に対応した複数日の旅程を組む",
      "4개 지역 모두에 맞춘 여러 날 일정을 짜 보세요",
      "为四大目的地规划多日行程"
    ]
  };
  for (const [source, values] of Object.entries(labels)) {
    ['en', 'ja', 'ko', 'zh-Hans'].forEach((code, index) => { strings[code][source] = values[index]; });
  }
})();

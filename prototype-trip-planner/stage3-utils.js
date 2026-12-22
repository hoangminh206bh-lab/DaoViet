/* Stage 3 estimates and calculations shared by the browser planner and Node checks. */
(function registerStage3Utils(root, factory) {
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.DAO_VIET_STAGE3 = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function createStage3Utils() {
  'use strict';

  var MAX_MONEY = 1000000000000;
  var COST_ITEMS = [
    { id: 'transport', label: 'Đi lại (không gồm nhiên liệu)', input: 'cost-transport', defaultBasis: 'shared' },
    { id: 'fuel', label: 'Nhiên liệu', input: 'cost-fuel', defaultBasis: 'shared' },
    { id: 'roadFees', label: 'Phí đường & gửi xe', input: 'cost-road-fees', defaultBasis: 'shared' },
    { id: 'stay', label: 'Lưu trú (tổng)', input: 'cost-stay', defaultBasis: 'shared' },
    { id: 'entry', label: 'Vé tham quan', input: 'cost-entry', defaultBasis: 'person' },
    { id: 'services', label: 'Dịch vụ / hoạt động', input: 'cost-services', defaultBasis: 'person' },
    { id: 'food', label: 'Ăn uống', input: 'cost-food', defaultBasis: 'person' },
    { id: 'contingency', label: 'Dự phòng', input: 'cost-contingency', defaultBasis: 'shared' },
    { id: 'other', label: 'Khoản khác', input: 'cost-other', defaultBasis: 'shared' }
  ];

  var VISIT_GUIDANCE = {
    'dalat:xuanhuong': { visitMinutes: [45, 75], recommendedTime: 'Sáng sớm hoặc chiều muộn', effort: 'Nhẹ' },
    'dalat:lamvien': { visitMinutes: [45, 60], recommendedTime: 'Buổi sáng hoặc chiều muộn', effort: 'Nhẹ' },
    'dalat:langbiang': { visitMinutes: [120, 180], recommendedTime: 'Buổi sáng; hỏi lịch jeep trước khi đi', effort: 'Vừa đến cao' },
    'dalat:caudat': { visitMinutes: [90, 150], recommendedTime: 'Ban ngày; hỏi cơ sở về lối khách trước', effort: 'Nhẹ đến vừa' },
    'dalat:ga': { visitMinutes: [45, 75], recommendedTime: 'Trong giờ tham quan đã xác nhận', effort: 'Nhẹ' },
    'dalat:dinh': { visitMinutes: [60, 90], recommendedTime: 'Trong giờ mở cửa đã xác nhận', effort: 'Nhẹ đến vừa' },
    'dalat:datanla': { visitMinutes: [90, 150], recommendedTime: 'Buổi sáng hoặc đầu giờ chiều', effort: 'Vừa' },
    'dalat:thunglungtinhyeu': { visitMinutes: [180, 300], recommendedTime: 'Buổi sáng hoặc đầu giờ chiều', effort: 'Vừa' },
    'dalat:truclam': { visitMinutes: [45, 75], recommendedTime: 'Ngoài giờ lễ, trong khung đón khách đã xác nhận', effort: 'Vừa' },
    'dalat:tuyenlam': { visitMinutes: [60, 120], recommendedTime: 'Ban ngày; hỏi lịch và giá thuyền nếu đi', effort: 'Nhẹ đến vừa' },
    'dalat:vuonhoa': { visitMinutes: [60, 90], recommendedTime: 'Buổi sáng hoặc chiều mát, sau khi kiểm tra giờ mở cửa', effort: 'Nhẹ' },
    'dalat:nhathotho': { visitMinutes: [20, 40], recommendedTime: 'Ngoài giờ lễ; xem thông báo của Giáo phận', effort: 'Nhẹ' },
    'dalat:linhphuoc': { visitMinutes: [60, 90], recommendedTime: 'Buổi sáng hoặc đầu giờ chiều; hỏi giờ lên tháp', effort: 'Nhẹ đến vừa' },
    'dalat:domainemarie': { visitMinutes: [30, 60], recommendedTime: 'Buổi sáng; tránh giờ lễ và xác nhận lịch', effort: 'Nhẹ' },
    'dalat:chodem': { visitMinutes: [60, 120], recommendedTime: 'Buổi tối; thống nhất điểm hẹn nếu đi nhóm', effort: 'Nhẹ' },
    'dalat:ca-phe-tung': { visitMinutes: [30, 60], recommendedTime: 'Chiều tối; hỏi giờ mở cửa ngay tại quán', effort: 'Nhẹ' },
    'dalat:bao-tang-lam-dong': { visitMinutes: [60, 90], recommendedTime: 'Ban ngày, trong giờ mở cửa của bảo tàng; hỏi quầy vé trước', effort: 'Nhẹ' },
    'dalat:bao-tang-tra-long-dinh': { visitMinutes: [90, 180], recommendedTime: 'Ban ngày, trong giờ mở cửa của bảo tàng; xác nhận gói và giờ trước khi đi', effort: 'Nhẹ' },
    'dalat:cap-treo-da-lat': { visitMinutes: [90, 150], recommendedTime: 'Sáng sớm hoặc đầu giờ chiều khi trời quang; hỏi giờ chạy trước', effort: 'Vừa' },
    'vung-tau:bai-sau': { visitMinutes: [60, 120], recommendedTime: 'Sáng sớm hoặc chiều muộn; xem cờ cứu hộ trước khi xuống nước', effort: 'Nhẹ' },
    'vung-tau:thap-quang-truong-tam-thang': { visitMinutes: [30, 60], recommendedTime: 'Chiều muộn, nếu quảng trường đang mở', effort: 'Nhẹ' },
    'vung-tau:bach-dinh': { visitMinutes: [60, 90], recommendedTime: 'Trong giờ mở cửa được đơn vị quản lý xác nhận', effort: 'Nhẹ đến vừa' },
    'vung-tau:bai-truoc': { visitMinutes: [45, 75], recommendedTime: 'Cuối buổi chiều để dạo/ngắm vịnh', effort: 'Nhẹ' },
    'vung-tau:hai-dang-vung-tau': { visitMinutes: [60, 120], recommendedTime: 'Ban ngày, sau khi xác nhận giờ và lối tiếp cận', effort: 'Vừa' },
    'vung-tau:mui-nghinh-phong': { visitMinutes: [45, 90], recommendedTime: 'Sáng hoặc chiều khi thời tiết và gió thuận', effort: 'Vừa' },
    'vung-tau:tuong-chua-kito-vua': { visitMinutes: [90, 150], recommendedTime: 'Buổi sáng, nếu Trung tâm mở đón khách', effort: 'Cao' },
    'vung-tau:dinh-than-thang-tam': { visitMinutes: [45, 75], recommendedTime: 'Ban ngày; tránh làm gián đoạn nghi lễ', effort: 'Nhẹ' },
    'vung-tau:nha-lon-long-son': { visitMinutes: [60, 120], recommendedTime: 'Ban ngày; hỏi người trông coi về giờ và lối vào', effort: 'Nhẹ đến vừa' },
    'dalat:thac-prenn': { visitMinutes: [60, 90], recommendedTime: 'Ban ngày, sau khi kiểm tra lối tham quan được mở', effort: 'Vừa' },
    'dalat:thung-lung-vang': { visitMinutes: [90, 150], recommendedTime: 'Ban ngày; dự trù thêm thời gian di chuyển từ trung tâm', effort: 'Vừa' },
    'vung-tau:ho-may-park': { visitMinutes: [180, 240], recommendedTime: 'Ban ngày; hỏi giờ cáp treo và giờ khu trò chơi trước', effort: 'Vừa' },
    'vung-tau:thich-ca-phat-dai': { visitMinutes: [45, 90], recommendedTime: 'Ban ngày, ngoài giờ lễ; hỏi lịch mở tại chỗ', effort: 'Vừa' },
    'dalat:ho-than-tho': { visitMinutes: [30, 60], recommendedTime: 'Buổi sáng sớm; kiểm tra giờ mở cổng khu du lịch trước', effort: 'Nhẹ' },
    'dalat:chua-linh-son': { visitMinutes: [30, 60], recommendedTime: 'Ngoài giờ lễ; giữ yên tĩnh trong khuôn viên chùa', effort: 'Nhẹ' },
    'vung-tau:bao-tang-ba-ria-vung-tau': { visitMinutes: [45, 90], recommendedTime: 'Ban ngày, sau khi kiểm tra giờ mở cửa của bảo tàng', effort: 'Nhẹ' },
    'vung-tau:xom-chai-long-son': { visitMinutes: [120, 180], recommendedTime: 'Ban ngày; hỏi giờ phà và đơn vị đón khách trước khi ra đảo', effort: 'Vừa' },
    'vung-tau:hon-ba': { visitMinutes: [120, 240], recommendedTime: 'Chỉ đi khi thuỷ triều và đơn vị vận chuyển cho phép; không mặc định trong lịch', effort: 'Cao' },
    'vung-tau:cho-xom-luoi': { visitMinutes: [45, 90], recommendedTime: 'Buổi sáng khi quầy còn hàng; hỏi giá theo cân và phí chế biến tại sạp', effort: 'Nhẹ' },
    'vung-tau:aqua-adventure': { visitMinutes: [180, 300], recommendedTime: 'Ban ngày theo lịch vận hành; kiểm tra giờ và điều kiện từng trò trước khi vào', effort: 'Vừa đến cao' },
    'ha-giang:deo-ma-pi-leng': { visitMinutes: [45, 90], recommendedTime: 'Sáng sớm hoặc cuối chiều; kiểm tra tầm nhìn và đỗ xe ở lề rộng an toàn', effort: 'Vừa' },
    'ha-giang:song-nho-que': { visitMinutes: [120, 180], recommendedTime: 'Ban ngày; hỏi trước lịch thuyền và tình trạng dòng chảy theo mùa', effort: 'Vừa' },
    'ha-giang:cot-co-lung-cu': { visitMinutes: [60, 90], recommendedTime: 'Buổi sáng khi trời quang; mang giày bám tốt để leo bậc đá', effort: 'Vừa đến cao' },
    'ha-giang:pho-co-dong-van': { visitMinutes: [60, 120], recommendedTime: 'Buổi sáng sớm hoặc chiều tối; giữ yên tĩnh khi đi quanh nhà dân', effort: 'Nhẹ' },
    'ha-giang:dinh-vua-meo': { visitMinutes: [45, 75], recommendedTime: 'Ban ngày trong giờ mở cửa; kiểm tra vé tham quan tại cổng', effort: 'Nhẹ' },
    'ha-giang:hoang-su-phi': { visitMinutes: [240, 360], recommendedTime: 'Nên dành nửa ngày đến một ngày; kiểm tra đường bản và thời tiết trước', effort: 'Cao' },
    'ha-giang:doc-tham-ma': { visitMinutes: [20, 40], recommendedTime: 'Ban ngày khi trời quang; chỉ dừng ở bãi rộng đỉnh dốc', effort: 'Nhẹ đến vừa' },
    'ha-giang:doc-bac-sum': { visitMinutes: [20, 30], recommendedTime: 'Sáng sớm hoặc ban ngày; chú ý sương mù làm giảm tầm nhìn', effort: 'Nhẹ' },
    'ha-giang:nui-doi-quan-ba': { visitMinutes: [30, 45], recommendedTime: 'Buổi sáng hoặc chiều nắng nhẹ khi không bị mây che khuất', effort: 'Nhẹ' },
    'ha-giang:bai-da-mat-trang': { visitMinutes: [30, 60], recommendedTime: 'Sáng hoặc chiều mát; mang giày đế bám tốt vì đá tai mèo sắc', effort: 'Vừa' },
    'ha-giang:thung-lung-du-gia': { visitMinutes: [180, 300], recommendedTime: 'Nên kết hợp nghỉ nửa ngày; kiểm tra đường nhỏ và thác nước theo mùa', effort: 'Vừa' },
    'ha-giang:giang-chu-phin': { visitMinutes: [30, 60], recommendedTime: 'Sáng hoặc chiều muộn; dừng ở đoạn đường thẳng có lề rộng', effort: 'Nhẹ' },
    'ha-giang:cho-phien-meo-vac': { visitMinutes: [60, 120], recommendedTime: 'Sáng sớm vào ngày họp phiên cuối tuần; kiểm tra lịch phiên trước', effort: 'Nhẹ' },
    'ha-giang:cho-tinh-khau-vai': { visitMinutes: [60, 120], recommendedTime: 'Ban ngày; lễ hội chính thường vào cuối tháng 3 âm lịch, ngày thường khá vắng', effort: 'Vừa' },
    'ha-giang:cot-moc-km0-ha-giang': { visitMinutes: [15, 30], recommendedTime: 'Sáng sớm hoặc chiều tối; giữ gọn gàng khu vực quảng trường', effort: 'Nhẹ' },
    'ha-giang:cau-treo-ban-nhung': { visitMinutes: [20, 40], recommendedTime: 'Ban ngày khi nắng rõ; đi chậm và tôn trọng người dân qua cầu', effort: 'Nhẹ' },
    'ha-giang:ruong-bac-thang-yen-minh': { visitMinutes: [20, 40], recommendedTime: 'Sáng sớm hoặc chiều nắng xiên; không bước xuống ruộng của dân', effort: 'Nhẹ' },
    'ha-giang:thung-lung-pa-vi': { visitMinutes: [60, 90], recommendedTime: 'Buổi chiều hoặc sáng sớm; giữ trật tự trong khuôn viên làng văn hóa', effort: 'Nhẹ' },
    'ha-giang:cao-nguyen-sa-phin': { visitMinutes: [30, 60], recommendedTime: 'Buổi sáng nắng nhẹ; kết hợp chung lượt thăm Dinh thự họ Vương', effort: 'Nhẹ' },
    'phan-thiet:mui-ne': { visitMinutes: [60, 180], recommendedTime: 'Sáng sớm để đi dạo hoặc trưa–chiều khi gió lên; chọn đoạn bãi công cộng an toàn', effort: 'Nhẹ đến vừa' },
    'phan-thiet:bau-trang': { visitMinutes: [90, 120], recommendedTime: 'Sáng sớm trước bình minh hoặc chiều muộn để tránh nắng gắt', effort: 'Vừa' },
    'phan-thiet:doi-cat-bay': { visitMinutes: [45, 90], recommendedTime: 'Sáng sớm hoặc hoàng hôn; tránh khung 11:00–14:30 vì cát rất nóng', effort: 'Vừa' },
    'phan-thiet:suoi-tien-mui-ne': { visitMinutes: [45, 60], recommendedTime: 'Buổi sáng sớm; tránh đi khi mưa lớn nước chảy xiết', effort: 'Nhẹ' },
    'phan-thiet:lang-chai-mui-ne': { visitMinutes: [30, 60], recommendedTime: 'Sáng sớm (6:00–8:00) khi thuyền cá cập bến hoặc chiều muộn', effort: 'Nhẹ' },
    'phan-thiet:thap-po-sah-inu': { visitMinutes: [45, 60], recommendedTime: 'Chiều muộn nắng xiên; ăn mặc lịch sự tại điểm di tích', effort: 'Nhẹ đến vừa' },
    'phan-thiet:bai-da-ong-dia': { visitMinutes: [30, 60], recommendedTime: 'Sáng sớm hoặc cuối chiều dịu nắng; tránh đá trơn rêu khi sóng lớn', effort: 'Nhẹ' },
    'phan-thiet:bai-bien-co-thach': { visitMinutes: [60, 120], recommendedTime: 'Bình minh hoặc hoàng hôn; bước chậm trên bãi đá rêu', effort: 'Vừa' },
    'phan-thiet:thac-ta-pua': { visitMinutes: [60, 120], recommendedTime: 'Ban ngày; kiểm tra thời tiết vì mùa mưa nước xiết và đường ẩm trơn', effort: 'Vừa' },
    'phan-thiet:toan-canh-phan-thiet': { visitMinutes: [60, 120], recommendedTime: 'Sáng sớm hoặc chiều muộn dọc công viên Đồi Dương', effort: 'Nhẹ' },
    'phan-thiet:canh-dong-dien-gio-tuy-phong': { visitMinutes: [20, 30], recommendedTime: 'Buổi sáng hoặc chiều nắng xiên; dừng đúng lề đường an toàn', effort: 'Nhẹ' },
    'phan-thiet:hai-dang-ke-ga': { visitMinutes: [90, 150], recommendedTime: 'Sáng sớm khi thủy triều và sóng êm; hỏi trước phương tiện ra đảo', effort: 'Vừa' },
    'phan-thiet:dinh-van-thuy-tu': { visitMinutes: [45, 60], recommendedTime: 'Ban ngày trong giờ mở cửa; giữ thái độ trang nghiêm trong khu thờ cúng', effort: 'Nhẹ' },
    'phan-thiet:truong-duc-thanh': { visitMinutes: [45, 60], recommendedTime: 'Ban ngày trong giờ đón khách; ăn mặc chỉnh tề', effort: 'Nhẹ' },
    'phan-thiet:nui-ta-cu': { visitMinutes: [120, 180], recommendedTime: 'Buổi sáng; hỏi trước lịch cáp treo nếu không đi bộ leo núi', effort: 'Vừa đến cao' },
    'phan-thiet:ga-phan-thiet': { visitMinutes: [15, 30], recommendedTime: 'Ban ngày hoặc chiều; không ảnh hưởng lối đi hành khách', effort: 'Nhẹ' },
    'phan-thiet:nha-tho-phan-thiet': { visitMinutes: [20, 30], recommendedTime: 'Ngoài giờ lễ; giữ yên tĩnh trong khuôn viên nhà thờ', effort: 'Nhẹ' },
    'phan-thiet:dao-phu-quy': { visitMinutes: [360, 480], recommendedTime: 'Đảo xa bờ cần kiểm tra lịch tàu cao tốc và thời tiết biển; thường phù hợp ghép thành một ngày riêng hoặc ở lại đảo', effort: 'Cao' },
    'phan-thiet:bai-ca-duoc': { visitMinutes: [30, 60], recommendedTime: 'Bình minh hoặc chiều mát; không bước sát rìa vách đá khi gió mạnh', effort: 'Vừa' }
  };

  function finiteNumber(value, allowZero) {
    if (value === null || value === undefined || value === '') return null;
    var number = Number(value);
    if (!Number.isFinite(number) || number < (allowZero ? 0 : Number.MIN_VALUE)) return null;
    return number;
  }

  function validMoney(value) {
    var number = finiteNumber(value, true);
    return number !== null && number <= MAX_MONEY ? Math.round(number) : null;
  }

  function estimateRoomCost(rooms, nights, pricePerRoomPerNight) {
    var roomCount = finiteNumber(rooms, false);
    var nightCount = finiteNumber(nights, true);
    var nightlyRate = validMoney(pricePerRoomPerNight);
    if (roomCount === null || nightCount === null || nightlyRate === null
      || !Number.isInteger(roomCount) || !Number.isInteger(nightCount)
      || roomCount > 20 || nightCount > 30) return null;
    var total = roomCount * nightCount * nightlyRate;
    return Number.isFinite(total) && total <= MAX_MONEY ? Math.round(total) : null;
  }

  function estimateFuel(roadDistanceKm, consumptionLPer100Km, pricePerLitre) {
    var distance = finiteNumber(roadDistanceKm, false);
    var consumption = finiteNumber(consumptionLPer100Km, false);
    var price = finiteNumber(pricePerLitre, false);
    if (distance === null || consumption === null || price === null
      || distance > 100000 || consumption > 100 || price > 10000000) return null;
    var litres = distance * consumption / 100;
    var total = Math.round(litres * price);
    if (!Number.isFinite(total) || total > MAX_MONEY) return null;
    return { litres: litres, total: total };
  }

  function calculateBudget(costs, bases, travellers, budget, costItems) {
    costs = costs && typeof costs === 'object' ? costs : {};
    bases = bases && typeof bases === 'object' ? bases : {};
    var people = Math.min(20, Math.max(1, Math.round(Number(travellers) || 1)));
    var items = Array.isArray(costItems) ? costItems : COST_ITEMS;
    var entries = items.map(function (item) {
      var amount = validMoney(costs[item.id]);
      var basis = bases[item.id] === 'person' ? 'person' : 'shared';
      return {
        item: item,
        id: item.id,
        label: item.label,
        amount: amount,
        basis: basis,
        groupTotal: amount === null ? null : amount * (basis === 'person' ? people : 1)
      };
    });
    var supplied = entries.filter(function (entry) { return entry.amount !== null; });
    var missing = entries.filter(function (entry) { return entry.amount === null; });
    var total = supplied.length ? supplied.reduce(function (sum, entry) { return sum + entry.groupTotal; }, 0) : null;
    var safeTotal = total !== null && Number.isFinite(total) && total <= MAX_MONEY ? Math.round(total) : null;
    var limit = validMoney(budget);
    return {
      entries: entries,
      supplied: supplied,
      missing: missing,
      hasCosts: supplied.length > 0,
      complete: missing.length === 0,
      total: safeTotal,
      perPerson: safeTotal === null ? null : safeTotal / people,
      budget: limit,
      remainingOnKnownCosts: safeTotal === null || limit === null ? null : limit - safeTotal,
      travellers: people
    };
  }

  function hasReferenceCoordinate(place) {
    var point = place && (place.referenceCoordinates || place.coordinates);
    return Boolean(point && Number.isFinite(point.latitude) && Number.isFinite(point.longitude)
      && (point.status === 'source-backed' || point.status === 'verified'));
  }

  function lodgingCandidates(places, distanceFn, radiusKm) {
    places = Array.isArray(places) ? places.filter(Boolean) : [];
    var radius = Number.isFinite(Number(radiusKm)) && Number(radiusKm) > 0 ? Number(radiusKm) : 5;
    return places.map(function (anchor, anchorIndex) {
      var members = [];
      places.forEach(function (place, index) {
        if (index === anchorIndex) {
          members.push({ place: place, distanceKm: 0 });
          return;
        }
        if (!hasReferenceCoordinate(anchor) || !hasReferenceCoordinate(place) || typeof distanceFn !== 'function') return;
        var distance = distanceFn(anchor.referenceCoordinates || anchor.coordinates, place.referenceCoordinates || place.coordinates);
        if (Number.isFinite(distance) && distance <= radius) members.push({ place: place, distanceKm: distance });
      });
      return { anchor: anchor, anchorIndex: anchorIndex, members: members, radiusKm: radius, hasReferenceCoordinate: hasReferenceCoordinate(anchor) };
    }).sort(function (left, right) {
      return right.members.length - left.members.length || left.anchorIndex - right.anchorIndex;
    });
  }

  function chooseLodgingRecommendation(places, preferredKey, distanceFn, radiusKm) {
    var candidates = lodgingCandidates(places, distanceFn, radiusKm);
    if (!candidates.length) return { candidates: [], best: null, selected: null, outsideSelected: [] };
    var best = candidates[0];
    var selected = candidates.find(function (candidate) { return candidate.anchor.key === preferredKey; }) || best;
    var selectedKeys = new Set(selected.members.map(function (entry) { return entry.place.key; }));
    return {
      candidates: candidates,
      best: best,
      selected: selected,
      outsideSelected: places.filter(function (place) { return !selectedKeys.has(place.key); })
    };
  }

  function assessDay(places, guidanceByKey, distanceFn, options) {
    places = Array.isArray(places) ? places.filter(Boolean) : [];
    guidanceByKey = guidanceByKey || VISIT_GUIDANCE;
    options = options || {};
    var maxAirDistanceKm = Number.isFinite(Number(options.maxAirDistanceKm)) ? Number(options.maxAirDistanceKm) : 15;
    var minMinutes = 0;
    var maxMinutes = 0;
    var estimatedStops = 0;
    var segments = [];
    for (var i = 0; i < places.length; i += 1) {
      var place = places[i];
      var guide = guidanceByKey[place.key];
      if (guide && Array.isArray(guide.visitMinutes) && guide.visitMinutes.length === 2) {
        minMinutes += guide.visitMinutes[0];
        maxMinutes += guide.visitMinutes[1];
        estimatedStops += 1;
      }
      if (i > 0) {
        var previous = places[i - 1];
        var distance = null;
        if (hasReferenceCoordinate(previous) && hasReferenceCoordinate(place) && typeof distanceFn === 'function') {
          distance = distanceFn(previous.referenceCoordinates || previous.coordinates, place.referenceCoordinates || place.coordinates);
        }
        segments.push({ from: previous, to: place, straightLineKm: Number.isFinite(distance) ? distance : null });
      }
    }
    var regions = Array.from(new Set(places.map(function (place) { return place.regionId; }).filter(Boolean)));
    var warnings = [];
    if (places.length >= 4 || maxMinutes >= 360) {
      warnings.push({
        code: 'busy-day',
        stopCount: places.length,
        estimatedMinutes: estimatedStops ? [minMinutes, maxMinutes] : null,
        message: 'Ngày có thể khá dày: ' + places.length + ' điểm' + (estimatedStops ? ', khoảng ' + (minMinutes / 60).toFixed(1) + '–' + (maxMinutes / 60).toFixed(1) + ' giờ tại điểm' : '') + '. Chưa gồm di chuyển, ăn uống, nghỉ, xếp hàng hoặc thời tiết; cân nhắc bớt điểm.'
      });
    }
    var distant = segments.filter(function (segment) { return segment.straightLineKm !== null && segment.straightLineKm > maxAirDistanceKm; });
    distant.forEach(function (segment) {
      warnings.push({
        code: 'reference-gap',
        from: segment.from,
        to: segment.to,
        straightLineKm: segment.straightLineKm,
        message: 'Pin tham khảo giữa ' + segment.from.name + ' và ' + segment.to.name + ' cách nhau khoảng ' + segment.straightLineKm.toFixed(1) + ' km theo đường thẳng; hãy kiểm tra chặng đường bộ riêng.'
      });
    });
    if (regions.length > 1) {
      warnings.push({ code: 'cross-region', message: 'Ngày này có điểm ở nhiều vùng; cần tự kiểm tra chặng liên vùng, không có thời gian di chuyển được tính.' });
    }
    return {
      stopCount: places.length,
      estimatedStops: estimatedStops,
      visitMinutes: estimatedStops ? [minMinutes, maxMinutes] : null,
      segments: segments,
      warnings: warnings,
      allReferenceDistancesAvailable: segments.every(function (segment) { return segment.straightLineKm !== null; })
    };
  }

  return {
    COST_ITEMS: COST_ITEMS,
    VISIT_GUIDANCE: VISIT_GUIDANCE,
    DEFAULT_BASIS: COST_ITEMS.reduce(function (result, item) { result[item.id] = item.defaultBasis; return result; }, {}),
    estimateRoomCost: estimateRoomCost,
    estimateFuel: estimateFuel,
    calculateBudget: calculateBudget,
    lodgingCandidates: lodgingCandidates,
    chooseLodgingRecommendation: chooseLodgingRecommendation,
    assessDay: assessDay
  };
});

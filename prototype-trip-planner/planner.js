/* Dạo Việt trip planner. No geolocation, routing/hotel API, or backend; OSM tiles are opt-in and require source-backed references or verified access points. */
(function () {
  'use strict';

  /* Tên chuyến mặc định đi theo ngôn ngữ đang chọn; tên người dùng nhập thì giữ nguyên. */
  var DEFAULT_TITLES = ['Hành trình mới', 'New trip', '新行程', '새 여행', '新しい旅'];
  function defaultTripTitle() {
    var i18n = window.DV_I18N;
    return i18n && i18n.t ? i18n.t('Hành trình mới') : 'Hành trình mới';
  }
  document.addEventListener('dv:language', function () {
    var input = document.getElementById('trip-name');
    if (!input) return;
    if (DEFAULT_TITLES.includes(input.value.trim())) {
      input.value = defaultTripTitle();
      if (current) current.title = input.value;
    }
    if (current && current.startDate) {
      buildDayTabs();
      nodes.itineraryDate.textContent = 'Bắt đầu ' + formatLongDate(current.startDate);
    }
    if (current) renderPrintItinerary();
  });

  var STORAGE_KEY = 'dao-viet.trip-planner.v1';
  var MAX_SAVED_TRIPS = 30;
  var MAX_DAYS = 14;
  var MAX_NOTE = 500;
  var INTERESTS = [
    { id: 'thien-nhien', label: 'Thiên nhiên' },
    { id: 'chup-anh', label: 'Chụp ảnh' },
    { id: 'yen-tinh', label: 'Yên tĩnh' },
    { id: 'phieu-luu', label: 'Phiêu lưu' },
    { id: 'van-hoa', label: 'Văn hoá' },
    { id: 'am-thuc', label: 'Ẩm thực' },
    { id: 'vui-choi', label: 'Vui chơi' }
  ];
  var INTEREST_LABELS = Object.create(null);
  INTERESTS.forEach(function (item) { INTEREST_LABELS[item.id] = item.label; });
  var DESTINATIONS = {
    dalat: 'Đà Lạt',
    'vung-tau': 'Vũng Tàu',
    'ha-giang': 'Hà Giang',
    'phan-thiet': 'Phan Thiết',
    both: 'Tất cả vùng đất'
  };
  var INTEREST_VALUES = INTERESTS.map(function (item) { return item.id; });
  var STAGE3 = window.DAO_VIET_STAGE3;
  var STAGE4 = window.DAO_VIET_STAGE4;
  var COST_ITEMS = STAGE3 ? STAGE3.COST_ITEMS : [];
  // Conservative cross-device cap; Google Maps permits fewer waypoints in mobile browsers.
  var MAX_GOOGLE_WAYPOINTS = 3;
  var OSM_TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
  var OSM_TILE_ATTRIBUTION = 'Data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap contributors</a> · <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">ODbL</a>';
  var GOOGLE_MAPS_DIRECTIONS = 'https://www.google.com/maps/dir/';
  var VERIFIED_TICKET_POLICY = {
    'bach-dinh:nq_29_2026_hdnd': {
      amount: 30000,
      currency: 'VND',
      effectiveFrom: '2026-10-01',
      unit: { quantity: 1, measure: 'person', event: 'visit', label: 'người/lượt' },
      applicability: 'Mức vé chuẩn cho một người/lượt từ ngày 01/10/2026; chưa áp dụng miễn hoặc giảm.',
      includes: ['Phí tham quan di tích Bạch Dinh theo Nghị quyết 29/2026/NQ-HĐND, Điều 2.2.'],
      excludes: ['Phí gửi xe.', 'Dịch vụ/chi phí khác không nằm trong mức phí tham quan này.'],
      conditions: [
        'Điều 3.1 quy định miễn cho một số nhóm, gồm trẻ em; học sinh, sinh viên; người khuyết tật đặc biệt nặng; hộ nghèo và hộ cận nghèo.',
        'Điều 3.2 quy định giảm 50% cho một số nhóm đủ điều kiện, gồm người có công, người cao tuổi và người khuyết tật; hỏi giấy tờ áp dụng tại quầy.'
      ],
      venueConfirmed: false,
      citation: 'Nghị quyết 29/2026/NQ-HĐND, Điều 2.2, 3.1, 3.2 và 6.1.'
    }
  };
  var TRAVEL_MODES = ['two-wheeler', 'driving', 'transit', 'walking', 'bicycling'];
  var PACE_VALUES = ['light', 'balanced', 'full'];
  var PLACE_INDEX = Object.create(null);
  var PLACES = readPlaces();
  PLACES.forEach(function (place) { PLACE_INDEX[place.key] = place; });

  var byId = function (id) { return document.getElementById(id); };
  var nodes = {
    statusText: byId('storage-status-text'),
    statusIndicator: document.querySelector('.save-indicator'),
    notice: byId('notice-banner'),
    draftStatus: byId('draft-status'),
    tripName: byId('trip-name'),
    destination: byId('destination'),
    destinationHint: byId('destination-hint'),
    origin: byId('origin'),
    startDate: byId('start-date'),
    dayCount: byId('day-count'),
    travellerCount: byId('traveller-count'),
    transportMode: byId('transport-mode'),
    budget: byId('max-budget'),
    interestOptions: byId('interest-options'),
    interestSource: byId('interest-source-label'),
    paceSummary: byId('pace-summary'),
    planModeNote: byId('plan-mode-note'),
    planBudgetNote: byId('plan-budget-note'),
    generateItinerary: byId('generate-itinerary'),
    manualPlanMode: byId('manual-plan-mode'),
    regenerateDay: byId('regenerate-day'),
    datanlaBudgetSummary: byId('datanla-budget-summary'),
    datanlaReview: byId('datanla-review'),
    datanlaReviewReason: byId('datanla-review-reason'),
    datanlaReviewUpdate: byId('datanla-review-update'),
    datanlaReviewKeep: byId('datanla-review-keep'),
    datanlaReviewRemove: byId('datanla-review-remove'),
    datanlaOffer: byId('datanla-offer'),
    datanlaOfferDescription: byId('datanla-offer-description'),
    datanlaAdultCount: byId('datanla-adult-count'),
    datanlaChildCount: byId('datanla-child-count'),
    datanlaPriceResult: byId('datanla-price-result'),
    datanlaNoDuplicate: byId('datanla-no-duplicate-check'),
    applyDatanlaEstimate: byId('apply-datanla-estimate'),
    removeDatanlaEstimate: byId('remove-datanla-estimate'),
    replaceStopDialog: byId('replace-stop-dialog'),
    replaceStopSelect: byId('replace-stop-select'),
    replaceStopConfirm: byId('replace-stop-confirm'),
    replaceStopCancel: byId('replace-stop-cancel'),
    replaceStopStatus: byId('replace-stop-status'),
    placeSearch: byId('place-search'),
    placeList: byId('place-list'),
    emptyResults: byId('empty-results'),
    resultCount: byId('result-count'),
    favoritesOnly: byId('favorites-only'),
    importFavorites: byId('import-favorites'),
    favoriteImportStatus: byId('favorite-import-status'),
    queueImportBanner: byId('queue-import-banner'),
    queueImportMeta: byId('queue-import-meta'),
    queueImportChips: byId('queue-import-chips'),
    queueImportNote: byId('queue-import-note'),
    queueAppendCurrent: byId('queue-append-current'),
    queueCreateNew: byId('queue-create-new'),
    queueClearAll: byId('queue-clear-all'),
    matchOnly: byId('match-only'),
    priorities: byId('priorities-overview'),
    savedTrips: byId('saved-trips'),
    openTrip: byId('open-trip'),
    deleteTrip: byId('delete-trip'),
    dayTabs: byId('day-tabs'),
    activeDayTitle: byId('active-day-title'),
    activeDayKicker: byId('active-day-kicker'),
    activeDayCount: byId('active-day-count'),
    dayNote: byId('day-note'),
    stopsList: byId('stops-list'),
    emptyItinerary: byId('empty-itinerary'),
    itineraryStats: byId('itinerary-stats'),
    itineraryDate: byId('itinerary-date-label'),
    multiWarning: byId('multi-region-warning'),
    dayLodging: byId('day-lodging'),
    startDayFromLodging: byId('start-day-from-lodging'),
    copyLodgingAllDays: byId('copy-lodging-all-days'),
    hotelSearch: byId('hotel-search'),
    bookingSearch: byId('booking-search'),
    lodgingSearchArea: byId('lodging-search-area'),
    lodgingRecommendationText: byId('lodging-recommendation-text'),
    dayVisitSummary: byId('day-visit-summary'),
    dayWarnings: byId('day-warnings'),
    routeOrigin: byId('route-origin'),
    routeDestination: byId('route-destination'),
    routeWaypoints: byId('route-waypoints'),
    measureRoute: byId('measure-route'),
    suggestRoute: byId('auto-order-stops'),
    routeResult: byId('route-result'),
    routeModeBadge: byId('route-mode-badge'),
    routeSuggestion: byId('route-suggestion'),
    routeSuggestionText: byId('route-suggestion-text'),
    applyRouteSuggestion: byId('apply-route-suggestion'),
    openRouteMap: byId('open-route-map'),
    mapButton: byId('load-map'),
    mapStatus: byId('map-status'),
    mapContainer: byId('trip-map'),
    mapLegend: byId('map-legend'),
    airLineLegend: byId('airline-legend'),
    mapAttribution: byId('map-attribution'),
    nearbyAnchor: byId('nearby-anchor'),
    sortNearby: byId('sort-nearby'),
    clearNearbySort: byId('clear-nearby-sort'),
    suggestClusters: byId('suggest-place-clusters'),
    nearbyClustersOutput: byId('nearby-clusters-output'),
    verifiedTicketList: byId('verified-ticket-list'),
    ticketEstimateStatus: byId('ticket-estimate-status'),
    applyTicketEstimate: byId('apply-ticket-estimate'),
    fuelConsumption: byId('fuel-consumption'),
    fuelPrice: byId('fuel-price'),
    verifiedDistance: byId('verified-distance'),
    fuelEstimateStatus: byId('fuel-estimate-status'),
    applyFuelEstimate: byId('apply-fuel-estimate'),
    stayRooms: byId('stay-rooms'),
    stayNights: byId('stay-nights'),
    stayRate: byId('stay-rate'),
    stayEstimateStatus: byId('stay-estimate-status'),
    applyStayEstimate: byId('apply-stay-estimate'),
    budgetTotal: byId('budget-total'),
    budgetTotalLabel: byId('budget-total-label'),
    budgetMeter: byId('budget-meter'),
    budgetMeterFill: byId('budget-meter-fill'),
    budgetPerPerson: byId('budget-per-person'),
    budgetRemaining: byId('budget-remaining'),
    missingCosts: byId('missing-costs'),
    printSummary: byId('print-summary'),
    printBudget: byId('print-budget'),
    printItinerary: byId('print-itinerary'),
    shareDialog: byId('share-dialog'),
    shareNotes: byId('share-notes'),
    sharePreview: byId('share-preview'),
    shareStatus: byId('share-status')
  };

  var personalization = readPersonalization();
  var workspaceReadable = true;
  var workspaceWritable = true;
  var workspacePersistent = true;
  var memoryWorkspaceText = null;
  var saveTimer = null;
  var noticeTimer = null;
  var current = createEmptyTrip(personalization.interests);
  var savedTrips = [];
  var regionFilter = 'all';
  var showFavoritesOnly = false;
  var showInterestMatchesOnly = false;
  var proximitySortKey = null;
  var NEARBY_CLUSTER_RADIUS_KM = 5;
  var mapState = { instance: null, active: false, markers: Object.create(null), markerLayer: null, distanceLine: null, measuredPoints: null };
  var routeSuggestionKeys = null;
  var pendingReplacement = null;

  function finitePositiveNumber(value, maximum) {
    if (value === null || value === undefined || value === '') return null;
    var number = Number(value);
    return Number.isFinite(number) && number > 0 && number <= maximum ? number : null;
  }

  function placeCoordinateMetadata(record, sourceRecords) {
    if (!window.DAO_VIET_COORDINATES || typeof window.DAO_VIET_COORDINATES.readPlaceCoordinates !== 'function') {
      return { coordinates: null, coordinatesRole: null, referenceCoordinates: null, accessPoint: null };
    }
    return window.DAO_VIET_COORDINATES.readPlaceCoordinates(record, sourceRecords);
  }

  function mapPointsForPlace(place) {
    if (!window.DAO_VIET_COORDINATES || typeof window.DAO_VIET_COORDINATES.mapPointsForPlace !== 'function') return [];
    return window.DAO_VIET_COORDINATES.mapPointsForPlace(place);
  }

  function coordinateSummary(place) {
    if (!window.DAO_VIET_COORDINATES || typeof window.DAO_VIET_COORDINATES.coordinateSummary !== 'function') return 'chưa có tọa độ xác minh';
    return window.DAO_VIET_COORDINATES.coordinateSummary(place);
  }

  function sourceCheckedTickets(record, regionSources, placeKey) {
    var prices = record && record.practicalInfo && Array.isArray(record.practicalInfo.ticketPrices) ? record.practicalInfo.ticketPrices : [];
    var sources = Array.isArray(regionSources) ? regionSources : [];
    return prices.filter(function (ticket) {
      if (!ticket || ticket.kind !== 'source_fact' || !ticket.verification || ticket.verification.status !== 'source_checked'
        || !Number.isFinite(Number(ticket.amount)) || Number(ticket.amount) < 0 || ticket.currency !== 'VND' || !Array.isArray(ticket.sourceIds)) return false;
      return ticket.sourceIds.some(function (id) {
        var policy = VERIFIED_TICKET_POLICY[record.id + ':' + id];
        return Boolean(policy && Number(ticket.amount) === policy.amount && ticket.currency === policy.currency)
          && sources.some(function (source) { return source && source.id === id && typeof source.url === 'string'; });
      });
    }).map(function (ticket) {
      var sourceId = ticket.sourceIds.find(function (id) {
        return VERIFIED_TICKET_POLICY[(record.id + ':' + id)] && sources.some(function (source) { return source && source.id === id && typeof source.url === 'string'; });
      });
      var source = sources.find(function (item) { return item && item.id === sourceId; });
      var policy = VERIFIED_TICKET_POLICY[record.id + ':' + sourceId];
      return {
        placeKey: placeKey,
        label: safeString(ticket.label, 100) || 'Vé vào cổng',
        amount: Number(ticket.amount),
        currency: 'VND',
        text: safeString(ticket.text, 600),
        unit: policy.unit,
        effectiveFrom: policy.effectiveFrom,
        applicability: policy.applicability,
        includes: policy.includes.slice(),
        excludes: policy.excludes.slice(),
        conditions: policy.conditions.slice(),
        venueConfirmed: policy.venueConfirmed,
        citation: policy.citation,
        verification: {
          status: ticket.verification.status,
          checkedOn: safeString(ticket.verification.checkedOn, 20),
          note: safeString(ticket.verification.note, 600),
          venueConfirmed: policy.venueConfirmed
        },
        sourceIds: ticket.sourceIds.slice(),
        source: source ? {
          id: source.id,
          title: safeString(source.title, 240),
          publisher: safeString(source.publisher, 160),
          url: source.url,
          publishedOn: safeString(source.publishedOn, 20),
          citation: policy.citation
        } : null
      };
    });
  }

  function sourceLinksForIds(sources, ids) {
    var sourceList = Array.isArray(sources) ? sources : [];
    var sourceIds = Array.isArray(ids) ? Array.from(new Set(ids.filter(function (id) { return typeof id === 'string'; }))) : [];
    return sourceIds.map(function (id) {
      var source = sourceList.find(function (item) { return item && item.id === id; });
      if (!source || typeof source.url !== 'string' || !/^https:\/\//i.test(source.url)) return null;
      return { label: safeString(source.title || source.label, 180), publisher: safeString(source.publisher, 120), url: source.url };
    }).filter(Boolean);
  }

  function readDalatGuidance(place) {
    var practical = (Array.isArray(place.sections) ? place.sections : []).find(function (section) { return section && section.id === 'thuc-te'; });
    var sourceSection = (Array.isArray(place.sections) ? place.sections : []).find(function (section) { return section && section.id === 'nguon'; });
    var links = Array.isArray(sourceSection && sourceSection.sources) ? sourceSection.sources.filter(function (source) {
      return source && typeof source.url === 'string' && /^https:\/\//i.test(source.url);
    }).slice(0, 4).map(function (source) {
      return { label: safeString(source.label, 180), publisher: safeString(source.publisher, 120), url: source.url };
    }) : [];
    return {
      visit: STAGE3 && STAGE3.VISIT_GUIDANCE['dalat:' + place.id] || null,
      editorialTips: place.experienceNote ? [safeString(place.experienceNote, 600)] : [],
      sourceFacts: practical && practical.text ? [{ label: 'Thông tin thực tế trong danh mục', text: safeString(practical.text, 1600) }] : [],
      sourceLinks: links
    };
  }

  function readRegionalGuidance(regionId, place, sources) {
    var info = place.practicalInfo && typeof place.practicalInfo === 'object' ? place.practicalInfo : {};
    var sourceFacts = [];
    var sourceIds = [];
    var editorialTips = [];
    var labelByKey = { openingHours: 'Giờ mở cửa', rules: 'Quy định / phí', accessibility: 'Địa hình / tiếp cận', safetyNotes: 'An toàn / thời tiết' };
    Object.keys(labelByKey).forEach(function (key) {
      var value = info[key];
      var entries = Array.isArray(value) ? value : value ? [value] : [];
      entries.forEach(function (entry) {
        if (!entry || typeof entry.text !== 'string') return;
        if (entry.kind === 'source_fact' && Array.isArray(entry.sourceIds) && entry.sourceIds.length) {
          sourceFacts.push({
            label: labelByKey[key],
            text: safeString(entry.text, 1000),
            verificationStatus: safeString(entry.verification && entry.verification.status, 40),
            checkedOn: safeString(entry.verification && entry.verification.checkedOn, 20),
            verificationNote: safeString(entry.verification && entry.verification.note, 300)
          });
          sourceIds = sourceIds.concat(entry.sourceIds);
        } else if (entry.kind === 'editorial_hint') {
          editorialTips.push(safeString(entry.text, 500));
        }
      });
    });
    var links = Array.from(new Set(sourceIds)).map(function (id) {
      var source = (Array.isArray(sources) ? sources : []).find(function (item) { return item && item.id === id; });
      if (!source || typeof source.url !== 'string' || !/^https:\/\//i.test(source.url)) return null;
      return { label: safeString(source.title, 180), publisher: safeString(source.publisher, 120), url: source.url };
    }).filter(Boolean).slice(0, 5);
    var content = place.content || {};
    editorialTips = editorialTips.concat(Array.isArray(content.experiences) ? content.experiences.slice(0, 2) : []);
    editorialTips = editorialTips.concat(Array.isArray(content.preparation) ? content.preparation : []);
    return {
      visit: STAGE3 && STAGE3.VISIT_GUIDANCE[regionId + ':' + place.id] || null,
      editorialTips: editorialTips.map(function (tip) { return safeString(tip, 600); }).filter(Boolean).slice(0, 5),
      sourceFacts: sourceFacts,
      sourceLinks: links
    };
  }

  function sitePageUrl(path) {
    var rootMeta = document.querySelector('meta[name="dv-site-root"]');
    var siteRoot = rootMeta && rootMeta.content ? rootMeta.content : '../';
    return new URL(path, new URL(siteRoot, document.baseURI)).toString();
  }

  function detailPageUrl(path, placeId) {
    var url = new URL(sitePageUrl(path));
    url.searchParams.set('id', placeId);
    return url.toString();
  }

  function readPlaces() {
    var catalog = [];
    var dalatPlaces = window.DA_LAT_DETAILS;
    var dalatGroups = Array.isArray(window.GROUPS) ? window.GROUPS : [];
    var dalatGroupNames = Object.create(null);
    dalatGroups.forEach(function (group) { dalatGroupNames[group.id] = group.name; });

    if (Array.isArray(dalatPlaces)) {
      dalatPlaces.forEach(function (place) {
        if (!place || typeof place.id !== 'string' || typeof place.name !== 'string') return;
        var groups = Array.isArray(place.groups) ? place.groups : [];
        var coordinates = placeCoordinateMetadata(place, window.DA_LAT_COORDINATE_SOURCES);
        catalog.push({
          key: 'dalat:' + place.id,
          id: place.id,
          regionId: 'dalat',
          regionName: 'Đà Lạt',
          name: place.name,
          groupName: groups.map(function (id) { return dalatGroupNames[id] || id; }).join(' · ') || 'Địa danh',
          description: String(place.recommendationReason || place.lead || place.subtitle || '').slice(0, 240),
          interests: Array.isArray(place.interests) ? place.interests.filter(function (id) { return INTEREST_VALUES.indexOf(id) !== -1; }) : [],
          coordinates: coordinates.coordinates,
          coordinatesRole: coordinates.coordinatesRole,
          referenceCoordinates: coordinates.referenceCoordinates,
          accessPoint: coordinates.accessPoint,
          tickets: [],
          guidance: readDalatGuidance(place),
          detailUrl: detailPageUrl('diadanh.html', place.id)
        });
      });
    }

    var regionalModules = [
      { id: 'vung-tau', name: 'Vũng Tàu', template: 'vung-tau-diem-den.html', data: window.DAO_VIET_VUNG_TAU && window.DAO_VIET_VUNG_TAU.VUNG_TAU_DATA },
      { id: 'ha-giang', name: 'Hà Giang', template: 'ha-giang-diem-den.html', data: window.DAO_VIET_HA_GIANG && window.DAO_VIET_HA_GIANG.HA_GIANG_DATA },
      { id: 'phan-thiet', name: 'Phan Thiết', template: 'phan-thiet-diem-den.html', data: window.DAO_VIET_PHAN_THIET && window.DAO_VIET_PHAN_THIET.PHAN_THIET_DATA }
    ];
    regionalModules.forEach(function (region) {
      var regionData = region.data;
      if (!regionData || !Array.isArray(regionData.places)) return;
      var groupList = Array.isArray(regionData.groups) ? regionData.groups : [];
      var groupNames = Object.create(null);
      groupList.forEach(function (group) { groupNames[group.id] = group.name; });
      regionData.places.forEach(function (place) {
        if (!place || typeof place.id !== 'string' || typeof place.name !== 'string') return;
        var groupIds = Array.isArray(place.groupIds) ? place.groupIds : [];
        var introduction = place.content && place.content.introduction;
        var coordinates = placeCoordinateMetadata(place, regionData.sources);
        catalog.push({
          key: region.id + ':' + place.id,
          id: place.id,
          regionId: region.id,
          regionName: region.name,
          name: place.name,
          groupName: groupIds.map(function (id) { return groupNames[id] || id; }).join(' · ') || 'Địa danh',
          description: String(place.recommendationReason || introduction || '').slice(0, 240),
          interests: Array.isArray(place.interests) ? place.interests.filter(function (id) { return INTEREST_VALUES.indexOf(id) !== -1; }) : [],
          coordinates: coordinates.coordinates,
          coordinatesRole: coordinates.coordinatesRole,
          referenceCoordinates: coordinates.referenceCoordinates,
          accessPoint: coordinates.accessPoint,
          tickets: region.id === 'vung-tau' ? sourceCheckedTickets(place, regionData.sources, region.id + ':' + place.id) : [],
          guidance: readRegionalGuidance(region.id, place, regionData.sources),
          detailUrl: detailPageUrl(region.template, place.id)
        });
      });
    });
    return catalog;
  }

  function emptyCostValues() {
    var costs = Object.create(null);
    COST_ITEMS.forEach(function (item) { costs[item.id] = null; });
    return costs;
  }

  function defaultCostBases() {
    return Object.assign({}, STAGE3 ? STAGE3.DEFAULT_BASIS : {});
  }

  function emptyCostMeta() {
    var meta = Object.create(null);
    COST_ITEMS.forEach(function (item) {
      meta[item.id] = { source: 'none', calculator: '', snapshot: null, keptFor: '', appliedAmount: null };
    });
    return meta;
  }

  function calculatorForCost(costId) {
    return costId === 'entry' ? 'ticket' : costId === 'fuel' ? 'fuel' : costId === 'stay' ? 'stay' : '';
  }

  function sanitizeCostSnapshot(calculator, value) {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
    if (calculator === 'ticket') {
      if (!Array.isArray(value.lines)) return null;
      return {
        lines: value.lines.slice(0, 80).reduce(function (lines, line) {
          if (!line || typeof line !== 'object' || typeof line.placeKey !== 'string' || !PLACE_INDEX[line.placeKey]) return lines;
          var amount = validMoney(line.amount);
          if (amount === null) return lines;
          lines.push({
            placeKey: line.placeKey,
            label: safeString(line.label, 100) || 'Vé vào cổng',
            amount: amount,
            effectiveFrom: safeString(line.effectiveFrom, 20),
            sourceIds: Array.isArray(line.sourceIds) ? line.sourceIds.filter(function (id) { return typeof id === 'string'; }).slice(0, 12).sort() : []
          });
          return lines;
        }, []).sort(function (left, right) {
          return (left.placeKey + '|' + left.label).localeCompare(right.placeKey + '|' + right.label);
        })
      };
    }
    if (calculator === 'fuel') {
      return {
        roadDistanceKm: finitePositiveNumber(value.roadDistanceKm, 100000),
        consumptionLPer100Km: finitePositiveNumber(value.consumptionLPer100Km, 100),
        pricePerL: finitePositiveNumber(value.pricePerL, 10000000)
      };
    }
    if (calculator === 'stay') {
      var rooms = value.rooms === null || value.rooms === undefined || value.rooms === '' ? NaN : Number(value.rooms);
      var nights = value.nights === null || value.nights === undefined || value.nights === '' ? NaN : Number(value.nights);
      return {
        rooms: Number.isInteger(rooms) && rooms >= 1 && rooms <= 20 ? rooms : null,
        nights: Number.isInteger(nights) && nights >= 0 && nights <= 30 ? nights : null,
        pricePerRoomPerNight: validMoney(value.pricePerRoomPerNight)
      };
    }
    return null;
  }

  function sanitizeDatanlaSnapshot(value) {
    if (!STAGE4 || !value || typeof value !== 'object' || Array.isArray(value)) return null;
    var offerExists = STAGE4.DATANLA_PRICE_REFERENCE.offers.some(function (offer) { return offer.id === value.offerId; });
    var adults = value.adults === null || value.adults === undefined || value.adults === '' ? NaN : Number(value.adults);
    var children = value.children === null || value.children === undefined || value.children === '' ? NaN : Number(value.children);
    var partySize = value.partySize === null || value.partySize === undefined || value.partySize === '' ? NaN : Number(value.partySize);
    if (!offerExists || !Number.isInteger(adults) || adults < 0 || adults > 20
      || !Number.isInteger(children) || children < 0 || children > 20
      || !Number.isInteger(partySize) || partySize < 1 || partySize > 20
      || typeof value.plannedDatanla !== 'boolean') return null;
    return {
      offerId: value.offerId,
      adults: adults,
      children: children,
      partySize: partySize,
      plannedDatanla: value.plannedDatanla,
      checkedOn: safeString(value.checkedOn, 20)
    };
  }

  function sanitizeDatanlaForm(value, fallback) {
    var source = value && typeof value === 'object' && !Array.isArray(value) ? value : {};
    var defaults = fallback && typeof fallback === 'object' ? fallback : {};
    var defaultOffer = defaults.offerId || 'entry-thac-1';
    var offerExists = STAGE4 && STAGE4.DATANLA_PRICE_REFERENCE.offers.some(function (offer) { return offer.id === source.offerId; });
    function countOrNull(candidate) {
      if (candidate === null || candidate === undefined || candidate === '') return null;
      var number = Number(candidate);
      return Number.isInteger(number) && number >= 0 && number <= 20 ? number : null;
    }
    return {
      offerId: offerExists ? source.offerId : defaultOffer,
      adults: countOrNull(Object.prototype.hasOwnProperty.call(source, 'adults') ? source.adults : defaults.adults),
      children: countOrNull(Object.prototype.hasOwnProperty.call(source, 'children') ? source.children : defaults.children)
    };
  }

  function snapshotSignature(value) {
    return JSON.stringify(value);
  }

  function createEmptyDay() {
    return { note: '', lodging: '', lodgingSearchKey: '', stops: [], suggestionWarnings: [] };
  }

  function createEmptyTrip(interests) {
    return {
      id: '',
      title: defaultTripTitle(),
      destination: 'dalat',
      origin: '',
      startDate: '',
      travellers: 2,
      transport: 'two-wheeler',
      budget: null,
      interests: Array.isArray(interests) ? interests.slice() : [],
      mustVisit: [],
      skip: [],
      pace: 'balanced',
      planMode: 'manual',
      datanlaEstimate: null,
      datanlaForm: { offerId: 'entry-thac-1', adults: null, children: null },
      costs: emptyCostValues(),
      costBasis: defaultCostBases(),
      costMeta: emptyCostMeta(),
      stay: { rooms: 1, nights: 1, nightsAuto: true, pricePerRoomPerNight: null },
      fuel: { consumptionLPer100Km: null, pricePerL: null, roadDistanceKm: null },
      days: [createEmptyDay(), createEmptyDay()],
      activeDay: 0
    };
  }

  function safeString(value, maxLength) {
    return typeof value === 'string' ? value.slice(0, maxLength) : '';
  }

  function validMoney(value) {
    if (value === null || value === undefined || value === '') return null;
    var number = Number(value);
    return Number.isFinite(number) && number >= 0 && number <= 1000000000000 ? Math.round(number) : null;
  }

  function sanitizeKeyList(values) {
    if (!Array.isArray(values)) return [];
    var seen = Object.create(null);
    return values.filter(function (key) {
      if (typeof key !== 'string' || !PLACE_INDEX[key] || seen[key]) return false;
      seen[key] = true;
      return true;
    });
  }

  function validStartDate(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith('0000')) return '';
    var date = new Date(value + 'T00:00:00Z');
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value ? value : '';
  }

  function visitTime(value) {
    return typeof value === 'string' && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value) ? value : '';
  }

  function sanitizeTrip(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return createEmptyTrip(personalization.interests);
    var clean = createEmptyTrip([]);
    clean.id = /^[a-z0-9_-]{1,80}$/i.test(raw.id || '') ? raw.id : '';
    clean.title = safeString(raw.title, 80).trim() || defaultTripTitle();
    clean.destination = Object.prototype.hasOwnProperty.call(DESTINATIONS, raw.destination) ? raw.destination : 'dalat';
    clean.origin = safeString(raw.origin, 180).trim();
    clean.startDate = validStartDate(raw.startDate);
    clean.travellers = Math.min(20, Math.max(1, Math.round(Number(raw.travellers) || 2)));
    clean.transport = TRAVEL_MODES.indexOf(raw.transport) !== -1 ? raw.transport : 'two-wheeler';
    clean.budget = validMoney(raw.budget);
    clean.interests = Array.isArray(raw.interests) ? Array.from(new Set(raw.interests.filter(function (id) { return INTEREST_VALUES.indexOf(id) !== -1; }))) : [];
    clean.mustVisit = sanitizeKeyList(raw.mustVisit);
    clean.skip = sanitizeKeyList(raw.skip).filter(function (key) { return clean.mustVisit.indexOf(key) === -1; });
    clean.pace = PACE_VALUES.indexOf(raw.pace) !== -1 ? raw.pace : 'balanced';
    clean.planMode = raw.planMode === 'suggested' ? 'suggested' : 'manual';
    var rawDatanla = raw.datanlaEstimate && typeof raw.datanlaEstimate === 'object' ? raw.datanlaEstimate : null;
    // Validate the saved offer independently of today's party size. A smaller party must not erase an old estimate;
    // it becomes a review item instead.
    var datanlaEstimate = rawDatanla && STAGE4
      ? STAGE4.estimateDatanlaOffer(rawDatanla.offerId, rawDatanla.adults, rawDatanla.children, null)
      : null;
    var savedDatanlaSnapshot = rawDatanla ? sanitizeDatanlaSnapshot(rawDatanla.snapshot) : null;
    clean.datanlaEstimate = datanlaEstimate ? {
      offerId: datanlaEstimate.offerId,
      adults: datanlaEstimate.adultCount,
      children: datanlaEstimate.childCount,
      snapshot: savedDatanlaSnapshot,
      appliedTotal: validMoney(rawDatanla.appliedTotal) === null ? datanlaEstimate.total : validMoney(rawDatanla.appliedTotal),
      keptFor: safeString(rawDatanla.keptFor, 2000),
      legacyUnknownSnapshot: rawDatanla.legacyUnknownSnapshot === true || !savedDatanlaSnapshot
    } : null;
    var datanlaFormFallback = clean.datanlaEstimate ? {
      offerId: clean.datanlaEstimate.offerId,
      adults: clean.datanlaEstimate.adults,
      children: clean.datanlaEstimate.children
    } : null;
    clean.datanlaForm = sanitizeDatanlaForm(raw.datanlaForm, datanlaFormFallback);
    var rawCosts = raw.costs && typeof raw.costs === 'object' ? raw.costs : {};
    var rawCostBasis = raw.costBasis && typeof raw.costBasis === 'object' ? raw.costBasis : {};
    var rawCostMeta = raw.costMeta && typeof raw.costMeta === 'object' ? raw.costMeta : {};
    clean.costBasis = defaultCostBases();
    clean.costMeta = emptyCostMeta();
    COST_ITEMS.forEach(function (item) {
      clean.costs[item.id] = validMoney(rawCosts[item.id]);
      if (rawCostBasis[item.id] === 'person' || rawCostBasis[item.id] === 'shared') clean.costBasis[item.id] = rawCostBasis[item.id];
      else if (rawCosts[item.id] !== null && rawCosts[item.id] !== undefined && rawCosts[item.id] !== '') clean.costBasis[item.id] = 'shared';
      if (clean.costs[item.id] === null) return;
      var savedMeta = rawCostMeta[item.id] && typeof rawCostMeta[item.id] === 'object' ? rawCostMeta[item.id] : null;
      if (savedMeta && savedMeta.source === 'manual') {
        clean.costMeta[item.id] = { source: 'manual', calculator: '', snapshot: null, keptFor: '', appliedAmount: null };
      } else if (savedMeta && savedMeta.source === 'calculator' && savedMeta.calculator === calculatorForCost(item.id)) {
        var appliedAmount = validMoney(savedMeta.appliedAmount);
        if (appliedAmount !== null && appliedAmount !== clean.costs[item.id]) {
          // A value edited outside the planner is conservatively treated as user-owned, never auto-reconciled.
          clean.costMeta[item.id] = { source: 'manual', calculator: '', snapshot: null, keptFor: '', appliedAmount: null };
        } else {
          clean.costMeta[item.id] = {
            source: 'calculator',
            calculator: savedMeta.calculator,
            snapshot: sanitizeCostSnapshot(savedMeta.calculator, savedMeta.snapshot),
            keptFor: safeString(savedMeta.keptFor, 2000),
            appliedAmount: appliedAmount === null ? clean.costs[item.id] : appliedAmount
          };
        }
      } else if (savedMeta && savedMeta.source === 'legacy') {
        clean.costMeta[item.id] = { source: 'legacy', calculator: '', snapshot: null, keptFor: '', appliedAmount: null };
      } else {
        // Pre-audit saves did not record provenance. Preserve the amount and make the unknown source explicit.
        clean.costMeta[item.id] = { source: 'legacy', calculator: '', snapshot: null, keptFor: '', appliedAmount: null };
      }
    });
    var rawFuel = raw.fuel && typeof raw.fuel === 'object' ? raw.fuel : {};
    clean.fuel = {
      consumptionLPer100Km: finitePositiveNumber(rawFuel.consumptionLPer100Km, 100),
      pricePerL: finitePositiveNumber(rawFuel.pricePerL, 10000000),
      roadDistanceKm: finitePositiveNumber(rawFuel.roadDistanceKm, 100000)
    };

    var rawDays = Array.isArray(raw.days) ? raw.days.slice(0, MAX_DAYS) : [];
    clean.days = rawDays.length ? rawDays.map(function (day) {
      day = day && typeof day === 'object' ? day : {};
      var seenStops = Object.create(null);
      var stops = Array.isArray(day.stops) ? day.stops.slice(0, 40).reduce(function (result, stop) {
        if (!stop || typeof stop !== 'object' || typeof stop.key !== 'string' || !PLACE_INDEX[stop.key] || seenStops[stop.key]) return result;
        seenStops[stop.key] = true;
        result.push({
          key: stop.key,
          note: safeString(stop.note, MAX_NOTE),
          time: visitTime(stop.time),
          source: stop.source === 'suggested' ? 'suggested' : 'manual',
          locked: stop.locked === true
        });
        return result;
      }, []) : [];
      var lodgingSearchKey = safeString(day.lodgingSearchKey, 120);
      var suggestionWarnings = Array.isArray(day.suggestionWarnings)
        ? day.suggestionWarnings.filter(function (message) { return typeof message === 'string'; }).slice(0, 8).map(function (message) { return safeString(message, 600); })
        : [];
      return {
        note: safeString(day.note, MAX_NOTE),
        lodging: safeString(day.lodging, 180).trim(),
        lodgingSearchKey: PLACE_INDEX[lodgingSearchKey] ? lodgingSearchKey : '',
        stops: stops,
        suggestionWarnings: suggestionWarnings
      };
    }) : [createEmptyDay(), createEmptyDay()];
    if (!clean.days.length) clean.days = [createEmptyDay()];
    var rawStay = raw.stay && typeof raw.stay === 'object' ? raw.stay : {};
    var defaultNights = Math.max(0, clean.days.length - 1);
    var rooms = Number(rawStay.rooms);
    var nights = Number(rawStay.nights);
    var nightsProvided = rawStay.nights !== null && rawStay.nights !== undefined && rawStay.nights !== '';
    clean.stay = {
      rooms: Number.isInteger(rooms) && rooms >= 1 && rooms <= 20 ? rooms : 1,
      nights: nightsProvided && Number.isInteger(nights) && nights >= 0 && nights <= 30 ? nights : defaultNights,
      nightsAuto: typeof rawStay.nightsAuto === 'boolean' ? rawStay.nightsAuto : !nightsProvided,
      pricePerRoomPerNight: validMoney(rawStay.pricePerRoomPerNight)
    };
    clean.activeDay = Math.min(clean.days.length - 1, Math.max(0, Math.round(Number(raw.activeDay) || 0)));
    return clean;
  }

  function randomId() {
    return 'trip-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
  }

  function readWorkspace() {
    var rawText;
    try {
      rawText = window.localStorage.getItem(STORAGE_KEY);
      workspacePersistent = true;
    } catch (error) {
      workspacePersistent = false;
      rawText = memoryWorkspaceText;
    }
    if (!rawText) return { draft: createEmptyTrip(personalization.interests), trips: [] };
    var parsed;
    try { parsed = JSON.parse(rawText); } catch (error) {
      workspaceReadable = false;
      workspaceWritable = false;
      return { draft: createEmptyTrip(personalization.interests), trips: [] };
    }
    if (!parsed || parsed.version !== 1 || !Array.isArray(parsed.trips)) {
      workspaceReadable = false;
      workspaceWritable = false;
      return { draft: createEmptyTrip(personalization.interests), trips: [] };
    }
    var trips = parsed.trips.slice(0, MAX_SAVED_TRIPS).map(function (trip) { return sanitizeTrip(trip); })
      .filter(function (trip) { return Boolean(trip.id); });
    return {
      draft: sanitizeTrip(parsed.draft),
      trips: trips
    };
  }

  function readPersonalization() {
    var empty = { interests: [], favorites: [], raw: null, writable: true, persistent: true };
    var core = window.DAO_VIET_PERSONALIZATION_CORE;
    if (!core || typeof core.getSharedStorage !== 'function' || !core.STORAGE_KEY) return empty;
    var storage = core.getSharedStorage();
    var rawText = storage.read(core.STORAGE_KEY);
    if (!rawText) return Object.assign(empty, { storage: storage, persistent: storage.isPersistent() });
    var parsed;
    try { parsed = JSON.parse(rawText); } catch (error) {
      return Object.assign(empty, { storage: storage, writable: false, raw: null, persistent: storage.isPersistent() });
    }
    if (!parsed || parsed.version !== core.VERSION) {
      return Object.assign(empty, { storage: storage, writable: false, raw: parsed, persistent: storage.isPersistent() });
    }
    var interests = Array.isArray(parsed.selectedInterests)
      ? Array.from(new Set(parsed.selectedInterests.filter(function (id) { return INTEREST_VALUES.indexOf(id) !== -1; })))
      : [];
    var favorites = Array.isArray(parsed.favorites)
      ? Array.from(new Set(parsed.favorites.filter(function (key) { return typeof key === 'string'; })))
      : [];
    return {
      interests: interests,
      favorites: favorites,
      raw: parsed,
      writable: true,
      persistent: storage.isPersistent(),
      storage: storage
    };
  }

  function readSavedWorkspace() {
    var workspace = readWorkspace();
    current = workspace.draft;
    savedTrips = workspace.trips;
    regionFilter = 'all';
    showFavoritesOnly = false;
    showInterestMatchesOnly = false;
  }

  function sharedStorage() {
    var core = window.DAO_VIET_PERSONALIZATION_CORE;
    return core && typeof core.getSharedStorage === 'function' ? core.getSharedStorage() : null;
  }

  function updateSharedFavorite(placeKey) {
    var core = window.DAO_VIET_PERSONALIZATION_CORE;
    var storage = sharedStorage();
    if (!core || !storage) {
      showNotice('Không tìm thấy hồ sơ yêu thích dùng chung; kế hoạch vẫn có thể lưu riêng trên thiết bị.', 'warning');
      return;
    }
    var text = storage.read(core.STORAGE_KEY);
    var raw = null;
    if (text) {
      try { raw = JSON.parse(text); } catch (error) { raw = null; }
      if (!raw || raw.version !== core.VERSION) {
        showNotice('Hồ sơ yêu thích đang ở định dạng chưa hỗ trợ. Không ghi đè để tránh làm mất sở thích hoặc yêu thích đã lưu.', 'warning');
        personalization.writable = false;
        return;
      }
    }
    if (!raw) raw = { version: core.VERSION, selectedInterests: [], region: 'all', favorites: [] };
    var list = Array.isArray(raw.favorites) ? raw.favorites.filter(function (key) { return typeof key === 'string'; }) : [];
    var index = list.indexOf(placeKey);
    var saving = index === -1;
    if (saving) list.push(placeKey);
    else list.splice(index, 1);
    var next = Object.assign({}, raw, { favorites: Array.from(new Set(list)) });
    var success = storage.write(core.STORAGE_KEY, JSON.stringify(next));
    personalization.raw = next;
    personalization.favorites = next.favorites.slice();
    personalization.writable = true;
    personalization.persistent = storage.isPersistent();
    if (!success || !personalization.persistent) {
      showNotice('Trình duyệt không cho lưu hồ sơ dùng chung; thay đổi yêu thích chỉ được giữ tạm trong phiên này.', 'warning');
    } else {
      showNotice(saving ? 'Đã thêm vào Yêu thích dùng chung của Dạo Việt.' : 'Đã bỏ khỏi Yêu thích dùng chung của Dạo Việt.');
    }
    renderPlaces();
    updateStorageStatus();
  }

  function writeWorkspace() {
    if (!workspaceWritable) return false;
    var payload = JSON.stringify({ version: 1, draft: current, trips: savedTrips.slice(0, MAX_SAVED_TRIPS) });
    try {
      window.localStorage.setItem(STORAGE_KEY, payload);
      workspacePersistent = true;
      memoryWorkspaceText = null;
      return true;
    } catch (error) {
      workspacePersistent = false;
      memoryWorkspaceText = payload;
      return false;
    }
  }

  function scheduleDraftSave() {
    if (nodes.draftStatus) nodes.draftStatus.textContent = 'Đang lưu bản nháp trên thiết bị…';
    clearTimeout(saveTimer);
    saveTimer = window.setTimeout(function () {
      saveTimer = null;
      var success = writeWorkspace();
      if (nodes.draftStatus) {
        nodes.draftStatus.textContent = success
          ? 'Bản nháp đã lưu trên trình duyệt này. Bấm “Lưu kế hoạch này” để giữ một bản riêng.'
          : 'Không thể lưu bền vững; bản nháp chỉ được giữ tạm trong trang này.';
      }
      updateStorageStatus();
    }, 180);
  }

  // Do not lose the final keystrokes on an immediate reload or Back.
  window.addEventListener('pagehide', function () {
    if (saveTimer !== null) persistWorkspaceNow();
  });

  function persistWorkspaceNow() {
    clearTimeout(saveTimer);
    saveTimer = null;
    var success = writeWorkspace();
    updateStorageStatus();
    if (nodes.draftStatus) {
      nodes.draftStatus.textContent = success
        ? 'Đã lưu trên trình duyệt này; không có tài khoản hoặc đồng bộ đám mây.'
        : 'Không thể lưu bền vững; dữ liệu chỉ được giữ tạm trong trang này.';
    }
    return success;
  }

  function updateStorageStatus() {
    if (!nodes.statusText || !nodes.statusIndicator) return;
    var sharedOK = !personalization || personalization.persistent !== false;
    var persistent = workspacePersistent && sharedOK;
    nodes.statusIndicator.classList.toggle('is-warning', !persistent || !workspaceReadable || !workspaceWritable);
    if (!workspaceReadable || !workspaceWritable) {
      nodes.statusText.textContent = 'Bản lưu cũ chưa đọc được';
    } else if (!persistent) {
      nodes.statusText.textContent = 'Chỉ giữ tạm trong phiên này';
    } else {
      nodes.statusText.textContent = 'Lưu trên thiết bị này';
    }
  }

  function showNotice(message, kind) {
    if (!nodes.notice) return;
    nodes.notice.textContent = message;
    nodes.notice.className = 'status-banner' + (kind ? ' is-' + kind : '');
    nodes.notice.hidden = !message;
    clearTimeout(noticeTimer);
    if (message) {
      noticeTimer = window.setTimeout(function () { nodes.notice.hidden = true; }, 5500);
    }
  }

  function money(value) {
    if (!Number.isFinite(value)) return '—';
    return new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 0 }).format(Math.round(value)) + ' ₫';
  }

  function setSelectValue(node, value) {
    if (node) node.value = value;
  }

  function renderInterestControls() {
    nodes.interestOptions.replaceChildren();
    INTERESTS.forEach(function (interest) {
      var label = document.createElement('label');
      label.className = 'interest-chip';
      var input = document.createElement('input');
      input.type = 'checkbox';
      input.name = 'trip-interest';
      input.value = interest.id;
      input.checked = current.interests.indexOf(interest.id) !== -1;
      var text = document.createElement('span');
      text.textContent = interest.label;
      label.appendChild(input);
      label.appendChild(text);
      nodes.interestOptions.appendChild(label);
    });
    updateInterestSourceLabel();
  }

  function updateInterestSourceLabel() {
    if (!nodes.interestSource) return;
    if (!current.interests.length) nodes.interestSource.textContent = 'Chưa chọn sở thích';
    else nodes.interestSource.textContent = 'Đang dùng ' + current.interests.length + ' sở thích cho lịch này';
  }

  function updatePlanModeUI() {
    if (nodes.planModeNote) {
      nodes.planModeNote.textContent = current.planMode === 'suggested'
        ? 'Đang dùng gợi ý Dạo Việt. Mọi điểm vẫn có thể thêm, bỏ, thay hoặc kéo để xếp lại. Thay đổi sở thích, nhịp hay ngân sách không tự xếp lại; bấm làm mới nếu muốn áp dụng.'
        : 'Đang xếp tay. Gợi ý là tuỳ chọn; các điểm bạn tự chọn sẽ được giữ lại.';
    }
    if (nodes.generateItinerary) nodes.generateItinerary.textContent = current.planMode === 'suggested' ? 'Tạo lại lịch gợi ý' : 'Tạo lịch gợi ý';
    if (nodes.manualPlanMode) nodes.manualPlanMode.textContent = current.planMode === 'suggested' ? 'Chuyển sang tự xếp' : 'Tôi muốn tự xếp';
    if (nodes.paceSummary) {
      var profile = STAGE4 && STAGE4.profileFor(current.pace);
      nodes.paceSummary.textContent = profile ? profile.label : 'Cân bằng';
    }
  }

  function populateDatanlaOffers() {
    if (!nodes.datanlaOffer || !STAGE4) return;
    nodes.datanlaOffer.replaceChildren();
    STAGE4.DATANLA_PRICE_REFERENCE.offers.forEach(function (offer) {
      var option = document.createElement('option');
      option.value = offer.id;
      var label = offer.label;
      if (offer.kind === 'bundle') {
        label += ' · ' + money(offer.adultService) + ' người lớn / ' + money(offer.childService) + ' trẻ em · đã gồm vé';
      } else if (offer.kind === 'separate') {
        label += ' · NL ' + money(offer.adultEntry) + ' + ' + money(offer.adultService)
          + ' / TE ' + money(offer.childEntry) + ' + ' + money(offer.childService);
      } else {
        label += ' · ' + money(offer.adultEntry) + ' người lớn / ' + money(offer.childEntry) + ' trẻ em';
      }
      option.textContent = label;
      nodes.datanlaOffer.appendChild(option);
    });
  }

  function hasScheduledDatanla() {
    return current.days.some(function (day) {
      return day.stops.some(function (stop) { return stop.key === 'dalat:datanla'; });
    });
  }

  function currentDatanlaSnapshot(offerId, adults, children) {
    return {
      offerId: offerId,
      adults: Number(adults),
      children: Number(children),
      partySize: current.travellers,
      plannedDatanla: hasScheduledDatanla(),
      checkedOn: STAGE4 ? STAGE4.DATANLA_PRICE_REFERENCE.checkedOn : ''
    };
  }

  function currentDatanlaFormState() {
    var offerId = nodes.datanlaOffer ? nodes.datanlaOffer.value : '';
    var adultValue = nodes.datanlaAdultCount ? nodes.datanlaAdultCount.value : '';
    var childValue = nodes.datanlaChildCount ? nodes.datanlaChildCount.value : '';
    var adults = adultValue === '' ? null : Number(adultValue);
    var children = childValue === '' ? null : Number(childValue);
    return {
      offerId: offerId,
      adults: Number.isInteger(adults) && adults >= 0 && adults <= 20 ? adults : null,
      children: Number.isInteger(children) && children >= 0 && children <= 20 ? children : null
    };
  }

  function captureDatanlaFormState() {
    current.datanlaForm = sanitizeDatanlaForm(currentDatanlaFormState(), current.datanlaForm);
    return current.datanlaForm;
  }

  function currentDatanlaEstimate() {
    if (!STAGE4 || !current.datanlaEstimate) return null;
    var estimate = STAGE4.estimateDatanlaOffer(
      current.datanlaEstimate.offerId,
      current.datanlaEstimate.adults,
      current.datanlaEstimate.children,
      current.travellers
    );
    if (estimate) return estimate;
    estimate = STAGE4.estimateDatanlaOffer(
      current.datanlaEstimate.offerId,
      current.datanlaEstimate.adults,
      current.datanlaEstimate.children,
      null
    );
    if (!estimate) return null;
    estimate.unpricedGuestCount = Math.max(0, current.travellers - estimate.pricedGuestCount);
    estimate.partySizeMismatch = true;
    return estimate;
  }

  function storedDatanlaEstimate() {
    if (!STAGE4 || !current.datanlaEstimate) return null;
    var snapshot = current.datanlaEstimate.snapshot;
    var estimate = STAGE4.estimateDatanlaOffer(
      current.datanlaEstimate.offerId,
      current.datanlaEstimate.adults,
      current.datanlaEstimate.children,
      snapshot ? snapshot.partySize : null
    );
    if (!estimate) estimate = STAGE4.estimateDatanlaOffer(
      current.datanlaEstimate.offerId,
      current.datanlaEstimate.adults,
      current.datanlaEstimate.children,
      null
    );
    if (!estimate) return null;
    estimate.total = current.datanlaEstimate.appliedTotal === null || current.datanlaEstimate.appliedTotal === undefined
      ? estimate.total
      : current.datanlaEstimate.appliedTotal;
    estimate.unpricedGuestCount = Math.max(0, current.travellers - estimate.pricedGuestCount);
    estimate.partySizeMismatch = Boolean(snapshot && snapshot.partySize !== current.travellers);
    return estimate;
  }

  function currentDatanlaReview() {
    if (!current.datanlaEstimate) return null;
    var saved = current.datanlaEstimate.snapshot;
    var now = currentDatanlaSnapshot(current.datanlaEstimate.offerId, current.datanlaEstimate.adults, current.datanlaEstimate.children);
    var form = currentDatanlaFormState();
    var changes = [];
    if (current.datanlaEstimate.legacyUnknownSnapshot || !saved) {
      changes.push('Bản lưu này không ghi lại đầy đủ đầu vào lúc áp dụng ước tính Datanla');
    } else {
      if (saved.offerId !== now.offerId) changes.push('phương án vé đã đổi');
      if (saved.adults !== now.adults || saved.children !== now.children) changes.push('số người theo hạng giá đã đổi');
      if (saved.partySize !== now.partySize) changes.push('số khách chuyến đi đổi từ ' + saved.partySize + ' thành ' + now.partySize);
      if (saved.plannedDatanla !== now.plannedDatanla) changes.push(now.plannedDatanla ? 'Thác Datanla mới được thêm vào lịch' : 'Thác Datanla không còn trong lịch');
      if (saved.checkedOn !== now.checkedOn) changes.push('ngày đối chiếu giá nguồn đã đổi');
    }
    if (form.offerId !== current.datanlaEstimate.offerId) changes.push('phương án đang chọn trong máy tính khác với ước tính đã ghi');
    if (form.adults !== current.datanlaEstimate.adults) changes.push('số người lớn trong máy tính đổi từ ' + current.datanlaEstimate.adults + ' thành ' + (form.adults === null ? 'chưa nhập/hợp lệ' : form.adults));
    if (form.children !== current.datanlaEstimate.children) changes.push('số trẻ em theo hạng giá trong máy tính đổi từ ' + current.datanlaEstimate.children + ' thành ' + (form.children === null ? 'chưa nhập/hợp lệ' : form.children));
    if (!changes.length) return null;
    var reason = changes.join('; ') + '. Hãy đối chiếu lại trước khi tính vào ngân sách.';
    var signature = snapshotSignature({ context: now, form: form });
    var kept = current.datanlaEstimate.keptFor === signature;
    return { required: !kept, kept: kept, reason: reason, snapshot: now, form: form, signature: signature };
  }

  function currentCostSnapshot(calculator) {
    if (calculator === 'ticket') {
      var lines = getPlannedTicketLines().map(function (line) {
        return {
          placeKey: line.place.key,
          label: line.ticket.label,
          amount: line.ticket.amount,
          effectiveFrom: line.ticket.effectiveFrom,
          sourceIds: line.ticket.sourceIds.slice().sort()
        };
      }).sort(function (left, right) {
        return (left.placeKey + '|' + left.label).localeCompare(right.placeKey + '|' + right.label);
      });
      return { lines: lines };
    }
    if (calculator === 'fuel') {
      return {
        roadDistanceKm: current.fuel.roadDistanceKm,
        consumptionLPer100Km: current.fuel.consumptionLPer100Km,
        pricePerL: current.fuel.pricePerL
      };
    }
    if (calculator === 'stay') {
      return {
        rooms: current.stay.rooms,
        nights: current.stay.nights,
        pricePerRoomPerNight: current.stay.pricePerRoomPerNight
      };
    }
    return null;
  }

  function costReviewReason(calculator, saved, now) {
    if (!saved || !now) return 'Không còn đủ dữ liệu đầu vào đã lưu để kiểm tra phép tính cũ.';
    if (calculator === 'ticket') {
      var oldByKey = Object.create(null);
      var newByKey = Object.create(null);
      saved.lines.forEach(function (line) { oldByKey[line.placeKey + '|' + line.label] = line; });
      now.lines.forEach(function (line) { newByKey[line.placeKey + '|' + line.label] = line; });
      var removed = Object.keys(oldByKey).filter(function (key) { return !newByKey[key]; }).map(function (key) {
        var line = oldByKey[key];
        return (PLACE_INDEX[line.placeKey] ? PLACE_INDEX[line.placeKey].name : line.placeKey) + ' · ' + line.label;
      });
      var added = Object.keys(newByKey).filter(function (key) { return !oldByKey[key]; }).map(function (key) {
        var line = newByKey[key];
        return (PLACE_INDEX[line.placeKey] ? PLACE_INDEX[line.placeKey].name : line.placeKey) + ' · ' + line.label;
      });
      var changed = Object.keys(oldByKey).filter(function (key) {
        return newByKey[key] && (newByKey[key].amount !== oldByKey[key].amount || newByKey[key].effectiveFrom !== oldByKey[key].effectiveFrom);
      }).map(function (key) {
        return (PLACE_INDEX[oldByKey[key].placeKey] ? PLACE_INDEX[oldByKey[key].placeKey].name : oldByKey[key].placeKey) + ' · ' + oldByKey[key].label;
      });
      var parts = [];
      if (removed.length) parts.push('không còn trong lịch: ' + removed.join(', '));
      if (added.length) parts.push('mới thêm vào lịch: ' + added.join(', '));
      if (changed.length) parts.push('mức vé nguồn thay đổi: ' + changed.join(', '));
      return parts.length ? 'Vé trong hành trình đã đổi (' + parts.join('; ') + ').' : 'Danh sách hoặc thông tin vé nguồn không còn khớp với lúc áp dụng.';
    }
    if (calculator === 'fuel') {
      var fuelChanges = [];
      if (saved.roadDistanceKm !== now.roadDistanceKm) fuelChanges.push('quãng đường ' + (saved.roadDistanceKm === null ? 'chưa nhập' : saved.roadDistanceKm + ' km') + ' → ' + (now.roadDistanceKm === null ? 'chưa nhập' : now.roadDistanceKm + ' km'));
      if (saved.consumptionLPer100Km !== now.consumptionLPer100Km) fuelChanges.push('mức tiêu hao ' + (saved.consumptionLPer100Km === null ? 'chưa nhập' : saved.consumptionLPer100Km + ' L/100 km') + ' → ' + (now.consumptionLPer100Km === null ? 'chưa nhập' : now.consumptionLPer100Km + ' L/100 km'));
      if (saved.pricePerL !== now.pricePerL) fuelChanges.push('giá nhiên liệu ' + (saved.pricePerL === null ? 'chưa nhập' : money(saved.pricePerL) + '/L') + ' → ' + (now.pricePerL === null ? 'chưa nhập' : money(now.pricePerL) + '/L'));
      return fuelChanges.length ? 'Đầu vào nhiên liệu đã đổi: ' + fuelChanges.join('; ') + '.' : 'Đầu vào nhiên liệu không còn khớp với lúc áp dụng.';
    }
    if (calculator === 'stay') {
      var stayChanges = [];
      if (saved.rooms !== now.rooms) stayChanges.push('số phòng ' + (saved.rooms === null ? 'chưa rõ' : saved.rooms) + ' → ' + (now.rooms === null ? 'chưa rõ' : now.rooms));
      if (saved.nights !== now.nights) stayChanges.push('số đêm ' + (saved.nights === null ? 'chưa rõ' : saved.nights) + ' → ' + (now.nights === null ? 'chưa rõ' : now.nights));
      if (saved.pricePerRoomPerNight !== now.pricePerRoomPerNight) stayChanges.push('giá/phòng/đêm ' + (saved.pricePerRoomPerNight === null ? 'chưa rõ' : money(saved.pricePerRoomPerNight)) + ' → ' + (now.pricePerRoomPerNight === null ? 'chưa rõ' : money(now.pricePerRoomPerNight)));
      return stayChanges.length ? 'Đầu vào lưu trú đã đổi: ' + stayChanges.join('; ') + '.' : 'Đầu vào lưu trú không còn khớp với lúc áp dụng.';
    }
    return 'Đầu vào của phép tính không còn khớp với lúc áp dụng.';
  }

  function getCostReview(item) {
    var meta = current.costMeta && current.costMeta[item.id];
    if (!meta || meta.source !== 'calculator' || current.costs[item.id] === null) return null;
    var now = currentCostSnapshot(meta.calculator);
    var currentSignature = snapshotSignature(now);
    var stale = !meta.snapshot || currentSignature !== snapshotSignature(meta.snapshot);
    if (!stale) return null;
    var kept = meta.keptFor === currentSignature;
    return {
      required: !kept,
      kept: kept,
      reason: costReviewReason(meta.calculator, meta.snapshot, now),
      snapshot: now,
      signature: currentSignature
    };
  }

  function readDatanlaFormEstimate() {
    if (!STAGE4 || !nodes.datanlaOffer) return null;
    var adults = nodes.datanlaAdultCount.value;
    var children = nodes.datanlaChildCount.value;
    if (adults === '' || children === '') return null;
    return STAGE4.estimateDatanlaOffer(nodes.datanlaOffer.value, adults, children, current.travellers);
  }

  function renderDatanlaEstimate() {
    if (!nodes.datanlaPriceResult || !STAGE4) return;
    var offer = STAGE4.DATANLA_PRICE_REFERENCE.offers.find(function (item) { return item.id === nodes.datanlaOffer.value; });
    if (offer && nodes.datanlaOfferDescription) {
      nodes.datanlaOfferDescription.textContent = offer.description
        + ' Giá hiển thị: người lớn ' + money(offer.kind === 'bundle' ? offer.adultService : offer.adultEntry + offer.adultService)
        + '; trẻ em ' + money(offer.kind === 'bundle' ? offer.childService : offer.childEntry + offer.childService) + '.';
    }
    var estimate = readDatanlaFormEstimate();
    var adults = nodes.datanlaAdultCount.value;
    var children = nodes.datanlaChildCount.value;
    var countTotal = adults === '' || children === '' ? null : Number(adults) + Number(children);
    if (countTotal === null) {
      nodes.datanlaPriceResult.textContent = 'Nhập số người lớn và trẻ em theo hạng giá; tổng số được tính không vượt quá ' + current.travellers + ' khách trong chuyến đi.';
    } else if (!estimate) {
      nodes.datanlaPriceResult.textContent = countTotal > current.travellers
        ? 'Số người theo hạng giá vượt tổng ' + current.travellers + ' khách. Hãy kiểm tra lại.'
        : 'Cần ít nhất một khách có hạng giá và số người phải là số nguyên từ 0 đến 20.';
    } else {
      var breakdown;
      if (estimate.kind === 'bundle') {
        breakdown = 'Một gói xe trượt Thác 3 đã gồm vé tham quan: ' + money(estimate.bundleTotal) + ' cho nhóm khách được tính.';
      } else if (estimate.kind === 'separate') {
        breakdown = 'Vé tham quan Thác 1 ' + money(estimate.entryTotal) + ' + xe trượt ' + money(estimate.serviceTotal) + ' = ' + money(estimate.total) + '.';
      } else {
        breakdown = 'Vé tham quan Thác 1: ' + money(estimate.entryTotal) + '.';
      }
      var counts = estimate.adultCount + ' người lớn, ' + estimate.childCount + ' trẻ em theo hạng giá';
      var result = nodes.datanlaPriceResult;
      result.replaceChildren(breakdown, ' ', counts);
      if (estimate.unpricedGuestCount) {
        result.append('; ', estimate.unpricedGuestCount + ' khách chưa được tính (không mặc định miễn phí)');
      }
      result.append('. ', 'Giá nguồn được đối chiếu ' + estimate.checkedOn + '; không có ngày hiệu lực công bố.');
    }
    nodes.applyDatanlaEstimate.disabled = !estimate || !nodes.datanlaNoDuplicate.checked;
    nodes.applyDatanlaEstimate.textContent = current.datanlaEstimate ? 'Cập nhật ước tính riêng' : 'Thêm ước tính riêng vào dự toán';
    nodes.removeDatanlaEstimate.hidden = !current.datanlaEstimate;
  }

  function renderForm() {
    nodes.tripName.value = current.title;
    setSelectValue(nodes.destination, current.destination);
    nodes.origin.value = current.origin;
    nodes.startDate.value = current.startDate;
    nodes.dayCount.value = String(current.days.length);
    nodes.travellerCount.value = String(current.travellers);
    setSelectValue(nodes.transportMode, current.transport);
    nodes.budget.value = current.budget === null ? '' : String(current.budget);
    Array.prototype.forEach.call(document.querySelectorAll('input[name="pace"]'), function (radio) {
      radio.checked = radio.value === current.pace;
    });
    updatePlanModeUI();
    populateDatanlaOffers();
    var datanlaForm = current.datanlaForm || sanitizeDatanlaForm(null, current.datanlaEstimate);
    nodes.datanlaOffer.value = datanlaForm.offerId || (current.datanlaEstimate ? current.datanlaEstimate.offerId : 'entry-thac-1');
    nodes.datanlaAdultCount.value = datanlaForm.adults === null ? '' : String(datanlaForm.adults);
    nodes.datanlaChildCount.value = datanlaForm.children === null ? '' : String(datanlaForm.children);
    nodes.datanlaNoDuplicate.checked = false;
    renderDatanlaEstimate();
    renderInterestControls();
    updateDestinationHint();
    COST_ITEMS.forEach(function (item) {
      var input = byId(item.input);
      var basis = byId('cost-basis-' + item.id);
      if (input) input.value = current.costs[item.id] === null ? '' : String(current.costs[item.id]);
      if (basis) basis.value = current.costBasis[item.id] || item.defaultBasis;
    });
    nodes.stayRooms.value = current.stay.rooms === null ? '' : String(current.stay.rooms);
    nodes.stayNights.value = current.stay.nights === null ? '' : String(current.stay.nights);
    nodes.stayRate.value = current.stay.pricePerRoomPerNight === null ? '' : String(current.stay.pricePerRoomPerNight);
    nodes.fuelConsumption.value = current.fuel.consumptionLPer100Km === null ? '' : String(current.fuel.consumptionLPer100Km);
    nodes.fuelPrice.value = current.fuel.pricePerL === null ? '' : String(current.fuel.pricePerL);
    nodes.verifiedDistance.value = current.fuel.roadDistanceKm === null ? '' : String(current.fuel.roadDistanceKm);
    updateHotelSearch();
    updateFuelEstimate();
    updateStayEstimate();
    renderVerifiedTickets();
    renderBudget();
    renderSavedTrips();
  }

  function updateDestinationHint() {
    if (!nodes.destinationHint) return;
    nodes.destinationHint.textContent = current.destination === 'both'
      ? 'Các vùng ở khá xa nhau; tự sắp xếp chặng liên tỉnh. Không có tuyến liên tỉnh tự tính.'
      : 'Bạn có thể đổi vùng bất cứ lúc nào; lịch đã xếp sẽ được giữ nguyên.';
    nodes.multiWarning.hidden = current.destination !== 'both';
  }

  function mapsSearchUrl(query) {
    var url = new URL('https://www.google.com/maps/search/');
    url.searchParams.set('api', '1');
    url.searchParams.set('query', query);
    return url.toString();
  }

  function updateHotelSearch() {
    var day = current.days[current.activeDay] || createEmptyDay();
    var places = day.stops.map(function (stop) { return PLACE_INDEX[stop.key]; }).filter(Boolean);
    var locationName = current.destination === 'both' ? '' : DESTINATIONS[current.destination];
    var recommendationText = 'Thêm điểm dừng để Dạo Việt gợi ý khu vực tìm theo cụm điểm; hiện chưa có lựa chọn lưu trú nào được xác minh.';
    var mapsQuery;
    var bookingQuery = locationName ? locationName + ', Việt Nam' : '';

    if (nodes.lodgingSearchArea) {
      nodes.lodgingSearchArea.replaceChildren();
      nodes.lodgingSearchArea.disabled = places.length === 0;
    }
    if (places.length && STAGE3 && nodes.lodgingSearchArea) {
      if (day.lodgingSearchKey && !places.some(function (place) { return place.key === day.lodgingSearchKey; })) day.lodgingSearchKey = '';
      var recommendation = STAGE3.chooseLodgingRecommendation(places, day.lodgingSearchKey, haversineKm, 5);
      recommendation.candidates.forEach(function (candidate, index) {
        var option = document.createElement('option');
        option.value = candidate.anchor.key;
        option.textContent = (index === 0 ? 'Gợi ý · ' : '') + 'Gần ' + candidate.anchor.name
          + (candidate.members.length > 1 ? ' · cụm ' + candidate.members.length + ' điểm' : '');
        nodes.lodgingSearchArea.appendChild(option);
      });
      var selected = recommendation.selected;
      nodes.lodgingSearchArea.value = selected.anchor.key;
      var clusterNames = selected.members.slice(0, 3).map(function (entry) { return entry.place.name; });
      var extraMembers = Math.max(0, selected.members.length - clusterNames.length);
      mapsQuery = 'Chỗ nghỉ gần ' + clusterNames.join(' và ') + (extraMembers ? ' và các điểm gần đó' : '') + ', ' + selected.anchor.regionName + ', Việt Nam';
      bookingQuery = selected.anchor.name + ', ' + selected.anchor.regionName + ', Việt Nam';
      if (selected.members.length > 1 && selected.hasReferenceCoordinate) {
        recommendationText = 'Gợi ý tìm quanh cụm ' + selected.members.map(function (entry) { return entry.place.name; }).join(', ')
          + ': các pin tham khảo nằm trong ngưỡng 5 km đường thẳng quanh ' + selected.anchor.name + '. Đây chỉ là ước tính theo đường thẳng, không xác nhận đường bộ, cổng vào hay chỗ nghỉ.';
      } else {
        recommendationText = 'Gợi ý tìm quanh ' + selected.anchor.name + ' vì đây là một điểm dừng bạn đã chọn. Pin chỉ là vị trí tham khảo; không xác nhận khoảng cách đường bộ, lối vào hay chỗ nghỉ.';
      }
      if (recommendation.outsideSelected.length) {
        recommendationText += ' Điểm ngoài cụm này: ' + recommendation.outsideSelected.map(function (place) { return place.name; }).join(', ') + '; cân nhắc tìm riêng hoặc kiểm tra tuyến thực tế.';
      }
    } else {
      mapsQuery = locationName
        ? 'Chỗ nghỉ tại ' + locationName + ', Việt Nam'
        : 'Chỗ nghỉ tại Việt Nam';
    }

    if (nodes.lodgingRecommendationText) nodes.lodgingRecommendationText.textContent = recommendationText;
    if (nodes.hotelSearch) {
      nodes.hotelSearch.href = mapsSearchUrl(mapsQuery);
      nodes.hotelSearch.textContent = places.length ? 'Tìm gần khu vực gợi ý trên Google Maps ↗' : 'Tìm chỗ nghỉ tại vùng đã chọn trên Google Maps ↗';
    }
    if (nodes.bookingSearch) {
      if (bookingQuery) {
        var bookingUrl = new URL('https://www.booking.com/searchresults.html');
        bookingUrl.searchParams.set('ss', bookingQuery);
        nodes.bookingSearch.href = bookingUrl.toString();
        nodes.bookingSearch.textContent = places.length ? 'Tìm khu vực quanh ' + (recommendation && recommendation.selected ? recommendation.selected.anchor.name : '') + ' trên Booking.com ↗' : 'Tìm phòng ở ' + locationName + ' trên Booking.com ↗';
      } else {
        nodes.bookingSearch.href = 'https://www.booking.com/';
        nodes.bookingSearch.textContent = 'Chọn điểm đến trên Booking.com ↗';
      }
    }
  }

  function updateFuelEstimate() {
    var consumption = current.fuel.consumptionLPer100Km;
    var price = current.fuel.pricePerL;
    var distance = current.fuel.roadDistanceKm;
    var missing = [];
    if (consumption === null) missing.push('mức tiêu hao');
    if (price === null) missing.push('giá nhiên liệu');
    if (distance === null) missing.push('quãng đường đường bộ do bạn nhập');
    if (missing.length) {
      nodes.fuelEstimateStatus.textContent = 'Chưa tính: cần ' + missing.join(', ') + '.';
      nodes.applyFuelEstimate.disabled = true;
      nodes.applyFuelEstimate.dataset.estimate = '';
      return;
    }
    var estimate = STAGE3 && STAGE3.estimateFuel(distance, consumption, price);
    if (!estimate) {
      nodes.fuelEstimateStatus.textContent = 'Không thể tính trong giới hạn dự toán hiện tại; hãy kiểm tra các số đã nhập.';
      nodes.applyFuelEstimate.disabled = true;
      nodes.applyFuelEstimate.dataset.estimate = '';
      return;
    }
    nodes.fuelEstimateStatus.textContent = 'Ước tính ' + estimate.litres.toLocaleString('vi-VN', { maximumFractionDigits: 2 }) + ' L · ' + money(estimate.total) + ' (quãng đường đường bộ, mức tiêu hao và giá do bạn nhập; chưa gồm phí đường/gửi xe).';
    nodes.applyFuelEstimate.disabled = false;
    nodes.applyFuelEstimate.dataset.estimate = String(estimate.total);
  }

  function updateStayEstimate() {
    if (!nodes.stayEstimateStatus || !nodes.applyStayEstimate) return;
    var total = STAGE3 && STAGE3.estimateRoomCost(current.stay.rooms, current.stay.nights, current.stay.pricePerRoomPerNight);
    var missing = [];
    if (current.stay.rooms === null) missing.push('số phòng');
    if (current.stay.nights === null) missing.push('số đêm');
    if (current.stay.pricePerRoomPerNight === null) missing.push('giá mỗi phòng/đêm do bạn kiểm tra');
    if (missing.length || total === null) {
      nodes.stayEstimateStatus.textContent = missing.length
        ? 'Chưa tính: cần ' + missing.join(', ') + '. Số dự chi lưu trú vẫn để trống, không được tính là miễn phí.'
        : 'Không thể tính trong giới hạn hiện tại; hãy kiểm tra số phòng, đêm và đơn giá.';
      nodes.applyStayEstimate.disabled = true;
      nodes.applyStayEstimate.dataset.estimate = '';
      return;
    }
    nodes.stayEstimateStatus.textContent = current.stay.rooms + ' phòng × ' + current.stay.nights + ' đêm × ' + money(current.stay.pricePerRoomPerNight) + '/phòng/đêm = ' + money(total) + ' cho cả nhóm. Chỉ đưa vào dự toán khi bấm nút.';
    nodes.applyStayEstimate.disabled = false;
    nodes.applyStayEstimate.dataset.estimate = String(total);
  }

  function syncStayInputs(manualNights) {
    var rooms = nodes.stayRooms.value === '' ? null : Number(nodes.stayRooms.value);
    var nights = nodes.stayNights.value === '' ? null : Number(nodes.stayNights.value);
    current.stay.rooms = Number.isInteger(rooms) && rooms >= 1 && rooms <= 20 ? rooms : null;
    current.stay.nights = Number.isInteger(nights) && nights >= 0 && nights <= 30 ? nights : null;
    current.stay.pricePerRoomPerNight = nodes.stayRate.value === '' ? null : validMoney(nodes.stayRate.value);
    if (manualNights) current.stay.nightsAuto = false;
    updateStayEstimate();
    renderBudget();
    scheduleDraftSave();
  }

  function getPlannedTicketLines() {
    var lines = [];
    current.days.forEach(function (day, dayIndex) {
      day.stops.forEach(function (stop) {
        var place = PLACE_INDEX[stop.key];
        if (!place || !Array.isArray(place.tickets)) return;
        place.tickets.forEach(function (ticket) {
          lines.push({ place: place, ticket: ticket, dayIndex: dayIndex });
        });
      });
    });
    return lines;
  }

  function getTicketEstimate() {
    var lines = getPlannedTicketLines();
    var perPerson = lines.reduce(function (sum, line) { return sum + line.ticket.amount; }, 0);
    var total = Math.round(perPerson * current.travellers);
    return { lines: lines, perPerson: perPerson, total: Number.isFinite(total) && total <= 1000000000000 ? total : null };
  }

  function renderVerifiedTickets() {
    if (!nodes.verifiedTicketList) return;
    var estimate = getTicketEstimate();
    nodes.verifiedTicketList.replaceChildren();
    if (!estimate.lines.length) {
      var empty = document.createElement('p');
      empty.className = 'field-hint';
      empty.textContent = 'Chưa có điểm dừng nào có giá vé cấu trúc đã đối chiếu nguồn. Không có khoản nào được tự tính.';
      nodes.verifiedTicketList.appendChild(empty);
      nodes.applyTicketEstimate.disabled = true;
      nodes.applyTicketEstimate.dataset.estimate = '';
      nodes.ticketEstimateStatus.textContent = 'Chưa có vé đủ căn cứ trong hành trình hiện tại.';
      return;
    }
    estimate.lines.forEach(function (line) {
      var item = document.createElement('article');
      item.className = 'verified-ticket-item';
      var title = document.createElement('strong');
      title.textContent = line.place.name + ' · ' + line.ticket.label + ' · ' + money(line.ticket.amount) + '/người/lượt';
      item.appendChild(title);
      var detail = document.createElement('p');
      detail.textContent = [
        line.ticket.text,
        line.ticket.applicability,
        'Có hiệu lực từ ' + line.ticket.effectiveFrom + '. Trích dẫn: ' + line.ticket.citation,
        'Khoản đã gồm: ' + line.ticket.includes.join('; '),
        'Chưa gồm: ' + line.ticket.excludes.join('; '),
        'Điều kiện: ' + line.ticket.conditions.join(' '),
        'Đối chiếu nguồn ngày ' + (line.ticket.verification.checkedOn || 'không rõ') + (line.ticket.verification.venueConfirmed ? '.' : '; chưa xác nhận tại quầy.'),
        safeString(line.ticket.verification.note, 400)
      ].join(' ');
      item.appendChild(detail);
      if (line.ticket.source && line.ticket.source.url) {
        var source = makeExternalLink('Nguồn: ' + line.ticket.source.title, line.ticket.source.url, 'ticket-source-link');
        item.appendChild(source);
      }
      nodes.verifiedTicketList.appendChild(item);
    });
    nodes.applyTicketEstimate.disabled = estimate.total === null;
    var ticketCount = estimate.lines.length * current.travellers;
    nodes.ticketEstimateStatus.textContent = estimate.total === null
      ? 'Tổng giá vé vượt giới hạn dự toán; hãy điều chỉnh kế hoạch.'
      : 'Mức chuẩn cho ' + ticketCount + ' lượt người: ' + money(estimate.total) + ' (' + money(estimate.perPerson) + '/người). Miễn/giảm chưa áp dụng; phí gửi xe không gồm.';
    nodes.applyTicketEstimate.dataset.estimate = estimate.total === null ? '' : String(estimate.perPerson);
  }

  function currentCostEstimate(item) {
    if (item.id === 'entry') {
      var ticketEstimate = getTicketEstimate();
      if (!ticketEstimate.lines.length) return {
        available: true, amount: null, clear: true, basis: 'person', calculator: 'ticket',
        reason: 'Không còn vé có giá nguồn trong lịch; cập nhật sẽ để trống, không ghi 0 đồng hoặc mặc định miễn phí.'
      };
      if (ticketEstimate.total === null) return { available: false, reason: 'Tổng vé vượt giới hạn dự toán.' };
      return { available: true, amount: ticketEstimate.perPerson, basis: 'person', calculator: 'ticket' };
    }
    if (item.id === 'fuel') {
      var fuel = STAGE3 && STAGE3.estimateFuel(current.fuel.roadDistanceKm, current.fuel.consumptionLPer100Km, current.fuel.pricePerL);
      return fuel ? { available: true, amount: fuel.total, basis: 'shared', calculator: 'fuel' }
        : { available: false, reason: 'Cần đủ quãng đường đường bộ, mức tiêu hao và giá/L hợp lệ.' };
    }
    if (item.id === 'stay') {
      var stay = STAGE3 && STAGE3.estimateRoomCost(current.stay.rooms, current.stay.nights, current.stay.pricePerRoomPerNight);
      return stay === null ? { available: false, reason: 'Cần đủ số phòng, số đêm và giá/phòng/đêm hợp lệ.' }
        : { available: true, amount: stay, basis: 'shared', calculator: 'stay' };
    }
    return { available: false, reason: 'Khoản này không có phép tính Dạo Việt để cập nhật.' };
  }

  function amountUnit(itemId, basis) {
    return basis === 'person' ? '/người' : ' cho cả nhóm';
  }

  function ensureCostReviewControls(item) {
    var input = byId(item.input);
    var row = input && input.closest('.cost-row');
    if (!row) return null;
    var status = row.querySelector('[data-cost-provenance]');
    if (!status) {
      status = document.createElement('p');
      status.className = 'cost-provenance';
      status.setAttribute('data-cost-provenance', item.id);
      row.appendChild(status);
    }
    var panel = row.querySelector('[data-cost-review]');
    if (!panel) {
      panel = document.createElement('section');
      panel.className = 'cost-review-panel';
      panel.setAttribute('data-cost-review', item.id);
      panel.setAttribute('aria-live', 'polite');
      var reason = document.createElement('p');
      reason.setAttribute('data-cost-review-reason', '');
      var actions = document.createElement('div');
      actions.className = 'cost-review-actions';
      var update = document.createElement('button');
      update.type = 'button';
      update.className = 'button button-outline button-small';
      update.setAttribute('data-cost-review-update', '');
      update.addEventListener('click', function () { resolveCostReview(item.id, 'update'); });
      var keep = document.createElement('button');
      keep.type = 'button';
      keep.className = 'button button-quiet button-small';
      keep.textContent = 'Giữ số cũ';
      keep.setAttribute('data-cost-review-keep', '');
      keep.addEventListener('click', function () { resolveCostReview(item.id, 'keep'); });
      var remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'button button-quiet button-small';
      remove.textContent = 'Bỏ khoản này';
      remove.setAttribute('data-cost-review-remove', '');
      remove.addEventListener('click', function () { resolveCostReview(item.id, 'remove'); });
      actions.appendChild(update);
      actions.appendChild(keep);
      actions.appendChild(remove);
      panel.appendChild(reason);
      panel.appendChild(actions);
      row.appendChild(panel);
    }
    return { status: status, panel: panel };
  }

  function renderCostProvenance(item) {
    var controls = ensureCostReviewControls(item);
    if (!controls) return null;
    var status = controls.status;
    var panel = controls.panel;
    var amount = current.costs[item.id];
    var meta = current.costMeta && current.costMeta[item.id];
    status.className = 'cost-provenance';
    panel.hidden = true;
    panel.className = 'cost-review-panel';
    if (amount === null) {
      status.hidden = true;
      status.textContent = '';
      return null;
    }
    status.hidden = false;
    if (!meta || meta.source === 'legacy') {
      status.textContent = 'Khoản lưu cũ · chưa ghi nguồn. Dạo Việt giữ nguyên, không tự cập nhật hoặc xoá.';
      return null;
    }
    if (meta.source !== 'calculator') {
      status.textContent = 'Bạn nhập · Dạo Việt không tự đổi hoặc xoá khoản này.';
      return null;
    }
    var review = getCostReview(item);
    var basis = current.costBasis[item.id] || item.defaultBasis;
    var amountLabel = money(amount) + amountUnit(item.id, basis);
    if (!review) {
      status.textContent = 'Ước tính Dạo Việt · ' + amountLabel + ' · đầu vào đang khớp.';
      return null;
    }
    panel.hidden = false;
    var reasonNode = panel.querySelector('[data-cost-review-reason]');
    var update = panel.querySelector('[data-cost-review-update]');
    var keep = panel.querySelector('[data-cost-review-keep]');
    var remove = panel.querySelector('[data-cost-review-remove]');
    var estimate = currentCostEstimate(item);
    panel.classList.toggle('is-kept', review.kept);
    if (review.kept) {
      status.textContent = 'Đã giữ số cũ · Ước tính Dạo Việt · ' + amountLabel + '.';
      reasonNode.textContent = 'Bạn đã chọn giữ số cũ. ' + review.reason + ' Khoản này vẫn được cộng vào tổng đã biết, nhưng tổng có chứa số liệu đầu vào cũ.';
      keep.hidden = true;
    } else {
      status.textContent = 'Cần rà soát · Ước tính Dạo Việt · ' + amountLabel + '.';
      reasonNode.textContent = review.reason + ' Số cũ vẫn được lưu nhưng đang loại khỏi tổng cho đến khi bạn chọn cập nhật, giữ hoặc bỏ. Nếu đây là khoản đã thanh toán/đặt cọc, hãy nhập số thực tế thay vì xoá.';
      keep.hidden = false;
    }
    update.disabled = !estimate.available;
    update.textContent = estimate.clear
      ? 'Cập nhật · để trống (không có vé nguồn)'
      : estimate.available
        ? 'Cập nhật thành ' + money(estimate.amount) + amountUnit(item.id, estimate.basis)
        : 'Chưa có số mới để cập nhật';
    update.title = estimate.available ? (estimate.reason || '') : estimate.reason;
    return review;
  }

  function resolveCostReview(costId, action) {
    var item = COST_ITEMS.find(function (candidate) { return candidate.id === costId; });
    var review = item && getCostReview(item);
    if (!item || !review) return;
    var meta = current.costMeta[costId];
    if (action === 'keep') {
      meta.keptFor = review.signature;
      renderBudget();
      scheduleDraftSave();
      showNotice('Đã giữ ' + item.label.toLowerCase() + ' ở số cũ. Số này vẫn được cộng nhưng tổng sẽ ghi rõ có khoản giữ từ đầu vào cũ.');
      return;
    }
    if (action === 'remove') {
      if (!window.confirm('Bỏ ' + item.label.toLowerCase() + ' (' + money(current.costs[costId]) + ') khỏi dự toán? Nếu đây là khoản đã thanh toán hoặc đặt cọc, hãy giữ số thực tế bằng cách nhập lại thay vì xoá.')) return;
      current.costs[costId] = null;
      current.costMeta[costId] = { source: 'none', calculator: '', snapshot: null, keptFor: '', appliedAmount: null };
      byId(item.input).value = '';
      renderBudget();
      scheduleDraftSave();
      showNotice('Đã bỏ riêng khoản ước tính khỏi dự toán theo yêu cầu của bạn.');
      return;
    }
    if (action === 'update') {
      var estimate = currentCostEstimate(item);
      if (!estimate.available) return;
      var oldValue = money(current.costs[costId]) + amountUnit(costId, current.costBasis[costId]);
      var newValue = estimate.clear ? 'để trống (không có vé nguồn; không đồng nghĩa miễn phí)' : money(estimate.amount) + amountUnit(costId, estimate.basis);
      if (!window.confirm('Cập nhật ' + item.label.toLowerCase() + ' từ ' + oldValue + ' thành ' + newValue
        + ' theo đầu vào hiện tại? Khoản cũ chỉ thay đổi sau khi bạn xác nhận.')) return;
      current.costs[costId] = estimate.clear ? null : estimate.amount;
      if (estimate.clear) {
        current.costMeta[costId] = { source: 'none', calculator: '', snapshot: null, keptFor: '', appliedAmount: null };
      } else {
        current.costBasis[costId] = estimate.basis;
        current.costMeta[costId] = {
          source: 'calculator', calculator: estimate.calculator,
          snapshot: sanitizeCostSnapshot(estimate.calculator, currentCostSnapshot(estimate.calculator)),
          keptFor: '', appliedAmount: estimate.amount
        };
      }
      byId(item.input).value = estimate.clear ? '' : String(estimate.amount);
      var basis = byId('cost-basis-' + item.id);
      if (basis && !estimate.clear) basis.value = estimate.basis;
      renderBudget();
      scheduleDraftSave();
      showNotice(estimate.clear
        ? 'Đã cập nhật theo lịch hiện tại: không còn vé có giá nguồn nên khoản này được để trống, không ghi là 0 đồng hoặc miễn phí.'
        : 'Đã cập nhật ' + item.label.toLowerCase() + ' theo đầu vào hiện tại.');
    }
  }

  function renderDatanlaReview(review) {
    if (!nodes.datanlaReview) return;
    review = review || null;
    nodes.datanlaReview.hidden = !review;
    nodes.datanlaReview.classList.toggle('is-kept', Boolean(review && review.kept));
    nodes.removeDatanlaEstimate.hidden = !current.datanlaEstimate || Boolean(review);
    if (!review) return;
    var savedEstimate = storedDatanlaEstimate();
    var savedAmount = savedEstimate ? savedEstimate.total : current.datanlaEstimate.appliedTotal;
    if (review.kept) {
      nodes.datanlaReviewReason.textContent = 'Đã giữ ước tính cũ ' + money(savedAmount) + '. ' + review.reason
        + ' Khoản này vẫn được cộng vào tổng đã biết; tổng không phải ước tính đã cập nhật hoàn toàn.';
      nodes.datanlaReviewKeep.hidden = true;
    } else {
      nodes.datanlaReviewReason.textContent = 'Cần rà soát. Ước tính cũ ' + money(savedAmount) + ' vẫn được lưu nhưng đang loại khỏi tổng. ' + review.reason
        + ' Chọn cập nhật, giữ hoặc bỏ; không có thao tác nào tự thay đổi số tiền.';
      nodes.datanlaReviewKeep.hidden = false;
    }
    var formEstimate = readDatanlaFormEstimate();
    nodes.datanlaReviewUpdate.disabled = !formEstimate || !nodes.datanlaNoDuplicate.checked;
    nodes.datanlaReviewUpdate.textContent = formEstimate
      ? 'Cập nhật thành ' + money(formEstimate.total)
      : 'Nhập hạng giá hợp lệ để cập nhật';
    nodes.datanlaReviewRemove.hidden = false;
  }

  function keepDatanlaEstimate() {
    var review = currentDatanlaReview();
    if (!review) return;
    current.datanlaEstimate.keptFor = review.signature;
    renderBudget();
    scheduleDraftSave();
    showNotice('Đã giữ số Datanla cũ. Khoản này vẫn được cộng nhưng tổng sẽ ghi rõ có số liệu theo đầu vào cũ.');
  }

  function applyFuelEstimate() {
    var total = validMoney(nodes.applyFuelEstimate.dataset.estimate);
    if (total === null || nodes.applyFuelEstimate.disabled) return;
    if (current.costs.fuel !== null && !window.confirm('Thay khoản Nhiên liệu hiện tại (' + money(current.costs.fuel) + ') bằng ước tính ' + money(total) + '? Nếu đây là khoản đã thanh toán/đặt cọc hoặc đã xác nhận, hãy huỷ và giữ số thực tế. Chỉ thay sau khi bạn xác nhận; số hiện tại được giữ nếu huỷ.')) return;
    current.costs.fuel = total;
    current.costBasis.fuel = 'shared';
    current.costMeta.fuel = { source: 'calculator', calculator: 'fuel', snapshot: currentCostSnapshot('fuel'), keptFor: '', appliedAmount: total };
    byId('cost-fuel').value = String(total);
    byId('cost-basis-fuel').value = 'shared';
    renderBudget();
    scheduleDraftSave();
    showNotice('Đã ghi riêng ước tính nhiên liệu. Dạo Việt sẽ báo Cần rà soát nếu quãng đường, mức tiêu hao hoặc giá/L đổi.');
  }

  function applyStayEstimate() {
    var total = validMoney(nodes.applyStayEstimate.dataset.estimate);
    if (total === null || nodes.applyStayEstimate.disabled) return;
    if (current.costs.stay !== null && !window.confirm('Thay tổng lưu trú hiện tại (' + money(current.costs.stay) + ') bằng ước tính ' + money(total) + '? Nếu đây là khoản đã thanh toán/đặt cọc hoặc đã xác nhận, hãy huỷ và giữ số thực tế. Chỉ thay sau khi bạn xác nhận; số hiện tại được giữ nếu huỷ.')) return;
    current.costs.stay = total;
    current.costBasis.stay = 'shared';
    current.costMeta.stay = { source: 'calculator', calculator: 'stay', snapshot: currentCostSnapshot('stay'), keptFor: '', appliedAmount: total };
    byId('cost-stay').value = String(total);
    byId('cost-basis-stay').value = 'shared';
    renderBudget();
    scheduleDraftSave();
    showNotice('Đã ghi tổng phòng × đêm vào dự toán. Dạo Việt sẽ báo Cần rà soát nếu số phòng, đêm hoặc giá/phòng/đêm đổi.');
  }

  function applyTicketEstimate() {
    var perPerson = validMoney(nodes.applyTicketEstimate.dataset.estimate);
    if (perPerson === null || nodes.applyTicketEstimate.disabled) return;
    if (current.costs.entry !== null && !window.confirm('Thay khoản Vé tham quan hiện tại (' + money(current.costs.entry) + ') bằng tổng đơn giá chuẩn ' + money(perPerson) + '/người? Chỉ thay sau khi bạn xác nhận; số hiện tại được giữ nếu huỷ.')) return;
    current.costs.entry = perPerson;
    current.costBasis.entry = 'person';
    current.costMeta.entry = { source: 'calculator', calculator: 'ticket', snapshot: currentCostSnapshot('ticket'), keptFor: '', appliedAmount: perPerson };
    byId('cost-entry').value = String(perPerson);
    byId('cost-basis-entry').value = 'person';
    renderBudget();
    scheduleDraftSave();
    showNotice('Đã ghi giá vé chuẩn theo đơn giá/người. Dạo Việt sẽ báo Cần rà soát khi danh sách vé trong lịch thay đổi.');
  }

  function applyDatanlaEstimate() {
    var estimate = readDatanlaFormEstimate();
    if (!estimate || !nodes.datanlaNoDuplicate.checked) return;
    captureDatanlaFormState();
    if (current.datanlaEstimate && !window.confirm('Cập nhật dòng Datanla đang lưu (' + money(current.datanlaEstimate.appliedTotal) + ') thành ' + money(estimate.total)
      + ' theo phương án và số khách hiện tại? Dòng cũ được giữ nếu bạn huỷ.')) return;
    current.datanlaEstimate = {
      offerId: estimate.offerId,
      adults: estimate.adultCount,
      children: estimate.childCount,
      snapshot: sanitizeDatanlaSnapshot(currentDatanlaSnapshot(estimate.offerId, estimate.adultCount, estimate.childCount)),
      appliedTotal: estimate.total,
      keptFor: '',
      legacyUnknownSnapshot: false
    };
    renderDatanlaEstimate();
    renderBudget();
    scheduleDraftSave();
    showNotice('Đã thêm riêng ước tính giá Datanla cho ' + estimate.pricedGuestCount + ' khách có hạng giá. Các khoản chung không bị ghi đè; khách chưa phân hạng vẫn cần kiểm tra riêng.');
  }

  function removeDatanlaEstimate() {
    if (!current.datanlaEstimate) return;
    var saved = storedDatanlaEstimate();
    if (!window.confirm('Bỏ ước tính Datanla đang lưu (' + money(saved ? saved.total : current.datanlaEstimate.appliedTotal) + ') khỏi dự toán? Nếu đây là khoản đã thanh toán/đặt cọc, hãy ghi số thực tế vào khoản phù hợp thay vì xoá.')) return;
    current.datanlaEstimate = null;
    renderDatanlaEstimate();
    renderBudget();
    scheduleDraftSave();
    showNotice('Đã bỏ dòng ước tính Datanla khỏi dự toán theo yêu cầu của bạn.');
  }

  function renderBudget() {
    renderVerifiedTickets();
    renderDatanlaEstimate();

    var costReviews = Object.create(null);
    var pendingReviews = [];
    var keptReviews = [];
    COST_ITEMS.forEach(function (item) {
      var review = renderCostProvenance(item);
      if (!review) return;
      costReviews[item.id] = review;
      if (review.required) pendingReviews.push({ item: item, review: review });
      else if (review.kept) keptReviews.push({ item: item, review: review });
    });

    var datanlaReview = currentDatanlaReview();
    renderDatanlaReview(datanlaReview);
    if (datanlaReview && datanlaReview.required) pendingReviews.push({ item: null, review: datanlaReview, datanla: true });
    else if (datanlaReview && datanlaReview.kept) keptReviews.push({ item: null, review: datanlaReview, datanla: true });

    // Leave every saved amount untouched; exclude only unresolved calculator estimates from the displayed sum.
    var includedCosts = Object.assign({}, current.costs);
    pendingReviews.forEach(function (entry) {
      if (entry.item) includedCosts[entry.item.id] = null;
    });
    var calculation = STAGE3.calculateBudget(includedCosts, current.costBasis, current.travellers, current.budget, COST_ITEMS);
    var liveDatanlaEstimate = currentDatanlaEstimate();
    var savedDatanlaEstimate = datanlaReview ? storedDatanlaEstimate() : null;
    var includedDatanlaEstimate = null;
    if (current.datanlaEstimate && !(datanlaReview && datanlaReview.required)) {
      includedDatanlaEstimate = datanlaReview && datanlaReview.kept ? savedDatanlaEstimate : liveDatanlaEstimate;
    }

    var missing = calculation.missing.slice();
    if (datanlaReview && datanlaReview.required) missing.push({ label: 'Datanla cần rà soát' });
    var missingInputs = calculation.missing.filter(function (entry) {
      return !(costReviews[entry.id] && costReviews[entry.id].required);
    }).map(function (entry) { return entry.label.toLowerCase(); });
    var reviewLabels = pendingReviews.map(function (entry) {
      return entry.datanla ? 'ước tính Datanla' : entry.item.label.toLowerCase();
    });
    if (includedDatanlaEstimate && includedDatanlaEstimate.unpricedGuestCount > 0) {
      missing.push({ label: 'khách Datanla chưa phân hạng giá' });
    }
    var hasCosts = calculation.hasCosts || Boolean(includedDatanlaEstimate);
    var total = calculation.total;
    if (includedDatanlaEstimate) {
      total = calculation.hasCosts
        ? (calculation.total === null ? null : calculation.total + includedDatanlaEstimate.total)
        : includedDatanlaEstimate.total;
      if (total !== null && (!Number.isFinite(total) || total > 1000000000000)) total = null;
    }
    var pendingCount = pendingReviews.length;
    var keptCount = keptReviews.length;
    var perPerson = total === null ? null : total / current.travellers;
    var remainingOnKnownCosts = total === null || current.budget === null ? null : current.budget - total;
    var totalLabel = pendingCount
      ? 'Tổng tạm thời · không gồm ' + pendingCount + ' khoản Cần rà soát'
      : keptCount
        ? 'Tổng đã biết · có ' + keptCount + ' khoản giữ số cũ'
        : 'Tổng các khoản đã có số liệu';
    if (nodes.budgetTotalLabel) nodes.budgetTotalLabel.textContent = totalLabel;
    nodes.budgetTotal.textContent = !hasCosts
      ? (pendingCount ? 'Cần rà soát khoản đã lưu' : 'Chưa có số liệu')
      : total === null ? 'Không thể cộng' : money(total);
    nodes.budgetPerPerson.textContent = total === null
      ? (pendingCount ? 'Chưa tính bình quân · có khoản cần rà soát' : 'Chưa tính bình quân')
      : money(perPerson) + ' / người' + (missing.length || keptCount ? ' · phần đã biết' : '');
    nodes.budgetMeter.classList.toggle('is-over', remainingOnKnownCosts !== null && remainingOnKnownCosts < 0);
    var percentage = current.budget !== null && current.budget > 0 && total !== null ? Math.min(100, (total / current.budget) * 100) : 0;
    if (current.budget === 0 && hasCosts && total !== null && total > 0) percentage = 100;
    nodes.budgetMeterFill.style.width = percentage + '%';
    nodes.budgetMeter.setAttribute('aria-valuenow', String(Math.round(percentage)));
    nodes.budgetMeter.setAttribute('aria-label', 'Tỷ lệ phần dự chi đang tính so với mức trần; không gồm khoản cần rà soát hoặc còn thiếu');
    if (current.budget === null) {
      nodes.budgetRemaining.textContent = 'Chưa đặt mức trần' + (pendingCount ? ' · ' + pendingCount + ' khoản cần rà soát' : '');
    } else if (!hasCosts) {
      nodes.budgetRemaining.textContent = pendingCount
        ? pendingCount + ' khoản cần rà soát; chưa có tổng tạm thời'
        : 'Mức trần ' + money(current.budget) + ' · chi phí chưa nhập';
    } else if (total === null) {
      nodes.budgetRemaining.textContent = 'Không thể so sánh; kiểm tra số tiền';
    } else if (remainingOnKnownCosts < 0) {
      nodes.budgetRemaining.textContent = 'Phần đang tính vượt ' + money(Math.abs(remainingOnKnownCosts))
        + (missing.length ? ' · còn ' + missing.length + ' mục chưa rõ' : '')
        + (pendingCount ? ' · loại ' + pendingCount + ' khoản cần rà soát' : '');
    } else {
      nodes.budgetRemaining.textContent = (missing.length ? 'Còn tạm ' : 'Còn ') + money(remainingOnKnownCosts)
        + (missing.length ? ' · thiếu ' + missing.length + ' mục' : '')
        + (pendingCount ? ' · loại ' + pendingCount + ' khoản cần rà soát' : '');
    }
    var reviewNote = pendingCount
      ? ' Số cũ của ' + pendingCount + ' khoản Cần rà soát vẫn được giữ nhưng không cộng vào tổng tạm thời; hãy chọn cập nhật, giữ hoặc bỏ từng khoản.'
      : '';
    var keptNote = keptCount
      ? ' ' + keptCount + ' khoản bạn chọn giữ theo đầu vào cũ vẫn được cộng; tổng không phải ước tính đã cập nhật hoàn toàn.'
      : '';
    var missingMessages = [];
    if (missingInputs.length) missingMessages.push('Chưa nhập/đối chiếu: ' + missingInputs.join(', ') + '. Khoản trống không được tính là 0 đồng.');
    if (reviewLabels.length) missingMessages.push('Cần rà soát (chưa cộng): ' + reviewLabels.join(', ') + '.');
    if (includedDatanlaEstimate && includedDatanlaEstimate.unpricedGuestCount > 0) {
      missingMessages.push('Datanla: ' + includedDatanlaEstimate.unpricedGuestCount + ' khách chưa được phân hạng giá; không mặc định miễn phí.');
    }
    nodes.missingCosts.textContent = (missingMessages.length
      ? missingMessages.join(' ')
      : 'Đã có số liệu cho các mục đang tính. Đây vẫn là dự toán, không phải báo giá hoặc cam kết giá.') + reviewNote + keptNote;

    if (current.datanlaEstimate) {
      var summaryEstimate = datanlaReview ? savedDatanlaEstimate : liveDatanlaEstimate;
      var offer = STAGE4.DATANLA_PRICE_REFERENCE.offers.find(function (item) { return item.id === current.datanlaEstimate.offerId; });
      nodes.datanlaBudgetSummary.hidden = false;
      nodes.datanlaBudgetSummary.textContent = (datanlaReview && datanlaReview.required ? 'Cần rà soát · ' : datanlaReview && datanlaReview.kept ? 'Đã giữ số cũ · ' : '')
        + 'Ước tính Datanla riêng · ' + (offer ? offer.label : 'sản phẩm đã chọn') + ': '
        + money(summaryEstimate ? summaryEstimate.total : current.datanlaEstimate.appliedTotal)
        + ' cho ' + (summaryEstimate ? summaryEstimate.pricedGuestCount : current.datanlaEstimate.adults + current.datanlaEstimate.children) + ' khách có hạng giá'
        + (summaryEstimate && summaryEstimate.unpricedGuestCount ? '; ' + summaryEstimate.unpricedGuestCount + ' khách chưa được tính, vẫn chưa rõ' : '')
        + (datanlaReview && datanlaReview.required ? '. Đang loại khoản này khỏi tổng cho đến khi bạn chọn.' : datanlaReview && datanlaReview.kept ? '. Khoản được cộng theo số cũ bạn đã giữ.' : '. Không cộng lại khoản này ở các dòng vé/dịch vụ chung.');
    } else {
      nodes.datanlaBudgetSummary.hidden = true;
      nodes.datanlaBudgetSummary.textContent = '';
    }

    if (nodes.planBudgetNote) {
      var qualification = reviewNote + keptNote;
      if (current.budget === null) {
        nodes.planBudgetNote.textContent = 'Chưa đặt mức trần. Gợi ý chỉ dùng giá nguồn hoặc khoản bạn đã nhập; khoản chưa biết vẫn để trống.' + qualification;
      } else if (!hasCosts) {
        nodes.planBudgetNote.textContent = (pendingCount
          ? 'Chưa có tổng hiện hành vì có khoản cần rà soát; số cũ vẫn được giữ riêng.'
          : 'Chưa có chi phí đã biết để so với mức trần ' + money(current.budget) + '.') + qualification;
      } else if (total === null) {
        nodes.planBudgetNote.textContent = 'Chưa thể cộng phần chi phí đang tính; hãy kiểm tra các số đã nhập.' + qualification;
      } else {
        nodes.planBudgetNote.textContent = 'Phần đang tính ' + money(total) + ' / mức trần ' + money(current.budget)
          + (remainingOnKnownCosts < 0 ? ' · phần đang tính vượt mức trần.' : '')
          + (missing.length ? ' Còn ' + missing.length + ' khoản/nhóm khách chưa rõ; không thể kết luận chuyến đi nằm trong ngân sách.' : ' Số này vẫn là dự toán, không bảo đảm chi thực tế.')
          + qualification;
      }
    }

    nodes.printBudget.replaceChildren();
    var totalLine = document.createElement('p');
    totalLine.textContent = totalLabel + ': ' + (total === null ? (hasCosts ? 'không thể cộng trong giới hạn' : pendingCount ? 'chưa có tổng hiện hành' : 'chưa có số liệu') : money(total))
      + (current.budget === null ? '' : ' · Mức trần: ' + money(current.budget))
      + (missing.length ? ' · còn ' + missing.length + ' mục chưa đủ số liệu/đang rà soát' : '');
    var perPersonLine = document.createElement('p');
    perPersonLine.textContent = total === null ? 'Bình quân/người: chưa tính.' : 'Bình quân trên phần đang tính: ' + money(perPerson) + '/người.';
    nodes.printBudget.appendChild(totalLine);
    nodes.printBudget.appendChild(perPersonLine);
    calculation.entries.filter(function (entry) { return entry.amount !== null; }).forEach(function (entry) {
      var line = document.createElement('p');
      var meta = current.costMeta[entry.id];
      var provenance = meta && meta.source === 'calculator' ? ' · Ước tính Dạo Việt' : meta && meta.source === 'manual' ? ' · Bạn nhập' : ' · nguồn chưa ghi';
      line.textContent = entry.label + ': ' + money(entry.amount) + (entry.basis === 'person' ? '/người' : ' cho cả nhóm')
        + ' · cộng vào nhóm ' + money(entry.groupTotal) + provenance;
      nodes.printBudget.appendChild(line);
    });
    pendingReviews.forEach(function (entry) {
      var line = document.createElement('p');
      if (entry.datanla) {
        var staleEstimate = storedDatanlaEstimate();
        line.textContent = 'CẦN RÀ SOÁT · Datanla: ' + money(staleEstimate ? staleEstimate.total : current.datanlaEstimate.appliedTotal)
          + ' · đang loại khỏi tổng. ' + entry.review.reason;
      } else {
        var unit = current.costBasis[entry.item.id] === 'person' ? '/người' : ' cho cả nhóm';
        line.textContent = 'CẦN RÀ SOÁT · ' + entry.item.label + ': ' + money(current.costs[entry.item.id]) + unit
          + ' · đang loại khỏi tổng. ' + entry.review.reason;
      }
      nodes.printBudget.appendChild(line);
    });
    keptReviews.forEach(function (entry) {
      var line = document.createElement('p');
      if (entry.datanla) {
        var keptEstimate = storedDatanlaEstimate();
        line.textContent = 'ĐÃ GIỮ SỐ CŨ · Datanla: ' + money(keptEstimate ? keptEstimate.total : current.datanlaEstimate.appliedTotal)
          + ' · vẫn cộng vào tổng. ' + entry.review.reason;
      } else {
        var unit = current.costBasis[entry.item.id] === 'person' ? '/người' : ' cho cả nhóm';
        line.textContent = 'ĐÃ GIỮ SỐ CŨ · ' + entry.item.label + ': ' + money(current.costs[entry.item.id]) + unit
          + ' · vẫn cộng vào tổng. ' + entry.review.reason;
      }
      nodes.printBudget.appendChild(line);
    });
    if (includedDatanlaEstimate) {
      var datanlaLine = document.createElement('p');
      datanlaLine.textContent = 'Datanla · ' + includedDatanlaEstimate.label + ': ' + money(includedDatanlaEstimate.total)
        + ' cho ' + includedDatanlaEstimate.pricedGuestCount + ' khách có hạng giá'
        + (includedDatanlaEstimate.unpricedGuestCount ? '; ' + includedDatanlaEstimate.unpricedGuestCount + ' khách chưa được tính.' : '.')
        + (datanlaReview && datanlaReview.kept ? ' · số cũ được giữ theo lựa chọn của bạn.' : ' · Ước tính Dạo Việt.');
      nodes.printBudget.appendChild(datanlaLine);
    }
    var missingLine = document.createElement('p');
    var printMissingMessages = [];
    if (missingInputs.length) printMissingMessages.push('Chưa nhập/đối chiếu (không tính là miễn phí): ' + missingInputs.join(', ') + '.');
    if (reviewLabels.length) printMissingMessages.push('CẦN RÀ SOÁT · chưa cộng vào tổng: ' + reviewLabels.join(', ') + '.');
    if (includedDatanlaEstimate && includedDatanlaEstimate.unpricedGuestCount > 0) {
      printMissingMessages.push('Datanla: ' + includedDatanlaEstimate.unpricedGuestCount + ' khách chưa được phân hạng giá.');
    }
    missingLine.textContent = printMissingMessages.length
      ? printMissingMessages.join(' ')
      : 'Các mục đang tính đều đã được nhập hoặc xác nhận là 0.';
    nodes.printBudget.appendChild(missingLine);
  }

  function destinationName(place) {
    return place.name + ', ' + place.regionName + ', Việt Nam';
  }

  function buildMapsSearchUrl(place) {
    var url = new URL('https://www.google.com/maps/search/');
    url.searchParams.set('api', '1');
    url.searchParams.set('query', place.name + ', ' + place.regionName + ', Việt Nam');
    return url.toString();
  }

  function buildDirectionsUrl(origin, place) {
    var url = new URL('https://www.google.com/maps/dir/');
    url.searchParams.set('api', '1');
    url.searchParams.set('origin', origin);
    url.searchParams.set('destination', destinationName(place));
    var modeMap = {
      'two-wheeler': 'two-wheeler',
      driving: 'driving',
      transit: 'transit',
      walking: 'walking',
      bicycling: 'bicycling'
    };
    url.searchParams.set('travelmode', modeMap[current.transport] || 'driving');
    return url.toString();
  }

  function interestMatchCount(place) {
    return current.interests.filter(function (id) { return place.interests.indexOf(id) !== -1; }).length;
  }

  function isFavorite(placeKey) {
    return personalization.favorites.indexOf(placeKey) !== -1;
  }

  function findScheduledPlace(placeKey) {
    for (var dayIndex = 0; dayIndex < current.days.length; dayIndex++) {
      var stopIndex = current.days[dayIndex].stops.findIndex(function (stop) { return stop.key === placeKey; });
      if (stopIndex !== -1) return { dayIndex: dayIndex, stopIndex: stopIndex };
    }
    return null;
  }

  function favoriteImportState() {
    var saved = PLACES.filter(function (place) { return isFavorite(place.key); });
    var inScope = saved.filter(function (place) {
      return current.destination === 'both' || place.regionId === current.destination;
    });
    var alreadyScheduled = inScope.filter(function (place) { return Boolean(findScheduledPlace(place.key)); });
    var skipped = inScope.filter(function (place) { return current.skip.indexOf(place.key) !== -1; });
    var candidates = inScope.filter(function (place) {
      return !findScheduledPlace(place.key) && current.skip.indexOf(place.key) === -1;
    });
    return { saved: saved, inScope: inScope, alreadyScheduled: alreadyScheduled, skipped: skipped, candidates: candidates };
  }

  function updateFavoriteImportControl() {
    if (!nodes.importFavorites) return;
    var state = favoriteImportState();
    var count = state.candidates.length;
    nodes.importFavorites.disabled = count === 0;
    nodes.importFavorites.textContent = count
      ? '＋ Thêm ' + count + ' vào Ngày ' + (current.activeDay + 1)
      : 'Không có yêu thích để thêm';
    if (!nodes.favoriteImportStatus) return;
    if (!state.saved.length) {
      nodes.favoriteImportStatus.textContent = 'Chưa có địa danh yêu thích. Lưu từ trang địa danh; danh sách đã lưu sẽ không bị thay đổi.';
    } else if (!state.inScope.length) {
      nodes.favoriteImportStatus.textContent = state.saved.length + ' yêu thích đang ở vùng khác. Đổi điểm đến hoặc chọn “Tất cả vùng đất” để nhập.';
    } else if (!count) {
      var reasons = [];
      if (state.alreadyScheduled.length) reasons.push(state.alreadyScheduled.length + ' đã có trong lịch');
      if (state.skipped.length) reasons.push(state.skipped.length + ' đang đánh dấu “Bỏ qua”');
      nodes.favoriteImportStatus.textContent = reasons.join(' · ') + '. Danh sách yêu thích vẫn được giữ nguyên.';
    } else {
      nodes.favoriteImportStatus.textContent = count + ' yêu thích phù hợp với điểm đến. Danh sách đã lưu không bị xoá hoặc thay đổi.';
    }
  }

  function importFavoritesToActiveDay() {
    var state = favoriteImportState();
    if (!state.candidates.length) {
      updateFavoriteImportControl();
      showNotice(nodes.favoriteImportStatus ? nodes.favoriteImportStatus.textContent : 'Không có yêu thích phù hợp để thêm.');
      return;
    }
    var day = current.days[current.activeDay];
    var added = 0;
    state.candidates.forEach(function (place) {
      if (findScheduledPlace(place.key) || current.skip.indexOf(place.key) !== -1) return;
      day.stops.push({ key: place.key, note: '', source: 'manual', locked: false });
      added += 1;
    });
    if (!added) return;
    clearSuggestionWarnings(current.activeDay);
    afterEdit({ places: true, itinerary: true });
    showNotice('Đã thêm ' + added + ' địa danh yêu thích vào Ngày ' + (current.activeDay + 1)
      + '. Danh sách yêu thích vẫn được giữ nguyên.');
  }

  function applyPlaceHandoff() {
    var params = new URLSearchParams(window.location.search);
    var placeKey = params.get('add');
    if (!placeKey) return { message: '', changed: false, warning: false };

    function consumeHandoffUrl() {
      var cleanedUrl = new URL(window.location.href);
      cleanedUrl.searchParams.delete('add');
      window.history.replaceState(window.history.state, '', cleanedUrl.pathname + cleanedUrl.search + cleanedUrl.hash);
    }

    var place = PLACE_INDEX[placeKey];
    if (!place) {
      consumeHandoffUrl();
      return { message: 'Không tìm thấy địa danh trong đường dẫn. Hãy chọn điểm trực tiếp từ danh sách.', changed: false, warning: true };
    }
    var scheduled = findScheduledPlace(placeKey);
    if (scheduled) {
      current.activeDay = scheduled.dayIndex;
      consumeHandoffUrl();
      return { message: place.name + ' đã có trong lịch trình ở Ngày ' + (scheduled.dayIndex + 1) + '.', changed: false, warning: false };
    }
    if (current.skip.indexOf(placeKey) !== -1) {
      consumeHandoffUrl();
      return { message: place.name + ' đang được đánh dấu “Bỏ qua”. Bỏ dấu đó trước nếu bạn muốn thêm điểm này.', changed: false, warning: true };
    }

    var existingRegions = Object.create(null);
    current.days.forEach(function (day) {
      day.stops.forEach(function (stop) {
        var scheduledPlace = PLACE_INDEX[stop.key];
        if (scheduledPlace) existingRegions[scheduledPlace.regionId] = true;
      });
    });
    existingRegions[place.regionId] = true;
    var regions = Object.keys(existingRegions);
    if (regions.length > 1) current.destination = 'both';
    else if (current.destination !== 'both') current.destination = place.regionId;

    current.days[current.activeDay].stops.push({ key: placeKey, note: '', source: 'manual', locked: false });
    regionFilter = current.destination === 'both' ? 'all' : place.regionId;
    nodes.placeSearch.value = '';
    nodes.favoritesOnly.checked = false;
    nodes.matchOnly.checked = false;
    showFavoritesOnly = false;
    showInterestMatchesOnly = false;
    syncRegionFilterButtons();
    clearSuggestionWarnings(current.activeDay);
    // Remove the refresh fallback only after the one-shot action is saved.
    if (persistWorkspaceNow()) consumeHandoffUrl();
    return {
      message: 'Đã thêm ' + place.name + ' vào Ngày ' + (current.activeDay + 1) + '. Danh sách yêu thích của bạn không bị thay đổi.',
      changed: true,
      warning: false
    };
  }

  function syncRegionFilterButtons() {
    document.querySelectorAll('[data-region-filter]').forEach(function (button) {
      var active = button.dataset.regionFilter === regionFilter;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  function queuedPlacesList() {
    var api = window.DAO_VIET_TRIP_QUEUE;
    if (!api || typeof api.getKeys !== 'function') return [];
    return api.getKeys().map(function (key) { return PLACE_INDEX[key]; }).filter(Boolean);
  }

  function draftHasStopsOrNotes() {
    return current.days.some(function (day) {
      return day.stops.length > 0 || (day.note && day.note.trim().length > 0) || (day.lodging && day.lodging.trim().length > 0);
    });
  }

  function dayRegionId(day) {
    var regions = [];
    day.stops.forEach(function (stop) {
      var place = PLACE_INDEX[stop.key];
      if (place && regions.indexOf(place.regionId) === -1) regions.push(place.regionId);
    });
    return regions.length === 1 ? regions[0] : (regions.length > 1 ? '__mixed__' : '');
  }

  function renderQueueImportBanner() {
    if (!nodes.queueImportBanner) return;
    var queued = queuedPlacesList();
    if (!queued.length) {
      nodes.queueImportBanner.hidden = true;
      return;
    }
    nodes.queueImportBanner.hidden = false;
    var regionNames = [];
    queued.forEach(function (place) {
      if (regionNames.indexOf(place.regionName) === -1) regionNames.push(place.regionName);
    });
    var unscheduled = queued.filter(function (place) { return !findScheduledPlace(place.key) && current.skip.indexOf(place.key) === -1; });
    if (nodes.queueImportMeta) {
      nodes.queueImportMeta.textContent = queued.length + ' điểm · ' + regionNames.join(' · ');
    }
    if (nodes.queueImportChips) {
      nodes.queueImportChips.replaceChildren();
      queued.forEach(function (place) {
        var li = document.createElement('li');
        li.className = 'queue-import-chip';
        var label = document.createElement('span');
        label.textContent = place.name + ' (' + place.regionName + ')';
        var rm = document.createElement('button');
        rm.type = 'button';
        rm.setAttribute('aria-label', 'Bỏ ' + place.name + ' khỏi danh sách đã chọn');
        rm.textContent = '×';
        rm.addEventListener('click', function () {
          if (window.DAO_VIET_TRIP_QUEUE) window.DAO_VIET_TRIP_QUEUE.remove(place.key);
          renderQueueImportBanner();
        });
        li.appendChild(label);
        li.appendChild(rm);
        nodes.queueImportChips.appendChild(li);
      });
    }

    var hasDraft = draftHasStopsOrNotes();
    if (nodes.queueAppendCurrent) {
      nodes.queueAppendCurrent.hidden = !hasDraft;
      nodes.queueAppendCurrent.disabled = unscheduled.length === 0;
      nodes.queueAppendCurrent.textContent = unscheduled.length
        ? '＋ Thêm ' + unscheduled.length + ' điểm vào lịch hiện tại'
        : 'Tất cả đã có trong lịch hiện tại';
    }
    if (nodes.queueCreateNew) {
      nodes.queueCreateNew.textContent = hasDraft ? '↻ Tạo chuyến đi mới' : '＋ Tạo lịch trình từ danh sách này';
      nodes.queueCreateNew.className = hasDraft ? 'button button-outline button-small' : 'button button-primary button-small';
    }
    if (nodes.queueImportNote) {
      var noteParts = [];
      if (regionNames.length > 1) {
        noteParts.push('Danh sách gồm nhiều vùng (' + regionNames.join(', ') + '); mỗi vùng sẽ được tách vào ngày riêng, không gộp nhiều vùng vào cùng một ngày.');
      }
      if (hasDraft) {
        noteParts.push('Bản nháp hiện tại đang có lịch trình hoặc ghi chú — hãy chọn thêm tiếp vào lịch hiện tại hoặc tạo chuyến đi mới (danh sách chọn tạm vẫn giữ nguyên để bạn đối chiếu).');
      } else {
        noteParts.push('Chọn để đưa ' + queued.length + ' điểm vào lịch trình nháp; danh sách chọn tạm và Yêu thích đều không bị xoá tự động.');
      }
      nodes.queueImportNote.textContent = noteParts.join(' ');
    }
  }

  function appendQueueToCurrent() {
    var queued = queuedPlacesList();
    if (!queued.length) return;
    var added = 0;
    var activeRegionSet = Object.create(null);
    current.days.forEach(function (day) {
      day.stops.forEach(function (stop) {
        var existing = PLACE_INDEX[stop.key];
        if (existing) activeRegionSet[existing.regionId] = true;
      });
    });

    queued.forEach(function (place) {
      if (findScheduledPlace(place.key) || current.skip.indexOf(place.key) !== -1) return;
      activeRegionSet[place.regionId] = true;
      var targetDay = current.days.find(function (day) {
        var r = dayRegionId(day);
        return (r === '' || r === place.regionId) && day.stops.length < 4;
      });
      if (!targetDay) {
        targetDay = current.days.find(function (day) {
          var r = dayRegionId(day);
          return r === '' || r === place.regionId;
        });
      }
      if (!targetDay && current.days.length < MAX_DAYS) {
        targetDay = createEmptyDay();
        current.days.push(targetDay);
      }
      if (!targetDay) targetDay = current.days[current.activeDay];
      targetDay.stops.push({ key: place.key, note: '', source: 'manual', locked: false });
      added += 1;
    });

    var regions = Object.keys(activeRegionSet);
    if (regions.length > 1) current.destination = 'both';
    else if (regions.length === 1) current.destination = regions[0];
    if (current.stay.nightsAuto) current.stay.nights = Math.max(0, current.days.length - 1);
    regionFilter = current.destination === 'both' ? 'all' : current.destination;
    syncRegionFilterButtons();
    clearSuggestionWarnings();
    persistWorkspaceNow();
    renderAll();
    showNotice(added
      ? 'Đã thêm ' + added + ' điểm từ danh sách chọn vào lịch hiện tại và giữ nguyên các ghi chú sẵn có.'
      : 'Các điểm trong danh sách chọn đã có trong lịch hiện tại hoặc đang bị bỏ qua.');
  }

  function createTripFromQueue() {
    var queued = queuedPlacesList();
    if (!queued.length) return;

    if (draftHasStopsOrNotes()) {
      var backup = sanitizeTrip(current);
      if (!backup.id) backup.id = 'trip-' + Date.now() + '-prev';
      savedTrips = [backup].concat(savedTrips.filter(function (t) { return t.id !== backup.id; })).slice(0, MAX_SAVED_TRIPS);
    }

    var grouped = Object.create(null);
    var regionOrder = [];
    queued.forEach(function (place) {
      if (!grouped[place.regionId]) {
        grouped[place.regionId] = [];
        regionOrder.push(place.regionId);
      }
      grouped[place.regionId].push(place);
    });

    var nextDays = [];
    regionOrder.forEach(function (regionId) {
      var list = grouped[regionId];
      for (var i = 0; i < list.length; i += 3) {
        if (nextDays.length >= MAX_DAYS) break;
        var chunk = list.slice(i, i + 3);
        var day = createEmptyDay();
        day.stops = chunk.map(function (p) { return { key: p.key, note: '', source: 'manual', locked: false }; });
        nextDays.push(day);
      }
    });
    if (nextDays.length === 1) nextDays.push(createEmptyDay());

    current = createEmptyTrip(personalization.interests);
    current.destination = regionOrder.length > 1 ? 'both' : regionOrder[0];
    current.days = nextDays;
    current.activeDay = 0;
    if (current.stay.nightsAuto) current.stay.nights = Math.max(0, current.days.length - 1);
    regionFilter = current.destination === 'both' ? 'all' : current.destination;
    syncRegionFilterButtons();
    persistWorkspaceNow();
    renderAll();
    showNotice('Đã tạo chuyến đi mới từ ' + queued.length + ' điểm đã chọn (' + regionOrder.map(function (id) { return DESTINATIONS[id] || id; }).join(' · ') + ').');
  }

  function makeButton(className, label, action, key, pressed) {
    var button = document.createElement('button');
    button.type = 'button';
    button.className = className;
    button.textContent = label;
    button.dataset.action = action;
    button.dataset.key = key;
    if (pressed !== undefined) button.setAttribute('aria-pressed', pressed ? 'true' : 'false');
    return button;
  }

  function makeExternalLink(label, href, className) {
    var link = document.createElement('a');
    link.className = className || '';
    link.href = href;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = label;
    return link;
  }

  function mapPopupContent(place, mapPoint) {
    var popup = document.createElement('div');
    popup.className = 'map-popup-content';
    var title = document.createElement('strong');
    title.textContent = place.name;
    popup.appendChild(title);
    var region = document.createElement('p');
    var pointDescription = mapPoint.role === 'access'
      ? 'Lối vào/điểm tiếp cận đã xác minh'
      : (mapPoint.status === 'source-backed'
        ? 'Vị trí tham khảo theo nguồn · chưa xác minh độc lập · chỉ dùng ước tính chim bay sơ bộ, không xác nhận lối vào hay đường đi'
        : 'Vị trí tham khảo đã xác minh · không nhất thiết là lối vào');
    region.textContent = place.regionName + ' · ' + pointDescription + (mapPoint.coordinates.checkedOn ? ' · đối chiếu ' + mapPoint.coordinates.checkedOn : '');
    popup.appendChild(region);
    if (mapPoint.coordinates.note) {
      var coordinateNote = document.createElement('p');
      coordinateNote.textContent = mapPoint.coordinates.note;
      popup.appendChild(coordinateNote);
    }
    if (Array.isArray(mapPoint.sources) && mapPoint.sources.length) {
      var sourceRow = document.createElement('p');
      sourceRow.appendChild(document.createTextNode('Nguồn tọa độ: '));
      mapPoint.sources.forEach(function (source, index) {
        if (index) sourceRow.appendChild(document.createTextNode(' · '));
        var sourceLink = document.createElement('a');
        sourceLink.href = source.url;
        sourceLink.target = '_blank';
        sourceLink.rel = 'noopener noreferrer';
        sourceLink.textContent = source.title || source.publisher || 'Nguồn';
        sourceRow.appendChild(sourceLink);
      });
      popup.appendChild(sourceRow);
    }
    if (mapPoint.transformation) {
      var transformRow = document.createElement('p');
      transformRow.appendChild(document.createTextNode('Chuyển hệ: ' + mapPoint.transformation.sourceCrs + ' → ' + mapPoint.transformation.targetCrs
        + ' (' + mapPoint.transformation.operation + ', độ chính xác phép chuyển ' + mapPoint.transformation.accuracyMetres + ' m). '));
      if (mapPoint.transformation.inputCoordinate) {
        transformRow.appendChild(document.createTextNode('Đầu vào VN-2000: ' + mapPoint.transformation.inputCoordinate + '. '));
      }
      var transformSource = mapPoint.transformation.source;
      if (transformSource && transformSource.url) {
        var transformLink = document.createElement('a');
        transformLink.href = transformSource.url;
        transformLink.target = '_blank';
        transformLink.rel = 'noopener noreferrer';
        transformLink.textContent = transformSource.title || transformSource.publisher || 'Nguồn phép chuyển hệ';
        transformRow.appendChild(transformLink);
      }
      popup.appendChild(transformRow);
    }
    if (mapPoint.role === 'access' && mapPoint.label && mapPoint.label !== 'Lối vào/điểm tiếp cận đã xác minh') {
      var accessLabel = document.createElement('p');
      accessLabel.textContent = mapPoint.label;
      popup.appendChild(accessLabel);
    }
    if (place.description) {
      var description = document.createElement('p');
      description.textContent = place.description;
      popup.appendChild(description);
    }
    var scheduled = findScheduledPlace(place.key);
    var action = document.createElement('button');
    action.type = 'button';
    action.className = 'button button-primary button-small map-popup-action';
    action.textContent = scheduled ? 'Bỏ khỏi Ngày ' + (scheduled.dayIndex + 1) : '＋ Thêm Ngày ' + (current.activeDay + 1);
    action.addEventListener('click', function () {
      var existing = findScheduledPlace(place.key);
      if (existing) removeStop(existing.dayIndex, existing.stopIndex);
      else addPlace(place.key);
      if (mapState.instance) mapState.instance.closePopup();
    });
    popup.appendChild(action);
    var details = document.createElement('a');
    details.href = place.detailUrl;
    details.className = 'map-popup-details';
    details.textContent = 'Xem thông tin địa danh';
    popup.appendChild(details);
    return popup;
  }

  function renderMapMarkers() {
    if (!mapState.instance || !mapState.markerLayer || !window.L) return;
    PLACES.forEach(function (place) {
      var scheduled = Boolean(findScheduledPlace(place.key));
      mapPointsForPlace(place).forEach(function (mapPoint) {
        var coords = [mapPoint.coordinates.latitude, mapPoint.coordinates.longitude];
        var marker = mapState.markers[mapPoint.key];
        var fillColor = scheduled ? '#cc704c' : (mapPoint.role === 'access' ? '#4f7482' : '#294c3c');
        var markerOptions = {
          radius: scheduled ? 9 : (mapPoint.role === 'access' ? 8 : 7),
          color: '#fffefa',
          weight: 2,
          fillColor: fillColor,
          fillOpacity: .95,
          className: 'trip-map-marker-' + mapPoint.role
        };
        if (!marker) {
          marker = window.L.circleMarker(coords, markerOptions);
          marker.addTo(mapState.markerLayer);
          marker.bindPopup(mapPopupContent(place, mapPoint));
          mapState.markers[mapPoint.key] = marker;
        } else {
          marker.setLatLng(coords);
          marker.setRadius(markerOptions.radius);
          marker.setStyle(markerOptions);
          marker.setPopupContent(mapPopupContent(place, mapPoint));
        }
        if (!marker.__daoVietClickBound) {
          marker.__daoVietClickBound = true;
          marker.on('click', function () { marker.setPopupContent(mapPopupContent(place, mapPoint)); });
        }
      });
    });
  }

  function fitMapToActiveDay() {
    if (!mapState.instance || !window.L) return;
    var dayPlaces = currentDayPlaces().filter(function (place) { return mapPointsForPlace(place).length; });
    var placesToFit = dayPlaces.length ? dayPlaces : PLACES.filter(function (place) { return mapPointsForPlace(place).length; });
    var pointsToFit = placesToFit.reduce(function (points, place) {
      return points.concat(mapPointsForPlace(place).map(function (mapPoint) { return mapPoint.coordinates; }));
    }, []);
    if (!pointsToFit.length) return;
    var bounds = window.L.latLngBounds(pointsToFit.map(function (point) { return [point.latitude, point.longitude]; }));
    if (bounds.getNorthEast().equals(bounds.getSouthWest())) mapState.instance.setView(bounds.getCenter(), 14);
    else mapState.instance.fitBounds(bounds, { padding: [26, 26], maxZoom: 14 });
  }

  function clearMeasuredLine() {
    if (mapState.instance && mapState.distanceLine) mapState.instance.removeLayer(mapState.distanceLine);
    mapState.distanceLine = null;
    mapState.measuredPoints = null;
    nodes.airLineLegend.hidden = true;
  }

  function drawMeasuredLine() {
    if (!mapState.instance || !mapState.measuredPoints || mapState.measuredPoints.length < 2 || !window.L) return;
    if (mapState.distanceLine) mapState.instance.removeLayer(mapState.distanceLine);
    var latLngs = mapState.measuredPoints.map(function (place) { return [place.coordinates.latitude, place.coordinates.longitude]; });
    mapState.distanceLine = window.L.polyline(latLngs, { color: '#cc704c', weight: 3, opacity: .9, dashArray: '6 6', interactive: false }).addTo(mapState.instance);
    nodes.airLineLegend.hidden = false;
    nodes.mapLegend.hidden = false;
  }

  function renderMapAttributionNote() {
    nodes.mapAttribution.replaceChildren();
    nodes.mapAttribution.hidden = false;
    nodes.mapAttribution.appendChild(document.createTextNode('Nền tile © OpenStreetMap contributors (ODbL). Tile công cộng best-effort, không SLA; dùng thử lưu lượng thấp, không tải hàng loạt/offline. '));
    var policy = document.createElement('a');
    policy.href = 'https://operations.osmfoundation.org/policies/tiles/';
    policy.target = '_blank';
    policy.rel = 'noopener noreferrer';
    policy.textContent = 'Điều khoản tile OSM';
    nodes.mapAttribution.appendChild(policy);
    nodes.mapAttribution.appendChild(document.createTextNode('. Yêu cầu tile có thể gửi địa chỉ IP và Referer của trình duyệt tới nhà cung cấp tile.'));
  }

  var leafletLibrary = null;

  function loadLeafletLibrary() {
    if (leafletLibrary) return leafletLibrary;
    var added = [];
    function load(asset, url) {
      return new Promise(function (resolve, reject) {
        var element = document.createElement(asset);
        element.onload = resolve;
        element.onerror = reject;
        if (asset === 'link') {
          element.rel = 'stylesheet';
          element.href = sitePageUrl(url);
        } else {
          element.src = sitePageUrl(url);
          element.async = true;
        }
        added.push(element);
        document.head.appendChild(element);
      });
    }
    leafletLibrary = Promise.all([
      load('link', 'libs/leaflet/leaflet.css?v=20261216-stage5'),
      window.L && typeof window.L.map === 'function'
        ? Promise.resolve() : load('script', 'libs/leaflet/leaflet.js?v=20261216-stage5')
    ]).then(function () {
      if (!window.L || typeof window.L.map !== 'function') throw new Error('Leaflet unavailable');
    }).catch(function (error) {
      added.forEach(function (element) { element.remove(); });
      leafletLibrary = null;
      throw error;
    });
    return leafletLibrary;
  }

  function toggleMap() {
    var mappedPlaces = PLACES.filter(function (place) { return mapPointsForPlace(place).length > 0; });
    var coordinateCounts = PLACES.reduce(function (counts, place) {
      if (place.referenceCoordinates) {
        counts.reference += 1;
        if (place.referenceCoordinates.status === 'source-backed') counts.sourceBacked += 1;
      }
      if (place.accessPoint) counts.access += 1;
      counts.markers += mapPointsForPlace(place).length;
      return counts;
    }, { reference: 0, sourceBacked: 0, access: 0, markers: 0 });
    if (!mappedPlaces.length) {
      nodes.mapStatus.textContent = 'Không tải bản đồ: chưa có tọa độ tham khảo có nguồn hoặc lối vào đã xác minh. Không đặt pin từ tên địa danh hay geotag; không gửi yêu cầu tile.';
      nodes.mapContainer.hidden = true;
      nodes.mapLegend.hidden = true;
      return;
    }
    if (!mapState.libraryReady) {
      if (nodes.mapButton.getAttribute('aria-disabled') === 'true') return;
      nodes.mapButton.setAttribute('aria-disabled', 'true');
      nodes.mapStatus.textContent = 'Đang tải bản đồ…';
      loadLeafletLibrary().then(function () {
        mapState.libraryReady = true;
        nodes.mapButton.removeAttribute('aria-disabled');
        toggleMap();
      }, function () {
        nodes.mapButton.removeAttribute('aria-disabled');
        nodes.mapStatus.textContent = 'Chưa tải được bản đồ. Bấm “Kiểm tra pin” để thử lại; lịch trình của bạn không thay đổi.';
      });
      return;
    }
    if (!mapState.instance) {
      nodes.mapContainer.hidden = false;
      mapState.instance = window.L.map(nodes.mapContainer, { scrollWheelZoom: false, attributionControl: false });
      mapState.markerLayer = window.L.layerGroup().addTo(mapState.instance);
      var tileLayer = window.L.tileLayer(OSM_TILE_URL, { maxZoom: 19, attribution: OSM_TILE_ATTRIBUTION, updateWhenIdle: true, keepBuffer: 1 });
      tileLayer.on('tileerror', function () {
        nodes.mapStatus.textContent = 'Không tải được một phần bản đồ. Hãy thử lại sau. Các ghim là vị trí tham khảo để ước tính chim bay sơ bộ, không xác nhận lối vào hay đường đi.';
      });
      tileLayer.addTo(mapState.instance);
      window.L.control.attribution({ prefix: false }).addTo(mapState.instance);
      mapState.active = true;
      renderMapAttributionNote();
      renderMapMarkers();
      fitMapToActiveDay();
      nodes.mapLegend.hidden = false;
      drawMeasuredLine();
      nodes.mapButton.textContent = 'Ẩn bản đồ';
      nodes.mapStatus.textContent = 'Đang hiển thị ' + mappedPlaces.length + '/' + PLACES.length + ' địa danh có pin. ' + coordinateCounts.reference + ' vị trí tham khảo (' + coordinateCounts.sourceBacked + ' theo nguồn, chưa xác minh độc lập); ' + coordinateCounts.access + ' lối vào/điểm tiếp cận đã xác minh. Source-backed có thể dùng cho ước tính chim bay, sắp gần và gợi ý sơ bộ; không phải lối vào, đường bộ hay thời gian lái xe. Tile chỉ tải sau thao tác này; nhà cung cấp có thể nhận IP/Referer.';
      window.setTimeout(function () { if (mapState.instance) mapState.instance.invalidateSize(); }, 80);
      return;
    }
    nodes.mapContainer.hidden = !nodes.mapContainer.hidden;
    nodes.mapButton.textContent = nodes.mapContainer.hidden ? 'Kiểm tra pin' : 'Ẩn bản đồ';
    if (!nodes.mapContainer.hidden) {
      renderMapMarkers();
      fitMapToActiveDay();
      window.setTimeout(function () { if (mapState.instance) mapState.instance.invalidateSize(); }, 80);
    }
  }

  function renderPriorityOverview() {
    nodes.priorities.replaceChildren();
    var lists = [
      { keys: current.mustVisit, label: 'Bắt buộc', className: '' },
      { keys: current.skip, label: 'Bỏ qua', className: ' is-skip' }
    ];
    lists.forEach(function (list) {
      list.keys.forEach(function (key) {
        var place = PLACE_INDEX[key];
        if (!place) return;
        var chip = document.createElement('span');
        chip.className = 'priority-overview-chip' + list.className;
        chip.textContent = list.label + ' · ' + place.name;
        nodes.priorities.appendChild(chip);
      });
    });
    if (!nodes.priorities.childElementCount) {
      var hint = document.createElement('span');
      hint.className = 'tiny-label';
      hint.textContent = 'Có thể đánh dấu điểm bắt buộc hoặc bỏ qua ngay trên thẻ địa danh.';
      nodes.priorities.appendChild(hint);
    }
  }

  function buildPlaceCard(place) {
    var card = document.createElement('article');
    card.className = 'place-card';
    card.dataset.placeKey = place.key;
    var scheduled = findScheduledPlace(place.key);
    card.classList.toggle('is-scheduled', Boolean(scheduled));

    var top = document.createElement('div');
    top.className = 'place-topline';
    var region = document.createElement('span');
    region.className = 'place-region';
    region.textContent = place.regionName;
    top.appendChild(region);
    var matchCount = interestMatchCount(place);
    if (matchCount) {
      var match = document.createElement('span');
      match.className = 'place-match';
      match.textContent = '✦ ' + matchCount + ' sở thích hợp';
      top.appendChild(match);
    }
    card.appendChild(top);

    var name = document.createElement('h3');
    name.className = 'place-name';
    name.textContent = place.name;
    card.appendChild(name);

    var group = document.createElement('p');
    group.className = 'place-group';
    group.textContent = place.groupName;
    card.appendChild(group);
    var proximityAnchor = proximitySortKey && PLACE_INDEX[proximitySortKey];
    if (proximityAnchor && proximityAnchor.coordinates && place.coordinates) {
      var proximityDistance = window.DAO_VIET_COORDINATES.haversineKm(proximityAnchor.coordinates, place.coordinates);
      if (proximityDistance !== null) {
        var distanceLabel = document.createElement('p');
        distanceLabel.className = 'place-proximity-distance';
        distanceLabel.textContent = '~' + proximityDistance.toLocaleString('vi-VN', { maximumFractionDigits: 1 })
          + ' km đường thẳng từ ' + proximityAnchor.name + ' · tham khảo';
        card.appendChild(distanceLabel);
      }
    }

    var tags = document.createElement('div');
    tags.className = 'place-tags';
    place.interests.forEach(function (id) {
      var tag = document.createElement('span');
      tag.className = 'place-interest-tag' + (current.interests.indexOf(id) !== -1 ? ' is-match' : '');
      tag.textContent = INTEREST_LABELS[id] || id;
      tags.appendChild(tag);
    });
    card.appendChild(tags);

    var stateTags = document.createElement('div');
    stateTags.className = 'place-state-tags';
    if (current.mustVisit.indexOf(place.key) !== -1) {
      var must = document.createElement('span');
      must.className = 'state-tag';
      must.textContent = 'Bắt buộc';
      stateTags.appendChild(must);
    }
    if (current.skip.indexOf(place.key) !== -1) {
      var skip = document.createElement('span');
      skip.className = 'state-tag is-skip';
      skip.textContent = scheduled ? 'Bỏ qua · còn trong lịch' : 'Bỏ qua';
      stateTags.appendChild(skip);
    }
    if (stateTags.childElementCount) card.appendChild(stateTags);

    var actions = document.createElement('div');
    actions.className = 'place-actions';
    var add = makeButton('place-action is-primary', scheduled ? 'Đã thêm · Ngày ' + (scheduled.dayIndex + 1) : current.skip.indexOf(place.key) !== -1 ? 'Đang bỏ qua' : '＋ Thêm Ngày ' + (current.activeDay + 1), 'add', place.key);
    add.disabled = Boolean(scheduled) || current.skip.indexOf(place.key) !== -1;
    add.setAttribute('aria-label', scheduled ? place.name + ' đã có trong Ngày ' + (scheduled.dayIndex + 1) : 'Thêm ' + place.name + ' vào Ngày ' + (current.activeDay + 1));
    actions.appendChild(add);

    var saved = isFavorite(place.key);
    var heart = makeButton('place-action' + (saved ? ' is-favorite' : ''), saved ? '♥ Đã lưu' : '♡ Yêu thích', 'favorite', place.key, saved);
    heart.setAttribute('aria-label', (saved ? 'Bỏ ' : 'Thêm ') + place.name + (saved ? ' khỏi' : ' vào') + ' yêu thích dùng chung');
    actions.appendChild(heart);

    var mustOn = current.mustVisit.indexOf(place.key) !== -1;
    var mustButton = makeButton('place-action' + (mustOn ? ' is-on' : ''), mustOn ? '★ Bắt buộc' : '☆ Bắt buộc', 'must', place.key, mustOn);
    actions.appendChild(mustButton);

    var skipOn = current.skip.indexOf(place.key) !== -1;
    var skipButton = makeButton('place-action' + (skipOn ? ' is-on' : ''), skipOn ? '↘ Bỏ qua' : 'Bỏ qua', 'skip', place.key, skipOn);
    actions.appendChild(skipButton);
    actions.appendChild(makeExternalLink('Tìm trên Maps ↗', buildMapsSearchUrl(place), 'place-action place-action-map'));

    var details = document.createElement('a');
    details.className = 'place-action';
    details.href = place.detailUrl;
    details.textContent = 'Xem địa danh';
    actions.appendChild(details);
    card.appendChild(actions);
    return card;
  }

  function normalizedText(value) {
    return String(value || '').toLocaleLowerCase('vi').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
  }

  function renderNearbyAnchorOptions() {
    if (!nodes.nearbyAnchor) return;
    var selected = nodes.nearbyAnchor.value || proximitySortKey || '';
    nodes.nearbyAnchor.replaceChildren();
    var placeholder = document.createElement('option');
    placeholder.value = '';
    placeholder.textContent = 'Chọn địa danh làm mốc…';
    nodes.nearbyAnchor.appendChild(placeholder);
    var byRegion = Object.create(null);
    PLACES.filter(function (place) { return Boolean(place.coordinates); })
      .slice()
      .sort(function (left, right) {
        return left.regionName.localeCompare(right.regionName, 'vi') || left.name.localeCompare(right.name, 'vi');
      })
      .forEach(function (place) {
        if (!byRegion[place.regionId]) {
          byRegion[place.regionId] = document.createElement('optgroup');
          byRegion[place.regionId].label = place.regionName;
          nodes.nearbyAnchor.appendChild(byRegion[place.regionId]);
        }
        var option = document.createElement('option');
        option.value = place.key;
        option.textContent = place.name;
        byRegion[place.regionId].appendChild(option);
      });
    if (selected && Array.prototype.some.call(nodes.nearbyAnchor.options, function (option) { return option.value === selected; })) {
      nodes.nearbyAnchor.value = selected;
    }
    if (nodes.sortNearby) nodes.sortNearby.disabled = !nodes.nearbyAnchor.value;
    if (nodes.clearNearbySort) nodes.clearNearbySort.disabled = !proximitySortKey;
    if (nodes.suggestClusters) nodes.suggestClusters.disabled = PLACES.filter(function (place) { return Boolean(place.coordinates); }).length < 2;
  }

  function filteredPlaces() {
    var query = normalizedText(nodes.placeSearch.value.trim());
    return PLACES.filter(function (place) {
      if (regionFilter !== 'all' && place.regionId !== regionFilter) return false;
      if (showFavoritesOnly && !isFavorite(place.key)) return false;
      if (showInterestMatchesOnly && (!current.interests.length || interestMatchCount(place) === 0)) return false;
      if (!query) return true;
      return normalizedText([place.name, place.regionName, place.groupName, place.description, place.interests.map(function (id) { return INTEREST_LABELS[id]; }).join(' ')].join(' ')).indexOf(query) !== -1;
    });
  }

  function sortPlacesByProximity() {
    var anchor = PLACE_INDEX[nodes.nearbyAnchor.value];
    if (!anchor || !anchor.coordinates || !window.DAO_VIET_COORDINATES) {
      showNotice('Chọn một địa danh có tọa độ tham khảo trước khi sắp xếp.');
      return;
    }
    proximitySortKey = anchor.key;
    renderPlaces();
    showNotice('Đã sắp các địa danh đang hiển thị theo khoảng cách chim bay từ ' + anchor.name + '. Đây chỉ là thứ tự tham khảo, không phải đường bộ hay thời gian di chuyển.');
  }

  function clearProximitySort() {
    proximitySortKey = null;
    renderPlaces();
    showNotice('Đã khôi phục thứ tự danh sách.');
  }

  function renderPlaceClusters() {
    var output = nodes.nearbyClustersOutput;
    var coordinateTools = window.DAO_VIET_COORDINATES;
    if (!output) return;
    output.replaceChildren();
    output.hidden = false;
    var candidates = filteredPlaces().filter(function (place) { return Boolean(place.coordinates); });
    if (candidates.length < 2 || !coordinateTools || typeof coordinateTools.suggestNearbyClusters !== 'function') {
      output.textContent = 'Cần ít nhất hai địa danh có vị trí tham khảo trong bộ lọc hiện tại.';
      return;
    }
    var result = coordinateTools.suggestNearbyClusters(candidates, NEARBY_CLUSTER_RADIUS_KM);
    if (!result.clusters.length) {
      output.textContent = 'Chưa có cụm trong ngưỡng ' + NEARBY_CLUSTER_RADIUS_KM + ' km đường chim bay ở danh sách hiện tại.';
      return;
    }
    var intro = document.createElement('p');
    intro.textContent = 'Cụm tham khảo · mỗi điểm trong nhóm cách điểm mốc cụm không quá ' + NEARBY_CLUSTER_RADIUS_KM + ' km đường thẳng:';
    output.appendChild(intro);
    result.clusters.forEach(function (cluster, index) {
      var line = document.createElement('p');
      var members = cluster.members.map(function (place, memberIndex) {
        if (memberIndex === 0) return place.name + ' (mốc)';
        var distance = coordinateTools.haversineKm(cluster.anchor.coordinates, place.coordinates);
        return place.name + ' (~' + distance.toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + ' km)';
      });
      line.textContent = 'Cụm ' + (index + 1) + ': ' + members.join(' · ');
      output.appendChild(line);
    });
    if (result.isolated.length) {
      var isolated = document.createElement('p');
      isolated.textContent = 'Ngoài cụm trong ngưỡng này: ' + result.isolated.map(function (place) { return place.name; }).join(', ') + '.';
      output.appendChild(isolated);
    }
    var caveat = document.createElement('p');
    caveat.className = 'nearby-clusters-caveat';
    caveat.textContent = 'Tính từ vị trí tham khảo có nguồn; cụm không xác nhận lối vào, đường bộ, thời gian lái xe hoặc khả năng ghé nhiều điểm trong ngày.';
    output.appendChild(caveat);
  }

  function renderPlaces() {
    if (!nodes.placeList) return;
    nodes.placeList.setAttribute('aria-busy', 'true');
    nodes.placeList.replaceChildren();
    if (nodes.nearbyClustersOutput) {
      nodes.nearbyClustersOutput.hidden = true;
      nodes.nearbyClustersOutput.replaceChildren();
    }
    renderNearbyAnchorOptions();
    var matching = filteredPlaces();
    var proximityAnchor = proximitySortKey && PLACE_INDEX[proximitySortKey];
    if (proximityAnchor && proximityAnchor.coordinates && window.DAO_VIET_COORDINATES) {
      matching = window.DAO_VIET_COORDINATES.sortPlacesByProximity(matching, proximitySortKey, proximityAnchor.coordinates);
    } else if (current.interests.length) {
      matching.sort(function (left, right) {
        var difference = interestMatchCount(right) - interestMatchCount(left);
        if (difference) return difference;
        return left.name.localeCompare(right.name, 'vi');
      });
    }
    matching.forEach(function (place) { nodes.placeList.appendChild(buildPlaceCard(place)); });
    nodes.emptyResults.hidden = matching.length > 0;
    nodes.placeList.hidden = matching.length === 0;
    var total = regionFilter === 'all' ? PLACES.length : PLACES.filter(function (place) { return place.regionId === regionFilter; }).length;
    nodes.resultCount.textContent = matching.length + ' / ' + total + ' điểm trong bộ lọc';
    byId('place-count').textContent = total + ' địa danh';
    var heroCount = byId('hero-place-count');
    if (heroCount) heroCount.textContent = String(PLACES.length);
    nodes.placeList.setAttribute('aria-busy', 'false');
    renderPriorityOverview();
    updateFavoriteImportControl();
  }

  function formatShortDate(value) {
    if (!value) return '';
    var date = new Date(value + 'T12:00:00');
    if (Number.isNaN(date.getTime())) return '';
    return new Intl.DateTimeFormat(document.documentElement.lang || 'vi-VN', { day: 'numeric', month: 'short' }).format(date);
  }

  function formatLongDate(value) {
    if (!value) return '';
    var date = new Date(value + 'T12:00:00');
    if (Number.isNaN(date.getTime())) return '';
    return new Intl.DateTimeFormat(document.documentElement.lang || 'vi-VN', { day: 'numeric', month: 'long', year: 'numeric' }).format(date);
  }

  function dateForDay(dayIndex) {
    if (!current.startDate) return '';
    var date = new Date(current.startDate + 'T12:00:00');
    date.setDate(date.getDate() + dayIndex);
    var year = date.getFullYear();
    var month = String(date.getMonth() + 1).padStart(2, '0');
    var day = String(date.getDate()).padStart(2, '0');
    return year + '-' + month + '-' + day;
  }

  function buildDayTabs() {
    nodes.dayTabs.replaceChildren();
    current.days.forEach(function (day, index) {
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'day-tab' + (index === current.activeDay ? ' is-active' : '');
      button.setAttribute('role', 'tab');
      button.setAttribute('aria-selected', index === current.activeDay ? 'true' : 'false');
      button.setAttribute('aria-controls', 'active-day');
      button.dataset.dayIndex = String(index);
      var title = document.createElement('span');
      title.textContent = 'NGÀY ' + String(index + 1).padStart(2, '0');
      var sub = document.createElement('span');
      sub.textContent = formatShortDate(dateForDay(index)) || day.stops.length + ' điểm';
      button.appendChild(title);
      button.appendChild(sub);
      nodes.dayTabs.appendChild(button);
    });
  }

  function getStopMapInfo(dayIndex, stopIndex, place) {
    var day = current.days[dayIndex];
    if (stopIndex === 0) {
      var origin = current.origin.trim();
      if (origin) return { url: buildDirectionsUrl(origin, place), label: 'Mở chỉ đường ↗', kind: 'directions' };
      return { url: buildMapsSearchUrl(place), label: 'Tìm điểm trên Maps ↗', kind: 'search' };
    }
    var previous = PLACE_INDEX[day.stops[stopIndex - 1].key];
    if (previous && previous.regionId === place.regionId) {
      return { url: buildDirectionsUrl(previous.name + ', ' + previous.regionName + ', Việt Nam', place), label: 'Mở chặng này ↗', kind: 'directions' };
    }
    return { url: buildMapsSearchUrl(place), label: 'Tìm điểm trên Maps ↗', kind: 'search' };
  }

  function buildStopCard(stop, index, dayIndex, totalStops) {
    var place = PLACE_INDEX[stop.key];
    if (!place) return null;
    var li = document.createElement('li');
    li.className = 'stop-card';
    li.dataset.stopIndex = String(index);
    li.draggable = true;
    var order = document.createElement('button');
    order.type = 'button';
    order.className = 'stop-order stop-drag-handle';
    order.draggable = true;
    order.dataset.dragHandle = 'true';
    order.dataset.stopIndex = String(index);
    order.textContent = String(index + 1).padStart(2, '0');
    order.setAttribute('aria-label', 'Kéo để sắp xếp ' + place.name + '; dùng phím mũi tên lên hoặc xuống');
    li.appendChild(order);

    var main = document.createElement('div');
    main.className = 'stop-main';
    var nameLine = document.createElement('div');
    nameLine.className = 'stop-name-line';
    var nameGroup = document.createElement('div');
    var name = document.createElement('a');
    name.className = 'stop-name';
    name.href = place.detailUrl;
    name.textContent = place.name;
    nameGroup.appendChild(name);
    var region = document.createElement('span');
    region.className = 'stop-region';
    region.textContent = place.regionName + ' · ' + coordinateSummary(place);
    nameGroup.appendChild(region);
    var provenance = document.createElement('span');
    provenance.className = 'stop-source-label';
    provenance.textContent = (stop.source === 'suggested' ? 'Gợi ý Dạo Việt' : 'Bạn đã chọn') + (stop.locked ? ' · giữ khi làm mới' : '');
    nameGroup.appendChild(provenance);
    nameLine.appendChild(nameGroup);
    main.appendChild(nameLine);

    var guidance = place.guidance || {};
    var visit = guidance.visit || {};
    var guidanceBlock = document.createElement('div');
    guidanceBlock.className = 'stop-guidance';
    var estimate = document.createElement('p');
    estimate.className = 'stop-guidance-estimate';
    estimate.textContent = visit.visitMinutes
      ? 'Dạo Việt ước tính tại điểm: ' + visit.visitMinutes[0] + '–' + visit.visitMinutes[1] + ' phút · ' + (visit.effort || 'nhịp tham quan tuỳ bạn') + '. Không gồm đường đi, chờ lượt hoặc ăn uống.'
      : 'Chưa có ước tính thời lượng riêng; hãy tự chừa thời gian.';
    guidanceBlock.appendChild(estimate);
    if (visit.recommendedTime) {
      var timing = document.createElement('p');
      timing.className = 'stop-guidance-time';
      timing.textContent = 'Gợi ý thời điểm · Dạo Việt: ' + visit.recommendedTime + '.';
      guidanceBlock.appendChild(timing);
    }
    var details = document.createElement('details');
    details.className = 'stop-guidance-details';
    var detailSummary = document.createElement('summary');
    detailSummary.textContent = 'Địa hình, chuẩn bị, an toàn & phí';
    details.appendChild(detailSummary);
    var transfer = document.createElement('p');
    transfer.className = 'stop-guidance-caveat';
    transfer.textContent = 'Tự kiểm tra phương tiện, đường vào, giờ mở cửa và thời tiết trong ngày. Pin tham khảo không phải cổng hoặc tuyến đường.';
    details.appendChild(transfer);
    if (guidance.editorialTips && guidance.editorialTips.length) {
      var editorial = document.createElement('div');
      editorial.className = 'stop-guidance-editorial';
      var editorialLabel = document.createElement('strong');
      editorialLabel.textContent = 'Gợi ý của Dạo Việt';
      editorial.appendChild(editorialLabel);
      guidance.editorialTips.slice(0, 3).forEach(function (tip) {
        var tipLine = document.createElement('p');
        tipLine.textContent = tip;
        editorial.appendChild(tipLine);
      });
      details.appendChild(editorial);
    }
    if (guidance.sourceFacts && guidance.sourceFacts.length) {
      var sourceFacts = document.createElement('div');
      sourceFacts.className = 'stop-guidance-sourced';
      var sourceLabel = document.createElement('strong');
      sourceLabel.textContent = 'Ghi chú nguồn trong danh mục · xác nhận lại giờ, phí và quy định';
      sourceFacts.appendChild(sourceLabel);
      guidance.sourceFacts.slice(0, 4).forEach(function (fact) {
        var factLine = document.createElement('p');
        // Keep the original source sentence separate for the shared place dictionary.
        if (fact.label) factLine.append(fact.label, ': ');
        factLine.append(fact.text);
        if (fact.checkedOn) factLine.append(' ', 'Đối chiếu ' + fact.checkedOn + '.');
        if (fact.verificationStatus === 'partial') factLine.append(' ', 'Thông tin mới được đối chiếu một phần.');
        sourceFacts.appendChild(factLine);
      });
      details.appendChild(sourceFacts);
    }
    if (guidance.sourceLinks && guidance.sourceLinks.length) {
      var sourceList = document.createElement('div');
      sourceList.className = 'stop-guidance-links';
      guidance.sourceLinks.slice(0, 3).forEach(function (source) {
        var sourceLink = makeExternalLink('Nguồn: ' + (source.publisher ? source.publisher + ' · ' : '') + source.label, source.url, 'ticket-source-link');
        sourceList.appendChild(sourceLink);
      });
      details.appendChild(sourceList);
    }
    guidanceBlock.appendChild(details);
    main.appendChild(guidanceBlock);

    var schedule = document.createElement('div');
    schedule.className = 'stop-schedule';
    var timeLabel = document.createElement('label');
    timeLabel.textContent = 'Giờ dự kiến';
    var time = document.createElement('input');
    time.type = 'time';
    time.value = visitTime(stop.time);
    time.dataset.stopTime = String(index);
    timeLabel.appendChild(time);
    schedule.appendChild(timeLabel);
    if (current.days.length > 1) {
      var dayLabel = document.createElement('label');
      dayLabel.textContent = 'Chuyển sang';
      var target = document.createElement('select');
      current.days.forEach(function (day, i) {
        var option = document.createElement('option');
        option.value = String(i);
        option.textContent = 'Ngày ' + (i + 1);
        option.selected = i === dayIndex;
        option.disabled = i !== dayIndex && day.stops.some(function (other) { return other.key === stop.key; });
        target.appendChild(option);
      });
      dayLabel.appendChild(target);
      schedule.appendChild(dayLabel);
      var move = document.createElement('button');
      move.type = 'button';
      move.className = 'stop-tool move-day';
      move.textContent = 'Chuyển';
      move.disabled = true;
      target.addEventListener('change', function () { move.disabled = Number(target.value) === dayIndex; });
      move.addEventListener('click', function () {
        var next = Number(target.value);
        var destination = current.days[next];
        if (!destination || next === dayIndex || destination.stops.some(function (other) { return other.key === stop.key; })) return;
        current.days[dayIndex].stops.splice(index, 1);
        stop.source = 'manual';
        destination.stops.push(stop);
        clearSuggestionWarnings(dayIndex);
        clearSuggestionWarnings(next);
        current.activeDay = next;
        afterEdit({ places: true, itinerary: true });
        nodes.stopsList.querySelector('[data-stop-time="' + (destination.stops.length - 1) + '"]').focus();
      });
      schedule.appendChild(move);
    }
    main.appendChild(schedule);

    var note = document.createElement('input');
    note.className = 'stop-note';
    note.type = 'text';
    note.maxLength = MAX_NOTE;
    note.value = stop.note;
    note.placeholder = 'Ghi chú riêng cho điểm này…';
    note.dataset.stopNote = 'true';
    note.dataset.stopIndex = String(index);
    note.setAttribute('aria-label', 'Ghi chú cho ' + place.name);
    main.appendChild(note);

    var tools = document.createElement('div');
    tools.className = 'stop-tools';
    var route = getStopMapInfo(dayIndex, index, place);
    tools.appendChild(makeExternalLink(route.label, route.url, 'stop-tool stop-tool-map'));
    var up = makeButton('stop-tool', '↑', 'move-up', place.key);
    up.dataset.stopIndex = String(index);
    up.disabled = index === 0;
    up.setAttribute('aria-label', 'Đưa ' + place.name + ' lên trước');
    tools.appendChild(up);
    var down = makeButton('stop-tool', '↓', 'move-down', place.key);
    down.dataset.stopIndex = String(index);
    down.disabled = index >= totalStops - 1;
    down.setAttribute('aria-label', 'Đưa ' + place.name + ' xuống sau');
    tools.appendChild(down);
    var lock = makeButton('stop-tool' + (stop.locked ? ' is-locked' : ''), stop.locked ? 'Đang giữ' : 'Giữ', 'toggle-lock', place.key, stop.locked);
    lock.dataset.stopIndex = String(index);
    lock.setAttribute('aria-label', (stop.locked ? 'Bỏ giữ ' : 'Giữ ') + place.name + ' khi làm mới gợi ý');
    tools.appendChild(lock);
    var replace = makeButton('stop-tool stop-tool-replace', 'Đổi điểm', 'replace-stop', place.key);
    replace.dataset.stopIndex = String(index);
    replace.setAttribute('aria-label', 'Thay ' + place.name + ' bằng một địa danh khác trong cùng vùng');
    tools.appendChild(replace);
    var remove = makeButton('stop-tool stop-tool-remove', 'Xoá', 'remove-stop', place.key);
    remove.dataset.stopIndex = String(index);
    remove.setAttribute('aria-label', 'Bỏ ' + place.name + ' khỏi Ngày ' + (dayIndex + 1));
    tools.appendChild(remove);
    main.appendChild(tools);
    li.appendChild(main);
    return li;
  }

  function privateText(value) {
    var span = document.createElement('span');
    span.setAttribute('data-dv-raw', '');
    span.textContent = value;
    return span;
  }

  function renderPrintItinerary() {
    if (!nodes.printItinerary) return;
    nodes.printSummary.replaceChildren();
    nodes.printItinerary.replaceChildren();
    var title = document.createElement('h3');
    if (current.title) title.appendChild(privateText(current.title));
    else title.textContent = 'Hành trình của tôi';
    nodes.printSummary.appendChild(title);
    var tripMeta = document.createElement('p');
    var tripSummary = [DESTINATIONS[current.destination], current.days.length + ' ngày', current.travellers + ' người'];
    if (current.startDate) tripSummary.push(formatLongDate(current.startDate));
    tripSummary.forEach(function (part, index) {
      if (index) tripMeta.append(' · ');
      tripMeta.append(part);
    });
    nodes.printSummary.appendChild(tripMeta);
    var routeNote = document.createElement('p');
    routeNote.textContent = 'Điểm và thứ tự do bạn tự xếp. Dạo Việt không xác minh giờ mở cửa, giá, pin hoặc tuyến đường.';
    nodes.printSummary.appendChild(routeNote);
    current.days.forEach(function (day, dayIndex) {
      var section = document.createElement('section');
      section.className = 'print-day';
      var heading = document.createElement('h3');
      var dateLabel = formatLongDate(dateForDay(dayIndex));
      heading.textContent = 'Ngày ' + (dayIndex + 1);
      if (dateLabel) heading.append(' · ', dateLabel);
      section.appendChild(heading);
      if (day.lodging.trim()) {
        var lodgingLine = document.createElement('p');
        lodgingLine.append('Chỗ nghỉ / điểm xuất phát', ': ', privateText(day.lodging.trim()));
        section.appendChild(lodgingLine);
      }
      if (day.note.trim()) {
        var dayNote = document.createElement('p');
        dayNote.append('Ghi chú ngày', ': ', privateText(day.note.trim()));
        section.appendChild(dayNote);
      }
      if (!day.stops.length) {
        var empty = document.createElement('p');
        empty.textContent = 'Chưa có điểm dừng.';
        section.appendChild(empty);
      } else {
        var dayPlaces = day.stops.map(function (stop) { return PLACE_INDEX[stop.key]; }).filter(Boolean);
        var assessment = STAGE3.assessDay(dayPlaces, STAGE3.VISIT_GUIDANCE, haversineKm);
        if (assessment.visitMinutes) {
          var estimateLine = document.createElement('p');
          estimateLine.textContent = 'Ước tính tham quan tại điểm: ' + (assessment.visitMinutes[0] / 60).toLocaleString('vi-VN', { maximumFractionDigits: 1 })
            + '–' + (assessment.visitMinutes[1] / 60).toLocaleString('vi-VN', { maximumFractionDigits: 1 })
            + ' giờ; không gồm di chuyển, ăn uống, nghỉ hoặc xếp hàng.';
          section.appendChild(estimateLine);
        }
        assessment.warnings.forEach(function (warning) {
          var warningLine = document.createElement('p');
          warningLine.append('Lưu ý', ': ', warning.message);
          section.appendChild(warningLine);
        });
        var list = document.createElement('ol');
        day.stops.forEach(function (stop) {
          var place = PLACE_INDEX[stop.key];
          if (!place) return;
          var item = document.createElement('li');
          var guide = place.guidance && place.guidance.visit;
          item.textContent = (stop.time ? stop.time + ' · ' : '') + place.name + ' · ' + place.regionName;
          if (guide) item.append(' · ', 'Dạo Việt ước tính ' + guide.visitMinutes[0] + '–' + guide.visitMinutes[1] + ' phút; ' + guide.recommendedTime);
          if (stop.note.trim()) item.append(' — ', privateText(stop.note.trim()));
          list.appendChild(item);
        });
        section.appendChild(list);
      }
      nodes.printItinerary.appendChild(section);
    });
  }

  function currentDayPlaces() {
    var day = current.days[current.activeDay] || createEmptyDay();
    return day.stops.map(function (stop) { return PLACE_INDEX[stop.key]; }).filter(Boolean);
  }

  function renderRouteControls() {
    if (!nodes.routeOrigin || !nodes.routeDestination) return;
    clearMeasuredLine();
    var day = current.days[current.activeDay] || createEmptyDay();
    var places = currentDayPlaces();
    var oldOrigin = nodes.routeOrigin.value;
    var oldDestination = nodes.routeDestination.value;
    var oldVia = Array.prototype.map.call(nodes.routeWaypoints.selectedOptions, function (option) { return option.value; });
    var originOptions = [];
    if (day.lodging.trim()) originOptions.push({ value: '__lodging__', label: 'Chỗ nghỉ · ' + day.lodging.trim() });
    places.forEach(function (place) { originOptions.push({ value: place.key, label: place.name + ' · ' + place.regionName }); });
    nodes.routeOrigin.replaceChildren();
    var originPlaceholder = document.createElement('option');
    originPlaceholder.value = '';
    originPlaceholder.textContent = 'Chọn điểm đi…';
    nodes.routeOrigin.appendChild(originPlaceholder);
    originOptions.forEach(function (item) {
      var option = document.createElement('option');
      option.value = item.value;
      option.textContent = item.label;
      nodes.routeOrigin.appendChild(option);
    });
    var originAvailable = originOptions.some(function (item) { return item.value === oldOrigin; });
    if (originAvailable) nodes.routeOrigin.value = oldOrigin;
    else if (day.lodging.trim()) nodes.routeOrigin.value = '__lodging__';
    else if (places.length) nodes.routeOrigin.value = places[0].key;

    nodes.routeDestination.replaceChildren();
    var destinationPlaceholder = document.createElement('option');
    destinationPlaceholder.value = '';
    destinationPlaceholder.textContent = 'Chọn điểm đến…';
    nodes.routeDestination.appendChild(destinationPlaceholder);
    places.forEach(function (place) {
      var option = document.createElement('option');
      option.value = place.key;
      option.textContent = place.name + ' · ' + place.regionName;
      nodes.routeDestination.appendChild(option);
    });
    var destinationAvailable = places.some(function (place) { return place.key === oldDestination; });
    if (destinationAvailable) nodes.routeDestination.value = oldDestination;
    else {
      var defaultDestination = places.slice().reverse().find(function (place) { return place.key !== nodes.routeOrigin.value; });
      if (defaultDestination) nodes.routeDestination.value = defaultDestination.key;
    }

    var originKey = nodes.routeOrigin.value;
    var destinationKey = nodes.routeDestination.value;
    nodes.routeWaypoints.replaceChildren();
    places.forEach(function (place) {
      if (place.key === originKey || place.key === destinationKey) return;
      var option = document.createElement('option');
      option.value = place.key;
      option.textContent = place.name + ' · ' + place.regionName;
      option.selected = oldVia.indexOf(place.key) !== -1;
      nodes.routeWaypoints.appendChild(option);
    });
    var selectedViaCount = nodes.routeWaypoints.selectedOptions.length;
    var validEndpoints = Boolean(originKey && destinationKey && originKey !== destinationKey);
    nodes.measureRoute.disabled = !validEndpoints;
    nodes.openRouteMap.disabled = !validEndpoints || selectedViaCount > MAX_GOOGLE_WAYPOINTS;
    var dayRegions = Array.from(new Set(places.map(function (place) { return place.regionId; })));
    var completeCoordinates = places.length >= 2 && places.every(function (place) { return Boolean(place.coordinates); });
    nodes.suggestRoute.disabled = !completeCoordinates || dayRegions.length !== 1;
    nodes.routeModeBadge.textContent = PLACES.some(function (place) { return Boolean(place.coordinates); }) ? 'KHOẢNG CÁCH THẲNG' : 'Chưa có pin tham khảo';
    nodes.routeResult.textContent = !validEndpoints
      ? (places.length < 2 ? 'Thêm ít nhất hai điểm vào ngày này để chọn A và B.' : 'Chọn hai điểm khác nhau để đo hoặc mở tuyến.')
      : 'Chọn “Đo khoảng cách thẳng” để tính khoảng cách thẳng tham khảo. Tọa độ tham khảo có thể dùng cho phép tính sơ bộ, nhưng không đại diện lối vào, quãng đường bộ hay thời gian lái xe.';
    nodes.routeSuggestion.hidden = true;
    routeSuggestionKeys = null;
  }

  function haversineKm(left, right) {
    var coordinateTools = window.DAO_VIET_COORDINATES;
    return coordinateTools && typeof coordinateTools.haversineKm === 'function'
      ? coordinateTools.haversineKm(left, right)
      : null;
  }

  function routeSequence() {
    var day = current.days[current.activeDay] || createEmptyDay();
    var originValue = nodes.routeOrigin.value;
    var destination = PLACE_INDEX[nodes.routeDestination.value];
    if (!originValue || !destination) return null;
    var origin = originValue === '__lodging__' ? null : PLACE_INDEX[originValue];
    if (originValue !== '__lodging__' && !origin) return null;
    if (origin && origin.key === destination.key) return null;
    var viaKeys = Array.from(new Set(Array.prototype.map.call(nodes.routeWaypoints.selectedOptions, function (option) { return option.value; })));
    var viaSet = Object.create(null);
    viaKeys.forEach(function (key) { viaSet[key] = true; });
    var via = day.stops.map(function (stop) { return PLACE_INDEX[stop.key]; }).filter(function (place) {
      return place && viaSet[place.key] && (!origin || place.key !== origin.key) && place.key !== destination.key;
    });
    return {
      originValue: originValue,
      origin: origin,
      originText: origin ? destinationName(origin) : day.lodging.trim(),
      destination: destination,
      via: via,
      points: (origin ? [origin] : []).concat(via, [destination])
    };
  }

  function buildExternalRouteUrl(route) {
    if (!route || !route.originText || !route.destination) return '';
    var url = new URL(GOOGLE_MAPS_DIRECTIONS);
    url.searchParams.set('api', '1');
    url.searchParams.set('origin', route.originText);
    url.searchParams.set('destination', destinationName(route.destination));
    url.searchParams.set('travelmode', current.transport === 'two-wheeler' ? 'two-wheeler' : current.transport === 'driving' ? 'driving' : current.transport === 'transit' ? 'transit' : current.transport === 'walking' ? 'walking' : 'bicycling');
    if (route.via.length) url.searchParams.set('waypoints', route.via.map(destinationName).join('|'));
    return url.toString();
  }

  function openExternalDirections(url) {
    if (!url) return;
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  function startDayFromLodging() {
    var day = current.days[current.activeDay];
    var firstPlace = day && day.stops.length ? PLACE_INDEX[day.stops[0].key] : null;
    if (!day || !day.lodging.trim() || !firstPlace) {
      showNotice('Nhập chỗ nghỉ và thêm ít nhất một điểm dừng trong ngày trước.');
      return;
    }
    var url = buildExternalRouteUrl({ originText: day.lodging.trim(), destination: firstPlace, via: [] });
    openExternalDirections(url);
    showNotice('Đã mở Google Maps từ chỗ nghỉ bạn nhập tới điểm đầu. Dạo Việt không nhận vị trí hoặc tuyến đường từ Google Maps.');
  }

  function measureSelectedRoute() {
    var route = routeSequence();
    if (!route) {
      nodes.routeResult.textContent = 'Chọn A và B khác nhau trước khi đo.';
      return;
    }
    if (!route.origin || route.points.some(function (place) { return !place.coordinates; })) {
      var missing = route.points.filter(function (place) { return !place.coordinates; }).map(function (place) {
        return place.referenceCoordinates && place.referenceCoordinates.status === 'source-backed'
          ? place.name + ' (tọa độ tham khảo chưa phân giải được)'
          : place.name + ' (chưa có tọa độ tham khảo có nguồn)';
      });
      if (!route.origin) missing.unshift('chỗ nghỉ nhập tay (chưa có tọa độ để tính)');
      nodes.routeModeBadge.textContent = 'Chưa đủ vị trí tham khảo';
      nodes.routeResult.textContent = 'Chưa thể tính tổng đường chim bay. Thiếu tọa độ tham khảo cho: ' + missing.join(', ')
        + '. Chỗ nghỉ nhập tay không được geocode; đường bộ và thời gian lái xe không được suy ra.';
      return;
    }
    var total = 0;
    for (var index = 1; index < route.points.length; index++) {
      var segmentDistance = haversineKm(route.points[index - 1].coordinates, route.points[index].coordinates);
      if (segmentDistance === null) {
        nodes.routeResult.textContent = 'Không tính được một đoạn vì tọa độ không hợp lệ.';
        return;
      }
      total += segmentDistance;
    }
    mapState.measuredPoints = route.points.slice();
    drawMeasuredLine();
    nodes.routeModeBadge.textContent = 'KHOẢNG CÁCH THẲNG';
    var sourceBackedPoints = route.points.filter(function (place) { return place.coordinates.status === 'source-backed'; });
    var referencePoints = route.points.filter(function (place) { return place.coordinatesRole !== 'access'; });
    var coordinateCaveat = sourceBackedPoints.length
      ? ' Dùng ghim tham khảo cho: ' + sourceBackedPoints.map(function (place) { return place.name; }).join(', ') + '; chưa xác minh độc lập và không đại diện lối vào.'
      : (referencePoints.length
        ? ' Dùng vị trí tham khảo, không nhất thiết là lối vào: ' + referencePoints.map(function (place) { return place.name; }).join(', ') + '.'
        : ' Các tọa độ là access point đã xác minh, nhưng khoảng cách vẫn là đường thẳng.');
    nodes.routeResult.textContent = 'Ước tính khoảng cách đường chim bay: ' + total.toLocaleString('vi-VN', { maximumFractionDigits: 1 })
      + ' km qua ' + (route.points.length - 1) + ' đoạn (' + route.points.map(function (place) { return place.name; }).join(' → ') + ').'
      + coordinateCaveat + ' Không phải quãng đường bộ hoặc thời gian lái xe; không khẳng định lối vào chính xác.';
  }

  function distanceForStops(stops) {
    var total = 0;
    for (var index = 1; index < stops.length; index++) {
      var previous = PLACE_INDEX[stops[index - 1].key];
      var next = PLACE_INDEX[stops[index].key];
      if (!previous || !next || !previous.coordinates || !next.coordinates) return null;
      var segmentDistance = haversineKm(previous.coordinates, next.coordinates);
      if (segmentDistance === null) return null;
      total += segmentDistance;
    }
    return total;
  }

  function suggestStopOrder() {
    var day = current.days[current.activeDay];
    if (!day || day.stops.length < 2) return;
    var coordinateTools = window.DAO_VIET_COORDINATES;
    var places = day.stops.map(function (stop) { return PLACE_INDEX[stop.key]; });
    var regions = Array.from(new Set(places.map(function (place) { return place.regionId; })));
    if (regions.length !== 1 || places.some(function (place) { return !place.coordinates; })) {
      nodes.routeResult.textContent = 'Chưa thể gợi ý thứ tự: cần vị trí tham khảo có nguồn cho mọi điểm và không trộn hai vùng. Chưa suy ra đường bộ hoặc thời gian.';
      return;
    }
    var orderedPlaces = coordinateTools && coordinateTools.nearestNeighborOrder(places);
    if (!orderedPlaces) {
      nodes.routeResult.textContent = 'Chưa thể gợi ý thứ tự từ các vị trí tham khảo hiện có.';
      return;
    }
    routeSuggestionKeys = orderedPlaces.map(function (place) { return place.key; });
    var stopByKey = Object.create(null);
    day.stops.forEach(function (stop) { stopByKey[stop.key] = stop; });
    var ordered = routeSuggestionKeys.map(function (key) { return stopByKey[key]; }).filter(Boolean);
    var currentDistance = distanceForStops(day.stops);
    var proposedDistance = distanceForStops(ordered);
    if (currentDistance === null || proposedDistance === null) {
      routeSuggestionKeys = null;
      nodes.routeResult.textContent = 'Chưa thể tính tổng đường chim bay từ các vị trí tham khảo hiện có.';
      return;
    }
    var sourceBackedPins = places.filter(function (place) { return place.coordinates.status === 'source-backed'; });
    var pinCaveat = sourceBackedPins.length
      ? ' Dùng ghim tham khảo cho: ' + sourceBackedPins.map(function (place) { return place.name; }).join(', ') + '; chưa xác minh độc lập và không xác nhận lối vào.'
      : ' Thứ tự dùng tọa độ địa danh tham khảo, không nhất thiết là lối vào.';
    nodes.routeModeBadge.textContent = 'KHOẢNG CÁCH THẲNG';
    nodes.routeSuggestionText.textContent = 'Thứ tự tham quan sơ bộ (theo khoảng cách thẳng, giữ nguyên điểm đầu hiện tại): '
      + ordered.map(function (stop) { return PLACE_INDEX[stop.key].name; }).join(' → ')
      + '. Tổng đường thẳng theo thứ tự hiện tại: ' + currentDistance.toLocaleString('vi-VN', { maximumFractionDigits: 1 })
      + ' km; theo gợi ý: ' + proposedDistance.toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + ' km.'
      + pinCaveat + ' Đây không phải tuyến đường bộ; không ước tính quãng đường bộ, thời gian lái xe hoặc khả năng vào cổng.';
    nodes.routeSuggestion.hidden = false;
  }

  function applySuggestedOrder() {
    var day = current.days[current.activeDay];
    if (!day || !Array.isArray(routeSuggestionKeys) || routeSuggestionKeys.length !== day.stops.length) return;
    var stopByKey = Object.create(null);
    day.stops.forEach(function (stop) { stopByKey[stop.key] = stop; });
    day.stops = routeSuggestionKeys.map(function (key) { return stopByKey[key]; }).filter(Boolean);
    routeSuggestionKeys = null;
    afterEdit({ places: true, itinerary: true });
    showNotice('Đã áp dụng thứ tự tham quan sơ bộ theo đường thẳng. Hãy tự kiểm tra đường bộ, thời gian và lối vào; gợi ý không xác nhận các thông tin đó.');
  }

  function renderDayGuidance(day) {
    if (!nodes.dayVisitSummary || !nodes.dayWarnings) return;
    var places = day.stops.map(function (stop) { return PLACE_INDEX[stop.key]; }).filter(Boolean);
    nodes.dayWarnings.replaceChildren();
    if (!places.length) {
      nodes.dayVisitSummary.textContent = 'Thêm điểm dừng để xem ước tính thời lượng và cảnh báo theo ngày.';
      nodes.dayWarnings.hidden = true;
      return;
    }
    var assessment = STAGE3.assessDay(places, STAGE3.VISIT_GUIDANCE, haversineKm);
    if (assessment.visitMinutes) {
      nodes.dayVisitSummary.textContent = 'Tổng thời gian tham quan tại điểm ước tính: '
        + (assessment.visitMinutes[0] / 60).toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + '–'
        + (assessment.visitMinutes[1] / 60).toLocaleString('vi-VN', { maximumFractionDigits: 1 })
        + ' giờ cho ' + assessment.estimatedStops + '/' + places.length + ' điểm. Ước tính Dạo Việt; chưa gồm di chuyển, ăn uống, nghỉ, xếp hàng hoặc thời tiết.';
    } else {
      nodes.dayVisitSummary.textContent = 'Chưa có ước tính thời lượng cho các điểm trong ngày.';
    }
    assessment.warnings.forEach(function (warning) {
      var item = document.createElement('li');
      item.textContent = warning.message;
      nodes.dayWarnings.appendChild(item);
    });
    (Array.isArray(day.suggestionWarnings) ? day.suggestionWarnings : []).forEach(function (message) {
      var item = document.createElement('li');
      item.textContent = 'Gợi ý lịch · ' + message;
      nodes.dayWarnings.appendChild(item);
    });
    if (!assessment.allReferenceDistancesAvailable && assessment.segments.length) {
      var missingReference = document.createElement('li');
      missingReference.textContent = 'Thiếu pin tham khảo cho một hoặc nhiều chặng; không thể kiểm tra khoảng cách chim bay. Hãy xác nhận tuyến đường bên ngoài.';
      nodes.dayWarnings.appendChild(missingReference);
    }
    if (!nodes.dayWarnings.children.length) {
      var clear = document.createElement('li');
      clear.textContent = 'Chưa có cảnh báo từ lịch hiện tại; vẫn cần kiểm tra giờ mở cửa và đường thực tế.';
      nodes.dayWarnings.appendChild(clear);
    }
    nodes.dayWarnings.hidden = false;
  }

  function renderItinerary() {
    if (!current.days.length) current.days = [createEmptyDay()];
    current.activeDay = Math.min(current.activeDay, current.days.length - 1);
    buildDayTabs();
    var day = current.days[current.activeDay];
    var totalStops = current.days.reduce(function (sum, item) { return sum + item.stops.length; }, 0);
    nodes.itineraryStats.textContent = totalStops ? totalStops + ' điểm dừng · ' + current.days.length + (current.days.length === 1 ? ' ngày' : ' ngày') : 'Chưa có điểm dừng · ' + current.days.length + (current.days.length === 1 ? ' ngày' : ' ngày');
    nodes.itineraryDate.textContent = current.startDate ? 'Bắt đầu ' + formatLongDate(current.startDate) : 'Ngày bắt đầu chưa chọn';
    nodes.activeDayKicker.textContent = 'NGÀY ' + String(current.activeDay + 1).padStart(2, '0');
    nodes.activeDayTitle.textContent = 'Ngày ' + (current.activeDay + 1);
    nodes.activeDayCount.textContent = day.stops.length + (day.stops.length === 1 ? ' điểm' : ' điểm');
    nodes.dayLodging.value = day.lodging || '';
    nodes.startDayFromLodging.disabled = !day.lodging.trim() || !day.stops.length;
    nodes.copyLodgingAllDays.disabled = !day.lodging.trim() || current.days.length < 2;
    nodes.dayNote.value = day.note;
    nodes.stopsList.replaceChildren();
    day.stops.forEach(function (stop, index) {
      var card = buildStopCard(stop, index, current.activeDay, day.stops.length);
      if (card) nodes.stopsList.appendChild(card);
    });
    nodes.emptyItinerary.hidden = day.stops.length > 0;
    nodes.stopsList.hidden = day.stops.length === 0;
    nodes.multiWarning.hidden = current.destination !== 'both';
    renderDayGuidance(day);
    renderRouteControls();
    updateHotelSearch();
    renderVerifiedTickets();
    renderPrintItinerary();
    renderMapMarkers();
    fitMapToActiveDay();
  }

  function renderSavedTrips() {
    var selected = nodes.savedTrips.value;
    nodes.savedTrips.replaceChildren();
    var empty = document.createElement('option');
    empty.value = '';
    empty.textContent = savedTrips.length ? 'Chọn kế hoạch đã lưu' : 'Chưa có kế hoạch đã lưu';
    nodes.savedTrips.appendChild(empty);
    savedTrips.forEach(function (trip) {
      var option = document.createElement('option');
      option.value = trip.id;
      option.textContent = trip.title + ' · ' + DESTINATIONS[trip.destination];
      nodes.savedTrips.appendChild(option);
    });
    if (savedTrips.some(function (trip) { return trip.id === selected; })) nodes.savedTrips.value = selected;
    else nodes.savedTrips.value = '';
    var hasSelected = Boolean(nodes.savedTrips.value);
    nodes.openTrip.disabled = !hasSelected;
    nodes.deleteTrip.disabled = !hasSelected;
  }

  function renderAll() {
    if (!PLACES.length) {
      showNotice('Chưa thể đọc danh mục địa danh. Hãy mở trang qua máy chủ HTTP, không mở tệp HTML trực tiếp bằng file://.', 'error');
      return;
    }
    renderForm();
    renderPlaces();
    renderItinerary();
    renderQueueImportBanner();
    updateStorageStatus();
    nodes.placeList.setAttribute('aria-busy', 'false');
  }

  function buildStage4Input(fixedDays) {
    var knownCostPerPersonByKey = Object.create(null);
    PLACES.forEach(function (place) {
      (place.tickets || []).forEach(function (ticket) {
        if (ticket.verification && ticket.verification.status === 'source_checked'
          && ticket.currency === 'VND' && ticket.unit && ticket.unit.measure === 'person'
          && Number.isFinite(ticket.amount) && ticket.amount > 0) {
          knownCostPerPersonByKey[place.key] = ticket.amount;
        }
      });
    });
    var datanlaEstimate = currentDatanlaEstimate();
    if (datanlaEstimate && !currentDatanlaReview() && !datanlaEstimate.partySizeMismatch && datanlaEstimate.unpricedGuestCount === 0) {
      knownCostPerPersonByKey['dalat:datanla'] = datanlaEstimate.total / current.travellers;
    }
    return {
      destinationId: current.destination,
      origin: current.origin,
      days: current.days.length,
      travellers: current.travellers,
      transport: current.transport,
      interests: current.interests,
      favorites: personalization.favorites,
      mustVisit: current.mustVisit,
      skip: current.skip,
      pace: current.pace,
      budgetPerPerson: current.budget === null ? null : current.budget / current.travellers,
      knownCostPerPersonByKey: knownCostPerPersonByKey,
      guidanceByKey: STAGE3.VISIT_GUIDANCE,
      distanceFn: haversineKm,
      fixedDays: fixedDays
    };
  }

  function fixedDaysForSuggestion(targetDayIndex) {
    return current.days.map(function (day, index) {
      var keepOnlyManualOrLocked = targetDayIndex === null || index === targetDayIndex;
      return {
        stops: day.stops.filter(function (stop) {
          return !keepOnlyManualOrLocked || stop.source !== 'suggested' || stop.locked || stop.time || stop.note.trim();
        }).map(function (stop) {
          return { key: stop.key, note: stop.note, time: visitTime(stop.time), source: stop.source, locked: stop.locked };
        })
      };
    });
  }

  function clearSuggestionWarnings(dayIndex) {
    if (Number.isInteger(dayIndex) && current.days[dayIndex]) {
      current.days[dayIndex].suggestionWarnings = [];
      return;
    }
    current.days.forEach(function (day) { day.suggestionWarnings = []; });
  }

  function focusGeneratedItineraryTitle() {
    var title = byId('itinerary-title');
    if (!title) return;
    title.setAttribute('tabindex', '-1');
    title.focus({ preventScroll: true });

    function revealResult() {
      if (document.activeElement && document.activeElement !== title) return;
      var stickyOffset = 0;
      var topbar = document.querySelector('.topbar');
      if (topbar) {
        var topbarStyle = window.getComputedStyle(topbar);
        var topbarRect = topbar.getBoundingClientRect();
        if ((topbarStyle.position === 'sticky' || topbarStyle.position === 'fixed') && topbarRect.top <= 16 && topbarRect.bottom > 0) {
          stickyOffset = topbarRect.bottom;
        }
      }

      var titleRect = title.getBoundingClientRect();
      var viewportMargin = 16;
      var visibleTop = stickyOffset + viewportMargin;
      var visibleBottom = window.innerHeight - viewportMargin;
      var firstStop = document.querySelector('#stops-list .stop-card');
      var previewBottom = firstStop ? firstStop.getBoundingClientRect().top + 48 : titleRect.bottom;
      if (titleRect.top >= visibleTop && Math.max(titleRect.bottom, previewBottom) <= visibleBottom) return;

      var currentScroll = window.pageYOffset || document.documentElement.scrollTop || 0;
      window.scrollTo({
        top: Math.max(0, currentScroll + titleRect.top - visibleTop),
        behavior: 'instant'
      });
    }
    revealResult();
    // Let the rendered itinerary settle before confirming the focused header stays visible.
    if (window.requestAnimationFrame) window.requestAnimationFrame(revealResult);
  }

  function showGenerationFeedback(isSingleDay, message) {
    var feedback = byId(isSingleDay ? 'day-generation-feedback' : 'generation-feedback');
    if (!feedback) {
      if (message) showNotice(message, 'warning');
      return;
    }
    feedback.hidden = !message;
    feedback.textContent = message || '';
    if (message) {
      var bounds = feedback.getBoundingClientRect();
      if (bounds.top < 0 || bounds.bottom > window.innerHeight) {
        feedback.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
      }
    }
  }

  function runItinerarySuggestion(targetDayIndex) {
    var isSingleDay = Number.isInteger(targetDayIndex);
    var failureMessage = 'Chưa tạo được lịch gợi ý. Lịch và chi phí hiện tại vẫn giữ nguyên. Hãy thử lại hoặc tự xếp.';
    showGenerationFeedback(isSingleDay, '');
    if (!STAGE4 || typeof STAGE4.recommendItinerary !== 'function') {
      showGenerationFeedback(isSingleDay, failureMessage);
      return;
    }
    syncPlanBasics();
    var fixedDays = fixedDaysForSuggestion(isSingleDay ? targetDayIndex : null);
    var preservedCount = isSingleDay
      ? fixedDays[targetDayIndex].stops.length
      : fixedDays.reduce(function (sum, day) { return sum + day.stops.length; }, 0);
    var previousTargetCount = isSingleDay ? current.days[targetDayIndex].stops.length : 0;
    var result;
    try {
      var input = buildStage4Input(fixedDays);
      // Keep mutable planner preferences separate from the engine call.
      ['interests', 'favorites', 'mustVisit', 'skip'].forEach(function (key) {
        if (Array.isArray(input[key])) input[key] = input[key].slice();
      });
      result = STAGE4.recommendItinerary(PLACES, input);
    } catch (_) {
      result = null;
    }
    if (!result || !Array.isArray(result.days) || result.days.length !== current.days.length ||
        !Array.isArray(result.omittedKeys) || !result.days.every(function (day) {
          return day && Array.isArray(day.stops) && Array.isArray(day.warnings) &&
            day.stops.every(function (stop) { return stop && PLACE_INDEX[stop.key]; }) &&
            day.warnings.every(function (warning) { return warning && typeof warning.message === 'string'; });
        })) {
      showGenerationFeedback(isSingleDay, failureMessage);
      return;
    }
    if (!result.days[isSingleDay ? targetDayIndex : 0] ||
        (isSingleDay ? !result.days[targetDayIndex].stops.length : !result.days.some(function (day) {
          return day.stops.length > 0;
        }))) {
      showGenerationFeedback(isSingleDay, 'Chưa tìm được điểm phù hợp. Lịch và chi phí hiện tại vẫn giữ nguyên. Hãy đổi lựa chọn hoặc tự xếp.');
      return;
    }
    if (isSingleDay) {
      current.days[targetDayIndex].stops = result.days[targetDayIndex].stops;
      current.days[targetDayIndex].suggestionWarnings = result.days[targetDayIndex].warnings.map(function (warning) { return warning.message; });
    } else {
      result.days.forEach(function (suggestedDay, index) {
        current.days[index].stops = suggestedDay.stops;
        current.days[index].suggestionWarnings = suggestedDay.warnings.map(function (warning) { return warning.message; });
      });
    }
    current.planMode = 'suggested';
    updatePlanModeUI();
    renderPlaces();
    renderItinerary();
    renderBudget();
    scheduleDraftSave();

    var appliedStops = isSingleDay
      ? current.days[targetDayIndex].stops.length
      : result.days.reduce(function (sum, day) { return sum + day.stops.length; }, 0);
    var addedCount = Math.max(0, appliedStops - preservedCount);
    var removedDraftCount = isSingleDay ? Math.max(0, previousTargetCount - preservedCount) : 0;
    var omittedCount = isSingleDay ? result.omittedKeys.length : result.omittedKeys.length;
    var summary = isSingleDay
      ? 'Đã làm mới gợi ý Ngày ' + (targetDayIndex + 1) + ': giữ ' + preservedCount + ' điểm tự chọn/đã khoá, thêm ' + addedCount + ' gợi ý'
        + (removedDraftCount ? ', bỏ ' + removedDraftCount + ' gợi ý chưa khoá cũ' : '') + '.'
      : 'Đã gợi ý lịch ' + current.days.length + ' ngày: giữ ' + preservedCount + ' điểm tự chọn/đã khoá, thêm ' + addedCount + ' gợi ý.';
    if (omittedCount) summary += ' ' + omittedCount + ' địa danh chưa xếp vì nhịp/ngày, thời lượng hoặc lựa chọn vùng.';
    summary += ' Cụm gần dùng pin tham khảo; không tính đường bộ hay thời gian di chuyển.';
    if (current.origin) summary += ' Điểm xuất phát chỉ dùng khi bạn chủ động mở Maps.';
    if (current.destination === 'both') summary += ' Chặng liên vùng cần tự sắp xếp riêng.';
    showNotice(summary, '');
    if (!isSingleDay) focusGeneratedItineraryTitle();
  }

  function setManualPlanMode() {
    showGenerationFeedback(false, '');
    showGenerationFeedback(true, '');
    current.planMode = 'manual';
    updatePlanModeUI();
    scheduleDraftSave();
    showNotice('Đang xếp tay. Không có điểm nào bị xoá; bạn có thể thêm, bỏ, thay hoặc sắp lại từng ngày.');
  }

  function syncPlanBasics() {
    current.title = safeString(nodes.tripName.value, 80).trim() || defaultTripTitle();
    current.destination = Object.prototype.hasOwnProperty.call(DESTINATIONS, nodes.destination.value) ? nodes.destination.value : 'dalat';
    current.origin = safeString(nodes.origin.value, 180).trim();
    current.startDate = nodes.startDate.value;
    current.travellers = Math.min(20, Math.max(1, Math.round(Number(nodes.travellerCount.value) || 1)));
    current.transport = TRAVEL_MODES.indexOf(nodes.transportMode.value) !== -1 ? nodes.transportMode.value : 'two-wheeler';
    current.budget = nodes.budget.value === '' ? null : validMoney(nodes.budget.value);
    var selectedPace = document.querySelector('input[name="pace"]:checked');
    if (selectedPace && PACE_VALUES.indexOf(selectedPace.value) !== -1) current.pace = selectedPace.value;
    updateDestinationHint();
    updatePlanModeUI();
  }

  function afterEdit(options) {
    options = options || {};
    scheduleDraftSave();
    if (options.budget || options.itinerary) renderBudget();
    if (options.places) renderPlaces();
    if (options.itinerary) {
      renderItinerary();
      renderQueueImportBanner();
    }
    if (options.saved) renderSavedTrips();
    if (options.hotel) updateHotelSearch();
  }

  function changeDayCount(rawValue) {
    var requested = Math.min(MAX_DAYS, Math.max(1, Math.round(Number(rawValue) || current.days.length)));
    var oldLength = current.days.length;
    if (requested < oldLength) {
      var removedDays = current.days.slice(requested).map(function (day, index) {
        return { day: day, number: requested + index + 1 };
      }).filter(function (item) { return item.day.stops.length || item.day.note.trim(); });
      if (removedDays.length) {
        nodes.dayCount.value = String(oldLength);
        showNotice('Ngày ' + removedDays.map(function (item) { return item.number; }).join(', ') + ' còn điểm dừng hoặc ghi chú. Hãy chuyển hoặc xoá nội dung trước khi rút ngắn để không mất dữ liệu.', 'warning');
        return;
      }
      current.days = current.days.slice(0, requested);
    } else {
      while (current.days.length < requested) current.days.push(createEmptyDay());
    }
    current.activeDay = Math.min(current.activeDay, current.days.length - 1);
    if (current.stay.nightsAuto) {
      current.stay.nights = Math.max(0, current.days.length - 1);
      nodes.stayNights.value = String(current.stay.nights);
      updateStayEstimate();
    }
    nodes.dayCount.value = String(current.days.length);
    afterEdit({ places: true, itinerary: true });
  }

  function addPlace(placeKey) {
    var place = PLACE_INDEX[placeKey];
    if (!place) return;
    if (current.skip.indexOf(placeKey) !== -1) {
      showNotice('Điểm này đang được đánh dấu “Bỏ qua”. Bỏ dấu đó trước nếu bạn muốn thêm vào lịch.');
      return;
    }
    var scheduled = findScheduledPlace(placeKey);
    if (scheduled) {
      showNotice(place.name + ' đã có trong Ngày ' + (scheduled.dayIndex + 1) + '.');
      return;
    }
    current.days[current.activeDay].stops.push({ key: placeKey, note: '', source: 'manual', locked: false });
    clearSuggestionWarnings(current.activeDay);
    afterEdit({ places: true, itinerary: true });
    showNotice('Đã thêm ' + place.name + ' vào Ngày ' + (current.activeDay + 1) + '.');
  }

  function toggleStopLock(dayIndex, stopIndex) {
    var stop = current.days[dayIndex] && current.days[dayIndex].stops[stopIndex];
    if (!stop) return;
    stop.locked = !stop.locked;
    renderItinerary();
    scheduleDraftSave();
    showNotice(stop.locked
      ? 'Đã giữ điểm này khi làm mới gợi ý ngày hoặc toàn lịch.'
      : 'Đã bỏ khoá; điểm tự chọn vẫn được giữ, còn gợi ý chưa khoá có thể được thay khi làm mới.');
  }

  function openReplaceStop(dayIndex, stopIndex) {
    var day = current.days[dayIndex];
    var stop = day && day.stops[stopIndex];
    if (!stop || !STAGE4 || typeof STAGE4.rankAlternatives !== 'function') return;
    pendingReplacement = { dayIndex: dayIndex, stopIndex: stopIndex, currentKey: stop.key };
    nodes.replaceStopSelect.replaceChildren();
    nodes.replaceStopStatus.textContent = '';
    nodes.replaceStopConfirm.disabled = true;
    var placeholder = document.createElement('option');
    placeholder.value = '';
    placeholder.textContent = 'Chọn địa danh thay thế…';
    nodes.replaceStopSelect.appendChild(placeholder);
    var scheduledKeys = current.days.reduce(function (all, item) {
      return all.concat(item.stops.map(function (itemStop) { return itemStop.key; }));
    }, []);
    var neighborKeys = day.stops.filter(function (_, index) { return index !== stopIndex; }).map(function (itemStop) { return itemStop.key; });
    var input = buildStage4Input(current.days.map(function (item) { return { stops: item.stops }; }));
    input.currentKey = stop.key;
    input.regionId = PLACE_INDEX[stop.key] && PLACE_INDEX[stop.key].regionId;
    input.scheduledKeys = scheduledKeys;
    input.neighborKeys = neighborKeys;
    var alternatives = STAGE4.rankAlternatives(PLACES, input);
    alternatives.forEach(function (alternative) {
      var option = document.createElement('option');
      option.value = alternative.place.key;
      option.textContent = alternative.place.name + (alternative.reasons.length ? ' · ' + alternative.reasons[0] : '');
      nodes.replaceStopSelect.appendChild(option);
    });
    var currentPlace = PLACE_INDEX[stop.key];
    var help = byId('replace-stop-help');
    help.textContent = alternatives.length
      ? 'Đang thay ' + (currentPlace ? currentPlace.name : 'điểm này') + ' trong Ngày ' + (dayIndex + 1)
        + '. Chỉ hiện địa danh cùng vùng chưa có trong lịch; độ gần là khoảng cách thẳng tham khảo, không phải đường vào hay tuyến đường.'
        + (current.mustVisit.indexOf(stop.key) !== -1 ? ' Điểm cũ đang bắt buộc: xác nhận thay sẽ bỏ cờ bắt buộc và đánh dấu điểm cũ là “Bỏ qua”.' : '')
      : 'Không còn địa danh khác trong cùng vùng phù hợp bộ lọc (đã xếp, bỏ qua hoặc không có trong danh mục).';
    if (!alternatives.length) nodes.replaceStopStatus.textContent = 'Thử bỏ dấu “Bỏ qua” hoặc chọn vùng khác trước.';
    if (typeof nodes.replaceStopDialog.showModal === 'function') nodes.replaceStopDialog.showModal();
    else nodes.replaceStopDialog.setAttribute('open', 'open');
  }

  function confirmReplaceStop() {
    if (!pendingReplacement) return;
    var day = current.days[pendingReplacement.dayIndex];
    var stop = day && day.stops[pendingReplacement.stopIndex];
    var replacement = PLACE_INDEX[nodes.replaceStopSelect.value];
    if (!stop || stop.key !== pendingReplacement.currentKey || !replacement
      || findScheduledPlace(replacement.key)) {
      nodes.replaceStopStatus.textContent = 'Lịch đã đổi trong lúc hộp thoại mở; hãy đóng và chọn lại.';
      return;
    }
    var oldKey = stop.key;
    var oldPlace = PLACE_INDEX[oldKey];
    if (current.mustVisit.indexOf(oldKey) !== -1) {
      current.mustVisit = current.mustVisit.filter(function (key) { return key !== oldKey; });
      if (current.skip.indexOf(oldKey) === -1) current.skip.push(oldKey);
    }
    current.skip = current.skip.filter(function (key) { return key !== replacement.key; });
    stop.key = replacement.key;
    stop.note = '';
    stop.time = '';
    stop.source = 'manual';
    clearSuggestionWarnings(pendingReplacement.dayIndex);
    pendingReplacement = null;
    if (typeof nodes.replaceStopDialog.close === 'function') nodes.replaceStopDialog.close();
    else nodes.replaceStopDialog.removeAttribute('open');
    afterEdit({ places: true, itinerary: true });
    showNotice('Đã thay ' + (oldPlace ? oldPlace.name : 'điểm cũ') + ' bằng ' + replacement.name + '. Các điểm khác trong lịch được giữ nguyên.');
  }

  function togglePriority(key, property, opposite) {
    var list = current[property];
    var index = list.indexOf(key);
    if (index === -1) {
      list.push(key);
      current[opposite] = current[opposite].filter(function (value) { return value !== key; });
    } else {
      list.splice(index, 1);
    }
    clearSuggestionWarnings();
    afterEdit({ places: true });
  }

  function removeStop(dayIndex, stopIndex) {
    var day = current.days[dayIndex];
    if (!day || !day.stops[stopIndex]) return;
    var place = PLACE_INDEX[day.stops[stopIndex].key];
    day.stops.splice(stopIndex, 1);
    clearSuggestionWarnings(dayIndex);
    afterEdit({ places: true, itinerary: true });
    if (place) showNotice('Đã bỏ ' + place.name + ' khỏi lịch trình.');
  }

  function moveStop(dayIndex, stopIndex, direction) {
    var stops = current.days[dayIndex] && current.days[dayIndex].stops;
    if (!stops) return;
    var next = stopIndex + direction;
    if (next < 0 || next >= stops.length) return;
    var currentStop = stops[stopIndex];
    stops[stopIndex] = stops[next];
    stops[next] = currentStop;
    clearSuggestionWarnings(dayIndex);
    afterEdit({ places: true, itinerary: true });
  }

  function reorderStops(dayIndex, fromIndex, toIndex) {
    var stops = current.days[dayIndex] && current.days[dayIndex].stops;
    if (!stops || fromIndex < 0 || toIndex < 0 || fromIndex >= stops.length || toIndex >= stops.length || fromIndex === toIndex) return;
    var moving = stops.splice(fromIndex, 1)[0];
    stops.splice(toIndex, 0, moving);
    clearSuggestionWarnings(dayIndex);
    afterEdit({ places: true, itinerary: true });
  }

  function saveCurrentTrip() {
    syncPlanBasics();
    captureDatanlaFormState();
    var title = current.title.trim() || defaultTripTitle();
    current.title = title;
    if (!current.id) current.id = randomId();
    var copy = sanitizeTrip(current);
    copy.id = current.id;
    copy.title = title;
    copy.updatedAt = new Date().toISOString();
    var found = savedTrips.findIndex(function (trip) { return trip.id === copy.id; });
    if (found === -1 && savedTrips.length >= MAX_SAVED_TRIPS) {
      showNotice('Đã đầy danh sách. Hãy xuất và xoá một bản lưu trước khi lưu chuyến mới.', 'warning');
      return;
    }
    if (found === -1) savedTrips.unshift(copy);
    else savedTrips[found] = copy;
    savedTrips = savedTrips.slice(0, MAX_SAVED_TRIPS);
    var saved = persistWorkspaceNow();
    renderSavedTrips();
    nodes.savedTrips.value = copy.id;
    nodes.openTrip.disabled = false;
    nodes.deleteTrip.disabled = false;
    showNotice(saved ? 'Đã lưu “' + title + '” trên trình duyệt này. Không có tài khoản hoặc đồng bộ đám mây.' : 'Không thể ghi xuống bộ nhớ; kế hoạch chỉ còn trong phiên trang này.', saved ? '' : 'warning');
  }

  function openSelectedTrip() {
    var selectedId = nodes.savedTrips.value;
    var saved = savedTrips.find(function (trip) { return trip.id === selectedId; });
    if (!saved) return;
    current = sanitizeTrip(saved);
    showGenerationFeedback(false, '');
    showGenerationFeedback(true, '');
    regionFilter = current.destination === 'both' ? 'all' : current.destination;
    nodes.placeSearch.value = '';
    showFavoritesOnly = false;
    showInterestMatchesOnly = false;
    nodes.favoritesOnly.checked = false;
    nodes.matchOnly.checked = false;
    persistWorkspaceNow();
    renderAll();
    nodes.savedTrips.value = selectedId;
    showNotice('Đã mở “' + current.title + '”. Bạn có thể sửa và lưu lại.');
  }

  function deleteSelectedTrip() {
    var selectedId = nodes.savedTrips.value;
    var saved = savedTrips.find(function (trip) { return trip.id === selectedId; });
    if (!saved) return;
    if (!window.confirm('Xoá bản lưu “' + saved.title + '” khỏi trình duyệt này? Bản nháp đang mở không bị xoá.')) return;
    savedTrips = savedTrips.filter(function (trip) { return trip.id !== selectedId; });
    if (current.id === selectedId) current.id = '';
    persistWorkspaceNow();
    renderSavedTrips();
    showNotice('Đã xoá bản lưu trên trình duyệt này.');
  }

  function startNewTrip() {
    showGenerationFeedback(false, '');
    showGenerationFeedback(true, '');
    if (!window.confirm('Tạo một chuyến đi mới? Bản nháp hiện tại được lưu tự động, nhưng sẽ bị thay thế ở ô bản nháp. Hãy bấm “Lưu kế hoạch này” nếu muốn giữ thành một bản riêng.')) return;
    current = createEmptyTrip(personalization.interests);
    regionFilter = 'all';
    nodes.placeSearch.value = '';
    nodes.favoritesOnly.checked = false;
    nodes.matchOnly.checked = false;
    showFavoritesOnly = false;
    showInterestMatchesOnly = false;
    persistWorkspaceNow();
    renderAll();
    showNotice('Đã tạo bản nháp mới. Sở thích đã lưu trên Dạo Việt được nạp làm gợi ý.');
  }

  function shareLabel(source) {
    return window.DV_I18N ? window.DV_I18N.t(source) : source;
  }

  function makeShareText() {
    var includeNotes = nodes.shareNotes.checked;
    var lines = [current.title || defaultTripTitle(), shareLabel(DESTINATIONS[current.destination]), ''];
    current.days.forEach(function (day, index) {
      var date = dateForDay(index);
      lines.push(shareLabel('Ngày ' + (index + 1)) + (date ? ' · ' + date : ''));
      if (!day.stops.length) lines.push('  ' + shareLabel('Chưa thêm điểm dừng'));
      day.stops.forEach(function (stop, stopIndex) {
        var place = PLACE_INDEX[stop.key];
        if (!place) return;
        lines.push('  ' + (stopIndex + 1) + '. ' + (stop.time ? stop.time + ' · ' : '') + place.name + ' — ' + place.regionName);
        if (includeNotes && stop.note.trim()) lines.push('     ' + stop.note.trim());
      });
      if (includeNotes && day.note.trim()) lines.push('  ' + shareLabel('Ghi chú ngày') + ': ' + day.note.trim());
      lines.push('');
    });
    lines.push('Dạo Việt · ' + shareLabel('Đi chậm, nhìn kỹ.'));
    return lines.join('\n').trim();
  }

  function refreshSharePreview() {
    nodes.sharePreview.textContent = makeShareText();
    nodes.shareStatus.textContent = '';
  }

  function openShareDialog() {
    syncPlanBasics();
    nodes.shareNotes.checked = false;
    refreshSharePreview();
    nodes.shareStatus.textContent = '';
    if (typeof nodes.shareDialog.showModal === 'function') nodes.shareDialog.showModal();
    else nodes.shareDialog.setAttribute('open', 'open');
  }

  function copyTextFallback(text) {
    var textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', 'readonly');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    nodes.shareDialog.appendChild(textarea);
    textarea.select();
    var copied = false;
    try { copied = document.execCommand('copy'); } catch (error) { copied = false; }
    textarea.remove();
    return copied;
  }

  async function copyShareText() {
    var text = nodes.sharePreview.textContent;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        nodes.shareStatus.textContent = 'Đã sao chép tóm tắt. Chỗ nghỉ, nhiên liệu, điểm xuất phát, ngân sách và sở thích không được đưa vào.';
      } else if (copyTextFallback(text)) {
        nodes.shareStatus.textContent = 'Đã sao chép tóm tắt vào clipboard.';
      } else {
        nodes.shareStatus.textContent = 'Không thể truy cập clipboard. Bạn có thể chọn và sao chép phần xem trước.';
      }
    } catch (error) {
      nodes.shareStatus.textContent = copyTextFallback(text)
        ? 'Đã sao chép tóm tắt vào clipboard.'
        : 'Không thể truy cập clipboard. Bạn có thể chọn và sao chép phần xem trước.';
    }
  }

  async function useNativeShare() {
    var text = nodes.sharePreview.textContent;
    if (navigator.share) {
      try {
        await navigator.share({ title: current.title || 'Hành trình Dạo Việt', text: text });
        nodes.shareStatus.textContent = 'Đã mở bảng chia sẻ của thiết bị.';
      } catch (error) {
        if (error && error.name !== 'AbortError') nodes.shareStatus.textContent = 'Chia sẻ chưa hoàn tất. Nội dung vẫn ở trên để bạn tự sao chép.';
      }
    } else {
      await copyShareText();
    }
  }

  function downloadJson() {
    var payload = {
      format: 'dao-viet-trip-plan',
      version: 1,
      exportedAt: new Date().toISOString(),
      note: 'Các khoản chi là do người dùng nhập hoặc chủ động chép từ dòng vé có nguồn; vé có nguồn không tự cộng nếu chưa bấm dùng. Chỗ nghỉ và nhiên liệu cũng do người dùng nhập. Không có thời gian hay tuyến đường bộ được tính trong file này.',
      trip: current
    };
    var blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var link = document.createElement('a');
    link.href = url;
    link.download = (current.title || 'hanh-trinh').toLocaleLowerCase('vi').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) + '.json';
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    showNotice('Đã xuất toàn bộ kế hoạch JSON xuống thiết bị này. File có thể chứa ngày, chỗ nghỉ, sở thích, ghi chú, điểm xuất phát, nhiên liệu và các số dự chi bạn đã nhập.');
  }

  function loadSavedInterests() {
    var latest = readPersonalization();
    personalization = latest;
    current.interests = latest.interests.slice();
    renderInterestControls();
    renderPlaces();
    scheduleDraftSave();
    updateStorageStatus();
    showNotice(latest.interests.length ? 'Đã nạp ' + latest.interests.length + ' sở thích từ Dạo Việt vào kế hoạch này.' : 'Hồ sơ Dạo Việt chưa có sở thích được chọn. Lựa chọn hiện tại được làm trống trong kế hoạch này.');
  }

  function bindEvents() {
    ['trip-name', 'origin', 'start-date', 'traveller-count', 'transport-mode', 'max-budget'].forEach(function (id) {
      var node = byId(id);
      node.addEventListener('input', function () {
        syncPlanBasics();
        afterEdit({ budget: id === 'traveller-count' || id === 'max-budget', places: id === 'destination' || id === 'transport-mode', itinerary: id === 'origin' || id === 'start-date' || id === 'destination', hotel: id === 'destination' });
      });
      node.addEventListener('change', function () {
        syncPlanBasics();
        if (id === 'traveller-count') {
          nodes.travellerCount.value = String(current.travellers);
          renderBudget();
        }
      });
    });
    nodes.destination.addEventListener('change', function () {
      syncPlanBasics();
      clearSuggestionWarnings();
      regionFilter = current.destination === 'both' ? 'all' : current.destination;
      syncRegionFilterButtons();
      renderPlaces();
      renderItinerary();
      renderBudget();
      updateHotelSearch();
      scheduleDraftSave();
    });
    nodes.dayCount.addEventListener('change', function () { changeDayCount(nodes.dayCount.value); });
    nodes.travellerCount.addEventListener('change', function () {
      nodes.travellerCount.value = String(current.travellers);
      renderBudget();
      scheduleDraftSave();
    });
    document.querySelectorAll('[data-day-step]').forEach(function (button) {
      button.addEventListener('click', function () { changeDayCount(current.days.length + Number(button.dataset.dayStep)); });
    });

    COST_ITEMS.forEach(function (item) {
      var input = byId(item.input);
      var basis = byId('cost-basis-' + item.id);
      input.addEventListener('input', function () {
        current.costs[item.id] = input.value === '' ? null : validMoney(input.value);
        current.costMeta[item.id] = current.costs[item.id] === null
          ? { source: 'none', calculator: '', snapshot: null, keptFor: '', appliedAmount: null }
          : { source: 'manual', calculator: '', snapshot: null, keptFor: '', appliedAmount: null };
        renderBudget();
        scheduleDraftSave();
      });
      input.addEventListener('change', function () {
        current.costs[item.id] = input.value === '' ? null : validMoney(input.value);
        if (current.costs[item.id] !== null) input.value = String(current.costs[item.id]);
        current.costMeta[item.id] = current.costs[item.id] === null
          ? { source: 'none', calculator: '', snapshot: null, keptFor: '', appliedAmount: null }
          : { source: 'manual', calculator: '', snapshot: null, keptFor: '', appliedAmount: null };
        renderBudget();
        scheduleDraftSave();
      });
      basis.addEventListener('change', function () {
        current.costBasis[item.id] = basis.value === 'person' ? 'person' : 'shared';
        if (current.costs[item.id] !== null) {
          current.costMeta[item.id] = { source: 'manual', calculator: '', snapshot: null, keptFor: '', appliedAmount: null };
        }
        renderBudget();
        scheduleDraftSave();
      });
    });

    [nodes.stayRooms, nodes.stayNights, nodes.stayRate].forEach(function (input) {
      input.addEventListener('input', function () { syncStayInputs(input === nodes.stayNights); });
      input.addEventListener('change', function () { syncStayInputs(input === nodes.stayNights); });
    });

    [nodes.fuelConsumption, nodes.fuelPrice, nodes.verifiedDistance].forEach(function (input) {
      input.addEventListener('input', function () {
        current.fuel.consumptionLPer100Km = finitePositiveNumber(nodes.fuelConsumption.value, 100);
        current.fuel.pricePerL = finitePositiveNumber(nodes.fuelPrice.value, 10000000);
        current.fuel.roadDistanceKm = finitePositiveNumber(nodes.verifiedDistance.value, 100000);
        updateFuelEstimate();
        renderBudget();
        scheduleDraftSave();
      });
      input.addEventListener('change', function () {
        current.fuel.consumptionLPer100Km = finitePositiveNumber(nodes.fuelConsumption.value, 100);
        current.fuel.pricePerL = finitePositiveNumber(nodes.fuelPrice.value, 10000000);
        current.fuel.roadDistanceKm = finitePositiveNumber(nodes.verifiedDistance.value, 100000);
        if (current.fuel.consumptionLPer100Km !== null) nodes.fuelConsumption.value = String(current.fuel.consumptionLPer100Km);
        if (current.fuel.pricePerL !== null) nodes.fuelPrice.value = String(current.fuel.pricePerL);
        if (current.fuel.roadDistanceKm !== null) nodes.verifiedDistance.value = String(current.fuel.roadDistanceKm);
        updateFuelEstimate();
        renderBudget();
        scheduleDraftSave();
      });
    });
    nodes.applyFuelEstimate.addEventListener('click', applyFuelEstimate);
    nodes.applyStayEstimate.addEventListener('click', applyStayEstimate);
    nodes.applyTicketEstimate.addEventListener('click', applyTicketEstimate);
    nodes.datanlaOffer.addEventListener('change', function () {
      captureDatanlaFormState();
      renderBudget();
      scheduleDraftSave();
    });
    [nodes.datanlaAdultCount, nodes.datanlaChildCount].forEach(function (input) {
      function syncDatanlaInput() {
        captureDatanlaFormState();
        renderBudget();
        scheduleDraftSave();
      }
      input.addEventListener('input', syncDatanlaInput);
      input.addEventListener('change', syncDatanlaInput);
    });
    nodes.datanlaNoDuplicate.addEventListener('change', renderBudget);
    nodes.applyDatanlaEstimate.addEventListener('click', applyDatanlaEstimate);
    nodes.removeDatanlaEstimate.addEventListener('click', removeDatanlaEstimate);
    nodes.datanlaReviewUpdate.addEventListener('click', applyDatanlaEstimate);
    nodes.datanlaReviewKeep.addEventListener('click', keepDatanlaEstimate);
    nodes.datanlaReviewRemove.addEventListener('click', removeDatanlaEstimate);

    document.querySelectorAll('input[name="pace"]').forEach(function (radio) {
      radio.addEventListener('change', function () {
        if (!radio.checked) return;
        current.pace = radio.value;
        clearSuggestionWarnings();
        updatePlanModeUI();
        renderItinerary();
        scheduleDraftSave();
      });
    });
    nodes.interestOptions.addEventListener('change', function () {
      current.interests = Array.prototype.map.call(nodes.interestOptions.querySelectorAll('input:checked'), function (input) { return input.value; });
      updateInterestSourceLabel();
      updatePlanModeUI();
      renderPlaces();
      scheduleDraftSave();
    });
    byId('reload-interests').addEventListener('click', loadSavedInterests);

    nodes.placeSearch.addEventListener('input', renderPlaces);
    var placesDisclosure = byId('places-disclosure');
    var jumpToPlaces = byId('jump-to-places');
    if (placesDisclosure && jumpToPlaces) {
      jumpToPlaces.addEventListener('click', function (event) {
        event.preventDefault();
        placesDisclosure.open = true;
        placesDisclosure.querySelector('summary').focus({ preventScroll: true });
        placesDisclosure.scrollIntoView({ block: 'start', inline: 'nearest' });
      });
    }
    document.querySelectorAll('[data-region-filter]').forEach(function (button) {
      button.addEventListener('click', function () {
        regionFilter = button.dataset.regionFilter;
        document.querySelectorAll('[data-region-filter]').forEach(function (item) {
          var active = item.dataset.regionFilter === regionFilter;
          item.classList.toggle('is-active', active);
          item.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        renderPlaces();
      });
    });
    nodes.favoritesOnly.addEventListener('change', function () { showFavoritesOnly = nodes.favoritesOnly.checked; renderPlaces(); });
    if (nodes.importFavorites) nodes.importFavorites.addEventListener('click', importFavoritesToActiveDay);
    nodes.matchOnly.addEventListener('change', function () { showInterestMatchesOnly = nodes.matchOnly.checked; renderPlaces(); });
    nodes.nearbyAnchor.addEventListener('change', function () {
      proximitySortKey = null;
      renderPlaces();
    });
    nodes.sortNearby.addEventListener('click', sortPlacesByProximity);
    nodes.clearNearbySort.addEventListener('click', clearProximitySort);
    nodes.suggestClusters.addEventListener('click', renderPlaceClusters);
    byId('clear-filters').addEventListener('click', function () {
      nodes.placeSearch.value = '';
      nodes.favoritesOnly.checked = false;
      nodes.matchOnly.checked = false;
      showFavoritesOnly = false;
      showInterestMatchesOnly = false;
      regionFilter = 'all';
      document.querySelectorAll('[data-region-filter]').forEach(function (item) {
        var active = item.dataset.regionFilter === 'all';
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      renderPlaces();
    });
    nodes.placeList.addEventListener('click', function (event) {
      var button = event.target.closest('button[data-action]');
      if (!button || button.disabled) return;
      var key = button.dataset.key;
      if (button.dataset.action === 'add') addPlace(key);
      else if (button.dataset.action === 'favorite') updateSharedFavorite(key);
      else if (button.dataset.action === 'must') togglePriority(key, 'mustVisit', 'skip');
      else if (button.dataset.action === 'skip') togglePriority(key, 'skip', 'mustVisit');
    });

    nodes.dayTabs.addEventListener('click', function (event) {
      var tab = event.target.closest('[data-day-index]');
      if (!tab) return;
      var index = Number(tab.dataset.dayIndex);
      if (!Number.isInteger(index) || index < 0 || index >= current.days.length) return;
      current.activeDay = index;
      renderPlaces();
      renderItinerary();
      scheduleDraftSave();
    });
    byId('add-day').addEventListener('click', function () { changeDayCount(current.days.length + 1); });
    nodes.generateItinerary.addEventListener('click', function () { runItinerarySuggestion(null); });
    nodes.manualPlanMode.addEventListener('click', setManualPlanMode);
    nodes.regenerateDay.addEventListener('click', function () { runItinerarySuggestion(current.activeDay); });
    nodes.replaceStopConfirm.addEventListener('click', confirmReplaceStop);
    nodes.replaceStopCancel.addEventListener('click', function () {
      pendingReplacement = null;
      if (typeof nodes.replaceStopDialog.close === 'function') nodes.replaceStopDialog.close();
      else nodes.replaceStopDialog.removeAttribute('open');
    });
    nodes.replaceStopSelect.addEventListener('change', function () {
      nodes.replaceStopConfirm.disabled = !nodes.replaceStopSelect.value;
      nodes.replaceStopStatus.textContent = nodes.replaceStopSelect.value ? '' : 'Chọn một địa danh để tiếp tục.';
    });
    nodes.dayNote.addEventListener('input', function () {
      current.days[current.activeDay].note = safeString(nodes.dayNote.value, MAX_NOTE);
      scheduleDraftSave();
    });
    nodes.dayLodging.addEventListener('input', function () {
      var day = current.days[current.activeDay];
      day.lodging = safeString(nodes.dayLodging.value, 180).trim();
      nodes.startDayFromLodging.disabled = !day.lodging || !day.stops.length;
      nodes.copyLodgingAllDays.disabled = !day.lodging || current.days.length < 2;
      renderRouteControls();
      updateHotelSearch();
      renderPrintItinerary();
      scheduleDraftSave();
    });
    nodes.lodgingSearchArea.addEventListener('change', function () {
      var day = current.days[current.activeDay];
      day.lodgingSearchKey = nodes.lodgingSearchArea.value;
      updateHotelSearch();
      scheduleDraftSave();
    });
    nodes.copyLodgingAllDays.addEventListener('click', function () {
      var day = current.days[current.activeDay];
      if (!day || !day.lodging.trim()) return;
      var lodging = day.lodging.trim();
      current.days.forEach(function (item) { item.lodging = lodging; });
      renderItinerary();
      scheduleDraftSave();
      showNotice('Đã dùng chỗ nghỉ bạn nhập làm điểm xuất phát cho mọi ngày. Bạn vẫn có thể sửa riêng từng ngày.');
    });
    nodes.startDayFromLodging.addEventListener('click', startDayFromLodging);
    nodes.stopsList.addEventListener('input', function (event) {
      if (event.target.matches('input[data-stop-time]')) {
        var timed = current.days[current.activeDay].stops[Number(event.target.dataset.stopTime)];
        if (timed) {
          timed.time = visitTime(event.target.value);
          scheduleDraftSave();
        }
        return;
      }
      var input = event.target.closest('input[data-stop-note]');
      if (!input) return;
      var index = Number(input.dataset.stopIndex);
      var stop = current.days[current.activeDay].stops[index];
      if (!stop) return;
      stop.note = safeString(input.value, MAX_NOTE);
      scheduleDraftSave();
    });
    nodes.stopsList.addEventListener('click', function (event) {
      var button = event.target.closest('button[data-action]');
      if (!button || button.disabled) return;
      var index = Number(button.dataset.stopIndex);
      if (button.dataset.action === 'move-up') moveStop(current.activeDay, index, -1);
      else if (button.dataset.action === 'move-down') moveStop(current.activeDay, index, 1);
      else if (button.dataset.action === 'toggle-lock') toggleStopLock(current.activeDay, index);
      else if (button.dataset.action === 'replace-stop') openReplaceStop(current.activeDay, index);
      else if (button.dataset.action === 'remove-stop') removeStop(current.activeDay, index);
    });
    nodes.stopsList.addEventListener('keydown', function (event) {
      var handle = event.target.closest('button[data-drag-handle]');
      if (!handle || (event.key !== 'ArrowUp' && event.key !== 'ArrowDown')) return;
      event.preventDefault();
      moveStop(current.activeDay, Number(handle.dataset.stopIndex), event.key === 'ArrowUp' ? -1 : 1);
    });
    nodes.stopsList.addEventListener('dragstart', function (event) {
      var handle = event.target.closest('[data-drag-handle="true"]');
      var card = event.target.closest('.stop-card');
      if (!handle || !card) { event.preventDefault(); return; }
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/plain', card.dataset.stopIndex);
      card.classList.add('is-dragging');
    });
    nodes.stopsList.addEventListener('dragend', function (event) {
      var card = event.target.closest('.stop-card');
      if (card) card.classList.remove('is-dragging');
      nodes.stopsList.querySelectorAll('.is-drop-target').forEach(function (item) { item.classList.remove('is-drop-target'); });
    });
    nodes.stopsList.addEventListener('dragover', function (event) {
      var card = event.target.closest('.stop-card');
      if (!card || !event.dataTransfer) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = 'move';
      nodes.stopsList.querySelectorAll('.is-drop-target').forEach(function (item) { item.classList.remove('is-drop-target'); });
      card.classList.add('is-drop-target');
    });
    nodes.stopsList.addEventListener('drop', function (event) {
      var card = event.target.closest('.stop-card');
      if (!card || !event.dataTransfer) return;
      event.preventDefault();
      var from = Number(event.dataTransfer.getData('text/plain'));
      var to = Number(card.dataset.stopIndex);
      reorderStops(current.activeDay, from, to);
    });

    nodes.routeOrigin.addEventListener('change', renderRouteControls);
    nodes.routeDestination.addEventListener('change', renderRouteControls);
    nodes.routeWaypoints.addEventListener('change', renderRouteControls);
    nodes.measureRoute.addEventListener('click', measureSelectedRoute);
    nodes.suggestRoute.addEventListener('click', suggestStopOrder);
    nodes.applyRouteSuggestion.addEventListener('click', applySuggestedOrder);
    nodes.openRouteMap.addEventListener('click', function () {
      var route = routeSequence();
      if (!route) return;
      if (route.via.length > MAX_GOOGLE_WAYPOINTS) {
        nodes.routeResult.textContent = 'Link Google Maps hỗ trợ tối đa ' + MAX_GOOGLE_WAYPOINTS + ' điểm qua ở cấu hình này. Bỏ bớt điểm trung gian hoặc mở Maps theo từng chặng.';
        return;
      }
      openExternalDirections(buildExternalRouteUrl(route));
      nodes.routeResult.textContent = 'Đã mở Google Maps theo tên bạn chọn. Google Maps có thể dò pin/tuyến khác; Dạo Việt không nhận kết quả về và bạn cần kiểm tra đúng địa điểm.';
    });
    nodes.mapButton.addEventListener('click', toggleMap);

    byId('save-trip').addEventListener('click', saveCurrentTrip);
    nodes.savedTrips.addEventListener('change', function () {
      var exists = savedTrips.some(function (trip) { return trip.id === nodes.savedTrips.value; });
      nodes.openTrip.disabled = !exists;
      nodes.deleteTrip.disabled = !exists;
    });
    nodes.openTrip.addEventListener('click', openSelectedTrip);
    nodes.deleteTrip.addEventListener('click', deleteSelectedTrip);
    byId('new-trip').addEventListener('click', startNewTrip);
    nodes.shareNotes.addEventListener('change', refreshSharePreview);
    byId('share-plan').addEventListener('click', openShareDialog);
    byId('copy-summary').addEventListener('click', copyShareText);
    byId('native-share').addEventListener('click', useNativeShare);
    byId('print-plan').addEventListener('click', function () { renderBudget(); renderPrintItinerary(); window.print(); });
    byId('export-plan').addEventListener('click', downloadJson);
    if (nodes.queueAppendCurrent) nodes.queueAppendCurrent.addEventListener('click', appendQueueToCurrent);
    if (nodes.queueCreateNew) nodes.queueCreateNew.addEventListener('click', createTripFromQueue);
    if (nodes.queueClearAll) nodes.queueClearAll.addEventListener('click', function () {
      if (window.DAO_VIET_TRIP_QUEUE) window.DAO_VIET_TRIP_QUEUE.clear();
      renderQueueImportBanner();
      showNotice('Đã xoá danh sách chọn tạm. Lịch trình và Yêu thích hiện tại vẫn được giữ nguyên.');
    });
    document.addEventListener('dv:trip-queue', renderQueueImportBanner);
    window.addEventListener('storage', function (event) {
      var queueApi = window.DAO_VIET_TRIP_QUEUE;
      if (queueApi && (!event.key || event.key === queueApi.STORAGE_KEY)) renderQueueImportBanner();
      var core = window.DAO_VIET_PERSONALIZATION_CORE;
      if (!core || (event.key && event.key !== core.STORAGE_KEY)) return;
      personalization = readPersonalization();
      renderPlaces();
      updateStorageStatus();
    });
    document.addEventListener('keydown', function (event) {
      if (event.key !== '/' || event.altKey || event.ctrlKey || event.metaKey) return;
      var tag = event.target && event.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || event.target.isContentEditable) return;
      event.preventDefault();
      if (placesDisclosure) placesDisclosure.open = true;
      nodes.placeSearch.focus();
    });
  }

  function init() {
    readSavedWorkspace();
    var handoff = applyPlaceHandoff();
    if (current.interests.length === 0 && personalization.interests.length && !current.id && !current.title) {
      current.interests = personalization.interests.slice();
    }
    renderAll();
    bindEvents();
    if (!workspaceReadable || !workspaceWritable) {
      showNotice('Bản lưu hiện có chưa đọc được. Không ghi đè để tránh mất dữ liệu; phần thay đổi chỉ còn trong trang này.', 'warning');
    } else if (!workspacePersistent) {
      showNotice('Trình duyệt đang chặn lưu cục bộ. Bản nháp chỉ được giữ tạm trong phiên này.', 'warning');
    }
    if (handoff.message) {
      var handoffMessage = handoff.message;
      if (handoff.changed && (!workspaceReadable || !workspaceWritable || !workspacePersistent)) {
        handoffMessage += ' Hãy kiểm tra trạng thái lưu ở đầu trang.';
      }
      showNotice(handoffMessage, handoff.warning ? 'warning' : '');
    }
  }

  init();
}());

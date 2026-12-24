/* Lazy adapters for existing Dạo Việt place data. Add a region here; do not copy its place records. */
(function (window, document) {
  'use strict';

  var INTERESTS = [
    { id: 'thien-nhien', label: 'Thiên nhiên, núi rừng' },
    { id: 'chup-anh', label: 'Cảnh đẹp, chụp ảnh' },
    { id: 'yen-tinh', label: 'Yên tĩnh, thư giãn' },
    { id: 'phieu-luu', label: 'Phiêu lưu, khám phá' },
    { id: 'van-hoa', label: 'Văn hóa, lịch sử' },
    { id: 'am-thuc', label: 'Ẩm thực, đời sống' },
    { id: 'vui-choi', label: 'Vui chơi, giải trí' }
  ];
  var INTEREST_IDS = INTERESTS.map(function (item) { return item.id; });
  var scriptPromises = Object.create(null);
  var loadPromise = null;

  function readDalat() {
    return {
      places: Array.isArray(window.DA_LAT_DETAILS) ? window.DA_LAT_DETAILS : [],
      groups: Array.isArray(window.GROUPS) ? window.GROUPS : []
    };
  }

  function readVungTau() {
    var data = window.DAO_VIET_VUNG_TAU && window.DAO_VIET_VUNG_TAU.VUNG_TAU_DATA;
    return {
      places: data && Array.isArray(data.places) ? data.places : [],
      groups: data && Array.isArray(data.groups) ? data.groups : []
    };
  }

  function dalatImage(place) {
    // Preserve the approved image/credit already used by the site's Dalat cards.
    var slots = [
      { file: 'image', width: 'imageWidth', height: 'imageHeight', alt: 'imageAlt', credit: 'imageCredit' },
      { file: 'secondaryImage', width: 'secondaryImageWidth', height: 'secondaryImageHeight', alt: 'secondaryImageAlt', credit: 'secondaryImageCredit' },
      { file: 'secondaryImage2', width: 'secondaryImageWidth2', height: 'secondaryImageHeight2', alt: 'secondaryImageAlt2', credit: 'secondaryImageCredit2' }
    ];
    for (var i = 0; i < slots.length; i++) {
      var slot = slots[i];
      var credit = place && place[slot.credit];
      if (!place || !place[slot.file] || !credit || !credit.author || !credit.sourceUrl || !credit.license) continue;
      return {
        file: place[slot.file], width: place[slot.width] || 1400, height: place[slot.height] || 1050,
        alt: place[slot.alt] || place.name,
        author: credit.author, title: credit.workTitle || place.name,
        sourceUrl: credit.sourceUrl, license: credit.license, licenseUrl: credit.licenseUrl || ''
      };
    }
    return null;
  }

  function vungTauImage(place) {
    var media = place && Array.isArray(place.media) ? place.media : [];
    var primary = media.find(function (item) { return item.role === 'primary' && item.rightsStatus === 'approved'; });
    if (!primary || !primary.file || !primary.author || !primary.sourceUrl || !primary.license) return null;
    return {
      file: primary.file, width: primary.width, height: primary.height,
      alt: primary.alt || place.name,
      author: primary.author, title: primary.workTitle || place.name,
      sourceUrl: primary.sourceUrl, license: primary.license, licenseUrl: primary.licenseUrl || ''
    };
  }

  function dalatPhotoReference(place) {
    var ref = place && place.photoReference;
    if (!ref || typeof ref.url !== 'string' || ref.url.indexOf('https://') !== 0) return null;
    return { title: ref.title || place.name, publisher: ref.publisher || '', url: ref.url, note: ref.note || '' };
  }

  function vungTauPhotoReference(place) {
    var data = window.DAO_VIET_VUNG_TAU && window.DAO_VIET_VUNG_TAU.VUNG_TAU_DATA;
    if (!place || !place.photoReferenceId || !data || !Array.isArray(data.sources)) return null;
    var source = data.sources.find(function (item) { return item.id === place.photoReferenceId; });
    if (!source || typeof source.url !== 'string' || source.url.indexOf('https://') !== 0) return null;
    return { title: source.title || place.name, publisher: source.publisher || '', url: source.url };
  }

  var REGIONS = [
    {
      id: 'dalat', name: 'Đà Lạt',
      lead: 'Đồi chè, hồ giữa phố, ga tàu cổ và những rặng thông.',
      pageUrl: 'dalat.html', threeDUrl: 'dalat-3d.html', detailPage: 'dia-danh/dalat/',
      preferredPlaceId: 'xuanhuong', dataSrc: 'data/dalat.js?v=20261221-longdinh1',
      readData: readDalat,
      getGroupCount: function (data) { return data.groups.length; },
      getCardImage: dalatImage,
      getPhotoReference: dalatPhotoReference,
      getHomeImage: function (places, preferredId) {
        // Keep the existing overview's credited secondary-image preference.
        var slots = [
          { f: 'secondaryImage2', w: 'secondaryImageWidth2', h: 'secondaryImageHeight2', a: 'secondaryImageAlt2', c: 'secondaryImageCredit2' },
          { f: 'secondaryImage', w: 'secondaryImageWidth', h: 'secondaryImageHeight', a: 'secondaryImageAlt', c: 'secondaryImageCredit' },
          { f: 'image', w: 'imageWidth', h: 'imageHeight', a: 'imageAlt', c: 'imageCredit' }
        ];
        var ordered = places.filter(function (place) { return place.id === preferredId; })
          .concat(places.filter(function (place) { return place.id !== preferredId; }));
        for (var i = 0; i < ordered.length; i++) {
          for (var j = 0; j < slots.length; j++) {
            var place = ordered[i], slot = slots[j], credit = place[slot.c];
            if (place[slot.f] && credit && credit.author && credit.sourceUrl && credit.license) {
              return {
                file: place[slot.f], width: place[slot.w] || 1400, height: place[slot.h] || 1050,
                alt: place[slot.a] || place.name, placeName: place.name,
                credit: {
                  author: credit.author, title: credit.workTitle || place.name, source: credit.sourceUrl,
                  license: credit.license, licenseUrl: credit.licenseUrl || '', edit: 'Ảnh đã tối ưu kích thước.'
                }
              };
            }
          }
        }
        return null;
      }
    },
    {
      id: 'vung-tau', name: 'Vũng Tàu',
      lead: 'Biển, mũi đá và di tích, từ Bãi Sau đến Đình Thắng Tam.',
      pageUrl: 'vung-tau.html', detailPage: 'dia-danh/vung-tau/',
      preferredPlaceId: 'mui-nghinh-phong', dataSrc: 'data/vung-tau.js?v=20261221-longdinh1',
      readData: readVungTau,
      getGroupCount: function (data) {
        return data.groups.filter(function (group) {
          return data.places.some(function (place) { return (place.groupIds || []).indexOf(group.id) !== -1; });
        }).length;
      },
      getCardImage: vungTauImage,
      getPhotoReference: vungTauPhotoReference,
      getHomeImage: function (places, preferredId) {
        var place = places.find(function (item) { return item.id === preferredId; });
        var image = vungTauImage(place);
        if (!image) return null;
        return {
          file: image.file, width: image.width, height: image.height, alt: image.alt, placeName: place.name,
          credit: {
            author: image.author, title: image.title, source: image.sourceUrl,
            license: image.license, licenseUrl: image.licenseUrl,
            edit: 'Ảnh đã tối ưu kích thước.'
          }
        };
      }
    },
    {
      id: 'ha-giang', name: 'Hà Giang',
      lead: 'Đèo Mã Pí Lèng, hẻm Tu Sản, cột cờ Lũng Cú, phố cổ Đồng Văn và ruộng bậc thang.',
      pageUrl: 'ha-giang.html', detailPage: 'dia-danh/ha-giang/',
      preferredPlaceId: 'deo-ma-pi-leng', dataSrc: 'data/ha-giang.js?v=20261221-r4',
      readData: function () {
        var data = window.DAO_VIET_HA_GIANG && window.DAO_VIET_HA_GIANG.HA_GIANG_DATA;
        return { places: data && Array.isArray(data.places) ? data.places : [], groups: data && Array.isArray(data.groups) ? data.groups : [] };
      },
      getGroupCount: function (data) { return data.groups.length; },
      getCardImage: vungTauImage,
      getPhotoReference: function () { return null; },
      getHomeImage: function (places, preferredId) {
        var place = places.find(function (item) { return item.id === preferredId; }) || places[0];
        var image = vungTauImage(place);
        if (!image) return null;
        return { file: image.file, width: image.width, height: image.height, alt: image.alt, placeName: place.name, credit: { author: image.author, title: image.title, source: image.sourceUrl, license: image.license, licenseUrl: image.licenseUrl, edit: 'Ảnh đã tối ưu kích thước.' } };
      }
    },
    {
      id: 'phan-thiet', name: 'Phan Thiết',
      lead: 'Biển gió Mũi Né, Bàu Trắng, đồi cát bay, Suối Tiên, làng chài và tháp Pô Sah Inư.',
      pageUrl: 'phan-thiet.html', detailPage: 'dia-danh/phan-thiet/',
      preferredPlaceId: 'bau-trang', dataSrc: 'data/phan-thiet.js?v=20261221-r4',
      readData: function () {
        var data = window.DAO_VIET_PHAN_THIET && window.DAO_VIET_PHAN_THIET.PHAN_THIET_DATA;
        return { places: data && Array.isArray(data.places) ? data.places : [], groups: data && Array.isArray(data.groups) ? data.groups : [] };
      },
      getGroupCount: function (data) { return data.groups.length; },
      getCardImage: vungTauImage,
      getPhotoReference: function () { return null; },
      getHomeImage: function (places, preferredId) {
        var place = places.find(function (item) { return item.id === preferredId; }) || places[0];
        var image = vungTauImage(place);
        if (!image) return null;
        return { file: image.file, width: image.width, height: image.height, alt: image.alt, placeName: place.name, credit: { author: image.author, title: image.title, source: image.sourceUrl, license: image.license, licenseUrl: image.licenseUrl, edit: 'Ảnh đã tối ưu kích thước.' } };
      }
    }
  ];

  function hasRegionData(region) {
    var data = region.readData();
    return data.places.length > 0 && data.groups.length > 0;
  }

  function isReady() {
    return REGIONS.every(hasRegionData);
  }

  function loadScript(region) {
    if (hasRegionData(region)) return Promise.resolve();
    if (scriptPromises[region.id]) return scriptPromises[region.id];
    scriptPromises[region.id] = new Promise(function (resolve, reject) {
      var script = document.createElement('script');
      script.src = region.dataSrc;
      script.async = true;
      script.setAttribute('data-dv-catalog-script', region.id);
      script.onload = function () {
        if (hasRegionData(region)) resolve();
        else reject(new Error('Tệp dữ liệu ' + region.id + ' không có cấu trúc mong đợi.'));
      };
      script.onerror = function () {
        script.remove();
        delete scriptPromises[region.id];
        reject(new Error('Không tải được dữ liệu ' + region.id + '.'));
      };
      document.head.appendChild(script);
    }).catch(function (error) {
      delete scriptPromises[region.id];
      throw error;
    });
    return scriptPromises[region.id];
  }

  function load() {
    if (isReady()) return Promise.resolve(api);
    if (loadPromise) return loadPromise;
    loadPromise = Promise.all(REGIONS.map(loadScript)).then(function () {
      if (!isReady()) throw new Error('Dữ liệu địa danh chưa sẵn sàng.');
      document.dispatchEvent(new CustomEvent('dao-viet:catalog-ready'));
      return api;
    }).catch(function (error) {
      loadPromise = null;
      document.dispatchEvent(new CustomEvent('dao-viet:catalog-error', { detail: { message: error.message } }));
      throw error;
    });
    return loadPromise;
  }

  function normalizePlace(region, place) {
    var image = region.getCardImage(place);
    return {
      key: region.id + ':' + place.id,
      id: place.id,
      regionId: region.id,
      regionName: region.name,
      name: place.name,
      interests: Array.isArray(place.interests) ? place.interests.filter(function (id) { return INTEREST_IDS.indexOf(id) !== -1; }) : [],
      recommendationReason: typeof place.recommendationReason === 'string' ? place.recommendationReason.trim() : '',
      image: image,
      photoReference: region.getPhotoReference ? region.getPhotoReference(place) : null,
      detailUrl: region.detailPage + encodeURIComponent(place.id) + '.html'
    };
  }

  function getPlaces() {
    var records = [];
    REGIONS.forEach(function (region) {
      region.readData().places.forEach(function (place) { records.push(normalizePlace(region, place)); });
    });
    return records;
  }

  function getPlace(regionId, placeId) {
    var region = REGIONS.find(function (item) { return item.id === regionId; });
    if (!region) return null;
    var place = region.readData().places.find(function (item) { return item.id === placeId; });
    return place ? normalizePlace(region, place) : null;
  }

  function getRegionSummaries() {
    return REGIONS.map(function (region) {
      var data = region.readData();
      return {
        region: region,
        count: data.places.length,
        groups: region.getGroupCount(data),
        image: region.getHomeImage(data.places, region.preferredPlaceId)
      };
    });
  }

  var api = {
    interests: INTERESTS,
    regions: REGIONS,
    regionIds: REGIONS.map(function (region) { return region.id; }),
    isReady: isReady,
    load: load,
    getPlaces: getPlaces,
    getPlace: getPlace,
    getRegionSummaries: getRegionSummaries
  };
  window.DAO_VIET_HOME_CATALOG = api;
}(window, document));

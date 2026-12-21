/* Nhãn cho bản thử Panorama V6 — 5 ngôn ngữ (vi, en, ja, ko, zh-Hans).
 *
 * Chỉ dịch nhãn giao diện; tên địa danh, tác giả và giấy phép ảnh giữ nguyên
 * như ghi công gốc. Ngôn ngữ lấy từ ?lang= (mặc định vi).
 */
(function () {
  'use strict';
  var strings = {
    vi: {
      back: 'Về Vũng Tàu',
      eyebrow: 'Bản đồ ảnh · Phố biển',
      gesture: 'Vuốt ngang để đổi điểm · kéo để xem · chụm hai ngón để phóng to.',
      badge: 'Bản thử · chưa phát hành',
      assetNoteV6: 'Panorama hai bờ chưa xác minh được quyền tái sử dụng nên không phát hành.',
      assetNoteLaodong: 'Ảnh thử 16:9 (Ảnh: Sở Du lịch, báo Lao Động) — mới đối chiếu 2 neo, chưa có giấy phép tái sử dụng nên không phát hành.',
      assetNoteStandin: 'Ảnh tạm 2 neo (Bãi Sau, Hòn Bà) — không phải Panorama V6 hoàn chỉnh. Ảnh V6 chưa có quyền phát hành.',
      detail: 'Xem chi tiết',
      planner: 'Thêm vào lịch trình',
      prev: 'Điểm trước',
      next: 'Điểm sau',
      catalog: 'Mở danh mục 14 địa danh Vũng Tàu',
      footerNote: 'Ảnh toàn cảnh dùng để khám phá, không dùng để chỉ đường. Neo trên ảnh không phải cổng hay lối vào.',
      zoomOut: 'Thu nhỏ ảnh',
      zoomIn: 'Phóng to ảnh',
      reset: 'Về toàn cảnh',
      counter: '{n}/{total}',
      status: '{anchored}/{total} điểm có neo trên ảnh',
      statusNoImage: 'Chưa có ảnh toàn cảnh',
      noAnchors: 'Ảnh đã nạp nhưng chưa đối chiếu neo nào trên ảnh này. Mở danh mục 14 địa danh để xem các điểm.',
      announce: '{name}. Điểm {n} trên {total} có neo trên ảnh.',
      overview: 'Đã trở về toàn cảnh.'
    },
    en: {
      back: 'Back to Vung Tau',
      eyebrow: 'Photo map · Seaside town',
      gesture: 'Swipe sideways to change stop · drag to look around · pinch to zoom.',
      badge: 'Preview · not published',
      assetNoteV6: 'The two-bay panorama has no verified reuse rights, so it is not published.',
      assetNoteLaodong: 'Test 16:9 photo (Photo: Department of Tourism, Lao Dong) — only 2 anchors verified, no reuse licence, so not published.',
      assetNoteStandin: 'Temporary 2-anchor photo (Back Beach, Hon Ba) — not the finished V6 panorama. The V6 photo is not cleared.',
      detail: 'See details',
      planner: 'Add to itinerary',
      prev: 'Previous stop',
      next: 'Next stop',
      catalog: 'Open the 14 Vung Tau places',
      footerNote: 'The panorama is for exploring, not for navigation. Anchors are not entrances.',
      zoomOut: 'Zoom out',
      zoomIn: 'Zoom in',
      reset: 'Reset view',
      counter: '{n}/{total}',
      status: '{anchored}/{total} stops anchored on the photo',
      statusNoImage: 'No panorama photo yet',
      noAnchors: 'The photo loaded, but no anchor is verified on it yet. Open the 14-place catalogue.',
      announce: '{name}. Stop {n} of {total} anchored on the photo.',
      overview: 'Back to the full view.'
    },
    ja: {
      back: 'ブンタウに戻る',
      eyebrow: '写真マップ · 海辺の町',
      gesture: '横にスワイプで地点移動 · ドラッグで表示 · ピンチで拡大。',
      badge: '試作版 · 未公開',
      assetNoteV6: '両湾のパノラマは再利用権が未確認のため公開していません。',
      assetNoteLaodong: '16:9 の試用写真（写真：観光局、ラオドン紙）— 基準点は2か所のみ確認。再利用許諾がないため未公開です。',
      assetNoteStandin: '暫定版は2地点（バックビーチ、ホンバー）のみ — V6 の完成版ではありません。V6 写真は公開許諾が未確認です。',
      detail: '詳細を見る',
      planner: '旅程に追加',
      prev: '前の地点',
      next: '次の地点',
      catalog: 'ブンタウの14地点を開く',
      footerNote: 'パノラマは鑑賞用で、道案内には使えません。アンカーは入口ではありません。',
      zoomOut: '縮小',
      zoomIn: '拡大',
      reset: '全体表示',
      counter: '{n}/{total}',
      status: '写真上に {anchored}/{total} 地点のアンカー',
      statusNoImage: 'パノラマ写真がありません',
      noAnchors: '写真は読み込まれましたが、まだ基準点を確認していません。14地点の一覧を開いてください。',
      announce: '{name}。写真上の {total} 地点中 {n} 番目です。',
      overview: '全体表示に戻りました。'
    },
    ko: {
      back: '붕따우로 돌아가기',
      eyebrow: '사진 지도 · 바닷가 도시',
      gesture: '옆으로 밀어 지점 이동 · 끌어서 보기 · 두 손가락으로 확대.',
      badge: '시험판 · 미공개',
      assetNoteV6: '두 해변 파노라마는 재사용 권리가 확인되지 않아 공개하지 않았습니다.',
      assetNoteLaodong: '16:9 시험 사진(사진: 관광국, 라오동 신문) — 기준점 2곳만 확인했고 재사용 허가가 없어 공개하지 않았습니다.',
      assetNoteStandin: '임시 사진은 기준점 2곳(백비치, 혼바)뿐 — 완성된 V6 파노라마가 아닙니다. V6 사진은 공개 허가가 확인되지 않았습니다.',
      detail: '자세히 보기',
      planner: '일정에 추가',
      prev: '이전 지점',
      next: '다음 지점',
      catalog: '붕따우 14곳 열기',
      footerNote: '파노라마는 둘러보기용이며 길 안내에 쓸 수 없습니다. 기준점은 입구가 아닙니다.',
      zoomOut: '축소',
      zoomIn: '확대',
      reset: '전체 보기',
      counter: '{n}/{total}',
      status: '사진에 기준점이 있는 곳 {anchored}/{total}',
      statusNoImage: '파노라마 사진이 없습니다',
      noAnchors: '사진은 로드되었지만 아직 기준점을 확인하지 않았습니다. 14곳 목록을 열어 보세요.',
      announce: '{name}. 사진에 기준점이 있는 {total}곳 중 {n}번째입니다.',
      overview: '전체 보기로 돌아왔습니다.'
    },
    'zh-Hans': {
      back: '返回头顿',
      eyebrow: '影像地图 · 海滨小城',
      gesture: '左右滑动切换地点 · 拖动查看 · 双指缩放。',
      badge: '试版 · 未发布',
      assetNoteV6: '双湾全景的复用授权尚未核实，因此不发布。',
      assetNoteLaodong: '16:9 试用照片（摄影：旅游局，劳动报）— 仅核对 2 个锚点，尚无复用授权，因此不发布。',
      assetNoteStandin: '临时照片仅有 2 个锚点（后滩、Hòn Bà）— 并非完整的 V6 全景。V6 照片尚未获得发布授权。',
      detail: '查看详情',
      planner: '加入行程',
      prev: '上一个地点',
      next: '下一个地点',
      catalog: '打开头顿 14 个地点',
      footerNote: '全景仅用于浏览，不能用于导航。锚点不是入口。',
      zoomOut: '缩小',
      zoomIn: '放大',
      reset: '全图',
      counter: '{n}/{total}',
      status: '照片上已定位 {anchored}/{total} 个地点',
      statusNoImage: '还没有全景照片',
      noAnchors: '照片已加载，但尚未核对任何锚点。请打开 14 个地点列表。',
      announce: '{name}。照片上已定位的 {total} 个地点中的第 {n} 个。',
      overview: '已回到全图。'
    }
  };

  var requested = new URLSearchParams(location.search).get('lang') || 'vi';
  var lang = Object.keys(strings).find(function (key) {
    return key.toLowerCase() === requested.toLowerCase();
  }) || 'vi';

  function t(key, vars) {
    var text = (strings[lang] && strings[lang][key]) || strings.vi[key] || '';
    if (!vars) return text;
    return text.replace(/\{(\w+)\}/g, function (_, name) {
      return Object.prototype.hasOwnProperty.call(vars, name) ? String(vars[name]) : '{' + name + '}';
    });
  }

  function apply(root) {
    var scope = root || document;
    Array.prototype.forEach.call(scope.querySelectorAll('[data-i18n]'), function (node) {
      node.textContent = t(node.dataset.i18n);
    });
    Array.prototype.forEach.call(scope.querySelectorAll('[data-i18n-label]'), function (node) {
      var text = t(node.dataset.i18nLabel);
      node.setAttribute('aria-label', text);
      if (node.title) node.title = text;
    });
  }

  window.DAO_VIET_PREVIEW_I18N = { lang: lang, t: t, apply: apply };
})();

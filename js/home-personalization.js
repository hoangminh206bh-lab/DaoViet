/* Homepage preferences and favorites. State stays in localStorage (or page memory if blocked). */
(function () {
  'use strict';

  var catalog = window.DAO_VIET_HOME_CATALOG;
  var core = window.DAO_VIET_PERSONALIZATION_CORE;
  var root = document.getElementById('goi-y');
  if (!root || !catalog || !core) return;

  var form = document.getElementById('personalization-form');
  var choicesRoot = document.getElementById('interest-choices');
  var regionSelect = document.getElementById('region-filter');
  var saveStatus = document.getElementById('personalization-save-status');
  var formMessage = document.getElementById('personalization-form-message');
  var resultsPanel = document.getElementById('personalization-results');
  var resultsHeading = document.getElementById('results-title');
  var resultsMessage = document.getElementById('results-message');
  var resultsGrid = document.getElementById('recommendation-grid');
  var resultsDirty = document.getElementById('results-dirty-note');
  var favoritesPanel = document.getElementById('favorites-panel');
  var favoritesHeading = document.getElementById('favorites-title');
  var favoritesGrid = document.getElementById('favorite-grid');
  var favoriteCount = document.getElementById('favorite-count');
  var homeFavoriteCount = document.getElementById('home-favorite-count');
  var favoritesNavLink = document.getElementById('nav-favorites-link');
  var homeHeader = document.getElementById('home-header');
  var mainNavigation = document.getElementById('main-navigation');
  var menuToggle = document.getElementById('mobile-menu-toggle');
  var view = 'form';
  var lastNonFavoritesView = 'form';
  var lastSubmitted = null;
  var lastResults = null;
  var resultsLoading = false;
  var favoritesLoading = false;
  var validPlaceKeys = null;
  var regionIds = catalog.regionIds.slice();
  var storageOptions = { regionIds: regionIds };
  var favoritesApi = window.DAO_VIET_FAVORITES;
  var store = core.getSharedStorage();
  var rawStoredState = store.read(core.STORAGE_KEY);
  var state = core.sanitizeState(rawStoredState, storageOptions);
  var pendingReturnFocus = null;
  var HISTORY_KEY = core.HISTORY_VIEW_KEY;

  function optionsWithAllowlist() {
    return validPlaceKeys ? { regionIds: regionIds, placeKeys: validPlaceKeys } : storageOptions;
  }

  function normalizeState() {
    state = core.sanitizeState(state, optionsWithAllowlist());
  }

  function historySelectionFor(viewName, existingSnapshot) {
    if (viewName === 'results') return lastSubmitted || existingSnapshot || snapshot();
    if (viewName === 'favorites') {
      return existingSnapshot || (lastNonFavoritesView === 'results' && lastSubmitted) || snapshot();
    }
    return snapshot();
  }

  function makeCurrentHistoryEntry(viewName, selection, returnFocus, returnView) {
    var entry = core.makeHistoryEntry(window.history && window.history.state, viewName, selection, regionIds, returnView);
    return returnFocus ? core.setHistoryReturnFocus(entry, returnFocus, regionIds) : entry;
  }

  function replaceCurrentHistoryEntry(returnFocus) {
    if (!window.history || typeof window.history.replaceState !== 'function') return;
    var previous = core.readHistoryEntry(window.history.state, regionIds);
    var selection = historySelectionFor(view, previous.snapshot);
    var entry = makeCurrentHistoryEntry(view, selection, returnFocus || null, previous.returnView);
    window.history.replaceState(entry, '', window.location.href);
  }

  function updateCurrentHistoryEntry() {
    replaceCurrentHistoryEntry(null);
  }

  function rememberReturnFocus(focus) {
    replaceCurrentHistoryEntry(focus);
  }

  function isDefaultState() {
    return state.selectedInterests.length === 0 && state.region === 'all' && state.favorites.length === 0;
  }

  function persistState(message) {
    normalizeState();
    var hasSavedState = !isDefaultState();
    if (!hasSavedState) store.remove(core.STORAGE_KEY);
    else store.write(core.STORAGE_KEY, core.serializeState(state, optionsWithAllowlist()));
    updateSaveStatus(message || '', hasSavedState);
    syncControls();
    updateCurrentHistoryEntry();
  }

  function updateSaveStatus(prefix, hasSavedState) {
    if (!saveStatus) return;
    var message;
    if (store.isPersistent()) {
      message = hasSavedState ? 'Đã lưu trên trình duyệt này.' : 'Lựa chọn sẽ được lưu trên trình duyệt này khi bạn thay đổi.';
    } else {
      message = hasSavedState
        ? 'Trình duyệt đang chặn lưu trữ; lựa chọn chỉ được giữ tạm trong phiên này.'
        : 'Trình duyệt đang chặn lưu trữ; thay đổi chỉ được giữ tạm trong phiên này.';
    }
    // Hai nút chữ riêng để bộ dịch giao diện dịch được từng câu ("Đã khôi phục
    // lựa chọn." + "Đã lưu trên trình duyệt này.") thay vì một câu ghép không có trong từ điển.
    saveStatus.replaceChildren();
    if (prefix) saveStatus.appendChild(document.createTextNode(prefix + ' '));
    saveStatus.appendChild(document.createTextNode(message));
  }

  function buildControls() {
    choicesRoot.replaceChildren();
    regionSelect.replaceChildren();
    catalog.interests.forEach(function (interest) {
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'interest-chip';
      button.textContent = interest.label;
      button.dataset.interestId = interest.id;
      button.setAttribute('aria-pressed', 'false');
      button.addEventListener('click', function () {
        var selected = state.selectedInterests.slice();
        var index = selected.indexOf(interest.id);
        if (index === -1) selected.push(interest.id);
        else selected.splice(index, 1);
        state.selectedInterests = selected;
        if (formMessage) formMessage.textContent = '';
        persistState();
        updateDirtyMessage();
      });
      choicesRoot.appendChild(button);
    });

    var all = document.createElement('option');
    all.value = 'all';
    all.textContent = 'Tất cả vùng đất';
    regionSelect.appendChild(all);
    catalog.regions.forEach(function (region) {
      var option = document.createElement('option');
      option.value = region.id;
      option.textContent = region.name;
      regionSelect.appendChild(option);
    });
  }

  function syncControls() {
    if (!root) return;
    Array.prototype.forEach.call(choicesRoot.querySelectorAll('[data-interest-id]'), function (button) {
      var selected = state.selectedInterests.indexOf(button.dataset.interestId) !== -1;
      button.setAttribute('aria-pressed', selected ? 'true' : 'false');
      button.classList.toggle('is-selected', selected);
    });
    regionSelect.value = state.region;
    var count = state.favorites.length ? ' (' + state.favorites.length + ')' : '';
    favoriteCount.textContent = count;
    if (homeFavoriteCount) homeFavoriteCount.textContent = String(state.favorites.length);
    if (favoritesApi && typeof favoritesApi.refresh === 'function') favoritesApi.refresh(state);
  }

  function selectedLabels(ids) {
    return catalog.interests.filter(function (item) { return ids.indexOf(item.id) !== -1; }).map(function (item) { return item.label; });
  }

  function regionName(id) {
    if (id === 'all') return 'Tất cả vùng đất';
    var region = catalog.regions.find(function (item) { return item.id === id; });
    return region ? region.name : id;
  }

  function snapshot() {
    return {
      selectedInterests: core.INTEREST_IDS.filter(function (id) { return state.selectedInterests.indexOf(id) !== -1; }),
      region: state.region
    };
  }

  function snapshotMatches(left, right) {
    return Boolean(left && right && left.region === right.region &&
      left.selectedInterests.length === right.selectedInterests.length &&
      left.selectedInterests.every(function (id, index) { return id === right.selectedInterests[index]; }));
  }

  function updateDirtyMessage() {
    if (!resultsDirty) return;
    var dirty = view === 'results' && lastSubmitted && !snapshotMatches(snapshot(), lastSubmitted);
    resultsDirty.hidden = !dirty;
  }

  function addExternalLink(parent, label, url) {
    if (!url) {
      parent.appendChild(document.createTextNode(label));
      return;
    }
    var link = document.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = label;
    parent.appendChild(link);
  }

  function markDetailLink(link, place, target) {
    link.dataset.personalizationFocus = target;
    link.addEventListener('click', function () {
      rememberReturnFocus({ placeKey: place.key, target: target });
    });
    return link;
  }

  /* Địa danh chưa có tệp ảnh đủ quyền: thay khung ảnh bằng liên kết tới bài ảnh gốc,
     vẫn giữ dòng ghi nguồn để người đọc biết ảnh đến từ đâu. */
  function makeReferenceFigure(place) {
    var ref = place.photoReference;
    if (!ref || typeof ref.url !== 'string' || ref.url.indexOf('https://') !== 0) return null;
    var figure = document.createElement('figure');
    figure.className = 'personal-card-figure personal-card-figure-reference';
    var link = document.createElement('a');
    link.className = 'personal-card-image-link personal-card-image-link-reference';
    link.href = ref.url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = 'Xem ảnh tại nguồn ↗';
    figure.appendChild(link);
    var caption = document.createElement('figcaption');
    caption.appendChild(document.createTextNode('Ảnh: '));
    addExternalLink(caption, ref.publisher || ref.title || 'Nguồn ảnh', ref.url);
    figure.appendChild(caption);
    return figure;
  }

  function makeImageFigure(place) {
    if (!place.image || !place.image.file) return makeReferenceFigure(place);
    var figure = document.createElement('figure');
    figure.className = 'personal-card-figure';
    var imageLink = document.createElement('a');
    imageLink.className = 'personal-card-image-link';
    imageLink.href = place.detailUrl;
    markDetailLink(imageLink, place, 'image');
    imageLink.setAttribute('aria-label', 'Xem chi tiết ' + place.name + ' · ' + place.regionName);
    var image = document.createElement('img');
    image.src = place.image.file;
    image.alt = place.image.alt || place.name;
    if (place.image.width) image.width = place.image.width;
    if (place.image.height) image.height = place.image.height;
    image.loading = 'lazy';
    image.decoding = 'async';
    imageLink.appendChild(image);
    figure.appendChild(imageLink);

    var caption = document.createElement('figcaption');
    caption.appendChild(document.createTextNode('Ảnh: '));
    addExternalLink(caption, place.image.author || 'Nguồn ảnh', place.image.sourceUrl);
    if (place.image.license) {
      caption.appendChild(document.createTextNode(' · '));
      addExternalLink(caption, place.image.license, place.image.licenseUrl);
    }
    figure.appendChild(caption);
    return figure;
  }

  function makePlaceCard(place, showMatches) {
    var card = document.createElement('article');
    card.className = 'personal-card';
    card.dataset.placeKey = place.key;
    var figure = makeImageFigure(place);
    if (figure) card.appendChild(figure);

    var body = document.createElement('div');
    body.className = 'personal-card-body';
    var region = document.createElement('p');
    region.className = 'personal-card-region';
    region.textContent = place.regionName;
    body.appendChild(region);

    var title = document.createElement('h4');
    var titleLink = document.createElement('a');
    titleLink.href = place.detailUrl;
    markDetailLink(titleLink, place, 'title');
    titleLink.textContent = place.name;
    title.appendChild(titleLink);
    body.appendChild(title);

    if (showMatches) {
      var matches = document.createElement('div');
      matches.className = 'personal-card-matches';
      var matchTitle = document.createElement('p');
      matchTitle.className = 'personal-card-match-title';
      matchTitle.textContent = 'Sở thích khớp (' + place.matchedCount + ')';
      matches.appendChild(matchTitle);
      var tags = document.createElement('ul');
      tags.className = 'personal-match-tags';
      place.matchedInterests.forEach(function (id) {
        var label = catalog.interests.find(function (item) { return item.id === id; });
        if (!label) return;
        var tag = document.createElement('li');
        tag.textContent = label.label;
        tags.appendChild(tag);
      });
      matches.appendChild(tags);
      body.appendChild(matches);
    }

    var reason = document.createElement('p');
    reason.className = 'personal-card-reason';
    reason.textContent = place.recommendationReason || 'Điểm dừng được gắn với những sở thích bạn đã chọn.';
    body.appendChild(reason);

    var actions = document.createElement('div');
    actions.className = 'personal-card-actions';
    var details = document.createElement('a');
    details.className = 'personal-action-link';
    details.href = place.detailUrl;
    markDetailLink(details, place, 'details');
    details.textContent = 'Xem địa danh';
    actions.appendChild(details);

    var planner = document.createElement('a');
    planner.className = 'personal-action-link personal-plan';
    planner.href = 'lap-ke-hoach.html?add=' + encodeURIComponent(place.key);
    planner.textContent = 'Thêm vào lịch';
    actions.appendChild(planner);

    var favorite = favoritesApi.createButton({ regionId: place.regionId, placeId: place.id, name: place.name }, 'personal-favorite-button');
    actions.appendChild(favorite);
    if (window.DAO_VIET_TRIP_QUEUE && typeof window.DAO_VIET_TRIP_QUEUE.createButton === 'function') {
      var tripBtn = window.DAO_VIET_TRIP_QUEUE.createButton({
        regionId: place.regionId,
        placeId: place.id,
        name: place.name,
        image: place.image && place.image.file ? place.image.file : ''
      }, 'personal-trip-add');
      if (tripBtn) actions.appendChild(tripBtn);
    }
    body.appendChild(actions);
    card.appendChild(body);
    return card;
  }

  function setMessage(message, retry) {
    resultsMessage.replaceChildren(document.createTextNode(message));
    if (retry) {
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'personal-retry-button';
      button.textContent = 'Thử tải lại';
      button.addEventListener('click', function () {
        lastResults = null;
        resultsLoading = false;
        loadResults();
      });
      resultsMessage.appendChild(document.createTextNode(' '));
      resultsMessage.appendChild(button);
    }
  }

  function showEmptyNoSelection() {
    setMessage('Chưa chọn sở thích. Hãy chọn một hoặc nhiều mục rồi xem gợi ý; yêu thích đã lưu vẫn được giữ riêng.');
    resultsGrid.replaceChildren();
  }

  function renderResults() {
    resultsGrid.replaceChildren();
    updateDirtyMessage();
    if (!lastSubmitted || !lastSubmitted.selectedInterests.length) {
      showEmptyNoSelection();
      restorePendingReturnFocus(true);
      return;
    }
    if (!lastResults) return;
    if (!lastResults.length) {
      var labels = selectedLabels(lastSubmitted.selectedInterests);
      setMessage('Chưa có địa danh nào trong ' + regionName(lastSubmitted.region) + ' được gắn với ' + labels.join(', ') + '. Thử đổi vùng đất hoặc chỉnh sở thích.');
      restorePendingReturnFocus(true);
      return;
    }
    setMessage(lastResults.length + ' địa danh có ít nhất một sở thích được chọn. Những nơi hợp với nhiều sở thích hơn được gợi ý trước.');
    renderResultCards();
    restorePendingReturnFocus(true);
  }

  /* Hai tầng gợi ý: khớp đủ mọi sở thích đã chọn đứng trước, khớp một phần sau.
   * Khi không có điểm khớp đủ, vẫn giới hạn các gợi ý khớp một phần. */
  var PARTIAL_PREVIEW = 6;
  var partialExpanded = false;

  function tieredPlacement() {
    var groups = core.groupByMatchTier(lastResults || [], (lastSubmitted && lastSubmitted.selectedInterests) || []);
    var useTiers = groups.selectedCount > 1 && groups.partial.length > 0;
    return { groups: groups, useTiers: useTiers };
  }

  function fullWidthNote(text, className) {
    var note = document.createElement('p');
    note.className = className;
    note.textContent = text;
    return note;
  }

  function renderResultCards() {
    var placement = tieredPlacement();
    partialExpanded = false;
    if (!placement.useTiers) {
      resultsGrid.replaceChildren.apply(resultsGrid, lastResults.map(function (place) { return makePlaceCard(place, true); }));
      return;
    }
    var groups = placement.groups;
    var nodes = [fullWidthNote(groups.full.length
      ? 'Khớp đủ sở thích đã chọn (' + groups.full.length + ')'
      : 'Chưa có nơi nào hợp đủ mọi sở thích. Bạn có thể thử những gợi ý gần nhất bên dưới.', 'personal-tier-title')];
    groups.full.forEach(function (place) { nodes.push(makePlaceCard(place, true)); });
    nodes.push(fullWidthNote('Khớp một phần sở thích đã chọn (' + groups.partial.length + ')', 'personal-tier-title personal-tier-title--partial'));
    var hiddenCards = [];
    groups.partial.forEach(function (place, index) {
      var card = makePlaceCard(place, true);
      if (index >= PARTIAL_PREVIEW) {
        hiddenCards.push(card);
        if (pendingReturnFocus && pendingReturnFocus.placeKey === place.key) partialExpanded = true;
      }
      nodes.push(card);
    });
    if (groups.partial.length > PARTIAL_PREVIEW) {
      var hiddenCount = groups.partial.length - PARTIAL_PREVIEW;
      var more = document.createElement('button');
      more.type = 'button';
      more.className = 'personal-tier-more';
      function syncPartialCards() {
        hiddenCards.forEach(function (card) { card.hidden = !partialExpanded; });
        more.setAttribute('aria-expanded', String(partialExpanded));
        more.textContent = partialExpanded ? 'Thu gọn danh sách' : 'Xem thêm ' + hiddenCount + ' điểm khớp một phần';
      }
      syncPartialCards();
      more.addEventListener('click', function () {
        partialExpanded = !partialExpanded;
        syncPartialCards();
      });
      nodes.push(more);
    }
    resultsGrid.replaceChildren.apply(resultsGrid, nodes);
  }

  function loadResults() {
    if (!lastSubmitted || !lastSubmitted.selectedInterests.length) {
      lastResults = [];
      renderResults();
      return;
    }
    if (lastResults) {
      renderResults();
      return;
    }
    if (resultsLoading) return;
    resultsLoading = true;
    setMessage('Đang mở danh sách địa danh…');
    resultsGrid.replaceChildren();
    catalog.load().then(function () {
      resultsLoading = false;
      validPlaceKeys = catalog.getPlaces().map(function (place) { return place.key; });
      var previousFavorites = state.favorites.length;
      normalizeState();
      if (state.favorites.length !== previousFavorites) persistState('Đã bỏ địa danh cũ không còn trong dữ liệu.');
      lastResults = core.rankPlaces(catalog.getPlaces(), lastSubmitted.selectedInterests, lastSubmitted.region);
      renderResults();
    }).catch(function () {
      resultsLoading = false;
      setMessage('Chưa tải được danh sách địa danh. Lựa chọn của bạn vẫn còn; hãy thử tải lại.', true);
      restorePendingReturnFocus(true);
    });
  }

  function loadFavorites() {
    if (favoritesLoading) return;
    favoritesLoading = true;
    favoritesGrid.replaceChildren();
    var loading = document.createElement('p');
    loading.className = 'personal-empty-state';
    loading.textContent = 'Đang mở danh sách yêu thích…';
    favoritesGrid.appendChild(loading);
    catalog.load().then(function () {
      favoritesLoading = false;
      validPlaceKeys = catalog.getPlaces().map(function (place) { return place.key; });
      var previousFavorites = state.favorites.length;
      normalizeState();
      if (state.favorites.length !== previousFavorites) persistState('Đã bỏ địa danh cũ không còn trong dữ liệu.');
      renderFavorites();
    }).catch(function () {
      favoritesLoading = false;
      favoritesGrid.replaceChildren();
      var error = document.createElement('p');
      error.className = 'personal-empty-state';
      error.textContent = 'Chưa tải được danh sách yêu thích. Hãy thử lại.';
      var retry = document.createElement('button');
      retry.type = 'button';
      retry.className = 'personal-retry-button';
      retry.textContent = 'Thử tải lại';
      retry.addEventListener('click', loadFavorites);
      error.appendChild(document.createTextNode(' '));
      error.appendChild(retry);
      favoritesGrid.appendChild(error);
      restorePendingReturnFocus(true);
    });
  }

  function renderFavorites() {
    favoritesGrid.replaceChildren();
    var byKey = new Map(catalog.getPlaces().map(function (place) { return [place.key, place]; }));
    var favorites = state.favorites.map(function (key) { return byKey.get(key); }).filter(Boolean);
    if (!favorites.length) {
      var empty = document.createElement('p');
      empty.className = 'personal-empty-state';
      empty.textContent = 'Bạn chưa lưu địa danh nào. Hãy chọn “Lưu yêu thích” trên một thẻ gợi ý; mở chi tiết không tự lưu địa danh.';
      favoritesGrid.appendChild(empty);
      restorePendingReturnFocus(true);
      return;
    }
    favoritesGrid.replaceChildren.apply(favoritesGrid, favorites.map(function (place) { return makePlaceCard(place, false); }));
    restorePendingReturnFocus(true);
  }

  function favoriteButtonFor(cardRoot, key) {
    if (!cardRoot) return null;
    var cards = cardRoot.querySelectorAll('[data-place-key]');
    for (var i = 0; i < cards.length; i++) {
      if (cards[i].dataset.placeKey === key) return cards[i].querySelector('[data-dv-favorite]');
    }
    return null;
  }

  function handleFavoritesChange(event) {
    var detail = event && event.detail;
    if (!detail || !detail.state) return;
    state.favorites = core.sanitizeState(detail.state, optionsWithAllowlist()).favorites;
    var prefix = detail.saved === true ? 'Đã lưu yêu thích.'
      : detail.saved === false ? 'Đã bỏ lưu yêu thích.'
        : 'Danh sách yêu thích đã được đồng bộ.';
    updateSaveStatus(prefix, !isDefaultState());
    syncControls();
    if (view === 'results') renderResults();
    if (view === 'favorites') renderFavorites();

    if (detail.control && document.activeElement === detail.control) {
      var rootForFocus = view === 'results' ? resultsGrid : view === 'favorites' ? favoritesGrid : null;
      var replacement = favoriteButtonFor(rootForFocus, detail.key);
      if (replacement && typeof replacement.focus === 'function') replacement.focus();
      else if (view === 'favorites' && detail.saved === false) document.getElementById('return-to-suggestions').focus();
      else if (detail.control && typeof detail.control.focus === 'function') detail.control.focus();
    }
  }

  function focusView(viewName) {
    var target = viewName === 'results' ? resultsHeading : viewName === 'favorites' ? favoritesHeading : choicesRoot.querySelector('button');
    if (target && typeof target.focus === 'function') target.focus();
  }

  function findReturnFocusTarget(focus) {
    if (!focus) return null;
    if (focus.placeKey) {
      var cardRoot = view === 'favorites' ? favoritesGrid : view === 'results' ? resultsGrid : null;
      if (!cardRoot) return null;
      var cards = cardRoot.querySelectorAll('[data-place-key]');
      for (var i = 0; i < cards.length; i++) {
        if (cards[i].dataset.placeKey !== focus.placeKey) continue;
        return cards[i].querySelector('[data-personalization-focus="' + focus.target + '"]');
      }
      return null;
    }
    var focusIds = {
      'results-favorites': 'view-favorites-from-results',
      'results-edit': 'edit-preferences',
      'form-favorites': 'view-favorites',
      'form-submit': 'personalization-submit',
      'favorites-return': 'return-to-suggestions',
      'nav-favorites': 'nav-favorites-link'
    };
    return focusIds[focus.target] ? document.getElementById(focusIds[focus.target]) : null;
  }

  function clearPendingReturnFocus() {
    pendingReturnFocus = null;
    if (!window.history || typeof window.history.replaceState !== 'function') return;
    var cleared = core.clearHistoryReturnFocus(window.history.state, regionIds);
    window.history.replaceState(cleared, '', window.location.href);
  }

  function restorePendingReturnFocus(forceFallback) {
    if (!pendingReturnFocus) return;
    var target = findReturnFocusTarget(pendingReturnFocus);
    if (target && typeof target.focus === 'function') {
      target.focus();
      clearPendingReturnFocus();
      return;
    }
    if (!forceFallback && ((view === 'results' && resultsLoading) || (view === 'favorites' && favoritesLoading))) return;
    focusView(view);
    clearPendingReturnFocus();
  }

  function setView(next, options) {
    options = options || {};
    if (next === 'favorites' && view !== 'favorites') lastNonFavoritesView = view;
    if (options.push && window.history && typeof window.history.pushState === 'function') {
      var previous = core.readHistoryEntry(window.history.state, regionIds);
      var previousSelection = historySelectionFor(view, previous.snapshot);
      var previousEntry = core.makeHistoryEntry(window.history.state, view, previousSelection, regionIds, previous.returnView);
      if (options.returnFocus) previousEntry = core.setHistoryReturnFocus(previousEntry, options.returnFocus, regionIds);
      window.history.replaceState(previousEntry, '', window.location.href);

      var nextSelection = historySelectionFor(next, null);
      var returnView = next === 'favorites' && (view === 'form' || view === 'results') ? view : null;
      var nextEntry = core.makeHistoryEntry(null, next, nextSelection, regionIds, returnView);
      window.history.pushState(nextEntry, '', options.url || window.location.href);
    }
    view = next;
    form.hidden = view !== 'form';
    resultsPanel.hidden = view !== 'results';
    favoritesPanel.hidden = view !== 'favorites';
    if (view === 'results') {
      loadResults();
      updateDirtyMessage();
    } else if (view === 'favorites') {
      loadFavorites();
    }
    if (options.focus) focusView(view);
  }

  function pruneAfterLoad() {
    validPlaceKeys = catalog.getPlaces().map(function (place) { return place.key; });
    var before = state.favorites.length;
    normalizeState();
    if (state.favorites.length !== before) persistState('Đã bỏ địa danh cũ không còn trong dữ liệu.');
    else syncControls();
  }

  document.addEventListener('dao-viet:favorites-change', handleFavoritesChange);
  buildControls();
  syncControls();
  if (rawStoredState !== null) {
    var parsedStoredState = null;
    try { parsedStoredState = JSON.parse(rawStoredState); } catch (error) { parsedStoredState = null; }
    if (parsedStoredState && typeof parsedStoredState === 'object' && !Array.isArray(parsedStoredState) && parsedStoredState.version === core.VERSION) {
      store.write(core.STORAGE_KEY, core.serializeState(state, storageOptions));
    } else {
      store.remove(core.STORAGE_KEY);
    }
  }
  var hasRestoredState = !isDefaultState();
  updateSaveStatus(hasRestoredState ? 'Đã khôi phục lựa chọn.' : '', hasRestoredState);

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    if (formMessage) formMessage.textContent = '';
    persistState();
    lastSubmitted = snapshot();
    lastResults = lastSubmitted.selectedInterests.length ? null : [];
    resultsLoading = false;
    setView('results', { push: true, focus: true, returnFocus: { target: 'form-submit' } });
  });

  regionSelect.addEventListener('change', function () {
    state.region = regionSelect.value;
    if (formMessage) formMessage.textContent = '';
    persistState();
    updateDirtyMessage();
  });

  document.getElementById('clear-preferences').addEventListener('click', function () {
    state.selectedInterests = [];
    if (formMessage) formMessage.textContent = 'Đã xóa sở thích; vùng đất và yêu thích được giữ.';
    persistState('Đã xóa sở thích.');
    updateDirtyMessage();
  });

  document.getElementById('reset-filters').addEventListener('click', function () {
    state.selectedInterests = [];
    state.region = 'all';
    if (formMessage) formMessage.textContent = 'Đã đặt lại bộ lọc; danh sách yêu thích không bị xóa.';
    persistState('Đã đặt lại bộ lọc.');
    updateDirtyMessage();
  });

  document.getElementById('edit-preferences').addEventListener('click', function () {
    setView('form', { push: true, focus: true, returnFocus: { target: 'results-edit' } });
  });

  function setNavigationMenuOpen(open) {
    if (!homeHeader || !menuToggle) return;
    open = Boolean(open);
    homeHeader.classList.toggle('is-menu-open', open);
    menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuToggle.setAttribute('aria-label', open ? 'Đóng menu điều hướng' : 'Mở menu điều hướng');
  }

  if (menuToggle && homeHeader) {
    menuToggle.addEventListener('click', function () {
      setNavigationMenuOpen(menuToggle.getAttribute('aria-expanded') !== 'true');
    });
    if (mainNavigation) mainNavigation.addEventListener('click', function (event) {
      var target = event.target;
      if (target && typeof target.closest === 'function' && target.closest('a')) setNavigationMenuOpen(false);
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        setNavigationMenuOpen(false);
        menuToggle.focus();
      }
    });
    document.addEventListener('click', function (event) {
      if (menuToggle.getAttribute('aria-expanded') !== 'true' || typeof homeHeader.contains !== 'function') return;
      if (!homeHeader.contains(event.target)) setNavigationMenuOpen(false);
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 900) setNavigationMenuOpen(false);
    });
  }

  if (favoritesNavLink) favoritesNavLink.addEventListener('click', function (event) {
    setNavigationMenuOpen(false);
    event.preventDefault();
    setView('favorites', {
      push: true, focus: true, url: favoritesNavLink.href,
      returnFocus: { target: 'nav-favorites' }
    });
    if (favoritesPanel && typeof favoritesPanel.scrollIntoView === 'function') favoritesPanel.scrollIntoView({ block: 'start' });
  });
  document.getElementById('view-favorites').addEventListener('click', function () {
    setView('favorites', { push: true, focus: true, returnFocus: { target: 'form-favorites' } });
  });
  document.getElementById('view-favorites-from-results').addEventListener('click', function () {
    setView('favorites', { push: true, focus: true, returnFocus: { target: 'results-favorites' } });
  });
  document.getElementById('return-to-suggestions').addEventListener('click', function () {
    var current = core.readHistoryEntry(window.history && window.history.state, regionIds);
    if (current.returnView && window.history && window.history.length > 1) {
      window.history.back();
    } else {
      setView(lastNonFavoritesView, { push: true, focus: true, returnFocus: { target: 'favorites-return' } });
    }
  });

  function applyResultsHistorySnapshot(rawSnapshot) {
    var restored = core.historySnapshot(rawSnapshot || snapshot(), regionIds);
    var nextSnapshot = { selectedInterests: restored.selectedInterests, region: restored.region };
    if (!lastSubmitted || !snapshotMatches(nextSnapshot, lastSubmitted)) {
      lastSubmitted = nextSnapshot;
      lastResults = lastSubmitted.selectedInterests.length ? null : [];
      resultsLoading = false;
    } else {
      lastSubmitted = nextSnapshot;
    }
  }

  function normalizeCurrentHistoryEntry(info, viewName) {
    if (!window.history || typeof window.history.replaceState !== 'function') return;
    var selection = info.snapshot || historySelectionFor(viewName, null);
    var entry = core.makeHistoryEntry(window.history.state, viewName, selection, regionIds, info.returnView);
    if (info.returnFocus) entry = core.setHistoryReturnFocus(entry, info.returnFocus, regionIds);
    window.history.replaceState(entry, '', window.location.href);
  }

  function activateHistoryEntry(info, focusDefault) {
    var next = info.view;
    if (next === 'results') applyResultsHistorySnapshot(info.snapshot || snapshot());
    if (next === 'favorites') lastNonFavoritesView = info.returnView || 'form';
    pendingReturnFocus = info.returnFocus;
    normalizeCurrentHistoryEntry(info, next);
    setView(next, { focus: Boolean(focusDefault && !pendingReturnFocus) });
    if (next === 'form' && pendingReturnFocus) restorePendingReturnFocus(true);
  }

  var initialHistoryInfo = core.readHistoryEntry(window.history && window.history.state, regionIds);
  var hasInitialHistoryView = Boolean(window.history && window.history.state &&
    ['form', 'results', 'favorites'].indexOf(window.history.state[HISTORY_KEY]) !== -1);
  var initialView = window.location.hash === '#favorites-panel' && !hasInitialHistoryView
    ? 'favorites' : initialHistoryInfo.view;
  if (initialView === 'favorites') lastNonFavoritesView = initialHistoryInfo.returnView || 'form';
  if (initialView === 'results') applyResultsHistorySnapshot(initialHistoryInfo.snapshot || snapshot());
  pendingReturnFocus = initialHistoryInfo.returnFocus;
  normalizeCurrentHistoryEntry(initialHistoryInfo, initialView);
  setView(initialView);
  if (initialView === 'favorites' && window.location.hash === '#favorites-panel' && favoritesPanel && typeof favoritesPanel.scrollIntoView === 'function') {
    favoritesPanel.scrollIntoView({ block: 'start' });
  }
  if (initialView === 'form' && pendingReturnFocus) restorePendingReturnFocus(true);
  window.addEventListener('popstate', function (event) {
    activateHistoryEntry(core.readHistoryEntry(event.state, regionIds), true);
  });
  window.addEventListener('pageshow', function (event) {
    if (!event.persisted) return;
    activateHistoryEntry(core.readHistoryEntry(window.history && window.history.state, regionIds), false);
  });

  document.addEventListener('dao-viet:catalog-ready', pruneAfterLoad);
}());

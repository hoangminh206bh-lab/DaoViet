/* Deterministic, preference-aware itinerary suggestions. Reference points are never treated as roads. */
(function registerStage4Utils(root, factory) {
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.DAO_VIET_STAGE4 = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function createStage4Utils() {
  'use strict';

  var PACE_PROFILES = {
    light: { id: 'light', label: 'Thong thả', maxStops: 2, targetMinutes: 270 },
    balanced: { id: 'balanced', label: 'Cân bằng', maxStops: 3, targetMinutes: 360 },
    full: { id: 'full', label: 'Nhiều trải nghiệm', maxStops: 4, targetMinutes: 480 }
  };
  var DATANLA_PRICE_REFERENCE = {
    checkedOn: '2026-12-16',
    admissionUrl: 'https://dalattourist.com.vn/dat-ve/buoc1',
    detailUrl: 'https://dalattourist.com.vn/diem-den/khu-du-lich-datanla',
    validityNote: 'Giá hiển thị trên các trang Dalattourist khi đối chiếu ngày 16/12/2026; trang không nêu ngày hiệu lực. Kiểm tra lại điều kiện và giá tại bước đặt vé/quầy.',
    offers: [
      {
        id: 'entry-thac-1', label: 'Thác 1 · vé tham quan', kind: 'entry',
        adultEntry: 80000, childEntry: 50000, adultService: 0, childService: 0,
        description: 'Vé tham quan khu vực Thác 1; không gồm xe trượt.'
      },
      {
        id: 'coaster-1-one-way', label: 'Thác 1 · xe trượt một chiều + vé tham quan', kind: 'separate',
        adultEntry: 80000, childEntry: 50000, adultService: 110000, childService: 80000,
        description: 'Cộng đúng hai vé riêng: vé tham quan Thác 1 và xe trượt một chiều. Dalattourist ghi xe trượt chưa gồm vé tham quan.'
      },
      {
        id: 'coaster-1-round-trip', label: 'Thác 1 · xe trượt khứ hồi + vé tham quan', kind: 'separate',
        adultEntry: 80000, childEntry: 50000, adultService: 130000, childService: 90000,
        description: 'Cộng đúng hai vé riêng: vé tham quan Thác 1 và xe trượt khứ hồi. Dalattourist ghi xe trượt chưa gồm vé tham quan.'
      },
      {
        id: 'coaster-3-round-trip', label: 'Thác 3 · xe trượt khứ hồi (đã gồm vé tham quan)', kind: 'bundle',
        adultEntry: 0, childEntry: 0, adultService: 250000, childService: 150000,
        description: 'Vé xe trượt Thác 3 khứ hồi; Dalattourist ghi giá đã bao gồm vé tham quan. Không cộng thêm vé Thác 1.'
      }
    ]
  };

  function list(value) { return Array.isArray(value) ? value : []; }
  function unique(values) { return Array.from(new Set(list(values).filter(Boolean))); }
  function keyOf(place) { return place && typeof place.key === 'string' ? place.key : ''; }
  function regionOf(place) { return place && typeof place.regionId === 'string' ? place.regionId : ''; }
  function pointOf(place) { return place && (place.referenceCoordinates || place.coordinates); }

  function hasReferencePoint(place) {
    var point = pointOf(place);
    return Boolean(point && Number.isFinite(point.latitude) && Number.isFinite(point.longitude)
      && (point.status === 'source-backed' || point.status === 'verified'));
  }

  function distanceKm(left, right, distanceFn) {
    if (!hasReferencePoint(left) || !hasReferencePoint(right) || typeof distanceFn !== 'function') return null;
    var value = distanceFn(pointOf(left), pointOf(right));
    return Number.isFinite(value) && value >= 0 ? value : null;
  }

  function visitRange(place, guidanceByKey) {
    var key = keyOf(place);
    var guidance = guidanceByKey && guidanceByKey[key];
    var range = guidance && guidance.visitMinutes;
    if (!Array.isArray(range) || range.length !== 2 || !Number.isFinite(range[0]) || !Number.isFinite(range[1]) || range[0] < 0 || range[1] < range[0]) return null;
    return [range[0], range[1]];
  }

  function profileFor(pace) { return PACE_PROFILES[pace] || PACE_PROFILES.balanced; }

  function matchCount(place, interests) {
    var chosen = new Set(list(interests));
    return list(place && place.interests).filter(function (interest) { return chosen.has(interest); }).length;
  }

  function relevanceScore(place, options) {
    options = options || {};
    var key = keyOf(place);
    var isMust = list(options.mustVisit).indexOf(key) !== -1;
    var score = matchCount(place, options.interests) * 18;
    if (list(options.favorites).indexOf(key) !== -1) score += 16;
    if (isMust) score += 1000;
    var range = visitRange(place, options.guidanceByKey);
    if (range) score -= range[1] * 0.025;
    var knownCost = options.knownCostPerPersonByKey && Number(options.knownCostPerPersonByKey[key]);
    var hasBudget = options.budgetPerPerson !== null && options.budgetPerPerson !== undefined && options.budgetPerPerson !== '';
    var available = hasBudget ? Number(options.budgetPerPerson) : NaN;
    if (Number.isFinite(knownCost) && knownCost > 0 && Number.isFinite(available) && available >= 0 && knownCost > available && !isMust) {
      score -= 28;
    }
    return score;
  }

  function cloneStop(stop) {
    return {
      key: stop.key,
      time: typeof stop.time === 'string' ? stop.time : '',
      note: typeof stop.note === 'string' ? stop.note : '',
      source: stop.source === 'suggested' ? 'suggested' : 'manual',
      locked: Boolean(stop.locked)
    };
  }

  function dayState(day, index, placeByKey, guidanceByKey) {
    var sourceStops = list(day && day.stops).filter(function (stop) { return stop && typeof stop.key === 'string' && placeByKey.has(stop.key); });
    var stops = sourceStops.map(cloneStop);
    var regions = unique(stops.map(function (stop) { return regionOf(placeByKey.get(stop.key)); }));
    var state = {
      index: index,
      stops: stops,
      regionId: regions.length === 1 ? regions[0] : '',
      mixedRegion: regions.length > 1,
      minMinutes: 0,
      maxMinutes: 0,
      unknownDurationCount: 0,
      preservedCount: stops.length
    };
    stops.forEach(function (stop) {
      var range = visitRange(placeByKey.get(stop.key), guidanceByKey);
      if (range) { state.minMinutes += range[0]; state.maxMinutes += range[1]; }
      else state.unknownDurationCount += 1;
    });
    return state;
  }

  function placesByKey(places) {
    var byKey = new Map();
    list(places).forEach(function (place) { if (keyOf(place)) byKey.set(keyOf(place), place); });
    return byKey;
  }

  var REGION_ORDER = ['dalat', 'vung-tau', 'ha-giang', 'phan-thiet'];

  function initialRegions(days, destinationId, eligiblePlaces, mandatoryKeys, fixedDays, options) {
    options = options || {};
    var result = days.map(function (day) {
      return day.regionId || '';
    });
    if (destinationId !== 'both') {
      result.forEach(function (region, index) { if (!region && !days[index].mixedRegion) result[index] = destinationId; });
      return result;
    }

    var availableRegions = REGION_ORDER.filter(function (region) {
      return eligiblePlaces.some(function (place) { return regionOf(place) === region; });
    });
    if (!availableRegions.length) return result;

    var mustByRegion = Object.create(null);
    var favByRegion = Object.create(null);
    var fixedCount = Object.create(null);
    var interestScoreByRegion = Object.create(null);
    availableRegions.forEach(function (region) {
      mustByRegion[region] = 0;
      favByRegion[region] = 0;
      fixedCount[region] = 0;
      interestScoreByRegion[region] = 0;
    });

    mandatoryKeys.forEach(function (key) {
      var region = regionOf(eligiblePlaces.find(function (place) { return keyOf(place) === key; }));
      if (Object.prototype.hasOwnProperty.call(mustByRegion, region)) mustByRegion[region] += 1;
    });
    list(options.favorites).forEach(function (key) {
      var region = regionOf(eligiblePlaces.find(function (place) { return keyOf(place) === key; }));
      if (Object.prototype.hasOwnProperty.call(favByRegion, region)) favByRegion[region] += 1;
    });
    eligiblePlaces.forEach(function (place) {
      var region = regionOf(place);
      if (!Object.prototype.hasOwnProperty.call(interestScoreByRegion, region)) return;
      interestScoreByRegion[region] += matchCount(place, options.interests);
    });
    result.forEach(function (region) {
      if (Object.prototype.hasOwnProperty.call(fixedCount, region)) fixedCount[region] += 1;
    });

    var emptyIndices = result.map(function (region, index) { return !region && !days[index].mixedRegion ? index : -1; }).filter(function (index) { return index >= 0; });
    if (!emptyIndices.length) return result;

    var totalDays = result.length;
    var activePriorityRegions = availableRegions.filter(function (region) {
      return mustByRegion[region] > 0 || favByRegion[region] > 0 || fixedCount[region] > 0;
    });
    var pool = activePriorityRegions.length
      ? activePriorityRegions.slice()
      : availableRegions.slice();

    pool.sort(function (left, right) {
      return (mustByRegion[right] - mustByRegion[left])
        || (favByRegion[right] - favByRegion[left])
        || (interestScoreByRegion[right] - interestScoreByRegion[left])
        || (fixedCount[right] - fixedCount[left])
        || (REGION_ORDER.indexOf(left) - REGION_ORDER.indexOf(right));
    });

    if (pool.length > totalDays) {
      pool = pool.slice(0, totalDays);
    }

    var targets = Object.create(null);
    availableRegions.forEach(function (region) { targets[region] = fixedCount[region]; });
    var remainingEmpty = emptyIndices.length;

    // First give each selected region without a fixed day at least 1 day while empty slots remain.
    pool.forEach(function (region) {
      if (!remainingEmpty) return;
      if (targets[region] === 0) {
        targets[region] += 1;
        remainingEmpty -= 1;
      }
    });

    // Distribute remaining days across the pool by mustVisit / favorite / place density.
    while (remainingEmpty > 0) {
      pool.sort(function (left, right) {
        var scoreLeft = (mustByRegion[left] * 4 + favByRegion[left] * 2 + 1) / (targets[left] + 1);
        var scoreRight = (mustByRegion[right] * 4 + favByRegion[right] * 2 + 1) / (targets[right] + 1);
        if (scoreRight !== scoreLeft) return scoreRight - scoreLeft;
        return REGION_ORDER.indexOf(left) - REGION_ORDER.indexOf(right);
      });
      targets[pool[0]] += 1;
      remainingEmpty -= 1;
    }

    var assigned = Object.assign({}, fixedCount);
    emptyIndices.forEach(function (index) {
      var candidate = pool.find(function (region) { return (targets[region] - assigned[region]) > 0; }) || pool[0];
      result[index] = candidate;
      assigned[candidate] += 1;
    });
    return result;
  }

  function addStop(day, place, isMandatory, guidanceByKey) {
    day.stops.push({ key: keyOf(place), note: '', source: 'suggested' });
    day.regionId = day.regionId || regionOf(place);
    var range = visitRange(place, guidanceByKey);
    if (range) { day.minMinutes += range[0]; day.maxMinutes += range[1]; }
    else day.unknownDurationCount += 1;
    if (isMandatory) day.mandatoryAdded = (day.mandatoryAdded || 0) + 1;
  }

  function nearestDayDistance(place, day, placeByKey, distanceFn) {
    if (!day.stops.length) return null;
    var distances = day.stops.map(function (stop) { return distanceKm(place, placeByKey.get(stop.key), distanceFn); }).filter(Number.isFinite);
    return distances.length ? Math.min.apply(Math, distances) : null;
  }

  function chooseDayForMust(place, days, placeByKey, destinationId) {
    var region = regionOf(place);
    var compatible = days.filter(function (day) { return day.regionId === region && !day.mixedRegion; });
    if (compatible.length) return compatible.slice().sort(function (a, b) {
      return a.maxMinutes - b.maxMinutes || a.stops.length - b.stops.length || a.index - b.index;
    })[0];
    var empty = days.filter(function (day) { return day.stops.length === 0 && !day.mixedRegion; });
    if (empty.length) {
      var target = empty[0];
      target.regionId = region;
      return target;
    }
    return days.slice().sort(function (a, b) {
      var mismatchA = a.regionId && a.regionId !== region ? 1 : 0;
      var mismatchB = b.regionId && b.regionId !== region ? 1 : 0;
      return mismatchA - mismatchB || a.maxMinutes - b.maxMinutes || a.stops.length - b.stops.length || a.index - b.index;
    })[0] || null;
  }

  function canAddOptional(day, place, profile, guidanceByKey) {
    if (!day || day.mixedRegion || day.stops.length >= profile.maxStops) return false;
    var range = visitRange(place, guidanceByKey);
    if (!range) return false;
    if (day.maxMinutes + range[1] > profile.targetMinutes) return false;
    var placeRegion = regionOf(place);
    if (day.regionId && placeRegion && day.regionId !== placeRegion) return false;
    return true;
  }

  function proximityWeight(transport) {
    if (transport === 'walking') return 1.45;
    if (transport === 'bicycling') return 1.25;
    if (transport === 'transit') return 1.1;
    return 1;
  }

  function candidateScore(place, day, options, placeByKey, distanceFn) {
    var score = relevanceScore(place, options);
    var nearby = nearestDayDistance(place, day, placeByKey, distanceFn);
    if (nearby !== null) score += Math.max(-18, 10 - nearby * 0.8) * proximityWeight(options.transport);
    return score;
  }

  function warnDays(days, profile, placeByKey) {
    return days.map(function (day) {
      var regions = unique(day.stops.map(function (stop) { return regionOf(placeByKey.get(stop.key)); }));
      var warnings = [];
      if (day.maxMinutes > profile.targetMinutes) warnings.push({ code: 'pace-over-target', message: 'Các điểm bắt buộc/đã giữ ước tính tới ' + Math.round(day.maxMinutes / 60 * 10) / 10 + ' giờ tại điểm, vượt nhịp ' + profile.label.toLocaleLowerCase('vi') + '. Chưa gồm di chuyển, ăn, nghỉ hay chờ.' });
      if (day.stops.length > profile.maxStops) warnings.push({ code: 'stop-limit', message: 'Ngày có ' + day.stops.length + ' điểm, vượt số điểm gợi ý cho nhịp ' + profile.label.toLocaleLowerCase('vi') + '; hãy tự cân nhắc tách ngày.' });
      if (regions.length > 1) warnings.push({ code: 'cross-region', message: 'Các điểm đã chọn nằm ở nhiều vùng. Hãy tự kiểm tra chặng liên vùng; không có tuyến hoặc thời gian di chuyển được tính.' });
      if (day.unknownDurationCount) warnings.push({ code: 'unknown-duration', message: 'Thiếu ước tính tham quan tại điểm cho ' + day.unknownDurationCount + ' điểm; nhịp ngày chưa thể đánh giá đầy đủ.' });
      return warnings;
    });
  }

  function recommendItinerary(places, input) {
    input = input || {};
    var all = list(places).filter(function (place) { return Boolean(keyOf(place)); });
    var byKey = placesByKey(all);
    var daysCount = Math.min(14, Math.max(1, Math.round(Number(input.days) || 1)));
    var profile = profileFor(input.pace);
    var destinationId = input.destinationId || 'dalat';
    var interests = unique(input.interests);
    var favorites = unique(input.favorites);
    var skipSet = new Set(unique(input.skip));
    var mustKeys = unique(input.mustVisit);
    var excluded = new Set(unique(input.excludeKeys));
    var fixedDays = Array.isArray(input.fixedDays) ? input.fixedDays : [];
    var states = Array.from({ length: daysCount }, function (_, index) { return dayState(fixedDays[index] || {}, index, byKey, input.guidanceByKey); });
    var selected = new Set();
    states.forEach(function (day) { day.stops.forEach(function (stop) { selected.add(stop.key); }); });

    var mandatoryKeys = mustKeys.filter(function (key) {
      return byKey.has(key) && !excluded.has(key) && (!skipSet.has(key) || selected.has(key));
    });
    var candidatePlaces = all.filter(function (place) {
      var key = keyOf(place);
      if (excluded.has(key)) return false;
      var isMust = mandatoryKeys.indexOf(key) !== -1;
      if (skipSet.has(key) && !isMust) return false;
      return destinationId === 'both' || regionOf(place) === destinationId || isMust || selected.has(key);
    });
    var eligibleByKey = new Map(candidatePlaces.map(function (place) { return [keyOf(place), place]; }));
    var assignments = initialRegions(states, destinationId, candidatePlaces, mandatoryKeys, fixedDays, { interests: interests, favorites: favorites });
    states.forEach(function (day, index) { if (!day.regionId && assignments[index]) day.regionId = assignments[index]; });
    var hasBudget = input.budgetPerPerson !== null && input.budgetPerPerson !== undefined && input.budgetPerPerson !== '';
    var options = {
      interests: interests,
      favorites: favorites,
      mustVisit: mandatoryKeys,
      guidanceByKey: input.guidanceByKey,
      knownCostPerPersonByKey: input.knownCostPerPersonByKey || {},
      budgetPerPerson: hasBudget && Number.isFinite(Number(input.budgetPerPerson)) ? Number(input.budgetPerPerson) : null,
      transport: input.transport || 'two-wheeler'
    };

    // Required visits are never silently dropped, even if they exceed the selected pace.
    mandatoryKeys.forEach(function (key) {
      if (selected.has(key)) return;
      var place = eligibleByKey.get(key);
      if (!place) return;
      var day = chooseDayForMust(place, states, byKey, destinationId);
      if (!day) return;
      addStop(day, place, true, input.guidanceByKey);
      selected.add(key);
    });

    // Ensure every feasible day gets a starting point before optional fill is distributed round-robin.
    states.forEach(function (day) {
      if (day.stops.length || !day.regionId || day.mixedRegion) return;
      var candidates = candidatePlaces.filter(function (place) {
        return !selected.has(keyOf(place)) && regionOf(place) === day.regionId && !skipSet.has(keyOf(place)) && canAddOptional(day, place, profile, input.guidanceByKey);
      });
      candidates.sort(function (a, b) {
        return relevanceScore(b, options) - relevanceScore(a, options) || all.indexOf(a) - all.indexOf(b);
      });
      if (candidates.length) {
        addStop(day, candidates[0], false, input.guidanceByKey);
        selected.add(keyOf(candidates[0]));
      }
    });

    var changed = true;
    var guard = 0;
    while (changed && guard < profile.maxStops) {
      changed = false;
      guard += 1;
      states.forEach(function (day) {
        if (day.mixedRegion || day.stops.length >= profile.maxStops || day.maxMinutes >= profile.targetMinutes) return;
        var candidates = candidatePlaces.filter(function (place) {
          return !selected.has(keyOf(place)) && !skipSet.has(keyOf(place))
            && (!day.regionId || regionOf(place) === day.regionId)
            && canAddOptional(day, place, profile, input.guidanceByKey);
        });
        candidates.sort(function (a, b) {
          return candidateScore(b, day, options, byKey, input.distanceFn) - candidateScore(a, day, options, byKey, input.distanceFn)
            || all.indexOf(a) - all.indexOf(b);
        });
        if (!candidates.length) return;
        addStop(day, candidates[0], false, input.guidanceByKey);
        selected.add(keyOf(candidates[0]));
        changed = true;
      });
    }

    var warnings = warnDays(states, profile, byKey);
    var used = new Set();
    states.forEach(function (day) { day.stops.forEach(function (stop) { used.add(stop.key); }); });
    var omitted = candidatePlaces.filter(function (place) { return !used.has(keyOf(place)) && !excluded.has(keyOf(place)); }).map(function (place) { return keyOf(place); });
    var forcedOutsideDestination = mandatoryKeys.filter(function (key) {
      return destinationId !== 'both' && regionOf(byKey.get(key)) !== destinationId;
    });
    return {
      days: states.map(function (day, index) {
        return {
          stops: day.stops.map(cloneStop),
          regionId: day.regionId,
          visitMinutes: day.unknownDurationCount ? null : [day.minMinutes, day.maxMinutes],
          unknownDurationCount: day.unknownDurationCount,
          warnings: warnings[index],
          preservedCount: day.preservedCount
        };
      }),
      selectedKeys: Array.from(used),
      omittedKeys: omitted,
      skippedKeys: all.filter(function (place) { return skipSet.has(keyOf(place)); }).map(keyOf),
      mandatoryKeys: mandatoryKeys,
      forcedOutsideDestination: forcedOutsideDestination,
      profile: profile
    };
  }

  function rankAlternatives(places, input) {
    input = input || {};
    var byKey = placesByKey(places);
    var currentKey = input.currentKey || '';
    var current = byKey.get(currentKey);
    var region = input.regionId || regionOf(current);
    var used = new Set(unique(input.scheduledKeys).filter(function (key) { return key !== currentKey; }));
    var skipSet = new Set(unique(input.skip));
    var hasBudget = input.budgetPerPerson !== null && input.budgetPerPerson !== undefined && input.budgetPerPerson !== '';
    var options = {
      interests: unique(input.interests),
      favorites: unique(input.favorites),
      mustVisit: unique(input.mustVisit),
      guidanceByKey: input.guidanceByKey,
      knownCostPerPersonByKey: input.knownCostPerPersonByKey || {},
      budgetPerPerson: hasBudget && Number.isFinite(Number(input.budgetPerPerson)) ? Number(input.budgetPerPerson) : null,
      transport: input.transport || 'two-wheeler'
    };
    return list(places).filter(function (place) {
      var key = keyOf(place);
      return key && key !== currentKey && !used.has(key) && !skipSet.has(key) && regionOf(place) === region;
    }).map(function (place, index) {
      var score = relevanceScore(place, options);
      var reasons = [];
      var matches = matchCount(place, options.interests);
      if (matches) reasons.push('Hợp ' + matches + ' sở thích');
      if (options.favorites.indexOf(keyOf(place)) !== -1) reasons.push('Đã yêu thích');
      var anchors = list(input.neighborKeys).map(function (key) { return byKey.get(key); }).filter(Boolean);
      var near = anchors.map(function (anchor) { return distanceKm(place, anchor, input.distanceFn); }).filter(Number.isFinite);
      if (near.length) {
        var closest = Math.min.apply(Math, near);
        score += Math.max(-18, 10 - closest * 0.8) * proximityWeight(options.transport);
        reasons.push('Pin tham khảo gần điểm cùng ngày nhất khoảng ' + closest.toFixed(1) + ' km chim bay');
      }
      if (input.knownCostPerPersonByKey && Number(input.knownCostPerPersonByKey[keyOf(place)]) > 0) {
        reasons.push('Có giá vé nguồn; kiểm tra đơn vị và khoản đã gồm');
      }
      if (!reasons.length) reasons.push('Cùng vùng; bạn có thể xem và chọn thủ công');
      return { place: place, score: score, reasons: reasons, originalIndex: index };
    }).sort(function (a, b) { return b.score - a.score || a.originalIndex - b.originalIndex; });
  }

  function estimateDatanlaOffer(offerId, adults, children, partySize) {
    var offer = DATANLA_PRICE_REFERENCE.offers.find(function (item) { return item.id === offerId; });
    var adultCount = Number(adults);
    var childCount = Number(children);
    var partyCount = partySize === null || partySize === undefined || partySize === '' ? null : Number(partySize);
    if (!offer || !Number.isInteger(adultCount) || !Number.isInteger(childCount)
      || adultCount < 0 || childCount < 0 || adultCount + childCount < 1
      || adultCount > 20 || childCount > 20
      || (partyCount !== null && (!Number.isInteger(partyCount) || partyCount < adultCount + childCount || partyCount > 20))) return null;

    var entryTotal = (adultCount * offer.adultEntry) + (childCount * offer.childEntry);
    var serviceTotal = (adultCount * offer.adultService) + (childCount * offer.childService);
    var total = entryTotal + serviceTotal;
    return {
      offerId: offer.id,
      label: offer.label,
      kind: offer.kind,
      adultCount: adultCount,
      childCount: childCount,
      pricedGuestCount: adultCount + childCount,
      unpricedGuestCount: partyCount === null ? 0 : partyCount - adultCount - childCount,
      adultEntry: offer.adultEntry,
      childEntry: offer.childEntry,
      adultService: offer.adultService,
      childService: offer.childService,
      entryTotal: offer.kind === 'bundle' ? null : entryTotal,
      serviceTotal: offer.kind === 'bundle' ? null : serviceTotal,
      bundleTotal: offer.kind === 'bundle' ? serviceTotal : 0,
      total: total,
      description: offer.description,
      checkedOn: DATANLA_PRICE_REFERENCE.checkedOn,
      sourceUrl: DATANLA_PRICE_REFERENCE.admissionUrl
    };
  }

  return {
    PACE_PROFILES: PACE_PROFILES,
    DATANLA_PRICE_REFERENCE: DATANLA_PRICE_REFERENCE,
    profileFor: profileFor,
    visitRange: visitRange,
    relevanceScore: relevanceScore,
    recommendItinerary: recommendItinerary,
    rankAlternatives: rankAlternatives,
    estimateDatanlaOffer: estimateDatanlaOffer,
    hasReferencePoint: hasReferencePoint
  };
});

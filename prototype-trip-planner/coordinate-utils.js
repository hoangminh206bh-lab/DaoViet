/* Coordinate gates and reference-distance helpers shared by the browser planner and Node checks. */
(function registerCoordinateUtils(root, factory) {
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.DAO_VIET_COORDINATES = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function createCoordinateUtils() {
  'use strict';

  var VALID_POINT_TYPES = ['entrance', 'attraction', 'public_access', 'area_reference'];

  function isIsoDate(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    var parsed = new Date(value + 'T00:00:00Z');
    return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
  }

  function isAccessPoint(point) {
    return Boolean(point && (point.pointType === 'entrance' || point.pointType === 'public_access'));
  }

  function isReferencePoint(point) {
    return Boolean(point && (point.pointType === 'attraction' || point.pointType === 'area_reference'));
  }

  function readSourceRecords(candidate, sourceRecords, minimum, requireIndependentPublishers) {
    if (!Array.isArray(sourceRecords) || !Array.isArray(candidate && candidate.sourceIds)) return null;
    var sourceIds = Array.from(new Set(candidate.sourceIds
      .filter(function (id) { return typeof id === 'string' && id.trim(); })
      .map(function (id) { return id.trim(); })));
    if (sourceIds.length < minimum) return null;

    var sourcesById = Object.create(null);
    sourceRecords.forEach(function (source) {
      if (source && typeof source.id === 'string') sourcesById[source.id] = source;
    });
    var sources = sourceIds.map(function (id) { return sourcesById[id]; });
    if (sources.some(function (source) {
      return !source || typeof source.publisher !== 'string' || !source.publisher.trim()
        || typeof source.url !== 'string' || !/^https:\/\//i.test(source.url)
        || !isIsoDate(source.checkedOn);
    })) return null;

    if (requireIndependentPublishers) {
      var publishers = new Set(sources.map(function (source) { return source.publisher.trim().toLocaleLowerCase(); }));
      if (publishers.size < 2) return null;
    }
    return { sourceIds: sourceIds, sources: sources };
  }

  function readCoordinateShape(candidate) {
    if (!candidate || typeof candidate !== 'object' || Array.isArray(candidate)) return null;
    var rawLatitude = candidate.latitude === undefined ? candidate.lat : candidate.latitude;
    var rawLongitude = candidate.longitude === undefined ? candidate.lng : candidate.longitude;
    if (typeof rawLatitude !== 'number' || typeof rawLongitude !== 'number') return null;
    if (!Number.isFinite(rawLatitude) || rawLatitude < -90 || rawLatitude > 90
      || !Number.isFinite(rawLongitude) || rawLongitude < -180 || rawLongitude > 180) return null;
    if (VALID_POINT_TYPES.indexOf(candidate.pointType) === -1) return null;
    return { latitude: rawLatitude, longitude: rawLongitude, pointType: candidate.pointType };
  }

  function readCoordinateTransformation(candidate, sourceRecords) {
    if (candidate.transformation === undefined) return null;
    var transformation = candidate.transformation;
    if (!transformation || typeof transformation !== 'object' || Array.isArray(transformation)
      || typeof transformation.sourceId !== 'string' || !transformation.sourceId.trim()
      || typeof transformation.sourceCrs !== 'string' || !/^EPSG:\d+$/.test(transformation.sourceCrs)
      || typeof transformation.targetCrs !== 'string' || !/^EPSG:\d+$/.test(transformation.targetCrs)
      || typeof transformation.operation !== 'string' || !/^EPSG:\d+$/.test(transformation.operation)
      || typeof transformation.accuracyMetres !== 'number' || !Number.isFinite(transformation.accuracyMetres)
      || transformation.accuracyMetres < 0) return false;
    var provenance = readSourceRecords({ sourceIds: [transformation.sourceId] }, sourceRecords, 1, false);
    if (!provenance) return false;
    return {
      sourceCrs: transformation.sourceCrs,
      targetCrs: transformation.targetCrs,
      operation: transformation.operation,
      accuracyMetres: transformation.accuracyMetres,
      inputCoordinate: typeof transformation.inputCoordinate === 'string' ? transformation.inputCoordinate : '',
      source: provenance.sources[0]
    };
  }

  function readVerifiedCoordinate(candidate, options) {
    options = options || {};
    var shape = readCoordinateShape(candidate);
    if (!shape) return null;

    var verification = candidate.verification;
    if (!verification || verification.status !== 'verified' || !isIsoDate(verification.checkedOn)) return null;
    if (!isIsoDate(candidate.verifiedOn) || candidate.verifiedOn !== verification.checkedOn) return null;
    if (options.requireAccessPoint && !isAccessPoint(candidate)) return null;
    if (options.requireReferencePoint && !isReferencePoint(candidate)) return null;

    var provenance = readSourceRecords(candidate, options.sourceRecords, 2, true);
    if (!provenance) return null;
    return {
      latitude: shape.latitude,
      longitude: shape.longitude,
      pointType: shape.pointType,
      status: 'verified',
      checkedOn: verification.checkedOn,
      sourceIds: provenance.sourceIds,
      sources: provenance.sources
    };
  }

  function readSourceBackedReference(candidate, sourceRecords) {
    var shape = readCoordinateShape(candidate);
    if (!shape || !isReferencePoint(candidate) || candidate.verification?.status !== 'source-backed') return null;
    if (candidate.verifiedOn !== undefined || !isIsoDate(candidate.verification.checkedOn)) return null;
    var provenance = readSourceRecords(candidate, sourceRecords, 1, false);
    if (!provenance) return null;
    var transformation = readCoordinateTransformation(candidate, sourceRecords);
    if (transformation === false) return null;
    return {
      latitude: shape.latitude,
      longitude: shape.longitude,
      pointType: shape.pointType,
      status: 'source-backed',
      checkedOn: candidate.verification.checkedOn,
      note: typeof candidate.verification.note === 'string' ? candidate.verification.note : '',
      sourceIds: provenance.sourceIds,
      sources: provenance.sources,
      transformation: transformation
    };
  }

  function readReferenceCoordinate(candidate, sourceRecords) {
    return readSourceBackedReference(candidate, sourceRecords)
      || readVerifiedCoordinate(candidate, { requireReferencePoint: true, sourceRecords: sourceRecords });
  }

  function readPlaceCoordinates(record, sourceRecords) {
    var locationCoordinate = readReferenceCoordinate(record && record.location && record.location.coordinates, sourceRecords);
    var rawAccessPoint = record && record.accessPoint;
    var explicitAccessCoordinates = readVerifiedCoordinate(rawAccessPoint && rawAccessPoint.coordinates, {
      requireAccessPoint: true,
      sourceRecords: sourceRecords
    });
    var explicitAccessLabel = rawAccessPoint && typeof rawAccessPoint.label === 'string' ? rawAccessPoint.label.trim() : '';
    var accessPoint = explicitAccessCoordinates && explicitAccessLabel
      ? { coordinates: explicitAccessCoordinates, label: explicitAccessLabel }
      : null;
    var referenceCoordinates = locationCoordinate;
    // Reference pins may support only straight-line estimates and ordering heuristics.
    // External map/directions links are still built from place names, never these coordinates.
    var coordinates = accessPoint ? accessPoint.coordinates : locationCoordinate;

    return {
      coordinates: coordinates,
      coordinatesRole: accessPoint ? 'access' : (coordinates ? 'reference' : null),
      referenceCoordinates: referenceCoordinates,
      accessPoint: accessPoint
    };
  }

  function mapPointsForPlace(place) {
    var points = [];
    if (place && place.referenceCoordinates) {
      var reference = place.referenceCoordinates;
      points.push({
        key: place.key + ':reference',
        role: 'reference',
        status: reference.status || 'verified',
        coordinates: reference,
        label: reference.status === 'source-backed'
          ? 'Vị trí tham khảo theo nguồn · chưa xác minh độc lập · chỉ dùng ước tính chim bay sơ bộ, không xác nhận lối vào hay đường đi'
          : 'Vị trí tham khảo đã xác minh · không nhất thiết là lối vào',
        sources: Array.isArray(reference.sources) ? reference.sources : [],
        transformation: reference.transformation || null
      });
    }
    if (place && place.accessPoint && place.accessPoint.coordinates) {
      points.push({
        key: place.key + ':access',
        role: 'access',
        status: 'verified',
        coordinates: place.accessPoint.coordinates,
        label: place.accessPoint.label || 'Lối vào/điểm tiếp cận đã xác minh',
        sources: Array.isArray(place.accessPoint.coordinates.sources) ? place.accessPoint.coordinates.sources : [],
        transformation: null
      });
    }
    if (!points.length && place && place.coordinates) {
      points.push({
        key: place.key + ':' + (place.coordinatesRole === 'access' ? 'access' : 'reference'),
        role: place.coordinatesRole === 'access' ? 'access' : 'reference',
        status: place.coordinates.status || 'verified',
        coordinates: place.coordinates,
        label: place.coordinatesRole === 'access'
          ? 'Lối vào/điểm tiếp cận đã xác minh'
          : 'Vị trí tham khảo đã xác minh · không nhất thiết là lối vào',
        sources: Array.isArray(place.coordinates.sources) ? place.coordinates.sources : [],
        transformation: place.coordinates.transformation || null
      });
    }
    return points;
  }

  function coordinateSummary(place) {
    var reference = place && place.referenceCoordinates;
    if (reference && reference.status === 'source-backed') {
      return 'vị trí tham khảo source-backed · dùng cho ước tính chim bay sơ bộ, không phải lối vào/đường đi chính xác';
    }
    if (!place || !place.coordinates) return 'chưa có tọa độ tham khảo có nguồn';
    var label = place.coordinatesRole === 'access'
      ? 'lối vào/điểm tiếp cận đã xác minh'
      : 'vị trí tham khảo đã xác minh, không nhất thiết là lối vào';
    return label + (place.coordinates.checkedOn ? ' · đối chiếu ' + place.coordinates.checkedOn : '');
  }

  function haversineKm(left, right) {
    if (!left || !right) return null;
    var latitude1Value = left.latitude === undefined ? left.lat : left.latitude;
    var longitude1Value = left.longitude === undefined ? left.lng : left.longitude;
    var latitude2Value = right.latitude === undefined ? right.lat : right.latitude;
    var longitude2Value = right.longitude === undefined ? right.lng : right.longitude;
    if (![latitude1Value, longitude1Value, latitude2Value, longitude2Value].every(function (value) {
      return typeof value === 'number' && Number.isFinite(value);
    })) return null;
    if (Math.abs(latitude1Value) > 90 || Math.abs(latitude2Value) > 90
      || Math.abs(longitude1Value) > 180 || Math.abs(longitude2Value) > 180) return null;

    var radians = Math.PI / 180;
    var latitude1 = latitude1Value * radians;
    var latitude2 = latitude2Value * radians;
    var latitudeDelta = (latitude2Value - latitude1Value) * radians;
    var longitudeDelta = (longitude2Value - longitude1Value) * radians;
    var a = Math.sin(latitudeDelta / 2) * Math.sin(latitudeDelta / 2)
      + Math.cos(latitude1) * Math.cos(latitude2) * Math.sin(longitudeDelta / 2) * Math.sin(longitudeDelta / 2);
    return 6371.0088 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(Math.max(0, 1 - a)));
  }

  function sortPlacesByProximity(places, anchorKey, anchorCoordinates) {
    if (!Array.isArray(places)) return [];
    var anchor = places.find(function (place) { return place && place.key === anchorKey && place.coordinates; });
    if (!anchor && anchorCoordinates) anchor = { key: anchorKey, coordinates: anchorCoordinates };
    if (!anchor) return places.slice();
    return places.map(function (place, index) {
      return { place: place, index: index, distance: place && place.coordinates ? haversineKm(anchor.coordinates, place.coordinates) : null };
    }).sort(function (left, right) {
      var leftDistance = left.distance === null ? Infinity : left.distance;
      var rightDistance = right.distance === null ? Infinity : right.distance;
      return leftDistance - rightDistance || left.index - right.index;
    }).map(function (item) { return item.place; });
  }

  function nearestNeighborOrder(places) {
    if (!Array.isArray(places)) return null;
    if (places.length < 2) return places.slice();
    if (places.some(function (place) { return !place || !place.coordinates; })) return null;
    var ordered = [places[0]];
    var remaining = places.slice(1);
    while (remaining.length) {
      var previous = ordered[ordered.length - 1];
      var bestIndex = -1;
      var bestDistance = Infinity;
      remaining.forEach(function (candidate, index) {
        var distance = haversineKm(previous.coordinates, candidate.coordinates);
        if (distance !== null && distance < bestDistance) {
          bestDistance = distance;
          bestIndex = index;
        }
      });
      if (bestIndex < 0) return null;
      ordered.push(remaining.splice(bestIndex, 1)[0]);
    }
    return ordered;
  }

  function suggestNearbyClusters(places, radiusKm) {
    var result = { clusters: [], isolated: [] };
    if (!Array.isArray(places) || typeof radiusKm !== 'number' || !Number.isFinite(radiusKm) || radiusKm <= 0) return result;
    var remaining = places.filter(function (place) { return place && place.coordinates; });

    while (remaining.length) {
      var bestAnchor = remaining[0];
      var bestNeighbors = [];
      remaining.forEach(function (anchor) {
        var neighbors = remaining.filter(function (place) {
          return place !== anchor && haversineKm(anchor.coordinates, place.coordinates) <= radiusKm;
        });
        if (neighbors.length > bestNeighbors.length) {
          bestAnchor = anchor;
          bestNeighbors = neighbors;
        }
      });
      if (!bestNeighbors.length) {
        result.isolated.push(remaining.shift());
        continue;
      }
      bestNeighbors.sort(function (left, right) {
        return haversineKm(bestAnchor.coordinates, left.coordinates) - haversineKm(bestAnchor.coordinates, right.coordinates);
      });
      var members = [bestAnchor].concat(bestNeighbors);
      result.clusters.push({ anchor: bestAnchor, members: members });
      var included = new Set(members);
      remaining = remaining.filter(function (place) { return !included.has(place); });
    }
    return result;
  }

  return {
    readVerifiedCoordinate: readVerifiedCoordinate,
    readSourceBackedReference: readSourceBackedReference,
    readPlaceCoordinates: readPlaceCoordinates,
    mapPointsForPlace: mapPointsForPlace,
    coordinateSummary: coordinateSummary,
    isAccessPoint: isAccessPoint,
    isReferencePoint: isReferencePoint,
    haversineKm: haversineKm,
    sortPlacesByProximity: sortPlacesByProximity,
    nearestNeighborOrder: nearestNeighborOrder,
    suggestNearbyClusters: suggestNearbyClusters
  };
});

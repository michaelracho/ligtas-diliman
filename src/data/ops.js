// Incident reporting and responder dispatch.
//
// Flow (matches DFD processes 3.0 and 4.0 in the proposal):
//   report/SOS -> Incident row (Reported) -> nearest suitable Responder is dispatched ->
//   Response row (Dispatched -> En Route -> On Site) -> Incident becomes Validated, then Responded.
//
// Responder movement is SIMULATED here: positions are interpolated along a real road route
// using the dispatch timestamp, so progress survives page reloads and works in any open tab.

import { db, getMeta } from './db';
import { haversine, nearestOf, pointAlong, polylineLength } from './geo';
import { getRoute, estimateRoute } from '../services/routing';

export const INCIDENT_TYPES = ['Medical', 'Fire', 'Security', 'Hazard', 'Other'];

const AGENCIES_FOR = {
  Medical: ['UP Health Service'],
  Fire: ['UP Diliman Fire Brigade'],
  Security: ['UP Diliman Police'],
  Hazard: ['UP Diliman Fire Brigade', 'Philippine Red Cross'],
  SOS: ['UP Diliman Police', 'UP Health Service'],
  Other: ['UP Diliman Police'],
};

const VEHICLE_SPEED = (30 * 1000) / 3600; // 30 km/h on campus roads, in m/s
export const HANDOFF_S = 6; // seconds between dispatch and the unit starting to move
export const ONSITE_HOLD_S = 150; // seconds a unit stays on site before it is released
const MAX_AUTO_DISPATCH_AGE_MS = 30 * 60 * 1000;

export function nearestEvacPoint(pos) {
  const found = nearestOf(
    pos,
    db.all('evacuation_points'),
    (p) => ({ lat: p.point_lat, lng: p.point_long }),
  );
  return found ? { ...found.item, distance: found.distance } : null;
}

export function createIncident({ user_id, type, description, lat, lng, media = null }) {
  const point = nearestEvacPoint({ lat, lng });
  const incident = db.insert('incidents', {
    user_id,
    point_id: point ? point.point_id : null,
    incident_type: type,
    incident_description: description,
    incident_lat: lat,
    incident_long: lng,
    incident_status: 'Reported',
    incident_timestamp: new Date().toISOString(),
    incident_media: media,
  });
  dispatchIncident(incident.incident_id).catch(() => {});
  return incident;
}

export function setIncidentStatus(incidentId, status) {
  return db.update('incidents', incidentId, { incident_status: status });
}

const inFlight = new Set();

function pickResponder(incident, explicitId) {
  const available = db.all('responders').filter((r) => r.responder_status === 'Available');
  if (explicitId) return db.get('responders', explicitId);
  const preferred = AGENCIES_FOR[incident.incident_type] || AGENCIES_FOR.Other;
  const pos = { lat: incident.incident_lat, lng: incident.incident_long };
  const pool = available.filter((r) => preferred.includes(r.responder_agency));
  const candidates = pool.length ? pool : available;
  const found = nearestOf(pos, candidates, (r) => ({ lat: r.responder_lat, lng: r.responder_long }));
  return found ? found.item : null;
}

// Dispatches a responder to an incident. Returns the Response row, or null if no unit is free.
export async function dispatchIncident(incidentId, responderId = null) {
  if (inFlight.has(incidentId)) return null;
  const incident = db.get('incidents', incidentId);
  if (!incident) return null;
  const responder = pickResponder(incident, responderId);
  if (!responder || responder.responder_status !== 'Available') return null;

  inFlight.add(incidentId);
  // Reserve the unit immediately so a second dispatch cannot pick it while the route loads.
  db.update('responders', responder.responder_id, { responder_status: 'Busy' });
  try {
    const from = { lat: responder.responder_lat, lng: responder.responder_long };
    const to = { lat: incident.incident_lat, lng: incident.incident_long };
    let route;
    try {
      route = await getRoute(from, to, 'car', 3500);
    } catch {
      route = estimateRoute(from, to);
    }
    const distance = route.distance || polylineLength(route.coords);
    const response = db.insert('responses', {
      incident_id: incidentId,
      responder_id: responder.responder_id,
      response_dispatch_time: new Date().toISOString(),
      response_arrival_time: null,
      response_status: 'Dispatched',
      route_coords: route.coords,
      route_distance_m: Math.round(distance),
      route_source: route.source,
      travel_seconds: Math.max(20, distance / VEHICLE_SPEED),
      sim_speed: getMeta('simSpeed', 1),
      response_released: false,
    });
    if (incident.incident_status === 'Reported') setIncidentStatus(incidentId, 'Validated');
    return response;
  } catch (e) {
    db.update('responders', responder.responder_id, { responder_status: 'Available' });
    throw e;
  } finally {
    inFlight.delete(incidentId);
  }
}

// Where is a dispatched unit right now? Pure function of the stored timestamps.
export function progressOf(response, now = Date.now()) {
  const speed = response.sim_speed || 1;
  const elapsed = ((now - Date.parse(response.response_dispatch_time)) / 1000) * speed;
  if (elapsed < HANDOFF_S) {
    return {
      phase: 'Dispatched',
      fraction: 0,
      etaSeconds: (HANDOFF_S - elapsed + response.travel_seconds) / speed,
    };
  }
  const travelled = elapsed - HANDOFF_S;
  const fraction = Math.min(1, travelled / response.travel_seconds);
  return {
    phase: fraction >= 1 ? 'On Site' : 'En Route',
    fraction,
    etaSeconds: Math.max(0, response.travel_seconds - travelled) / speed,
    onSiteSeconds: fraction >= 1 ? (travelled - response.travel_seconds) / speed : 0,
  };
}

export function releaseResponse(responseId) {
  const resp = db.get('responses', responseId);
  if (!resp || resp.response_released) return;
  db.update('responses', responseId, { response_released: true });
  const responder = db.get('responders', resp.responder_id);
  if (responder) {
    db.update('responders', responder.responder_id, {
      responder_status: 'Available',
      responder_lat: responder.base_lat,
      responder_long: responder.base_long,
    });
  }
}

export function activeResponsesFor(incidentId) {
  return db.all('responses').filter((r) => r.incident_id === incidentId && !r.response_released);
}

// Called about once a second from the app shell. Applies status changes and moves units.
export function tick(now = Date.now()) {
  for (const resp of db.all('responses')) {
    if (resp.response_released) continue;
    const p = progressOf(resp, now);
    const responder = db.get('responders', resp.responder_id);

    if (p.phase === 'On Site') {
      if (resp.response_status !== 'On Site') {
        const end = resp.route_coords[resp.route_coords.length - 1];
        db.update('responses', resp.response_id, {
          response_status: 'On Site',
          response_arrival_time: new Date().toISOString(),
        });
        if (responder) db.update('responders', responder.responder_id, { responder_lat: end[0], responder_long: end[1] });
        setIncidentStatus(resp.incident_id, 'Responded');
      }
      if (p.onSiteSeconds >= ONSITE_HOLD_S) releaseResponse(resp.response_id);
      continue;
    }

    if (p.phase === 'En Route') {
      if (resp.response_status !== 'En Route') db.update('responses', resp.response_id, { response_status: 'En Route' });
      const pos = pointAlong(resp.route_coords, p.fraction);
      if (responder && pos) {
        db.update('responders', responder.responder_id, { responder_lat: pos.lat, responder_long: pos.lng });
      }
    }
  }

  // Reports that came in while every unit was busy are dispatched as soon as one frees up.
  const hasFree = db.all('responders').some((r) => r.responder_status === 'Available');
  if (hasFree) {
    for (const inc of db.all('incidents')) {
      if (inc.incident_status !== 'Reported') continue;
      if (now - Date.parse(inc.incident_timestamp) > MAX_AUTO_DISPATCH_AGE_MS) continue;
      if (db.all('responses').some((r) => r.incident_id === inc.incident_id)) continue;
      dispatchIncident(inc.incident_id).catch(() => {});
      break;
    }
  }
}

export function distanceBetween(a, b) {
  return haversine(a, b);
}

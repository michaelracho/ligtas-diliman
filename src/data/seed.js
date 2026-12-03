// Starting data: evacuation points and responder units for UP Diliman.
//
// IMPORTANT: coordinates are approximate placements taken from OpenStreetMap place positions
// (checked December 2026) and are not an official
// UP Diliman evacuation plan. Each college/unit has its own designated assembly area, so
// users are told to confirm with their building marshals.

import { db, getMeta, setMeta } from './db';

export const SEED_VERSION = 3;

export const EVACUATION_POINTS = [
  { point_name: 'Sunken Garden', point_capacity: 5000, point_lat: 14.6552, point_long: 121.07227, point_note: 'Large open lawn near the Academic Oval.' },
  { point_name: 'Quezon Hall Plaza (Oblation)', point_capacity: 1500, point_lat: 14.65482, point_long: 121.06511, point_note: 'Open plaza in front of Quezon Hall.' },
  { point_name: 'Palma Hall Parking Lot', point_capacity: 400, point_lat: 14.65343, point_long: 121.06946, point_note: 'Assembly area for Palma Hall occupants.' },
  { point_name: 'Melchor Hall Parking', point_capacity: 200, point_lat: 14.65646, point_long: 121.06948, point_note: 'Assembly area for the Melchor Hall (Engineering) area.' },
  { point_name: 'UP Track Oval', point_capacity: 3000, point_lat: 14.65959, point_long: 121.06598, point_note: 'Open field and track near the football pitch.' },
];

// Units are simulated. Positions are the home bases; they move when dispatched.
export const RESPONDERS = [
  { responder_agency: 'UP Health Service', responder_unit: 'Ambulance 1', base_lat: 14.65998, base_long: 121.07105 },
  { responder_agency: 'UP Diliman Fire Brigade', responder_unit: 'Fire Truck 1', base_lat: 14.65211, base_long: 121.06576 },
  { responder_agency: 'UP Diliman Police', responder_unit: 'Patrol 1', base_lat: 14.65208, base_long: 121.06542 },
  { responder_agency: 'UP Diliman Police', responder_unit: 'Patrol 2', base_lat: 14.6549, base_long: 121.069 },
  { responder_agency: 'Philippine Red Cross', responder_unit: 'Rescue Unit 1', base_lat: 14.6515, base_long: 121.05888 },
];

export function ensureSeed() {
  if (getMeta('seedVersion', 0) === SEED_VERSION) return;
  db.replaceAll(
    'evacuation_points',
    EVACUATION_POINTS.map((p, i) => ({ point_id: i + 1, ...p })),
  );
  db.replaceAll(
    'responders',
    RESPONDERS.map((r, i) => ({
      responder_id: i + 1,
      ...r,
      responder_status: 'Available',
      responder_lat: r.base_lat,
      responder_long: r.base_long,
    })),
  );
  db.replaceAll('responses', []);
  setMeta('seedVersion', SEED_VERSION);
}

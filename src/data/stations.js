// Official operational MRT Line 6 corridor (16 stations: Uttara North to Motijheel)
export const STATIONS = [
  "Uttara North",
  "Uttara Center",
  "Uttara South",
  "Pallabi",
  "Mirpur 11",
  "Mirpur 10",
  "Kazipara",
  "Shewrapara",
  "Agargaon",
  "Bijoy Sarani",
  "Farmgate",
  "Karwan Bazar",
  "Shahbag",
  "Dhaka University",
  "Bangladesh Secretariat",
  "Motijheel",
];

// Official DMTCL MRT Line 6 fare parameters (BDT)
export const MIN_FARE = 20;
export const MAX_FARE = 100;
export const PASS_DISCOUNT_RATE = 0.1; // 10% discount for MRT Pass / Rapid Pass

// Symmetric 16x16 official DMTCL single-journey fare matrix (BDT)
export const FARE_MATRIX = [
  // UN   UC   US   PL  M11  M10   KP   SP   AG   BS   FG   KB   SB   DU  SEC   MJ
  [   0,  20,  20,  30,  30,  40,  40,  50,  60,  60,  70,  80,  80,  90,  90, 100], // Uttara North
  [  20,   0,  20,  20,  30,  30,  40,  40,  50,  60,  60,  70,  70,  80,  90,  90], // Uttara Center
  [  20,  20,   0,  20,  20,  30,  30,  40,  40,  50,  60,  60,  70,  70,  80,  90], // Uttara South
  [  30,  20,  20,   0,  20,  20,  20,  30,  30,  40,  50,  50,  60,  60,  70,  80], // Pallabi
  [  30,  30,  20,  20,   0,  20,  20,  20,  30,  30,  40,  50,  50,  60,  60,  70], // Mirpur 11
  [  40,  30,  30,  20,  20,   0,  20,  20,  20,  30,  30,  40,  50,  50,  60,  60], // Mirpur 10
  [  40,  40,  30,  20,  20,  20,   0,  20,  20,  20,  30,  30,  40,  40,  50,  50], // Kazipara
  [  50,  40,  40,  30,  20,  20,  20,   0,  20,  20,  20,  30,  30,  40,  40,  50], // Shewrapara
  [  60,  50,  40,  30,  30,  20,  20,  20,   0,  20,  20,  20,  30,  30,  40,  40], // Agargaon
  [  60,  60,  50,  40,  30,  30,  20,  20,  20,   0,  20,  20,  20,  30,  30,  40], // Bijoy Sarani
  [  70,  60,  60,  50,  40,  30,  30,  20,  20,  20,   0,  20,  20,  20,  20,  30], // Farmgate
  [  80,  70,  60,  50,  50,  40,  30,  30,  20,  20,  20,   0,  20,  20,  20,  20], // Karwan Bazar
  [  80,  70,  70,  60,  50,  50,  40,  30,  30,  20,  20,  20,   0,  20,  20,  20], // Shahbag
  [  90,  80,  70,  60,  60,  50,  40,  40,  30,  30,  20,  20,  20,   0,  20,  20], // Dhaka University
  [  90,  90,  80,  70,  60,  60,  50,  40,  40,  30,  20,  20,  20,  20,   0,  20], // Bangladesh Secretariat
  [ 100,  90,  90,  80,  70,  60,  50,  50,  40,  40,  30,  20,  20,  20,  20,   0], // Motijheel
];

export function computeStops(from, to) {
  if (!from || !to || from === to) return 0;
  const i = STATIONS.indexOf(from);
  const j = STATIONS.indexOf(to);
  if (i === -1 || j === -1) return 0;
  return Math.abs(i - j);
}

export function computeFare(from, to, { usePass = false } = {}) {
  if (!from || !to || from === to) return 0;
  const i = STATIONS.indexOf(from);
  const j = STATIONS.indexOf(to);
  if (i === -1 || j === -1) return 0;
  const standardFare = FARE_MATRIX[i][j] ?? 0;
  if (!usePass) return standardFare;
  return Math.round(standardFare * (1 - PASS_DISCOUNT_RATE) * 100) / 100;
}

export function computeFareBreakdown(from, to) {
  const stops = computeStops(from, to);
  if (stops === 0) {
    return { stops: 0, standardFare: 0, passFare: 0, savings: 0 };
  }
  const standardFare = computeFare(from, to, { usePass: false });
  const passFare = computeFare(from, to, { usePass: true });
  const savings = Math.round((standardFare - passFare) * 100) / 100;
  return { stops, standardFare, passFare, savings };
}

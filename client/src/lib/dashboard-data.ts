export interface Paramedic {
  id: string;
  name: string;
  age: number;
  gender: "M" | "F";
  bloodType: string;
  zone: string;
  lat: number;
  lng: number;
  status: "ok" | "warning" | "critical";
  hr: number;
  spo2: number;
  temp: number;
  bp: string;
  steps: number;
  battery: number;
  fallDetected: boolean;
  sos: boolean;
  riskScore: number;
  shiftHours: number;
}

export interface Alert {
  type: "critical" | "warning";
  title: string;
  desc: string;
  time: string;
  paramedicId: string;
}

export const paramedics: Paramedic[] = [
  { id: "P-001", name: "Omar Al-Rashid", age: 34, gender: "M", bloodType: "A+", zone: "Al-Malaz", lat: 24.692, lng: 46.723, status: "ok", hr: 78, spo2: 98, temp: 36.8, bp: "118/76", steps: 3240, battery: 82, fallDetected: false, sos: false, riskScore: 18, shiftHours: 4.2 },
  { id: "P-002", name: "Fatima Al-Zahrani", age: 28, gender: "F", bloodType: "O+", zone: "Al-Malaz", lat: 24.700, lng: 46.730, status: "warning", hr: 115, spo2: 95, temp: 37.4, bp: "130/88", steps: 5120, battery: 61, fallDetected: false, sos: false, riskScore: 62, shiftHours: 6.8 },
  { id: "P-003", name: "Khalid Al-Ghamdi", age: 41, gender: "M", bloodType: "B+", zone: "Al-Malaz", lat: 24.688, lng: 46.718, status: "critical", hr: 148, spo2: 91, temp: 38.6, bp: "156/102", steps: 8900, battery: 23, fallDetected: true, sos: false, riskScore: 91, shiftHours: 9.1 },
  { id: "P-004", name: "Nora Al-Otaibi", age: 31, gender: "F", bloodType: "AB-", zone: "Ad-Diriyah", lat: 24.730, lng: 46.575, status: "ok", hr: 72, spo2: 99, temp: 36.5, bp: "112/72", steps: 2100, battery: 91, fallDetected: false, sos: false, riskScore: 12, shiftHours: 2.1 },
  { id: "P-005", name: "Yazeed Al-Harbi", age: 37, gender: "M", bloodType: "O-", zone: "Ad-Diriyah", lat: 24.738, lng: 46.582, status: "ok", hr: 85, spo2: 97, temp: 36.9, bp: "122/80", steps: 4380, battery: 74, fallDetected: false, sos: false, riskScore: 29, shiftHours: 5.3 },
  { id: "P-006", name: "Aisha Al-Dosari", age: 26, gender: "F", bloodType: "A-", zone: "Qurtuba", lat: 24.756, lng: 46.650, status: "ok", hr: 69, spo2: 99, temp: 36.6, bp: "108/70", steps: 1870, battery: 88, fallDetected: false, sos: false, riskScore: 8, shiftHours: 1.8 },
  { id: "P-007", name: "Saleh Al-Mutairi", age: 44, gender: "M", bloodType: "B-", zone: "Qurtuba", lat: 24.762, lng: 46.656, status: "warning", hr: 108, spo2: 94, temp: 37.7, bp: "138/92", steps: 6700, battery: 45, fallDetected: false, sos: false, riskScore: 55, shiftHours: 8.0 },
  { id: "P-008", name: "Rana Al-Shehri", age: 29, gender: "F", bloodType: "O+", zone: "Al-Olaya", lat: 24.690, lng: 46.688, status: "ok", hr: 76, spo2: 98, temp: 36.7, bp: "116/74", steps: 3100, battery: 79, fallDetected: false, sos: false, riskScore: 15, shiftHours: 3.5 },
  { id: "P-009", name: "Tariq Al-Qahtani", age: 38, gender: "M", bloodType: "A+", zone: "Al-Olaya", lat: 24.695, lng: 46.694, status: "ok", hr: 82, spo2: 97, temp: 37.0, bp: "124/82", steps: 3950, battery: 66, fallDetected: false, sos: false, riskScore: 22, shiftHours: 4.9 },
  { id: "P-010", name: "Hind Al-Balawi", age: 33, gender: "F", bloodType: "AB+", zone: "Al-Naseem", lat: 24.715, lng: 46.765, status: "ok", hr: 74, spo2: 99, temp: 36.4, bp: "110/68", steps: 2600, battery: 93, fallDetected: false, sos: false, riskScore: 10, shiftHours: 2.7 },
];

export const alerts: Alert[] = [
  { type: "critical", title: "FALL DETECTED - P-003", desc: "Khalid Al-Ghamdi - Al-Malaz zone. No response for 40 seconds.", time: "14:23:07", paramedicId: "P-003" },
  { type: "critical", title: "CRITICAL VITALS - P-003", desc: "HR: 148 BPM / SpO2: 91% / Temp: 38.6C - All thresholds exceeded.", time: "14:23:10", paramedicId: "P-003" },
  { type: "warning", title: "ELEVATED HR - P-002", desc: "Fatima Al-Zahrani - HR 115 BPM for >8 minutes. Heat stress risk.", time: "14:19:45", paramedicId: "P-002" },
  { type: "warning", title: "LOW BATTERY - P-003", desc: "Khalid Al-Ghamdi - Watch battery at 23%. Data loss risk if not charged.", time: "14:15:30", paramedicId: "P-003" },
  { type: "warning", title: "ELEVATED HR - P-007", desc: "Saleh Al-Mutairi - HR 108 BPM / SpO2 94%. Monitoring recommended.", time: "14:10:12", paramedicId: "P-007" },
];

export function getVitalClass(val: number, warnThresh: number, critThresh?: number): string {
  if (critThresh && val >= critThresh) return "text-cmd-red";
  if (val >= warnThresh) return "text-cmd-amber";
  return "";
}

export function getSpO2Class(val: number): string {
  if (val < 92) return "text-cmd-red";
  if (val < 95) return "text-cmd-amber";
  return "";
}

export function getTempClass(val: number): string {
  if (val > 38.0) return "text-cmd-red";
  if (val > 37.5) return "text-cmd-amber";
  return "";
}

export function getBatteryClass(val: number): string {
  if (val < 25) return "text-cmd-red";
  if (val < 50) return "text-cmd-amber";
  return "";
}

export function getRiskColor(score: number): string {
  if (score > 70) return "#e8001a";
  if (score > 40) return "#f5a623";
  return "#00d67a";
}

export function getAiInsight(p: Paramedic): string {
  if (p.riskScore > 70) {
    return `CRITICAL: ${p.name} shows multi-system distress. HR ${p.hr} BPM with SpO2 ${p.spo2}% suggests cardiovascular overload. Immediate extraction recommended. ${p.fallDetected ? "Fall detection triggered - possible collapse event." : ""} Risk trajectory: escalating.`;
  }
  if (p.riskScore > 40) {
    return `WARNING: ${p.name} vitals trending above normal ranges. HR sustained at ${p.hr} BPM for extended period. Recommend hydration break and shade. Monitor for next 10 minutes. Risk trajectory: moderate-rising.`;
  }
  return `${p.name} vitals within normal parameters. All biomarkers stable. Current activity level appropriate for shift duration (${p.shiftHours}h). No intervention required.`;
}

export function generateHrData(baseHr: number, status: string): number[] {
  const points: number[] = [];
  for (let i = 0; i < 30; i++) {
    let variation: number;
    if (status === "critical") {
      variation = Math.sin(i * 0.5) * 20 + Math.random() * 15;
    } else if (status === "warning") {
      variation = Math.sin(i * 0.3) * 12 + Math.random() * 8;
    } else {
      variation = Math.sin(i * 0.2) * 5 + Math.random() * 4;
    }
    points.push(Math.round(baseHr + variation));
  }
  return points;
}

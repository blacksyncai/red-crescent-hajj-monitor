import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import { groups, personnel, alerts } from "@shared/schema";
import { count } from "drizzle-orm";

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle(pool);

const HOLY_SITES = {
  haram: { lat: 21.4225, lng: 39.8262 },
  mina: { lat: 21.4133, lng: 39.8933 },
  arafat: { lat: 21.3547, lng: 39.9842 },
  muzdalifah: { lat: 21.3891, lng: 39.9242 },
  jamarat: { lat: 21.4214, lng: 39.8769 },
  hub: { lat: 21.4200, lng: 39.8300 },
};

const GROUP_DATA = [
  { name: "Grand Mosque Medical", description: "Emergency response and health monitoring within Al-Masjid al-Haram", color: "#ef4444", region: "Makkah - Haram", center: HOLY_SITES.haram, count: [30, 50] },
  { name: "Mina Camp Support", description: "General health checks and hydration monitoring in Mina tents", color: "#0ea5e9", region: "Mina", center: HOLY_SITES.mina, count: [150, 200] },
  { name: "Arafat Health Station", description: "Heat stroke prevention and vital monitoring at Mount Arafat", color: "#f59e0b", region: "Arafat", center: HOLY_SITES.arafat, count: [120, 160] },
  { name: "Muzdalifah Response", description: "Mobile medical units tracking pilgrims in Muzdalifah", color: "#10b981", region: "Muzdalifah", center: HOLY_SITES.muzdalifah, count: [100, 140] },
  { name: "Jamarat Safety", description: "Crowd health and injury monitoring at the Jamarat Bridge", color: "#ec4899", region: "Makkah - Jamarat", center: HOLY_SITES.jamarat, count: [60, 80] },
  { name: "Transport Hub Clinics", description: "Health screening at Haramain High Speed Rail and bus stations", color: "#8b5cf6", region: "Makkah - Hub", center: HOLY_SITES.hub, count: [30, 50] },
  { name: "Volunteer Medics", description: "Coordinating volunteer medical staff across all holy sites", color: "#06b6d4", region: "Holy Sites", center: HOLY_SITES.haram, count: [40, 60] },
  { name: "Elderly Pilgrim Care", description: "Specialized monitoring for high-risk senior pilgrims", color: "#a855f7", region: "Makkah", center: HOLY_SITES.haram, count: [50, 70] },
];

const FIRST_NAMES_M = ["Omar", "Khalid", "Yazeed", "Saleh", "Tariq", "Faisal", "Mohammed", "Abdullah", "Saud", "Nasser", "Badr", "Hamad", "Sultan", "Waleed", "Rashed", "Turki", "Majed", "Fahad", "Saad", "Nawaf", "Bandar", "Mishal", "Bader", "Abdulaziz"];
const FIRST_NAMES_F = ["Fatima", "Nora", "Aisha", "Rana", "Hind", "Sara", "Nouf", "Lama", "Reema", "Dalal", "Maha", "Hessa", "Reem", "Abeer", "Wafa", "Mona", "Latifa", "Haifa", "Lamia", "Deema", "Arwa", "Ghada", "Jouri", "Asma"];
const LAST_NAMES = ["Al-Rashid", "Al-Zahrani", "Al-Ghamdi", "Al-Otaibi", "Al-Harbi", "Al-Dosari", "Al-Mutairi", "Al-Shehri", "Al-Qahtani", "Al-Balawi", "Al-Malki", "Al-Shamrani", "Al-Yami", "Al-Shahrani", "Al-Subai", "Al-Jumaah", "Al-Dhaheri", "Al-Saud", "Al-Tamimi", "Al-Anazi"];
const BLOOD_TYPES = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

function rand(min: number, max: number) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function pick<T>(arr: T[]): T { return arr[Math.floor(Math.random() * arr.length)]; }
function randFloat(min: number, max: number, dec = 1) { return parseFloat((min + Math.random() * (max - min)).toFixed(dec)); }

function generatePersonnel(idx: number, groupId: number, region: string, center: { lat: number, lng: number }) {
  const gender = Math.random() > 0.5 ? "M" : "F";
  const firstName = gender === "M" ? pick(FIRST_NAMES_M) : pick(FIRST_NAMES_F);
  const lastName = pick(LAST_NAMES);
  const name = `${firstName} ${lastName}`;

  const statusRoll = Math.random();
  let status: string, hr: number, spo2: number, temp: number, riskScore: number;

  if (statusRoll < 0.05) {
    status = "critical";
    hr = rand(130, 165);
    spo2 = rand(85, 92);
    temp = randFloat(38.2, 39.5, 1);
    riskScore = rand(75, 98);
  } else if (statusRoll < 0.18) {
    status = "warning";
    hr = rand(100, 130);
    spo2 = rand(92, 95);
    temp = randFloat(37.3, 38.2, 1);
    riskScore = rand(40, 74);
  } else {
    status = "ok";
    hr = rand(60, 95);
    spo2 = rand(96, 100);
    temp = randFloat(36.2, 37.2, 1);
    riskScore = rand(2, 30);
  }

  const bpSys = status === "critical" ? rand(145, 180) : status === "warning" ? rand(130, 150) : rand(105, 130);
  const bpDia = status === "critical" ? rand(95, 110) : status === "warning" ? rand(85, 98) : rand(65, 85);

  const latOffset = (Math.random() - 0.5) * 0.015;
  const lngOffset = (Math.random() - 0.5) * 0.02;

  const roleRoll = Math.random();
  let role: string;
  if (roleRoll < 0.08) role = "paramedic";
  else if (roleRoll < 0.12) role = "doctor";
  else if (roleRoll < 0.16) role = "nurse";
  else role = "pilgrim";

  return {
    externalId: `HC-${String(idx).padStart(4, "0")}`,
    name,
    age: role === "pilgrim" ? rand(22, 72) : rand(25, 55),
    gender,
    bloodType: pick(BLOOD_TYPES),
    groupId,
    zone: region,
    lat: center.lat + latOffset,
    lng: center.lng + lngOffset,
    status: role !== "pilgrim" ? "ok" : status,
    hr: role !== "pilgrim" ? rand(60, 85) : hr,
    spo2: role !== "pilgrim" ? rand(97, 100) : spo2,
    temp: role !== "pilgrim" ? randFloat(36.2, 36.9, 1) : temp,
    bp: `${bpSys}/${bpDia}`,
    steps: rand(500, 12000),
    battery: role !== "pilgrim" ? rand(60, 100) : rand(15, 100),
    fallDetected: status === "critical" && role === "pilgrim" && Math.random() > 0.6,
    riskScore: role !== "pilgrim" ? rand(0, 10) : riskScore,
    role,
    shiftHours: randFloat(0.5, 10, 1),
    isActive: Math.random() > 0.05,
  };
}

export async function seedDatabase() {
  const [existing] = await db.select({ count: count() }).from(personnel);
  if (existing && existing.count > 0) {
    console.log(`Database already has ${existing.count} personnel, skipping seed.`);
    return;
  }

  console.log("Seeding database with Hajj health monitoring data...");

  const groupsToInsert = GROUP_DATA.map(({ name, description, color, region }) => ({ name, description, color, region }));
  const createdGroups = await db.insert(groups).values(groupsToInsert).returning();
  console.log(`Created ${createdGroups.length} groups`);

  const personnelData = [];
  let idx = 1;
  for (let i = 0; i < createdGroups.length; i++) {
    const group = createdGroups[i];
    const groupMeta = GROUP_DATA[i];
    const personnelCount = rand(groupMeta.count[0], groupMeta.count[1]);
    for (let j = 0; j < personnelCount; j++) {
      personnelData.push(generatePersonnel(idx++, group.id, group.region || "Holy Sites", groupMeta.center));
    }
  }

  const createdPersonnel = await db.insert(personnel).values(personnelData).returning();
  console.log(`Created ${createdPersonnel.length} personnel`);

  const alertData = [];
  for (const p of createdPersonnel) {
    if (p.status === "critical") {
      alertData.push({
        type: "critical",
        title: `CRITICAL VITALS - ${p.externalId}`,
        description: `${p.name} - HR: ${p.hr} BPM / SpO2: ${p.spo2}% / Temp: ${p.temp}C. Multiple thresholds exceeded.`,
        personnelId: p.id,
        acknowledged: false,
      });
      if (p.fallDetected) {
        alertData.push({
          type: "critical",
          title: `FALL DETECTED - ${p.externalId}`,
          description: `${p.name} - ${p.zone} zone. Movement sensor triggered, no response.`,
          personnelId: p.id,
          acknowledged: false,
        });
      }
    } else if (p.status === "warning") {
      alertData.push({
        type: "warning",
        title: `ELEVATED VITALS - ${p.externalId}`,
        description: `${p.name} - HR ${p.hr} BPM. Monitor recommended.`,
        personnelId: p.id,
        acknowledged: false,
      });
    }
    if (p.battery < 25) {
      alertData.push({
        type: "warning",
        title: `LOW BATTERY - ${p.externalId}`,
        description: `${p.name} - Device battery at ${p.battery}%. Data loss risk.`,
        personnelId: p.id,
        acknowledged: false,
      });
    }
  }

  if (alertData.length > 0) {
    await db.insert(alerts).values(alertData);
    console.log(`Created ${alertData.length} alerts`);
  }

  console.log("Seed complete!");
}

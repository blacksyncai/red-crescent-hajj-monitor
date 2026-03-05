import { eq, like, desc, asc, and, sql, count } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import {
  groups, personnel, alerts,
  type Group, type InsertGroup,
  type Personnel, type InsertPersonnel,
  type Alert, type InsertAlert,
} from "@shared/schema";

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle(pool);

export interface IStorage {
  getGroups(): Promise<Group[]>;
  getGroup(id: number): Promise<Group | undefined>;
  createGroup(group: InsertGroup): Promise<Group>;
  updateGroup(id: number, group: Partial<InsertGroup>): Promise<Group | undefined>;
  deleteGroup(id: number): Promise<boolean>;

  getPersonnel(opts?: { groupId?: number; status?: string; search?: string; limit?: number; offset?: number }): Promise<{ data: Personnel[]; total: number }>;
  getPersonnelById(id: number): Promise<Personnel | undefined>;
  createPersonnel(p: InsertPersonnel): Promise<Personnel>;
  updatePersonnel(id: number, p: Partial<InsertPersonnel>): Promise<Personnel | undefined>;
  deletePersonnel(id: number): Promise<boolean>;

  getAlerts(opts?: { acknowledged?: boolean; limit?: number }): Promise<Alert[]>;
  createAlert(a: InsertAlert): Promise<Alert>;
  acknowledgeAlert(id: number): Promise<Alert | undefined>;

  getStats(): Promise<{
    total: number;
    active: number;
    ok: number;
    warning: number;
    critical: number;
    groupCount: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  async getGroups(): Promise<Group[]> {
    return db.select().from(groups).orderBy(asc(groups.name));
  }

  async getGroup(id: number): Promise<Group | undefined> {
    const [group] = await db.select().from(groups).where(eq(groups.id, id));
    return group;
  }

  async createGroup(group: InsertGroup): Promise<Group> {
    const [created] = await db.insert(groups).values(group).returning();
    return created;
  }

  async updateGroup(id: number, data: Partial<InsertGroup>): Promise<Group | undefined> {
    const [updated] = await db.update(groups).set(data).where(eq(groups.id, id)).returning();
    return updated;
  }

  async deleteGroup(id: number): Promise<boolean> {
    const result = await db.delete(groups).where(eq(groups.id, id));
    return true;
  }

  async getPersonnel(opts?: { groupId?: number; status?: string; search?: string; limit?: number; offset?: number }): Promise<{ data: Personnel[]; total: number }> {
    const conditions = [];
    if (opts?.groupId) conditions.push(eq(personnel.groupId, opts.groupId));
    if (opts?.status) conditions.push(eq(personnel.status, opts.status));
    if (opts?.search) conditions.push(like(personnel.name, `%${opts.search}%`));

    const where = conditions.length > 0 ? and(...conditions) : undefined;

    const [totalResult] = await db.select({ count: count() }).from(personnel).where(where);
    const total = totalResult?.count ?? 0;

    let query = db.select().from(personnel).where(where).orderBy(
      desc(sql`CASE WHEN ${personnel.status} = 'critical' THEN 0 WHEN ${personnel.status} = 'warning' THEN 1 ELSE 2 END`),
      asc(personnel.name)
    );

    if (opts?.limit) {
      query = query.limit(opts.limit) as any;
    }
    if (opts?.offset) {
      query = query.offset(opts.offset) as any;
    }

    const data = await query;
    return { data, total };
  }

  async getPersonnelById(id: number): Promise<Personnel | undefined> {
    const [p] = await db.select().from(personnel).where(eq(personnel.id, id));
    return p;
  }

  async createPersonnel(p: InsertPersonnel): Promise<Personnel> {
    const [created] = await db.insert(personnel).values(p).returning();
    return created;
  }

  async updatePersonnel(id: number, data: Partial<InsertPersonnel>): Promise<Personnel | undefined> {
    const [updated] = await db.update(personnel).set({ ...data, lastUpdated: new Date() }).where(eq(personnel.id, id)).returning();
    return updated;
  }

  async deletePersonnel(id: number): Promise<boolean> {
    await db.delete(personnel).where(eq(personnel.id, id));
    return true;
  }

  async getAlerts(opts?: { acknowledged?: boolean; limit?: number }): Promise<Alert[]> {
    const conditions = [];
    if (opts?.acknowledged !== undefined) conditions.push(eq(alerts.acknowledged, opts.acknowledged));

    const where = conditions.length > 0 ? and(...conditions) : undefined;

    let query = db.select().from(alerts).where(where).orderBy(desc(alerts.createdAt));

    if (opts?.limit) {
      query = query.limit(opts.limit) as any;
    }

    return query;
  }

  async createAlert(a: InsertAlert): Promise<Alert> {
    const [created] = await db.insert(alerts).values(a).returning();
    return created;
  }

  async acknowledgeAlert(id: number): Promise<Alert | undefined> {
    const [updated] = await db.update(alerts).set({ acknowledged: true }).where(eq(alerts.id, id)).returning();
    return updated;
  }

  async getStats(): Promise<{ total: number; active: number; ok: number; warning: number; critical: number; groupCount: number }> {
    const [totalResult] = await db.select({ count: count() }).from(personnel);
    const [activeResult] = await db.select({ count: count() }).from(personnel).where(eq(personnel.isActive, true));
    const [okResult] = await db.select({ count: count() }).from(personnel).where(eq(personnel.status, "ok"));
    const [warnResult] = await db.select({ count: count() }).from(personnel).where(eq(personnel.status, "warning"));
    const [critResult] = await db.select({ count: count() }).from(personnel).where(eq(personnel.status, "critical"));
    const [groupResult] = await db.select({ count: count() }).from(groups);

    return {
      total: totalResult?.count ?? 0,
      active: activeResult?.count ?? 0,
      ok: okResult?.count ?? 0,
      warning: warnResult?.count ?? 0,
      critical: critResult?.count ?? 0,
      groupCount: groupResult?.count ?? 0,
    };
  }
}

export const storage = new DatabaseStorage();

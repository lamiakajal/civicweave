import {
  DEPARTMENT_DEFINITIONS,
  ISSUE_STATUSES,
  getDefaultDepartmentCode,
  isPlausibleCoordinates,
  type Coordinates,
  type DepartmentCode,
  type IssueCategory,
  type IssuePriority,
  type IssueStatus,
  type Role,
  type TaskStatus,
} from "@/domain";

/**
 * Deterministic sample-data generator. It performs no I/O: the seed script turns
 * the result into database documents. Every person, place and report is fictional.
 */

export interface SeedOptions {
  seed?: number;
  now?: Date;
  center?: Coordinates;
  radiusKm?: number;
  issueCount?: number;
  staffPerDepartment?: number;
  citizenCount?: number;
}

export interface SeedDepartment {
  key: string;
  code: DepartmentCode;
  name: string;
  description: string;
  managerKey: string;
}

export interface SeedUser {
  key: string;
  name: string;
  email: string;
  role: Role;
  departmentKey: string | null;
  isDemo: boolean;
  createdAt: Date;
}

export interface SeedLocation {
  key: string;
  name: string;
  area: string;
  coordinates: Coordinates;
}

export interface SeedHistoryEntry {
  fromStatus: IssueStatus | null;
  toStatus: IssueStatus;
  actorKey: string;
  actorRole: Role;
  note?: string;
  internal: boolean;
  at: Date;
}

export interface SeedTaskNote {
  authorKey: string;
  text: string;
  internal: boolean;
  at: Date;
}

export interface SeedTask {
  assigneeKey: string;
  assignedByKey: string;
  status: TaskStatus;
  assignedAt: Date;
  completedAt?: Date;
  notes: SeedTaskNote[];
}

export interface SeedFeedback {
  rating: number;
  comment?: string;
  at: Date;
}

export interface SeedIssue {
  key: string;
  referenceNumber: number;
  title: string;
  description: string;
  category: IssueCategory;
  priority: IssuePriority;
  status: IssueStatus;
  departmentKey: string;
  reporterKey: string;
  assigneeKey?: string;
  locationKey: string;
  address: string;
  area: string;
  coordinates: Coordinates;
  createdAt: Date;
  updatedAt: Date;
  verifiedAt?: Date;
  resolvedAt?: Date;
  closedAt?: Date;
  history: SeedHistoryEntry[];
  task?: SeedTask;
  feedback?: SeedFeedback;
}

export interface SeedData {
  departments: SeedDepartment[];
  users: SeedUser[];
  locations: SeedLocation[];
  issues: SeedIssue[];
  /** Deliberate near-duplicate reports, so duplicate suggestions have something to find. */
  duplicatePairs: { originalKey: string; duplicateKey: string }[];
}

export const DEMO_EMAILS = {
  admin: "admin.demo@sample.civicweave.test",
  manager: "manager.demo@sample.civicweave.test",
  staff: "staff.demo@sample.civicweave.test",
  citizen: "citizen.demo@sample.civicweave.test",
} as const;

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

const DEFAULT_CENTER: Coordinates = { latitude: 23.78, longitude: 90.4 };

const FIRST_NAMES = [
  "Amara", "Bilal", "Chen", "Dalia", "Elias", "Farah", "Gabriel", "Hana", "Ibrahim", "Jasmine",
  "Karim", "Leila", "Mateo", "Nadia", "Omar", "Priya", "Quinn", "Rafael", "Sana", "Tariq",
  "Uma", "Victor", "Wen", "Xavier", "Yasmin", "Zayd", "Anika", "Brian", "Camila", "Daniel",
  "Esther", "Felix", "Grace", "Hugo", "Imani", "Jonas", "Kavya", "Liam", "Mira", "Noor",
];

const LAST_NAMES = [
  "Ahmed", "Banerjee", "Costa", "Dubois", "Evans", "Fernandez", "Garcia", "Hossain", "Ito", "Jensen",
  "Khan", "Lopez", "Mukherjee", "Nguyen", "Okafor", "Petrov", "Rahman", "Silva", "Tanaka", "Usman",
  "Varga", "Wright", "Yilmaz", "Zhang", "Abbas", "Bose", "Clarke", "Das", "Ferreira", "Haddad",
];

const AREAS = ["North Ward", "Riverside", "Old Town", "Lakeview", "Station District", "Greenfield"];

const PLACE_TYPES = [
  "Market Junction", "Bus Stop", "School Road", "Community Park", "Bridge Approach",
  "Clinic Lane", "Library Square", "Station Road", "Canal Bank", "Playground Edge",
];

const CATEGORY_WEIGHTS: { value: IssueCategory; weight: number }[] = [
  { value: "road_damage", weight: 28 },
  { value: "streetlight", weight: 18 },
  { value: "drainage", weight: 18 },
  { value: "footpath", weight: 12 },
  { value: "waste_management", weight: 16 },
  { value: "public_infrastructure", weight: 8 },
];

const STATUS_WEIGHTS: { value: IssueStatus; weight: number }[] = [
  { value: "submitted", weight: 12 },
  { value: "under_review", weight: 12 },
  { value: "assigned", weight: 14 },
  { value: "in_progress", weight: 16 },
  { value: "resolved", weight: 14 },
  { value: "closed", weight: 32 },
];

const PRIORITY_WEIGHTS: { value: IssuePriority; weight: number }[] = [
  { value: "low", weight: 20 },
  { value: "normal", weight: 50 },
  { value: "high", weight: 22 },
  { value: "urgent", weight: 8 },
];

const ISSUE_TEXT: Record<IssueCategory, { titles: string[]; details: string[] }> = {
  road_damage: {
    titles: ["Deep pothole in the carriageway", "Cracked and sinking road surface", "Broken road edge near the junction", "Repeated patching has failed"],
    details: ["The hole is wide enough to damage tyres and is hard to see at night.", "Water collects here after rain and the surface keeps breaking up.", "Vehicles swerve to avoid it, which is dangerous for cyclists."],
  },
  streetlight: {
    titles: ["Streetlight not working", "Flickering light on the main road", "Dark stretch with two lights out", "Light pole leaning"],
    details: ["The light has been off for several nights and the area feels unsafe.", "It flickers on and off through the evening.", "The pole is tilted and the lamp head looks loose."],
  },
  drainage: {
    titles: ["Blocked drain overflowing", "Standing water after rain", "Open drain cover missing", "Smell from a clogged sewer line"],
    details: ["Water spills onto the road even after light rain.", "The cover is gone and the opening is a hazard for pedestrians.", "Debris has built up and the drain no longer carries water."],
  },
  footpath: {
    titles: ["Broken paving slabs on the footpath", "Footpath blocked by a collapsed section", "Uneven footpath, trip hazard", "Missing kerb ramp"],
    details: ["Several slabs are loose or missing, which is hard for wheelchairs and prams.", "People are forced to walk on the road.", "The edge has crumbled and the gap is wide."],
  },
  waste_management: {
    titles: ["Overflowing public bin", "Uncollected waste pile", "Illegal dumping on the corner", "Bin damaged and spilling"],
    details: ["Rubbish has been building up for days and is spreading across the pavement.", "The collection round seems to have been missed this week.", "Bulky items were dumped overnight and block part of the path."],
  },
  public_infrastructure: {
    titles: ["Damaged bus shelter", "Broken public bench", "Faded road sign unreadable", "Loose railing on the footbridge"],
    details: ["The panel is cracked and the roof leaks.", "The seat slats are broken and have sharp edges.", "The sign can no longer be read from a distance."],
  },
};

const REVIEW_NOTES = ["Location confirmed from the description.", "Photo and address match; routed to the department.", "Checked against open reports in the area."];
const ASSIGN_NOTES = ["Crew scheduled for the next available slot.", "Assigned to the nearest team.", "Materials requested before the visit."];
const WORK_NOTES = ["Arrived on site and marked off the area.", "Temporary barrier placed while materials are prepared.", "Repair in progress; part of the work is complete."];
const RESOLVE_NOTES = ["Repair completed and the area cleaned.", "Fault fixed and tested.", "Work finished; site left tidy."];
const REOPEN_NOTES = ["Reopened: the repair did not hold after the next rain.", "Reopened: the fault returned within days."];
const FEEDBACK_COMMENTS = ["Fixed quickly, thank you.", "Good result, though it took longer than I expected.", "The update messages were helpful.", "Still a little rough but much better."];

type Rng = ReturnType<typeof createRng>;

function createRng(seed: number) {
  let state = seed >>> 0;
  const next = (): number => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = (min: number, max: number) => Math.floor(next() * (max - min + 1)) + min;
  const pick = <T>(items: readonly T[]): T => items[Math.floor(next() * items.length)]!;
  const chance = (probability: number) => next() < probability;
  const weighted = <T>(items: readonly { value: T; weight: number }[]): T => {
    const total = items.reduce((sum, item) => sum + item.weight, 0);
    let roll = next() * total;
    for (const item of items) {
      roll -= item.weight;
      if (roll < 0) return item.value;
    }
    return items[items.length - 1]!.value;
  };
  const shuffle = <T>(items: readonly T[]): T[] => {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(next() * (i + 1));
      [copy[i], copy[j]] = [copy[j]!, copy[i]!];
    }
    return copy;
  };
  return { next, int, pick, chance, weighted, shuffle };
}

const slug = (text: string) => text.toLowerCase().replace(/[^a-z]/g, "");

/** Moves a point by a distance (meters) along a bearing (radians); accurate enough for city-scale jitter. */
function offset(origin: Coordinates, meters: number, bearing: number): Coordinates {
  const dLat = (meters * Math.cos(bearing)) / 111_320;
  const dLng = (meters * Math.sin(bearing)) / (111_320 * Math.cos((origin.latitude * Math.PI) / 180));
  return {
    latitude: Number((origin.latitude + dLat).toFixed(6)),
    longitude: Number((origin.longitude + dLng).toFixed(6)),
  };
}

function randomPointInDisc(rng: Rng, center: Coordinates, radiusKm: number): Coordinates {
  const distance = radiusKm * 1000 * Math.sqrt(rng.next());
  return offset(center, distance, rng.next() * 2 * Math.PI);
}

interface Step {
  to: IssueStatus;
  fromReopen?: boolean;
  delayHours: number;
}

const DELAY_RANGES_HOURS: [number, number][] = [
  [2, 48], // submitted -> under_review
  [4, 72], // under_review -> assigned
  [6, 96], // assigned -> in_progress
  [12, 240], // in_progress -> resolved
  [12, 120], // resolved -> closed
];

export function generateSeedData(options: SeedOptions = {}): SeedData {
  const rng = createRng(options.seed ?? 20260101);
  const now = options.now ?? new Date("2026-12-01T00:00:00.000Z");
  const center = options.center ?? DEFAULT_CENTER;
  const radiusKm = options.radiusKm ?? 6;
  const issueCount = options.issueCount ?? 120;
  const staffPerDepartment = options.staffPerDepartment ?? 5;
  const citizenCount = options.citizenCount ?? 40;

  const usedEmails = new Set<string>();
  let personCounter = 0;
  const makePerson = () => {
    const first = rng.pick(FIRST_NAMES);
    const last = rng.pick(LAST_NAMES);
    personCounter += 1;
    const email = `${slug(first)}.${slug(last)}.${personCounter}@sample.civicweave.test`;
    usedEmails.add(email);
    return { name: `${first} ${last}`, email };
  };
  const userCreatedAt = () => new Date(now.getTime() - rng.int(200, 400) * DAY);

  const users: SeedUser[] = [];
  const departments: SeedDepartment[] = [];

  users.push({
    key: "admin-1",
    name: "Demo Admin",
    email: DEMO_EMAILS.admin,
    role: "admin",
    departmentKey: null,
    isDemo: true,
    createdAt: userCreatedAt(),
  });

  DEPARTMENT_DEFINITIONS.forEach((definition, index) => {
    const departmentKey = `dept-${definition.code}`;
    const managerKey = `manager-${definition.code}`;
    const person = index === 0 ? { name: "Demo Manager", email: DEMO_EMAILS.manager } : makePerson();
    users.push({
      key: managerKey,
      ...person,
      role: "department_manager",
      departmentKey,
      isDemo: index === 0,
      createdAt: userCreatedAt(),
    });
    departments.push({
      key: departmentKey,
      code: definition.code,
      name: definition.name,
      description: definition.description,
      managerKey,
    });
    for (let n = 1; n <= staffPerDepartment; n += 1) {
      const isDemoStaff = index === 0 && n === 1;
      const staffPerson = isDemoStaff ? { name: "Demo Staff", email: DEMO_EMAILS.staff } : makePerson();
      users.push({
        key: `staff-${definition.code}-${n}`,
        ...staffPerson,
        role: "maintenance_staff",
        departmentKey,
        isDemo: isDemoStaff,
        createdAt: userCreatedAt(),
      });
    }
  });

  for (let n = 1; n <= citizenCount; n += 1) {
    const person = n === 1 ? { name: "Demo Citizen", email: DEMO_EMAILS.citizen } : makePerson();
    users.push({
      key: `citizen-${n}`,
      ...person,
      role: "citizen",
      departmentKey: null,
      isDemo: n === 1,
      createdAt: userCreatedAt(),
    });
  }

  const staffByDepartment = new Map<string, SeedUser[]>();
  for (const user of users) {
    if (user.role === "maintenance_staff" && user.departmentKey) {
      const list = staffByDepartment.get(user.departmentKey) ?? [];
      list.push(user);
      staffByDepartment.set(user.departmentKey, list);
    }
  }
  const managerByDepartment = new Map(departments.map((d) => [d.key, d.managerKey]));
  const departmentKeyByCode = new Map(departments.map((d) => [d.code, d.key]));
  const citizens = users.filter((user) => user.role === "citizen");

  const combos = AREAS.flatMap((area) => PLACE_TYPES.map((type) => ({ area, type })));
  const locations: SeedLocation[] = rng.shuffle(combos).slice(0, 30).map((combo, index) => ({
    key: `loc-${index + 1}`,
    name: `${combo.area.split(" ")[0]} ${combo.type}`,
    area: combo.area,
    coordinates: randomPointInDisc(rng, center, radiusKm),
  }));

  const issues: SeedIssue[] = [];

  for (let i = 0; i < issueCount; i += 1) {
    const category = rng.weighted(CATEGORY_WEIGHTS);
    const departmentKey = departmentKeyByCode.get(getDefaultDepartmentCode(category))!;
    const location = rng.pick(locations);
    const finalStatus = rng.weighted(STATUS_WEIGHTS);
    const finalIndex = ISSUE_STATUSES.indexOf(finalStatus);
    const reporter = rng.pick(citizens);
    const text = ISSUE_TEXT[category];

    const steps: Step[] = [];
    for (let s = 1; s <= finalIndex; s += 1) {
      const range = DELAY_RANGES_HOURS[s - 1]!;
      steps.push({ to: ISSUE_STATUSES[s]!, delayHours: rng.int(range[0], range[1]) });
      const reachedResolved = ISSUE_STATUSES[s] === "resolved";
      if (reachedResolved && finalIndex >= s && rng.chance(0.06)) {
        steps.push({ to: "in_progress", fromReopen: true, delayHours: rng.int(12, 72) });
        steps.push({ to: "resolved", delayHours: rng.int(24, 96) });
      }
    }

    const ageHours = rng.int(2, 180 * 24);
    const totalDelay = steps.reduce((sum, step) => sum + step.delayHours, 0);
    const scale = totalDelay > ageHours * 0.9 ? (ageHours * 0.9) / totalDelay : 1;
    const createdAt = new Date(now.getTime() - ageHours * HOUR);

    const managerKey = managerByDepartment.get(departmentKey)!;
    const staffList = staffByDepartment.get(departmentKey)!;
    const assignee = finalIndex >= 2 ? rng.pick(staffList) : undefined;

    const history: SeedHistoryEntry[] = [
      {
        fromStatus: null,
        toStatus: "submitted",
        actorKey: reporter.key,
        actorRole: "citizen",
        internal: false,
        at: createdAt,
      },
    ];

    let cursor = createdAt.getTime();
    let previous: IssueStatus = "submitted";
    for (const step of steps) {
      cursor += step.delayHours * scale * HOUR;
      let actorKey = managerKey;
      let actorRole: Role = "department_manager";
      let note: string | undefined;
      let internal = false;
      if (step.to === "under_review") {
        note = rng.chance(0.5) ? rng.pick(REVIEW_NOTES) : undefined;
      } else if (step.to === "assigned") {
        note = rng.pick(ASSIGN_NOTES);
        internal = true;
      } else if (step.to === "in_progress" && step.fromReopen) {
        note = rng.pick(REOPEN_NOTES);
      } else if (step.to === "in_progress") {
        actorKey = assignee!.key;
        actorRole = "maintenance_staff";
        note = rng.pick(WORK_NOTES);
      } else if (step.to === "resolved") {
        actorKey = assignee!.key;
        actorRole = "maintenance_staff";
        note = rng.pick(RESOLVE_NOTES);
      }
      history.push({
        fromStatus: previous,
        toStatus: step.to,
        actorKey,
        actorRole,
        ...(note ? { note } : {}),
        internal,
        at: new Date(cursor),
      });
      previous = step.to;
    }

    const timeOf = (status: IssueStatus, last = false): Date | undefined => {
      const matches = history.filter((entry) => entry.toStatus === status);
      return (last ? matches[matches.length - 1] : matches[0])?.at;
    };

    const priority = finalIndex >= 1 ? rng.weighted(PRIORITY_WEIGHTS) : "normal";
    const issue: SeedIssue = {
      key: `tmp-${i}`,
      referenceNumber: 0,
      title: rng.pick(text.titles),
      description: rng.pick(text.details),
      category,
      priority,
      status: finalStatus,
      departmentKey,
      reporterKey: reporter.key,
      ...(assignee ? { assigneeKey: assignee.key } : {}),
      locationKey: location.key,
      address: `Near ${location.name}, ${location.area}, Sample City`,
      area: location.area,
      coordinates: offset(location.coordinates, rng.int(5, 60), rng.next() * 2 * Math.PI),
      createdAt,
      updatedAt: history[history.length - 1]!.at,
      history,
    };
    const verifiedAt = timeOf("under_review");
    if (verifiedAt) issue.verifiedAt = verifiedAt;
    const resolvedAt = timeOf("resolved", true);
    if (resolvedAt) issue.resolvedAt = resolvedAt;
    const closedAt = timeOf("closed");
    if (closedAt) issue.closedAt = closedAt;

    if (assignee) {
      const assignedAt = timeOf("assigned")!;
      const taskStatus: TaskStatus =
        finalStatus === "assigned" ? "assigned" : finalStatus === "in_progress" ? "in_progress" : "completed";
      const task: SeedTask = {
        assigneeKey: assignee.key,
        assignedByKey: managerKey,
        status: taskStatus,
        assignedAt,
        notes: [],
      };
      if (taskStatus === "completed" && resolvedAt) task.completedAt = resolvedAt;
      const startedAt = timeOf("in_progress");
      if (startedAt) {
        const noteAt = new Date(Math.min(startedAt.getTime() + rng.int(1, 6) * HOUR, (resolvedAt ?? now).getTime()));
        task.notes.push({ authorKey: assignee.key, text: rng.pick(WORK_NOTES), internal: rng.chance(0.4), at: noteAt });
      }
      issue.task = task;
    }

    if (finalStatus === "closed" && closedAt && rng.chance(0.65)) {
      const rating = rng.weighted([
        { value: 5, weight: 35 },
        { value: 4, weight: 30 },
        { value: 3, weight: 15 },
        { value: 2, weight: 10 },
        { value: 1, weight: 10 },
      ]);
      const at = new Date(Math.min(closedAt.getTime() + rng.int(1, 72) * HOUR, now.getTime()));
      issue.feedback = {
        rating,
        ...(rng.chance(0.6) ? { comment: rng.pick(FEEDBACK_COMMENTS) } : {}),
        at,
      };
    }

    issues.push(issue);
  }

  issues.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  issues.forEach((issue, index) => {
    issue.referenceNumber = index + 1;
    issue.key = `issue-${index + 1}`;
  });

  // Make a few later, still-unreviewed reports near-duplicates of open ones.
  const duplicatePairs: SeedData["duplicatePairs"] = [];
  const originals = rng.shuffle(
    issues.filter((issue) => ["under_review", "assigned", "in_progress"].includes(issue.status)),
  );
  const unusedSubmitted = issues.filter((issue) => issue.status === "submitted");
  for (const original of originals) {
    if (duplicatePairs.length >= 6) break;
    const index = unusedSubmitted.findIndex((candidate) => candidate.createdAt > original.createdAt);
    if (index === -1) continue;
    const duplicate = unusedSubmitted.splice(index, 1)[0]!;
    duplicate.category = original.category;
    duplicate.departmentKey = original.departmentKey;
    duplicate.locationKey = original.locationKey;
    duplicate.area = original.area;
    duplicate.address = original.address;
    duplicate.coordinates = offset(original.coordinates, rng.int(3, 20), rng.next() * 2 * Math.PI);
    duplicate.title = rng.pick(ISSUE_TEXT[original.category].titles);
    duplicate.description = rng.pick(ISSUE_TEXT[original.category].details);
    duplicatePairs.push({ originalKey: original.key, duplicateKey: duplicate.key });
  }

  for (const issue of issues) {
    if (!isPlausibleCoordinates(issue.coordinates)) {
      throw new Error(`Generated implausible coordinates for ${issue.key}`);
    }
    if (issue.updatedAt.getTime() > now.getTime()) {
      throw new Error(`Generated a future timestamp for ${issue.key}`);
    }
  }

  return { departments, users, locations, issues, duplicatePairs };
}

export function summarizeSeedData(data: SeedData) {
  const byRole = (role: Role) => data.users.filter((user) => user.role === role).length;
  return {
    departments: data.departments.length,
    admins: byRole("admin"),
    managers: byRole("department_manager"),
    staff: byRole("maintenance_staff"),
    citizens: byRole("citizen"),
    locations: data.locations.length,
    issues: data.issues.length,
    tasks: data.issues.filter((issue) => issue.task).length,
    feedback: data.issues.filter((issue) => issue.feedback).length,
    historyEntries: data.issues.reduce((sum, issue) => sum + issue.history.length, 0),
    duplicatePairs: data.duplicatePairs.length,
  };
}


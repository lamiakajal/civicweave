/**
 * Loads generated sample data into MongoDB.
 *
 *   npm run db:seed          fails if data already exists
 *   npm run db:seed:reset    replaces the contents of this app's collections
 *
 * Everything inserted is fictional sample data.
 */
import mongoose, { Types, type Model } from "mongoose";
import { formatReferenceCode } from "../src/domain/issue";
import { parseServerEnv } from "../src/server/config/env.schema";
import {
  CounterModel,
  DepartmentModel,
  FeedbackModel,
  IssueModel,
  LocationModel,
  StatusHistoryModel,
  TaskModel,
  UserProfileModel,
} from "../src/server/db/models";
import { generateSeedData, summarizeSeedData } from "../src/server/seed/generate";

function managed<T>(model: Model<T>) {
  return {
    clear: () => model.deleteMany({}),
    syncIndexes: () => model.syncIndexes(),
  };
}

// Child collections first, so a reset never leaves dangling references.
const MANAGED_COLLECTIONS = [
  managed(FeedbackModel),
  managed(StatusHistoryModel),
  managed(TaskModel),
  managed(IssueModel),
  managed(LocationModel),
  managed(UserProfileModel),
  managed(DepartmentModel),
  managed(CounterModel),
];

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && Object.getPrototypeOf(value) === Object.prototype;

/** Drops undefined values so optional fields are omitted instead of stored as null. */
function stripUndefined(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(stripUndefined);
  if (isPlainObject(value)) {
    return Object.fromEntries(
      Object.entries(value)
        .filter(([, entry]) => entry !== undefined)
        .map(([key, entry]) => [key, stripUndefined(entry)]),
    );
  }
  return value;
}

/**
 * Validates each document against its schema, then inserts with the native driver
 * so the generated createdAt/updatedAt values are kept exactly as set (Mongoose
 * would overwrite them with the current time on save).
 */
async function insertValidated<T>(model: Model<T>, docs: object[]): Promise<void> {
  const prepared: unknown[] = [];
  for (const doc of docs) {
    const instance = new model(doc);
    await instance.validate();
    prepared.push(stripUndefined(instance.toObject()));
  }
  if (prepared.length > 0) await model.collection.insertMany(prepared as never[]);
}

async function main() {
  const reset = process.argv.includes("--reset");
  const env = parseServerEnv(process.env);

  if (!env.MONGODB_URI) {
    console.error("MONGODB_URI is not set. Copy .env.example to .env.local and add your connection string.");
    process.exit(1);
  }
  if (reset && env.NODE_ENV === "production") {
    console.error("Refusing to reset data while NODE_ENV is production.");
    process.exit(1);
  }

  await mongoose.connect(env.MONGODB_URI, { dbName: env.MONGODB_DB_NAME, serverSelectionTimeoutMS: 10000 });
  console.log(`Connected to database "${env.MONGODB_DB_NAME}".`);

  try {
    const existing = await DepartmentModel.estimatedDocumentCount();
    if (existing > 0 && !reset) {
      console.error("This database already contains data. Run `npm run db:seed:reset` to replace it.");
      process.exit(1);
    }
    if (reset) {
      for (const collection of MANAGED_COLLECTIONS) await collection.clear();
      console.log("Cleared existing collections.");
    }

    for (const collection of MANAGED_COLLECTIONS) await collection.syncIndexes();

    const centerLat = env.SEED_CENTER_LAT;
    const centerLng = env.SEED_CENTER_LNG;
    const data = generateSeedData({
      ...(centerLat !== undefined && centerLng !== undefined
        ? { center: { latitude: centerLat, longitude: centerLng } }
        : {}),
      ...(env.SEED_RADIUS_KM !== undefined ? { radiusKm: env.SEED_RADIUS_KM } : {}),
      now: new Date(),
    });

    const ids = new Map<string, Types.ObjectId>();
    const idFor = (key: string) => {
      let id = ids.get(key);
      if (!id) {
        id = new Types.ObjectId();
        ids.set(key, id);
      }
      return id;
    };
    const point = (c: { latitude: number; longitude: number }) => ({
      type: "Point" as const,
      coordinates: [c.longitude, c.latitude],
    });

    await insertValidated(
      DepartmentModel,
      data.departments.map((d) => ({
        _id: idFor(d.key),
        code: d.code,
        name: d.name,
        description: d.description,
        managerId: idFor(d.managerKey),
        active: true,
      })),
    );

    await insertValidated(
      UserProfileModel,
      data.users.map((u) => ({
        _id: idFor(u.key),
        name: u.name,
        email: u.email,
        role: u.role,
        departmentId: u.departmentKey ? idFor(u.departmentKey) : null,
        active: true,
        isDemo: u.isDemo,
        createdAt: u.createdAt,
        updatedAt: u.createdAt,
      })),
    );

    await insertValidated(
      LocationModel,
      data.locations.map((l) => ({
        _id: idFor(l.key),
        name: l.name,
        area: l.area,
        point: point(l.coordinates),
      })),
    );

    const issueDocs: object[] = [];
    const historyDocs: object[] = [];
    const taskDocs: object[] = [];
    const feedbackDocs: object[] = [];

    for (const issue of data.issues) {
      const issueId = idFor(issue.key);
      issueDocs.push({
        _id: issueId,
        referenceNumber: issue.referenceNumber,
        title: issue.title,
        description: issue.description,
        category: issue.category,
        priority: issue.priority,
        status: issue.status,
        departmentId: idFor(issue.departmentKey),
        reporterId: idFor(issue.reporterKey),
        assigneeId: issue.assigneeKey ? idFor(issue.assigneeKey) : null,
        locationId: idFor(issue.locationKey),
        address: issue.address,
        area: issue.area,
        location: point(issue.coordinates),
        verifiedAt: issue.verifiedAt,
        resolvedAt: issue.resolvedAt,
        closedAt: issue.closedAt,
        isSample: true,
        createdAt: issue.createdAt,
        updatedAt: issue.updatedAt,
      });
      for (const entry of issue.history) {
        historyDocs.push({
          issueId,
          fromStatus: entry.fromStatus,
          toStatus: entry.toStatus,
          actorId: idFor(entry.actorKey),
          actorRole: entry.actorRole,
          note: entry.note,
          internal: entry.internal,
          createdAt: entry.at,
        });
      }
      if (issue.task) {
        taskDocs.push({
          issueId,
          departmentId: idFor(issue.departmentKey),
          assigneeId: idFor(issue.task.assigneeKey),
          assignedById: idFor(issue.task.assignedByKey),
          status: issue.task.status,
          assignedAt: issue.task.assignedAt,
          completedAt: issue.task.completedAt,
          notes: issue.task.notes.map((n) => ({
            authorId: idFor(n.authorKey),
            text: n.text,
            internal: n.internal,
            createdAt: n.at,
          })),
          createdAt: issue.task.assignedAt,
          updatedAt: issue.task.completedAt ?? issue.updatedAt,
        });
      }
      if (issue.feedback) {
        feedbackDocs.push({
          issueId,
          citizenId: idFor(issue.reporterKey),
          departmentId: idFor(issue.departmentKey),
          rating: issue.feedback.rating,
          comment: issue.feedback.comment,
          createdAt: issue.feedback.at,
          updatedAt: issue.feedback.at,
        });
      }
    }

    await insertValidated(IssueModel, issueDocs);
    await insertValidated(StatusHistoryModel, historyDocs);
    await insertValidated(TaskModel, taskDocs);
    await insertValidated(FeedbackModel, feedbackDocs);

    // New reports continue numbering after the seeded ones.
    await CounterModel.updateOne({ _id: "issue" }, { $set: { seq: data.issues.length } }, { upsert: true });

    const summary = summarizeSeedData(data);
    console.log("Sample data loaded:");
    console.table(summary);
    console.log(`Last reference code: ${formatReferenceCode(data.issues.length)}`);
    console.log("Demo accounts are profiles only; sign-in accounts are created in the authentication phase.");
  } finally {
    await mongoose.disconnect();
  }
}

main().catch((error) => {
  console.error("Seeding failed:", error instanceof Error ? error.message : error);
  process.exit(1);
});

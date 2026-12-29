import { Schema, model, models, type Model } from "mongoose";

interface Counter {
  _id: string;
  seq: number;
}

const counterSchema = new Schema<Counter>(
  {
    _id: { type: String, required: true },
    seq: { type: Number, default: 0 },
  },
  { collection: "counters", versionKey: false },
);

export const CounterModel =
  (models.Counter as Model<Counter> | undefined) ?? model<Counter>("Counter", counterSchema);

/** Atomic, gap-tolerant sequence used for public issue reference numbers. */
export async function nextSequence(name: string): Promise<number> {
  const counter = await CounterModel.findOneAndUpdate(
    { _id: name },
    { $inc: { seq: 1 } },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  ).lean();
  if (!counter) throw new Error(`Could not advance counter "${name}"`);
  return counter.seq;
}

import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";
import { isPlausibleCoordinates } from "@/domain/geo";

export const pointSchema = new Schema(
  {
    type: { type: String, enum: ["Point"], default: "Point", required: true },
    // GeoJSON order is [longitude, latitude].
    coordinates: {
      type: [Number],
      required: true,
      validate: {
        validator: (value: number[]) =>
          value.length === 2 && isPlausibleCoordinates({ longitude: value[0]!, latitude: value[1]! }),
        message: "coordinates must be [longitude, latitude] within valid ranges",
      },
    },
  },
  { _id: false },
);

const locationSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 160 },
    area: { type: String, required: true, trim: true, maxlength: 120 },
    point: { type: pointSchema, required: true },
  },
  { timestamps: true, collection: "locations" },
);

locationSchema.index({ point: "2dsphere" });
locationSchema.index({ area: 1 });

export type Location = InferSchemaType<typeof locationSchema>;

export const LocationModel =
  (models.Location as Model<Location> | undefined) ?? model<Location>("Location", locationSchema);

import type { IssueCategory } from "./issue";

export const DEPARTMENT_CODES = ["ROADS", "LIGHTING", "DRAINAGE", "WASTE", "INFRA"] as const;
export type DepartmentCode = (typeof DEPARTMENT_CODES)[number];

export interface DepartmentDefinition {
  code: DepartmentCode;
  name: string;
  description: string;
  /** Categories routed to this department by default; a manager can reassign. */
  categories: readonly IssueCategory[];
}

export const DEPARTMENT_DEFINITIONS: readonly DepartmentDefinition[] = [
  {
    code: "ROADS",
    name: "Roads and Footpaths",
    description: "Road surfaces, potholes, kerbs and pedestrian footpaths.",
    categories: ["road_damage", "footpath"],
  },
  {
    code: "LIGHTING",
    name: "Street Lighting",
    description: "Streetlights, poles and public lighting faults.",
    categories: ["streetlight"],
  },
  {
    code: "DRAINAGE",
    name: "Drainage and Sewerage",
    description: "Blocked drains, flooding and sewer faults.",
    categories: ["drainage"],
  },
  {
    code: "WASTE",
    name: "Waste Management",
    description: "Missed collections, overflowing bins and illegal dumping.",
    categories: ["waste_management"],
  },
  {
    code: "INFRA",
    name: "Public Infrastructure",
    description: "Bridges, benches, signs, shelters and other public assets.",
    categories: ["public_infrastructure"],
  },
];

export function getDefaultDepartmentCode(category: IssueCategory): DepartmentCode {
  const match = DEPARTMENT_DEFINITIONS.find((department) => department.categories.includes(category));
  // Every category is listed above; the fallback only guards future additions.
  return match?.code ?? "INFRA";
}

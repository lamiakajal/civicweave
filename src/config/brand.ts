/**
 * Single source of truth for the product identity. Rename the product here;
 * metadata, header, footer and documentation links read from this file.
 */
export const brand = {
  name: "CivicWeave",
  tagline: "From community reports to city action.",
  description:
    "CivicWeave connects citizens, city departments and maintenance teams in one workflow: report an infrastructure problem, verify it, assign the work and follow it through to resolution.",
  version: "0.1.0",
  creator: {
    name: "Lamia Kajal",
    website: "https://lamiakajal.com",
    github: "https://github.com/lamiakajal",
  },
  repositoryUrl: "https://github.com/lamiakajal/civicweave",
} as const;

export const demoNotice =
  "Demo environment. All reports, people and places shown are generated sample data, not real city data, and this project has no affiliation with any government.";

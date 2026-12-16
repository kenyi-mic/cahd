import { defineCliConfig } from "sanity/cli";
export default defineCliConfig({
  typegen: { path: "./lib/query.ts" },
  api: {
    projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
    dataset: process.env.NEXT_PUBLIC_SANITY_DATASET,
  },
});

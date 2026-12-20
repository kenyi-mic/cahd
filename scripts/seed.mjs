import { createClient } from "@sanity/client";
import { seed } from "../data/seed.ts";
const {
  NEXT_PUBLIC_SANITY_PROJECT_ID: projectId,
  NEXT_PUBLIC_SANITY_DATASET: dataset,
  SANITY_SEED_TOKEN: token,
} = process.env;
if (!projectId || !dataset || !token)
  throw Error("Missing project, dataset or temporary seed token");
const client = createClient({
  projectId,
  dataset,
  token,
  useCdn: false,
  apiVersion: "2025-02-19",
});
const existing = await client.fetch(
  '*[defined(slug.current)]{_type,"slug":slug.current}',
);
const tx = client.transaction();
let count = 0;
for (const doc of seed)
  if (
    !existing.some((e) => e._type === doc._type && e.slug === doc.slug.current)
  ) {
    // Keep the original bilingual baseline for historical restores only.
    const english = JSON.parse(
      JSON.stringify(doc, (key, value) =>
        key === "ar" || key === "articlear" ? undefined : value,
      ),
    );
    tx.createIfNotExists(english);
    count++;
  }
if (count) await tx.commit();
console.log("Seeded", count, "missing documents");

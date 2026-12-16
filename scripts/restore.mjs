import { createClient } from "@sanity/client";
import { isDeepStrictEqual } from "node:util";
import { seed } from "../data/seed.ts";
import baseline from "./v2-baseline.json" with { type: "json" };
const {
  NEXT_PUBLIC_SANITY_PROJECT_ID: projectId,
  NEXT_PUBLIC_SANITY_DATASET: dataset,
  SANITY_SEED_TOKEN: token,
} = process.env;
if (!projectId || !dataset || !token)
  throw Error(
    "Set the project, dataset and temporary write token in .env.local",
  );
const apply = process.argv.includes("--apply");
const client = createClient({
  projectId,
  dataset,
  token,
  useCdn: false,
  perspective: "raw",
  apiVersion: "2025-02-19",
});
const ids = baseline.flatMap((x) => [x._id, "drafts." + x._id]);
const existing = await client.fetch('*[_id in $ids || _type=="slide"]', {
  ids,
});
const tx = client.transaction();
let changes = 0;
for (const doc of seed) {
  const old = baseline.find((d) => d._id === doc._id),
    live = existing.find((d) => d._id === doc._id);
  if (!old) {
    if (
      doc._type === "slide" &&
      !existing.some(
        (d) =>
          d._type === "slide" &&
          (d.slug?.current === doc.slug.current || d._id === doc._id),
      )
    ) {
      console.log("Add", doc._id);
      tx.createIfNotExists(doc);
      changes++;
    }
    continue;
  }
  if (
    !live ||
    existing.some((d) => d._id === "drafts." + doc._id) ||
    live.approved !== true ||
    live.slug?.current !== doc.slug.current
  ) {
    console.log("Skip absent, renamed, pending or unapproved", doc._id);
    continue;
  }
  const patch = {};
  for (const key of [
    "title",
    "summary",
    "body",
    "localImage",
    "panels",
    "eyebrow",
    "emphasis",
    "latitude",
    "longitude",
    "phoneAlt",
  ]) {
    if (
      doc[key] === undefined ||
      isDeepStrictEqual(doc[key], old[key]) ||
      isDeepStrictEqual(doc[key], live[key])
    )
      continue;
    if (isDeepStrictEqual(live[key], old[key])) patch[key] = doc[key];
    else console.log("Keep editorial changes, review manually", doc._id, key);
  }
  if (Object.keys(patch).length) {
    console.log("Restore", doc._id, Object.keys(patch).join(", "));
    tx.patch(doc._id, (p) => p.ifRevisionId(live._rev).set(patch));
    changes++;
  }
}
if (changes && apply) await tx.commit();
console.log(
  apply ? "Applied" : "Dry run only",
  changes,
  "documents in",
  projectId,
  dataset,
);

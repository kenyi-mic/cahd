"use client";
import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { route } from "sanity/router";
import { schemaTypes, sections } from "./sanity/schema";
import Dashboard from "./sanity/Dashboard";
export default defineConfig({
  name: "cahd",
  title: "CAHD Editorial",
  basePath: "/studio",
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "demo1234",
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || "production",
  tools: (prev) => [
    {
      name: "overview",
      title: "Overview",
      component: Dashboard,
      router: route.create("/"),
    },
    ...prev,
  ],
  plugins: [
    structureTool({
      title: "Content",
      structure: (S) =>
        S.list()
          .title("Manage website")
          .items([
            ...sections.map((s) => S.documentTypeListItem(s.id).title(s.title)),
            S.divider(),
            S.listItem()
              .title("Awaiting approval")
              .child(
                S.documentList()
                  .title("Review queue")
                  .filter("_type in $types && !coalesce(approved,false)")
                  .params({ types: sections.map((s) => s.id) }),
              ),
          ]),
    }),
  ],
  schema: { types: schemaTypes },
});

import { defineField, defineType, type FieldDefinition } from "sanity";

type Section = {
  id: string;
  title: string;
  description: string;
  categories: string[];
};

export const sections: Section[] = [
  {
    id: "landing",
    title: "Website pages",
    description:
      "Edit the home page, section introductions and content blocks. Keep the route slug unchanged.",
    categories: ["Page"],
  },
  {
    id: "team",
    title: "Our team",
    description:
      "Publish professional information with the employee’s permission. Use title for the full display name, summary for the short bio and main text for the full biography.",
    categories: ["Staff", "Leadership", "Board", "Volunteer"],
  },
  {
    id: "slide",
    title: "Homepage slides",
    description:
      "Optional slides after the home introduction. Use order to control the sequence.",
    categories: ["Feature"],
  },
  {
    id: "programmes",
    title: "Programme areas",
    description: "Explain a programme and the communities it serves.",
    categories: [
      "Health and nutrition",
      "WASH",
      "Education",
      "Livelihoods",
      "Gender and inclusion",
      "Child protection",
      "Peacebuilding",
    ],
  },
  {
    id: "projects",
    title: "Projects and activities",
    description:
      "Describe approved work, delivery locations and documented results.",
    categories: ["Current", "Completed"],
  },
  {
    id: "impact",
    title: "Impact and stories",
    description: "Publish verified figures and stories with informed consent.",
    categories: [
      "People reached",
      "Women and children",
      "Communities",
      "Interventions",
      "Success story",
      "Testimonial",
    ],
  },
  {
    id: "news",
    title: "News and events",
    description: "Publish a dated update from the organisation or the field.",
    categories: [
      "News",
      "Project update",
      "Community activity",
      "Event",
      "Announcement",
    ],
  },
  {
    id: "reports",
    title: "PDF library",
    description: "Upload the approved public copy of a document.",
    categories: [
      "Organizational profile",
      "Annual report",
      "Financial report",
      "Project report",
      "Strategic plan",
      "Research and assessment",
      "Policy or guideline",
      "Newsletter",
    ],
  },
  {
    id: "partners",
    title: "Confirmed partners",
    description: "Use a partner’s name or logo only with authorization.",
    categories: [
      "Institutional",
      "Donor",
      "Government",
      "UN agency",
      "International NGO",
      "Civil society",
    ],
  },
  {
    id: "careers",
    title: "Careers and volunteering",
    description: "Include the closing date and application instructions.",
    categories: ["Job", "Volunteer", "Internship"],
  },
  {
    id: "about",
    title: "Organisation and governance",
    description: "Maintain approved information about CAHD.",
    categories: [
      "Introduction",
      "History",
      "Vision",
      "Mission",
      "Values",
      "Objectives",
      "Leadership",
      "Structure",
      "Registration",
    ],
  },
  {
    id: "safeguarding",
    title: "Accountability and policies",
    description:
      "Publish guidance on safe reporting, privacy and conduct. Keep individual complaints outside this dataset.",
    categories: [
      "Feedback",
      "Safeguarding",
      "PSEA",
      "Child safeguarding",
      "Code of conduct",
      "Privacy",
    ],
  },
  {
    id: "gallery",
    title: "Photo and video gallery",
    description:
      "Choose an approved photo or video and describe it in both languages.",
    categories: ["Photo", "Video"],
  },
  {
    id: "settings",
    title: "Contact and social channels",
    description: "Maintain confirmed office and contact links.",
    categories: ["Office", "Social media", "Map", "WhatsApp"],
  },
];
function translated(
  name: string,
  title: string,
  long = false,
  required = false,
): FieldDefinition {
  return defineField({
    name,
    title,
    description: long ? "Use a separate paragraph for each idea." : undefined,
    type: "localized",
    group: name === "imageAlt" ? "media" : "story",
    validation: (r) =>
      required
        ? r.required().custom((v) => {
            const t = v as { en?: string; ar?: string };
            return t?.en?.trim() && t.ar?.trim()
              ? true
              : "Enter both translations";
          })
        : r,
  });
}
function url(name: string, title: string): FieldDefinition {
  return defineField({
    name,
    title,
    type: "url",
    group: "media",
    validation: (rule) => rule.uri({ scheme: ["https"] }),
  });
}
function fieldsFor(section: Section): FieldDefinition[] {
  const extras: FieldDefinition[] = [
    defineField({
      name: "order",
      title: "Display order",
      type: "number",
      initialValue: 100,
      group: "story",
    }),
    translated("seoTitle", "Search title"),
    translated("seoDescription", "Search description"),
    defineField({
      name: "localImage",
      type: "string",
      title: "Bundled image path (optional)",
      group: "media",
      description: "An uploaded photo takes precedence.",
    }),
  ];
  if (section.id === "landing" || section.id === "slide")
    extras.push(
      translated("eyebrow", "Banner label"),
      translated("emphasis", "Banner second line"),
      defineField({
        name: "target",
        type: "string",
        title: "Programme slug for banner button",
        group: "story",
        validation: (r) => r.regex(/^[a-z0-9-]+$/),
      }),
    );
  if (section.id === "settings")
    extras.push(
      defineField({
        name: "phoneAlt",
        type: "string",
        group: "story",
        title: "Second phone",
      }),
      defineField({
        name: "latitude",
        type: "number",
        group: "story",
        validation: (r) => r.min(-90).max(90),
      }),
      defineField({
        name: "longitude",
        type: "number",
        group: "story",
        validation: (r) => r.min(-180).max(180),
      }),
    );
  if (section.id === "landing")
    extras.push(
      defineField({
        name: "panels",
        type: "array",
        of: [{ type: "panel" }],
        group: "story",
      }),
    );
  if (section.id === "team")
    extras.push(
      translated("honorific", "Title or honorific"),
      translated("position", "Position", false, true),
      translated("department", "Department"),
      defineField({
        name: "education",
        type: "array",
        of: [{ type: "credential" }],
        group: "story",
      }),
      url("url", "Professional profile"),
    );
  if (section.id === "news")
    extras.push(
      defineField({
        name: "author",
        type: "reference",
        to: [{ type: "team" }],
        group: "story",
      }),
      defineField({ name: "byline", type: "string", group: "story" }),
      defineField({
        name: "tags",
        type: "array",
        of: [{ type: "string" }],
        options: { layout: "tags" },
        group: "story",
      }),
      defineField({ name: "featured", type: "boolean", group: "story" }),
      ...["en", "ar"].map((lang) =>
        defineField({
          name: "article" + lang,
          title:
            lang === "en" ? "Rich article · English" : "Rich article · العربية",
          type: "array",
          of: [{ type: "block" }, { type: "articleImage" }],
          group: "story",
        }),
      ),
    );
  if (section.id === "reports")
    extras.push(
      defineField({
        name: "localPdf",
        type: "boolean",
        title: "Use bundled CAHD profile PDF",
        group: "media",
      }),
    );
  if (section.id === "projects")
    for (const [key, label] of [
      ["location", "Project location"],
      ["beneficiaries", "People served"],
      ["objectives", "Project objectives"],
      ["activities", "Implementation activities"],
      ["results", "Verified results"],
    ])
      extras.push(translated(key, label, true));
  if (section.id === "impact")
    extras.push(
      defineField({
        name: "value",
        title: "Verified number",
        type: "number",
        group: "story",
        validation: (r) => r.min(0),
      }),
      translated("unit", "What the figure measures"),
      defineField({
        name: "evidence",
        title: "Verification reference (internal)",
        description:
          "Use an internal report reference. Excluded from the website API.",
        type: "string",
        group: "review",
      }),
    );
  if (section.id === "reports" || section.id === "safeguarding")
    extras.push(
      defineField({
        name: "pdf",
        title: "Public PDF",
        type: "file",
        group: "media",
        options: { accept: "application/pdf" },
        validation: (r) => r,
      }),
    );
  if (["partners", "careers", "gallery", "settings"].includes(section.id))
    extras.push(
      url(
        "url",
        section.id === "careers"
          ? "Apply online"
          : section.id === "gallery"
            ? "Video link"
            : "Verified official link",
      ),
    );
  if (section.id === "careers")
    extras.push(
      defineField({
        name: "deadline",
        title: "Applications close",
        type: "date",
        group: "story",
      }),
    );
  if (section.id === "settings")
    extras.push(
      defineField({
        name: "email",
        title: "Published email",
        type: "email",
        group: "story",
      }),
      defineField({
        name: "phone",
        title: "Published phone number",
        type: "string",
        group: "story",
      }),
    );
  return [
    translated(
      "title",
      section.id === "team" ? "Full name" : "Page or article title",
      false,
      true,
    ),
    defineField({
      name: "slug",
      title: "Web address ending",
      description: "Click Generate after writing the English title.",
      type: "slug",
      group: "story",
      options: { source: "title.en" },
      validation: (r) =>
        r
          .required()
          .custom((v) =>
            /^[a-z0-9][a-z0-9-]*$/.test(v?.current || "")
              ? true
              : "Use lowercase letters, digits and hyphens",
          ),
    }),
    defineField({
      name: "category",
      title: "Category",
      type: "string",
      group: "story",
      options: { list: section.categories },
      validation: (r) => r.required(),
    }),
    translated("summary", "Short introduction", true, true),
    translated("body", "Main text", true),
    defineField({
      name: "date",
      title: "Content date",
      type: "date",
      group: "story",
      initialValue: () => new Date().toISOString().slice(0, 10),
      validation: (r) => r.required(),
    }),
    defineField({
      name: "image",
      title: "Cover photo or authorized logo",
      type: "image",
      group: "media",
      options: { hotspot: true },
    }),
    translated("imageAlt", "Accessible description of the image"),
    ...extras,
    defineField({
      name: "approved",
      title: "Cleared for the public website",
      description:
        "Enable after checking facts, both translations, consent, permissions and public release of attachments. Click Publish to make it visible.",
      type: "boolean",
      group: "review",
      initialValue: false,
    }),
  ];
}
export const schemaTypes = [
  defineType({
    name: "localized",
    type: "object",
    fields: [
      { name: "en", title: "English", type: "text", rows: 2 },
      { name: "ar", title: "العربية", type: "text", rows: 2 },
    ],
  }),
  defineType({
    name: "panel",
    type: "object",
    fields: [
      {
        name: "style",
        type: "string",
        initialValue: "text",
        options: {
          list: [
            "text",
            "feature",
            "value",
            "objective",
            "partner",
            "opportunity",
          ],
        },
      },
      { name: "photo", type: "image", title: "Photo or logo" },
      { name: "localImage", type: "string", title: "Bundled image path" },

      { name: "title", type: "localized" },
      { name: "body", type: "localized" },
    ],
    preview: { select: { title: "title.en" } },
  }),
  defineType({
    name: "articleImage",
    type: "image",
    fields: [{ name: "alt", type: "string", validation: (r) => r.required() }],
  }),
  defineType({
    name: "credential",
    type: "object",
    fields: [
      { name: "qualification", type: "localized" },
      { name: "institution", type: "localized" },
      {
        name: "year",
        type: "number",
        validation: (r) => r.integer().min(1900).max(2100),
      },
    ],
    preview: {
      select: { title: "qualification.en", subtitle: "institution.en" },
    },
  }),
  ...sections.map((section) =>
    defineType({
      name: section.id,
      title: section.title,
      type: "document",
      description: section.description,
      groups: [
        { name: "story", title: "Write", default: true },
        { name: "media", title: "Photos & files" },
        { name: "review", title: "Review & publish" },
      ],
      fields: fieldsFor(section),
      validation: (rule) =>
        rule.custom((doc) => {
          if (
            section.id === "landing" &&
            ["search", "settings", "sign-in"].includes(
              (doc?.slug as { current?: string })?.current || "",
            )
          )
            return "That URL is reserved for the website.";
          if (
            doc?.approved &&
            section.id === "reports" &&
            !doc.pdf &&
            !doc.localPdf
          )
            return "Choose a PDF";
          if (
            doc?.approved &&
            section.id === "news" &&
            !(
              (doc.body as { en?: string })?.en &&
              (doc.body as { ar?: string })?.ar
            ) &&
            !(
              Array.isArray(doc.articleen) &&
              doc.articleen.length &&
              Array.isArray(doc.articlear) &&
              doc.articlear.length
            )
          )
            return "Write a story in both languages";
          if (doc?.approved && doc.image) {
            const alt = doc.imageAlt as
              { en?: string; ar?: string } | undefined;
            if (!alt?.en?.trim() || !alt.ar?.trim())
              return "Add an English and Arabic image description before approving this entry.";
          }
          if (
            doc?.approved &&
            section.id === "impact" &&
            typeof doc.value === "number" &&
            !doc.evidence
          )
            return "Include the reference used to verify this figure.";
          return true;
        }),
      preview: {
        select: {
          title: "title.en",
          category: "category",
          approved: "approved",
          media: "image",
        },
        prepare({ title, category, approved, media }) {
          return {
            title: title || "Untitled entry",
            subtitle:
              (approved ? "Cleared" : "Awaiting review") +
              " · " +
              (category || section.title),
            media,
          };
        },
      },
    }),
  ),
];

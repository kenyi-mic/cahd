import { defineField, defineType, type FieldDefinition } from "sanity";

type Section = {
  id: string;
  title: string;
  description: string;
  categories: string[];
};

export const sections: Section[] = [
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
  const fields = ["en", "ar"].map((lang) => {
    const label = lang === "en" ? "English" : "Arabic · العربية";
    if (long)
      return defineField({
        name: lang,
        title: label,
        type: "text",
        rows: 5,
        validation: (r) => (required ? r.required() : r),
      });
    return defineField({
      name: lang,
      title: label,
      type: "string",
      validation: (r) => (required ? r.required() : r),
    });
  });
  return defineField({
    name,
    title,
    type: "object",
    group: name === "imageAlt" ? "media" : "story",
    fields,
    validation: (r) => (required ? r.required() : r),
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
  const extras: FieldDefinition[] = [];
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
        validation: (r) => (section.id === "reports" ? r.required() : r),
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
    translated("title", "Page or article title", false, true),
    defineField({
      name: "slug",
      title: "Web address ending",
      description: "Click Generate after writing the English title.",
      type: "slug",
      group: "story",
      options: { source: "title.en" },
      validation: (r) => r.required(),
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
export const schemaTypes = sections.map((section) =>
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
        if (doc?.approved && doc.image) {
          const alt = doc.imageAlt as { en?: string; ar?: string } | undefined;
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
);

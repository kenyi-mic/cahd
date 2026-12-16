# CAHD content restoration

Reference reviewed on 13 December 2026 at https://cahd.vercel.app/. The earlier refactor used a shorter content archive. This revision restores the bilingual site copy, the programme pages and the original design details while retaining the editorial features. It leaves the live site and dataset untouched.

## Using an existing Sanity dataset

Use the README for a new installation. For a dataset already populated by the prior CAHD-Next16-Sanity package, running the seed again skips existing content. Use the following process on a staging copy.

1. Export a backup. Set the project, dataset and temporary write token in .env.local as described in the README.
2. Run `npm run restore` to inspect proposed changes. This command only reads data.
3. Review the proposed fields and check any manually edited records in Studio. The script compares each field with scripts/v2-baseline.json and keeps editorial changes. A customized panel array is preserved as a whole. Review skipped records against data/content.ts. Existing drafts, renamed documents, missing documents and unapproved records are skipped.
4. Run `npm run restore -- --apply` to commit the reviewed changes. The transaction checks document revisions. It can add the two original extra slides if absent. It does not delete records or change employee or news entries. It applies directly to published seed records. Remove the temporary token afterwards.
5. Verify both languages, then rebuild for the target dataset. For an independently created Sanity dataset, map the fields manually before importing. The script only targets the previous release's seed IDs.

## Page comparison

| Original route | Restored content |
| --- | --- |
| / | Original three hero messages, images and targets, country label, pager, seven programme cards, organisation overview, projects, impact, news, profile PDF and resource shortcuts |
| /about/ | Vision, mission, named leadership, registration information, ten values and eighteen numbered objectives |
| /programmes/ | All seven original illustrated programme cards and detail URLs |
| /programmes/health-and-nutrition/ | Health & Nutrition overview and contact link |
| /programmes/water-sanitation-and-hygiene/ | Water, Sanitation & Hygiene overview and contact link |
| /programmes/education-and-early-childhood/ | Education & Early Childhood Development overview and contact link |
| /programmes/livelihoods-and-resilience/ | Livelihoods & Resilience overview and contact link |
| /programmes/gender-equality-and-inclusion/ | Gender Equality & Social Inclusion overview and contact link |
| /programmes/child-protection/ | Child Protection overview and contact link |
| /programmes/peacebuilding-and-community-development/ | Peacebuilding & Community Development overview and contact link |
| /projects/ | Full project selection and consultation text |
| /impact/ | Four sections covering measurement, evidence, accountability and learning |
| /reports/ | Direct download of the original English organizational profile |
| /news/ | Original introduction and What we share section alongside searchable blog posts |
| /partners/ | Full partnership copy, six partner categories, six opportunities and enquiry form |
| /careers/ | Recruitment, equal opportunity, safeguarding, enquiries and three opportunity pathways |
| /contact/ | Juba address, email, both telephone numbers, form, Leaflet map, office marker and directions |
| /safeguarding/ | Five original policy and reporting sections with the confidential form |
| /donate/ | Mission text, donation presets and custom amount |
| /search/ | Searchable page and programme directory even before a search term is entered |
| /admin/ | The reference showed an unconfigured staff workspace. This version retains the requested Studio redirect, branded sign-in and authenticated editorial dashboard. |

Original public links resolve to English routes. Arabic pages use /ar. The About menu includes Our team. News remains directly accessible in the navigation and Resources. Staff sign-in stays at the far right.

## Editing notes

Website pages → panels supports text, value, objective, partner, opportunity and feature sections. Preserve the style when editing an existing section. Panel photos override bundled images. The homepage banner uses the home landing title, banner label, second line and summary. The additional two slides are separate documents. Edit phone numbers and map coordinates in the office record. The address text is in the Contact page panels.

The original nine shared images and profile PDF matched the source files. Fifteen referenced partner and careers images could not be retrieved from the live site. Matching assets from the earlier CAHD website image pack are included. The partner category illustrations do not establish endorsement. Verify permissions and any newly added partner claims before publishing.

## Checks

The comparison used rendered English headings and paragraphs from 20 public routes, normalizing case and spacing. It checked 224 elements including repeated directory entries. The comparison does not certify pixel identity, legal status, or external services. Screenshots are in preview/. The browser checks covered desktop English and mobile English and Arabic, including four new pages. The live dataset, authorization, payment, private database, mail delivery and migration have not been exercised with production credentials. External map tiles were unavailable in the test browser. The site retains the interactive map and displays the address and directions if tiles cannot be fetched.

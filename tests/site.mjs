import test from "node:test";
import assert from "node:assert/strict";
import { evaluate, parse } from "groq-js";
import {
  generateKeyPairSync,
  privateDecrypt,
  createDecipheriv,
} from "node:crypto";
import { demo, seed } from "../data/seed.ts";
import { PUBLIC_CONTENT_QUERY } from "../lib/query.ts";
import { seal } from "../lib/seal.ts";
import { nativeForm, readObject } from "../app/api/_forms.ts";
async function read(options = {}, dataset = demo) {
  const params = {
    types: ["team"],
    lang: "en",
    slug: "",
    start: 0,
    end: 12,
    term: "",
    ...options,
  };
  return (
    await evaluate(parse(PUBLIC_CONTENT_QUERY, { params }), { params, dataset })
  ).get();
}
test("Demo staff and stories never enter the seed", () => {
  assert.equal(
    seed.some((x) => x._type === "team" || x._type === "news"),
    false,
  );
  assert.equal(new Set(seed.map((x) => x._id)).size, seed.length);
});
test("All section headings have English copy", async () => {
  {
    const lang = "en";
    const pages = await read({ types: ["landing"], lang, end: 100 });
    assert.equal(pages.length, 14);
    assert.ok(pages.every((p) => p.name && p.intro));
  }
});
test("A team detail resolves qualifications while lists omit them", async () => {
  const list = await read();
  assert.equal(list.length, 5);
  assert.equal(list[0].education, undefined);
  const [detail] = await read({ slug: "demo-1" });
  assert.equal(detail.role, "Executive Director");
  assert.equal(detail.education[0].year, 2021);
});
test("Unapproved posts are excluded and deleting a post removes it from search", async () => {
  const row = demo.find((x) => x._type === "news");
  const options = { types: ["news"], term: "health*" };
  assert.equal((await read(options, [row])).length, 1);
  assert.equal((await read(options, [{ ...row, approved: false }])).length, 0);
  assert.equal((await read(options, [])).length, 0);
  const [update] = await read(options, [
    { ...row, title: { en: "Health update" }, evidence: "private" },
  ]);
  assert.equal(update.name, "Health update");
  assert.equal(update.evidence, undefined);
});
test("Native submissions remain POST and do not copy fields into URLs", async () => {
  process.env.CAHD_SITE_URL = "http://localhost:3000";
  const body = "kind=complaint&message=dummy";
  const request = new Request("http://localhost:3000/api/submit", {
    method: "POST",
    body,
    headers: {
      origin: process.env.CAHD_SITE_URL,
      "content-type": "application/x-www-form-urlencoded",
      "content-length": String(body.length),
    },
  });
  const converted = await nativeForm(request, "/api/submit");
  assert.equal(converted.method, "POST");
  assert.ok(!converted.url.includes("dummy"));
  assert.equal((await readObject(converted)).message, "dummy");
});
test("Oversized JSON is rejected", async () => {
  const request = new Request("http://localhost/", {
    method: "POST",
    body: JSON.stringify({ message: "x".repeat(24000) }),
  });
  assert.equal(await readObject(request), null);
});
test("Report round trip needs the private key", () => {
  const { privateKey, publicKey } = generateKeyPairSync("rsa", {
    modulusLength: 2048,
  });
  const payload = { message: "private text" };
  const row = seal(payload, publicKey.export({ format: "pem", type: "spki" }));
  assert.ok(!JSON.stringify(row).includes(payload.message));
  const b = (s) => Buffer.from(s, "base64");
  const key = privateDecrypt(
    { key: privateKey, oaepHash: "sha256" },
    b(row.key),
  );
  const reader = createDecipheriv("aes-256-gcm", key, b(row.iv));
  reader.setAuthTag(b(row.tag));
  assert.deepEqual(
    JSON.parse(
      Buffer.concat([
        reader.update(b(row.ciphertext)),
        reader.final(),
      ]).toString(),
    ),
    payload,
  );
});
test("About, safeguarding and opportunity sections retain English content", async () => {
  {
    const lang = "en";
    for (const [slug, counts] of Object.entries({
      about: { text: 4, value: 10, objective: 18 },
      partners: { text: 4, partner: 6, opportunity: 6 },
      careers: { text: 3, opportunity: 3 },
      safeguarding: { text: 5 },
      impact: { text: 4 },
    })) {
      const [record] = await read({ types: ["landing"], slug, lang });
      for (const [style, count] of Object.entries(counts)) {
        const rows = record.panels.filter((p) => p.style === style);
        assert.equal(rows.length, count);
        assert.ok(
          rows.every(
            (r) =>
              r.name && (["partner", "objective"].includes(style) || r.text),
          ),
        );
      }
    }
  }
});
test("Homepage slide destinations and Juba contact details survive projection", async () => {
  const slides = await read({ types: ["slide"] });
  assert.equal(slides.length, 2);
  for (const slide of slides)
    assert.equal(
      (await read({ types: ["programmes"], slug: slide.target })).length,
      1,
    );
  const [office] = await read({ types: ["settings"] });
  assert.equal(office.phoneAlt, "+211911858609");
  assert.deepEqual([office.latitude, office.longitude], [4.843864, 31.574426]);
});
test("English news reaches the home rail, search and detail only after clearance", async () => {
  const story = [
    { _type: "block", children: [{ _type: "span", text: "Outreach" }] },
  ];
  const post = {
    _type: "news",
    _id: "post",
    title: { en: "Juba" },
    slug: { current: "juba" },
    summary: { en: "Update" },
    articleen: story,
    approved: true,
  };
  const data = [
    post,
    { ...post, _id: "drafts.other" },
    { ...post, _id: "versions.release.other" },
    { ...post, _id: "pending", approved: false },
    { ...post, _id: "missing", slug: null },
  ];
  const options = { types: ["news"] };
  for (const args of [{ end: 3 }, { term: "Outreach*" }, { slug: "juba" }]) {
    const results = await read({ ...options, ...args }, data);
    assert.deepEqual(
      results.map((x) => x.id),
      ["post"],
    );
    if (args.slug) assert.deepEqual(results[0].story, story);
  }
});

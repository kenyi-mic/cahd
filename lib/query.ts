import { defineQuery } from "next-sanity";
export const PUBLIC_CONTENT_QUERY = defineQuery(`*[
  _type in $types && approved == true && defined(slug.current) &&
  ($slug == "" || slug.current == $slug) &&
  ($term == "" || [title[$lang],summary[$lang],body[$lang],position[$lang],emphasis[$lang],pt::text(select($lang=="ar"=>articlear,articleen))] match $term || tags[] match $term || panels[].title[$lang] match $term || panels[].body[$lang] match $term)
] | order(featured desc,order asc,date desc,_id asc)[$start...$end]{
 "id":_id,"section":_type,"slug":slug.current,"name":title[$lang],"intro":summary[$lang],
 "alt":imageAlt[$lang],"photo":coalesce(image.asset->url,localImage),
 "role":position[$lang],"prefix":honorific[$lang],category,date,tags,featured,
 "author":coalesce(select(author->approved==true=>author->title[$lang]),byline),
 "authorSlug":select(author->approved==true=>author->slug.current),
 phoneAlt,latitude,longitude,"eyebrow":eyebrow[$lang],"emphasis":emphasis[$lang],target,value,"unit":unit[$lang],phone,email,url,deadline,
 "pdf":select(defined(pdf.asset)=>pdf.asset->url,localPdf==true=>"/files/profile.pdf"),
 $slug != "" => {
 "bio":body[$lang],"department":department[$lang],
 "seo":seoTitle[$lang],"description":seoDescription[$lang],
 "education":education[]{"degree":qualification[$lang],"school":institution[$lang],year},
 "panels":panels[]{_key,style,"photo":coalesce(photo.asset->url,localImage),"name":title[$lang],"text":body[$lang]},
 "location":location[$lang],"beneficiaries":beneficiaries[$lang],"objectives":objectives[$lang],"activities":activities[$lang],"results":results[$lang],
 "story":select($lang=="ar"=>articlear,articleen)[]{..., _type=="articleImage"=>{"src":asset->url}}
 }
}`);

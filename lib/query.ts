import { defineQuery } from "next-sanity";
export const PUBLIC_CONTENT_QUERY = defineQuery(`*[
  _type in $types && approved == true && defined(slug.current) && defined(title.en) &&
  !(_id in path("drafts.**")) && !(_id in path("versions.**")) &&
  ($slug == "" || slug.current == $slug) &&
  ($term == "" || [title.en,summary.en,body.en,position.en,emphasis.en,pt::text(articleen)] match $term || tags[] match $term || panels[].title.en match $term || panels[].body.en match $term)
] | order(featured desc,order asc,date desc,_id asc)[$start...$end]{
 "id":_id,"section":_type,"slug":slug.current,"name":title.en,"intro":summary.en,
 "alt":imageAlt.en,"photo":coalesce(image.asset->url,localImage),
 "role":position.en,"prefix":honorific.en,category,date,tags,featured,
 "author":coalesce(select(author->approved==true=>author->title.en),byline),
 "authorSlug":select(author->approved==true=>author->slug.current),
 phoneAlt,latitude,longitude,"eyebrow":eyebrow.en,"emphasis":emphasis.en,target,value,"unit":unit.en,phone,email,url,deadline,
 "pdf":select(defined(pdf.asset)=>pdf.asset->url,localPdf==true=>"/files/profile.pdf"),
 $slug != "" => {
 "bio":body.en,"department":department.en,
 "seo":seoTitle.en,"description":seoDescription.en,
 "education":education[]{"degree":qualification.en,"school":institution.en,year},
 "panels":panels[]{_key,style,"photo":coalesce(photo.asset->url,localImage),"name":title.en,"text":body.en},
 "location":location.en,"beneficiaries":beneficiaries.en,"objectives":objectives.en,"activities":activities.en,"results":results.en,
 "story":articleen[]{..., _type=="articleImage"=>{"src":asset->url}}
 }
}`);

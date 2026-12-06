

const sections=['programmes','projects','impact','news','reports','partners','careers','about','safeguarding','gallery','settings']
export const dynamic='force-dynamic'

export async function GET(request:Request) {
  const input=new URL(request.url).searchParams
  const section=input.get('section')
  const lang=input.get('lang')||'en'
  if((section && !sections.includes(section))||!['en','ar'].includes(lang)) return Response.json({error:'Invalid section or language.'},{status:400})
  const project=process.env.SANITY_PROJECT_ID
  const dataset=process.env.SANITY_DATASET
  const token=process.env.SANITY_READ_TOKEN
  if(!project || !dataset || !token) return Response.json({configured:false,items:[]},{headers:{'Cache-Control':'no-store'}})
  if(!/^[a-z0-9]+$/.test(project)||!/^[-_a-z0-9]+$/.test(dataset)) return Response.json({error:'Content configuration unavailable.'},{status:503})
  const translated=['title','summary','body','imageAlt','location','beneficiaries','objectives','activities','results','unit'].map(key=>`"${key}":${key}.${lang}`).join(',')
  const query=`*[_type in $sections && approved == true] | order(date desc,_id asc)[0...500]{"id":_id,"section":_type,"slug":slug.current,${translated},"image":image.asset->url,"pdf":pdf.asset->url,url,category,date,deadline,value,phone,email}`
  const endpoint=new URL(`https://${project}.api.sanity.io/v2025-02-19/data/query/${dataset}`)
  endpoint.searchParams.set('query',query)
  endpoint.searchParams.set('$sections',JSON.stringify(section?[section]:sections))
  endpoint.searchParams.set('perspective','published')
  try {
    const response=await fetch(endpoint,{headers:{Authorization:'Bearer '+token},cache:'no-store',signal:AbortSignal.timeout(6000)})
    if (!response.ok) throw Error()
    const payload=await response.json()
    if (!Array.isArray(payload.result)) throw Error()
    return Response.json({configured:true,items:payload.result},{headers:{'Cache-Control':'public, s-maxage=30'}})
  }catch{return Response.json({configured:true,items:[],error:'The content library is temporarily unavailable.'},{status:503,headers:{'Cache-Control':'no-store'}})}
}

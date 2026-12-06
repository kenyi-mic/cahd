import {auth} from '@clerk/nextjs/server'
import Link from 'next/link'
import type { CSSProperties } from 'react'

export const dynamic='force-dynamic'
export const metadata={title:'Staff workspace | CAHD',robots:{index:false,follow:false}}
const panel:CSSProperties={width:'min(100% - 2rem, 44rem)',margin:'10vh auto',padding:'clamp(1.5rem,5vw,3.5rem)',borderRadius:'1rem',background:'#102838',color:'#fff',fontFamily:'system-ui,sans-serif',lineHeight:1.6}
const action:CSSProperties={display:'inline-block',padding:'.7rem 1.2rem',borderRadius:'.4rem',background:'#ffa435',color:'#102838',textDecoration:'none',fontWeight:700}
function StaffPanel({message,studio}:{message:string;studio?:string}) {
  return <main style={panel}><Link href="/" style={{color:'#a6da98'}}>CAHD home</Link><h1>Staff workspace</h1><p>{message}</p>{studio && <div><ol><li>Choose a section in the content library.</li><li>Write the English and Arabic text, then add approved photos or files.</li><li>Review permissions and translations, mark the entry cleared, and publish.</li></ol><a href={studio} style={action}>Open content studio</a></div>}</main>
}
export default async function AdminPage(){
  if(!process.env.CLERK_SECRET_KEY||!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) return <StaffPanel message="Staff sign-in is awaiting configuration. Contact the site administrator."/>
  const session=await auth()
  if(!session.userId) return session.redirectToSignIn()
  const editors=(process.env.CAHD_EDITOR_USER_IDS||'').split(',').map(value=>value.trim()).filter(Boolean)
  if(!editors.includes(session.userId)) return <StaffPanel message="This account has no editorial access. Ask a CAHD administrator to review your staff membership."/>
  let studio:URL
  try{studio=new URL(process.env.SANITY_STUDIO_URL||'');if(studio.protocol!=='https:'||studio.username||studio.password) throw Error()}catch{return <StaffPanel message="The editorial workspace address is awaiting configuration."/>}
  return <StaffPanel message="Manage the public website in CAHD Editorial. Use your invited Sanity account to open the content library." studio={studio.toString()}/>
}

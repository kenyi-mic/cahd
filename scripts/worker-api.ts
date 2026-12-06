import * as donations from "../app/api/donate/route";
import * as submissions from "../app/api/submit/route";
import * as content from "../app/api/content/route";
import {createClerkClient} from "@clerk/backend";

function staffPage(message:string,status=200,link?:URL){
 const href=link?.href.replaceAll("&","&amp;").replaceAll('"',"&quot;").replaceAll("<","&lt;");
 return new Response('<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>CAHD staff workspace</title><style>body{margin:0;background:#122738;color:white;font:17px/1.6 system-ui}main{max-width:680px;margin:12vh auto;padding:32px}img{width:85px;background:white;padding:8px;border-radius:12px}a{color:#a9d8b3}h1{font-size:2.5rem}</style><main><a href="/"><img src="/images/logo.webp" alt="CAHD home"></a><h1>Staff workspace</h1><p>'+message+'</p>'+(href?'<a href="'+href+'">Open content studio</a>':'')+'<p><a href="/">Return to CAHD</a></p></main></html>',{status,headers:{'Content-Type':'text/html;charset=utf-8','Cache-Control':'no-store','X-Robots-Tag':'noindex'}});
}
async function staff(req:Request){
 if(!process.env.CLERK_SECRET_KEY||!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY)return staffPage("Staff sign-in is awaiting configuration. Contact the site administrator.");
 const clerk=createClerkClient({secretKey:process.env.CLERK_SECRET_KEY,publishableKey:process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY});
 const auth=await clerk.authenticateRequest(req,{authorizedParties:[new URL(req.url).origin]});
 const location=auth.headers.get('location');
 if(location)return new Response(null,{status:307,headers:auth.headers});
 const user=auth.toAuth()?.userId;
 if(!user){const signIn=process.env.CAHD_CLERK_SIGN_IN_URL;if(signIn&&signIn.startsWith('https://')){const login=new URL(signIn);login.searchParams.set('redirect_url',new URL('/admin/',req.url).href);return Response.redirect(login.href,302)}return staffPage("Ask the administrator for access to CAHD’s staff sign-in portal.",401)}
 if(!(process.env.CAHD_EDITOR_USER_IDS||'').split(',').map(s=>s.trim()).includes(user))return staffPage("This account has no editorial access.",403);
 const studio=process.env.SANITY_STUDIO_URL;
 return studio?.startsWith('https://')?staffPage("Choose a section, write your update in both languages, then review and publish.",200,new URL(studio)):staffPage("The content studio address is awaiting configuration.");
}
export async function route(req:Request,path:string){
 if(path==="/admin"&&req.method==="GET")return staff(req);
 if(path==="/api/content"&&req.method==="GET")return content.GET(req);
 if(path==="/api/donate"||path==="/api/submit"){const handler=path==="/api/donate"?donations:submissions;if(req.method==="GET")return handler.GET(req);if(req.method==="POST")return handler.POST(req)}
 return new Response(null,{status:405});
}

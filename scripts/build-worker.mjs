import {build} from "esbuild";
import fs from "node:fs/promises";
import path from "node:path";
const assets={};
const types={html:"text/html;charset=utf-8",js:"application/javascript",css:"text/css",webp:"image/webp",pdf:"application/pdf",ico:"image/x-icon",txt:"text/plain",xml:"application/xml"};
async function load(dir,prefix,htmlOnly=false){
 for(const file of await fs.readdir(dir,{recursive:true,withFileTypes:true})){
  if(!file.isFile())continue;
  const name=path.join(file.parentPath,file.name);
  const ext=file.name.split(".").pop();
  if(!types[ext]||(htmlOnly&&ext!=="html"))continue;
  let url=prefix+"/"+path.relative(dir,name);
  if(htmlOnly)url=url==="/index.html"?"/":url.replace(/\.html$/,"");
  if(prefix==="/_next/static")url=url.split("/").map(encodeURIComponent).join("/");
  assets[url]=[types[ext],(await fs.readFile(name)).toString("base64")];
 }
}
await load("public","");await load(".next/static","/_next/static");await load(".next/server/app","",true);
assets["/robots.txt"]=[types.txt,(await fs.readFile(".next/server/app/robots.txt.body")).toString("base64")];
const {outputFiles}=await build({entryPoints:["scripts/worker-api.ts"],bundle:true,platform:"browser",target:"es2022",mainFields:["browser","module","main"],format:"iife",globalName:"service",write:false,minify:true,define:{"process.env":"env","process.env.NODE_ENV":'"production"'}});
const worker='const assets='+JSON.stringify(assets)+';\nfunction api(env){'+outputFiles[0].text+'; return service.route;}\n'+
'export default {async fetch(request,env){let p=new URL(request.url).pathname.replace(/\\/+$/,"")||"/";if(p.startsWith("/api/")||p==="/admin")return api(env)(request,p);if(!["GET","HEAD"].includes(request.method))return new Response(null,{status:405});if(p.startsWith("/_next/static/")){try{p=p.split("/").map(part=>encodeURIComponent(decodeURIComponent(part))).join("/")}catch{return new Response(null,{status:400})}}let a=Object.hasOwn(assets,p)?assets[p]:assets["/_not-found"];const data=request.method==="HEAD"?null:Uint8Array.from(atob(a[1]),c=>c.charCodeAt(0));return new Response(data,{status:Object.hasOwn(assets,p)?200:404,headers:{"Content-Type":a[0],"Cache-Control":p.startsWith("/_next/static/")?"public,max-age=31536000,immutable":p.startsWith("/images/")?"public,max-age=86400":"public,max-age=60","X-Content-Type-Options":"nosniff","Referrer-Policy":"strict-origin-when-cross-origin"}})}};';
await fs.mkdir("dist/server",{recursive:true});await fs.writeFile("dist/server/index.js",worker);console.log("Packaged",Object.keys(assets).length,"routes and assets.");

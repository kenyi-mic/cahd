import Website from "../../components/Website";
import {pages,programmes} from "../../data/content";
import {notFound} from "next/navigation";
export function generateStaticParams(){return [...Object.keys(pages).map(key=>({path:[key]})),...programmes.map(p=>({path:["programmes",p.slug]})),{path:["search"]}];}
type Props={params:Promise<{path:string[]}>};
export async function generateMetadata({params}:Props){const {path}=await params;return {title:(path.length===2?programmes.find(p=>p.slug===path[1])?.title[0]:pages[path[0]]?.title[0])??"Search"};}
export default async function Page({params}:Props){const {path}=await params;if(!generateStaticParams().some(p=>p.path.join("/")===path.join("/")))notFound();return <Website path={path}/>;}

// Executive-preview branch: no live data or database access.
import { auth } from "@clerk/nextjs/server";
import { listings,inquiries,conversations,messages,preferences,stats,sampleUsers,auditLogs } from "@/lib/executive-fixtures";
export const dynamic="force-dynamic";
const reply=(body:unknown,status=200)=>Response.json(body,{status,headers:{"Cache-Control":"private, no-store","X-HomeSwipe-Demo":"fictional"}});
export async function GET(request:Request,{params}:{params:Promise<{route?:string[]}>}){
const path=(await params).route?.join("/")??"";
if(path==="healthz")return reply({status:"ok",demo:true,databaseConnected:false});
const {userId}=await auth();if(!userId)return reply({error:"Sign in to the executive preview."},401);
const role=new URL(request.url).searchParams.get("view")==="landlord"?"landlord":"broker";
switch(path){
case "me":return reply({id:userId,role:"admin",name:"Executive Preview",email:null,phone:null,licenseId:null,licenseState:null,brokerage:null,businessAddress:null});
case "listings":return reply(listings);
case "saved":return reply(listings.filter(l=>l.saved));
case "preferences":return reply(preferences);
case "broker/listings":return reply(listings.filter(l=>l.ownerId==="demo-"+role));
case "broker/inquiries":return reply(inquiries(role));
case "conversations":return reply(conversations("consumer",userId));
case "broker/conversations":return reply(conversations(role,userId));
case "admin/stats":return reply(stats);
case "admin/users":return reply(sampleUsers);
case "admin/listings":return reply(listings);
case "admin/inquiries":return reply(inquiries());
case "admin/audit-logs":return reply(auditLogs);
}
const match=path.match(/^(broker\/)?conversations\/(\d+)\/messages$/);
if(match)return reply(messages(Number(match[2]),match[1]?role:"consumer",userId));
return reply({error:"Not available in the demonstration."},404);
}
const readonly=()=>reply({error:"Executive preview is read-only. No live data was changed."},403);
export const POST=readonly;export const PUT=readonly;export const PATCH=readonly;export const DELETE=readonly;

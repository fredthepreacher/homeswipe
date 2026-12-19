const base = [
  { price: 1250000, address: "310 W 52nd St, Apt 14B", bedrooms: 2, bathrooms: 2,   sqft: 1100, propertyType: "Condo",     subtype: "High-Rise",  description: "Sun-drenched corner unit in Hell's Kitchen with floor-to-ceiling windows, chef's kitchen, and skyline views from every room.", imageUrl: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=900&q=80" },
  { price: 895000,  address: "45 E 9th St, Apt 3C",    bedrooms: 1, bathrooms: 1,   sqft: 720,  propertyType: "Condo",     subtype: "Pre-War",    description: "Classic Greenwich Village pre-war with original moldings, hardwood floors, and a quiet garden outlook.", imageUrl: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=900&q=80" },
  { price: 2400000, address: "1 Morton Sq, Apt 8W",    bedrooms: 3, bathrooms: 2.5, sqft: 1850, propertyType: "Condo",     subtype: "Loft",       description: "Expansive West Village loft with 12-ft ceilings, private terrace, and full-service doorman building.", imageUrl: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=900&q=80" },
  { price: 3100,    address: "500 W 43rd St, Apt 22K", bedrooms: 1, bathrooms: 1,   sqft: 650,  propertyType: "Apartment", subtype: "Rental",     description: "Modern rental with in-unit laundry, rooftop pool, and gym. Steps from the A/C/E at 42nd St.", imageUrl: "https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=900&q=80" },
  { price: 4250,    address: "205 E 85th St, Apt 6F",  bedrooms: 2, bathrooms: 1,   sqft: 880,  propertyType: "Apartment", subtype: "Rental",     description: "Bright Upper East Side two-bedroom with renovated kitchen, generous closets, and elevator building.", imageUrl: "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=900&q=80" },
  { price: 1875000, address: "88 Greenwich St, Apt 31A", bedrooms: 2, bathrooms: 2, sqft: 1240, propertyType: "Condo",     subtype: "High-Rise",  description: "FiDi tower residence with Hudson River views, marble baths, and 24-hour concierge.", imageUrl: "https://images.unsplash.com/photo-1567496898669-ee935f5f647a?w=900&q=80" },
  { price: 5600,    address: "150 Sullivan St, Apt 2R", bedrooms: 2, bathrooms: 2,  sqft: 1050, propertyType: "Apartment", subtype: "Rental",     description: "SoHo walk-up with exposed brick, skylight, and a private roof cabana. Pet friendly.", imageUrl: "https://images.unsplash.com/photo-1484154218962-a197022b5858?w=900&q=80" },
  { price: 4750000, address: "12 E 88th St, Townhouse", bedrooms: 5, bathrooms: 4.5, sqft: 4200, propertyType: "Townhouse", subtype: "Historic",  description: "Rare Carnegie Hill townhouse steps from Central Park. Five floors, elevator, landscaped garden.", imageUrl: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=900&q=80" },
  { price: 2950,    address: "620 W 153rd St, Apt 4A", bedrooms: 1, bathrooms: 1,   sqft: 700,  propertyType: "Apartment", subtype: "Rental",     description: "Hamilton Heights charmer with high ceilings, tons of natural light, and easy 1-train access.", imageUrl: "https://images.unsplash.com/photo-1502005229762-cf1b2da7c5d6?w=900&q=80" },
  { price: 1495000, address: "225 Rector Pl, Apt 11H", bedrooms: 2, bathrooms: 2,   sqft: 1150, propertyType: "Condo",     subtype: "Waterfront", description: "Battery Park City home overlooking the marina, with pool, gym, and playground on site.", imageUrl: "https://images.unsplash.com/photo-1493246507139-91e8fad9978e?w=900&q=80" },
];
export const listings = base.map((l,i)=>({...l,id:i+1,address:"DEMO · "+["Hudson View Residence","Village Corner Loft","West Village Terrace","Midtown Skyline","East Side Garden","Downtown River View","SoHo Brick Loft","Parkside Townhouse","Heights Courtyard","Harborfront Residence"][i],city:"Manhattan",state:"NY",description:"Fictional demonstration property. Not a real available listing. "+l.description,saved:i===1||i===4,ownerId:i%2===0?"demo-broker":"demo-landlord",ownerName:i%2===0?"Demo Brokerage":"Demo Property Group",createdAt:"2026-12-15T15:00:00Z"}));
export const sampleUsers = [
{id:"demo-buyer",name:"Jamie Sample",email:"jamie@example.test",role:"consumer",brokerage:null,licenseState:null},
{id:"demo-renter",name:"Taylor Sample",email:"taylor@example.test",role:"consumer",brokerage:null,licenseState:null},
{id:"demo-broker",name:"Demo Brokerage",email:"broker@example.test",role:"broker",brokerage:"Demo Brokerage",licenseState:"NY"},
{id:"demo-landlord",name:"Demo Property Group",email:"landlord@example.test",role:"landlord",brokerage:"Demo Property Group",licenseState:"NY"}
].map(u=>({...u,phone:null,createdAt:"2026-12-15T15:00:00Z"}));
const now=()=>new Date(Date.now()-1800000).toISOString();
export const inquiries=(role?:string)=>{
const rows=listings.slice(0,4).map((l,i)=>({id:i+1,listingId:l.id,listingAddress:l.address,ownerId:l.ownerId,name:i%2===0?"Jamie Sample":"Taylor Sample",email:i%2===0?"jamie@example.test":"taylor@example.test",message:"Fictional inquiry: Could I schedule a viewing this weekend?",createdAt:now()}));
return role?rows.filter(r=>r.ownerId==="demo-"+role):rows;
};
export function conversations(role:string,userId:string){
const pro=role!=="consumer";const pool=pro?listings.filter(l=>l.ownerId==="demo-"+role):[listings[1],listings[4]];
return pool.slice(0,2).map((l,i)=>({id:l.id,listingId:l.id,consumerId:pro?"demo-buyer":userId,consumerName:pro?"Jamie Sample":l.ownerName,listingAddress:l.address,listingImage:l.imageUrl,listingPrice:l.price,lastMessage:{id:i+1,senderId:pro?"demo-buyer":l.ownerId,content:pro?"Is a viewing available this weekend?":"Happy to show you this lovely home!",createdAt:now()},unreadCount:i===0?1:0,createdAt:now()}));
}
export const messages=(id:number,role:string,userId:string)=>{
const l=listings.find(l=>l.id===id);if(!l)return[];const pro=role!=="consumer";
return [{id:1,senderId:pro?"demo-buyer":userId,content:"Hi! I love this home. Is it possible to schedule a viewing?"},{id:2,senderId:pro?userId:l.ownerId,content:"Absolutely! This is an example conversation for the HomeSwipe presentation."}].map(m=>({...m,conversationId:id,createdAt:now(),readAt:now()}));};
export const preferences={budgetMin:2500,budgetMax:5800,budgetType:"rent",locations:["Manhattan","Long Island City","Brooklyn"],moveTimeline:"1-3m",bedroomsMin:1,propertyTypes:["Apartment","Condo"],amenities:{pool:false,petFriendly:true,inUnitLaundry:true,gym:true,yard:false,parking:false,elevator:true,garageType:"none"}};
export const stats={totalUsers:sampleUsers.length,totalListings:listings.length,totalInquiries:4,eventsToday:4,usersByRole:[{role:"consumer",count:2},{role:"broker",count:1},{role:"landlord",count:1}]};
export const auditLogs=[
{id:4,userName:"Jamie Sample",userRole:"consumer",action:"inquiry.submitted",entityType:"listing",entityId:1,details:{name:"Jamie Sample",listingId:1}},
{id:3,userName:"Demo Brokerage",userRole:"broker",action:"listing.created",entityType:"listing",entityId:1,details:{address:listings[0].address}},
{id:2,userName:"Taylor Sample",userRole:"consumer",action:"user.registered",entityType:"user",entityId:null,details:{role:"consumer"}},
{id:1,userName:"Demo Property Group",userRole:"landlord",action:"user.login",entityType:"user",entityId:null,details:null}
].map(l=>({...l,userId:null,ipAddress:null,createdAt:now()}));

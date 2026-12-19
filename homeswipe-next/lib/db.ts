// Deliberately disabled on the executive demo branch.
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import type * as schema from "./schema";
type Db=NodePgDatabase<typeof schema>;
const deny=():never=>{throw new Error("Executive preview: database access is disabled.");};
export const dbAdmin:Db=new Proxy({} as Db,{get:deny});
export type Tx=Parameters<Parameters<Db["transaction"]>[0]>[0];
export type JwtClaims=Record<string,unknown>&{sub:string};
export async function withClaims<T>(_claims:JwtClaims,_fn:(tx:Tx)=>Promise<T>):Promise<T>{return deny();}

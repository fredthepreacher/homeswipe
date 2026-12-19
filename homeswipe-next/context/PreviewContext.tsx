"use client";
import {createContext,useContext,useEffect,useState,type ReactNode} from "react";
export type PreviewRole="consumer"|"broker"|"landlord"|null;
interface PreviewContextValue{previewRole:PreviewRole;setPreviewRole:(role:PreviewRole)=>void;exitPreview:()=>void;blockedCount:number;}
const PreviewContext=createContext<PreviewContextValue|null>(null);
const key="homeswipe-executive-view";
export function PreviewProvider({children}:{children:ReactNode}){
const [previewRole,setRole]=useState<PreviewRole>(null);
useEffect(()=>{const v=sessionStorage.getItem(key);if(v==="consumer"||v==="broker"||v==="landlord")setRole(v);},[]);
function setPreviewRole(role:PreviewRole){if(role)sessionStorage.setItem(key,role);else sessionStorage.removeItem(key);setRole(role);}
return <PreviewContext.Provider value={{previewRole,setPreviewRole,exitPreview:()=>setPreviewRole(null),blockedCount:0}}>{children}</PreviewContext.Provider>;}
export function usePreview(){const ctx=useContext(PreviewContext);if(!ctx)throw new Error("usePreview must be inside PreviewProvider");return ctx;}

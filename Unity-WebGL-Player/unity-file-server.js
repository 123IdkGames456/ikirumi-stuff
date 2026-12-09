"use strict";
const DB_NAME="ikirumi-unity-webgl-player";
const STORE="handles";
const PREFIX=new URL("./__local__/",self.registration.scope).pathname;
self.addEventListener("install",event=>event.waitUntil(self.skipWaiting()));
self.addEventListener("activate",event=>event.waitUntil(self.clients.claim()));
function openDB(){return new Promise((resolve,reject)=>{const req=indexedDB.open(DB_NAME,1);req.onupgradeneeded=()=>req.result.createObjectStore(STORE);req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)})}
async function rootHandle(){const db=await openDB();const handle=await new Promise((resolve,reject)=>{const req=db.transaction(STORE).objectStore(STORE).get("buildRoot");req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)});db.close();return handle}
function mime(path){const clean=path.replace(/\.(br|gz)$/i,"");const ext=clean.split(".").pop().toLowerCase();return ({wasm:"application/wasm",js:"text/javascript",css:"text/css",html:"text/html",json:"application/json",png:"image/png",jpg:"image/jpeg",jpeg:"image/jpeg",webp:"image/webp",svg:"image/svg+xml",ico:"image/x-icon",mp4:"video/mp4",webm:"video/webm",mp3:"audio/mpeg",ogg:"audio/ogg",txt:"text/plain",xml:"application/xml",data:"application/octet-stream"})[ext]||"application/octet-stream"}
async function findFile(root,parts){let current=root;for(let i=0;i<parts.length;i++){const last=i===parts.length-1;if(last){const fileHandle=await current.getFileHandle(parts[i]);return fileHandle.getFile()}current=await current.getDirectoryHandle(parts[i])}throw new Error("Missing file")}
async function serve(request,url){
 try{
  const encoded=url.pathname.slice(PREFIX.length).split("/").filter(Boolean);
  const parts=encoded.map(p=>decodeURIComponent(p));
  if(!parts.length||parts.some(p=>p==="."||p===".."||p.includes("/")||p.includes("\\")))return new Response("Invalid local path",{status:400});
  const root=await rootHandle();if(!root)return new Response("No Unity folder selected yet",{status:404});
  const permission=await root.queryPermission({mode:"read"});if(permission!=="granted")return new Response("Folder permission expired. Return to the player and select the folder again.",{status:403});
  const file=await findFile(root,parts);
  const headers=new Headers({"Content-Type":mime(parts.join("/")),"Accept-Ranges":"bytes","Cache-Control":"no-store"});
  const encoding=parts.at(-1).match(/\.(br|gz)$/i)?.[1];if(encoding)headers.set("Content-Encoding",encoding==="br"?"br":"gzip");
  const range=request.headers.get("range");
  if(range){const match=/bytes=(\d*)-(\d*)/.exec(range);if(match){const start=match[1]?Number(match[1]):0;const end=match[2]?Math.min(Number(match[2]),file.size-1):file.size-1;if(start<=end&&start<file.size){headers.set("Content-Range","bytes "+start+"-"+end+"/"+file.size);headers.set("Content-Length",String(end-start+1));return new Response(request.method==="HEAD"?null:file.slice(start,end+1),{status:206,headers})}}}
  headers.set("Content-Length",String(file.size));
  return new Response(request.method==="HEAD"?null:file,{status:200,headers});
 }catch(error){return new Response("Local Unity file not found: "+error.message,{status:404,headers:{"Content-Type":"text/plain; charset=utf-8"}})}
}
self.addEventListener("fetch",event=>{
 const url=new URL(event.request.url);
 if(url.origin===self.location.origin&&url.pathname.startsWith(PREFIX))event.respondWith(serve(event.request,url));
});
(() => {
"use strict";
const $=id=>document.getElementById(id);
const DB_NAME="ikirumi-unity-webgl-player";
const STORE="handles";
let directoryHandle=null;
let unityInstance=null;
let activeObjectUrl=null;
let swReady=false;

function status(message,type=""){const el=$("status");el.textContent=message;el.className="status "+type}
function openDB(){return new Promise((resolve,reject)=>{const req=indexedDB.open(DB_NAME,1);req.onupgradeneeded=()=>req.result.createObjectStore(STORE);req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)})}
async function saveHandle(handle){const db=await openDB();await new Promise((resolve,reject)=>{const tx=db.transaction(STORE,"readwrite");tx.objectStore(STORE).put(handle,"buildRoot");tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error)});db.close()}
async function getHandle(){const db=await openDB();const value=await new Promise((resolve,reject)=>{const req=db.transaction(STORE).objectStore(STORE).get("buildRoot");req.onsuccess=()=>resolve(req.result||null);req.onerror=()=>reject(req.error)});db.close();return value}
async function setupWorker(){
 if(!("serviceWorker" in navigator)){status("This browser does not support the local file loader. Use Chrome or Edge on PC.","error");return false}
 try{
  await navigator.serviceWorker.register("./unity-file-server.js",{scope:"./"});
  await navigator.serviceWorker.ready;
  if(!navigator.serviceWorker.controller){
   await new Promise(resolve=>{navigator.serviceWorker.addEventListener("controllerchange",resolve,{once:true});setTimeout(resolve,2500)});
  }
  swReady=!!navigator.serviceWorker.controller;
  if(!swReady)status("The local file system is ready to set up. Refresh this page once, then choose your folder.","error");
  return swReady;
 }catch(e){status("Could not start the local file loader: "+e.message,"error");return false}
}
function pathUrl(path){return "./__local__/"+path.split("/").map(encodeURIComponent).join("/")}
async function getFile(dir,name){return dir.getFileHandle(name)}
async function detectBuild(root){
 const build=await root.getDirectoryHandle("Build");
 const files=[];
 for await(const [name,handle] of build.entries())if(handle.kind==="file")files.push(name);
 const loader=files.find(n=>/\.loader\.js$/i.test(n));
 if(!loader)throw Error("No .loader.js file was found inside the Build folder. Make sure this is a Unity WebGL build.");
 const base=loader.replace(/\.loader\.js$/i,"");
 const find=suffix=>files.find(n=>n.toLowerCase()=== (base+suffix).toLowerCase()) || files.find(n=>n.toLowerCase()=== (base+suffix+".br").toLowerCase()) || files.find(n=>n.toLowerCase()=== (base+suffix+".gz").toLowerCase());
 const data=find(".data"),framework=find(".framework.js"),wasm=find(".wasm");
 if(!data||!framework||!wasm)throw Error("The Build folder is missing one or more required files (.data, .framework.js, .wasm). Check that you selected the original Unity build folder.");
 return {loader,data,framework,wasm,base};
}
function showError(message){$("loading").hidden=true;$("gameError").hidden=false;$("gameError").textContent=message}
async function stopGame(){if(unityInstance){try{await unityInstance.Quit()}catch(e){}unityInstance=null}if(activeObjectUrl){URL.revokeObjectURL(activeObjectUrl);activeObjectUrl=null}const old=$("unityLoader");if(old)old.remove()}
async function runBuild(root,build){
 await stopGame();
 $("gameError").hidden=true;$("loading").hidden=false;$("progressBar").style.width="0%";$("progressText").textContent="Preparing Unity loader";$("loadingTitle").textContent="Loading your game…";
 $("intro").hidden=true;$("player").hidden=false;$("gameName").textContent=build.base.replace(/[-_]/g," ");$("gamePath").textContent="Local folder · "+(root.name||"Unity build");
 const loader=document.createElement("script");loader.id="unityLoader";loader.src=pathUrl("Build/"+build.loader);loader.onerror=()=>showError("Could not load the Unity loader script. Check that the Build folder contains all build files.");
 document.body.appendChild(loader);
 loader.onload=()=>{
  const canvas=$("unityCanvas");
  const config={
   dataUrl:pathUrl("Build/"+build.data),
   frameworkUrl:pathUrl("Build/"+build.framework),
   codeUrl:pathUrl("Build/"+build.wasm),
   streamingAssetsUrl:pathUrl("StreamingAssets"),
   companyName:"Ikirumi",
   productName:build.base,
   productVersion:"1.0"
  };
  if(typeof window.createUnityInstance!=="function"){showError("Unity loader loaded, but createUnityInstance was not found.");return}
  window.createUnityInstance(canvas,config,progress=>{
   const percent=Math.round(progress*100);$("progressBar").style.width=percent+"%";$("progressText").textContent=percent+"%";
  }).then(instance=>{
   unityInstance=instance;$("loading").hidden=true;$("runtimeInfo").textContent="Loaded from local folder";
   canvas.focus();
  }).catch(error=>showError("Unity could not start this build.\n\n"+(error&&error.message?error.message:String(error))+"\n\nCheck that the build is complete and was exported for WebGL."));
 };
}
async function chooseFolder(){
 if(!swReady){status("Refresh this page once to activate its local file loader, then try again.","error");return}
 try{
  const handle=await window.showDirectoryPicker({id:"ikirumi-unity-webgl",mode:"read"});
  status("Checking Unity build files…");
  const build=await detectBuild(handle);
  await saveHandle(handle);
  const permission=await handle.queryPermission({mode:"read"});
  if(permission!=="granted"){const granted=await handle.requestPermission({mode:"read"});if(granted!=="granted")throw Error("Read permission was not granted for this folder.")}
  status("Build found. Starting game…","good");
  await runBuild(handle,build);
 }catch(e){if(e.name==="AbortError")return;console.error(e);status(e.message||"Could not open this folder.","error")}
}
$("chooseButton").addEventListener("click",chooseFolder);
$("changeButton").addEventListener("click",async()=>{await stopGame();$("player").hidden=true;$("intro").hidden=false;status("Choose another Unity WebGL build folder.")});
$("fullscreenButton").addEventListener("click",async()=>{
 const frame=$("gameFrame");
 try{if(!document.fullscreenElement)await frame.requestFullscreen();else await document.exitFullscreen()}catch(e){status("Fullscreen is not available: "+e.message,"error")}
});
document.addEventListener("fullscreenchange",()=>document.body.classList.toggle("is-fullscreen",!!document.fullscreenElement));
window.addEventListener("error",e=>{if($("player")&&!$("player").hidden&&e.message)console.error("Unity runtime:",e.message)});
(async()=>{
 const supported=!!window.showDirectoryPicker;
 $("supportHint").textContent=supported?"Folder access is supported in this browser. Best results: Chrome or Edge.":"Your browser does not support direct folder selection. Open this page in desktop Chrome or Edge.";
 $("chooseButton").disabled=!supported;
 if(!supported){status("Use desktop Chrome or Microsoft Edge to select a folder.","error");return}
 const ready=await setupWorker();
 $("chooseButton").disabled=!ready;
 if(ready)status("Ready. Choose the folder containing your Unity WebGL index.html.","good");
})();
})();
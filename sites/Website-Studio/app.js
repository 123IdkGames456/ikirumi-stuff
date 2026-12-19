(()=>{
"use strict";
const $=id=>document.getElementById(id);
const uid=()=>Math.random().toString(36).slice(2,9);
const clone=x=>JSON.parse(JSON.stringify(x));
const escapeHTML=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const slugify=s=>String(s||"page").toLowerCase().trim().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")||"page";
const icons={Navbar:"☰",Hero:"✦",Heading:"T",Text:"≡",Button:"▰",Card:"▢",Image:"▧",Container:"□",Grid:"▦",Switcher:"◉",Input:"⌨",Badge:"◆",Divider:"―",Footer:"▤",Video:"▶",Avatar:"◉",Icon:"✳",List:"☷",Accordion:"＋",Form:"▣",Stat:"↗",Pricing:"＄",Testimonial:"❝"};
const components=[
["Navbar","Navigation","☰"],["Hero","Sections","✦"],["Heading","Text","T"],["Text","Text","≡"],["Button","Actions","▰"],["Card","Layout","▢"],["Image","Media","▧"],["Container","Layout","□"],["Grid","Layout","▦"],["Switcher","Forms","◉"],["Input","Forms","⌨"],["Badge","Text","◆"],["Divider","Layout","―"],["Footer","Navigation","▤"],["Video","Media","▶"],["Avatar","Media","◉"],["Icon","Media","✳"],["List","Text","☷"],["Accordion","Interactive","＋"],["Form","Forms","▣"],["Stat","Sections","↗"],["Pricing","Sections","＄"],["Testimonial","Sections","❝"]
];
const bgPresets=[
["Aurora","linear-gradient(135deg,#17152f,#4b3478 55%,#c084fc)"],
["Ocean","linear-gradient(135deg,#082f49,#0e7490 55%,#67e8f9)"],
["Sunset","linear-gradient(135deg,#431407,#c2410c 55%,#fbbf24)"],
["Mint","linear-gradient(135deg,#052e2b,#0f766e 55%,#99f6e4)"],
["Rose","linear-gradient(135deg,#4a044e,#be185d 55%,#f9a8d4)"],
["Slate","linear-gradient(135deg,#0f172a,#334155 55%,#94a3b8)"]
];
const images=[
["Workspace","https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=900&q=85"],
["Architecture","https://images.unsplash.com/photo-1487958449943-2429e8be8625?w=900&q=85"],
["Nature","https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=900&q=85"],
["Creative","https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?w=900&q=85"],
["Design","https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=900&q=85"],
["Technology","https://images.unsplash.com/photo-1518770660439-4636190af475?w=900&q=85"]
];
const iconSet=["✦","✳","◈","◇","◎","✧","↗","⌘","⚡","☼","♥","✓","★","＋","→","∞","◉","▦"];
const defaultBlueprint='Button "Explore" {\n  OnClick {\n    Navigate("About")\n  }\n}';
function makeElement(type,overrides={}){
 const names={Navbar:"Brand navigation",Hero:"Make your next idea real",Heading:"A better way to build",Text:"Write a short paragraph that tells visitors what makes this special.",Button:"Get started",Card:"Feature title",Image:"",Container:"Section container",Grid:"Explore what is possible",Switcher:"Enable notifications",Input:"Your email address",Badge:"NEW",Divider:"",Footer:"Made with care by Ikirumi",Video:"Watch the introduction",Avatar:"IK",Icon:"✦",List:"First item\nSecond item\nThird item",Accordion:"Frequently asked question",Form:"Join the newsletter",Stat:"1,200+",Pricing:"Starter plan",Testimonial:"This made our work so much easier.",};
 return {id:uid(),type,text:names[type]??type,href:"",imageUrl:"",background:"",color:"",fontSize:type==="Heading"?36:type==="Hero"?48:15,radius:12,width:"auto",align:"left",spacing:18,checked:true,level:2,...overrides};
}
const initial={
 name:"My Website",activePage:"home",blueprint:defaultBlueprint,theme:"violet",
 pages:[
  {id:"home",name:"Home",slug:"",bg:"#ffffff",width:"1200",elements:[
   makeElement("Navbar",{text:"Northstar",href:""}),
   makeElement("Hero",{text:"Make room for your next big idea.",background:"linear-gradient(135deg,#17152f,#4b3478 58%,#8b70df)",color:"#ffffff",fontSize:48,align:"left"}),
   makeElement("Grid",{text:"Everything you need to move forward"}),
   makeElement("Card",{text:"Thoughtful design",background:"#f5f2fc"}),
   makeElement("Card",{text:"Simple workflows",background:"#f5f2fc"}),
   makeElement("Card",{text:"Room to grow",background:"#f5f2fc"}),
   makeElement("Button",{text:"Explore the studio",href:"about"}),
   makeElement("Footer",{text:"© 2026 Northstar Studio"})
  ]},
  {id:"about",name:"About",slug:"about",bg:"#ffffff",width:"1200",elements:[
   makeElement("Heading",{text:"A little about us",fontSize:40}),
   makeElement("Text",{text:"We help curious people turn good ideas into thoughtful digital experiences."}),
   makeElement("Image",{imageUrl:images[1][1],text:"Studio architecture"}),
   makeElement("Button",{text:"Get in touch",href:"contact"})
  ]},
  {id:"contact",name:"Contact",slug:"contact",bg:"#ffffff",width:"1200",elements:[
   makeElement("Heading",{text:"Let's talk"}),
   makeElement("Text",{text:"Have a question or a project in mind? Send us a note."}),
   makeElement("Form",{text:"Send us a message"})
  ]}
 ]
};
let state=loadState(),selectedId=null,viewport="desktop",zoom=100,preview=false,history=[],future=[],toastTimer;
function loadState(){try{const s=JSON.parse(localStorage.getItem("ikirumi.website-studio.project")||"null");return s&&Array.isArray(s.pages)&&s.pages.length?s:clone(initial)}catch{return clone(initial)}}
function page(){return state.pages.find(p=>p.id===state.activePage)||state.pages[0]}
function selected(){return page().elements.find(e=>e.id===selectedId)||null}
function save(){localStorage.setItem("ikirumi.website-studio.project",JSON.stringify(state));$("saveStatus").classList.remove("saving");$("saveStatus").innerHTML="<i></i> Saved locally"}
function commit(){history.push(clone(state));if(history.length>60)history.shift();future=[];render();save()}
function mutate(fn){history.push(clone(state));if(history.length>60)history.shift();future=[];fn();render();save()}
function toast(msg){const t=$("toast");t.textContent=msg;t.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove("show"),2200)}
function setTab(name){document.querySelectorAll(".panel-tab").forEach(b=>{const on=b.dataset.tab===name;b.classList.toggle("active",on);b.setAttribute("aria-selected",String(on))});document.querySelectorAll(".panel-view").forEach(v=>v.classList.toggle("active",v.id==="tab-"+name))}
function el(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n}
function addComponent(type){const item=makeElement(type);mutate(()=>{page().elements.push(item);selectedId=item.id});setTab("layers");toast(type+" added")}
function makeNode(type,props={}){const n=document.createElement(type);Object.entries(props).forEach(([k,v])=>{if(k==="class")n.className=v;else if(k==="text")n.textContent=v;else n.setAttribute(k,v)});return n}
function applyCommon(node,item){node.style.marginBottom=(Number(item.spacing)||0)+"px";node.style.width=item.width||"auto";node.style.maxWidth=item.width==="auto"?"100%":item.width;node.style.textAlign=item.align||"left";if(item.color)node.style.color=item.color;if(item.background)node.style.background=item.background;if(item.radius!=null)node.style.borderRadius=Number(item.radius)+"px";if(item.fontSize)node.style.fontSize=Math.max(9,Math.min(100,Number(item.fontSize)))+"px"}
function pageLink(href){return state.pages.find(p=>p.id===href||p.slug===href||p.name.toLowerCase()===String(href).toLowerCase())}
function renderElement(item,forExport=false){
 let wrap=el("div","canvas-element"+(!forExport&&item.id===selectedId&&!preview?" selected":""));wrap.dataset.elementId=item.id;wrap.dataset.kind=item.type.toUpperCase();if(forExport)wrap.className="export-element";
 let n,inner;
 switch(item.type){
 case "Navbar":
  n=el("nav","site-nav");const brand=el("strong","",item.text||state.name);n.append(brand);const links=el("div","nav-links");state.pages.forEach(p=>{const a=el("a","",p.name);a.href="#"+p.id;a.dataset.navigate=p.id;links.append(a)});n.append(links);break;
 case "Hero":
  n=el("section","site-hero");const h=el("h1","",item.text);h.style.fontSize=(Number(item.fontSize)||48)+"px";h.style.color=item.color||"#fff";const p=el("p","",item.subtitle||"A clear message, a little personality and a reason to explore.");p.style.color=item.color==="#ffffff"?"#e8e2f4":"#d9d4e7";const a=el("a","site-button",item.buttonText||"Discover more");a.href=item.href?"#"+(pageLink(item.href)?.id||item.href):"#";if(item.href)a.dataset.navigate=pageLink(item.href)?.id||item.href;n.append(h,p,a);break;
 case "Heading":n=el(item.level===1?"h1":"h2","",item.text);n.style.fontSize=(Number(item.fontSize)||36)+"px";n.style.lineHeight="1.12";n.style.letterSpacing="-.045em";n.style.margin="0 0 12px";break;
 case "Text":n=el("p","",item.text);n.style.lineHeight="1.75";n.style.color=item.color||"#6c6878";n.style.fontSize=(Number(item.fontSize)||15)+"px";n.style.margin="0 0 14px";break;
 case "Button":n=el("a","site-button",item.text);n.href=item.href?"#"+(pageLink(item.href)?.id||item.href):"#";if(item.href)n.dataset.navigate=pageLink(item.href)?.id||item.href;break;
 case "Card":n=el("article","site-card");n.append(el("h3","",item.text));n.append(el("p","",item.subtitle||"Add a short description to explain this feature, service or idea."));break;
 case "Image":n=el("div","");if(item.imageUrl){const img=el("img","site-image");img.src=item.imageUrl;img.alt=item.text||"Website image";n.append(img)}else{n=el("div","site-image-placeholder","▧ Add an image URL in the inspector");n.style.cssText="min-height:180px;background:linear-gradient(135deg,#e8e1f5,#c5b6e6);display:grid;place-items:center;color:#66518c;border-radius:12px;font-size:12px"}break;
 case "Container":n=el("section","site-section");n.append(el("h2","",item.text));n.append(el("p","","A flexible section for grouping your content. Add more components around it to build your layout."));break;
 case "Grid":n=el("section","site-section");n.append(el("h2","",item.text));const grid=el("div","site-grid");for(let i=0;i<3;i++){const c=el("article","site-card");c.append(el("h3","",["Plan","Create","Launch"][i]));c.append(el("p","","A simple building block for your next great idea."));grid.append(c)}n.append(grid);break;
 case "Switcher":n=el("label","site-switch-row");n.style.display="flex";n.style.alignItems="center";n.style.gap="10px";n.append(el("span","",item.text));const sw=el("button","site-switch"+(item.checked?"":" off"));sw.type="button";sw.setAttribute("aria-label","Toggle "+item.text);sw.dataset.toggle="true";n.append(sw);break;
 case "Input":n=el("input","site-input");n.placeholder=item.text;n.type="text";break;
 case "Badge":n=el("span","site-badge",item.text);break;
 case "Divider":n=el("hr","site-divider");break;
 case "Footer":n=el("footer","site-footer",item.text);break;
 case "Video":n=el("div","video-placeholder");n.innerHTML="";n.append(el("span","video-play","▶"));n.append(el("strong","",item.text));break;
 case "Avatar":n=el("div","site-avatar",item.text||"IK");break;
 case "Icon":n=el("div","site-icon",item.text||"✦");break;
 case "List":n=el("ul","site-list");String(item.text||"").split("\n").filter(Boolean).forEach(x=>n.append(el("li","",x)));break;
 case "Accordion":n=el("details","site-accordion");n.append(el("summary","",item.text));n.append(el("p","","Add the answer or supporting information here."));break;
 case "Form":n=el("form","site-form");n.addEventListener("submit",e=>{e.preventDefault();toast("Demo form submitted")});n.append(el("h3","",item.text));const input=el("input","site-input");input.placeholder="Your email";input.type="email";input.required=true;n.append(input);const b=el("button","site-button","Send message");b.type="submit";n.append(b);break;
 case "Stat":n=el("div","site-stat");n.append(el("strong","",item.text));n.append(el("small","",item.subtitle||"Projects completed"));break;
 case "Pricing":n=el("article","site-card site-pricing");n.append(el("span","site-badge","POPULAR"));n.append(el("h3","",item.text));n.append(el("strong","","$19 / month"));n.append(el("p","","A simple plan to get started."));n.append(el("a","site-button","Choose plan"));break;
 case "Testimonial":n=el("blockquote","site-testimonial");n.append(el("p","",item.text));n.append(el("small","","— A happy customer"));break;
 default:n=el("div","site-card",item.text||item.type)
 }
 applyCommon(n,item);wrap.append(n);return wrap;
}
function renderCanvas(){
 const p=page(),canvas=$("canvasPage");canvas.replaceChildren();canvas.style.background=p.bg||"#fff";canvas.style.maxWidth=p.width==="100%"?"none":p.width+"px";canvas.style.margin="0 auto";
 p.elements.forEach(item=>{const node=renderElement(item);canvas.append(node)});
 canvas.querySelectorAll("[data-navigate]").forEach(a=>a.addEventListener("click",e=>{if(preview){e.preventDefault();const dest=a.dataset.navigate;if(state.pages.some(x=>x.id===dest)){state.activePage=dest;render();}else toast("Page not found")}else{e.preventDefault();selectElement(a.closest("[data-element-id]")?.dataset.elementId)}}));
 canvas.querySelectorAll("[data-toggle]").forEach(b=>b.addEventListener("click",e=>{if(preview){e.currentTarget.classList.toggle("off")}else selectElement(b.closest("[data-element-id]")?.dataset.elementId)}));
 canvas.querySelectorAll("[data-element-id]").forEach(w=>w.addEventListener("click",e=>{if(preview)return;if(e.target.closest("a,button,input,summary"))e.preventDefault();selectElement(w.dataset.elementId)}));
 $("activePageLabel").textContent=p.name;$("canvasInfo").textContent=p.name+" · "+viewport+" · "+zoom+"%";$("dropHint").style.display=p.elements.length?"none":"block";
}
function renderPages(){const list=$("pageList");list.replaceChildren();state.pages.forEach(p=>{const row=el("div","page-row"+(p.id===state.activePage?" active":""));row.append(el("span","","▤"));const title=el("strong","",p.name);row.append(title);row.append(el("small","",p.slug?"/"+p.slug:"/"));row.onclick=()=>{state.activePage=p.id;selectedId=null;render();};const actions=el("div","page-actions");const rename=el("button","","✎");rename.title="Rename page";rename.onclick=e=>{e.stopPropagation();const name=prompt("Page name",p.name);if(name&&name.trim())mutate(()=>{p.name=name.trim();p.slug=p.id==="home"?"":slugify(name)})};actions.append(rename);if(p.id!=="home"){const del=el("button","","×");del.title="Delete page";del.onclick=e=>{e.stopPropagation();if(state.pages.length<2)return;if(confirm("Delete "+p.name+"?"))mutate(()=>{state.pages=state.pages.filter(x=>x.id!==p.id);if(state.activePage===p.id)state.activePage=state.pages[0].id;selectedId=null})};actions.append(del)}row.append(actions);list.append(row)});$("pageTitleInput").value=page().name;$("pageSlugInput").value=page().slug;$("pageBgColor").value=toHex(page().bg);$("pageBgLabel").textContent=(page().bg||"#ffffff").toUpperCase();$("pageWidth").value=page().width||"1200"}
function toHex(c){if(/^#[0-9a-f]{6}$/i.test(c||""))return c;return "#ffffff"}
function renderLayers(){const list=$("layerList");list.replaceChildren();const arr=page().elements;$("layerCount").textContent=arr.length;[...arr].reverse().forEach(item=>{const row=el("div","layer-row"+(item.id===selectedId?" active":""));row.append(el("span","layer-icon",icons[item.type]||"▦"));row.append(el("strong","",item.text||item.type));const actions=el("div","layer-actions");const up=el("button","","↑");up.title="Move up";up.onclick=e=>{e.stopPropagation();moveElement(item.id,1)};const down=el("button","","↓");down.title="Move down";down.onclick=e=>{e.stopPropagation();moveElement(item.id,-1)};actions.append(up,down);row.append(actions);row.onclick=()=>selectElement(item.id);list.append(row)})}
function renderComponents(){const search=$("componentSearch").value.toLowerCase();const root=$("componentLibrary");root.replaceChildren();components.filter(c=>c[0].toLowerCase().includes(search)||c[1].toLowerCase().includes(search)).forEach(([name,group,icon])=>{const b=el("button","component-item");b.draggable=true;b.dataset.type=name;b.append(el("span","component-icon",icon),el("strong","",name));b.title="Drag or click to add "+name;b.onclick=()=>addComponent(name);b.addEventListener("dragstart",e=>{e.dataTransfer.setData("text/plain",name);e.dataTransfer.effectAllowed="copy"});root.append(b)});$("componentCount").textContent=components.length}
function field(label,prop,value,type="text",opts=[]){let html='<div class="field"><label>'+escapeHTML(label)+'</label>';if(type==="select"){html+='<select data-prop="'+prop+'">'+opts.map(o=>'<option value="'+escapeHTML(o[0])+'" '+(String(value)===String(o[0])?"selected":"")+'>'+escapeHTML(o[1])+'</option>').join("")+'</select>'}else if(type==="textarea"){html+='<textarea data-prop="'+prop+'" rows="4">'+escapeHTML(value)+'</textarea>'}else if(type==="color"){html+='<div class="color-row"><input type="color" data-prop="'+prop+'" value="'+escapeHTML(toHex(value))+'"><span>'+escapeHTML(value||"Default")+'</span></div>'}else{html+='<input data-prop="'+prop+'" type="'+type+'" value="'+escapeHTML(value)+'">'}return html+'</div>'}
function renderInspector(){const item=selected();$("pageInspector").hidden=!!item;$("elementInspector").hidden=!item;$("emptyInspector").hidden=!!item;$("inspectorTitle").textContent=item?"Element settings":"Page settings";if(!item)return;$("selectedElementIcon").textContent=icons[item.type]||"▦";$("selectedElementName").textContent=item.type;$("selectedElementId").textContent="Element "+item.id;$("elementWidth").value=item.width||"auto";$("elementSpacing").value=item.spacing??18;$("spacingValue").textContent=(item.spacing??18)+"px";document.querySelectorAll("#elementAlign button").forEach(b=>b.classList.toggle("active",b.dataset.align===(item.align||"left")));
 let html="";html+=field("Content","text",item.text,item.type==="List"?"textarea":"text");
 if(["Hero","Card","Container","Grid","Stat"].includes(item.type))html+=field("Supporting text","subtitle",item.subtitle||"");
 if(["Button","Hero"].includes(item.type))html+=field("Link to page (optional)","href",item.href||"","text");
 if(item.type==="Image")html+=field("Image URL","imageUrl",item.imageUrl||"","text");
 if(item.type==="Heading")html+=field("Heading level","level",item.level||2,"select",[[1,"H1"],[2,"H2"],[3,"H3"]]);
 html+=field("Text color","color",item.color||"#242033","color");
 if(["Hero","Card","Container","Grid","Footer"].includes(item.type))html+=field("Background","background",item.background||"#ffffff","text");
 html+=field("Font size","fontSize",item.fontSize||15,"number");
 if(["Button","Card","Image","Badge"].includes(item.type))html+=field("Corner radius","radius",item.radius??12,"number");
 if(item.type==="Switcher")html+='<div class="field"><label>Default state</label><select data-prop="checked"><option value="true" '+(item.checked?"selected":"")+'>On</option><option value="false" '+(!item.checked?"selected":"")+'>Off</option></select></div>';
 $("dynamicInspector").innerHTML=html;
}
function selectElement(id){if(!id)return;selectedId=id;renderCanvas();renderLayers();renderInspector()}
function moveElement(id,dir){mutate(()=>{const a=page().elements,i=a.findIndex(x=>x.id===id),j=i-dir;if(i<0||j<0||j>=a.length)return;[a[i],a[j]]=[a[j],a[i]]})}
function render(){renderCanvas();renderPages();renderLayers();renderInspector();renderComponents();$("undoBtn").disabled=!history.length;$("redoBtn").disabled=!future.length;$("canvasFrame").className="canvas-frame "+viewport;$("canvasFrame").style.zoom=String(zoom/100);$("zoomLabel").textContent=zoom+"%";$("pageInspector").hidden=!!selected();$("elementInspector").hidden=!selected();$("emptyInspector").hidden=!!selected();$("inspectorTitle").textContent=selected()?"Element settings":"Page settings";$("projectName").value=state.name;$("blueprintCode").value=state.blueprint||defaultBlueprint}
function undo(){if(!history.length)return;future.push(clone(state));state=history.pop();selectedId=null;render();save();toast("Undo")}
function redo(){if(!future.length)return;history.push(clone(state));state=future.pop();selectedId=null;render();save();toast("Redo")}
function addPage(name){name=(name||"New page").trim();if(!name)return;const slug=slugify(name);if(state.pages.some(p=>p.slug===slug)){toast("A page with that URL already exists");return}mutate(()=>{const p={id:uid(),name,slug,bg:"#ffffff",width:"1200",elements:[]};state.pages.push(p);state.activePage=p.id;selectedId=null});setTab("pages");$("newPageName").value="";toast("Page created")}
function applyTemplate(name){const p=page();let items=[];if(name==="landing"){items=[makeElement("Navbar",{text:state.name}),makeElement("Hero",{text:"Turn your next big idea into something real.",background:"linear-gradient(135deg,#17152f,#4b3478 58%,#8b70df)",color:"#ffffff",fontSize:48}),makeElement("Grid",{text:"Everything you need to get started"}),makeElement("Card",{text:"Plan with clarity",background:"#f5f2fc"}),makeElement("Card",{text:"Build with confidence",background:"#f5f2fc"}),makeElement("Card",{text:"Grow at your pace",background:"#f5f2fc"}),makeElement("Button",{text:"Get started",href:"contact"}),makeElement("Footer",{text:"© 2026 "+state.name})]}else if(name==="portfolio"){items=[makeElement("Navbar",{text:"Alex Morgan"}),makeElement("Hero",{text:"Designer, maker & curious mind.",background:"linear-gradient(135deg,#153b3c,#26766c)",color:"#ffffff"}),makeElement("Heading",{text:"Selected work"}),makeElement("Image",{imageUrl:images[4][1]}),makeElement("Card",{text:"Brand identity"}),makeElement("Card",{text:"Digital experiences"}),makeElement("Text",{text:"I turn complex ideas into clear, useful and memorable experiences."}),makeElement("Button",{text:"Contact me",href:"contact"})]}else{items=[makeElement("Navbar",{text:"Launchpad"}),makeElement("Hero",{text:"A smarter workspace for teams that move fast.",background:"linear-gradient(135deg,#10243f,#365f9a)",color:"#ffffff"}),makeElement("Stat",{text:"10k+",subtitle:"Active creators"}),makeElement("Grid",{text:"Everything in one place"}),makeElement("Pricing",{text:"Launchpad Pro"}),makeElement("Testimonial",{text:"A simple, focused tool that helps our team do its best work."}),makeElement("Button",{text:"Start your free trial",href:"contact"})]};mutate(()=>{p.elements=items;selectedId=null});toast("Template applied")}
function renderAssets(){const b=$("backgroundPresets");b.replaceChildren();bgPresets.forEach(([name,css])=>{const btn=el("button","background-swatch");btn.style.background=css;btn.append(el("span","",name));btn.onclick=()=>{const id=selectedId;if(id){mutate(()=>{const x=selected();x.background=css})}else{mutate(()=>{page().bg="#ffffff";const x=makeElement("Container",{text:name+" background",background:css});page().elements.push(x);selectedId=x.id})}toast(name+" preset added")};b.append(btn)});const im=$("imageAssets");im.replaceChildren();images.forEach(([name,url])=>{const tile=el("div","image-asset");tile.style.backgroundImage="url('"+url+"')";const btn=el("button","", "＋ Add");btn.onclick=()=>{const x=makeElement("Image",{imageUrl:url,text:name});mutate(()=>{page().elements.push(x);selectedId=x.id});toast(name+" image added")};tile.append(btn);im.append(tile)});const iconsRoot=$("iconAssets");iconsRoot.replaceChildren();iconSet.forEach(sym=>{const b=el("button","icon-asset",sym);b.title="Add "+sym;b.onclick=()=>addComponent("Icon");iconsRoot.append(b)})}
function applyBlueprint(){const code=$("blueprintCode").value;const rules=[...code.matchAll(/Button\s+"([^"]+)"\s*\{[\s\S]*?OnClick\s*\{\s*(Navigate|ScrollTo)\("([^"]+)"\)/g)];const issues=[];rules.forEach(r=>{if(r[2]==="Navigate"&&!state.pages.some(p=>p.name.toLowerCase()===r[3].toLowerCase()||p.slug===slugify(r[3])))issues.push('Unknown page "'+r[3]+'"')});if(!rules.length)issues.push("No button interaction found. Add a Button block with OnClick.");$("blueprintResult").textContent=issues.length?issues.join(" · "):"✓ "+rules.length+" interaction rule(s) found. Blueprint saved.";if(issues.length){toast("Blueprint needs attention");return}mutate(()=>{state.blueprint=code;rules.forEach(r=>{const button=page().elements.find(x=>x.type==="Button"&&x.text===r[1]);if(button){button.href=r[3];button.action=r[2]}})});toast("Blueprint interactions applied")}
function exportProject(){download(state.name.toLowerCase().replace(/[^a-z0-9]+/g,"-")+".ikirumi.json",JSON.stringify(state,null,2),"application/json")}
function download(name,content,mime){const blob=new Blob([content],{type:mime}),url=URL.createObjectURL(blob),a=el("a");a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)}
function exportHTML(){const data=JSON.stringify(state).replace(/</g,"\\u003c");const html='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+escapeHTML(state.name)+'</title><style>*{box-sizing:border-box}body{margin:0;font:16px system-ui;color:#242033}.site-nav{display:flex;justify-content:space-between;align-items:center;padding:20px 6%;gap:15px}.nav-links{display:flex;gap:18px;flex-wrap:wrap}.nav-links a{color:inherit;text-decoration:none;font-size:13px}.site-hero{padding:80px 8%;background:linear-gradient(135deg,#17152f,#4b3478);color:#fff}.site-hero h1{font-size:clamp(34px,6vw,60px);line-height:1.05;max-width:780px;margin:0 0 15px}.site-hero p{line-height:1.7;max-width:600px}.site-button{display:inline-block;padding:12px 20px;background:#a78bfa;color:#171321;border-radius:9px;text-decoration:none;font-weight:800;font-size:13px;border:0;cursor:pointer}.site-section{padding:35px 6%}.site-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;padding:20px 6%}.site-card{padding:22px;border:1px solid #e9e6f0;border-radius:14px;background:#fff}.site-card p,.site-testimonial{color:#716b7c;line-height:1.7}.site-image{width:100%;height:auto;max-height:420px;object-fit:cover;border-radius:12px}.site-footer{padding:30px 6%;background:#171522;color:#fff}.site-badge{display:inline-block;padding:5px 9px;border-radius:99px;background:#efeaff;color:#6d4fc0;font-size:11px}.site-input{display:block;padding:12px;border:1px solid #ddd;border-radius:8px;width:100%;margin:8px 0}.site-stat strong{display:block;font-size:32px}.site-avatar,.site-icon{display:grid;place-items:center;width:48px;height:48px;border-radius:50%;background:#efeaff;color:#7152bc}.site-divider{border:0;border-top:1px solid #ddd;margin:20px 0}.video-placeholder{padding:55px 20px;background:#252139;color:#fff;border-radius:14px;text-align:center}.video-play{font-size:30px;display:block}.site-accordion{padding:15px;border:1px solid #ddd;border-radius:10px}.site-form{display:grid;gap:10px;max-width:420px}.site-switch-row{display:flex;gap:12px;align-items:center}.site-pricing{max-width:340px}.export-element{margin-bottom:18px}.page{display:none}.page.active{display:block}@media(max-width:768px){.site-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.site-hero{padding:60px 7%}.site-nav{padding:16px 6%}.nav-links{gap:12px;flex-wrap:wrap}}@media(max-width:520px){.site-grid{grid-template-columns:1fr;padding:20px 6%}.site-nav{align-items:flex-start;flex-direction:column;gap:12px}.nav-links{width:100%;gap:14px}.site-hero{padding:48px 6%}.site-hero h1{font-size:clamp(32px,10vw,48px)!important}.site-section{padding:26px 6%}.site-card{padding:18px}.site-footer{padding:24px 6%}.site-button{min-height:44px}.site-input{min-height:44px;font-size:16px}}</style></head><body><div id="site"></div><script>const DATA='+data+';function make(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n}function renderPage(id){const p=DATA.pages.find(x=>x.id===id)||DATA.pages[0],root=document.getElementById("site");root.replaceChildren();root.style.background=p.bg||"#fff";p.elements.forEach(item=>{let n;switch(item.type){case"Navbar":n=make("nav","site-nav");n.append(make("strong","",item.text||DATA.name));const links=make("div","nav-links");DATA.pages.forEach(pg=>{const a=make("a","",pg.name);a.href="#"+pg.id;a.onclick=e=>{e.preventDefault();renderPage(pg.id)};links.append(a)});n.append(links);break;case"Hero":n=make("section","site-hero");const h=make("h1","",item.text);h.style.color=item.color||"#fff";h.style.fontSize=(item.fontSize||48)+"px";n.append(h,make("p","",item.subtitle||"A clear message and a reason to explore."));const c=make("a","site-button",item.buttonText||"Discover more");c.href="#"+(item.href||"");c.onclick=e=>{const target=DATA.pages.find(pg=>pg.id===item.href||pg.slug===item.href);if(target){e.preventDefault();renderPage(target.id)}};n.append(c);break;case"Heading":n=make(item.level===1?"h1":"h2","",item.text);n.style.fontSize=(item.fontSize||36)+"px";n.style.padding="10px 6%";break;case"Text":n=make("p","",item.text);n.style.padding="0 6%";n.style.lineHeight="1.7";break;case"Button":n=make("a","site-button",item.text);n.href="#"+(item.href||"");n.style.margin="10px 6%";n.onclick=e=>{const target=DATA.pages.find(pg=>pg.id===item.href||pg.slug===item.href);if(target){e.preventDefault();renderPage(target.id)}};break;case"Card":n=make("article","site-card");n.append(make("h3","",item.text),make("p","",item.subtitle||"Add a short description to explain this feature."));break;case"Image":n=make("img","site-image");n.src=item.imageUrl||"";n.alt=item.text||"Website image";break;case"Grid":n=make("section","site-section");n.append(make("h2","",item.text));const g=make("div","site-grid");["Plan","Create","Launch"].forEach(t=>{const card=make("article","site-card");card.append(make("h3","",t),make("p","","A simple building block for your next idea."));g.append(card)});n.append(g);break;case"Footer":n=make("footer","site-footer",item.text);break;case"Badge":n=make("span","site-badge",item.text);break;case"Divider":n=make("hr","site-divider");break;case"List":n=make("ul","");String(item.text||"").split("\\n").forEach(t=>n.append(make("li","",t)));break;case"Form":n=make("form","site-form");n.append(make("h3","",item.text));const inp=make("input","site-input");inp.placeholder="Your email";inp.type="email";inp.required=true;const submit=make("button","site-button","Send");submit.type="submit";n.append(inp,submit);n.onsubmit=e=>{e.preventDefault();alert("Thanks! This demo form is not connected to a service.")};break;default:n=make("div","site-card",item.text||item.type)}if(item.background)n.style.background=item.background;if(item.color)n.style.color=item.color;if(item.align)n.style.textAlign=item.align;if(item.spacing)n.style.marginBottom=item.spacing+"px";if(item.radius)n.style.borderRadius=item.radius+"px";root.append(n)})}renderPage(DATA.activePage);<\/script></body></html>';download(slugify(state.name)+".html",html,"text/html")}
function openExport(){ $("exportModal").hidden=false}
function closeExport(){ $("exportModal").hidden=true}
function importProject(file){const reader=new FileReader();reader.onload=()=>{try{const data=JSON.parse(reader.result);if(!Array.isArray(data.pages)||!data.pages.length)throw new Error("Invalid project file");mutate(()=>{state=data;selectedId=null});toast("Project imported")}catch(e){toast("Could not import that project file")}};reader.readAsText(file)}
$("projectName").addEventListener("change",e=>mutate(()=>{state.name=e.target.value.trim()||"My Website"}));
$("componentSearch").addEventListener("input",renderComponents);
document.querySelectorAll(".panel-tab").forEach(b=>b.addEventListener("click",()=>setTab(b.dataset.tab)));
$("addPageBtn").onclick=()=>{$("newPageName").focus()};
$("createPageBtn").onclick=()=>addPage($("newPageName").value);
$("newPageName").addEventListener("keydown",e=>{if(e.key==="Enter")addPage(e.target.value)});
$("pageTitleInput").addEventListener("change",e=>mutate(()=>{page().name=e.target.value.trim()||"Untitled";}));
$("pageSlugInput").addEventListener("change",e=>mutate(()=>{page().slug=slugify(e.target.value)}));
$("pageBgColor").addEventListener("input",e=>{page().bg=e.target.value;$("pageBgLabel").textContent=e.target.value.toUpperCase();renderCanvas();save()});
$("pageBgReset").onclick=()=>mutate(()=>{page().bg="#ffffff"});
$("pageWidth").onchange=e=>mutate(()=>{page().width=e.target.value});
$("elementWidth").onchange=e=>{if(selected())mutate(()=>{selected().width=e.target.value})};
$("elementSpacing").oninput=e=>{if(selected()){selected().spacing=Number(e.target.value);$("spacingValue").textContent=e.target.value+"px";renderCanvas();save()}};
document.querySelectorAll("#elementAlign button").forEach(b=>b.onclick=()=>{if(selected())mutate(()=>{selected().align=b.dataset.align})});
$("dynamicInspector").addEventListener("input",e=>{const prop=e.target.dataset.prop;if(!prop||!selected())return;const val=e.target.type==="number"?Number(e.target.value):e.target.tagName==="SELECT"&&prop==="checked"?e.target.value==="true":e.target.value;selected()[prop]=val;renderCanvas();renderLayers();save()});
$("dynamicInspector").addEventListener("change",e=>{const prop=e.target.dataset.prop;if(!prop||!selected())return;const val=e.target.type==="number"?Number(e.target.value):e.target.tagName==="SELECT"&&prop==="checked"?e.target.value==="true":e.target.value;selected()[prop]=val;render();save()});
$("deleteElementBtn").onclick=()=>{if(selected())mutate(()=>{page().elements=page().elements.filter(x=>x.id!==selectedId);selectedId=null});toast("Element deleted")};
$("moveUpBtn").onclick=()=>selected()&&moveElement(selectedId,1);$("moveDownBtn").onclick=()=>selected()&&moveElement(selectedId,-1);
document.querySelectorAll(".template-card").forEach(b=>b.onclick=()=>applyTemplate(b.dataset.template));
$("canvasWrap").addEventListener("dragover",e=>{e.preventDefault();$("canvasWrap").classList.add("dragging")});
$("canvasWrap").addEventListener("dragleave",e=>{if(!$("canvasWrap").contains(e.relatedTarget))$("canvasWrap").classList.remove("dragging")});
$("canvasWrap").addEventListener("drop",e=>{e.preventDefault();$("canvasWrap").classList.remove("dragging");const type=e.dataTransfer.getData("text/plain");if(components.some(c=>c[0]===type))addComponent(type)});
document.querySelectorAll(".viewport-button").forEach(b=>b.onclick=()=>{viewport=b.dataset.viewport;document.querySelectorAll(".viewport-button").forEach(x=>x.classList.toggle("active",x===b));render()});
$("zoomIn").onclick=()=>{zoom=Math.min(130,zoom+10);render()};$("zoomOut").onclick=()=>{zoom=Math.max(50,zoom-10);render()};
$("undoBtn").onclick=undo;$("redoBtn").onclick=redo;
$("blueprintBtn").onclick=()=>{$("blueprintDrawer").hidden=false;setTab("elements")};
$("previewBtn").onclick=()=>{preview=!preview;$("previewBtn").textContent=preview?"Back to editor":"Preview";$("canvasPage").style.pointerEvents=preview?"auto":"auto";$("canvasPage").classList.toggle("preview-mode",preview);selectedId=null;render();toast(preview?"Preview mode":"Editor mode")};
$("exportBtn").onclick=openExport;$("closeExport").onclick=closeExport;$("exportModal").addEventListener("click",e=>{if(e.target===$("exportModal"))closeExport()});
$("downloadHtml").onclick=()=>{exportHTML();closeExport();toast("Website HTML exported")};$("downloadProject").onclick=()=>{exportProject();closeExport();toast("Project backup exported")};$("importProjectBtn").onclick=()=>{$("importFile").click();closeExport()};$("importFile").onchange=e=>{if(e.target.files[0])importProject(e.target.files[0]);e.target.value=""};
$("closeBlueprint").onclick=()=>{$("blueprintDrawer").hidden=true};
$("validateBlueprint").onclick=()=>{const code=$("blueprintCode").value;const count=(code.match(/OnClick/g)||[]).length;$("blueprintResult").textContent=count? "✓ Found "+count+" click event(s). Apply to attach navigation rules.":"No OnClick event found yet."};
$("applyBlueprint").onclick=applyBlueprint;
$("customImageUrl").addEventListener("keydown",e=>{if(e.key==="Enter")$("addImageUrl").click()});
$("addImageUrl").onclick=()=>{const url=$("customImageUrl").value.trim();if(!/^https?:\/\//i.test(url)){toast("Enter a valid image URL");return}const item=makeElement("Image",{imageUrl:url,text:"Custom image"});mutate(()=>{page().elements.push(item);selectedId=item.id});$("customImageUrl").value="";toast("Image added")};
$("iconAssets").addEventListener("click",e=>{if(e.target.classList.contains("icon-asset")){const item=makeElement("Icon",{text:e.target.textContent});mutate(()=>{page().elements.push(item);selectedId=item.id})}});
document.addEventListener("keydown",e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="z"){e.preventDefault();undo()}else if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="y"){e.preventDefault();redo()}else if(e.key==="Delete"&&!["INPUT","TEXTAREA"].includes(document.activeElement.tagName)&&selected()){mutate(()=>{page().elements=page().elements.filter(x=>x.id!==selectedId);selectedId=null})}else if(e.key==="Escape"){closeExport();$("blueprintDrawer").hidden=true}});
$("projectName").addEventListener("input",()=>{$("saveStatus").classList.add("saving");$("saveStatus").innerHTML="<i></i> Unsaved changes"});
renderAssets();render();save();
})();
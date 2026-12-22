"use strict";
const el=(tag, cls, content)=>{
  const n=document.createElement(tag);
  if(cls) n.className=cls;
  if(content) n.textContent=content;
  return n;
};
const safePath=(value)=>{
  if(typeof value!=="string" || !value.trim()) return null;
  try {
    const url=new URL(value,document.baseURI);
    return url.protocol==="https:" || (url.protocol==="http:" && url.origin===location.origin) ? url.href : null;
  } catch { return null; }
};
const arrow=()=>{const n=el("span","arrow","↗");n.setAttribute("aria-hidden","true");return n};
function render(settings){
  const p=settings.profile;
  const areas=document.createDocumentFragment();
  for(const [i,group] of settings.sections.entries()){
    const section=el("section");
    const heading=el("h2","",group.title);
    heading.id="section-"+(i+1);
    section.setAttribute("aria-labelledby",heading.id);
    const list=el("ul");
    for(const item of group.links){
      const url=safePath(item.url);
      if(!url || !item.title) continue;
      const a=el("a",item.featured?"card featured":"card");
      a.href=url;
      const body=el("span");
      body.append(el("span","title",item.title));
      if(item.description) body.append(el("span","desc",item.description));
      const badge=el("span",item.tag?"tag":"",item.tag);
      a.append(body,badge,arrow());
      const li=el("li");
      li.append(a);
      list.append(li);
    }
    if(!list.children.length) continue;
    section.append(heading,list);
    areas.append(section);
  }
  if(!areas.children.length) return;
  for(const key of ["name","eyebrow","bio"]) if(p[key]) document.getElementById(key).textContent=p[key];
  if(p.name) document.getElementById("owner").textContent=p.name;
  const photo=document.getElementById("photo");
  const photoUrl=safePath(p.photo);
  if(photoUrl) photo.src=photoUrl;
  if(p.photoPosition) photo.style.objectPosition=p.photoPosition;
  photo.alt=p.name||"Profile portrait";
  const social=document.createDocumentFragment();
  for(const item of p.socials ?? []){
    const url=safePath(item.url);
    if(!url || !item.label) continue;
    const a=el("a","",item.label);
    a.href=url;
    a.append(arrow());
    social.append(a);
  }
  document.getElementById("socials").replaceChildren(social);
  document.getElementById("links").replaceChildren(areas);
  document.getElementById("fallback").hidden=true;
}
fetch("links.json").then(r=>{if(!r.ok) throw Error("Could not load links");return r.json()}).then(render).catch(()=>{});

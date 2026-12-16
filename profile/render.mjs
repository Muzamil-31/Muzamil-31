import { readFile,writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { mkdir } from "node:fs/promises";

const file = name => new URL(name, import.meta.url);
const json = async name => JSON.parse(await readFile(file(name),"utf8"));
const config = await json("config.json");
const logos = await json("icons.json"); // Simple Icons 15.0.0, CC0, simpleicons.org
const {username,name,role,location,projects,links,stack,about} = config;
async function saved(path) {
  try {
    const result = await json(path);
    return result.login === username ? result : null;
  } catch(e) {
    if(e.code !== "ENOENT") throw e;
    return null;
  }
}
const live = await saved("data/github.json");
const data = live ?? await saved("data/profile.json") ?? {};
const esc = s => String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
const repeat = (n,fn) => Array.from({length:n},(_,i)=>fn(i));
const range = (n,fn) => repeat(n,fn).join("");
const hash = str => createHash("sha1").update(str).digest("hex").slice(0,7);
const glyphs = {
  A:"0e11111f111111",B:"1e11111e11111e",C:"0f10101010100f",D:"1e11111111111e",
  E:"1f10101e10101f",F:"1f10101e101010",G:"0f10101711110f",H:"1111111f111111",
  I:"1f04040404041f",J:"0702020212120c",K:"11121418141211",L:"1010101010101f",
  M:"111b1515111111",N:"11191915131311",O:"0e11111111110e",P:"1e11111e101010",
  Q:"0e11111115120d",R:"1e11111e141211",S:"0f10100e01011e",T:"1f040404040404",
  U:"1111111111110e",V:"11111111110a04",W:"1111111515150a",X:"11110a040a1111",
  Y:"11110a04040404",Z:"1f01020408101f"," ":"00000000000000"
};
const brand = {
  JavaScript:["javascript","#f7df1e"],React:["react","#61dafb"],"Next.js":["nextdotjs"],
  "Node.js":["nodedotjs","#61b84d"],Express:["express"],MongoDB:["mongodb","#36b66a"],
  Firebase:["firebase","#ffab22"],Tailwind:["tailwindcss","#32c6ea"],Redux:["redux","#a379f5"],
  "TanStack Query":["reactquery","#ff5059"],MySQL:["mysql","#48a4d4"],Prisma:["prisma"],
  Git:["git","#f05033"],GitHub:["github"],Vercel:["vercel"],Postman:["postman","#ff6c37"],
  Instagram:["instagram"],Email:["maildotru"]
};
const enabled = Object.entries(links).filter(([,url])=>url);
const linkId = label => "link-" + label.toLowerCase();
const rows = [["header"],["stack"],["stats","languages"],["streak"],["projects"],
  projects.slice(0,2).map(p=>p.id),projects.slice(2).map(p=>p.id),
  enabled.map(([label])=>linkId(label))].filter(r=>r.length);
const cards = new Map();
const letters = {};
const css = `
@keyframes pixel{0%,86%,100%{fill:var(--start)} 6%,80%{fill:var(--end)}}
@keyframes tile{0%,86%,100%{opacity:0;transform:translateY(4px)} 5%,80%{opacity:1;transform:translateY(0)}}
@keyframes pop{0%{opacity:0;transform:scale(.4)} 4%,80%{opacity:1;transform:scale(1)} 84%,100%{opacity:0;transform:scale(.4)}}
@keyframes flip{0%{opacity:0;transform:scaleX(0)} 5%,80%{opacity:1;transform:scaleX(1)} 84%,100%{opacity:0;transform:scaleX(0)}}
@keyframes drop{0%{opacity:0;transform:translateY(-24px)} 4%,80%{opacity:1;transform:translateY(0)} 84%,100%{opacity:0;transform:translateY(4px)}}
@keyframes light{0%{fill:var(--from)} 5%{fill:var(--to)} 10%{fill:var(--flash)} 15%,80%{fill:var(--to)} 84%,100%{fill:var(--from)}}
@keyframes draw{0%{transform:scaleY(0)} 14%,80%{transform:scaleY(1)} 84%,100%{transform:scaleY(0)}}
@keyframes done{0%,16%,85%,100%{opacity:0} 20%,80%{opacity:1}}
@media (prefers-reduced-motion:no-preference){
  .tile,.pixel,.pop,.flip,.drop,.light,.draw,.done{transform-box:fill-box;transform-origin:center;animation:var(--anim) 12s ease-in-out var(--delay,0ms) infinite both}
  .tile{--anim:tile}.pixel{--anim:pixel}.pop{--anim:pop}.flip{--anim:flip}.drop{--anim:drop}.light{--anim:light}.draw{--anim:draw;transform-origin:top}.done{--anim:done}
}`;
const motion = (kind,ms,extra="") => `class="${kind}" style="--delay:${Math.round(ms)}ms;${extra}"`;
const rect = (x,y,w,h,color,r=3,attrs="") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${color}" ${attrs}/>`;
const group = (kind,ms,body) => `<g ${motion(kind,ms)}>${body}</g>`;
const sum = list => list.reduce((a,b)=>a+b,0);
function breakdown(sizes) {
  const sorted = Object.entries(sizes).filter(([,v])=>v>0).sort((a,b)=>b[1]-a[1]);
  const top = sorted.length > 5 ? [...sorted.slice(0,4),["Other",sum(sorted.slice(4).map(([,v])=>v))]] : sorted;
  const total = sum(top.map(([,v])=>v));
  const parts = top.map(([name,v])=>({name,exact:100*v/total,count:Math.floor(100*v/total)}));
  const left = 100-sum(parts.map(p=>p.count));
  [...parts].sort((a,b)=>(b.exact-b.count)-(a.exact-a.count)).slice(0,left).forEach(p=>p.count++);
  return parts;
}
function runs(days) {
  let start=0, best=0, last=0, current=0;
  days.forEach(({count},i)=>{
    if (!count) start=i+1;
    const n=i-start+1;
    if (n>best) { best=n; last=i; }
    if (count || i<days.length-1) current=n;
  });
  return {best,last,current};
}
const sampleDays = repeat(365,i=>({
  date:new Date(Date.UTC(2025,0,i+1)).toISOString().slice(0,10),
  count:(i*47%19<6 && (i<108 || i>134)) ? 0 : 1+(i*13%11)
}));
for (const [theme, palette] of Object.entries(config.themes)) {
  const {card:bg,border,text:ink,muted,squares:s} = palette;
  const dark = theme==="dark", red=s[4];
  const text = (x,y,str,size=26,color=ink,anchor="start") =>
    `<text x="${x}" y="${y}" font-size="${Math.min(size,Math.floor((anchor==="middle"?2*Math.min(x,1280-x):1280)/(Math.max(1,String(str).length)*.6)))}" fill="${color}" text-anchor="${anchor}">${esc(str)}</text>`;
  function save(id,title,w,h,body,url=null) {
    if(!/^[\w-]+$/.test(id) || (url && !/^(https:\/\/|mailto:)/.test(url))) throw Error("Check config for "+id);
    const plain = body.replace(/<[^>]*>/g,"").replaceAll("&amp;","&").replaceAll("&gt;",">").replaceAll("&lt;","<");
    letters[id] = [...new Set([...plain].map(c=>c.codePointAt(0)))];
    cards.set(`${id}-${theme}`,{id,title,url,w,h,body,bg,border,ink});
  }
  const icon = (label,x,y,size,button=false) => {
    const [slug,color] = brand[label] ?? [];
    const fill = button || !color ? ink : color;
    return `<path transform="translate(${x} ${y}) scale(${size/24})" fill="${fill}" d="${logos[slug] ?? "M1 1h22v22H1z M3 3v18h18V3z"}"/>`;
  };
  function glow(from,to,ms) {
    return motion("light",ms,`--from:${from};--to:${to};--flash:${to===s[0]?to:ink}`);
  }
  const {heading,command,status,marks} = config.reference;
  const {tones,...profileColors} = palette.profile;
  const word = name.toUpperCase();
  const grid = range(7,row=>range(word.length*6-1,col=>{
    const mask = parseInt(glyphs[word[Math.floor(col/6)]].slice(row*2,row*2+2),16);
    const on = col%6<5 && (mask & (16 >> (col%6)));
    const seed = parseInt(hash(`${row}-${col}`),16);
    const color = on ? profileColors.pixel : tones[(row+col)%3];
    const attrs=motion("pixel",seed%1450,`--start:${tones[seed%3]};--end:${color}`);
    return rect(38+13.5*col,62+13.5*row,11,11,color,2,attrs);
  }));
  const line = (x,y,str,size=10,color=ink.toLowerCase(),anchor="start") =>
    `<text x="${x}" y="${y}" fill="${color}" font-size="${size}" text-anchor="${anchor}">${esc(str)}</text>`;
  const dot = y=>rect(21.8,y-2.2,4.4,4.4,profileColors.dot,2.2);
  const log = about.map(({message},i)=>{
    const y=305+i*49.5;
    const split=message.indexOf(":")+1;
    return dot(y-3)+line(32,y,message.slice(0,split),9,profileColors.prefix)+
      line(32+5.4*(split+1),y,message.slice(split).trim(),9)+
      (i<about.length-1?rect(23.4,y+16,1.2,12,"#f44049",0):"");
  }).join("");
  const blocks=range(36,i=>rect(21+i*18.5,454,15,9,"#e1141a",1.6,motion("pop",i*42)));
  save("header",`${name} - ${role} - ${location}. ${about.map(a=>a.message).join(". ")}. ${command}. ${status}`,710,509,
    rect(0,0,710,509,profileColors.canvas,0)+rect(6.5,-1,691,511,bg,9,`stroke="${border}" stroke-width="1"`)+
    `<text x="352" y="30" font-size="9" letter-spacing="2.75" text-anchor="middle" fill="${profileColors.heading}">${esc(heading)}</text>`+
    grid+line(352,194,role,14.75,ink.toLowerCase(),"middle")+line(352,221,location,10,profileColors.secondary,"middle")+
    rect(21,248,662,1,profileColors.divider,0)+dot(271)+line(32,274,"git log --graph",10)+log+
    line(21,438,command,9.5,profileColors.secondary)+blocks+group("done",0,line(21,483,status,9.5,profileColors.status)));
  const tiles = stack.map((label,i)=>{
    const x=[12.5,186.5,361.5,536.5][i%4], y=14.5+92*Math.floor(i/4);
    const cx=x+83;
    const [mark,fg,tint]=marks[label];
    const symbol=label==="React" ? rect(cx-8,y+23.5,16,16,"#895acc",1)+
      `<path transform="translate(${cx-7} ${y+24.5}) scale(0.58333)" fill="#fff" d="${logos.react}"/>` :
      `<g font-weight="700">${line(cx,y+37.5,mark,15.5,fg,"middle")}</g>`;
    return group("tile",i*94,rect(x,y,166,84,profileColors.tile,7,`stroke="${profileColors.outline}" stroke-width="1"`)+
      rect(cx-20,y+11.5,40,40,tint,8)+symbol+line(cx,y+69.5,label,11,profileColors.label,"middle"));
  }).join("");
  save("stack",stack.join(", "),717,389,rect(0,0,717,389,profileColors.canvas,0)+
    `<g font-family="Segoe UI,Arial,sans-serif" font-weight="600">${tiles}</g>`);
  const sample = (width,show) => show ? text(width-32,49,"Sample data",19,red,"end") : "";
  const metrics = [["Commits",data.commits],["PRs",data.prs],["Issues",data.issues],["Stars",data.stars],["Repos",data.public_repos]];
  const max=Math.max(1,...metrics.map(([,n])=>n??0));
  const towers=metrics.map(([label,n],i)=>{
    const x=79+i*118;
    const blocks=n>0?Math.ceil(10*Math.log1p(n)/Math.log1p(max)):0;
    return range(blocks,j=>range(3,k=>rect(x-31+k*22,303-j*22,19,19,s[2+(j>2?1:0)+(j>6?1:0)],3,motion("drop",i*150+j*85+k*22))))+
      text(x,292-blocks*22+22,n??"--",27,ink,"middle")+text(x,359,label,22,muted,"middle");
  }).join("");
  const unavailable = metrics.some(([,v])=>v==null);
  save("stats",metrics.map(([k,v])=>k+" "+(v??"unavailable")).join(", ")+", followers "+(data.followers??"unavailable"),630,430,
    text(32,49,"GitHub stats",28)+text(598,49,`Followers ${data.followers??"--"}`,21,muted,"end")+towers+
    text(315,406,unavailable?"-- unavailable":"Commits, PRs & issues over the last year",20,muted,"middle"));
  const parts=breakdown(live?.languages??{JavaScript:62,CSS:21,HTML:12,Other:5});
  const colors = [red,s[3],s[2],muted,ink];
  const cells=parts.flatMap(({count},idx)=>Array(count).fill(colors[idx]));
  save("languages",(!live?"Sample data - ":"")+"Languages "+parts.map(p=>`${p.name} ${p.count}%`).join(", "),630,430,
    text(32,49,"Languages",28)+sample(630,!live)+range(100,i=>rect(33+30*(i%10),90+30*Math.floor(i/10),26,26,cells[i]??s[0],4,motion("pop",i*16)))+
    parts.map((p,i)=>rect(352,117+i*54,18,18,colors[i])+text(383,134+i*54,p.name,Math.min(21,262/p.name.length))+text(601,134+i*54,p.count+"%",20,muted,"end")).join("")+
    (!parts.length?text(358,196,"No language data",20,muted):""));
  const days=live?.days??sampleDays;
  const {best,last,current}=runs(days);
  const pad = new Date(days[0].date).getUTCDay();
  const peak=Math.max(1,...days.map(d=>d.count));
  const graph=days.map(({count},i)=>{
    const record = i<=last && i>last-best;
    const color = count?s[Math.ceil(Math.sqrt(count/peak)*3)]:s[0];
    const effect=record?glow(color,red,900+920*(i-last+best-1)/best):motion("pop",800*i/days.length);
    return rect(37+16*Math.floor((pad+i)/7),117+16*((pad+i)%7),13,13,record?red:color,3,effect);
  }).join("");
  const span=(end,n)=> n ? days[end-n+1].date+" - "+days[end].date : "No streak";
  const total=sum(days.map(d=>d.count));
  save("streak",(!live?"Sample data - ":"")+`${total} contributions, current streak ${current}, longest streak ${best}`,1280,305,
    text(36,53,"Contributions",28)+sample(890,!live)+graph+text(37,269,span(days.length-1,days.length),22,muted)+
    text(928,54,`${total} contributions`,25)+text(928,112,`Current   ${current} days`,24,red)+
    text(928,148,span(days.length-(days.at(-1).count?1:2),current),20,muted)+
    text(928,211,`Longest   ${best} days`,24,red)+text(928,247,span(last,best),20,muted));
  save("projects","Featured projects",1280,90,group("pop",0,text(38,57,"Featured projects",32)));
  for (const [i,p] of projects.entries()) {
    save(p.id,p.name+" - "+p.description,630,222,
      group("pop",i*230,text(32,60,p.name,35)+text(32,111,p.description,Math.min(24,930/p.description.length),muted)+
      (p.language?rect(33,162,17,17,brand[p.language]?.[1]??red)+text(64,179,p.language,21):"")+
      text(595,179,p.tags.join(" / "),21,red,"end")),p.url);
  }
  for (const [i,[label,url]] of enabled.entries()) {
    save(linkId(label),label,300,92,group("flip",i*220,icon(label,36,26,40,true)+text(178,55,label,27,ink,"middle")),url);
  }

}
if (process.argv.includes("--prepare")) {
  await mkdir(file("data/"),{recursive:true});
  await writeFile(file("data/letters.json"),JSON.stringify(letters));
  process.exit(0);
}
const {fonts}=await json("data/assets.json");
for (const [key,{id,title,w,h,body,bg,border,ink}] of cards) {
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" font-family="'JetBrains Mono',monospace" fill="${ink}">
<title>${esc(title)}</title>
<style>
@font-face{font-family:'JetBrains Mono';src:url(data:font/ttf;base64,${fonts[id]}) format('truetype')}${css}
</style>
${id==="header"||id==="stack"?"":rect(1,1,w-2,h-2,bg,22,`stroke="${border}" stroke-width="2"`)}
${body}
</svg>\n`;
  await writeFile(file(`cards/${key}.svg`),svg);
}
function profile(theme) {
  return rows.map(row=>{
    const group=row.map(id=>{
      const {title,url,w}=cards.get(`${id}-dark`);
      const size=w===630?49:w===300?23:100;
      const path=t=>`profile/cards/${id}-${t}.svg`;
      const img=`<img width="${size}%" src="${path(theme??"light")}" alt="${esc(title)}">`;
      const content=theme?img:`<picture><source media="(prefers-color-scheme: dark)" srcset="${path("dark")}">${img}</picture>`;
      return url?`<a href="${esc(url)}">${content}</a>`:content;
    }).join(" ");
    return `<p align="center">${group}</p>`;
  }).join("\n\n");
}
await writeFile(file("../README.md"),profile()+"\n");
await writeFile(file("../preview.html"),`<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(name)} | GitHub profile</title>
<style>
body{margin:0;background:#0d1117}
section{padding:24px 3vw}
.light{background:#fff}
p{max-width:896px;margin:0 auto 14px;font:14px sans-serif}
img{height:auto;vertical-align:middle}
</style></head><body>
${["dark","light"].map(t=>`<section class="${t}" aria-label="${t} theme">\n${profile(t)}\n</section>`).join("\n")}
</body></html>\n`);
console.log(`Rendered ${cards.size} cards and both pages.`);

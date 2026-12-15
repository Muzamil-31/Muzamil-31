async function render(){
  const { readFile, writeFile } = await import("node:fs/promises");
  const file = path => new URL(path, import.meta.url);
  const json = async path => JSON.parse(await readFile(file(path)));
  const { username, projects } = await json("config.json");
  const user = await json("data/profile.json");
  if (user.login !== username) throw new Error("Unexpected GitHub profile");
  const avatar = await readFile(file("portrait.png"), "base64");
  const metrics = [
    ["Public repos", user.public_repos], ["Followers", user.followers],
    ["Stars received", user.stars], ["Forks", user.forks]
  ].map(([label, value]) => [label, Number.isSafeInteger(value) && value >= 0 ? value : "Unavailable"]);
  const icons = {
    shopnest: "M4 9h24l2 20H2z M10 12V8a6 6 0 0 1 12 0v4",
    cinescope: "M2 5h28v22H2z M13 11l8 5-8 5z",
    foodieexpress: "M1 25h30 M4 21a12 12 0 0 1 24 0z M16 9V5 M14 5h4",
    "crud-api": "M9 7l-7 9 7 9 M23 7l7 9-7 9 M19 3l-6 26"
  };
  const themes = {
    dark: ["#0c0b0d","#fffafa","#ff4262","#c6babe","#382329"],
    light: ["#fffafb","#110d0f","#bd0030","#615459","#eed9df"]
  };
  for (const [theme, [bg, ink, red, muted, edge]] of Object.entries(themes)) {
    const save = (id, title, w, h, body) => writeFile(file(`cards/${id}-${theme}.svg`),
`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" font-family="Arial,sans-serif" fill="${ink}" role="img">
<title>${title}</title>
<style>
@keyframes drift{to{transform:translateY(-5px)}}
@keyframes trace{to{stroke-dashoffset:-120}}
@media (prefers-reduced-motion:no-preference){
.lift{animation:drift 2.6s ease-in-out infinite alternate}
.flow{animation:trace 5s linear infinite}
}
</style>
<rect x=".5" y=".5" width="${w-1}" height="${h-1}" rx="18" fill="${bg}" stroke="${edge}"/>
${body}
</svg>\n`);

    const lines = Array.from({length:24}, (_,i) =>
      `<path d="M${410+i*8} 210 Q${530+i*7} ${25+i*3} 685 ${108+i*3} T950 ${12+i*6}"/>`).join("\n");
    await save("header","Muzamil - Software developer",900,220,`
<g fill="none" stroke="${red}" opacity=".38">${lines}</g>
<g class="lift"><path d="M592 146l48-94h34l5 49 52-49h39l-49 94h-34l24-46-51 46h-9l-5-47-24 47z" fill="#dc143c"/>
<path d="M744 146l49-94h14l-49 94z" fill="${ink}"/></g>
<clipPath id="face"><circle cx="62" cy="54" r="20"/></clipPath>
<image href="data:image/png;base64,${avatar}" x="42" y="34" width="40" height="40" clip-path="url(#face)"/>
<text x="96" y="61" font-family="monospace" font-size="19" fill="${muted}">@${username}</text>
<text x="38" y="147" font-weight="bold" font-size="74" letter-spacing="-3">Muzamil<tspan fill="${red}">.</tspan></text>
<text x="43" y="186" font-size="18" letter-spacing="4" font-weight="bold" fill="${red}">SOFTWARE DEVELOPER</text>`);

    await save("stats","GitHub statistics",900,124,metrics.map(([label,value],i) =>
      `<g transform="translate(${30+i*220} 0)">
<text y="40" font-size="18" fill="${muted}">${label}</text>
<text y="86" font-weight="bold" font-size="${typeof value === 'number' ? 36 : 22}">${value}</text>
<path class="flow" d="M0 106h160" stroke="${red}" stroke-width="2" stroke-dasharray="36 84"/>
</g>`).join("\n"));

    for (const [id,name,description,repo] of projects) {
      await save(id,name,440,166,`
<g transform="translate(26 24)"><path class="lift" d="${icons[id]}" stroke="${red}" stroke-linejoin="round" stroke-linecap="round" stroke-width="2.5" fill="none"/></g>
<text x="26" y="98" font-size="30" font-weight="bold">${name}</text>
<text x="26" y="133" font-size="18" fill="${muted}">${description}</text>
${repo ? `<path d="M390 48l20-20m-19 0h19v19" stroke="${red}" stroke-width="3" fill="none"/>` : ""}`);
    }
  }

  function card(id, alt, theme, repo) {
    const src = t => `profile/cards/${id}-${t}.svg`;
    const img = `<img width="100%" src="${src(theme || "light")}" alt="${alt}">`;
    const content = theme ? img : `<picture><source media="(prefers-color-scheme: dark)" srcset="${src("dark")}">${img}</picture>`;
    return repo ? `<a href="https://github.com/${username}/${repo}">${content}</a>` : content;
  }
  function profile(theme) {
    const cards = projects.map(([id,name,description,repo]) => card(id,name + " - " + description,theme,repo));
    const stats = metrics.map(pair => pair.join(" ")).join(", ");
    return [card("header","Muzamil - Software developer",theme), card("stats",stats,theme),
      theme ? "<h2>Featured projects</h2>" : "## Featured projects",
      theme ? `<div class="grid">${cards.join("\n")}</div>` :
      `<table>
<tr><td width="50%">${cards[0]}</td><td width="50%">${cards[1]}</td></tr>
<tr><td>${cards[2]}</td><td>${cards[3]}</td></tr>
</table>`].join("\n\n");
  }
  await writeFile(file("../README.md"), profile() + "\n");
  await writeFile(file("../preview.html"), `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Muzamil | GitHub profile</title>
<style>
body{margin:0;font:16px system-ui;background:#050505;color:white}
section{padding:36px 4vw}
.light{background:white;color:#100b0d}
.profile{max-width:900px;margin:auto}
img{display:block}
.profile>img{margin:14px 0}
.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
.grid a:hover,a:focus-visible{outline:2px solid crimson;border-radius:18px}
h2{font-size:22px;margin:26px 0 16px}
nav{display:flex;gap:18px;font-weight:600}
nav a{color:inherit}
@media(max-width:620px){.grid{grid-template-columns:1fr}}
</style></head><body>
${Object.keys(themes).map(t=>`<section class="${t}" id="${t}"><div class="profile">
<nav><a href="#dark">Dark</a><a href="#light">Light</a></nav>
${profile(t)}</div></section>`).join("\n")}
</body></html>\n`);
}
await render();

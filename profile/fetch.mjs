import { readFile, writeFile } from "node:fs/promises";

const file = path => new URL(path, import.meta.url);
const { username } = JSON.parse(await readFile(file("config.json")));
const headers = process.env.GITHUB_TOKEN ? { Authorization: "Bearer " + process.env.GITHUB_TOKEN } : {};
async function get(path) {
  const response = await fetch("https://api.github.com/users/" + encodeURIComponent(username) + path,
    { headers, signal: AbortSignal.timeout(20000) });
  if (!response.ok) throw new Error("GitHub returned " + response.status);
  return response.json();
}
const { login, name, bio, public_repos, followers } = await get("");
let stars = null, forks = null;
try {
  const repos = new Map();
  for (let page = 1; page <= Math.ceil(public_repos / 100); page++) {
    const batch = await get("/repos?type=owner&per_page=100&page=" + page);
    for (const repo of batch) if (!repo.private) repos.set(repo.id, repo);
  }
  if (repos.size !== public_repos) throw new Error("Incomplete repository list");
  const total = key => [...repos.values()].reduce((sum, repo) => sum + repo[key], 0);
  stars = total("stargazers_count");
  forks = total("forks_count");
} catch (error) {
  console.warn("Repository totals unavailable", error.message);
}
await writeFile(file("data/profile.json"), JSON.stringify({ login, name, bio, public_repos, followers, stars, forks }, null, 2) + "\n");

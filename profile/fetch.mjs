import { readFile, writeFile, mkdir } from "node:fs/promises";

const file = name => new URL(name, import.meta.url);
const { username } = JSON.parse(await readFile(file("config.json")));
const token = process.env.GITHUB_TOKEN;
if (!token) {
  console.log("No GITHUB_TOKEN. Keeping the saved public data for offline rendering.");
  process.exit(0);
}

async function query(source, variables) {
  const response = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
    body: JSON.stringify({ query: source, variables }),
    signal: AbortSignal.timeout(30000)
  });
  if (!response.ok) throw new Error("GitHub GraphQL returned " + response.status);
  const { data, errors } = await response.json();
  if (errors?.length) throw new Error(errors.map(e => e.message).join("\n"));
  return data;
}

const { user } = await query(`query Profile($username: String!) {
  user(login: $username) {
    login followers { totalCount }
    contributionsCollection {
      totalCommitContributions totalPullRequestContributions totalIssueContributions
      contributionCalendar { weeks { contributionDays { date contributionCount } } }
    }
  }
}`, { username });
if (user.login.toLowerCase() !== username.toLowerCase()) throw new Error("Unexpected login");
const collection = user.contributionsCollection;
const days = collection.contributionCalendar.weeks.flatMap(w => w.contributionDays)
  .map(({ date, contributionCount }) => ({date, count: contributionCount}));
const languages = new Map();
function addLanguages(page) {
  for (const {node, size} of page.edges) {
    languages.set(node.name, (languages.get(node.name) ?? 0) + size);
  }
}
let stars = 0, forks = 0, cursor = null;
const repos = new Set();
do {
  const { user: { repositories } } = await query(`query Repos($username: String!, $cursor: String) {
    user(login: $username) {
      repositories(first: 50, after: $cursor, ownerAffiliations: OWNER, privacy: PUBLIC) {
        totalCount pageInfo { hasNextPage endCursor }
        nodes {
          id stargazerCount forkCount
          languages(first: 50) {
            pageInfo { hasNextPage endCursor }
            edges { size node { name } }
          }
        }
      }
    }
  }`, { username, cursor });
  for (const repo of repositories.nodes) {
    repos.add(repo.id);
    stars += repo.stargazerCount;
    forks += repo.forkCount;
    let page = repo.languages;
    addLanguages(page);
    while (page.pageInfo.hasNextPage) {
      const {node} = await query(`query More($id: ID!, $cursor: String!) {
        node(id: $id) { ... on Repository { languages(first:50, after:$cursor) {
          pageInfo { hasNextPage endCursor } edges { size node { name } }
        } } }
      }`, { id: repo.id, cursor: page.pageInfo.endCursor });
      page = node.languages;
      addLanguages(page);
    }
  }
  cursor = repositories.pageInfo.hasNextPage ? repositories.pageInfo.endCursor : null;
  if (!cursor && repos.size !== repositories.totalCount) throw new Error("Incomplete repository data");
} while (cursor);

const snapshot = {
  login: user.login, followers: user.followers.totalCount, public_repos: repos.size,
  commits: collection.totalCommitContributions, prs: collection.totalPullRequestContributions,
  issues: collection.totalIssueContributions, stars, forks, days,
  languages: Object.fromEntries([...languages].sort(([a],[b]) => a.localeCompare(b)))
};
await mkdir(file("data/"), { recursive: true });
await writeFile(file("data/github.json"), JSON.stringify(snapshot, null, 2) + "\n");

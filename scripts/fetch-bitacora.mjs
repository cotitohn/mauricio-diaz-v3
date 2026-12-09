import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const configPath = join(root, 'bitacora.config.json');
const cachePath = join(root, 'src', 'data', 'bitacora.json');
const USER_AGENT = 'cotitohn-mauricio-diaz-v3-bitacora';

function trimMessage(raw) {
  const line = String(raw).split('\n')[0].trim();
  if (line.length <= 90) return line;
  return `${line.slice(0, 89)}…`;
}

function fetchedAtHn() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Tegucigalpa',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

async function readJson(path) {
  try {
    return JSON.parse(await readFile(path, 'utf8'));
  } catch {
    return null;
  }
}

export async function updateBitacoraCache() {
  if (process.env.BITACORA_OFFLINE === '1') {
    console.log('bitacora: BITACORA_OFFLINE=1, keeping cache');
    return;
  }

  const config = await readJson(configPath);
  if (!config?.repositories?.length) {
    console.warn('bitacora: empty whitelist, skipping fetch');
    return;
  }

  const existing = await readJson(cachePath);
  const entries = [];
  let useCache = false;

  for (const repo of config.repositories) {
    if (typeof repo !== 'string' || !/^[\w.-]+\/[\w.-]+$/.test(repo)) {
      console.warn(`bitacora: skip invalid repo id ${String(repo)}`);
      continue;
    }

    const url = `https://api.github.com/repos/${repo}/commits?per_page=1`;
    let res;
    try {
      res = await fetch(url, {
        headers: {
          Accept: 'application/vnd.github.v3+json',
          'User-Agent': USER_AGENT,
        },
      });
    } catch (err) {
      console.warn(`bitacora: network error on ${repo}: ${err.message}`);
      useCache = true;
      break;
    }

    if (res.status === 403) {
      console.warn(`bitacora: rate limit or forbidden on ${repo}, using cache`);
      useCache = true;
      break;
    }

    if (!res.ok) {
      console.warn(`bitacora: skip ${repo} status=${res.status}`);
      continue;
    }

    let data;
    try {
      data = await res.json();
    } catch (err) {
      console.warn(`bitacora: bad JSON for ${repo}: ${err.message}`);
      useCache = true;
      break;
    }

    const commit = Array.isArray(data) ? data[0] : null;
    if (!commit?.sha || !commit?.commit) {
      console.warn(`bitacora: skip ${repo}, no commit payload`);
      continue;
    }

    const sha = commit.sha;
    entries.push({
      repo,
      sha,
      url: `https://github.com/${repo}/commit/${sha}`,
      message: trimMessage(commit.commit.message),
      committedAt: commit.commit.committer?.date ?? commit.commit.author?.date,
    });
  }

  if (useCache) {
    if (existing?.entries?.length) {
      console.log(`bitacora: kept cache (${existing.entries.length} entries)`);
    } else {
      console.log('bitacora: no cache available after fetch failure');
    }
    return;
  }

  const payload = {
    fetchedAt: fetchedAtHn(),
    entries,
  };

  await mkdir(dirname(cachePath), { recursive: true });
  await writeFile(cachePath, `${JSON.stringify(payload, null, 2)}\n`);
  console.log(`bitacora: wrote ${entries.length} entries fetchedAt=${payload.fetchedAt}`);
}

const isMain =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isMain) {
  await updateBitacoraCache();
}
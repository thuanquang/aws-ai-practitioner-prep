import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

// Use the existing CLI login; never print tokens or personal study data.
const auth=JSON.parse(readFileSync(join(process.env.APPDATA,'com.vercel.cli','Data','auth.json'),'utf8'));
const project=JSON.parse(readFileSync('.vercel/project.json','utf8'));
const response=await fetch(`https://api.vercel.com/v9/projects/${project.projectId}?teamId=${project.orgId}`,{headers:{Authorization:`Bearer ${auth.token}`}});
if(!response.ok) throw new Error(`Vercel project lookup failed: ${response.status}`);
const metadata=await response.json();
const mode=process.argv[2];
if(mode==='status') {
  const deployment=metadata.targets?.production;
  const result={project:metadata.name,deploymentId:deployment?.id,state:deployment?.readyState,commit:deployment?.meta?.githubCommitSha,productionBranch:metadata.link?.productionBranch};
  console.log(JSON.stringify(result,null,2));
  if(process.argv[3] && (result.commit!==process.argv[3]||result.state!=='READY')) process.exitCode=1;
} else {
  const token=Object.keys(metadata.protectionBypass ?? {})[0];
  if(!token) throw new Error('No automation access token. Authenticate once with vercel curl for this project.');
  const env={...process.env,VERCEL_AUTOMATION_BYPASS_SECRET:token};
  let args;
  if(mode==='migration') args=['node_modules/tsx/dist/cli.mjs','scripts/verify-production-migration.ts'];
  else if(mode==='browser') {
    env.PLAYWRIGHT_BASE_URL='https://aws-ai-practitioner-prep-henna.vercel.app';env.PLAYWRIGHT_CHANNEL='chrome';
    args=['node_modules/@playwright/test/cli.js','test',...process.argv.slice(3)];
  } else throw new Error('Use status [expected SHA], migration, or browser [Playwright arguments].');
  const child=spawnSync(process.execPath,args,{env,stdio:'inherit'});
  if(child.error) throw child.error;
  process.exitCode=child.status ?? 1;
}

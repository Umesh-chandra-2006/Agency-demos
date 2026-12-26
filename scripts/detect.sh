#!/bin/sh
# impeccable detector against built pages, one browser run per width. sh scripts/detect.sh clinic "" doctors/ book/
demo=$1; shift
node scripts/serve.mjs >/dev/null & srv=$!
trap 'kill $srv' EXIT
sleep 1
n=$#; for p in "$@"; do set -- "$@" "http://localhost:4173/agency-demos/$demo/$p"; done; shift $n
for v in 390x844 1440x900; do
  echo "== $v"
  .claude/skills/impeccable/scripts/impeccable detect --json "$@" --viewport $v 2>&1 | node -e '
let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{try{const j=JSON.parse(s.slice(s.indexOf("[")));if(!j.length)console.log("clean");for(const f of j)console.log("-",(f.file||f.url||"").replace(/.*agency-demos/,""),f.antipattern||f.id||f.rule,"|",(f.snippet||f.message||f.description||"").slice(0,200))}catch{console.log(s.slice(0,600))}})'
done

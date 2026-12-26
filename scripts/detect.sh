#!/bin/sh
# impeccable detector against built pages. sh scripts/detect.sh clinic "" doctors/ book/
demo=$1; shift
node scripts/serve.mjs >/dev/null & srv=$!
trap 'kill $srv' EXIT
sleep 1
for p in "$@"; do for v in 390x844 1440x900; do
  echo "== /$p $v"
  .claude/skills/impeccable/scripts/impeccable detect --json "http://localhost:4173/agency-demos/$demo/$p" --viewport $v 2>&1 | node -e '
let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{try{const j=JSON.parse(s.slice(s.indexOf("[")));if(!j.length)console.log("clean");for(const f of j)console.log("-",f.antipattern||f.id||f.rule,"|",(f.snippet||f.message||f.description||"").slice(0,200))}catch{console.log(s.slice(0,600))}})'
done; done

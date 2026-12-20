#!/bin/zsh
# Paint missing frames with Codex CLI image generation, 3 at a time.
# Usage: ./gen_frames.sh frames/p1/prompts.json   (skips frames that already exist)
cd "${0:A:h}"
SPEC=$1; DIR=${SPEC:h}; PY=${PY:-python3}
$PY - "$SPEC" <<'EOF' > /tmp/andha_jobs.$$
import json,sys
s=json.load(open(sys.argv[1])); st=s['_style']; cast=s.get('_cast',{})
for k,p in s['shots'].items():
    for n,d in cast.items(): p=p.replace(n,d)
    print(k+'\t'+p+' '+st)
EOF
while IFS=$'\t' read -r name prompt; do
  [ -f "$DIR/$name.png" ] && continue
  print -r -- "$name"$'\t'"$prompt"
done < /tmp/andha_jobs.$$ | while IFS=$'\t' read -r name prompt; do
  ( codex exec -m ${MODEL:-gpt-6.3-astra} -c model_reasoning_effort="${EFFORT:-low}" --skip-git-repo-check --sandbox workspace-write -C "$PWD" \
      "Use your image generation tool to create ONE image and save it unchanged (copy it, do not edit or redraw) as $DIR/$name.png. Do nothing else. Image: $prompt" \
      < /dev/null > "$DIR/.log_$name.txt" 2>&1; [ -f "$DIR/$name.png" ] && echo "ok $name" || echo "FAILED $name" ) &
  while [ $(jobs -r | wc -l) -ge 3 ]; do sleep 2; done
done
wait; rm -f /tmp/andha_jobs.$$

#!/bin/zsh
# Paint one frame with the Codex CLI.  Usage: ./gen_frame.sh <shot> [output-name]
# A shot listed in "_refs" of frames/prompts.json is painted from those reference pictures.
# MODEL / EFFORT can be overridden, e.g. MODEL=gpt-6.2-sol ./gen_frame.sh k1_far
cd "${0:A:h}"
NAME=$1; OUT=frames/${2:-$NAME}.png
[ -f "$OUT" ] && { echo "$OUT already exists; give another output name"; exit 1; }
get() { python3 -c 'import json,sys; s=json.load(open("frames/prompts.json")); print("\n".join(s.get("_refs",{}).get(sys.argv[2],[])) if sys.argv[1]=="refs" else s["shots"][sys.argv[2]]+" "+s["_style"])' "$1" "$NAME"; }
PROMPT=$(get prompt) || exit 1
IMGS=(); for r in ${(f)"$(get refs)"}; do IMGS+=(-i "frames/$r.png"); done
codex exec -m "${MODEL:-gpt-6.3-astra}" -c model_reasoning_effort="${EFFORT:-low}" --skip-git-repo-check --sandbox workspace-write -C "$PWD" $IMGS -- \
  "Use your image generation tool to create ONE image and save it unchanged (copy it, do not edit or redraw) as $OUT. Do nothing else. Image: $PROMPT" \
  < /dev/null > "frames/.log_${2:-$NAME}.txt" 2>&1
[ -f "$OUT" ] && echo "ok $OUT" || { echo "FAILED, last lines of the log:"; tail -15 "frames/.log_${2:-$NAME}.txt"; exit 1; }

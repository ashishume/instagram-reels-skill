# Voiceover (ElevenLabs)

## Defaults

- **Ask before every ElevenLabs generation.** Say roughly how many credits it will use (`estimate_only: true` gives the cost, `account_get_usage` what is left) and wait for a yes. This covers voice-overs, samples and retakes.
- **Connector:** the ElevenLabs connector, using `creative_generate_speech`.
- **Model:** `eleven_v4` (supports audio tags).
- **Voice:** "Akash – Warm Hindi Storyteller" (voice id `5dSM8gaeKtuUewMUJSYl`), a warm, conversational voice that handles Hinglish. Use it unless the user names another. If it is not available, search `creative_list_voices` with `languages: ["hi"]`, gender male, use cases `informative_educational` / `social_media`.
- **Takes: always 1** (`generations_count: 1`), to save ElevenLabs credits. Generate a second take only if the user asks for one or rejects the first. Never re-run a generation to "retry": each call spends credits. Tell the user the credit cost from the result.

## Preparing the TTS text

The user reads Hinglish, but ElevenLabs pronounces Hindi far better from Devanagari:

- Write **Hindi words in Devanagari** and keep **English terms in Latin script** (protein, powder, filter, concentrate, isolate, lactose, steroid, kidney, scoop, lab-tested, doctor, case closed).
- Keep numbers as digits: "70 से 80 percent", "24 gram".
- Map pause marks to tags: `/` → a comma; `//` → `[pause]`; `[STAMP]` → `[pause]`.
- Add a tone tag where the delivery changes, not on every line: start with `[calmly]`, use `[curious]` before a myth question, then `[calmly]` for the answer.

## Timing reality

The calm Hindi read comes out at about **2.0–2.3 words per second including pauses**. A 105-word script ran 61 s.

- If the take would cross 3 minutes (Instagram's reel limit), first offer to cut lines and regenerate.
- Speeding it up with `atempo` up to 1.15× sounds natural; beyond 1.2× sounds rushed.

## After the user approves the take

1. Download the MP3 with `creative_get_generations` to get its `full_res_url`, and save it to `reels/<slug>/audio/` (ignored by git).
2. Convert it to 48 kHz mono WAV, apply `atempo` if agreed, and add silences before stamps and a 0.5 s lead-in. Save the result as `audio/vo_final.wav`.
3. Find the phrase boundaries with `ffmpeg silencedetect` (noise −40 dB, d=0.17). Map each speech segment to a script phrase in order; the count should match the number of comma- or full-stop-separated phrases. Save the timings to `audio/segments.json` (committed). Use Whisper word timings instead if `faster-whisper` installs.

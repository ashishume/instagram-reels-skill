Run sh build.sh from the reel directory. The build uses the existing local audio/vo_final.wav and keyed parts. Keep gen/ and parts/ locally with the project. To recreate missing parts from the same seven source sheets, run tools/extract.py and then tools/order.py with the library Python. The sheet order is row-major and was visually checked against the numbered debug images.

Generating a fresh set with tools/generate.py produces different art and requires a new pivot check. It is intentionally separate from the build. No audio preprocessing or timing step is part of the build.

The film folder is served via the library renderer. html/parts points to ../parts. Use tools/check.sh for 22 sampled stills and safe guides. Use tools/qa.sh for the encoded file. The library readcheck tool checks English display labels independently from the locked subtitle track.

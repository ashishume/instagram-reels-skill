# Fact check: how Instagram Live carries a million viewers (2026-12-25)

| Claim in the reel | Verdict | Note | Source |
|---|---|---|---|
| Scout's Instagram Live had about 12.8 lakh people watching at once | ⚠️ reported | 1.28M (one article also says 1.29M), 23 Dec 2026. From media and fan counts; Instagram publishes no official ranking. The counter card says "media reports" and so does the caption | [Business Today](https://www.businesstoday.in/trending/entertainment/story/scoutops-post-bigg-boss-instagram-live-hits-1-28-million-viewers-surpasses-bts-duo-575546-2026-12-24), [Daily Jagran](https://www.thedailyjagran.com/entertainment/news/bigg-boss-20-fame-scoutop-breaks-bts-jungkook-and-v-record-with-over-1-million-instagram-live-viewers-10341082) |
| Then Qazi's Live reached about 14.85 lakh | ⚠️ reported | 1.485M, from his own screenshot | [Siasat](https://www.siasat.com/after-scout-qazi-breaks-instagram-record-with-1-48m-views-3607545/) |
| The phone sends its video to one server | ✅ | The broadcast ends at a dedicated edge endpoint | [Meta, Instagram Live ingest, 2026](https://engineering.fb.com/2026/10/12/video-engineering/shipping-media-over-quic-at-meta-scale-for-instagram-live-ingest/) |
| Several copies in different qualities are made | ✅ | "multiple output bit rates", described for Facebook Live. That this helps slow connections is the general purpose of it | [Meta, 2015](https://engineering.fb.com/2015/12/03/ios/under-the-hood-broadcasting-live-video-to-millions/) |
| The video is cut into pieces of a few seconds | ✅ | 3-second segments, Facebook Live 2015. Instagram's exact length today is not published, so the reel says "a few seconds" | same |
| The pieces are kept on servers near the viewers | ✅ | Edge caches close to the user | same, and [Meta, 2020](https://engineering.fb.com/2020/10/22/video-engineering/live-streaming/) |
| The first request goes on, the others wait, then all get the same copy | ✅ | Request coalescing, against the "thundering herd" | same two |
| Over 98% of pieces come from a nearby server | ✅ with date | Facebook Live, 2015. The reel says both | Meta, 2015 |
| Scout's Live ended early because of technical trouble | ⚠️ reported | Business Today says "reportedly". The reel says "khabron ke mutabik" and does not claim the crowd caused it | Business Today |

**Simplified:** Instagram has not published its full viewer side. The steps are the ones the company described for Facebook Live, plus the 2026 post for the upload.

**Left out on purpose:** the "Asian record" and "world top five" claims (not verifiable), and everything about the show's result or voting.

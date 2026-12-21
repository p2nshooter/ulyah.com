# Film engine (ulyah.com)

Narrated films of the stories of the prophets and companions, written only from the stories already published on
ulyah.com (`/content/kisah-tokoh`), uploaded straight to the ulyah.com YouTube channel. Workflow: `Film engine`.

- Script and pictures: Workers AI of the NEW account (`CLOUDFLARE_*`), free allocation only, capped at 5,000 neurons a
  day from real usage so the article engine keeps the rest. Never the old account.
- Voice: Piper TTS (MIT) on the runner. Assembly: ffmpeg on the runner.
- No database (owner's rule: R2 only, never D1; films go straight to YouTube). R2 bucket `ulyah-film` keeps checkpoints
  and a small job log; `used/<slug>.json` marks a story already filmed.
- Pictures never show people, faces, prophets, companions or angels: only places, nature and objects.
- Privacy comes from the workflow input: public by default (owner, 21 Dec 2026: "langsung public semua aja"). A run that publishes also switches the earlier private uploads in the job log.

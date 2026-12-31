# Cordcell Special Day & Health Awareness Agent

Read `AGENT.md` in full before doing anything here. It holds the rules. `config.yaml` holds the settings.

- Mode is **approval**. Publish nothing until the owner says yes to that exact post, asked one day before.
- Most posts are signed by the **Cordcell Bangladesh family**. The Managing Director's name and photo appear only when an occasion's `byline` is `md`.
- This repository is public. Never commit account ids, tokens, private links, unpublished owner photos or patient details.
- Live status is kept in the owner's content tracker (sheet "Special days"), not here.

```
python3 scripts/agent.py validate            # check the calendar
python3 scripts/agent.py due [--date D]      # what needs work today
node scripts/render.js content/<ID>          # design.html -> 1080x1080 and 1080x1920 PNG
python3 scripts/agent.py check content/<ID>  # rules check on one post
python3 -m unittest discover tests
```

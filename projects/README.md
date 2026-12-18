# Moving the channel to a claude.ai Project

The Project plans each video: story, research, script, storyboard and YouTube package. Claude
Code builds it: voice, music, pictures, render and delivery. Keeping the two apart keeps every
conversation short, which is what saves usage.

## Set up (once, about 5 minutes)
1. On claude.ai, open **Projects → Create project**. Name it something like "History's Secrets
   channel".
2. **Instructions:** open the project's instructions box and paste the whole of
   `PROJECT_INSTRUCTIONS.md`.
3. **Knowledge:** upload every file in `knowledge/`:
   - `01_channel_brief.md`: the standing brief (CLAUDE.md);
   - `02_hybrid_format.md`: the format;
   - `03_sound_mix.md`: the sound rules;
   - `04_rules_and_packaging.md`: channel rules and YouTube packaging;
   - `05_channel_topics_pitches.md`: profile, topic log and pitch slate;
   - `06_example_pyramids.md`: a finished example;
   - `07_current_antikythera.md`: the job in progress;
   - `08_handoff_to_claude_code.md`: how to send a video to Claude Code;
   - `antikythera_storyboard.png`: the approved board.
4. In the project's chat settings, turn **web search** on. The research step needs it.

## How a day goes
1. In the Project, say: **"Today's two videos"**. It picks two stories, then writes the dossiers,
   scripts and storyboards.
2. Approve each storyboard, or ask for changes.
3. It writes the `youtube.md` and gives you the filled-in hand-off prompt.
4. Open a **new** Claude Code session on the repo and paste the prompt. Claude Code builds,
   renders and sends you the upload file.
5. Upload it to YouTube, using the title, description and captions from the package.

**The next job is already waiting.** For the Antikythera video, paste its prompt from
`08_handoff_to_claude_code.md` into Claude Code. Its storyboard is approved.

## Keep the Project up to date
- When the rules or the topic log change in the repo, run `bash projects/make_kit.sh`. Then
  re-upload the changed files in `knowledge/`.
- After each video goes live, tell the Project its title and URL so it logs the topic. Ask
  Claude Code to add the topic to `channel/topics.md` too.

/* ============================================================================
   FL Studio Mastery — script.js
   A self-contained, no-backend interactive learning platform.

   SECTIONS
     1. Helpers
     2. DATA          (COURSE, FAQ, GLOSSARY, ACHIEVEMENTS, LEVELS)
     3. STORE         (localStorage-backed state + autosave)
     4. GAMIFY        (XP, levels, streak, achievements)
     5. COMPONENTS    (toast, modal, tooltip, diagrams, video cards)
     6. VIEWS         (dashboard, curriculum, week, lesson, skill tree, ...)
     7. ROUTER
     8. TIMER + TOPBAR
     9. INIT
   ========================================================================== */
(function () {
  'use strict';

  /* ==========================================================================
     1. HELPERS
     ======================================================================== */
  const $  = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const app = $('#app');

  /** Escape untrusted (user-entered) strings before injecting into HTML. */
  const esc = (s = '') => String(s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

  const pad2 = (n) => String(n).padStart(2, '0');
  const todayKey = () => new Date().toISOString().slice(0, 10);
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

  /** Format seconds → H:MM:SS or M:SS for display. */
  function fmtClock(sec) {
    const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    return `${pad2(h)}:${pad2(m)}:${pad2(s)}`;
  }
  function fmtDuration(sec) {
    const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60);
    if (h) return `${h}h ${m}m`;
    if (m) return `${m}m`;
    return `${sec}s`;
  }
  function prettyDate(iso) {
    const d = new Date(iso + 'T00:00:00');
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  }

  /* ==========================================================================
     2. DATA
     The full 12-week curriculum lives here as plain data. View functions turn
     it into DOM, so adding a lesson never means writing markup.
     ======================================================================== */
  const COURSE = [];

  COURSE.push({
    id: 1, title: 'FL Studio Foundations', icon: '🧭', accent: '#ff7a18',
    summary: 'Learn the windows, the browser, and the muscle-memory shortcuts that make FL Studio fast.',
    lessons: [
      {
        id: '1.1', title: 'The Interface & Toolbar', minutes: 30,
        objectives: ['Identify every main panel and the transport bar', 'Use the toolbar tools and snap', 'Move around without the mouse'],
        content: [
          { t: 'p', x: 'FL Studio looks busy at first, but it is really just <strong>four windows floating over a toolbar</strong>. Everything you do lives in one of them: the <code>Channel Rack</code>, the <code>Playlist</code>, the <code>Mixer</code>, and the <code>Piano Roll</code>. The toolbar at the top controls transport (play/stop/record), tempo, the pattern selector, and global tools.' },
          { t: 'h', x: 'The transport & master controls' },
          { t: 'p', x: 'Top-left you have <strong>Play, Stop, and Record</strong>, plus the <strong>PAT/SONG switch</strong>. PAT mode plays the current pattern in a loop — your sketchpad. SONG mode plays the full arrangement in the Playlist. Knowing which mode you are in explains 90% of "why is nothing playing?" confusion.' },
          { t: 'list', x: ['<strong>Tempo</strong> — right-click to type an exact BPM.', '<strong>Pattern selector</strong> — the numbered picker for the active pattern.', '<strong>CPU / master meters</strong> — your early-warning system for overload and clipping.'] },
          { t: 'h', x: 'The shortcut bar (your speed)' },
          { t: 'p', x: 'The function keys open each window. Burn these in early — producers who are fast are fast because their hands never leave the keyboard.' },
          { t: 'list', x: ['<code>F5</code> Playlist', '<code>F6</code> Channel Rack', '<code>F7</code> Piano Roll', '<code>F9</code> Mixer', '<code>F1</code> Help for the focused control', '<code>Space</code> Play / Stop', '<code>Ctrl+S</code> Save (do it constantly)'] },
          { t: 'callout', k: 'tip', title: 'Right-click is half the program', x: 'Almost every knob, label, and slot in FL Studio has a right-click menu. When you do not know how to do something, right-click it first.' },
          { t: 'callout', k: 'freedom', title: 'Tools, not taste', x: 'This course only teaches how the software works. What you build with these windows — the genre, the sounds, the notes — is entirely your call.' },
        ],
        videos: {
          beginner:     { kind: 'search', q: 'FL Studio 21 interface tutorial for beginners', label: 'FL Studio interface walkthrough' },
          intermediate: { kind: 'search', q: 'FL Studio toolbar and transport explained', label: 'Toolbar & transport in depth' },
          advanced:     { kind: 'search', q: 'FL Studio detachable windows multi monitor workflow', label: 'Detached windows / multi-monitor setup' },
        },
        flashcards: [
          { front: 'What does the PAT/SONG switch do?', back: 'PAT loops the current single pattern (sketching); SONG plays the full Playlist arrangement.' },
          { front: 'Shortcut to open the Mixer?', back: 'F9' },
          { front: 'Shortcut to open the Piano Roll?', back: 'F7' },
          { front: 'How do you set an exact tempo?', back: 'Right-click the tempo display and type the BPM.' },
          { front: 'What should you do when you don’t know how a control works?', back: 'Right-click it — almost everything has a context menu (and F1 opens help for it).' },
        ],
        drills: [
          { title: 'Window-switch reflex', minutes: 5, steps: ['Close all windows.', 'Using ONLY F5–F9, open each window in under one second.', 'Repeat 10 times until you stop looking at the keyboard.'] },
          { title: 'Transport tour', minutes: 5, steps: ['Switch between PAT and SONG mode and play each.', 'Set tempo to three different exact values by right-clicking.', 'Save the project with Ctrl+S and note where it saved.'] },
        ],
        quiz: [
          { q: 'You press Play and hear nothing, even though there are clips in the Playlist. What is the most likely cause?', opts: ['The Mixer is muted', 'You are in PAT mode, not SONG mode', 'Your CPU is overloaded', 'The tempo is set to 0'], answer: 1, explain: 'The Playlist arrangement only plays in SONG mode. In PAT mode you only hear the current pattern.' },
          { q: 'Which key opens the Channel Rack?', opts: ['F5', 'F6', 'F7', 'F9'], answer: 1, explain: 'F6 = Channel Rack. F5 Playlist, F7 Piano Roll, F9 Mixer.' },
          { q: 'What is the fastest way to discover what a knob does?', opts: ['Search the manual online', 'Right-click it / press F1 with it focused', 'Guess and undo', 'Reset FL Studio'], answer: 1, explain: 'Right-click gives the context menu; F1 opens context help for the focused control.' },
        ],
      },
      {
        id: '1.2', title: 'Browser & File Organization', minutes: 25,
        objectives: ['Navigate the Browser and add your own folders', 'Build a reusable template', 'Keep projects and samples tidy'],
        content: [
          { t: 'p', x: 'The <strong>Browser</strong> on the left is your library: samples, presets, plugin patches, current project items, and more. The faster you find sounds, the faster you work — so the Browser is a productivity tool, not just storage.' },
          { t: 'h', x: 'Add your own folders' },
          { t: 'p', x: 'You are not stuck with the default content. Open <code>Options → File settings</code> and add any folder on your drive as a Browser "extra search folder". Your whole sample library then appears inside FL Studio, searchable.' },
          { t: 'steps', x: ['Open Options → File settings.', 'Click a folder slot and point it at your samples folder.', 'Back in the Browser, your folder now appears at the bottom.', 'Use the search box at the top of the Browser to filter by name.'] },
          { t: 'h', x: 'Templates: stop rebuilding the same setup' },
          { t: 'p', x: 'A <strong>template</strong> is a saved starting project — your usual mixer routing, tracks, and tagged channels, ready to go. Set one up once and every new project starts from it.' },
          { t: 'steps', x: ['Build a project the way you like to start (named mixer tracks, a few instrument channels, markers).', 'File → Save as → save it into the <code>Templates</code> folder in your FL data directory.', 'New project → it now appears under your template list.'] },
          { t: 'callout', k: 'tip', title: 'One project, one folder', x: 'Keep each song in its own folder and use “Zip loose files” / consolidate so your samples travel with the project. Moved samples are the #1 cause of "missing file" errors.' },
          { t: 'callout', k: 'warn', title: 'Save versions', x: 'Use Ctrl+Shift+S to save incrementing versions (song_01, song_02). A corrupt save or a bad idea should never cost you the whole track.' },
        ],
        videos: {
          beginner:     { kind: 'search', q: 'FL Studio browser tutorial add folders organize samples', label: 'Browser & sample folders' },
          intermediate: { kind: 'search', q: 'FL Studio how to make a template project', label: 'Creating a custom template' },
          advanced:     { kind: 'search', q: 'FL Studio project organization workflow professional', label: 'Pro project organization' },
        },
        flashcards: [
          { front: 'How do you add your own sample folder to the Browser?', back: 'Options → File settings → add it as an extra search folder.' },
          { front: 'What is a template?', back: 'A saved starting project (routing, tracks, tagging) so you don’t rebuild your setup every time.' },
          { front: 'Shortcut for "Save new version"?', back: 'Ctrl+Shift+S — saves an incremented copy.' },
          { front: 'Most common cause of "missing file" errors?', back: 'Samples were moved/deleted after being used. Keep each project self-contained in its own folder.' },
        ],
        drills: [
          { title: 'Make your first template', minutes: 12, steps: ['Create named mixer tracks (Drums, Bass, Vocals, Music).', 'Add a couple of instrument channels and color them.', 'Save it into the Templates folder and start a new project from it.'] },
        ],
        quiz: [
          { q: 'Where do you add a custom samples folder so it shows in the Browser?', opts: ['The Playlist menu', 'Options → File settings', 'The Mixer', 'Right-click the master'], answer: 1, explain: 'Extra Browser search folders are set in Options → File settings.' },
          { q: 'What is the main benefit of a template?', opts: ['It makes the CPU faster', 'It starts every project with your preferred routing/tracks already set up', 'It exports MP3s automatically', 'It tunes your samples'], answer: 1, explain: 'Templates remove repetitive setup so you start each project ready to create.' },
        ],
      },
      {
        id: '1.3', title: 'Channel Rack, Playlist & Mixer', minutes: 35,
        objectives: ['Understand how the three core windows relate', 'Route a channel to a mixer track', 'Lay out a pattern-based arrangement'],
        content: [
          { t: 'p', x: 'These three windows are the heart of FL Studio. Understanding how they connect is the single most important concept for new users.' },
          { t: 'signal', x: ['Channel Rack (sounds + patterns)', 'Playlist (arrangement)', 'Mixer (processing + output)'] },
          { t: 'h', x: 'Channel Rack — where sounds live' },
          { t: 'p', x: 'Each row is a <strong>channel</strong> (an instrument or sample). The step buttons program rhythmic patterns; double-click a channel to open its plugin. The Channel Rack holds <em>patterns</em> — small reusable musical blocks.' },
          { t: 'h', x: 'Playlist — where time lives' },
          { t: 'p', x: 'The Playlist is your timeline. You paint <strong>pattern clips</strong> and <strong>audio clips</strong> onto tracks to build the full arrangement. Playlist tracks are just lanes for organization — they are <strong>not</strong> tied to mixer tracks (a common beginner mix-up).' },
          { t: 'h', x: 'Mixer — where processing lives' },
          { t: 'p', x: 'The Mixer is where you set levels, pan, and add effects. You <strong>route</strong> a Channel Rack channel to a mixer track using the target track number at the top of the channel settings. Then any EQ/compressor you add to that mixer track processes that sound.' },
          { t: 'steps', x: ['In the Channel Rack, click a channel to open it.', 'Find the mixer track number (top-left of the channel/plugin window).', 'Set it to an empty mixer track (e.g. 1).', 'In the Mixer, select that track and load an effect in a slot — it now processes that channel.'] },
          { t: 'callout', k: 'tip', title: 'Snap & paint shortcuts', x: 'In the Playlist, hold the left mouse to paint, right-click to delete, and use the magnet (snap) dropdown to control how clips align to the grid.' },
          { t: 'callout', k: 'warn', title: 'Playlist track ≠ Mixer track', x: 'Putting a clip on “Playlist track 3” does not send it to “Mixer track 3”. Routing is set per channel, not per Playlist lane.' },
        ],
        videos: {
          beginner:     { kind: 'search', q: 'FL Studio channel rack playlist mixer explained beginner', label: 'The three core windows' },
          intermediate: { kind: 'search', q: 'FL Studio how to route channels to mixer', label: 'Routing channels to the Mixer' },
          advanced:     { kind: 'search', q: 'FL Studio pattern vs song mode arrangement workflow', label: 'Pattern-based arrangement workflow' },
        },
        flashcards: [
          { front: 'What does the Channel Rack hold?', back: 'Channels (instruments/samples) and step-sequenced patterns — small reusable musical blocks.' },
          { front: 'Are Playlist tracks linked to Mixer tracks?', back: 'No. Playlist lanes are just for organization; routing is set per channel.' },
          { front: 'How do you send a channel to a Mixer track?', back: 'Set the channel’s target mixer track number (top of the channel/plugin window).' },
          { front: 'Where do you add EQ/compression to a sound?', back: 'On the Mixer track that the sound is routed to.' },
        ],
        drills: [
          { title: 'Route everything', minutes: 10, steps: ['Add three channels.', 'Route each to its own mixer track and rename the tracks.', 'Add a Fruity Parametric EQ 2 to one track and confirm only that sound is affected.'] },
          { title: 'Pattern to arrangement', minutes: 10, steps: ['Make two short patterns in the Channel Rack.', 'In SONG mode, paint them across the Playlist to form an A/B structure.', 'Use snap so clips align to bars.'] },
        ],
        quiz: [
          { q: 'Where is a sound’s mixer routing decided?', opts: ['By which Playlist track it sits on', 'By the channel’s target mixer track setting', 'Automatically by FL Studio', 'By the pattern number'], answer: 1, explain: 'Routing is per channel — set the target mixer track in the channel/plugin window.' },
          { q: 'You add reverb to Mixer track 2 but the wrong sound gets reverb. Why?', opts: ['Reverb is broken', 'The sounds are routed to mixer tracks differently than you assumed', 'Playlist track 2 controls it', 'You need to be in PAT mode'], answer: 1, explain: 'Effects act on whatever channels are routed to that mixer track. Check the routing.' },
          { q: 'What lives in the Channel Rack?', opts: ['Final master output', 'Channels and step patterns', 'Automation only', 'Mixer effects'], answer: 1, explain: 'The Channel Rack holds instrument/sample channels and step-sequenced patterns.' },
        ],
      },
    ],
  });

  COURSE.push({
    id: 2, title: 'Piano Roll Mastery', icon: '🎹', accent: '#5aa9ff',
    summary: 'The Piano Roll is FL Studio’s crown jewel. Edit MIDI fast, shape velocity, and use the tools that pros lean on.',
    lessons: [
      {
        id: '2.1', title: 'Piano Roll Fundamentals & MIDI Editing', minutes: 35,
        objectives: ['Draw, paint, select, and move notes efficiently', 'Use ghost notes for reference', 'Know the core editing shortcuts'],
        content: [
          { t: 'p', x: 'The Piano Roll edits <strong>MIDI</strong> — instructions (pitch, timing, length, velocity) sent to an instrument. MIDI is endlessly editable: you can change notes, timing, and dynamics without re-recording anything.' },
          { t: 'h', x: 'The tools' },
          { t: 'list', x: ['<strong>Draw (pencil)</strong> — click to place a note of the last-used length.', '<strong>Paint (brush)</strong> — drag to place repeated notes.', '<strong>Select</strong> — marquee or click; then move/transpose.', '<strong>Slice</strong>, <strong>Delete</strong>, <strong>Mute</strong> — context tools for fast edits.'] },
          { t: 'h', x: 'Move & transpose without the menu' },
          { t: 'list', x: ['Drag a selection to move it; hold <code>Shift</code> to constrain.', '<code>Ctrl+↑/↓</code> transpose by octave, <code>↑/↓</code> by semitone.', '<code>Ctrl+A</code> select all, <code>Ctrl+B</code> duplicate, <code>Alt+drag</code> for fine (off-grid) movement.'] },
          { t: 'h', x: 'Ghost notes' },
          { t: 'p', x: '<strong>Ghost notes</strong> show the notes from other patterns/channels faintly in the background, so you can edit one part in the context of the others. Enable them in the Piano Roll options — invaluable for keeping parts from colliding.' },
          { t: 'callout', k: 'tip', title: 'Snap controls everything', x: 'The snap setting decides how notes lock to the grid. Set it looser for free timing, tighter (e.g. 1/16) for precise placement. Alt+drag temporarily ignores snap.' },
          { t: 'callout', k: 'freedom', title: 'Your notes, your call', x: 'This lesson teaches how to place and edit notes — never which notes to play. Melody and harmony choices are yours.' },
        ],
        videos: {
          beginner:     { kind: 'search', q: 'FL Studio piano roll tutorial for beginners', label: 'Piano Roll basics' },
          intermediate: { kind: 'search', q: 'FL Studio piano roll shortcuts speed editing', label: 'Speed editing shortcuts' },
          advanced:     { kind: 'search', q: 'FL Studio ghost notes and advanced piano roll tools', label: 'Ghost notes & advanced tools' },
        },
        flashcards: [
          { front: 'What does MIDI store?', back: 'Performance instructions: pitch, timing, length, and velocity — not audio.' },
          { front: 'How do you transpose a selection by an octave?', back: 'Ctrl + Up/Down arrow (Up/Down alone = one semitone).' },
          { front: 'What are ghost notes?', back: 'Faint notes from other patterns/channels shown for reference while editing.' },
          { front: 'How do you move a note off the grid?', back: 'Hold Alt while dragging to ignore snap.' },
        ],
        drills: [
          { title: 'Editing speed run', minutes: 10, steps: ['Place 8 notes with the draw tool.', 'Select all (Ctrl+A) and transpose up an octave, then back.', 'Duplicate the block (Ctrl+B) and nudge it off-grid with Alt+drag.'] },
        ],
        quiz: [
          { q: 'MIDI notes are best described as…', opts: ['Recorded audio', 'Editable performance instructions (pitch/time/length/velocity)', 'A type of plugin', 'Mixer routing'], answer: 1, explain: 'MIDI is data telling an instrument what to play — fully editable, no audio recorded.' },
          { q: 'You want to nudge a note slightly off the grid. What do you do?', opts: ['Change the tempo', 'Hold Alt while dragging', 'Increase velocity', 'Switch to SONG mode'], answer: 1, explain: 'Alt+drag bypasses snap for fine, off-grid placement.' },
          { q: 'Ghost notes help you…', opts: ['Make notes louder', 'See other parts faintly for reference', 'Quantize automatically', 'Export MIDI'], answer: 1, explain: 'They display other patterns/channels faintly so parts can be edited in context.' },
        ],
      },
      {
        id: '2.2', title: 'Velocity, Quantization & Timing', minutes: 30,
        objectives: ['Shape dynamics with velocity', 'Quantize without killing the feel', 'Understand snap vs groove'],
        content: [
          { t: 'p', x: '<strong>Velocity</strong> is how hard a note is "hit" (0–127). It usually controls volume, and often brightness/character too. Flat velocities sound robotic; varied velocities sound alive.' },
          { t: 'h', x: 'Editing velocity' },
          { t: 'p', x: 'The bars at the bottom of the Piano Roll are velocity. Drag them, or use the control selector to edit pan, fine pitch, and more. Hold and drag across several notes to "paint" a velocity curve.' },
          { t: 'h', x: 'Quantization' },
          { t: 'p', x: '<strong>Quantize</strong> snaps note timing to the grid. Use it to tighten sloppy timing — but full 100% quantize can remove the human feel. FL Studio lets you set quantize <em>strength</em> so notes move <em>toward</em> the grid without fully locking.' },
          { t: 'steps', x: ['Select the notes to fix.', 'Open the Quantize tool (or press the quantize shortcut).', 'Choose a grid value (e.g. 1/16).', 'Lower the strength to keep some of the original feel.'] },
          { t: 'knobs', title: 'Quantize feel', x: [{ label: 'Strength', deg: 200 }, { label: 'Grid', deg: 120 }] },
          { t: 'callout', k: 'warn', title: 'Don’t over-quantize', x: 'Rigid timing is right for some material and wrong for others. Quantize is a tool to serve your intent — decide consciously, don’t reflexively snap everything to 100%.' },
        ],
        videos: {
          beginner:     { kind: 'search', q: 'FL Studio velocity editing piano roll', label: 'Editing velocity' },
          intermediate: { kind: 'search', q: 'FL Studio quantize notes tutorial', label: 'Quantization explained' },
          advanced:     { kind: 'search', q: 'FL Studio groove swing humanize timing', label: 'Groove, swing & humanizing' },
        },
        flashcards: [
          { front: 'What range does velocity use?', back: '0–127. It usually drives volume and often timbre/brightness.' },
          { front: 'What does quantize strength control?', back: 'How far notes move toward the grid — lower strength preserves more original feel.' },
          { front: 'Why can 100% quantize be a problem?', back: 'It can remove the human feel, making parts sound rigid/robotic when that isn’t the intent.' },
          { front: 'Where do you edit velocity in the Piano Roll?', back: 'The bars in the bottom control lane (the control selector can switch to pan, pitch, etc.).' },
        ],
        drills: [
          { title: 'Velocity life', minutes: 8, steps: ['Take a flat block of notes.', 'Vary their velocities so no two adjacent notes match.', 'A/B with the flat version and notice the difference in feel.'] },
          { title: 'Tighten, don’t kill', minutes: 8, steps: ['Record or place slightly loose notes.', 'Quantize at 100% strength, then undo.', 'Quantize at ~70% strength and compare the feel.'] },
        ],
        quiz: [
          { q: 'Velocity most directly affects…', opts: ['Tempo', 'How hard a note is played (volume/character)', 'Pan position', 'Pattern length'], answer: 1, explain: 'Velocity (0–127) represents hit strength — mostly volume, often timbre.' },
          { q: 'You quantize and the part now feels stiff. The best fix is to…', opts: ['Delete the notes', 'Re-quantize with lower strength', 'Raise the tempo', 'Add reverb'], answer: 1, explain: 'Reducing quantize strength moves notes toward the grid while keeping human feel.' },
        ],
      },
      {
        id: '2.3', title: 'Tools: Strum, Randomize, Chop & Arp', minutes: 30,
        objectives: ['Use the Piano Roll tool menu', 'Apply strum and randomization tastefully', 'Chop and rearrange MIDI'],
        content: [
          { t: 'p', x: 'The Piano Roll <strong>Tools menu</strong> (the wrench-style menu) contains powerful generators and processors that operate on your selected notes. They are huge time-savers once you know they exist.' },
          { t: 'h', x: 'Strum / Arpeggiate' },
          { t: 'p', x: '<strong>Strumize</strong> offsets the start times of stacked notes so they cascade instead of hitting at once — like strumming. The <strong>Arpeggiate</strong> tool turns held notes into patterns of single notes, with controls for direction, range, and timing.' },
          { t: 'h', x: 'Randomize & Flip' },
          { t: 'p', x: '<strong>Randomize</strong> can introduce controlled variation to velocity, timing, pan, or even pitch within limits you set — a fast way to add human variation. <strong>Flip</strong> reverses or mirrors a selection.' },
          { t: 'h', x: 'Chopping' },
          { t: 'p', x: 'Chopping means slicing a phrase into pieces you can rearrange. With MIDI you simply cut and move notes; with the slice tool you can split long notes. This is the engine behind rapid variation and fills.' },
          { t: 'callout', k: 'tip', title: 'Operate on a selection', x: 'Most tools act on the currently selected notes. Select first, then open the tool — otherwise it may apply to everything.' },
          { t: 'callout', k: 'freedom', title: 'Effect, not direction', x: 'Strum, arp, and randomize are mechanical transforms. How musical the result is — and whether you keep it — is your artistic decision.' },
        ],
        videos: {
          beginner:     { kind: 'search', q: 'FL Studio piano roll tools menu overview', label: 'Tools menu overview' },
          intermediate: { kind: 'search', q: 'FL Studio strumize arpeggiate tutorial', label: 'Strum & arpeggiate' },
          advanced:     { kind: 'search', q: 'FL Studio randomize chop midi creative', label: 'Randomize & chop techniques' },
        },
        flashcards: [
          { front: 'What does Strumize do?', back: 'Offsets the start times of stacked notes so they cascade like a strum.' },
          { front: 'What does the Arpeggiate tool do?', back: 'Turns held/stacked notes into a pattern of single notes with direction/range/timing controls.' },
          { front: 'What does "chopping" mean for MIDI?', back: 'Slicing a phrase into pieces (cut/move/split notes) so you can rearrange it.' },
          { front: 'What do most Piano Roll tools act on?', back: 'The current note selection — so select first, then open the tool.' },
        ],
        drills: [
          { title: 'Tool sampler', minutes: 12, steps: ['Stack a few notes and apply Strumize with different timing values.', 'Apply Arpeggiate with up, down, and up-down directions.', 'Use Randomize to vary velocity only, keeping pitch fixed.'] },
        ],
        quiz: [
          { q: 'Strumize works by…', opts: ['Changing the tempo', 'Offsetting the start times of stacked notes', 'Adding reverb', 'Quantizing to the grid'], answer: 1, explain: 'It staggers note start times so a chord plays like a strum.' },
          { q: 'Before applying most Piano Roll tools you should…', opts: ['Switch to the Mixer', 'Select the target notes', 'Export the project', 'Increase velocity'], answer: 1, explain: 'Tools operate on the selection; with nothing selected they may affect all notes.' },
        ],
      },
    ],
  });

  COURSE.push({
    id: 3, title: 'Instruments & Sound Sources', icon: '🎛️', accent: '#a978ff',
    summary: 'Meet FL Studio’s stock instruments and learn how to load presets, layer sounds, and route instruments.',
    lessons: [
      {
        id: '3.1', title: 'Stock Instruments Tour: FLEX, 3xOSC & Sampler', minutes: 30,
        objectives: ['Know what each stock instrument is for', 'Load and browse presets', 'Pick the right tool for a job'],
        content: [
          { t: 'p', x: 'FL Studio ships with capable instruments. You do not need third-party plugins to learn — and learning the stock tools deeply beats owning hundreds you never master.' },
          { t: 'h', x: 'FLEX — the preset workhorse' },
          { t: 'p', x: '<strong>FLEX</strong> is a preset-based synth/rompler. You download free expansion packs and browse ready-made sounds, then shape them with a small set of macro controls. It is the fastest way to get a usable sound and a great place to start.' },
          { t: 'h', x: '3xOSC — learn synthesis cheaply' },
          { t: 'p', x: '<strong>3xOSC</strong> is three simple oscillators. It is light on CPU and perfect for learning subtractive synthesis fundamentals: oscillator shapes, detune, and then shaping with the channel’s envelope/filter.' },
          { t: 'h', x: 'Sampler / Audio channel' },
          { t: 'p', x: 'The native <strong>Sampler</strong> channel plays back any audio file with control over pitch, looping, and the precomputed effects (reverb, EQ, etc.) in its channel settings. Most one-shots and loops live here.' },
          { t: 'callout', k: 'tip', title: 'Presets are a starting point', x: 'Right-click a plugin’s preset name to browse. Load a preset, then tweak — learning happens when you change things and listen.' },
          { t: 'callout', k: 'freedom', title: 'Your sound palette', x: 'Which instrument and which preset you choose is a creative decision. This lesson only shows what each tool can do.' },
        ],
        videos: {
          beginner: { kind: 'search', q: 'FL Studio FLEX tutorial for beginners', label: 'Getting started with FLEX' },
          intermediate: { kind: 'search', q: 'FL Studio 3xOSC synthesis basics tutorial', label: 'Subtractive synthesis with 3xOSC' },
          advanced: { kind: 'search', q: 'FL Studio sampler channel settings precomputed effects', label: 'Sampler channel deep dive' },
        },
        flashcards: [
          { front: 'What kind of instrument is FLEX?', back: 'A preset-based synth/rompler driven by downloadable packs and a few macro controls — fast, usable sounds.' },
          { front: 'Why learn 3xOSC?', back: 'It’s a simple, light 3-oscillator synth — ideal for learning subtractive synthesis fundamentals.' },
          { front: 'What does the Sampler channel do?', back: 'Plays back any audio file with pitch/loop control plus channel-level precomputed effects.' },
          { front: 'How do you browse a plugin’s presets?', back: 'Right-click the preset name (or use the preset arrows) at the top of the plugin.' },
        ],
        drills: [
          { title: 'Three sounds, three tools', minutes: 10, steps: ['Load a FLEX preset and tweak two macros.', 'Build a basic 3xOSC patch by detuning oscillators.', 'Drop a one-shot into a Sampler channel and change its pitch.'] },
        ],
        quiz: [
          { q: 'Which stock instrument is best for quickly browsing ready-made presets?', opts: ['3xOSC', 'FLEX', 'Edison', 'Gross Beat'], answer: 1, explain: 'FLEX is preset-based with expansion packs and macros — the fastest path to a usable sound.' },
          { q: 'You want to learn how synthesis works from the ground up. Best tool?', opts: ['FLEX', '3xOSC', 'Maximus', 'Vocodex'], answer: 1, explain: '3xOSC’s simplicity makes synthesis fundamentals easy to learn and light on CPU.' },
        ],
      },
      {
        id: '3.2', title: 'Synthesis Powerhouses: Sytrus & Harmor', minutes: 35,
        objectives: ['Understand what Sytrus and Harmor do', 'Navigate their preset systems', 'Know when to reach for each'],
        content: [
          { t: 'p', x: 'Two of FL Studio’s deepest synths. You do not need to master every parameter today — the goal is to understand what they are and how to use their presets confidently.' },
          { t: 'h', x: 'Sytrus — FM + subtractive hybrid' },
          { t: 'p', x: '<strong>Sytrus</strong> combines FM (frequency modulation), ring modulation, and subtractive synthesis with built-in effects. FM excels at metallic, bell, electric-piano, and evolving tones that are hard to get from simple oscillators. Start from presets and adjust the macro-like controls and envelopes.' },
          { t: 'h', x: 'Harmor — additive resynthesis' },
          { t: 'p', x: '<strong>Harmor</strong> is an additive/resynthesis monster: it can analyze an image or audio file into partials and let you manipulate them — pitch, formants, blur, and filtering in ways normal synths cannot. It is CPU-heavy but extraordinarily flexible.' },
          { t: 'signal', x: ['Preset', 'Tweak envelopes/filters', 'Built-in FX', 'Route to Mixer'] },
          { t: 'callout', k: 'warn', title: 'Mind the CPU', x: 'Harmor (and dense Sytrus patches) can be heavy. Freeze/render finished parts to audio if your CPU meter climbs.' },
          { t: 'callout', k: 'tip', title: 'Presets teach', x: 'Open a preset you like, then change ONE section at a time (oscillator, envelope, filter) to hear what it does. Reverse-engineering presets is the fastest way to learn deep synths.' },
        ],
        videos: {
          beginner: { kind: 'search', q: 'FL Studio Sytrus tutorial for beginners', label: 'Sytrus introduction' },
          intermediate: { kind: 'search', q: 'FL Studio Harmor tutorial sound design', label: 'Harmor sound design basics' },
          advanced: { kind: 'search', q: 'FL Studio Sytrus FM synthesis from scratch', label: 'FM synthesis in Sytrus' },
        },
        flashcards: [
          { front: 'What synthesis types does Sytrus combine?', back: 'FM, ring modulation, and subtractive synthesis, plus built-in effects.' },
          { front: 'What is Harmor good at?', back: 'Additive/resynthesis — manipulating partials, formants, and even resynthesizing audio/images. Very flexible, CPU-heavy.' },
          { front: 'Fastest way to learn a deep synth?', back: 'Open a preset and change one section at a time, listening to each change.' },
          { front: 'What should you do if these synths spike your CPU?', back: 'Freeze/render finished parts to audio so they no longer process live.' },
        ],
        drills: [
          { title: 'Preset autopsy', minutes: 12, steps: ['Open a Sytrus preset and mute/solo its operators to hear each.', 'Open a Harmor preset and move the timbre/blur controls.', 'Render one patch to audio to confirm CPU drops.'] },
        ],
        quiz: [
          { q: 'Sytrus is primarily known for which synthesis style?', opts: ['Pure sample playback', 'FM (frequency modulation) and hybrids', 'Granular only', 'Vocoding'], answer: 1, explain: 'Sytrus is an FM/subtractive hybrid with ring mod and built-in FX.' },
          { q: 'Harmor’s standout ability is…', opts: ['Lowest CPU usage', 'Additive resynthesis and partial manipulation', 'Recording audio', 'Mastering'], answer: 1, explain: 'Harmor works additively and can resynthesize audio/images for deep manipulation.' },
        ],
      },
      {
        id: '3.3', title: 'Layering & Instrument Routing', minutes: 30,
        objectives: ['Layer instruments for a fuller sound', 'Route instruments to mixer tracks', 'Use a Layer channel to play many at once'],
        content: [
          { t: 'p', x: '<strong>Layering</strong> means stacking multiple sounds so they combine into one richer sound. The skill is technical: getting layers in tune, in phase, and balanced — the creative choice of <em>what</em> to layer stays yours.' },
          { t: 'h', x: 'The Layer channel' },
          { t: 'p', x: 'FL’s <strong>Layer</strong> channel lets one set of notes drive several instrument channels at once. Add a Layer channel, select the children, and "Set children" — now playing the Layer plays them all.' },
          { t: 'steps', x: ['Add the instruments you want to stack.', 'Add a Layer channel and select the instrument channels.', 'In the Layer settings, click "Set children".', 'Play the Layer channel — all children sound together.'] },
          { t: 'h', x: 'Routing instruments to the Mixer' },
          { t: 'p', x: 'Route each instrument (or the layered group) to mixer tracks so you can process them. For a layered stack, you might route all layers to one mixer track to EQ them as a unit, or separate tracks for individual control.' },
          { t: 'callout', k: 'tip', title: 'Tune and phase', x: 'When layering, check that octaves/tuning line up and listen in mono for phase cancellation (a thinner sound when combined means phase issues).' },
        ],
        videos: {
          beginner: { kind: 'search', q: 'FL Studio layer channel tutorial', label: 'Using the Layer channel' },
          intermediate: { kind: 'search', q: 'FL Studio layering sounds technique', label: 'Layering technique' },
          advanced: { kind: 'search', q: 'FL Studio instrument routing mixer groups', label: 'Advanced instrument routing' },
        },
        flashcards: [
          { front: 'What does the Layer channel do?', back: 'Lets one set of notes trigger several instrument channels at once (set them as "children").' },
          { front: 'Why check layered sounds in mono?', back: 'To catch phase cancellation — if the combined sound thins out, layers are fighting in phase.' },
          { front: 'Why route layers to one mixer track?', back: 'So you can EQ/process the whole stack as a single, unified sound.' },
          { front: 'What is the technical goal of layering?', back: 'Getting layers in tune, in phase, and balanced so they combine into one richer sound.' },
        ],
        drills: [
          { title: 'Build a layer', minutes: 12, steps: ['Stack two or three instrument channels.', 'Set them as children of a Layer channel.', 'Route them to one mixer track and balance their relative levels.', 'Check the result in mono for phase issues.'] },
        ],
        quiz: [
          { q: 'A Layer channel is used to…', opts: ['Add reverb', 'Trigger several instrument channels from one set of notes', 'Master a track', 'Record audio'], answer: 1, explain: 'It plays multiple "child" instruments together from one Layer.' },
          { q: 'Your stacked layers sound thin together but fine alone. Likely cause?', opts: ['CPU overload', 'Phase cancellation', 'Wrong tempo', 'Missing samples'], answer: 1, explain: 'Layers out of phase cancel each other; check in mono and adjust timing/polarity.' },
        ],
      },
    ],
  });

  COURSE.push({
    id: 4, title: 'Audio & Sampling', icon: '🎚️', accent: '#43d19e',
    summary: 'Work with audio clips, stretch and pitch, slice samples, and edit recordings in Edison.',
    lessons: [
      {
        id: '4.1', title: 'Audio Clips & Time-Stretching', minutes: 30,
        objectives: ['Place and edit audio clips in the Playlist', 'Choose the right stretch mode', 'Pitch and time-stretch cleanly'],
        content: [
          { t: 'p', x: 'Drag any audio file into the Playlist and it becomes an <strong>audio clip</strong>. Audio clips carry their own properties — gain, pitch, and time-stretching — independent of the channel.' },
          { t: 'h', x: 'Time-stretching modes' },
          { t: 'p', x: 'Right-click a clip → it has a <strong>time-stretch / pitch</strong> section. The stretch <em>mode</em> matters: some modes preserve transients (great for drums), others preserve pitch/formants (great for melodic/vocal material). The wrong mode causes artifacts.' },
          { t: 'list', x: ['<strong>Resample</strong> — changes pitch with speed (tape-style), no formant preservation.', '<strong>Stretch / Pro modes</strong> — keep pitch while changing length (or vice versa) for clean tempo matching.', '<strong>Transient-aware modes</strong> — best for percussive material.'] },
          { t: 'h', x: 'Matching tempo' },
          { t: 'p', x: 'To fit a loop to your project tempo, set the clip’s original BPM and let FL stretch it, or use the stretch handle. Always listen for artifacts and switch modes if it sounds smeared or warbly.' },
          { t: 'callout', k: 'warn', title: 'Mode mismatch = artifacts', x: 'Robotic, warbly, or smeared audio after stretching usually means the wrong stretch mode for that material. Try a transient mode for drums, a pitch-preserving mode for vocals.' },
        ],
        videos: {
          beginner: { kind: 'search', q: 'FL Studio audio clips tutorial for beginners', label: 'Working with audio clips' },
          intermediate: { kind: 'search', q: 'FL Studio time stretching modes explained', label: 'Time-stretch modes explained' },
          advanced: { kind: 'search', q: 'FL Studio pitch shifting formant preservation', label: 'Pitch shifting & formants' },
        },
        flashcards: [
          { front: 'What properties does an audio clip carry independently?', back: 'Gain, pitch, and time-stretching settings.' },
          { front: 'Why does stretch mode matter?', back: 'Different modes preserve transients vs pitch/formants; the wrong one causes warbly/smeared artifacts.' },
          { front: 'Best stretch approach for drums?', back: 'A transient-aware mode that preserves the percussive hits.' },
          { front: 'What does Resample mode do?', back: 'Changes pitch together with speed (tape-style), without formant preservation.' },
        ],
        drills: [
          { title: 'Stretch & compare', minutes: 10, steps: ['Drop a loop into the Playlist.', 'Stretch it to a new tempo using two different modes.', 'A/B them and identify which mode has fewer artifacts for that material.'] },
        ],
        quiz: [
          { q: 'A stretched vocal sounds warbly. The most likely fix is to…', opts: ['Increase tempo', 'Choose a pitch/formant-preserving stretch mode', 'Add reverb', 'Re-route the mixer'], answer: 1, explain: 'Vocal material needs a pitch/formant-preserving mode; transient modes smear it.' },
          { q: 'Audio clips in the Playlist let you adjust…', opts: ['Only volume', 'Gain, pitch, and time-stretch per clip', 'Nothing — they are fixed', 'Only pan'], answer: 1, explain: 'Each clip has independent gain, pitch, and stretch settings.' },
        ],
      },
      {
        id: '4.2', title: 'Edison: Recording & Editing Audio', minutes: 30,
        objectives: ['Use Edison to record and edit', 'Trim, normalize, and clean clips', 'Send edits back to the Playlist'],
        content: [
          { t: 'p', x: '<strong>Edison</strong> is FL Studio’s built-in audio recorder/editor that lives in a mixer slot. It is where you capture audio and perform surgical edits — trimming, fades, normalizing, noise removal, and more.' },
          { t: 'h', x: 'Recording into Edison' },
          { t: 'steps', x: ['Add Edison to the mixer track receiving your input.', 'Click Edison’s record button, then play your source/input.', 'Stop — the waveform appears in Edison.', 'Drag the waveform to the Playlist or use "Send to playlist as audio clip".'] },
          { t: 'h', x: 'Editing tools' },
          { t: 'list', x: ['<strong>Trim/crop</strong> silence and mistakes.', '<strong>Normalize</strong> to raise a quiet clip to a consistent peak.', '<strong>Fades</strong> to remove clicks at edges.', '<strong>Declick / noise tools</strong> to clean recordings.'] },
          { t: 'callout', k: 'tip', title: 'Edison is non-destructive to your project', x: 'Edits happen on Edison’s internal copy. Drag the finished result out — your original source files stay untouched.' },
        ],
        videos: {
          beginner: { kind: 'search', q: 'FL Studio Edison tutorial for beginners', label: 'Edison basics' },
          intermediate: { kind: 'search', q: 'FL Studio Edison editing trimming normalizing', label: 'Editing audio in Edison' },
          advanced: { kind: 'search', q: 'FL Studio Edison noise removal cleanup', label: 'Cleaning recordings in Edison' },
        },
        flashcards: [
          { front: 'What is Edison?', back: 'FL Studio’s built-in audio recorder/editor that lives in a mixer effect slot.' },
          { front: 'How do you get an Edison edit into your song?', back: 'Drag the waveform to the Playlist or "Send to playlist as audio clip".' },
          { front: 'What does Normalize do?', back: 'Raises a clip’s level so its peak hits a consistent target — useful for quiet recordings.' },
          { front: 'Why add fades to clip edges?', back: 'To remove clicks/pops that occur when a waveform is cut at a non-zero point.' },
        ],
        drills: [
          { title: 'Capture & clean', minutes: 12, steps: ['Record any sound into Edison.', 'Trim the silence, add edge fades, and normalize.', 'Send the result to the Playlist as an audio clip.'] },
        ],
        quiz: [
          { q: 'Edison is loaded where?', opts: ['In the Playlist', 'In a Mixer effect slot', 'In the Channel Rack steps', 'In the toolbar'], answer: 1, explain: 'Edison runs as an effect in a mixer track slot, capturing whatever reaches that track.' },
          { q: 'You hear a click at the start of an edited clip. The fix is to…', opts: ['Normalize', 'Add a short fade-in at the edit point', 'Change tempo', 'Add reverb'], answer: 1, explain: 'A tiny fade prevents the click caused by cutting at a non-zero sample.' },
        ],
      },
      {
        id: '4.3', title: 'Slicing & Sample Manipulation', minutes: 30,
        objectives: ['Slice loops with Slicex / Fruity Slicer', 'Trigger slices from the Piano Roll', 'Rearrange and manipulate samples'],
        content: [
          { t: 'p', x: 'Slicing chops a loop into individually playable pieces. <strong>Fruity Slicer</strong> and the deeper <strong>Slicex</strong> detect transients and map slices across the keyboard, so you can replay and rearrange a loop note by note.' },
          { t: 'h', x: 'How slicing works' },
          { t: 'steps', x: ['Load a loop into Slicex/Fruity Slicer.', 'Let it auto-detect slices (or set them manually).', 'Use "dump to piano roll" to get a MIDI map of the slices.', 'Rearrange the notes to rebuild the loop in any order.'] },
          { t: 'h', x: 'Manipulation ideas (techniques, not prescriptions)' },
          { t: 'list', x: ['Re-trigger slices for stutters and fills.', 'Reverse, pitch, or time-stretch individual slices.', 'Apply envelopes per slice for tighter or looser hits.'] },
          { t: 'callout', k: 'freedom', title: 'A technique, not a style', x: 'Slicing is a mechanical skill that works for any genre. What you do with the rearranged slices is your creative call.' },
          { t: 'callout', k: 'tip', title: 'Tighten timing first', x: 'Cleaner transient detection comes from loops that are already on-grid. Trim and align before slicing for accurate slices.' },
        ],
        videos: {
          beginner: { kind: 'search', q: 'FL Studio Fruity Slicer tutorial', label: 'Fruity Slicer basics' },
          intermediate: { kind: 'search', q: 'FL Studio Slicex tutorial chop loops', label: 'Chopping loops with Slicex' },
          advanced: { kind: 'search', q: 'FL Studio slice rearrange dump to piano roll', label: 'Rearranging slices in the Piano Roll' },
        },
        flashcards: [
          { front: 'What do Slicex and Fruity Slicer do?', back: 'Detect transients in a loop and map the slices across the keyboard for individual playback.' },
          { front: 'What does "dump to piano roll" give you?', back: 'A MIDI map of the slices so you can rearrange the loop note by note.' },
          { front: 'Why align/trim a loop before slicing?', back: 'On-grid loops give cleaner transient detection and more accurate slices.' },
          { front: 'Name two per-slice manipulations.', back: 'Reverse, pitch-shift, time-stretch, or apply envelopes to individual slices.' },
        ],
        drills: [
          { title: 'Chop & rebuild', minutes: 12, steps: ['Load a loop into Slicex and auto-slice it.', 'Dump the slices to the Piano Roll.', 'Rearrange the notes to make a new pattern from the same slices.'] },
        ],
        quiz: [
          { q: 'Slicex maps a loop’s slices…', opts: ['To mixer tracks', 'Across the keyboard so each slice is a playable note', 'To automation clips', 'To the master'], answer: 1, explain: 'Each detected slice becomes a playable key, enabling rearrangement.' },
          { q: 'For the most accurate auto-slicing, your loop should be…', opts: ['Very quiet', 'Aligned/trimmed to the grid', 'Heavily reverbed', 'In mono'], answer: 1, explain: 'Clean, on-grid loops produce more accurate transient detection.' },
        ],
      },
    ],
  });

  COURSE.push({
    id: 5, title: 'Recording Vocals', icon: '🎤', accent: '#ff5d6c',
    summary: 'Set up a clean recording chain, capture great takes, and comp and clean vocals professionally.',
    lessons: [
      {
        id: '5.1', title: 'The Recording Chain & Gain Staging', minutes: 35,
        objectives: ['Route an interface input into FL', 'Set healthy recording levels', 'Manage latency and monitoring'],
        content: [
          { t: 'p', x: 'Recording quality starts with the chain, not the plugin. Get the signal in cleanly and everything downstream is easier.' },
          { t: 'signal', x: ['Mic', 'Interface (preamp)', 'ASIO driver', 'Mixer input track', 'Recorded clip'] },
          { t: 'h', x: 'Routing the input' },
          { t: 'steps', x: ['Set your audio device to your interface’s ASIO driver (Options → Audio settings).', 'Select a Mixer track and set its input to the interface input your mic is on.', 'Arm the track for recording (the disk/arm button).', 'Choose to record audio into the Playlist or Edison.'] },
          { t: 'h', x: 'Gain staging the input' },
          { t: 'p', x: 'Set the gain on your <strong>interface</strong> (not in software) so the loudest parts peak healthily but never hit 0 dBFS. Aim for peaks around -12 to -6 dBFS — plenty of signal, plenty of headroom. Recording too hot risks clipping you can never undo.' },
          { t: 'h', x: 'Latency & monitoring' },
          { t: 'p', x: 'Lower the ASIO buffer size for less latency while recording (raise it later for mixing). If software monitoring still feels delayed, use your interface’s <strong>direct/hardware monitoring</strong> for zero-latency listening.' },
          { t: 'callout', k: 'warn', title: 'You can’t fix clipping later', x: 'A clipped recording is permanently distorted. Always leave headroom on the way in — quieter-but-clean beats louder-but-clipped.' },
        ],
        videos: {
          beginner: { kind: 'search', q: 'FL Studio how to record vocals setup beginner', label: 'Recording setup in FL Studio' },
          intermediate: { kind: 'search', q: 'FL Studio audio input routing record vocals mixer', label: 'Routing inputs & arming tracks' },
          advanced: { kind: 'search', q: 'FL Studio ASIO buffer latency monitoring vocals', label: 'Latency & monitoring setup' },
        },
        flashcards: [
          { front: 'Where should you set recording gain?', back: 'On the interface’s preamp — not in software — so peaks land around -12 to -6 dBFS.' },
          { front: 'Why leave headroom when recording?', back: 'Clipping (hitting 0 dBFS) is permanent distortion that can’t be fixed afterward.' },
          { front: 'How do you reduce recording latency?', back: 'Lower the ASIO buffer size (and/or use the interface’s direct hardware monitoring).' },
          { front: 'What driver type should you use for recording on Windows?', back: 'An ASIO driver (your interface’s, or FL ASIO/ASIO4ALL) for low latency.' },
        ],
        drills: [
          { title: 'Clean input setup', minutes: 12, steps: ['Select your ASIO driver and set the mixer track input.', 'Arm the track and set interface gain so peaks hit ~-9 dBFS.', 'Record a test phrase and confirm no clipping on the meter.'] },
        ],
        quiz: [
          { q: 'A healthy recording peak target is around…', opts: ['0 dBFS', '-12 to -6 dBFS', '+3 dBFS', '-40 dBFS'], answer: 1, explain: 'That range gives strong signal with safe headroom against clipping.' },
          { q: 'Recording feels laggy when monitoring through FL. Best fix?', opts: ['Add reverb', 'Lower the ASIO buffer or use direct hardware monitoring', 'Raise the tempo', 'Normalize the clip'], answer: 1, explain: 'Latency comes from buffering — reduce buffer size or monitor via the interface.' },
        ],
      },
      {
        id: '5.2', title: 'Mic Technique & Capturing Takes', minutes: 30,
        objectives: ['Apply consistent mic technique', 'Use a pop filter and distance well', 'Record multiple usable takes'],
        content: [
          { t: 'p', x: 'A consistent performance in front of the mic saves hours of editing. These are technical habits — the words, melody, and delivery are entirely the artist’s.' },
          { t: 'h', x: 'Distance & the proximity effect' },
          { t: 'p', x: 'Closer to the mic = more bass (the <strong>proximity effect</strong>) and more detail, but also more plosives and room for level swings. A hand-span distance with a <strong>pop filter</strong> is a reliable starting point. Keep distance consistent so levels stay even.' },
          { t: 'h', x: 'Plosives & sibilance at the source' },
          { t: 'list', x: ['Use a pop filter to tame "p"/"b" blasts.', 'Slightly off-axis positioning reduces harsh sibilance.', 'Consistent distance prevents wild level changes that complicate mixing.'] },
          { t: 'h', x: 'Capture multiple takes' },
          { t: 'p', x: 'Record several full takes. More material means more options when comping (next lesson). In FL, loop-record or simply record successive takes onto stacked Playlist tracks so you can compare them.' },
          { t: 'callout', k: 'tip', title: 'Record a few safety takes', x: 'Even when one take feels perfect, grab one or two more. Editing options are cheap to capture and expensive to recreate later.' },
        ],
        videos: {
          beginner: { kind: 'search', q: 'vocal mic technique pop filter distance beginner', label: 'Mic technique basics' },
          intermediate: { kind: 'search', q: 'FL Studio loop recording multiple vocal takes', label: 'Recording multiple takes' },
          advanced: { kind: 'search', q: 'proximity effect off axis mic positioning vocals', label: 'Proximity effect & positioning' },
        },
        flashcards: [
          { front: 'What is the proximity effect?', back: 'Increased bass response as you get closer to a directional mic.' },
          { front: 'How do you reduce plosives at the source?', back: 'Use a pop filter and keep consistent distance; slightly off-axis helps too.' },
          { front: 'Why keep a consistent mic distance?', back: 'It keeps levels even, simplifying editing and mixing.' },
          { front: 'Why record multiple takes?', back: 'More material gives more options when comping the best final performance.' },
        ],
        drills: [
          { title: 'Take stacking', minutes: 12, steps: ['Set a consistent mic distance with a pop filter.', 'Record three full takes onto separate Playlist tracks.', 'Listen back and note the strongest moments of each.'] },
        ],
        quiz: [
          { q: 'Getting very close to the mic increases…', opts: ['Treble only', 'Bass response (proximity effect)', 'Tempo', 'Latency'], answer: 1, explain: 'Directional mics boost low frequencies as the source gets closer.' },
          { q: 'The main reason to record several takes is…', opts: ['To use more CPU', 'To have options for comping the best final take', 'To increase loudness', 'To reduce file size'], answer: 1, explain: 'Comping assembles the best performance from multiple takes.' },
        ],
      },
      {
        id: '5.3', title: 'Comping & Cleaning Vocals', minutes: 35,
        objectives: ['Comp a final take from multiple recordings', 'Edit timing and remove noise/breaths', 'Apply a basic clean-up chain'],
        content: [
          { t: 'p', x: 'Editing turns good takes into a polished performance. This is craft, not creativity — you are realizing the artist’s intent, not changing it.' },
          { t: 'h', x: 'Comping' },
          { t: 'p', x: '<strong>Comping</strong> = building one best take from many. Slice your takes into phrases, audition each, and keep the strongest. Cut on silences/breaths and crossfade edits so transitions are seamless.' },
          { t: 'steps', x: ['Line up your takes on separate Playlist tracks.', 'Slice each into phrases.', 'Mute/keep the best phrase from each section.', 'Crossfade clip edges so cuts are inaudible.'] },
          { t: 'h', x: 'Cleaning the recording' },
          { t: 'list', x: ['Remove or lower distracting breaths (don’t delete all — some breaths feel natural).', 'Cut background noise in gaps (or use a noise tool/gate).', 'Fix obvious timing slips by nudging phrases.', 'Tame harsh "s" sounds with a <strong>de-esser</strong>.'] },
          { t: 'callout', k: 'warn', title: 'Edit in service of the take', x: 'Over-editing (deleting every breath, hyper-quantizing) can suck the life out of a vocal. Clean what distracts; keep what feels human.' },
          { t: 'callout', k: 'freedom', title: 'You polish, you don’t rewrite', x: 'These tools fix technical issues. The phrasing, emotion, and artistic choices remain the performer’s.' },
        ],
        videos: {
          beginner: { kind: 'search', q: 'FL Studio vocal comping tutorial', label: 'Comping vocals' },
          intermediate: { kind: 'search', q: 'FL Studio clean vocals remove breaths noise', label: 'Cleaning & editing vocals' },
          advanced: { kind: 'search', q: 'FL Studio de-esser vocal editing workflow', label: 'De-essing & edit workflow' },
        },
        flashcards: [
          { front: 'What is comping?', back: 'Assembling one best final take from the strongest phrases of multiple recordings.' },
          { front: 'Why crossfade vocal edit points?', back: 'To make cuts between phrases seamless and avoid clicks/abrupt jumps.' },
          { front: 'What does a de-esser fix?', back: 'Harsh sibilant "s"/"sh" sounds (~4–9 kHz) without dulling the whole vocal.' },
          { front: 'Why not delete every breath?', back: 'Some breaths sound natural; removing all of them can make a vocal feel robotic.' },
        ],
        drills: [
          { title: 'Comp a verse', minutes: 15, steps: ['Slice three takes into phrases.', 'Pick the best phrase per section and crossfade the joins.', 'Remove one distracting breath and add a de-esser to tame sibilance.'] },
        ],
        quiz: [
          { q: 'Crossfading between comped phrases prevents…', opts: ['Clipping', 'Audible clicks/abrupt transitions at edits', 'High CPU', 'Latency'], answer: 1, explain: 'Crossfades smooth the join so edits are inaudible.' },
          { q: 'A vocal has harsh "sss" sounds. The right tool is a…', opts: ['Reverb', 'De-esser', 'Limiter', 'Chorus'], answer: 1, explain: 'A de-esser is a frequency-specific compressor that tames sibilance.' },
        ],
      },
    ],
  });

  COURSE.push({
    id: 6, title: 'EQ Mastery', icon: '📊', accent: '#ffce4f',
    summary: 'Learn what frequencies do, how to hear them, and how to shape any sound with Parametric EQ 2.',
    lessons: [
      {
        id: '6.1', title: 'Hearing Frequencies & Parametric EQ 2', minutes: 35,
        objectives: ['Map the frequency spectrum to what you hear', 'Operate Parametric EQ 2 confidently', 'Use bands, Q, and filters'],
        content: [
          { t: 'p', x: 'EQ (equalization) adjusts the level of specific frequency ranges. To use it well you first need to <strong>hear</strong> frequencies — to connect a number in Hz to a sensation in sound.' },
          { t: 'freq' },
          { t: 'h', x: 'What the bands feel like' },
          { t: 'list', x: ['<strong>Sub (20–60 Hz):</strong> felt in the chest; too much = boom and wasted headroom.', '<strong>Bass (60–250 Hz):</strong> weight and power.', '<strong>Low-mid (250–500 Hz):</strong> warmth — but the home of "mud".', '<strong>Mid (500 Hz–2 kHz):</strong> body and tone; ears are most sensitive here.', '<strong>High-mid (2–5 kHz):</strong> presence and attack; too much = harsh/fatiguing.', '<strong>Highs/Air (5 kHz+):</strong> clarity and sparkle.'] },
          { t: 'h', x: 'Parametric EQ 2 controls' },
          { t: 'p', x: 'Each <strong>band</strong> has three controls: <strong>Frequency</strong> (where), <strong>Gain</strong> (boost/cut), and <strong>Q</strong> (how wide). High Q = narrow/surgical; low Q = broad/musical. The plugin also offers shelves and high-pass/low-pass filters, plus a real-time spectrum analyzer.' },
          { t: 'callout', k: 'tip', title: 'Sweep to find it', x: 'To locate a problem frequency: make a narrow boost (high Q), sweep it across the spectrum until the problem jumps out, then turn that band into a cut.' },
          { t: 'callout', k: 'freedom', title: 'EQ serves the sound you chose', x: 'EQ shapes tone — it never dictates what sound or genre you should make. You decide the target; EQ helps you reach it.' },
        ],
        videos: {
          beginner: { kind: 'search', q: 'FL Studio Parametric EQ 2 tutorial beginner', label: 'Parametric EQ 2 walkthrough' },
          intermediate: { kind: 'search', q: 'how to hear frequencies ear training EQ', label: 'Frequency ear training' },
          advanced: { kind: 'search', q: 'EQ Q bandwidth shelves filters explained', label: 'Q, shelves & filters in depth' },
        },
        flashcards: [
          { front: 'What three controls does each EQ band have?', back: 'Frequency (where), Gain (boost/cut), and Q (bandwidth/width).' },
          { front: 'What does high Q vs low Q mean?', back: 'High Q = narrow/surgical band; low Q = wide/musical band.' },
          { front: 'How do you find a problem frequency?', back: 'Make a narrow boost, sweep it until the problem stands out, then cut there.' },
          { front: 'Which range is "mud"?', back: 'Roughly 250–500 Hz (low-mids) — excess here makes sounds thick/unclear.' },
          { front: 'Which range adds "air"?', back: 'Very high frequencies, ~8 kHz and up.' },
        ],
        drills: [
          { title: 'Sweep & identify', minutes: 12, steps: ['Put Parametric EQ 2 on a sound.', 'Make a narrow high-Q boost and sweep it across the spectrum.', 'Name aloud what each region sounds like (boom, mud, presence, air).'] },
        ],
        quiz: [
          { q: 'A narrow, surgical EQ band has a…', opts: ['Low Q', 'High Q', 'High gain', 'Low frequency'], answer: 1, explain: 'Q sets bandwidth — high Q = narrow, low Q = wide.' },
          { q: 'To hunt down a resonant problem frequency you should…', opts: ['Boost narrowly and sweep, then cut it', 'Boost everything', 'Lower the tempo', 'Add reverb'], answer: 0, explain: 'A narrow boost-and-sweep exposes the offending frequency so you can cut it.' },
          { q: '"Mud" typically lives around…', opts: ['20–40 Hz', '250–500 Hz', '5–8 kHz', '15 kHz'], answer: 1, explain: 'Excess low-mid energy (250–500 Hz) is the usual source of mud.' },
        ],
      },
      {
        id: '6.2', title: 'Fixing Problems: Mud, Harshness & Boxiness', minutes: 30,
        objectives: ['Diagnose common tonal problems', 'Apply subtractive EQ', 'Know when the source, not EQ, is the issue'],
        content: [
          { t: 'p', x: 'Most EQ work is <strong>subtractive</strong> — removing what is wrong rather than boosting what is missing. Cuts tend to sound more natural and use less headroom than big boosts.' },
          { t: 'h', x: 'Common problems and where they live' },
          { t: 'list', x: ['<strong>Mud:</strong> ~200–500 Hz. Gentle cut for clarity.', '<strong>Boxiness:</strong> ~300–700 Hz; that "cupped hands" tone.', '<strong>Harshness:</strong> ~2–5 kHz; fatiguing edge.', '<strong>Sibilance/harsh highs:</strong> ~5–9 kHz (often better handled with a de-esser).', '<strong>Rumble:</strong> sub-bass on non-bass tracks — high-pass it out.'] },
          { t: 'h', x: 'The high-pass habit' },
          { t: 'p', x: 'High-passing non-bass elements (vocals, guitars, hats) below ~80–120 Hz removes inaudible rumble and frees headroom, instantly cleaning up a mix’s low end.' },
          { t: 'callout', k: 'warn', title: 'EQ can’t fix a bad source', x: 'If you are cutting/boosting more than ~6 dB everywhere, the recording, sound choice, or arrangement is the real problem. Fix it upstream when you can.' },
        ],
        videos: {
          beginner: { kind: 'search', q: 'subtractive EQ remove mud tutorial', label: 'Subtractive EQ basics' },
          intermediate: { kind: 'search', q: 'FL Studio high pass filter clean low end mix', label: 'High-passing for a clean low end' },
          advanced: { kind: 'search', q: 'fix harshness boxiness EQ mixing', label: 'Fixing harshness & boxiness' },
        },
        flashcards: [
          { front: 'Why prefer subtractive EQ (cuts)?', back: 'Cuts sound more natural and use less headroom than large boosts.' },
          { front: 'Where is "boxiness"?', back: 'Around 300–700 Hz — a cupped-hands tone.' },
          { front: 'What does high-passing non-bass tracks achieve?', back: 'Removes inaudible sub rumble, cleaning the low end and freeing headroom.' },
          { front: 'Sign that EQ isn’t the right fix?', back: 'If you’re making big (>~6 dB) moves everywhere, the source/arrangement is the real issue.' },
        ],
        drills: [
          { title: 'Clean-up pass', minutes: 12, steps: ['High-pass a vocal/instrument below ~100 Hz.', 'Sweep and cut any mud around 200–500 Hz.', 'Bypass to A/B and confirm it sounds clearer, not thinner.'] },
        ],
        quiz: [
          { q: 'Subtractive EQ means…', opts: ['Only boosting', 'Removing problem frequencies rather than boosting', 'Turning everything down', 'Adding reverb'], answer: 1, explain: 'Cutting problems is cleaner and more natural than big boosts.' },
          { q: 'A clean low end on a vocal usually starts with…', opts: ['A high boost', 'A high-pass filter below ~80–120 Hz', 'Heavy compression', 'A chorus'], answer: 1, explain: 'High-passing removes sub rumble that wastes headroom and adds mud.' },
        ],
      },
      {
        id: '6.3', title: 'EQ for Vocals & Instruments', minutes: 30,
        objectives: ['Apply a vocal EQ approach', 'Carve space so parts coexist', 'Add presence and air tastefully'],
        content: [
          { t: 'p', x: 'EQ in a mix is about <strong>fit</strong>: making each element clear on its own and out of the way of others. Soloed-perfect and mix-perfect are different goals — always check in the full mix.' },
          { t: 'h', x: 'A vocal EQ approach (by ear, not recipe)' },
          { t: 'list', x: ['High-pass out rumble.', 'Cut mud (200–500 Hz) if it sounds thick.', 'Tame harshness/sibilance (2–9 kHz) as needed.', 'Add gentle presence (2–5 kHz) for intelligibility and/or air (10 kHz+) for openness.'] },
          { t: 'h', x: 'Carving space (fighting masking)' },
          { t: 'p', x: 'When two sounds occupy the same range, the louder hides the other — <strong>masking</strong>. Make a small dip in one element where the other’s core lives so both are heard. This is frequency real-estate management.' },
          { t: 'callout', k: 'tip', title: 'Complementary EQ', x: 'If a vocal and a synth fight at 3 kHz, dip the synth there and let the vocal own it. Trade frequency territory between parts.' },
          { t: 'callout', k: 'freedom', title: 'Fit, not formula', x: 'There’s no universal "correct" vocal curve. EQ choices depend on your sound and your mix — judge by ear.' },
        ],
        videos: {
          beginner: { kind: 'search', q: 'FL Studio vocal EQ tutorial', label: 'EQ for vocals' },
          intermediate: { kind: 'search', q: 'EQ carving masking instruments mixing', label: 'Carving space & masking' },
          advanced: { kind: 'search', q: 'complementary EQ frequency slotting mix', label: 'Complementary EQ technique' },
        },
        flashcards: [
          { front: 'What is masking?', back: 'When two sounds share a frequency range and the louder one hides the other.' },
          { front: 'How do you fight masking with EQ?', back: 'Dip one element where the other’s core lives — trade frequency territory.' },
          { front: 'Why check EQ in the full mix, not soloed?', back: 'Soloed-perfect ≠ mix-perfect; EQ is about how parts fit together.' },
          { front: 'Where do you add presence vs air?', back: 'Presence ~2–5 kHz (intelligibility); air ~10 kHz+ (openness).' },
        ],
        drills: [
          { title: 'Make two parts coexist', minutes: 12, steps: ['Pick two sounds that mask each other.', 'Identify their shared range.', 'Dip one and confirm both are now clearly audible together.'] },
        ],
        quiz: [
          { q: 'Two parts clash and one disappears. This is…', opts: ['Clipping', 'Masking', 'Latency', 'Dithering'], answer: 1, explain: 'Overlapping frequencies cause masking; carve space to fix it.' },
          { q: 'EQ for a mix should be judged…', opts: ['Only soloed', 'In the context of the full mix', 'By the meter only', 'By preset name'], answer: 1, explain: 'Elements must fit together, so judge EQ in the full mix.' },
        ],
      },
    ],
  });

  COURSE.push({
    id: 7, title: 'Compression Mastery', icon: '🔧', accent: '#5aa9ff',
    summary: 'Understand threshold, ratio, attack, release, and makeup — plus parallel compression and when NOT to compress.',
    lessons: [
      {
        id: '7.1', title: 'How Compression Works', minutes: 35,
        objectives: ['Define threshold, ratio, attack, release, makeup', 'Read gain reduction', 'Set a basic compressor'],
        content: [
          { t: 'p', x: 'A compressor automatically reduces the level of audio above a set point, shrinking the gap between loud and quiet (the dynamic range). Then you add makeup gain to restore overall level.' },
          { t: 'knobs', title: 'The five core controls', x: [{ label: 'Threshold', deg: 150 }, { label: 'Ratio', deg: 200 }, { label: 'Attack', deg: 90 }, { label: 'Release', deg: 230 }, { label: 'Makeup', deg: 120 }] },
          { t: 'list', x: ['<strong>Threshold:</strong> the level above which compression starts.', '<strong>Ratio:</strong> how hard it compresses (4:1 = 4 dB over becomes 1 dB).', '<strong>Attack:</strong> how fast it clamps after crossing threshold.', '<strong>Release:</strong> how fast it lets go once below threshold.', '<strong>Makeup gain:</strong> output boost to compensate for the level lost.'] },
          { t: 'h', x: 'Attack & release shape feel' },
          { t: 'p', x: 'Fast attack catches transients (can sound controlled or dull); slow attack lets the initial hit through (more punch). Fast release can add energy or "pumping"; slow release is smoother. Watch the <strong>gain reduction meter</strong> — aim for a few dB of reduction on peaks as a sensible start.' },
          { t: 'callout', k: 'tip', title: 'Fruity Limiter does both', x: 'FL’s Fruity Limiter has a COMP mode that works as a compressor with all these controls — and it’s also your go-to limiter later.' },
        ],
        videos: {
          beginner: { kind: 'search', q: 'compression explained threshold ratio attack release beginner', label: 'Compression fundamentals' },
          intermediate: { kind: 'search', q: 'FL Studio Fruity Limiter compressor mode tutorial', label: 'Compressing in Fruity Limiter' },
          advanced: { kind: 'search', q: 'attack release settings transients punch compression', label: 'Attack/release for punch' },
        },
        flashcards: [
          { front: 'What does Threshold set?', back: 'The level above which the compressor begins reducing gain.' },
          { front: 'What does a 4:1 ratio mean?', back: 'For every 4 dB above threshold, only 1 dB comes out.' },
          { front: 'What does a fast attack do?', back: 'Clamps transients quickly — more control, can sound duller; slow attack keeps punch.' },
          { front: 'What is makeup gain for?', back: 'To restore overall level after compression has reduced the peaks.' },
          { front: 'What does the gain reduction meter show?', back: 'How many dB the compressor is currently turning the signal down.' },
        ],
        drills: [
          { title: 'Feel the controls', minutes: 12, steps: ['On a dynamic sound, set ~4:1 ratio and lower threshold for a few dB of reduction.', 'Sweep attack from fast to slow and listen to punch change.', 'Sweep release and find a setting that breathes with the material.', 'Add makeup gain to match bypassed loudness.'] },
        ],
        quiz: [
          { q: 'Ratio controls…', opts: ['When compression starts', 'How hard the signal is compressed above threshold', 'Output level', 'How fast it releases'], answer: 1, explain: 'Ratio is the amount of reduction applied above the threshold.' },
          { q: 'You want to keep a drum’s initial punch. You should use a…', opts: ['Very fast attack', 'Slower attack so the transient passes', 'Higher threshold only', 'Chorus'], answer: 1, explain: 'A slower attack lets the transient through before compression clamps down.' },
          { q: 'Makeup gain is used to…', opts: ['Lower the threshold', 'Restore overall level lost to compression', 'Add reverb', 'Change tempo'], answer: 1, explain: 'Compression lowers peaks; makeup gain brings the level back up.' },
        ],
      },
      {
        id: '7.2', title: 'Compressing Vocals & Drums', minutes: 30,
        objectives: ['Apply compression approaches to vocals', 'Control drum dynamics', 'Use gain reduction tastefully'],
        content: [
          { t: 'p', x: 'Different material wants different settings. These are approaches and starting points — your ears and the song decide the final values.' },
          { t: 'h', x: 'Vocals: consistency' },
          { t: 'p', x: 'Vocals often swing widely in level. A moderate ratio (e.g. 2:1–4:1) with enough threshold for a few dB of reduction evens them out so every word sits in the mix. Medium attack keeps consonant clarity; release set to recover between phrases. Some engineers chain two light compressors rather than one heavy one.' },
          { t: 'h', x: 'Drums: punch & glue' },
          { t: 'p', x: 'On individual drums, attack/release shape transient punch. On a drum <strong>bus</strong>, gentle compression "glues" the kit together so it moves as one. Watch that fast release doesn’t cause unwanted pumping unless you want that effect.' },
          { t: 'callout', k: 'tip', title: 'Two stages beat one slam', x: 'Reducing 3 dB twice usually sounds more natural than reducing 6 dB at once — gentler stages preserve transients and feel.' },
          { t: 'callout', k: 'warn', title: 'Listen at matched loudness', x: 'Compression makes things louder, and louder usually sounds "better". Use makeup gain to match bypass level so you judge the compression, not just the volume.' },
        ],
        videos: {
          beginner: { kind: 'search', q: 'FL Studio vocal compression tutorial', label: 'Compressing vocals' },
          intermediate: { kind: 'search', q: 'FL Studio drum bus compression glue', label: 'Drum bus compression' },
          advanced: { kind: 'search', q: 'serial compression vocals two compressors', label: 'Serial (two-stage) compression' },
        },
        flashcards: [
          { front: 'Why compress vocals?', back: 'To even out wide level swings so every word sits consistently in the mix.' },
          { front: 'What does bus compression do for drums?', back: 'Gently glues the kit so it moves together as one cohesive element.' },
          { front: 'Why match loudness when A/B-ing compression?', back: 'Louder sounds "better"; matching level lets you judge the compression itself.' },
          { front: 'Why use two light compressors instead of one heavy one?', back: 'Two gentle stages sound more natural and preserve more transient/feel.' },
        ],
        drills: [
          { title: 'Even out a vocal', minutes: 12, steps: ['Compress a vocal for ~3–5 dB reduction on peaks.', 'Match makeup gain to bypass level and A/B.', 'Confirm quiet words are now more present without obvious squashing.'] },
        ],
        quiz: [
          { q: 'Gentle compression on a drum bus is used to…', opts: ['Add air', 'Glue the kit so it moves as one', 'Tune the drums', 'Remove sibilance'], answer: 1, explain: 'Bus compression cohesively binds the drum group together.' },
          { q: 'When comparing compressed vs bypassed, you should…', opts: ['Make compressed much louder', 'Match loudness so you judge compression, not volume', 'Mute the track', 'Change tempo'], answer: 1, explain: 'Matched loudness prevents the louder-sounds-better bias.' },
        ],
      },
      {
        id: '7.3', title: 'Parallel Compression & When NOT to Compress', minutes: 30,
        objectives: ['Set up parallel compression', 'Recognize when compression hurts', 'Make conscious dynamics decisions'],
        content: [
          { t: 'p', x: 'Compression is a tool for control and density — not a default to slap on everything. Knowing when to leave dynamics alone is as important as knowing how to compress.' },
          { t: 'h', x: 'Parallel compression' },
          { t: 'p', x: '<strong>Parallel (New York) compression</strong> blends a heavily compressed copy underneath the dry signal. You keep the natural transients of the dry track and add the density/power of the squashed copy. Set it up with a send to a compressed bus, then blend to taste.' },
          { t: 'steps', x: ['Send the source to a new mixer track.', 'Compress that track heavily (high ratio, several dB reduction).', 'Blend it under the dry signal with the send/track fader.', 'Dial back until it adds body without obvious pumping.'] },
          { t: 'h', x: 'When NOT to compress' },
          { t: 'list', x: ['The source is already consistent and sounds right.', 'The dynamics ARE the point (delicate or dramatic performances).', 'You can’t hear it helping — then it probably isn’t.', 'You’re reaching for it out of habit rather than a specific problem.'] },
          { t: 'callout', k: 'freedom', title: 'Dynamics are expression', x: 'Sometimes the quiet-to-loud journey is the art. Compress to serve the music’s intent — not because a tutorial said to put a compressor on every channel.' },
        ],
        videos: {
          beginner: { kind: 'search', q: 'parallel compression explained beginner', label: 'Parallel compression explained' },
          intermediate: { kind: 'search', q: 'FL Studio parallel compression send setup', label: 'Parallel comp in FL Studio' },
          advanced: { kind: 'search', q: 'when not to use compression mixing', label: 'When NOT to compress' },
        },
        flashcards: [
          { front: 'What is parallel compression?', back: 'Blending a heavily compressed copy under the dry signal for density without losing dry transients.' },
          { front: 'How do you set up parallel compression in FL?', back: 'Send the source to a bus, compress that bus heavily, and blend it under the dry track.' },
          { front: 'Name a case where you should NOT compress.', back: 'When the source is already consistent, or when the dynamics themselves are the artistic point.' },
          { front: 'Good test for whether compression helps?', back: 'At matched loudness, if you can’t hear it improving the sound, you probably don’t need it.' },
        ],
        drills: [
          { title: 'Parallel blend', minutes: 12, steps: ['Send a drum or vocal to a bus and compress it hard.', 'Blend it under the dry track.', 'Find the point where it adds body but stays natural.'] },
        ],
        quiz: [
          { q: 'Parallel compression lets you keep…', opts: ['Lower CPU', 'The dry signal’s natural transients while adding density', 'A louder master only', 'More reverb'], answer: 1, explain: 'Blending dry + heavily compressed retains transients and adds power.' },
          { q: 'Which is a valid reason to NOT compress?', opts: ['The performance’s dynamics are the point', 'You own a compressor', 'It’s track number 3', 'The tempo is fast'], answer: 0, explain: 'If dynamics are expressive/intentional, compressing can remove the art.' },
        ],
      },
    ],
  });

  COURSE.push({
    id: 8, title: 'Effects', icon: '✨', accent: '#a978ff',
    summary: 'Reverb, delay, modulation, distortion, saturation, and stereo width — why each exists, when to use it, and common mistakes.',
    lessons: [
      {
        id: '8.1', title: 'Reverb & Delay: Space and Time', minutes: 35,
        objectives: ['Use reverb to create depth', 'Use delay for rhythmic echoes', 'Set them up on sends'],
        content: [
          { t: 'p', x: 'Reverb and delay are time-based effects that place sounds in a space and add depth. They are most powerful (and CPU-efficient) when used on <strong>send</strong> tracks so multiple sources share one space.' },
          { t: 'h', x: 'Reverb' },
          { t: 'p', x: '<strong>Reverb</strong> simulates a room’s reflections. Key controls: <strong>decay/size</strong> (how long it rings), <strong>pre-delay</strong> (gap before the tail — separates the dry sound for clarity), and <strong>wet level</strong>. High-pass the reverb so low frequencies don’t muddy the mix.' },
          { t: 'h', x: 'Delay' },
          { t: 'p', x: '<strong>Delay</strong> repeats the signal. Sync it to tempo (e.g. 1/4, 1/8 dotted) for musical echoes, and use feedback for the number of repeats. Filtering the repeats keeps them from cluttering the mix.' },
          { t: 'callout', k: 'warn', title: 'Common mistakes', x: 'Too much reverb drowns a mix and pushes everything far away; reverb with full low-end gets muddy. Use pre-delay, high-pass the return, and keep the wet level lower than you think.' },
          { t: 'callout', k: 'tip', title: 'Send, don’t insert', x: 'Put one reverb on a send track and feed several sources to it. They share a coherent space and your CPU thanks you.' },
        ],
        videos: {
          beginner: { kind: 'search', q: 'FL Studio reverb tutorial beginner Fruity Reeverb', label: 'Reverb basics in FL Studio' },
          intermediate: { kind: 'search', q: 'FL Studio delay tempo sync Fruity Delay tutorial', label: 'Tempo-synced delay' },
          advanced: { kind: 'search', q: 'reverb send pre-delay high pass mixing depth', label: 'Depth with sends & pre-delay' },
        },
        flashcards: [
          { front: 'What does pre-delay do on a reverb?', back: 'Adds a gap before the tail, separating the dry sound from its space for clarity.' },
          { front: 'Why high-pass a reverb return?', back: 'To stop low frequencies in the tail from muddying the mix.' },
          { front: 'How do you make delay musical?', back: 'Sync it to tempo (1/4, 1/8 dotted, etc.) and control repeats with feedback.' },
          { front: 'Why use reverb/delay on sends?', back: 'Multiple sources share one coherent space and it saves CPU.' },
        ],
        drills: [
          { title: 'Build a space', minutes: 12, steps: ['Create a reverb send and high-pass it.', 'Feed two sources to it and set pre-delay for clarity.', 'Add a tempo-synced delay send and compare the sense of depth.'] },
        ],
        quiz: [
          { q: 'Pre-delay primarily improves…', opts: ['Loudness', 'Clarity by separating dry sound from the reverb tail', 'CPU usage', 'Tempo'], answer: 1, explain: 'The gap keeps the dry transient distinct from the wash of reverb.' },
          { q: 'The efficient way to use one reverb across many tracks is…', opts: ['Insert it on each track', 'Put it on a send and feed sources to it', 'Put it on the master only', 'Render each track'], answer: 1, explain: 'A send gives a shared space and saves CPU versus many inserts.' },
        ],
      },
      {
        id: '8.2', title: 'Modulation: Chorus, Flanger & Phaser', minutes: 30,
        objectives: ['Tell chorus, flanger, and phaser apart', 'Add width and movement', 'Avoid over-modulating'],
        content: [
          { t: 'p', x: 'Modulation effects add movement by mixing the signal with delayed/modulated copies of itself. They differ mainly in delay time and how they sweep.' },
          { t: 'list', x: ['<strong>Chorus:</strong> short, varying delays + slight detune → thicker, wider, "ensemble" feel.', '<strong>Flanger:</strong> very short swept delay → jet-plane "whoosh" via comb filtering.', '<strong>Phaser:</strong> swept phase notches → smoother, swirling movement.'] },
          { t: 'h', x: 'Where they help' },
          { t: 'p', x: 'Modulation can widen a mono sound, add motion to a static pad, or create rhythmic interest. Subtle amounts add life; extreme amounts become an obvious special effect.' },
          { t: 'callout', k: 'warn', title: 'Watch mono compatibility', x: 'Heavy modulation/widening can cause phase issues that collapse or thin out in mono. Check your mix in mono after adding these.' },
          { t: 'callout', k: 'freedom', title: 'Texture is your choice', x: 'Whether a sound should shimmer, swirl, or stay dry is an artistic decision. These tools just make the texture possible.' },
        ],
        videos: {
          beginner: { kind: 'search', q: 'chorus flanger phaser difference explained', label: 'Chorus vs flanger vs phaser' },
          intermediate: { kind: 'search', q: 'FL Studio Fruity Chorus Flanger tutorial', label: 'Modulation FX in FL Studio' },
          advanced: { kind: 'search', q: 'modulation effects mono compatibility phase', label: 'Modulation & mono compatibility' },
        },
        flashcards: [
          { front: 'What makes chorus sound thick/wide?', back: 'Short varying delays plus slight detune create an ensemble of copies.' },
          { front: 'What gives a flanger its "jet" sound?', back: 'A very short swept delay causing moving comb-filter notches.' },
          { front: 'How does a phaser differ from a flanger?', back: 'It sweeps phase notches for a smoother swirl rather than comb-filter whoosh.' },
          { front: 'What should you check after heavy modulation?', back: 'Mono compatibility — widening can cause phase cancellation in mono.' },
        ],
        drills: [
          { title: 'Three textures', minutes: 10, steps: ['Apply chorus, then flanger, then phaser to the same sound.', 'Describe each movement aloud.', 'Check each in mono for phase problems.'] },
        ],
        quiz: [
          { q: 'Which effect creates the classic "jet plane" whoosh?', opts: ['Chorus', 'Flanger', 'Reverb', 'Limiter'], answer: 1, explain: 'A flanger’s very short swept delay produces moving comb-filter notches.' },
          { q: 'A risk of heavy stereo modulation is…', opts: ['Lower latency', 'Phase issues that collapse in mono', 'Higher tempo', 'Less CPU'], answer: 1, explain: 'Widening can cause cancellation when summed to mono — always check.' },
        ],
      },
      {
        id: '8.3', title: 'Distortion, Saturation & Stereo Width', minutes: 30,
        objectives: ['Use saturation to add harmonics', 'Apply distortion intentionally', 'Widen without breaking mono'],
        content: [
          { t: 'p', x: 'Saturation and distortion add <strong>harmonics</strong> — new frequency content that can make a sound richer, louder-feeling, and easier to hear in a mix. They sit on a spectrum from subtle to aggressive.' },
          { t: 'h', x: 'Saturation vs distortion' },
          { t: 'p', x: '<strong>Saturation</strong> is gentle harmonic enhancement — warmth, density, "analog" glue. <strong>Distortion</strong> is heavier and more obvious. Both can help a thin sound cut through; a little saturation on many elements often beats one obviously distorted track.' },
          { t: 'h', x: 'Stereo width' },
          { t: 'p', x: 'Widening (e.g. Fruity Stereo Enhancer / Shaper mid-side tools) spreads a sound across the stereo field. Keep low frequencies (bass, kick) centered/mono for a solid foundation, and widen higher elements for space.' },
          { t: 'callout', k: 'warn', title: 'Keep the low end mono', x: 'Wide bass causes phase problems and weak, inconsistent low end on club/phone speakers. Center your sub and kick.' },
          { t: 'callout', k: 'tip', title: 'Harmonics = perceived loudness', x: 'Saturation adds upper harmonics your ear reads as "louder/brighter" without raising peak level — useful before you ever touch a limiter.' },
        ],
        videos: {
          beginner: { kind: 'search', q: 'saturation vs distortion explained music production', label: 'Saturation vs distortion' },
          intermediate: { kind: 'search', q: 'FL Studio stereo widening keep bass mono', label: 'Stereo widening (and mono bass)' },
          advanced: { kind: 'search', q: 'harmonic saturation mixing perceived loudness', label: 'Harmonics & perceived loudness' },
        },
        flashcards: [
          { front: 'What do saturation and distortion add?', back: 'Harmonics — new frequency content that adds richness and perceived loudness.' },
          { front: 'Difference between saturation and distortion?', back: 'Degree: saturation is subtle/warm; distortion is heavier and more obvious.' },
          { front: 'Why keep low frequencies mono?', back: 'Wide bass causes phase issues and weak, inconsistent low end on many systems.' },
          { front: 'How can saturation make something "louder" without more peak level?', back: 'Added upper harmonics read as brighter/louder to the ear without raising the peak.' },
        ],
        drills: [
          { title: 'Add harmonics', minutes: 10, steps: ['Add light saturation to a thin sound and A/B at matched level.', 'Widen a high element while keeping the bass centered.', 'Check the result in mono.'] },
        ],
        quiz: [
          { q: 'Saturation and distortion both work by adding…', opts: ['Reverb tails', 'Harmonics', 'Latency', 'Pre-delay'], answer: 1, explain: 'Both generate new harmonic content; they differ mainly in intensity.' },
          { q: 'For a solid low end you should keep bass/kick…', opts: ['Very wide', 'Centered/mono', 'Heavily phased', 'Maximally reverbed'], answer: 1, explain: 'Mono low end stays powerful and consistent across systems.' },
        ],
      },
    ],
  });

  COURSE.push({
    id: 9, title: 'Automation', icon: '📈', accent: '#43d19e',
    summary: 'Make your project move: automate volume, effects, and filters with automation clips.',
    lessons: [
      {
        id: '9.1', title: 'Automation Clip Fundamentals', minutes: 30,
        objectives: ['Create automation clips', 'Draw and edit control points', 'Shape curves with tension'],
        content: [
          { t: 'p', x: 'Automation records how a parameter changes over time. In FL Studio the main tool is the <strong>automation clip</strong> — a clip in the Playlist whose curve drives any linked control.' },
          { t: 'h', x: 'Creating one' },
          { t: 'p', x: 'Right-click almost any knob/slider → <strong>Create automation clip</strong>. A clip appears in the Playlist. Edit its points to set values across time. You can also right-click → Edit events for finer data.' },
          { t: 'steps', x: ['Right-click the target control → Create automation clip.', 'In the Playlist, add control points by clicking the line.', 'Drag points to set value (vertical) and time (horizontal).', 'Right-click between points to set curve type and drag the tension handle.'] },
          { t: 'h', x: 'Tension & curve shapes' },
          { t: 'p', x: 'The <strong>tension</strong> handle bends the line between points — linear, accelerating, or holding. This is how you make a sweep feel snappy or gradual.' },
          { t: 'callout', k: 'tip', title: 'Automate anything', x: 'If a control can be turned, it can be automated — volume, pan, EQ frequency, reverb wet, plugin macros. This is where a static beat becomes a dynamic arrangement.' },
        ],
        videos: {
          beginner: { kind: 'search', q: 'FL Studio automation clips tutorial for beginners', label: 'Automation clips basics' },
          intermediate: { kind: 'search', q: 'FL Studio automation tension curves editing', label: 'Tension & curve editing' },
          advanced: { kind: 'search', q: 'FL Studio automation edit events precision', label: 'Precision automation editing' },
        },
        flashcards: [
          { front: 'How do you create an automation clip?', back: 'Right-click the target control → Create automation clip; it appears in the Playlist.' },
          { front: 'What does a control point set?', back: 'A parameter value (vertical) at a point in time (horizontal).' },
          { front: 'What does the tension handle do?', back: 'Bends the curve between points (linear, accelerating, holding) to shape the movement’s feel.' },
          { front: 'What can be automated?', back: 'Essentially any control — volume, pan, EQ, effect wet, plugin macros, and more.' },
        ],
        drills: [
          { title: 'First automation', minutes: 10, steps: ['Create a volume automation clip on a track.', 'Draw a fade-in and a dip.', 'Use tension to make one transition snappy and one gradual.'] },
        ],
        quiz: [
          { q: 'An automation clip lives…', opts: ['In the Channel Rack', 'In the Playlist', 'In the Browser', 'On the master only'], answer: 1, explain: 'Automation clips are placed and edited in the Playlist timeline.' },
          { q: 'To change how a sweep accelerates between two points you adjust…', opts: ['The tempo', 'The tension/curve of the segment', 'The ratio', 'The pre-delay'], answer: 1, explain: 'Tension bends the segment to control the movement’s feel.' },
        ],
      },
      {
        id: '9.2', title: 'Mixing with Automation', minutes: 30,
        objectives: ['Ride volume for balance', 'Automate effects over a section', 'Use automation instead of static settings'],
        content: [
          { t: 'p', x: 'Automation isn’t just for effects — it’s a core mixing tool. Riding levels and changing settings per section often beats trying to find one compromise setting.' },
          { t: 'h', x: 'Volume rides' },
          { t: 'p', x: 'Sometimes a word, note, or phrase needs to be a touch louder or quieter than a compressor can address. Drawing small volume automation moves (clip gain or track volume) gives precise, musical balance.' },
          { t: 'h', x: 'Effect automation' },
          { t: 'p', x: 'Automate reverb/delay sends to be heavier on a tail or a transition; automate EQ to remove harshness only on the loud section; bring an element up in the mix when it becomes the focus. Per-section settings beat one-size-fits-all.' },
          { t: 'callout', k: 'tip', title: 'Static is a starting point', x: 'Set good static balances first, then automate the exceptions. Don’t automate everything — automate what genuinely needs to change.' },
          { t: 'callout', k: 'freedom', title: 'Serve the arrangement', x: 'What gets louder, brighter, or wetter — and when — follows your creative arrangement, not a rulebook.' },
        ],
        videos: {
          beginner: { kind: 'search', q: 'FL Studio volume automation mixing vocals', label: 'Volume rides for balance' },
          intermediate: { kind: 'search', q: 'FL Studio automate reverb send transitions', label: 'Automating effects per section' },
          advanced: { kind: 'search', q: 'mixing with automation dynamic mix moves', label: 'Dynamic mix automation' },
        },
        flashcards: [
          { front: 'What is a "volume ride"?', back: 'Small drawn volume moves to balance specific words/notes/phrases more precisely than a compressor.' },
          { front: 'Why automate effects per section?', back: 'Different sections need different amounts; per-section settings beat one compromise.' },
          { front: 'What order: static balance or automation first?', back: 'Set good static balances first, then automate the exceptions.' },
          { front: 'Should you automate everything?', back: 'No — automate only what genuinely needs to change; over-automating wastes time and clutters.' },
        ],
        drills: [
          { title: 'Ride and shape', minutes: 12, steps: ['Find a phrase that’s too quiet and draw a small volume boost.', 'Automate a reverb send to swell on a transition.', 'A/B against the static version.'] },
        ],
        quiz: [
          { q: 'A volume ride is most useful when…', opts: ['A whole track is too loud', 'A specific word/phrase needs fine, musical level changes', 'You need more reverb', 'The tempo is wrong'], answer: 1, explain: 'Rides give precise, localized balance beyond what static compression does.' },
          { q: 'Best workflow with automation is to…', opts: ['Automate every parameter', 'Set static balances first, then automate exceptions', 'Avoid automation', 'Only automate tempo'], answer: 1, explain: 'Solid static settings plus targeted automation is efficient and clean.' },
        ],
      },
      {
        id: '9.3', title: 'Creative Automation', minutes: 30,
        objectives: ['Build filter sweeps and transitions', 'Use the LFO tool for cyclic motion', 'Create energy with movement'],
        content: [
          { t: 'p', x: 'Beyond mixing, automation is a creative engine — filter sweeps, build-ups, breakdowns, and evolving textures all come from moving parameters over time.' },
          { t: 'h', x: 'Filter sweeps & transitions' },
          { t: 'p', x: 'Automating a low-pass filter cutoff up over a few bars builds tension; automating it down creates a breakdown. Combine with rising reverb/volume for transitions between sections.' },
          { t: 'h', x: 'The LFO tool & cyclic motion' },
          { t: 'p', x: 'For repeating movement, FL’s automation can use an <strong>LFO</strong> (built into channel settings and as an automation event option) to create tremolo, auto-pan, or wobble without drawing every cycle by hand.' },
          { t: 'list', x: ['Filter cutoff up = build-up; down = breakdown.', 'Automated pan = movement across the stereo field.', 'LFO on volume = tremolo; on a filter = rhythmic motion.'] },
          { t: 'callout', k: 'freedom', title: 'Movement is a tool', x: 'How dramatic your sweeps and transitions are is entirely your artistic call. The technique works in any style.' },
        ],
        videos: {
          beginner: { kind: 'search', q: 'FL Studio filter automation sweep transition tutorial', label: 'Filter sweeps & transitions' },
          intermediate: { kind: 'search', q: 'FL Studio LFO tool automation tutorial', label: 'Using the LFO tool' },
          advanced: { kind: 'search', q: 'FL Studio creative automation build up breakdown', label: 'Creative build-ups & breakdowns' },
        },
        flashcards: [
          { front: 'How do you build tension with a filter?', back: 'Automate a low-pass cutoff upward over several bars (and downward for a breakdown).' },
          { front: 'What is an LFO used for in automation?', back: 'Creating repeating/cyclic motion (tremolo, auto-pan, wobble) without drawing each cycle.' },
          { front: 'Automated pan does what?', back: 'Moves a sound across the stereo field over time.' },
          { front: 'LFO on volume creates…', back: 'Tremolo — a rhythmic rise and fall in level.' },
        ],
        drills: [
          { title: 'Sweep a transition', minutes: 12, steps: ['Automate a low-pass cutoff to rise over 4 bars into a section.', 'Add a rising reverb send under it.', 'Try an LFO on a filter for cyclic motion.'] },
        ],
        quiz: [
          { q: 'Automating a low-pass cutoff downward over a section creates…', opts: ['A build-up', 'A breakdown/filtered effect', 'Louder peaks', 'A de-essed vocal'], answer: 1, explain: 'Closing the filter darkens/removes highs, typical of a breakdown.' },
          { q: 'For repeating cyclic movement you would use…', opts: ['A limiter', 'An LFO', 'A high-pass only', 'Dithering'], answer: 1, explain: 'An LFO generates regular, repeating modulation automatically.' },
        ],
      },
    ],
  });

  COURSE.push({
    id: 10, title: 'Mixing', icon: '🎚️', accent: '#ff7a18',
    summary: 'Balance, pan, route, and organize a full mix — and use reference tracks to make better decisions.',
    lessons: [
      {
        id: '10.1', title: 'Mix Foundations: Balance, Gain Staging & Organization', minutes: 35,
        objectives: ['Set a static balance', 'Gain stage the whole mix', 'Organize the Mixer for speed'],
        content: [
          { t: 'p', x: 'A great mix is mostly <strong>balance</strong> — the right relative levels — done on a well-organized, properly gain-staged session. Plugins come after, not before, the fundamentals.' },
          { t: 'h', x: 'Start with balance' },
          { t: 'p', x: 'Before any EQ or compression, set rough levels with faders so every element sits where it should. If the balance is right, much of the "mix" is already done. Build from the most important element outward.' },
          { t: 'h', x: 'Gain staging the session' },
          { t: 'p', x: 'Keep each track at a sensible level so nothing clips and the master has headroom (peaks well below 0 dBFS, e.g. around -6). Clip-gain or trim hot tracks at the input of the chain rather than fixing it all at the fader.' },
          { t: 'h', x: 'Organization = speed' },
          { t: 'list', x: ['Name and color mixer tracks.', 'Group related tracks (drums, vocals, music).', 'Keep a consistent layout (and bake it into your template).'] },
          { t: 'callout', k: 'tip', title: 'Mix at a sensible volume', x: 'Mix at a moderate level and take breaks. Loud listening fatigues your ears and skews EQ/level decisions.' },
        ],
        videos: {
          beginner: { kind: 'search', q: 'FL Studio mixing for beginners balance levels', label: 'Mixing fundamentals' },
          intermediate: { kind: 'search', q: 'gain staging mixing headroom tutorial', label: 'Gain staging a mix' },
          advanced: { kind: 'search', q: 'FL Studio mixer organization workflow groups', label: 'Mixer organization workflow' },
        },
        flashcards: [
          { front: 'What is the foundation of a good mix?', back: 'Balance — the right relative fader levels — on an organized, gain-staged session.' },
          { front: 'What should you do before EQ/compression?', back: 'Set a rough static balance with faders.' },
          { front: 'What headroom target leaves room for mastering?', back: 'Peaks well below 0 dBFS (around -6 dBFS is common).' },
          { front: 'Why mix at a moderate volume?', back: 'Loud listening fatigues ears and skews level/EQ decisions; take breaks.' },
        ],
        drills: [
          { title: 'Balance-first mix', minutes: 15, steps: ['Pull all faders down, then bring up your most important element.', 'Balance everything else around it with faders only.', 'Check master headroom is around -6 dBFS.'] },
        ],
        quiz: [
          { q: 'The single biggest factor in a good mix is…', opts: ['Expensive plugins', 'Balance (relative levels)', 'Maximum loudness', 'Stereo width'], answer: 1, explain: 'Getting relative levels right does most of the work before any processing.' },
          { q: 'Good gain staging means the master should…', opts: ['Clip on peaks', 'Have headroom (peaks below 0 dBFS)', 'Be silent', 'Be in mono'], answer: 1, explain: 'Headroom prevents clipping and leaves room for mastering.' },
        ],
      },
      {
        id: '10.2', title: 'Panning, Busses & Sends', minutes: 35,
        objectives: ['Use panning to create width', 'Route groups to busses', 'Set up send effects'],
        content: [
          { t: 'p', x: 'Once levels are balanced, panning and routing give your mix space and structure.' },
          { t: 'h', x: 'Panning for width' },
          { t: 'p', x: 'Panning places sounds across the stereo field so they’re not all stacked in the center. Keep the core low end and lead elements centered; spread supporting parts left and right to create width and reduce masking.' },
          { t: 'h', x: 'Busses (groups)' },
          { t: 'p', x: 'Route related tracks (e.g. all drums) to a <strong>bus</strong> — a mixer track that receives them — so you can process and fade the whole group together. In FL, set each drum track’s output to the drum bus track.' },
          { t: 'h', x: 'Sends' },
          { t: 'steps', x: ['Create a mixer track for an effect (reverb/delay).', 'On a source track, enable a send to that effect track.', 'Adjust the send knob for how much of that source feeds the effect.', 'Multiple sources can share the one effect for a cohesive sound.'] },
          { t: 'callout', k: 'warn', title: 'Routing direction matters', x: 'Busses receive a track’s full output; sends feed a copy to an effect while the dry signal continues. Mixing these up is a common routing bug.' },
        ],
        videos: {
          beginner: { kind: 'search', q: 'FL Studio panning mixing tutorial', label: 'Panning for width' },
          intermediate: { kind: 'search', q: 'FL Studio mixer bus routing groups tutorial', label: 'Busses & group routing' },
          advanced: { kind: 'search', q: 'FL Studio send tracks effects routing tutorial', label: 'Send effects routing' },
        },
        flashcards: [
          { front: 'What does panning achieve?', back: 'Places sounds across the stereo field for width and to reduce masking.' },
          { front: 'What should usually stay centered?', back: 'Core low end (kick/bass) and main lead elements.' },
          { front: 'What is a bus?', back: 'A mixer track that several sources route into for group processing/level control.' },
          { front: 'How does a send differ from a bus?', back: 'A send feeds a copy to an effect track while the dry signal continues; a bus receives the full output.' },
        ],
        drills: [
          { title: 'Route a session', minutes: 15, steps: ['Route all drums to a drum bus.', 'Pan supporting parts left/right, keep lead and bass centered.', 'Create a reverb send and feed two sources to it.'] },
        ],
        quiz: [
          { q: 'A drum bus lets you…', opts: ['Master the track', 'Process and fade all drums together', 'Record vocals', 'Add latency'], answer: 1, explain: 'Grouping drums to a bus enables shared processing and level control.' },
          { q: 'A send is used to…', opts: ['Replace the dry signal', 'Feed a copy of a track to a shared effect', 'Pan the master', 'Set tempo'], answer: 1, explain: 'Sends route a portion to an effect while the dry signal continues.' },
        ],
      },
      {
        id: '10.3', title: 'Reference Tracks & Mix Decisions', minutes: 30,
        objectives: ['Use reference tracks effectively', 'Match loudness when comparing', 'Make objective mix decisions'],
        content: [
          { t: 'p', x: 'A <strong>reference track</strong> is a professionally finished song you compare your mix against. References keep your ears honest and reveal where your mix differs — tonally, in width, in low end, in loudness.' },
          { t: 'h', x: 'How to reference' },
          { t: 'steps', x: ['Import a reference you respect into your project (or a referencing plugin).', 'Match its loudness to your mix so volume bias doesn’t fool you.', 'A/B frequently: is your low end too big? Vocals too quiet? Too narrow?', 'Adjust your mix toward the qualities you want — not a carbon copy.'] },
          { t: 'h', x: 'Decision-making' },
          { t: 'p', x: 'Trust matched-loudness comparisons over single numbers. Take breaks to reset your ears. Check the mix on multiple systems (headphones, phone, speakers) — translation across systems is the real test.' },
          { t: 'callout', k: 'freedom', title: 'Reference, don’t clone', x: 'Use references to calibrate your ears and catch problems — not to copy someone’s artistic choices. Your mix should serve your music.' },
        ],
        videos: {
          beginner: { kind: 'search', q: 'how to use reference tracks mixing beginner', label: 'Using reference tracks' },
          intermediate: { kind: 'search', q: 'FL Studio reference track loudness matching mixing', label: 'Matched-loudness referencing' },
          advanced: { kind: 'search', q: 'mix translation check multiple systems', label: 'Mix translation across systems' },
        },
        flashcards: [
          { front: 'What is a reference track?', back: 'A professionally finished song you A/B against to keep your ears honest.' },
          { front: 'Why match loudness when referencing?', back: 'Louder sounds "better"; matching level removes volume bias from comparisons.' },
          { front: 'What is "mix translation"?', back: 'How well your mix holds up across different systems (headphones, phone, speakers).' },
          { front: 'Should you copy a reference exactly?', back: 'No — use it to calibrate ears and catch problems, not to clone artistic choices.' },
        ],
        drills: [
          { title: 'Reference A/B', minutes: 12, steps: ['Load a reference and loudness-match it to your mix.', 'A/B for low end, vocal level, and width.', 'Make one corrective move and check it on a second system.'] },
        ],
        quiz: [
          { q: 'The main value of a reference track is to…', opts: ['Copy its melody', 'Calibrate your ears and reveal mix differences', 'Increase loudness', 'Add reverb'], answer: 1, explain: 'References expose where your mix differs so you can decide what to change.' },
          { q: 'Before comparing your mix to a reference you should…', opts: ['Make yours much louder', 'Match loudness between them', 'Mute the reference', 'Export first'], answer: 1, explain: 'Matched loudness keeps the comparison about quality, not volume.' },
        ],
      },
    ],
  });

  COURSE.push({
    id: 11, title: 'Mastering', icon: '🏁', accent: '#43d19e',
    summary: 'Finish your track: headroom, loudness, LUFS, limiting, stereo image, and final checks before export.',
    lessons: [
      {
        id: '11.1', title: 'What Mastering Is: Headroom, Loudness & LUFS', minutes: 30,
        objectives: ['Define mastering’s purpose', 'Understand headroom and LUFS', 'Set realistic loudness targets'],
        content: [
          { t: 'p', x: 'Mastering is the final polish: small, holistic moves that make a mix sound cohesive, balanced, and appropriately loud — and that prepare it for delivery. It is not a rescue for a bad mix; fix problems in the mix first.' },
          { t: 'h', x: 'Headroom going in' },
          { t: 'p', x: 'Leave headroom in your mix bounce (peaks around -6 dBFS, no master limiter, or a gentle one) so the mastering chain has room to work. Mastering a clipped or zero-headroom file ties your hands.' },
          { t: 'h', x: 'Loudness & LUFS' },
          { t: 'p', x: '<strong>LUFS</strong> measures perceived loudness over time. Streaming platforms normalize playback (often around -14 LUFS integrated), so chasing extreme loudness mostly costs you dynamics without making playback louder. Pick a sensible target for your genre and platform.' },
          { t: 'list', x: ['<strong>Peak</strong> = instantaneous level (clipping concern).', '<strong>LUFS</strong> = perceived loudness over time (competitiveness).', '<strong>True peak</strong> = inter-sample peaks that can clip on conversion/playback.'] },
          { t: 'callout', k: 'warn', title: 'Louder isn’t always better', x: 'Over-limiting for maximum loudness crushes dynamics and can distort. With loudness normalization, a clean, dynamic master often wins on playback.' },
        ],
        videos: {
          beginner: { kind: 'search', q: 'what is mastering explained beginner', label: 'What mastering is' },
          intermediate: { kind: 'search', q: 'LUFS loudness streaming targets explained', label: 'LUFS & streaming loudness' },
          advanced: { kind: 'search', q: 'headroom true peak mastering preparation', label: 'Headroom & true peak' },
        },
        flashcards: [
          { front: 'What is the purpose of mastering?', back: 'Final holistic polish for cohesion, balance, loudness, and delivery — not fixing a bad mix.' },
          { front: 'What does LUFS measure?', back: 'Perceived loudness over time (used by streaming normalization).' },
          { front: 'Why leave headroom in your mix bounce?', back: 'So the mastering chain has room to work; zero-headroom/clipped files limit options.' },
          { front: 'What is true peak?', back: 'Inter-sample peaks that can exceed sample peaks and clip on conversion/playback.' },
        ],
        drills: [
          { title: 'Measure your mix', minutes: 10, steps: ['Bounce your mix with ~6 dB headroom.', 'Load a loudness meter and read its integrated LUFS.', 'Compare to a reference track’s LUFS at the same setting.'] },
        ],
        quiz: [
          { q: 'LUFS is a measure of…', opts: ['Peak level', 'Perceived loudness over time', 'Tempo', 'Stereo width'], answer: 1, explain: 'LUFS reflects how loud something sounds over time, used for normalization.' },
          { q: 'With streaming loudness normalization, over-limiting mainly…', opts: ['Makes playback much louder', 'Crushes dynamics without louder playback', 'Improves stereo width', 'Fixes the mix'], answer: 1, explain: 'Normalization turns loud masters down, so you lose dynamics for no playback gain.' },
        ],
      },
      {
        id: '11.2', title: 'The Master Chain: EQ, Limiting & Stereo', minutes: 35,
        objectives: ['Build a basic master chain', 'Use a limiter for loudness safely', 'Make gentle tonal and stereo moves'],
        content: [
          { t: 'p', x: 'A simple, intentional master chain beats a pile of plugins. Make small moves and compare against references at matched loudness.' },
          { t: 'h', x: 'A typical order' },
          { t: 'signal', x: ['Gentle EQ', 'Optional bus comp/saturation', 'Stereo adjust', 'Limiter (last)'] },
          { t: 'list', x: ['<strong>EQ:</strong> broad, gentle tonal balance (±1–3 dB), not surgical fixes.', '<strong>Glue/saturation (optional):</strong> a touch of cohesion or harmonics.', '<strong>Stereo:</strong> subtle width adjustments; keep lows centered.', '<strong>Limiter (Fruity Limiter / Maximus):</strong> raises loudness to your target while preventing peaks above the ceiling.'] },
          { t: 'h', x: 'Using the limiter' },
          { t: 'p', x: 'Set a ceiling (e.g. -1 dBFS true peak) and increase gain into the limiter until you reach your LUFS target. Push only as far as it stays clean — listen for pumping or distortion and back off.' },
          { t: 'callout', k: 'tip', title: 'EQ moves are smaller here', x: 'On a full mix, a 2 dB shelf is a big move. If you need more than a few dB, go back and fix it in the mix.' },
        ],
        videos: {
          beginner: { kind: 'search', q: 'FL Studio mastering chain tutorial beginner', label: 'Basic master chain' },
          intermediate: { kind: 'search', q: 'FL Studio Fruity Limiter mastering loudness', label: 'Limiting with Fruity Limiter' },
          advanced: { kind: 'search', q: 'FL Studio Maximus mastering multiband', label: 'Mastering with Maximus' },
        },
        flashcards: [
          { front: 'Where does the limiter go in the master chain?', back: 'Last — it sets the ceiling and final loudness after tonal/stereo moves.' },
          { front: 'How big should mastering EQ moves be?', back: 'Small and broad (≈±1–3 dB). Bigger needs sending it back to the mix.' },
          { front: 'What does the limiter ceiling prevent?', back: 'Peaks exceeding a set level (e.g. -1 dBFS) to avoid clipping on playback/conversion.' },
          { front: 'How hard should you push a limiter?', back: 'Only until it stays clean — back off at the first sign of pumping/distortion.' },
        ],
        drills: [
          { title: 'Build a master chain', minutes: 15, steps: ['Add gentle EQ (≤3 dB moves) on the master.', 'Add a limiter, set ceiling to -1 dB.', 'Raise input until you hit your LUFS target while staying clean.', 'A/B against a loudness-matched reference.'] },
        ],
        quiz: [
          { q: 'The limiter in a master chain belongs…', opts: ['First', 'Last', 'On every channel', 'Before the EQ'], answer: 1, explain: 'It’s the final stage that sets the ceiling and loudness.' },
          { q: 'On a master, an EQ move of more than a few dB suggests…', opts: ['Perfect mastering', 'You should fix it back in the mix', 'You need a louder limiter', 'A wider stereo image'], answer: 1, explain: 'Large master EQ moves indicate a mix problem to address earlier.' },
        ],
      },
      {
        id: '11.3', title: 'Final Checks & Export', minutes: 25,
        objectives: ['Run a pre-export checklist', 'Choose correct export settings', 'Apply dithering when needed'],
        content: [
          { t: 'p', x: 'Before you call it done, run final checks. A few minutes here prevents embarrassing release mistakes.' },
          { t: 'h', x: 'Final checklist' },
          { t: 'list', x: ['Check in <strong>mono</strong> for phase/balance issues.', 'Listen on multiple systems (headphones, phone, speakers).', 'Scan for clicks, clipping, or stray noises start to finish.', 'Confirm the intro/outro and fades are clean.', 'Verify loudness against your reference.'] },
          { t: 'h', x: 'Export settings' },
          { t: 'p', x: 'For high-quality masters export <strong>WAV</strong> at your project rate, typically 24-bit (or 16-bit for CD). Use MP3 only for casual sharing. When reducing to 16-bit, apply <strong>dithering</strong> to avoid quantization distortion.' },
          { t: 'steps', x: ['File → Export → WAV.', 'Set bit depth (24-bit for masters, 16-bit + dither for CD).', 'Confirm the time selection covers the whole song (including tails).', 'Render and listen to the exported file, not just the project.'] },
          { t: 'callout', k: 'warn', title: 'Listen to the actual export', x: 'The rendered file can differ from real-time playback. Always audition the final WAV before sending it anywhere.' },
        ],
        videos: {
          beginner: { kind: 'search', q: 'FL Studio export wav mp3 settings tutorial', label: 'Export settings' },
          intermediate: { kind: 'search', q: 'mastering final checks mono phase translation', label: 'Final mix/master checks' },
          advanced: { kind: 'search', q: 'dithering bit depth explained mastering', label: 'Dithering & bit depth' },
        },
        flashcards: [
          { front: 'Why check the master in mono?', back: 'To catch phase problems and confirm the balance survives mono playback.' },
          { front: 'What format/bit depth for a high-quality master?', back: 'WAV at the project sample rate, typically 24-bit (16-bit + dither for CD).' },
          { front: 'When do you apply dithering?', back: 'When reducing bit depth (e.g. to 16-bit) to avoid quantization distortion.' },
          { front: 'What’s the last listening step before sending a track?', back: 'Audition the actual exported file, which can differ from real-time playback.' },
        ],
        drills: [
          { title: 'Pre-flight export', minutes: 10, steps: ['Run the final checklist (mono, multiple systems, noise scan).', 'Export a 24-bit WAV covering the full song with tails.', 'Listen to the rendered file end to end.'] },
        ],
        quiz: [
          { q: 'For a high-quality master you should export…', opts: ['128 kbps MP3', '24-bit WAV at project rate', 'A screenshot', 'Low-rate OGG'], answer: 1, explain: 'WAV at 24-bit preserves quality; MP3 is for casual sharing.' },
          { q: 'Dithering is applied when…', opts: ['Adding reverb', 'Reducing bit depth (e.g. to 16-bit)', 'Raising tempo', 'Panning'], answer: 1, explain: 'Dither masks quantization distortion introduced by lowering bit depth.' },
        ],
      },
    ],
  });

  COURSE.push({
    id: 12, title: 'Advanced FL Studio', icon: '🚀', accent: '#ff5d6c',
    summary: 'Master the power tools: Gross Beat, NewTone, Patcher, Maximus, Vocodex, advanced routing, and a faster workflow.',
    lessons: [
      {
        id: '12.1', title: 'Gross Beat & NewTone', minutes: 35,
        objectives: ['Manipulate time and volume with Gross Beat', 'Edit pitch with NewTone', 'Apply them as creative tools'],
        content: [
          { t: 'p', x: 'These two plugins manipulate time and pitch — among FL Studio’s most distinctive tools.' },
          { t: 'h', x: 'Gross Beat — time & volume mapping' },
          { t: 'p', x: '<strong>Gross Beat</strong> applies time and volume "maps" to audio in real time — stutters, gating, scratches, reverse, slowdowns, and the classic volume-ducking patterns. Load it on a mixer track and trigger its mapped slots.' },
          { t: 'h', x: 'NewTone — pitch & time editing' },
          { t: 'p', x: '<strong>NewTone</strong> is FL’s pitch-correction/editor. It detects notes in monophonic audio (like a vocal) and lets you drag them in pitch and time, adjust vibrato, and correct tuning. It’s the tool for transparent tuning or creative pitch effects.' },
          { t: 'list', x: ['Gross Beat: time maps (stutter/reverse) + volume maps (gating/ducking).', 'NewTone: drag notes to correct pitch/timing; control how natural vs robotic.'] },
          { t: 'callout', k: 'freedom', title: 'Subtle or extreme — your call', x: 'NewTone can be invisible correction or an obvious effect; Gross Beat can be a tasteful fill or a wild edit. The degree is your artistic decision.' },
        ],
        videos: {
          beginner: { kind: 'search', q: 'FL Studio Gross Beat tutorial for beginners', label: 'Gross Beat basics' },
          intermediate: { kind: 'search', q: 'FL Studio NewTone pitch correction tutorial', label: 'Pitch editing in NewTone' },
          advanced: { kind: 'search', q: 'FL Studio Gross Beat creative time stutter effects', label: 'Creative Gross Beat effects' },
        },
        flashcards: [
          { front: 'What does Gross Beat manipulate?', back: 'Time and volume in real time — stutters, reverse, gating, ducking via mapped slots.' },
          { front: 'What is NewTone for?', back: 'Detecting and editing pitch/timing of monophonic audio (e.g. vocal tuning).' },
          { front: 'How do you use Gross Beat’s effects?', back: 'Load it on a mixer track and trigger its time/volume map slots.' },
          { front: 'Can NewTone be transparent?', back: 'Yes — it ranges from invisible correction to an obvious creative effect; you control the degree.' },
        ],
        drills: [
          { title: 'Time & pitch tools', minutes: 14, steps: ['Apply a Gross Beat stutter and a reverse slot to a clip.', 'Open a vocal in NewTone and nudge a few off notes into tune.', 'Compare subtle vs extreme settings on both.'] },
        ],
        quiz: [
          { q: 'Gross Beat is primarily used to manipulate…', opts: ['Pitch only', 'Time and volume', 'EQ', 'Reverb size'], answer: 1, explain: 'Gross Beat applies time maps (stutter/reverse) and volume maps (gating/ducking).' },
          { q: 'To correct the tuning of a recorded vocal you’d use…', opts: ['Maximus', 'NewTone', 'Fruity Reeverb', 'Gross Beat'], answer: 1, explain: 'NewTone detects and edits pitch/time of monophonic audio.' },
        ],
      },
      {
        id: '12.2', title: 'Patcher, Maximus & Vocodex', minutes: 35,
        objectives: ['Build effect/instrument chains in Patcher', 'Use Maximus for multiband dynamics', 'Understand vocoding with Vocodex'],
        content: [
          { t: 'p', x: 'Three advanced tools that unlock modular routing, multiband control, and classic vocoder effects.' },
          { t: 'h', x: 'Patcher — modular routing' },
          { t: 'p', x: '<strong>Patcher</strong> lets you wire instruments and effects together in one container with custom signal paths, then save the whole chain as a single preset. Great for reusable processing rigs and complex parallel routing in one window.' },
          { t: 'h', x: 'Maximus — multiband dynamics' },
          { t: 'p', x: '<strong>Maximus</strong> splits the signal into bands (low/mid/high + master) and applies compression/limiting per band. It’s a powerful mastering and sound-design tool — useful when one frequency range needs different dynamics than the rest.' },
          { t: 'h', x: 'Vocodex — vocoding' },
          { t: 'p', x: '<strong>Vocodex</strong> is a vocoder: it imposes the spectral character of a modulator (e.g. a voice) onto a carrier (e.g. a synth), producing the classic "talking synth" effect. It needs both a carrier and modulator routed in.' },
          { t: 'callout', k: 'warn', title: 'Power = responsibility', x: 'Multiband (Maximus) and modular (Patcher) tools are easy to overuse. Reach for them when you have a specific job they solve, not by default.' },
        ],
        videos: {
          beginner: { kind: 'search', q: 'FL Studio Patcher tutorial for beginners', label: 'Patcher basics' },
          intermediate: { kind: 'search', q: 'FL Studio Maximus multiband compression tutorial', label: 'Maximus multiband dynamics' },
          advanced: { kind: 'search', q: 'FL Studio Vocodex vocoder tutorial setup', label: 'Vocoding with Vocodex' },
        },
        flashcards: [
          { front: 'What does Patcher do?', back: 'Wires instruments/effects into custom chains in one container, savable as a single preset.' },
          { front: 'What is Maximus used for?', back: 'Multiband compression/limiting — processing low/mid/high bands independently.' },
          { front: 'How does a vocoder (Vocodex) work?', back: 'Imposes a modulator’s spectral shape (e.g. voice) onto a carrier (e.g. synth) for the "talking synth" effect.' },
          { front: 'When should you use multiband/modular tools?', back: 'When a specific problem needs them — not by default, since they’re easy to overuse.' },
        ],
        drills: [
          { title: 'Advanced tools tour', minutes: 15, steps: ['Build a simple instrument + effect chain in Patcher and save it.', 'Use Maximus to compress only the low band of a sound.', 'Route a carrier and modulator into Vocodex for a vocoded tone.'] },
        ],
        quiz: [
          { q: 'Maximus processes dynamics…', opts: ['On the whole signal only', 'Per frequency band (multiband)', 'On MIDI', 'On pan'], answer: 1, explain: 'Maximus is a multiband processor with independent low/mid/high control.' },
          { q: 'A vocoder needs which two inputs?', opts: ['Two drums', 'A carrier and a modulator', 'Two reverbs', 'A master and a send'], answer: 1, explain: 'Vocodex imposes the modulator’s spectrum onto the carrier signal.' },
        ],
      },
      {
        id: '12.3', title: 'Advanced Routing & Workflow Optimization', minutes: 30,
        objectives: ['Use sidechain and complex routing', 'Optimize CPU and project size', 'Build a faster personal workflow'],
        content: [
          { t: 'p', x: 'The final skill is efficiency: routing cleverly and keeping projects fast so you finish more music.' },
          { t: 'h', x: 'Advanced routing & sidechaining' },
          { t: 'p', x: 'In the Mixer you can route tracks into each other and create <strong>sidechains</strong>: feed one track’s signal to control a processor on another (the classic kick-ducks-bass pump). Select the sidechain source in Fruity Limiter/compressor’s sidechain input.' },
          { t: 'h', x: 'CPU & project optimization' },
          { t: 'list', x: ['<strong>Freeze/render</strong> heavy channels to audio.', 'Use <strong>sends</strong> for shared reverb instead of many instances.', 'Raise the buffer size while mixing; enable Smart Disable for idle plugins.', 'Consolidate samples so the project is self-contained and portable.'] },
          { t: 'h', x: 'Workflow optimization' },
          { t: 'p', x: 'Lean on your <strong>template</strong>, learn shortcuts, color/name everything, and save versions. Finishing tracks is a skill: set constraints, avoid endless tweaking, and bounce ideas before they go stale.' },
          { t: 'callout', k: 'freedom', title: 'Workflow serves your art', x: 'Efficiency exists so you spend more time creating and less time fighting the software. How you use that freedom is up to you.' },
        ],
        videos: {
          beginner: { kind: 'search', q: 'FL Studio sidechain compression tutorial', label: 'Sidechaining basics' },
          intermediate: { kind: 'search', q: 'FL Studio reduce CPU usage optimize project', label: 'CPU optimization' },
          advanced: { kind: 'search', q: 'FL Studio workflow tips finish tracks faster', label: 'Workflow & finishing tracks' },
        },
        flashcards: [
          { front: 'What is sidechaining?', back: 'Using one track’s signal to control a processor on another (e.g. kick ducking bass).' },
          { front: 'Name two ways to lower CPU usage.', back: 'Freeze/render heavy channels, use sends for shared reverb, raise buffer size, enable Smart Disable.' },
          { front: 'Why consolidate samples?', back: 'To make the project self-contained and portable, avoiding missing-file errors.' },
          { front: 'What habits speed up finishing tracks?', back: 'Use a template, learn shortcuts, name/color tracks, set constraints, and avoid endless tweaking.' },
        ],
        drills: [
          { title: 'Optimize a project', minutes: 14, steps: ['Set up a kick→bass sidechain in the Mixer.', 'Freeze one CPU-heavy channel to audio and confirm CPU drops.', 'Replace duplicate reverbs with a single send.'] },
        ],
        quiz: [
          { q: 'Sidechaining a bass to a kick makes the bass…', opts: ['Louder always', 'Duck under each kick hit', 'Change pitch', 'Go mono'], answer: 1, explain: 'The kick triggers gain reduction on the bass, creating the pumping/ducking effect.' },
          { q: 'Which reduces CPU load?', opts: ['Adding more reverb instances', 'Freezing/rendering heavy channels to audio', 'Lowering the buffer to minimum while mixing', 'Disabling Smart Disable'], answer: 1, explain: 'Rendering heavy channels removes their live processing cost.' },
        ],
      },
    ],
  });

  /* @@WEEKS@@  (additional weeks are inserted above this line) */

  /* ---------------------------- FAQ ------------------------------------- */
  const FAQ = [
    { q: 'Why is my audio clipping?', a: 'Clipping means a signal exceeded 0 dBFS (full scale) and the peaks got squared off, creating harsh digital distortion. Look at the master meter — if it hits red, something upstream is too loud. Fix it at the source: turn down the loud channels/mixer tracks rather than just pulling the master down. Gain staging (Week 5 & 10) is the long-term cure.', tags: ['mixing', 'levels'] },
    { q: 'Why does my vocal sound muddy?', a: 'Mud usually lives around 200–500 Hz, where too much low-mid energy piles up. Try a gentle cut there with Parametric EQ 2. Mud also comes from competing instruments occupying the same range — carve space rather than only boosting. A high-pass filter to remove sub-bass rumble below ~80–100 Hz on the vocal often helps too.', tags: ['eq', 'vocals'] },
    { q: 'What does compression actually do?', a: 'A compressor automatically turns down audio that crosses a threshold, reducing the gap between the loudest and quietest parts (dynamic range). You then add makeup gain to bring the overall level back up. The result: a more consistent, controlled, often "fuller" sound. See Week 7.', tags: ['compression'] },
    { q: 'Why does my mix sound quiet compared to commercial tracks?', a: 'Commercial loudness comes from good gain staging, balanced arrangement, and finally limiting/mastering — not from one magic knob. Slamming a limiter on a poorly balanced mix sounds worse, not louder. Get the balance right first (Week 10), then master for loudness (Week 11).', tags: ['mastering', 'loudness'] },
    { q: 'How much EQ is too much?', a: 'There’s no fixed number, but if you’re boosting/cutting more than ~6 dB everywhere, the problem is probably the source sound or the arrangement, not the EQ. Subtractive moves (cuts) tend to sound more natural than big boosts. Always compare with the EQ bypassed.', tags: ['eq'] },
    { q: 'What is gain staging?', a: 'Gain staging is keeping levels sensible at every step of the signal chain so nothing distorts and plugins receive the level they expect. A common target is to leave healthy headroom (peaks well below 0 dBFS, e.g. around -6 dBFS) before the master. Good gain staging prevents most "muddy/clipping/quiet" problems.', tags: ['mixing', 'levels'] },
    { q: 'What is LUFS?', a: 'LUFS (Loudness Units Full Scale) measures perceived loudness over time, not just peak level. Streaming platforms normalize to LUFS targets (commonly around -14 LUFS integrated). Mastering to a sensible LUFS target keeps your track competitive without over-squashing. See Week 11.', tags: ['mastering', 'loudness'] },
    { q: 'Why is my CPU usage high?', a: 'Heavy synths, lots of reverb/convolution instances, high oversampling, and a tiny audio buffer all spike CPU. Fixes: increase the ASIO buffer size while producing, freeze/render heavy channels to audio, use sends for one shared reverb instead of many, and use the "Smart disable" feature for unused plugins.', tags: ['performance', 'workflow'] },
    { q: 'How do I organize projects?', a: 'One folder per song; name and color your mixer tracks; use Playlist track names and markers; save incrementing versions (Ctrl+Shift+S). Build a template so every project starts organized. Consolidate/zip loose files so samples travel with the project.', tags: ['workflow'] },
    { q: 'How do professionals EQ vocals?', a: 'Typical moves (always by ear, not by recipe): high-pass out sub rumble, gently cut mud (200–500 Hz), tame harshness/sibilance (2–8 kHz, often with a de-esser), and add a touch of presence/air up high if needed. Subtractive first, then small boosts. The goal is clarity and fit, not a fixed curve.', tags: ['eq', 'vocals'] },
    { q: 'How do I use sends?', a: 'Create a mixer track to hold an effect (e.g. reverb), set it to receive. On a source track, enable a send to that track and dial the send amount. Now multiple sources can share one reverb, which sounds cohesive and saves CPU. See Week 10.', tags: ['mixing', 'routing'] },
    { q: 'What does Attack do on a compressor?', a: 'Attack sets how quickly the compressor clamps down once the signal passes the threshold. Fast attack catches transients (can sound tighter or duller); slow attack lets transients through (more punch/snap). See Week 7.', tags: ['compression'] },
    { q: 'What does Release do on a compressor?', a: 'Release sets how quickly the compressor stops reducing gain after the signal drops below threshold. Too fast can cause "pumping"/distortion; too slow can squash everything. Match release roughly to the tempo/feel of the material. See Week 7.', tags: ['compression'] },
    { q: 'Why does my mix sound crowded or cluttered?', a: 'Usually too many sounds fighting for the same frequency range and stereo space. Solutions: arrangement (mute parts that aren’t needed), EQ carving so each element owns its band, panning for width, and level balance. Reference a commercial track to hear how much space pros leave.', tags: ['mixing'] },
    { q: 'Why do my sounds disappear when I play them together?', a: 'This is masking — two sounds occupy the same frequencies, so the louder one hides the other. Carve a small dip in one where the other lives, adjust levels, or pan them apart. It’s a frequency real-estate problem.', tags: ['eq', 'mixing'] },
    { q: 'What is headroom?', a: 'Headroom is the space between your loudest peak and 0 dBFS (the ceiling). Leaving headroom (e.g. mixing so peaks hit around -6 dBFS) prevents clipping and gives the mastering stage room to work. See Week 11.', tags: ['levels', 'mastering'] },
    { q: 'Should I mix in mono?', a: 'Checking your mix in mono is a great habit — it reveals phase problems and shows whether the balance survives when stereo collapses (as on many phones/club systems). FL’s mixer has a master mono/utility option for quick checks.', tags: ['mixing'] },
    { q: 'What is the difference between saturation and distortion?', a: 'They’re the same family — adding harmonics — but a matter of degree. Saturation is subtle harmonic enhancement that adds warmth/perceived loudness; distortion is heavier and more obvious. Both add harmonics that can help a sound cut through. See Week 8.', tags: ['effects'] },
    { q: 'When should I NOT use compression?', a: 'When the source is already consistent and sounds good, or when the dynamics ARE the point (a delicate performance). Compression is a tool for control, not a default. If you can’t hear it helping, you may not need it. See Week 7.', tags: ['compression'] },
    { q: 'What does a high-pass filter do?', a: 'It removes (attenuates) frequencies below a set point, letting highs "pass". Used to clean sub-bass rumble from non-bass elements so the low end stays clean and headroom isn’t wasted on inaudible energy.', tags: ['eq'] },
    { q: 'How do I record vocals in FL Studio?', a: 'Route your interface input to a mixer track, arm it for recording, set input gain for healthy levels (peaks well short of 0), enable monitoring if needed, and record into the Playlist/Edison. See Week 5 for the full chain.', tags: ['recording', 'vocals'] },
    { q: 'What is comping?', a: 'Comping is assembling one great take from several recorded takes — keeping the best phrase from take 1, the best word from take 3, etc. Record multiple takes, then choose the best pieces. See Week 5.', tags: ['recording', 'vocals'] },
    { q: 'What is parallel compression?', a: 'Blend a heavily compressed copy of a sound underneath the original (dry) signal. You get the density/punch of heavy compression while keeping the natural transients of the dry track. Common on drums and vocals. See Week 7.', tags: ['compression'] },
    { q: 'Why does my reverb make everything muddy?', a: 'Too much reverb, or reverb with too much low-frequency content. High-pass the reverb return, shorten the decay, lower the wet level, and use pre-delay to separate the dry sound from the tail. Use a send so it’s one controllable space. See Week 8.', tags: ['effects', 'mixing'] },
    { q: 'What is automation?', a: 'Automation records changes to a parameter over time — volume swells, filter sweeps, effect tweaks. In FL you draw automation clips in the Playlist or right-click a control → Create automation clip. See Week 9.', tags: ['automation'] },
    { q: 'What is sidechaining?', a: 'Using one signal to control a processor on another — classically, a kick triggering compression on the bass so the bass "ducks" under each kick. In FL, route a sidechain in the Mixer and select it as the trigger in Fruity Limiter/compressor. ', tags: ['compression', 'routing'] },
    { q: 'What is the difference between PAT and SONG mode?', a: 'PAT mode loops the current pattern (great for sketching a part). SONG mode plays the full Playlist arrangement. If "nothing plays," check which mode you’re in.', tags: ['workflow'] },
    { q: 'How do I stop missing-file errors?', a: 'Keep each project in its own folder and consolidate samples into it. Don’t move/rename source samples after using them. FL can gather loose files so the project is self-contained.', tags: ['workflow'] },
    { q: 'What sample rate and bit depth should I record at?', a: 'For most music, 44.1 or 48 kHz at 24-bit is a solid, standard choice. 24-bit gives plenty of headroom for recording; higher sample rates use more CPU/disk for diminishing returns in typical music production.', tags: ['recording'] },
    { q: 'Why does my exported track sound different from the project?', a: 'Common causes: a limiter/effect on the master behaving differently at export, dithering, or sample-rate conversion. Export with the same master chain you mixed through, check your render settings, and compare at matched loudness.', tags: ['mastering', 'workflow'] },
    { q: 'How loud should my master be?', a: 'Loud enough to be competitive and clean, not crushed. Many target around -14 to -9 LUFS depending on genre and platform. Trust your ears at matched loudness against references more than a single number. See Week 11.', tags: ['mastering', 'loudness'] },
    { q: 'What is a de-esser?', a: 'A de-esser is a frequency-specific compressor that tames harsh "s"/"sh" sibilance (typically 4–9 kHz) on vocals without dulling the whole track. See Weeks 5–6.', tags: ['vocals', 'eq'] },
    { q: 'My latency is too high when recording — what do I do?', a: 'Lower the ASIO buffer size while recording for less latency (you can raise it again for mixing). Use a proper ASIO driver (e.g. FL ASIO/ASIO4ALL or your interface’s driver). Consider direct/hardware monitoring to avoid software latency entirely.', tags: ['recording', 'performance'] },
  ];

  /* --------------------------- GLOSSARY --------------------------------- */
  const GLOSSARY = [
    { term: 'dBFS', cat: 'Levels', def: 'Decibels Full Scale. The digital level scale where 0 dBFS is the maximum before clipping. All your meters reference this ceiling.' },
    { term: 'Clipping', cat: 'Levels', def: 'Distortion caused when a signal exceeds 0 dBFS and its peaks are squared off. Usually harsh and undesirable.' },
    { term: 'Headroom', cat: 'Levels', def: 'The dB of space between your loudest peak and 0 dBFS. Headroom prevents clipping and leaves room for mastering.' },
    { term: 'Gain staging', cat: 'Mixing', def: 'Managing level at every stage of the signal chain so nothing distorts and plugins get the level they expect.' },
    { term: 'Dynamic range', cat: 'Mixing', def: 'The difference between the quietest and loudest parts of a signal. Compression reduces it; it can also be a creative quality.' },
    { term: 'Threshold', cat: 'Compression', def: 'The level above which a compressor (or gate/limiter) begins to act.' },
    { term: 'Ratio', cat: 'Compression', def: 'How much a compressor reduces signal above the threshold. 4:1 means 4 dB in over threshold becomes 1 dB out.' },
    { term: 'Attack', cat: 'Compression', def: 'How fast a compressor clamps down after the signal crosses the threshold. Affects transient punch.' },
    { term: 'Release', cat: 'Compression', def: 'How fast a compressor stops reducing gain after the signal falls below threshold. Affects pumping/feel.' },
    { term: 'Makeup gain', cat: 'Compression', def: 'Output gain added after compression to compensate for the level lost by gain reduction.' },
    { term: 'Knee', cat: 'Compression', def: 'How gradually compression engages around the threshold. A soft knee is smoother; a hard knee is more abrupt.' },
    { term: 'Parallel compression', cat: 'Compression', def: 'Blending a heavily compressed copy under the dry signal for density without losing natural transients.' },
    { term: 'Sidechain', cat: 'Routing', def: 'Using one signal to control a processor on another (e.g. kick ducking the bass).' },
    { term: 'Parametric EQ', cat: 'EQ', def: 'An EQ where you freely set each band’s frequency, gain, and Q (bandwidth). FL’s Parametric EQ 2 is the workhorse.' },
    { term: 'Q (bandwidth)', cat: 'EQ', def: 'How wide or narrow an EQ band is. High Q = narrow/surgical; low Q = wide/musical.' },
    { term: 'High-pass filter', cat: 'EQ', def: 'Removes frequencies below a cutoff, letting highs pass. Used to clean low-end rumble.' },
    { term: 'Low-pass filter', cat: 'EQ', def: 'Removes frequencies above a cutoff, letting lows pass. Used to tame harshness or for filter sweeps.' },
    { term: 'Shelf', cat: 'EQ', def: 'An EQ band that boosts/cuts everything above (high shelf) or below (low shelf) a point, like a broad tilt.' },
    { term: 'Mud', cat: 'EQ', def: 'Excess low-mid energy (~200–500 Hz) that makes a mix sound thick and unclear.' },
    { term: 'Presence', cat: 'EQ', def: 'Upper-mid energy (~2–5 kHz) that helps sounds feel forward and intelligible.' },
    { term: 'Air', cat: 'EQ', def: 'Very high frequencies (~10 kHz+) that add openness and sparkle.' },
    { term: 'Sibilance', cat: 'Vocals', def: 'Harsh "s"/"sh" sounds (~4–9 kHz). Controlled with a de-esser.' },
    { term: 'De-esser', cat: 'Vocals', def: 'A frequency-specific compressor that reduces sibilance without dulling the whole signal.' },
    { term: 'Comping', cat: 'Recording', def: 'Assembling one best take from the strongest pieces of multiple recorded takes.' },
    { term: 'Monitoring', cat: 'Recording', def: 'Listening to the input while recording. Can be hardware (zero-latency) or software (through FL).' },
    { term: 'Latency', cat: 'Recording', def: 'Delay between input and output caused by buffering. Lower buffer = less latency but more CPU load.' },
    { term: 'Buffer size', cat: 'Performance', def: 'How many samples the audio driver processes at once. Small = low latency, big = stable/low CPU.' },
    { term: 'ASIO', cat: 'Performance', def: 'A low-latency audio driver standard on Windows, essential for responsive recording/monitoring.' },
    { term: 'MIDI', cat: 'Sequencing', def: 'Performance data (pitch, timing, length, velocity) that tells an instrument what to play. Not audio.' },
    { term: 'Velocity', cat: 'Sequencing', def: 'How hard a note is played (0–127), usually mapped to volume and often brightness.' },
    { term: 'Quantize', cat: 'Sequencing', def: 'Snapping note timing toward the grid. Strength controls how much of the original feel is kept.' },
    { term: 'Automation clip', cat: 'Automation', def: 'A clip in the Playlist that changes a parameter’s value over time.' },
    { term: 'LFO', cat: 'Automation', def: 'Low-Frequency Oscillator — a repeating modulation source for cyclic movement (e.g. tremolo, wobble).' },
    { term: 'Reverb', cat: 'Effects', def: 'Simulated space/reflections that add depth and a sense of room.' },
    { term: 'Pre-delay', cat: 'Effects', def: 'A short gap before a reverb tail begins, separating the dry sound from its space for clarity.' },
    { term: 'Delay (echo)', cat: 'Effects', def: 'Repeats of a signal over time. Often synced to tempo for rhythmic echoes.' },
    { term: 'Chorus', cat: 'Effects', def: 'Layers slightly detuned/delayed copies to thicken and widen a sound.' },
    { term: 'Saturation', cat: 'Effects', def: 'Gentle harmonic addition that adds warmth, density, and perceived loudness.' },
    { term: 'Send', cat: 'Routing', def: 'A routing that feeds a portion of a track to another (effect) track, so several tracks can share one effect.' },
    { term: 'Bus', cat: 'Routing', def: 'A mixer track that several sources route into for group processing (e.g. a drum bus).' },
    { term: 'LUFS', cat: 'Mastering', def: 'Loudness Units Full Scale — perceived loudness over time, used by streaming normalization.' },
    { term: 'True peak', cat: 'Mastering', def: 'The real analog peak between samples, which can exceed sample peaks. Limiters often have true-peak modes.' },
    { term: 'Limiter', cat: 'Mastering', def: 'A fast, high-ratio compressor that stops a signal exceeding a ceiling — used to maximize loudness safely.' },
    { term: 'Dithering', cat: 'Mastering', def: 'Tiny added noise when reducing bit depth (e.g. to 16-bit) to avoid quantization distortion.' },
    { term: 'Stereo image', cat: 'Mastering', def: 'The perceived width and placement of sound across the left–right field.' },
    { term: 'Pattern', cat: 'Workflow', def: 'A reusable block of notes/steps in the Channel Rack, painted into the Playlist to arrange a song.' },
    { term: 'Mixer track', cat: 'Routing', def: 'A channel in the Mixer that hosts level, pan, and effect slots; channels are routed to it for processing.' },
    { term: 'Freezing / rendering', cat: 'Performance', def: 'Bouncing a CPU-heavy channel to audio so it no longer needs live processing.' },
  ];

  /* ------------------------- ACHIEVEMENTS ------------------------------- */
  const ACHIEVEMENTS = [
    { id: 'first-lesson', icon: '🌱', name: 'First Steps', desc: 'Complete your first lesson.', test: (s) => Object.keys(s.completedLessons).length >= 1 },
    { id: 'week-one', icon: '🧭', name: 'Foundations Laid', desc: 'Complete all of Week 1.', test: (s) => weekComplete(s, 1) },
    { id: 'five-lessons', icon: '📚', name: 'Getting Serious', desc: 'Complete 5 lessons.', test: (s) => Object.keys(s.completedLessons).length >= 5 },
    { id: 'half-course', icon: '⚡', name: 'Halfway There', desc: 'Complete 50% of all lessons.', test: (s) => Object.keys(s.completedLessons).length >= Math.ceil(totalLessons() / 2) },
    { id: 'graduate', icon: '🎓', name: 'Mastery Graduate', desc: 'Complete every lesson in the course.', test: (s) => Object.keys(s.completedLessons).length >= totalLessons() },
    { id: 'quiz-ace', icon: '💯', name: 'Quiz Ace', desc: 'Score 100% on any quiz.', test: (s) => Object.values(s.quizScores).some((q) => q.best >= 100) },
    { id: 'quiz-grind', icon: '🧠', name: 'Knowledge Tested', desc: 'Pass 5 different quizzes.', test: (s) => Object.values(s.quizScores).filter((q) => q.best >= 70).length >= 5 },
    { id: 'streak-3', icon: '🔥', name: 'On a Roll', desc: 'Reach a 3-day streak.', test: (s) => (s.streak.best || s.streak.count) >= 3 },
    { id: 'streak-7', icon: '🗓️', name: 'Week Warrior', desc: 'Reach a 7-day streak.', test: (s) => (s.streak.best || s.streak.count) >= 7 },
    { id: 'practice-first', icon: '⏱️', name: 'Hands On', desc: 'Log your first practice session.', test: (s) => s.practice.length >= 1 },
    { id: 'practice-10', icon: '🛠️', name: 'Dedicated', desc: 'Log 10 practice sessions.', test: (s) => s.practice.length >= 10 },
    { id: 'study-5h', icon: '🕔', name: '5-Hour Focus', desc: 'Accumulate 5 hours on the study timer.', test: (s) => s.study.totalSeconds >= 5 * 3600 },
    { id: 'note-taker', icon: '✍️', name: 'Note Taker', desc: 'Write 5 notes or journal entries.', test: (s) => (s.notes.personal.length + s.notes.journal.length + s.notes.tips.length) >= 5 },
    { id: 'video-watch', icon: '📺', name: 'Visual Learner', desc: 'Mark 10 videos as watched.', test: (s) => Object.keys(s.videos.watched).length >= 10 },
    { id: 'level-5', icon: '⭐', name: 'Producer', desc: 'Reach Level 5.', test: (s) => levelInfo(s.xp).lvl >= 5 },
    { id: 'level-10', icon: '🏆', name: 'Studio Pro', desc: 'Reach Level 10.', test: (s) => levelInfo(s.xp).lvl >= 10 },
  ];

  /* --------------------------- LEVELS ----------------------------------- */
  function titleFor(lvl) {
    if (lvl >= 18) return 'FL Master';
    if (lvl >= 14) return 'Studio Pro';
    if (lvl >= 11) return 'Mastering Tech';
    if (lvl >= 8) return 'Mix Engineer';
    if (lvl >= 5) return 'Producer';
    if (lvl >= 3) return 'Beat Tinkerer';
    return 'Novice';
  }
  /** Convert total XP into level / progress. Each level costs ~18% more. */
  function levelInfo(xp) {
    let lvl = 1, need = 200, acc = 0;
    while (xp >= acc + need) { acc += need; lvl++; need = Math.round(need * 1.18); }
    const into = xp - acc;
    return { lvl, into, span: need, pct: need ? into / need : 0, title: titleFor(lvl) };
  }

  /* ==========================================================================
     3. STORE  — localStorage-backed state with debounced autosave
     ======================================================================== */
  const SAVE_KEY = 'flsm.v1';

  function defaultState() {
    return {
      version: 1,
      xp: 0,
      completedLessons: {},   // "1.1": ISO timestamp
      quizScores: {},         // "1.1": { best: 0-100, attempts: n }
      flashDone: {},          // "1.1": true when deck reviewed once
      videos: { watched: {}, saved: {}, notes: {} }, // keyed "1.1:beginner"
      notes: { lesson: {}, personal: [], journal: [], tips: [] },
      practice: [],           // { id, date, minutes, topic, weak, strong }
      streak: { count: 0, best: 0, last: null },
      study: { totalSeconds: 0 },
      achievements: {},       // id: ISO timestamp
      createdAt: new Date().toISOString(),
      lastActive: new Date().toISOString(),
    };
  }

  let state = defaultState();
  let saveTimer = null;

  const Store = {
    load() {
      try {
        const raw = localStorage.getItem(SAVE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          // Shallow-merge against defaults so new fields never break old saves.
          state = deepMerge(defaultState(), parsed);
        }
      } catch (e) {
        console.warn('Could not load save, starting fresh.', e);
        state = defaultState();
      }
    },
    save(immediate) {
      state.lastActive = new Date().toISOString();
      if (immediate) {
        clearTimeout(saveTimer); saveTimer = null;
        try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch (e) { /* quota */ }
        return;
      }
      clearTimeout(saveTimer);
      saveTimer = setTimeout(() => {
        try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch (e) { /* quota */ }
      }, 400);
    },
    reset() {
      state = defaultState();
      this.save(true);
    },
  };

  function deepMerge(base, over) {
    if (Array.isArray(base)) return Array.isArray(over) ? over : base;
    if (typeof base === 'object' && base) {
      const out = { ...base };
      for (const k in base) if (over && k in over) out[k] = deepMerge(base[k], over[k]);
      // preserve keys present only in saved data (e.g. dynamic maps)
      if (over) for (const k in over) if (!(k in out)) out[k] = over[k];
      return out;
    }
    return over === undefined ? base : over;
  }

  /* ==========================================================================
     COURSE LOOKUPS  (declared as functions so they hoist for ACHIEVEMENTS)
     ======================================================================== */
  function totalLessons() { return COURSE.reduce((n, w) => n + w.lessons.length, 0); }
  function findLesson(id) {
    for (const w of COURSE) { const l = w.lessons.find((x) => x.id === id); if (l) return { week: w, lesson: l }; }
    return null;
  }
  function weekById(id) { return COURSE.find((w) => w.id === Number(id)); }
  function weekProgress(s, weekId) {
    const w = weekById(weekId); if (!w) return { done: 0, total: 0, pct: 0 };
    const done = w.lessons.filter((l) => s.completedLessons[l.id]).length;
    return { done, total: w.lessons.length, pct: w.lessons.length ? done / w.lessons.length : 0 };
  }
  function weekComplete(s, weekId) { const p = weekProgress(s, weekId); return p.total > 0 && p.done === p.total; }

  /* ==========================================================================
     4. GAMIFY
     ======================================================================== */
  function awardXP(amount, reason) {
    if (amount <= 0) return;
    const before = levelInfo(state.xp).lvl;
    state.xp += amount;
    const after = levelInfo(state.xp);
    Store.save();
    updateTopbar();
    toast('✨', `+${amount} XP`, reason || '');
    if (after.lvl > before) {
      toast('🎉', `Level ${after.lvl} — ${after.title}!`, 'You leveled up.');
    }
    checkAchievements();
  }

  function touchStreak() {
    const t = todayKey();
    const last = state.streak.last;
    if (last === t) return; // already counted today
    if (last) {
      const diff = Math.round((new Date(t) - new Date(last)) / 86400000);
      state.streak.count = diff === 1 ? state.streak.count + 1 : 1;
    } else {
      state.streak.count = 1;
    }
    state.streak.last = t;
    state.streak.best = Math.max(state.streak.best || 0, state.streak.count);
    Store.save();
  }

  function checkAchievements() {
    let newly = false;
    ACHIEVEMENTS.forEach((a) => {
      if (!state.achievements[a.id] && a.test(state)) {
        state.achievements[a.id] = new Date().toISOString();
        newly = true;
        toast(a.icon, 'Achievement unlocked!', a.name);
      }
    });
    if (newly) Store.save();
  }

  function completeLesson(id) {
    if (state.completedLessons[id]) return false;
    state.completedLessons[id] = new Date().toISOString();
    touchStreak();
    awardXP(60, 'Lesson complete');
    return true;
  }

  /* ==========================================================================
     5. COMPONENTS
     ======================================================================== */
  // ---- Toast ----
  function toast(ico, title, body) {
    const host = $('#toast-host');
    const el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = `<span class="toast__ico">${ico}</span><div><strong>${esc(title)}</strong>${body ? `<p>${esc(body)}</p>` : ''}</div>`;
    host.appendChild(el);
    setTimeout(() => {
      el.classList.add('is-leaving');
      el.addEventListener('animationend', () => el.remove(), { once: true });
    }, 3200);
  }

  // ---- Modal confirm ----
  function confirmModal(title, body, onYes, yesLabel = 'Confirm') {
    const host = $('#modal-host');
    host.hidden = false;
    host.innerHTML = `
      <div class="modal" role="dialog" aria-modal="true">
        <h3>${esc(title)}</h3>
        <p>${esc(body)}</p>
        <div class="modal__actions">
          <button class="btn btn--ghost" data-act="cancel">Cancel</button>
          <button class="btn btn--danger" data-act="yes">${esc(yesLabel)}</button>
        </div>
      </div>`;
    const close = () => { host.hidden = true; host.innerHTML = ''; };
    host.onclick = (e) => { if (e.target === host || e.target.dataset.act === 'cancel') close(); };
    $('[data-act="yes"]', host).onclick = () => { close(); onYes(); };
  }

  // ---- Tooltip (delegated) ----
  (function initTooltip() {
    const tip = $('#tooltip');
    document.addEventListener('mouseover', (e) => {
      const t = e.target.closest('[data-tip]');
      if (!t) return;
      tip.textContent = t.dataset.tip;
      tip.hidden = false;
      const r = t.getBoundingClientRect();
      tip.style.left = Math.min(window.innerWidth - 270, r.left) + 'px';
      tip.style.top = (r.bottom + 8) + 'px';
    });
    document.addEventListener('mouseout', (e) => {
      if (e.target.closest('[data-tip]')) tip.hidden = true;
    });
  })();

  // ---- Frequency-band diagram (educational, used in EQ lessons) ----
  function freqDiagram() {
    const bands = [
      { n: 'Sub', r: '20–60 Hz', c: '#6a5acd', d: 'Felt more than heard' },
      { n: 'Bass', r: '60–250 Hz', c: '#5aa9ff', d: 'Weight & power' },
      { n: 'Low-mid', r: '250–500 Hz', c: '#43d19e', d: 'Warmth / mud' },
      { n: 'Mid', r: '500 Hz–2 kHz', c: '#a4d24a', d: 'Body & tone' },
      { n: 'High-mid', r: '2–5 kHz', c: '#ffce4f', d: 'Presence / bite' },
      { n: 'Presence', r: '5–8 kHz', c: '#ff9d4d', d: 'Clarity / harsh' },
      { n: 'Air', r: '8–20 kHz', c: '#ff7a8a', d: 'Sparkle / air' },
    ];
    return `<div class="diagram"><div class="diagram__title">The frequency spectrum — hover a band</div>
      <div class="freqband">${bands.map((b) => `<div style="background:${b.c}" data-tip="${b.d}">${b.n}<small>${b.r}</small></div>`).join('')}</div></div>`;
  }

  // ---- Knob diagram ----
  function knobDiagram(knobs, title) {
    return `<div class="diagram"><div class="diagram__title">${esc(title || 'Controls')}</div>
      <div class="knob-row">${knobs.map((k) => `<div class="knob"><div class="knob__dial" style="--deg:${k.deg}deg"></div>${esc(k.label)}</div>`).join('')}</div></div>`;
  }

  // ---- Render a content-block array into HTML ----
  function renderBlocks(blocks) {
    return blocks.map((b) => {
      switch (b.t) {
        case 'p':       return `<p>${b.x}</p>`;
        case 'h':       return `<h3>${b.x}</h3>`;
        case 'h4':      return `<h4>${b.x}</h4>`;
        case 'list':    return `<ul>${b.x.map((i) => `<li>${i}</li>`).join('')}</ul>`;
        case 'steps':   return `<ol class="steps">${b.x.map((i) => `<li>${i}</li>`).join('')}</ol>`;
        case 'callout': {
          const k = b.k || 'info';
          const ico = { tip: '💡', warn: '⚠️', info: 'ℹ️', freedom: '🎨' }[k] || 'ℹ️';
          return `<div class="callout callout--${k}"><span class="callout__ico">${ico}</span><div><strong>${b.title || ''}</strong><p>${b.x}</p></div></div>`;
        }
        case 'freq':    return freqDiagram();
        case 'signal':  return `<div class="diagram"><div class="diagram__title">Signal flow</div><div class="signalflow">${b.x.map((n, i) => `${i ? '<span class="arrow">→</span>' : ''}<span class="node">${n}</span>`).join('')}</div></div>`;
        case 'knobs':   return knobDiagram(b.x, b.title);
        default:        return '';
      }
    }).join('');
  }

  // ---- Video card ----
  function videoCard(lessonId, level, vid) {
    const key = `${lessonId}:${level}`;
    const watched = !!state.videos.watched[key];
    const saved = !!state.videos.saved[key];
    const note = state.videos.notes[key] || '';
    let media;
    if (vid.kind === 'embed') {
      media = `<div class="video-card__frame"><iframe loading="lazy" src="https://www.youtube-nocookie.com/embed/${esc(vid.id)}" title="${esc(vid.label)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>`;
    } else {
      const url = 'https://www.youtube.com/results?search_query=' + encodeURIComponent(vid.q);
      media = `<a class="video-search" href="${url}" target="_blank" rel="noopener" data-watch="${key}">
        <span class="yt">▶️</span>
        <strong>Open curated YouTube search</strong>
        <span style="font-size:.78rem;color:var(--text-dim)">“${esc(vid.q)}”</span>
      </a>`;
    }
    return `<div class="video-card" data-vkey="${key}">
      <div class="video-card__level lvl-${level}">${level === 'beginner' ? '●' : level === 'intermediate' ? '●●' : '●●●'} ${level}</div>
      ${media}
      <div class="video-card__body">
        <div class="video-card__title">${esc(vid.label)}</div>
        <div class="video-card__actions">
          <button class="btn btn--sm ${watched ? 'btn--primary' : ''}" data-act="watch" data-key="${key}">${watched ? '✓ Watched' : 'Mark watched'}</button>
          <button class="btn btn--sm ${saved ? 'btn--primary' : ''}" data-act="save" data-key="${key}">${saved ? '★ Saved' : '☆ Save'}</button>
          <button class="btn btn--sm" data-act="note-toggle" data-key="${key}">📝 Notes</button>
        </div>
        <textarea class="input video-note" data-note="${key}" placeholder="Notes on this video…" hidden>${esc(note)}</textarea>
      </div>
    </div>`;
  }

  /* ==========================================================================
     6. VIEWS
     Each view returns { html, after } — after() binds events post-render.
     ======================================================================== */
  const Views = {};

  // ----------------------------- DASHBOARD -----------------------------
  Views.dashboard = function () {
    const done = Object.keys(state.completedLessons).length;
    const total = totalLessons();
    const pct = total ? Math.round((done / total) * 100) : 0;
    const li = levelInfo(state.xp);
    const next = firstIncompleteLesson();
    const ach = Object.keys(state.achievements).length;

    const continueCard = next
      ? `<div class="card continue-card">
           <div class="thumb">${weekById(next.id.split('.')[0]).icon}</div>
           <div style="flex:1;min-width:200px">
             <div class="eyebrow">Continue where you left off</div>
             <h3 style="margin:2px 0">${esc(next.title)}</h3>
             <p style="color:var(--text-dim);font-size:.85rem">Week ${next.id.split('.')[0]} · ${next.minutes} min</p>
           </div>
           <a class="btn btn--primary" href="#/lesson/${next.id}">Resume →</a>
         </div>`
      : `<div class="card continue-card"><div class="thumb">🎓</div><div style="flex:1"><div class="eyebrow">All done</div><h3 style="margin:2px 0">You completed every lesson</h3><p style="color:var(--text-dim);font-size:.85rem">Revisit any week to sharpen up.</p></div><a class="btn" href="#/curriculum">Browse</a></div>`;

    const weekStrips = COURSE.map((w) => {
      const p = weekProgress(state, w.id);
      return `<a class="card card--hover" href="#/week/${w.id}" style="--accent:${w.accent}">
        <div class="week-card__top"><div class="week-badge" style="background:${w.accent}">${w.id}</div>
          <div><h3>${esc(w.title)}</h3><div class="week-card__sub">${w.lessons.length} lessons</div></div></div>
        <div class="bar"><div class="bar__fill" style="width:${Math.round(p.pct * 100)}%;background:${w.accent}"></div></div>
        <div class="week-card__pct"><span>${p.done}/${p.total} done</span><span>${Math.round(p.pct * 100)}%</span></div>
      </a>`;
    }).join('');

    return {
      html: `
        <section class="hero">
          <div class="eyebrow">FL Studio Mastery</div>
          <h1>Welcome back, producer.</h1>
          <p>A 12-week, hands-on path to using FL Studio like a professional — interface, recording, mixing, and mastering. Tools and technique only; your creative choices stay yours.</p>
          <div class="hero__row">
            ${next ? `<a class="btn btn--primary" href="#/lesson/${next.id}">▶ Continue learning</a>` : ''}
            <a class="btn" href="#/curriculum">Browse curriculum</a>
            <a class="btn btn--ghost" href="#/skilltree">View skill tree</a>
          </div>
        </section>

        <div class="stat-grid">
          <div class="stat"><span class="stat__ico">📈</span><div class="stat__val">${pct}<span>%</span></div><div class="stat__label">Course complete</div></div>
          <div class="stat"><span class="stat__ico">✅</span><div class="stat__val">${done}<span>/${total}</span></div><div class="stat__label">Lessons done</div></div>
          <div class="stat"><span class="stat__ico">⭐</span><div class="stat__val">${li.lvl}</div><div class="stat__label">${li.title}</div></div>
          <div class="stat"><span class="stat__ico">🔥</span><div class="stat__val">${state.streak.count}</div><div class="stat__label">Day streak</div></div>
          <div class="stat"><span class="stat__ico">🕒</span><div class="stat__val">${fmtDuration(state.study.totalSeconds)}</div><div class="stat__label">Studied</div></div>
          <div class="stat"><span class="stat__ico">🏅</span><div class="stat__val">${ach}<span>/${ACHIEVEMENTS.length}</span></div><div class="stat__label">Badges</div></div>
        </div>

        ${continueCard}

        <div class="section-head" style="margin-top:28px"><div><div class="eyebrow">The path</div><h2>12-Week Curriculum</h2></div><a class="btn btn--sm" href="#/curriculum">See all</a></div>
        <div class="grid grid--auto">${weekStrips}</div>
      `,
      after() {},
    };
  };

  // ----------------------------- CURRICULUM ----------------------------
  Views.curriculum = function () {
    const cards = COURSE.map((w) => {
      const p = weekProgress(state, w.id);
      const mins = w.lessons.reduce((n, l) => n + l.minutes, 0);
      return `<a class="card card--hover week-card" href="#/week/${w.id}" style="--accent:${w.accent}">
        <div class="week-card__top"><div class="week-badge" style="background:${w.accent}">${w.id}</div>
          <div><h3>${esc(w.title)}</h3><div class="week-card__sub">${w.icon} ${w.lessons.length} lessons · ~${mins} min</div></div></div>
        <p class="week-card__lessons">${esc(w.summary)}</p>
        <div class="bar"><div class="bar__fill" style="width:${Math.round(p.pct * 100)}%;background:${w.accent}"></div></div>
        <div class="week-card__pct"><span>${p.done}/${p.total} lessons</span><span>${weekComplete(state, w.id) ? '✓ Complete' : Math.round(p.pct * 100) + '%'}</span></div>
      </a>`;
    }).join('');
    return {
      html: `<div class="section-head"><div><div class="eyebrow">Beginner → Advanced</div><h2>Full Curriculum</h2><p>Twelve weeks, building skills in order. Work at 7–10 hours per week.</p></div></div>
        <div class="grid grid--auto">${cards}</div>`,
      after() {},
    };
  };

  // ------------------------------- WEEK --------------------------------
  Views.week = function (weekId) {
    const w = weekById(weekId);
    if (!w) return notFound();
    const p = weekProgress(state, w.id);
    const rows = w.lessons.map((l) => {
      const dn = !!state.completedLessons[l.id];
      const qs = state.quizScores[l.id];
      return `<a class="lesson-row ${dn ? 'is-done' : ''}" href="#/lesson/${l.id}">
        <div class="lesson-row__check">✓</div>
        <div class="lesson-row__body"><h4>${esc(l.title)}</h4><p>${l.objectives.length} objectives · ${l.flashcards.length} cards · ${l.quiz.length} quiz Qs</p></div>
        <div class="lesson-row__meta">${qs ? `<span class="tag">Quiz ${qs.best}%</span>` : ''}<span>${l.minutes} min</span><span>›</span></div>
      </a>`;
    }).join('');
    return {
      html: `<div class="lesson-header" style="--accent:${w.accent}">
          <div class="crumb"><a href="#/curriculum">Curriculum</a> › Week ${w.id}</div>
          <h1>${w.icon} ${esc(w.title)}</h1>
          <p style="color:var(--text-soft);margin-top:6px;max-width:60ch">${esc(w.summary)}</p>
          <div class="bar" style="margin-top:16px;max-width:420px"><div class="bar__fill" style="width:${Math.round(p.pct * 100)}%;background:${w.accent}"></div></div>
          <div style="font-size:.8rem;color:var(--text-dim);margin-top:6px">${p.done} of ${p.total} lessons complete</div>
        </div>
        <div class="grid" style="gap:12px">${rows}</div>`,
      after() {},
    };
  };

  // ------------------------------ LESSON -------------------------------
  Views.lesson = function (lessonId) {
    const found = findLesson(lessonId);
    if (!found) return notFound();
    const { week, lesson } = found;
    let tab = 'learn';

    // ephemeral per-view state for flashcards & quiz
    let flashIdx = 0, flashFlipped = false;
    const quizState = { idx: 0, answered: false, correct: 0, finished: false, picks: {} };

    const tabsDef = [
      { id: 'learn', label: 'Learn' },
      { id: 'videos', label: 'Videos', badge: 3 },
      { id: 'drills', label: 'Drills', badge: lesson.drills.length },
      { id: 'flash', label: 'Flashcards', badge: lesson.flashcards.length },
      { id: 'quiz', label: 'Quiz', badge: lesson.quiz.length },
    ];

    function header() {
      const dn = !!state.completedLessons[lesson.id];
      const idx = week.lessons.findIndex((l) => l.id === lesson.id);
      const prev = week.lessons[idx - 1];
      const next = week.lessons[idx + 1];
      return `<div class="lesson-header" style="--accent:${week.accent}">
        <div class="crumb"><a href="#/curriculum">Curriculum</a> › <a href="#/week/${week.id}">Week ${week.id}</a> › ${esc(lesson.title)}</div>
        <h1>${esc(lesson.title)}</h1>
        <div class="objectives"><strong>You will be able to</strong>
          <ul>${lesson.objectives.map((o) => `<li>${esc(o)}</li>`).join('')}</ul></div>
        <div style="display:flex;gap:10px;margin-top:14px;flex-wrap:wrap;align-items:center">
          <button class="btn ${dn ? 'btn--primary' : ''}" id="complete-btn">${dn ? '✓ Completed' : 'Mark lesson complete (+60 XP)'}</button>
          ${prev ? `<a class="btn btn--ghost btn--sm" href="#/lesson/${prev.id}">‹ Prev</a>` : ''}
          ${next ? `<a class="btn btn--ghost btn--sm" href="#/lesson/${next.id}">Next ›</a>` : ''}
        </div>
      </div>`;
    }

    function tabsBar() {
      return `<div class="tabs">${tabsDef.map((t) => `<button class="tab ${t.id === tab ? 'is-active' : ''}" data-tab="${t.id}">${t.label}${t.badge ? `<span class="tab__badge">${t.badge}</span>` : ''}</button>`).join('')}</div>`;
    }

    function panel() {
      if (tab === 'learn') return `<div class="tabpanel"><div class="content">${renderBlocks(lesson.content)}</div>
        <div style="margin-top:24px"><a class="btn" data-gotab="videos">Watch related videos →</a></div></div>`;
      if (tab === 'videos') return `<div class="tabpanel"><div class="video-grid">
        ${videoCard(lesson.id, 'beginner', lesson.videos.beginner)}
        ${videoCard(lesson.id, 'intermediate', lesson.videos.intermediate)}
        ${videoCard(lesson.id, 'advanced', lesson.videos.advanced)}
      </div><p style="color:var(--text-dim);font-size:.82rem;margin-top:14px">Tip: mark videos watched and jot notes — they save automatically and appear in your stats.</p></div>`;
      if (tab === 'drills') return `<div class="tabpanel">${lesson.drills.map((d, i) => `
        <div class="drill"><div class="drill__head"><h4>${esc(d.title)}</h4><span class="drill__time">~${d.minutes} min</span></div>
        <ol class="steps">${d.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
        <button class="btn btn--sm" data-drill="${i}">Log this drill (+25 XP)</button></div>`).join('')}
        <div class="callout callout--freedom"><span class="callout__ico">🎨</span><div><strong>Practice, your way</strong><p>Drills build technique with the tool. What you create while practicing is entirely up to you.</p></div></div></div>`;
      if (tab === 'flash') return `<div class="tabpanel flash-wrap" id="flash-wrap"></div>`;
      if (tab === 'quiz') return `<div class="tabpanel quiz" id="quiz-wrap"></div>`;
      return '';
    }

    function render() {
      app.innerHTML = header() + tabsBar() + `<div id="panel-host">${panel()}</div>`;
      bind();
      if (tab === 'flash') renderFlash();
      if (tab === 'quiz') renderQuiz();
    }

    function renderPanelOnly() {
      $('#panel-host').innerHTML = panel();
      $$('.tab').forEach((t) => t.classList.toggle('is-active', t.dataset.tab === tab));
      bindPanel();
      if (tab === 'flash') renderFlash();
      if (tab === 'quiz') renderQuiz();
    }

    // ---- Flashcards ----
    function renderFlash() {
      const wrap = $('#flash-wrap'); if (!wrap) return;
      const c = lesson.flashcards[flashIdx];
      wrap.innerHTML = `
        <div class="flashcard ${flashFlipped ? 'is-flipped' : ''}" id="flashcard">
          <div class="flashcard__inner">
            <div class="flashcard__face flashcard__front"><span class="lbl">Prompt</span><div class="q">${esc(c.front)}</div><span class="flashcard__hint">click to flip</span></div>
            <div class="flashcard__face flashcard__back"><span class="lbl">Answer</span><div class="a">${esc(c.back)}</div><span class="flashcard__hint">click to flip</span></div>
          </div>
        </div>
        <div class="flash-nav">
          <button class="btn btn--sm" id="flash-prev">‹ Back</button>
          <span class="flash-progress">${flashIdx + 1} / ${lesson.flashcards.length}</span>
          <button class="btn btn--sm btn--primary" id="flash-next">${flashIdx === lesson.flashcards.length - 1 ? 'Finish' : 'Next ›'}</button>
        </div>`;
      $('#flashcard').onclick = () => { flashFlipped = !flashFlipped; $('#flashcard').classList.toggle('is-flipped'); };
      $('#flash-prev').onclick = () => { if (flashIdx > 0) { flashIdx--; flashFlipped = false; renderFlash(); } };
      $('#flash-next').onclick = () => {
        if (flashIdx < lesson.flashcards.length - 1) { flashIdx++; flashFlipped = false; renderFlash(); }
        else {
          if (!state.flashDone[lesson.id]) { state.flashDone[lesson.id] = true; awardXP(15, 'Flashcard deck reviewed'); }
          else toast('✅', 'Deck reviewed', 'Nice repetition.');
        }
      };
    }

    // ---- Quiz ----
    function renderQuiz() {
      const wrap = $('#quiz-wrap'); if (!wrap) return;
      if (quizState.finished) {
        const score = Math.round((quizState.correct / lesson.quiz.length) * 100);
        const pass = score >= 70;
        wrap.innerHTML = `<div class="quiz__result">
          <div class="quiz__score" style="color:${pass ? 'var(--good)' : 'var(--warn)'}">${score}%</div>
          <p style="color:var(--text-soft)">${quizState.correct} / ${lesson.quiz.length} correct — ${pass ? 'passed! 🎉' : 'keep going, review and retry.'}</p>
          <div style="display:flex;gap:10px;justify-content:center;margin-top:16px">
            <button class="btn btn--primary" id="quiz-retry">Retry quiz</button>
            <button class="btn" data-gotab="learn">Review lesson</button>
          </div></div>`;
        $('#quiz-retry').onclick = () => { Object.assign(quizState, { idx: 0, answered: false, correct: 0, finished: false, picks: {} }); renderQuiz(); };
        // record score
        const rec = state.quizScores[lesson.id] || { best: 0, attempts: 0 };
        rec.attempts++;
        const improved = score > rec.best;
        rec.best = Math.max(rec.best, score);
        state.quizScores[lesson.id] = rec;
        Store.save();
        if (pass && improved) awardXP(Math.round(score / 2), 'Quiz passed');
        if (pass) { completeLesson(lesson.id); }
        checkAchievements();
        bindPanel();
        return;
      }
      const q = lesson.quiz[quizState.idx];
      wrap.innerHTML = `
        <div class="quiz__progress"><span class="eyebrow">Question ${quizState.idx + 1} of ${lesson.quiz.length}</span>
          <span class="flash-progress">${quizState.correct} correct</span></div>
        <div class="quiz__q">${esc(q.q)}</div>
        <div class="quiz__opts">${q.opts.map((o, i) => `<button class="quiz__opt" data-opt="${i}"><span class="mark"></span><span>${esc(o)}</span></button>`).join('')}</div>
        <div id="quiz-explain"></div>
        <div id="quiz-foot" style="margin-top:18px"></div>`;
      $$('.quiz__opt', wrap).forEach((btn) => {
        btn.onclick = () => {
          if (quizState.answered) return;
          quizState.answered = true;
          const pick = Number(btn.dataset.opt);
          quizState.picks[quizState.idx] = pick;
          const correct = q.answer;
          if (pick === correct) quizState.correct++;
          $$('.quiz__opt', wrap).forEach((b, i) => {
            b.setAttribute('disabled', '');
            if (i === correct) b.classList.add('is-correct');
            if (i === pick && pick !== correct) b.classList.add('is-wrong');
          });
          $('#quiz-explain', wrap).innerHTML = `<div class="quiz__explain"><strong>${pick === correct ? '✓ Correct. ' : '✗ Not quite. '}</strong>${esc(q.explain)}</div>`;
          const last = quizState.idx === lesson.quiz.length - 1;
          $('#quiz-foot', wrap).innerHTML = `<button class="btn btn--primary" id="quiz-next">${last ? 'See results' : 'Next question ›'}</button>`;
          $('#quiz-next').onclick = () => {
            if (last) { quizState.finished = true; }
            else { quizState.idx++; quizState.answered = false; }
            renderQuiz();
          };
        };
      });
    }

    // ---- event binding ----
    function bind() {
      $('#complete-btn').onclick = () => {
        if (completeLesson(lesson.id)) render();
        else toast('✓', 'Already completed', '');
      };
      $$('.tab').forEach((t) => t.onclick = () => { tab = t.dataset.tab; renderPanelOnly(); });
      bindPanel();
    }

    function bindPanel() {
      $$('[data-gotab]').forEach((b) => b.onclick = () => { tab = b.dataset.gotab; renderPanelOnly(); });
      // videos
      $$('[data-act="watch"]').forEach((b) => b.onclick = () => {
        const k = b.dataset.key;
        if (state.videos.watched[k]) delete state.videos.watched[k];
        else { state.videos.watched[k] = true; awardXP(5, 'Video watched'); }
        Store.save(); renderPanelOnly();
      });
      $$('[data-act="save"]').forEach((b) => b.onclick = () => {
        const k = b.dataset.key;
        if (state.videos.saved[k]) delete state.videos.saved[k]; else state.videos.saved[k] = true;
        Store.save(); renderPanelOnly();
      });
      $$('[data-act="note-toggle"]').forEach((b) => b.onclick = () => {
        const ta = $(`[data-note="${b.dataset.key}"]`); if (ta) { ta.hidden = !ta.hidden; if (!ta.hidden) ta.focus(); }
      });
      $$('[data-note]').forEach((ta) => ta.oninput = () => { state.videos.notes[ta.dataset.note] = ta.value; Store.save(); });
      // mark search-link videos watched when opened
      $$('[data-watch]').forEach((a) => a.addEventListener('click', () => {
        const k = a.dataset.watch;
        if (!state.videos.watched[k]) { state.videos.watched[k] = true; Store.save(); }
      }));
      // drills
      $$('[data-drill]').forEach((b) => b.onclick = () => { awardXP(25, 'Drill practiced'); touchStreak(); b.textContent = '✓ Logged'; b.setAttribute('disabled', ''); });
    }

    return { html: '', after() { render(); } };
  };

  // ----------------------------- SKILL TREE ----------------------------
  Views.skilltree = function () {
    const nodes = COURSE.map((w, i) => {
      const p = weekProgress(state, w.id);
      const prevComplete = i === 0 ? true : weekComplete(state, COURSE[i - 1].id);
      const locked = !prevComplete && p.done === 0;
      const C = 2 * Math.PI * 26;
      const off = C * (1 - p.pct);
      const cls = weekComplete(state, w.id) ? 'is-complete' : locked ? 'is-locked' : '';
      return `<a class="tree-node ${cls}" href="#/week/${w.id}" style="--accent:${w.accent}">
        ${locked ? '<span class="lock">🔒</span>' : weekComplete(state, w.id) ? '<span class="lock">✓</span>' : ''}
        <div class="tree-node__ring">
          <svg viewBox="0 0 64 64" width="64" height="64">
            <circle cx="32" cy="32" r="26" fill="none" stroke="var(--surface-3)" stroke-width="5"></circle>
            <circle cx="32" cy="32" r="26" fill="none" stroke="${w.accent}" stroke-width="5" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${off}"></circle>
          </svg>
          <div class="tree-node__num">${w.id}</div>
        </div>
        <h4>${esc(w.title)}</h4>
        <small>${p.done}/${p.total} lessons</small>
      </a>`;
    }).join('');
    return {
      html: `<div class="section-head"><div><div class="eyebrow">Your journey</div><h2>Skill Tree</h2><p>Each ring fills as you complete a week. Progress unlocks the path — but you can jump anywhere.</p></div></div>
        <div class="tree">${nodes}</div>`,
      after() {},
    };
  };

  // ----------------------------- PRACTICE ------------------------------
  Views.practice = function () {
    function report() {
      const logs = state.practice;
      if (!logs.length) return '';
      const totalMin = logs.reduce((n, l) => n + Number(l.minutes || 0), 0);
      const topics = {};
      const weak = {}; const strong = {};
      logs.forEach((l) => { if (l.topic) topics[l.topic] = (topics[l.topic] || 0) + Number(l.minutes || 0); if (l.weak) weak[l.weak] = (weak[l.weak] || 0) + 1; if (l.strong) strong[l.strong] = (strong[l.strong] || 0) + 1; });
      const topTopic = Object.entries(topics).sort((a, b) => b[1] - a[1])[0];
      const topWeak = Object.entries(weak).sort((a, b) => b[1] - a[1]).slice(0, 3);
      const topStrong = Object.entries(strong).sort((a, b) => b[1] - a[1]).slice(0, 3);
      return `<div class="report-box"><div class="eyebrow">Auto-generated progress report</div>
        <ul>
          <li>You’ve logged <strong>${logs.length}</strong> sessions totaling <strong>${fmtDuration(totalMin * 60)}</strong> of focused practice.</li>
          ${topTopic ? `<li>Most-practiced topic: <strong>${esc(topTopic[0])}</strong> (${topTopic[1]} min).</li>` : ''}
          ${topWeak.length ? `<li>Areas you flagged as weak: ${topWeak.map((w) => `<strong>${esc(w[0])}</strong>`).join(', ')} — consider revisiting those lessons.</li>` : ''}
          ${topStrong.length ? `<li>Your reported strengths: ${topStrong.map((w) => `<strong>${esc(w[0])}</strong>`).join(', ')} — keep them sharp.</li>` : ''}
        </ul></div>`;
    }
    const list = state.practice.slice().reverse().map((l) => `
      <div class="log-row">
        <div class="log-row__date">${prettyDate(l.date)}</div>
        <div><strong>${esc(l.topic || 'Practice')}</strong><div style="font-size:.78rem;color:var(--text-dim)">${l.weak ? 'Weak: ' + esc(l.weak) : ''}${l.weak && l.strong ? ' · ' : ''}${l.strong ? 'Strong: ' + esc(l.strong) : ''}</div></div>
        <div style="display:flex;align-items:center;gap:10px"><span class="log-row__mins">${esc(String(l.minutes))}m</span><button class="iconbtn" data-del="${l.id}" data-tip="Delete">🗑</button></div>
      </div>`).join('') || `<div class="empty"><div class="empty__ico">⏱️</div>No sessions logged yet. Log your first practice session above.</div>`;

    return {
      html: `<div class="section-head"><div><div class="eyebrow">Deliberate practice</div><h2>Practice Tracker</h2><p>Log what you practiced and how it felt. The report updates automatically.</p></div></div>
        <div class="card" style="margin-bottom:22px">
          <div class="grid grid--2">
            <div class="field"><label>Minutes practiced</label><input class="input" id="p-min" type="number" min="1" placeholder="e.g. 45"></div>
            <div class="field"><label>Topic (what did you practice?)</label><input class="input" id="p-topic" placeholder="e.g. Parametric EQ 2, comping"></div>
          </div>
          <div class="grid grid--2">
            <div class="field"><label>A weak area you noticed</label><input class="input" id="p-weak" placeholder="optional"></div>
            <div class="field"><label>A strength you felt</label><input class="input" id="p-strong" placeholder="optional"></div>
          </div>
          <button class="btn btn--primary" id="p-add">Log session (+20 XP)</button>
        </div>
        ${report()}
        <h3 style="margin:18px 0 12px;font-size:1.1rem">History</h3>
        <div id="p-list">${list}</div>`,
      after() {
        $('#p-add').onclick = () => {
          const min = parseInt($('#p-min').value, 10);
          if (!min || min < 1) { toast('⚠️', 'Enter minutes', 'How long did you practice?'); return; }
          state.practice.push({ id: uid(), date: todayKey(), minutes: min, topic: $('#p-topic').value.trim(), weak: $('#p-weak').value.trim(), strong: $('#p-strong').value.trim() });
          touchStreak(); awardXP(20, 'Practice logged'); Router.render();
        };
        $$('[data-del]').forEach((b) => b.onclick = () => {
          state.practice = state.practice.filter((l) => l.id !== b.dataset.del); Store.save(); Router.render();
        });
      },
    };
  };

  // ------------------------------- NOTES -------------------------------
  Views.notes = function () {
    let sub = 'personal';
    const subs = [['personal', '📌 Saved Notes'], ['journal', '📓 Practice Journal'], ['tips', '💡 Saved Tips']];

    function listFor(kind) {
      const arr = state.notes[kind];
      if (!arr.length) return `<div class="empty"><div class="empty__ico">${kind === 'journal' ? '📓' : kind === 'tips' ? '💡' : '📝'}</div>Nothing here yet — add your first entry above.</div>`;
      return arr.slice().reverse().map((n) => `<div class="note-item">
        <div class="note-item__meta"><span>${new Date(n.at).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}</span><button class="iconbtn" data-del="${n.id}" data-tip="Delete">🗑</button></div>
        <p>${esc(n.text)}</p></div>`).join('');
    }

    function render() {
      app.innerHTML = `<div class="section-head"><div><div class="eyebrow">Your second brain</div><h2>Notes &amp; Journal</h2><p>Everything here saves automatically to your browser.</p></div></div>
        <div class="subtabs">${subs.map(([k, l]) => `<button class="subtab ${k === sub ? 'is-active' : ''}" data-sub="${k}">${l}</button>`).join('')}</div>
        <div class="card" style="margin-bottom:20px">
          <div class="field"><label id="note-label"></label><textarea class="input" id="note-input" placeholder="Write something worth keeping…"></textarea></div>
          <button class="btn btn--primary" id="note-add">Save entry</button>
        </div>
        <div id="note-list"></div>`;
      const labels = { personal: 'New note', journal: 'Today’s practice reflection', tips: 'A tip to remember' };
      $('#note-label').textContent = labels[sub];
      $('#note-list').innerHTML = listFor(sub);
      $$('.subtab').forEach((b) => b.onclick = () => { sub = b.dataset.sub; render(); });
      $('#note-add').onclick = () => {
        const v = $('#note-input').value.trim();
        if (!v) return;
        state.notes[sub].push({ id: uid(), text: v, at: new Date().toISOString() });
        Store.save(); checkAchievements();
        if (sub === 'journal') touchStreak();
        render();
        toast('💾', 'Saved', '');
      };
      $$('[data-del]').forEach((b) => b.onclick = () => { state.notes[sub] = state.notes[sub].filter((n) => n.id !== b.dataset.del); Store.save(); render(); });
    }
    return { html: '', after() { render(); } };
  };

  // -------------------------------- FAQ --------------------------------
  Views.faq = function () {
    const tags = ['all', ...Array.from(new Set(FAQ.flatMap((f) => f.tags)))];
    let active = 'all', query = '';
    function list() {
      const q = query.toLowerCase();
      const items = FAQ.filter((f) => (active === 'all' || f.tags.includes(active)) && (!q || f.q.toLowerCase().includes(q) || f.a.toLowerCase().includes(q)));
      if (!items.length) return `<div class="empty"><div class="empty__ico">🔍</div>No questions match “${esc(query)}”.</div>`;
      return `<div class="accordion">${items.map((f) => `<div class="acc-item"><button class="acc-q">${esc(f.q)}<span class="twirl">+</span></button><div class="acc-a"><div class="acc-a__inner">${esc(f.a)}</div></div></div>`).join('')}</div>`;
    }
    function render() {
      app.innerHTML = `<div class="section-head"><div><div class="eyebrow">${FAQ.length} answers</div><h2>FAQ</h2><p>Real beginner-to-intermediate questions, answered in plain language.</p></div></div>
        <div class="search" style="margin-bottom:14px"><input class="input" id="faq-q" placeholder="Search questions…" value="${esc(query)}"></div>
        <div class="cat-filter">${tags.map((t) => `<button class="subtab ${t === active ? 'is-active' : ''}" data-tag="${t}">${t}</button>`).join('')}</div>
        <div id="faq-list">${list()}</div>`;
      const input = $('#faq-q');
      input.oninput = () => { query = input.value; $('#faq-list').innerHTML = list(); bindAcc(); const pos = input.value.length; input.focus(); input.setSelectionRange(pos, pos); };
      $$('[data-tag]').forEach((b) => b.onclick = () => { active = b.dataset.tag; render(); });
      bindAcc();
    }
    function bindAcc() { $$('.acc-q').forEach((b) => b.onclick = () => b.parentElement.classList.toggle('is-open')); }
    return { html: '', after() { render(); } };
  };

  // ------------------------------ GLOSSARY -----------------------------
  Views.glossary = function () {
    const cats = ['all', ...Array.from(new Set(GLOSSARY.map((g) => g.cat))).sort()];
    let active = 'all', query = '';
    function list() {
      const q = query.toLowerCase();
      const items = GLOSSARY.filter((g) => (active === 'all' || g.cat === active) && (!q || g.term.toLowerCase().includes(q) || g.def.toLowerCase().includes(q)))
        .sort((a, b) => a.term.localeCompare(b.term));
      if (!items.length) return `<div class="empty"><div class="empty__ico">🔍</div>No terms match “${esc(query)}”.</div>`;
      return `<dl class="grid grid--2">${items.map((g) => `<div class="card glossary-item"><dt>${esc(g.term)} <span class="tag tag--accent">${esc(g.cat)}</span></dt><dd>${esc(g.def)}</dd></div>`).join('')}</dl>`;
    }
    function render() {
      app.innerHTML = `<div class="section-head"><div><div class="eyebrow">${GLOSSARY.length} terms</div><h2>Knowledge Base</h2><p>A searchable encyclopedia of production, mixing, and FL Studio terms.</p></div></div>
        <div class="search" style="margin-bottom:14px"><input class="input" id="g-q" placeholder="Search terms…" value="${esc(query)}"></div>
        <div class="cat-filter">${cats.map((c) => `<button class="subtab ${c === active ? 'is-active' : ''}" data-cat="${c}">${c}</button>`).join('')}</div>
        <div id="g-list">${list()}</div>`;
      const input = $('#g-q');
      input.oninput = () => { query = input.value; $('#g-list').innerHTML = list(); const pos = input.value.length; input.focus(); input.setSelectionRange(pos, pos); };
      $$('[data-cat]').forEach((b) => b.onclick = () => { active = b.dataset.cat; render(); });
    }
    return { html: '', after() { render(); } };
  };

  // ---------------------------- ACHIEVEMENTS ---------------------------
  Views.achievements = function () {
    const unlocked = Object.keys(state.achievements).length;
    const cards = ACHIEVEMENTS.map((a) => {
      const got = !!state.achievements[a.id];
      return `<div class="badge ${got ? 'is-unlocked' : 'is-locked'}">${got ? '<span class="badge__check">✓</span>' : ''}
        <span class="badge__ico">${a.icon}</span><h4>${esc(a.name)}</h4><p>${esc(a.desc)}</p></div>`;
    }).join('');
    return {
      html: `<div class="section-head"><div><div class="eyebrow">${unlocked} / ${ACHIEVEMENTS.length} unlocked</div><h2>Achievements</h2><p>Milestones unlock automatically as you learn and practice.</p></div></div>
        <div class="bar" style="max-width:420px;margin-bottom:24px"><div class="bar__fill" style="width:${Math.round((unlocked / ACHIEVEMENTS.length) * 100)}%"></div></div>
        <div class="badge-grid">${cards}</div>`,
      after() {},
    };
  };

  function notFound() {
    return { html: `<div class="empty"><div class="empty__ico">🤷</div>That page doesn’t exist. <a href="#/dashboard" style="color:var(--accent-2)">Go to dashboard</a></div>`, after() {} };
  }

  function firstIncompleteLesson() {
    for (const w of COURSE) for (const l of w.lessons) if (!state.completedLessons[l.id]) return l;
    return null;
  }

  /* ==========================================================================
     7. ROUTER
     ======================================================================== */
  const TITLES = { dashboard: 'Dashboard', curriculum: 'Curriculum', skilltree: 'Skill Tree', practice: 'Practice Tracker', notes: 'Notes & Journal', faq: 'FAQ', glossary: 'Knowledge Base', achievements: 'Achievements' };

  const Router = {
    current: 'dashboard',
    parse() {
      const hash = location.hash.replace(/^#\/?/, '');
      const parts = hash.split('/').filter(Boolean);
      return { name: parts[0] || 'dashboard', args: parts.slice(1) };
    },
    render() {
      const { name, args } = this.parse();
      this.current = name;
      let view;
      if (name === 'week') view = Views.week(args[0]);
      else if (name === 'lesson') view = Views.lesson(args.join('/'));
      else view = (Views[name] || notFound)();
      app.innerHTML = view.html;
      view.after && view.after();
      app.focus();
      app.scrollTo ? app.scrollTo(0, 0) : (app.scrollTop = 0);
      window.scrollTo(0, 0);
      // topbar title + active nav
      let title = TITLES[name] || 'FL Studio Mastery';
      if (name === 'week') { const w = weekById(args[0]); title = w ? `Week ${w.id}: ${w.title}` : 'Week'; }
      if (name === 'lesson') { const f = findLesson(args.join('/')); title = f ? f.lesson.title : 'Lesson'; }
      $('#topbar-title').textContent = title;
      $$('.nav__link').forEach((a) => a.classList.toggle('is-active', a.dataset.route === name || (name === 'week' && a.dataset.route === 'curriculum') || (name === 'lesson' && a.dataset.route === 'curriculum')));
      closeSidebar();
    },
  };

  /* ==========================================================================
     8. TIMER + TOPBAR
     ======================================================================== */
  function updateTopbar() {
    const li = levelInfo(state.xp);
    $('#level-num').textContent = li.lvl;
    $('#level-title').textContent = li.title;
    $('#xp-label').textContent = `${state.xp} XP`;
    const C = 113; // 2πr, r=18
    $('#xp-ring-fg').style.strokeDashoffset = C * (1 - li.pct);
    $('#streak-count').textContent = state.streak.count;
    $('#streak-chip').classList.toggle('is-hot', state.streak.count >= 3);
  }

  let timerRunning = false, sessionSeconds = 0, timerInt = null, tickCount = 0;
  function toggleTimer() {
    timerRunning = !timerRunning;
    const btn = $('#timer-toggle');
    btn.textContent = timerRunning ? '⏸' : '▶';
    btn.classList.toggle('is-running', timerRunning);
    if (timerRunning) {
      timerInt = setInterval(() => {
        sessionSeconds++; state.study.totalSeconds++; tickCount++;
        $('#timer-display').textContent = fmtClock(sessionSeconds);
        if (tickCount % 15 === 0) Store.save();
        if (tickCount % 60 === 0) checkAchievements();
      }, 1000);
    } else {
      clearInterval(timerInt); Store.save(true); checkAchievements();
    }
  }

  /* ==========================================================================
     SIDEBAR (mobile)
     ======================================================================== */
  function openSidebar() { $('#sidebar').classList.add('is-open'); $('#scrim').hidden = false; }
  function closeSidebar() { $('#sidebar').classList.remove('is-open'); $('#scrim').hidden = true; }

  /* ==========================================================================
     9. INIT
     ======================================================================== */
  function init() {
    Store.load();
    touchStreak();
    updateTopbar();

    // Routing
    window.addEventListener('hashchange', () => Router.render());
    if (!location.hash) location.hash = '#/dashboard';
    Router.render();

    // Topbar / chrome events
    $('#timer-toggle').addEventListener('click', toggleTimer);
    $('#menu-toggle').addEventListener('click', openSidebar);
    $('#scrim').addEventListener('click', closeSidebar);
    $('#reset-progress').addEventListener('click', () => {
      confirmModal('Reset all progress?', 'This permanently erases your XP, completed lessons, notes, practice log, and achievements from this browser. This cannot be undone.', () => {
        Store.reset(); sessionSeconds = 0; $('#timer-display').textContent = '00:00:00';
        updateTopbar(); location.hash = '#/dashboard'; Router.render();
        toast('🧹', 'Progress reset', 'Starting fresh.');
      }, 'Reset everything');
    });

    // Save on exit
    window.addEventListener('beforeunload', () => Store.save(true));

    // First-visit greeting
    if (Object.keys(state.completedLessons).length === 0 && state.xp === 0) {
      setTimeout(() => toast('👋', 'Welcome to FL Studio Mastery', 'Start with Week 1, Lesson 1.'), 600);
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();

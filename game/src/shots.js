// shots.js — the four staged moments the screenshots are taken from.
// Each one sets the state directly (no walking, no waiting) so a
// screenshot shows exactly the intended beat. main.js applies one when
// the page opens with ?shot=start|play|cat|win.

const Shots = {
  // The opening: Pip by the door, lamp dark, Miso on the rug.
  start(s) {
    s.pipX = 480;
    s.pipTarget = 480;
    say(s, STORY.intro.speaker, STORY.intro.text);
  },

  // Mid-game: both pockets full, Pip beside the table about to pour the oil.
  play(s) {
    s.hasOil = true;
    s.hasMatch = true;
    s.pipX = 655;
    s.pipTarget = 655;
    s.facing = 1;
    say(s, 'Pip', 'Oil in one pocket, matches in the other. Now — the lamp.');
  },

  // Talking to Miso: her line changes with the puzzle, here after the oil.
  cat(s) {
    s.hasOil = true;
    s.pipX = 380;
    s.pipTarget = 380;
    s.facing = -1;
    const line = STORY.cat[1];
    say(s, line.speaker, line.text);
  },

  // The win: lamp lit, beam sweeping, ship in the window.
  win(s) {
    s.hasOil = true;
    s.oilPoured = true;
    s.hasMatch = true;
    s.lit = true;
    s.won = true;
    s.shipX = 210;
    s.beamTime = 2.2;
    s.pipX = 640;
    s.pipTarget = 640;
    s.facing = -1;
    say(s, STORY.win.speaker, STORY.win.text);
  },
};

function applyShot(s, name) {
  const shot = Shots[name];
  if (!shot) return false;
  shot(s);
  return true;
}

const DEFAULT_SONGS = [
  { "Genre": "pop/american", "Playlist": "americaaasss", "Where": "school", "How many times": "less than 10", "when": "morning", "old or new": "old", "Song Title": "Still Into You", "Artist": "Paramore" },
  { "Genre": "rock", "Playlist": "KYS SPOTIFY", "Where": "car", "How many times": "more than 10", "when": "afternoon", "old or new": "new", "Song Title": "Don't Stay", "Artist": "Linkin Park" },
  { "Genre": "kpop", "Playlist": "brother in jesus christ", "Where": "home", "How many times": "more than 10", "when": "night", "old or new": "new", "Song Title": "u and me in arguments", "Artist": "Xdinary Heroes" },
  { "Genre": "pop/american", "Playlist": "americaaasss", "Where": "cafe", "How many times": "more than 10", "when": "afternoon", "old or new": "old", "Song Title": "the cure", "Artist": "olivia rodrigo" },
  { "Genre": "jpop", "Playlist": "KYU", "Where": "car", "How many times": "more than 10", "when": "morning", "old or new": "old", "Song Title": "can't we just be cute?", "Artist": "cutie street" },
  { "Genre": "rock", "Playlist": "KYS SPOTIFY", "Where": "school", "How many times": "less than 10", "when": "afternoon", "old or new": "old", "Song Title": "DYSTOPIA", "Artist": "ONE OK ROCK" },
  { "Genre": "rock", "Playlist": "KYS SPOTIFY", "Where": "car", "How many times": "less than 10", "when": "morning", "old or new": "old", "Song Title": "loud", "Artist": "the home team" },
  { "Genre": "kpop", "Playlist": "brother in jesus christ", "Where": "school", "How many times": "more than 10", "when": "afternoon", "old or new": "new", "Song Title": "Firestarter", "Artist": "KDA" },
  { "Genre": "jpop", "Playlist": "KYU", "Where": "school", "How many times": "less than 10", "when": "morning", "old or new": "old", "Song Title": "I'm a Controversy", "Artist": "ADO" },
  { "Genre": "jpop", "Playlist": "KYU", "Where": "school", "How many times": "less than 10", "when": "afternoon", "old or new": "old", "Song Title": "Young Girl A", "Artist": "Shiina Mota" },
  { "Genre": "kpop", "Playlist": "brother in jesus christ", "Where": "car", "How many times": "more than 10", "when": "morning", "old or new": "new", "Song Title": "you're under arrest", "Artist": "Illit" },
  { "Genre": "jpop", "Playlist": "KYU", "Where": "cafe", "How many times": "more than 10", "when": "night", "old or new": "new", "Song Title": "A Man", "Artist": "A-Hub" },
  { "Genre": "pop/american", "Playlist": "americaaasss", "Where": "car", "How many times": "more than 10", "when": "morning", "old or new": "new", "Song Title": "jealousy", "Artist": "Paris Hilton" },
  { "Genre": "rock", "Playlist": "KYS SPOTIFY", "Where": "home", "How many times": "more than 10", "when": "night", "old or new": "new", "Song Title": "I'M A BLACKHOLE", "Artist": "Odetari" },
  { "Genre": "pop/american", "Playlist": "americaaasss", "Where": "home", "How many times": "less than 10", "when": "night", "old or new": "old", "Song Title": "Diet Mountain Dew", "Artist": "Lana Del Ray" },
  { "Genre": "pop/american", "Playlist": "americaaasss", "Where": "cafe", "How many times": "more than 10", "when": "morning", "old or new": "old", "Song Title": "Meddle About", "Artist": "Chase Atlantic" },
  { "Genre": "kpop", "Playlist": "brother in jesus christ", "Where": "school", "How many times": "more than 10", "when": "afternoon", "old or new": "new", "Song Title": "Lucky Charm", "Artist": "WE GO-6" },
  { "Genre": "rock", "Playlist": "KYS SPOTIFY", "Where": "home", "How many times": "less than 10", "when": "night", "old or new": "old", "Song Title": "3s", "Artist": "MSI" },
  { "Genre": "jpop", "Playlist": "KYU", "Where": "car", "How many times": "less than 10", "when": "night", "old or new": "new", "Song Title": "Sick of House!", "Artist": "ozon" }
];

const STAFF_LEFT = 70;
const STAFF_RIGHT = 1030;
const LINE_SPACING = 11;
const SONGS_PER_ROW = 5;

const canvas = document.getElementById('music-sheet');
const ctx = canvas.getContext('2d');

async function initSheet() {
  let songs = DEFAULT_SONGS;
  try {
    const res = await fetch('songs.json');
    if (res.ok) {
      songs = await res.json();
    }
  } catch (err) {
    // Fallback to DEFAULT_SONGS if opened via file://
  }
  drawMusicSheet(songs);
}

function drawMusicSheet(songs) {
  // Paper background
  ctx.fillStyle = '#fdfbf7';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Title
  ctx.fillStyle = '#181614';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText("MUSIC I'VE LISTENED TO THIS WEEK", canvas.width / 2, 28);

  const totalRows = Math.ceil(songs.length / SONGS_PER_ROW);
  const firstStaffY = 125;
  const rowGap = 150;

  for (let r = 0; r < totalRows; r++) {
    drawStaffLines(firstStaffY + r * rowGap);
  }

  for (let i = 0; i < songs.length; i++) {
    const song = songs[i];
    const row = Math.floor(i / SONGS_PER_ROW);
    const col = i % SONGS_PER_ROW;

    const staffTopY = firstStaffY + row * rowGap;
    const middleLineY = staffTopY + LINE_SPACING * 2;

    const usableWidth = STAFF_RIGHT - (STAFF_LEFT + 75);
    const colWidth = usableWidth / SONGS_PER_ROW;
    const clusterStartX = STAFF_LEFT + 85 + col * colWidth;

    drawSongCluster(song, clusterStartX, middleLineY);
  }

  drawLegend(755);
}

function drawStaffLines(topY) {
  ctx.strokeStyle = '#2b2723';
  ctx.lineWidth = 1.2;

  for (let i = 0; i < 5; i++) {
    const y = topY + i * LINE_SPACING;
    ctx.beginPath();
    ctx.moveTo(STAFF_LEFT, y);
    ctx.lineTo(STAFF_RIGHT, y);
    ctx.stroke();
  }

  // Left and right bar lines
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(STAFF_LEFT, topY);
  ctx.lineTo(STAFF_LEFT, topY + 4 * LINE_SPACING);
  ctx.moveTo(STAFF_RIGHT, topY);
  ctx.lineTo(STAFF_RIGHT, topY + 4 * LINE_SPACING);
  ctx.stroke();

  // Treble Clef
  ctx.fillStyle = '#1f1d1a';
  ctx.font = '56px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('𝄞', STAFF_LEFT + 8, topY + 2 * LINE_SPACING + 2);
}

function drawSongCluster(song, startX, centerY) {
  const genre = (song["Genre"] || "").toLowerCase();
  let noteCount = 2;
  if (genre.includes('pop/american')) noteCount = 2;
  else if (genre === 'rock') noteCount = 3;
  else if (genre === 'kpop') noteCount = 4;
  else if (genre === 'jpop') noteCount = 5;

  const playlist = (song["Playlist"] || "").toLowerCase();
  let noteColor = '#2563eb';
  if (playlist.includes('americaaasss')) noteColor = '#2563eb';
  else if (playlist.includes('kys')) noteColor = '#16a34a';
  else if (playlist.includes('brother')) noteColor = '#9333ea';
  else if (playlist.includes('kyu')) noteColor = '#ea580c';

  const where = (song["Where"] || "").toLowerCase();
  const when = (song["when"] || "").toLowerCase();
  const isOld = (song["old or new"] || "").toLowerCase() === 'old';
  const moreThanTen = (song["How many times"] || "").toLowerCase().includes('more');

  const noteSpacing = 22;
  const stemLength = 34;
  const clusterWidth = (noteCount - 1) * noteSpacing;

  // Measure divider line
  const barLineX = startX + clusterWidth + 28;
  ctx.strokeStyle = '#9c9488';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(barLineX, centerY - 2 * LINE_SPACING);
  ctx.lineTo(barLineX, centerY + 2 * LINE_SPACING);
  ctx.stroke();

  // Accidental (# = morning, b = night)
  ctx.fillStyle = '#181614';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  if (when === 'morning') {
    ctx.font = '20px Georgia, serif';
    ctx.fillText('♯', startX - 10, centerY);
  } else if (when === 'night') {
    ctx.font = '22px Georgia, serif';
    ctx.fillText('♭', startX - 10, centerY - 2);
  }

  const pitchOffsets = [0, -LINE_SPACING * 0.5, LINE_SPACING * 0.5, -LINE_SPACING, 0];
  let firstStemX, firstStemY, lastStemX, lastStemY;

  for (let n = 0; n < noteCount; n++) {
    const nx = startX + n * noteSpacing;
    const ny = centerY + pitchOffsets[n % pitchOffsets.length];

    // Stem
    ctx.strokeStyle = '#181614';
    ctx.lineWidth = 1.8;
    const stemX = isOld ? nx + 5 : nx - 5;
    const stemEndY = isOld ? ny - stemLength : ny + stemLength;
    ctx.beginPath();
    ctx.moveTo(stemX, ny);
    ctx.lineTo(stemX, stemEndY);
    ctx.stroke();

    if (n === 0) {
      firstStemX = stemX;
      firstStemY = stemEndY;
    }
    if (n === noteCount - 1) {
      lastStemX = stemX;
      lastStemY = stemEndY;
    }

    // Note head shape
    drawNoteHead(where, nx, ny, noteColor);

    // Staccato dots for "less than 10"
    if (!moreThanTen) {
      ctx.fillStyle = '#181614';
      const dotY = isOld ? ny + 12 : ny - 12;
      ctx.beginPath();
      ctx.arc(nx, dotY, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Horizontal connecting beam
  ctx.strokeStyle = '#181614';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(firstStemX, firstStemY);
  ctx.lineTo(lastStemX, lastStemY);
  ctx.stroke();

  // Slur arc for "more than 10"
  if (moreThanTen) {
    ctx.strokeStyle = '#181614';
    ctx.lineWidth = 1.6;
    const midX = (startX + (startX + clusterWidth)) / 2;
    const radiusX = (clusterWidth + 16) / 2;
    ctx.beginPath();
    if (isOld) {
      ctx.ellipse(midX, centerY + 13, radiusX, 8, 0, 0, Math.PI);
    } else {
      ctx.ellipse(midX, centerY - 13, radiusX, 8, 0, Math.PI, Math.PI * 2);
    }
    ctx.stroke();
  }
}

function drawNoteHead(where, x, y, fillColor) {
  ctx.fillStyle = fillColor;
  ctx.strokeStyle = '#181614';
  ctx.lineWidth = 1.2;

  if (where === 'school') {
    ctx.beginPath();
    ctx.ellipse(x, y, 6, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (where === 'car') {
    ctx.save();
    ctx.translate(x, y - 4);
    ctx.beginPath();
    ctx.moveTo(0, 2);
    ctx.bezierCurveTo(-6, -3, -11, 3, 0, 10);
    ctx.bezierCurveTo(11, 3, 6, -3, 0, 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  } else if (where === 'home') {
    drawStar(x, y, 3.5, 8, 5);
  } else if (where === 'cafe') {
    ctx.beginPath();
    ctx.rect(x - 5, y - 5, 10, 10);
    ctx.fill();
    ctx.stroke();
  }
}

function drawStar(x, y, r1, r2, points) {
  const step = Math.PI / points;
  ctx.beginPath();
  for (let i = 0; i < 2 * points; i++) {
    const r = i % 2 === 0 ? r2 : r1;
    const angle = i * step - Math.PI / 2;
    const sx = x + Math.cos(angle) * r;
    const sy = y + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(sx, sy);
    else ctx.lineTo(sx, sy);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

function drawLegend(topY) {
  ctx.strokeStyle = '#cfc7b8';
  ctx.lineWidth = 1.2;
  ctx.fillStyle = '#f7f3eb';
  ctx.beginPath();
  ctx.roundRect(STAFF_LEFT, topY, STAFF_RIGHT - STAFF_LEFT, 170, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#181614';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('KEY', STAFF_LEFT + 18, topY + 14);

  ctx.font = '12px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillStyle = '#332f2a';

  ctx.fillText('• GENRE (Notes per beam):  2 = Pop/American   |   3 = Rock   |   4 = K-Pop   |   5 = J-Pop', STAFF_LEFT + 18, topY + 40);

  ctx.fillText('• PLAYLIST (Color):', STAFF_LEFT + 18, topY + 66);
  drawSwatch(STAFF_LEFT + 145, topY + 72, '#2563eb');
  ctx.fillText('americaaasss', STAFF_LEFT + 155, topY + 66);

  drawSwatch(STAFF_LEFT + 250, topY + 72, '#16a34a');
  ctx.fillText('KYS SPOTIFY', STAFF_LEFT + 260, topY + 66);

  drawSwatch(STAFF_LEFT + 355, topY + 72, '#9333ea');
  ctx.fillText('brother in jesus christ', STAFF_LEFT + 365, topY + 66);

  drawSwatch(STAFF_LEFT + 500, topY + 72, '#ea580c');
  ctx.fillText('KYU', STAFF_LEFT + 510, topY + 66);

  ctx.fillText('• WHERE (Shape):', STAFF_LEFT + 18, topY + 96);
  drawNoteHead('school', STAFF_LEFT + 145, topY + 102, '#94a3b8');
  ctx.fillStyle = '#332f2a';
  ctx.fillText('School (Circle)', STAFF_LEFT + 157, topY + 96);

  drawNoteHead('car', STAFF_LEFT + 260, topY + 102, '#94a3b8');
  ctx.fillStyle = '#332f2a';
  ctx.fillText('Car (Heart)', STAFF_LEFT + 272, topY + 96);

  drawNoteHead('home', STAFF_LEFT + 360, topY + 102, '#94a3b8');
  ctx.fillStyle = '#332f2a';
  ctx.fillText('Home (Star)', STAFF_LEFT + 373, topY + 96);

  drawNoteHead('cafe', STAFF_LEFT + 460, topY + 102, '#94a3b8');
  ctx.fillStyle = '#332f2a';
  ctx.fillText('Cafe (Square)', STAFF_LEFT + 472, topY + 96);

  ctx.fillText('• WHEN:   ♯ = Morning   |   (none) = Afternoon   |   ♭ = Night', STAFF_LEFT + 18, topY + 124);
  ctx.fillText('• AGE:   Stem UP = Old Song   |   Stem DOWN = New Song          • PLAYS:   Slur Arc = >10 times   |   Staccato Dots = <10 times', STAFF_LEFT + 18, topY + 146);
}

function drawSwatch(x, y, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#332f2a';
}

initSheet();

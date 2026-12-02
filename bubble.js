let bubbles = [];

function setup() {
  createCanvas(600, 400);
  noStroke();
  makeBubbles();
}

function makeBubbles() {
  bubbles = [];

  for (let i = 0; i < 35; i++) {
    let oneBubble = {
      x: random(width),
      y: random(height),
      size: random(15, 50),
      color: color(random(100, 255), random(150, 255), 255, 160),
      offset: random(1000) // Gives each bubble its own noise path
    };
    bubbles.push(oneBubble);
  }
}

function draw() {
  background(20, 26, 42);

  for (let i = 0; i < bubbles.length; i++) {
    let b = bubbles[i];

    // Draw the bubble
    fill(b.color);
    circle(b.x, b.y, b.size);

    b.y = b.y - 1;

    let wobble = map(noise(b.offset), 0, 1, -1.5, 1.5);
    b.x = b.x + wobble;
    b.offset = b.offset + 0.01;

    if (b.y < -b.size) {
      b.y = height + b.size;
      b.x = random(width);
    }
  }
}

function mousePressed() {
  makeBubbles();
}

// saverrrr
function keyPressed() {
  if (key === "s" || key === "S") {
    saveCanvas("my-bubbles", "png");
  }
}

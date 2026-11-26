
let countSlider;
let sizeSlider;
let ringSlider;
let bgPicker;
let mainPicker;
let accentPicker;
let surpriseBtn;
let saveBtn;

function setup() {
  let canvas = createCanvas(400, 400);
  canvas.parent('canvas-holder');

  let controls = select('#controls-holder');

  // 1. Sliderzz
  createP('Orbiting Shapes (4 - 16)').parent(controls);
  countSlider = createSlider(4, 16, 8, 1);
  countSlider.parent(controls);

  createP('Planet Size').parent(controls);
  sizeSlider = createSlider(40, 110, 75, 1);
  sizeSlider.parent(controls);

  createP('Ring Tilt Angle').parent(controls);
  ringSlider = createSlider(-45, 45, -20, 1);
  ringSlider.parent(controls);

  // 2. Colorzzz
  createP('Badge Background Color').parent(controls);
  bgPicker = createColorPicker('#1e293b');
  bgPicker.parent(controls);

  createP('Planet Color').parent(controls);
  mainPicker = createColorPicker('#38bdf8');
  mainPicker.parent(controls);

  createP('Stars & Ring Color').parent(controls);
  accentPicker = createColorPicker('#fbbf24');
  accentPicker.parent(controls);

  // 3. Buttons container
  let btnGroup = createDiv();
  btnGroup.addClass('button-group');
  btnGroup.parent(controls);

  // Surprise Me button
  surpriseBtn = createButton('🎲 Surprise Me');
  surpriseBtn.addClass('btn-surprise');
  surpriseBtn.parent(btnGroup);
  surpriseBtn.mousePressed(randomizeBadge);

}

function draw() {
  background('#f4f4f0');

  let numShapes = countSlider.value();
  let planetSize = sizeSlider.value();
  let ringTilt = ringSlider.value();
  let bgColor = bgPicker.value();
  let planetColor = mainPicker.value();
  let accentColor = accentPicker.value();

  translate(width / 2, height / 2);

  fill(bgColor);
  stroke(accentColor);
  strokeWeight(8);
  circle(0, 0, 360);

  noFill();
  stroke(255, 255, 255, 120);
  strokeWeight(2);
  circle(0, 0, 336);

  for (let i = 0; i < numShapes; i++) {
    push(); 

    let angle = (TWO_PI / numShapes) * i;
    rotate(angle);

    translate(125, 0);

    noStroke();
    if (i % 2 === 0) {
      fill(accentColor);
      circle(0, 0, 14);
    } else {
      fill('#ffffff');
      rotate(PI / 4);
      rectMode(CENTER);
      rect(0, 0, 11, 11);
    }

    pop();
  }





  push();
  rotate(radians(ringTilt));

  noFill();
  stroke(accentColor);
  strokeWeight(6);
  arc(0, 0, planetSize * 2.1, planetSize * 0.65, PI, TWO_PI);

  noStroke();
  fill(planetColor);
  circle(0, 0, planetSize);

  noFill();
  stroke(accentColor);
  strokeWeight(6);
  arc(0, 0, planetSize * 2.1, planetSize * 0.65, 0, PI);
  pop();

  fill('#ffffff');
  noStroke();
  textAlign(CENTER, CENTER);
  textStyle(BOLD);

  textSize(16);
  text('GOOD MORNING WORLD', 0, -148);

  textSize(11);
  textStyle(NORMAL);
  text('GET EXHILARATED ' );
}

function randomizeBadge() {
  countSlider.value(floor(random(4, 17)));
  sizeSlider.value(floor(random(45, 105)));
  ringSlider.value(floor(random(-40, 41)));

  let darkBgs = ['#1e293b', '#311042', '#064e3b', '#4c0519', '#172554'];
  let brightPlanets = ['#38bdf8', '#f472b6', '#34d399', '#fb923c', '#a78bfa'];
  let brightAccents = ['#fbbf24', '#fde047', '#ffffff', '#67e8f9', '#f9a8d4'];

  bgPicker.value(random(darkBgs));
  mainPicker.value(random(brightPlanets));
  accentPicker.value(random(brightAccents));
}


//assets
let introBgImg, playBtnImg, gameBgImg, winImg, loseImg;
let winSound, loseSound, gameMusic;

let introBgSrc = "start.bg.png";
let playBtnSrc = "play.buton.png";
let gameBgSrc = "bg.png";

let winImgSrc = "WIN.png";
let loseImgSrc = "LOSE.png";
let winSfxSrc = "yay.mp3";
let loseSfxSrc = "trumpet.mp3";
let musicSrc = "music.mp3";

// scenes
let currentScene = 1;
let s1, s2, s3;

function preload() {
  introBgImg = loadImage(introBgSrc);
  playBtnImg = loadImage(playBtnSrc);
  gameBgImg = loadImage(gameBgSrc);

  winImg = loadImage(winImgSrc);
  loseImg = loadImage(loseImgSrc);

  winSound = loadSound(winSfxSrc);
  loseSound = loadSound(loseSfxSrc);
  gameMusic = loadSound(musicSrc);
}

function setup() {
  createCanvas(800, 800);

  if (gameMusic) gameMusic.setVolume(0.35);
  if (winSound) winSound.setVolume(0.9);
  if (loseSound) loseSound.setVolume(0.9);

  s1 = new Scene1(introBgImg, playBtnImg);
  s2 = new Scene2(gameBgImg);
  s3 = new Scene3(winImg, loseImg);
}

function draw() {
  if (currentScene === 1) s1.display();
  else if (currentScene === 2) s2.display();
  else if (currentScene === 3) s3.display();
}

function mousePressed() {
  userStartAudio();

  if (currentScene === 1) s1.mousePressed();
  else if (currentScene === 3) s3.mousePressed();
}

// scene 1 (INTRO)
class Scene1 {
  constructor(bgImg, btnImg) {
    this.bgImg = bgImg;
    this.btnImg = btnImg;

    this.btnX = width / 2;
    this.btnY = height * 0.75;
    this.btnW = 300;
    this.btnH = 120;

    this.ice = new icecream();

    // intro placement
    this.ice.s = 0.6;
    this.ice.xpos = width / 2;
    this.ice.ypos = 450;
  }
  // AI assistance was used in this section.
  display() {
    image(this.bgImg, 0, 0, width, height);
    this.ice.draw();

    imageMode(CENTER);
    image(this.btnImg, this.btnX, this.btnY, this.btnW, this.btnH);
    imageMode(CORNER);
  }

  mousePressed() {
    if (
      mouseX > this.btnX - this.btnW / 2 &&
      mouseX < this.btnX + this.btnW / 2 &&
      mouseY > this.btnY - this.btnH / 2 &&
      mouseY < this.btnY + this.btnH / 2
    ) {
      s2.reset();

      if (gameMusic && !gameMusic.isPlaying()) gameMusic.loop();

      currentScene = 2;
    }
  }
}

// scene 2 (GAME)
class Scene2 {
  constructor(bgImg) {
    this.bgImg = bgImg;
    this.ice = new icecream();

    this.ice.s = 0.5;
    this.ice.ypos = 700;
    this.ice.xpos = width / 2;

    this.moveSpeed = 18;

    this.sprinkles = [];
    this.spawnEvery = 25;
    this.frameCounter = 0;

    this.score = 0;
    this.miss = 0;
    this.targetScore = 35;

    this.maxMiss = 5;

    this.collectedSprinkles = [];
  }

  reset() {
    this.ice.xpos = width / 2;
    this.sprinkles = [];
    this.frameCounter = 0;
    this.score = 0;
    this.miss = 0;

    this.collectedSprinkles = [];
  }
  //AI assistance was used in this section.
  display() {
    image(this.bgImg, 0, 0, width, height);

    if (keyIsDown(LEFT_ARROW)) this.ice.xpos -= this.moveSpeed;
    if (keyIsDown(RIGHT_ARROW)) this.ice.xpos += this.moveSpeed;

    let halfW = 230 * this.ice.s;
    this.ice.xpos = constrain(this.ice.xpos, halfW, width - halfW);

    // sprinkle generate
    this.frameCounter++;
    if (this.frameCounter % this.spawnEvery === 0) {
      this.sprinkles.push(new Sprinkle());
    }

    for (let i = this.sprinkles.length - 1; i >= 0; i--) {
      let sp = this.sprinkles[i];
      sp.update();
      sp.draw();

      let caught = false;

      for (let j = 0; j < this.ice.scoops.length; j++) {
        let scoopX = this.ice.xpos + (this.ice.scoops[j].x - 450) * this.ice.s;
        let scoopY = this.ice.ypos + (this.ice.scoops[j].y - 500) * this.ice.s;
        let scoopR = (this.ice.scoops[j].r / 2) * this.ice.s;

        if (dist(sp.x, sp.y, scoopX, scoopY) < scoopR) {
          caught = true;
          break;
        }
      }

      if (caught) {
        this.score++;

        let scoopIndex = floor(random(0, this.ice.scoops.length));
        let sc = this.ice.scoops[scoopIndex];

        this.collectedSprinkles.push({
          scoopIndex: scoopIndex,
          xOffset: random(-sc.r * 0.2, sc.r * 0.2),
          yOffset: random(-sc.r * 0.2, sc.r * 0.2),
          len: sp.len,
          rot: sp.rot,
          col: sp.col,
        });

        this.sprinkles.splice(i, 1);
        continue;
      }

      if (sp.y > height + 30) {
        this.miss++;
        this.sprinkles.splice(i, 1);
        continue;
      }
    }

    this.ice.draw();

    push();
    translate(this.ice.xpos, this.ice.ypos);
    scale(this.ice.s);
    translate(-450, -500);
    //AI assistance was used in this part.
    for (let s of this.collectedSprinkles) {
      let sc = this.ice.scoops[s.scoopIndex];

      push();
      translate(sc.x + s.xOffset, sc.y + s.yOffset);
      rotate(s.rot);
      stroke(s.col);
      strokeWeight(6);
      line(-s.len / 2, 0, s.len / 2, 0);
      pop();
    }
    pop();

    // UI
    fill(0);
    noStroke();
    textSize(22);
    textAlign(LEFT, TOP);
    text("Score: " + this.score + " / " + this.targetScore, 20, 20);
    text("Miss: " + this.miss + " / " + this.maxMiss, 20, 50);

    // AI assistance was used in this section.
    if (this.miss >= this.maxMiss) {
      if (gameMusic && gameMusic.isPlaying()) gameMusic.stop();
      if (loseSound) loseSound.play();
      s3.setResult("LOSE");
      currentScene = 3;
    } else if (this.score >= this.targetScore) {
      if (gameMusic && gameMusic.isPlaying()) gameMusic.stop();
      if (winSound) winSound.play();
      s3.setResult("WIN");
      currentScene = 3;
    }
  }
}

//  scene 3 (END)
class Scene3 {
  constructor(winImg, loseImg) {
    this.winImg = winImg;
    this.loseImg = loseImg;
    this.result = "LOSE";
  }

  setResult(r) {
    this.result = r; // "WIN" / "LOSE"
  }

  display() {
    background(0);

    if (this.result === "WIN") {
      if (this.winImg) image(this.winImg, 0, 0, width, height);
      else this.fallbackText("WIN");
    } else {
      if (this.loseImg) image(this.loseImg, 0, 0, width, height);
      else this.fallbackText("LOSE");
    }

    fill(255);
    stroke(0);
    strokeWeight(3);
    textAlign(CENTER, BOTTOM);
    textSize(20);
    text("Click to restart", width / 2, height - 20);
    noStroke();
  }

  fallbackText(t) {
    fill(255);
    textAlign(CENTER, CENTER);
    textSize(70);
    text(t, width / 2, height / 2);
  }

  mousePressed() {
    if (winSound) winSound.stop();
    if (loseSound) loseSound.stop();

    currentScene = 1;
  }
}

// sprinkle
class Sprinkle {
  constructor() {
    this.x = random(30, width - 30);
    this.y = -20;
    this.speed = random(1.5, 3); // yavaş
    this.len = random(16, 28);
    this.rot = random(-PI / 3, PI / 3);
    this.col = color(random(255), random(255), random(255));
  }

  update() {
    this.y += this.speed;
  }
  //AI assistance was used in this section.
  draw() {
    push();
    translate(this.x, this.y);
    rotate(this.rot);
    stroke(this.col);
    strokeWeight(6);
    line(-this.len / 2, 0, this.len / 2, 0);
    pop();
  }
}

// ice cream
class icecream {
  constructor() {
    this.xpos = width / 2;
    this.ypos = height / 2;
    this.s = 0.75;

    this.scoops = [];
    this.scoops.push({ x: 380, y: 350, r: 180, c: color(120, 70, 40) });
    this.scoops.push({ x: 510, y: 350, r: 180, c: color(210, 180, 140) });
    this.scoops.push({ x: 450, y: 250, r: 180, c: color(255, 150, 190) });
  }

  draw() {
    push();

    translate(this.xpos, this.ypos);
    scale(this.s);

    translate(-450, -500);

    fill(240, 200, 140);
    stroke(180, 130, 70);
    strokeWeight(5);
    triangle(330, 410, 570, 410, 450, 720);

    stroke(130);
    strokeWeight(4);
    for (let i = 0; i < this.scoops.length; i++) {
      fill(this.scoops[i].c);
      ellipse(this.scoops[i].x, this.scoops[i].y, this.scoops[i].r);
    }

    pop();
  }
}

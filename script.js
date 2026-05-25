const holes = document.querySelectorAll(".hole");
const scoreText = document.getElementById("score");
const timeText = document.getElementById("time");
const bestScoreText = document.getElementById("bestScore");
const messageText = document.getElementById("message");
const startButton = document.getElementById("startButton");
const restartButton = document.getElementById("restartButton");

let score = 0;
let timeLeft = 30;
let currentMole = -1;
let gameTimer = null;
let moleTimer = null;
let isPlaying = false;

// 最高スコアを読み込みます。保存できないブラウザでもゲームは動くようにします。
let bestScore = loadBestScore();
bestScoreText.textContent = bestScore;

function loadBestScore() {
  try {
    return Number(localStorage.getItem("whackMoleBestScore")) || 0;
  } catch (error) {
    return 0;
  }
}

function saveBestScore() {
  try {
    localStorage.setItem("whackMoleBestScore", bestScore);
  } catch (error) {
    // 保存できない時は、画面の中だけで最高スコアを表示します。
  }
}

function showMole() {
  // いったん全てのモグラを消してから、新しい場所を決めます。
  holes.forEach((hole) => hole.classList.remove("mole"));

  const nextMole = Math.floor(Math.random() * holes.length);
  currentMole = nextMole;
  holes[currentMole].classList.add("mole");
}

function startGame() {
  score = 0;
  timeLeft = 30;
  isPlaying = true;

  scoreText.textContent = score;
  timeText.textContent = timeLeft;
  messageText.textContent = "モグラをタップ！";
  startButton.disabled = true;

  showMole();

  // モグラは少しずつ場所を変えます。
  moleTimer = setInterval(showMole, 800);

  // 1秒ごとに残り時間を減らします。
  gameTimer = setInterval(() => {
    timeLeft -= 1;
    timeText.textContent = timeLeft;

    if (timeLeft <= 0) {
      endGame();
    }
  }, 1000);
}

function endGame() {
  isPlaying = false;
  clearInterval(gameTimer);
  clearInterval(moleTimer);

  holes.forEach((hole) => hole.classList.remove("mole"));
  currentMole = -1;
  startButton.disabled = false;

  // 今回のスコアが最高なら保存します。
  if (score > bestScore) {
    bestScore = score;
    saveBestScore();
    bestScoreText.textContent = bestScore;
    messageText.textContent = `終了！最終スコアは ${score} 点。最高記録です！`;
  } else {
    messageText.textContent = `終了！最終スコアは ${score} 点です。`;
  }
}

function restartGame() {
  clearInterval(gameTimer);
  clearInterval(moleTimer);
  holes.forEach((hole) => hole.classList.remove("mole", "hit"));
  startGame();
}

holes.forEach((hole, index) => {
  hole.addEventListener("click", () => {
    if (!isPlaying || index !== currentMole) {
      return;
    }

    score += 1;
    scoreText.textContent = score;

    // 叩いた感じが出るように、短いアニメーションを付けます。
    hole.classList.remove("mole");
    hole.classList.add("hit");
    setTimeout(() => hole.classList.remove("hit"), 160);

    showMole();
  });
});

startButton.addEventListener("click", startGame);
restartButton.addEventListener("click", restartGame);

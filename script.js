const emojiThemes = {
  fruits:['🍎','🍌','🍒','🍇','🍉','🍓','🥝','🍍'],
  animals:['🐶','🐱','🐭','🐹','🐰','🦊','🐻','🐼'],
  sports:['⚽','🏀','🏈','⚾','🎾','🏐','🏉','🥏']
};

let firstCard=null, secondCard=null, lockBoard=false;
let moves=0, matches=0, timer=0, timerInterval=null;
let currentTheme='fruits';

const grid=document.getElementById('gameGrid');
const movesDisplay=document.getElementById('moves');
const matchesDisplay=document.getElementById('matches');
const timerDisplay=document.getElementById('timer');
const bestTimeDisplay=document.getElementById('bestTime');
const restartBtn=document.getElementById('restartBtn');
const themeBtn=document.getElementById('themeBtn');
const emojiSelector=document.getElementById('emojiTheme');
const leaderboardList=document.getElementById('leaderboardList');

const matchSound=document.getElementById('matchSound');
const mismatchSound=document.getElementById('mismatchSound');
const winSound=document.getElementById('winSound');

// Confetti setup
const confettiCanvas = document.getElementById('confettiCanvas');
const confettiCtx = confettiCanvas.getContext('2d');
let confettiPieces = [];

function resizeCanvas(){
  confettiCanvas.width = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

function createConfetti() {
  confettiPieces = [];
  for(let i=0;i<200;i++){
    confettiPieces.push({
      x: Math.random() * confettiCanvas.width,
      y: Math.random() * confettiCanvas.height - confettiCanvas.height,
      r: Math.random() * 6 + 4,
      d: Math.random() * 20 + 10,
      color: `hsl(${Math.random()*360},100%,50%)`,
      tilt: Math.random() * 10 - 10,
      tiltAngleIncremental: Math.random() * 0.07 + 0.05,
      tiltAngle: 0
    });
  }
}

function drawConfetti(){
  confettiCtx.clearRect(0,0,confettiCanvas.width,confettiCanvas.height);
  confettiPieces.forEach(p=>{
    confettiCtx.beginPath();
    confettiCtx.lineWidth = p.r / 2;
    confettiCtx.strokeStyle = p.color;
    confettiCtx.moveTo(p.x + p.tilt + p.r/4, p.y);
    confettiCtx.lineTo(p.x + p.tilt, p.y + p.tilt + p.r/4);
    confettiCtx.stroke();
  });
  updateConfetti();
}

function updateConfetti(){
  confettiPieces.forEach(p=>{
    p.tiltAngle += p.tiltAngleIncremental;
    p.y += (Math.cos(p.d) + 3 + p.r/2)/2;
    p.tilt = Math.sin(p.tiltAngle) * 15;
    if(p.y > confettiCanvas.height){ p.y = -10; p.x = Math.random() * confettiCanvas.width; }
  });
}

let confettiAnimation;
function startConfetti(){
  createConfetti();
  if(confettiAnimation) cancelAnimationFrame(confettiAnimation);
  function animate(){ drawConfetti(); confettiAnimation = requestAnimationFrame(animate); }
  animate();
  setTimeout(stopConfetti,5000);
}
function stopConfetti(){ cancelAnimationFrame(confettiAnimation); confettiCtx.clearRect(0,0,confettiCanvas.width,confettiCanvas.height); }

// Game logic
function shuffle(array){ return array.sort(()=>Math.random()-0.5); }
function getRandomTheme(){ const keys=Object.keys(emojiThemes); return keys[Math.floor(Math.random()*keys.length)]; }

function createBoard(){
  grid.innerHTML='';
  if(currentTheme==='random') currentTheme=getRandomTheme();
  let symbols=[...emojiThemes[currentTheme],...emojiThemes[currentTheme]];
  shuffle(symbols);

  symbols.forEach(sym=>{
    const card=document.createElement('div'); card.className='card'; card.dataset.symbol=sym;
    const inner=document.createElement('div'); inner.className='card-inner';
    const front=document.createElement('div'); front.className='card-front'; front.textContent=sym;
    const back=document.createElement('div'); back.className='card-back'; back.textContent='?';
    inner.appendChild(front); inner.appendChild(back); card.appendChild(inner);

    card.addEventListener('click', ()=>{
      if(lockBoard || card.classList.contains('flipped')) return;
      flipCard(card);
    });

    grid.appendChild(card);
  });

  moves=0; matches=0; timer=0;
  movesDisplay.textContent=moves; matchesDisplay.textContent=matches; timerDisplay.textContent=timer;
  clearInterval(timerInterval);
  timerInterval=setInterval(()=>{ timer++; timerDisplay.textContent=timer; },1000);

  const best=localStorage.getItem(`bestTime_${currentTheme}`); bestTimeDisplay.textContent=best?best:'--';
  updateLeaderboard();
}

function flipCard(card){
  card.classList.add('flipped');
  if(!firstCard){ firstCard=card; return; }

  secondCard=card; lockBoard=true; moves++; movesDisplay.textContent=moves;
  checkMatch();
}

function checkMatch(){
  if(firstCard.dataset.symbol===secondCard.dataset.symbol){
    matches++; matchesDisplay.textContent=matches; matchSound.play(); resetTurn();
    if(matches===8){
      clearInterval(timerInterval);
      winSound.play();
      startConfetti(); // 🎉 confetti on win
      setTimeout(()=>alert(`🎉 You won in ${moves} moves and ${timer} seconds!`), 200);
      saveLeaderboard(timer);
    }
  } else {
    mismatchSound.play();
    setTimeout(()=>{ firstCard.classList.remove('flipped'); secondCard.classList.remove('flipped'); resetTurn(); },1000);
  }
}

function resetTurn(){ [firstCard,secondCard]=[null,null]; lockBoard=false; }

function saveLeaderboard(time){
  let leaderboard=JSON.parse(localStorage.getItem(`leaderboard_${currentTheme}`))||[];
  leaderboard.push(time); leaderboard.sort((a,b)=>a-b); leaderboard=leaderboard.slice(0,3);
  localStorage.setItem(`leaderboard_${currentTheme}`,JSON.stringify(leaderboard));
  localStorage.setItem(`bestTime_${currentTheme}`,leaderboard[0]);
  updateLeaderboard();
}

function updateLeaderboard(){
  let leaderboard=JSON.parse(localStorage.getItem(`leaderboard_${currentTheme}`))||[];
  leaderboardList.innerHTML=''; leaderboard.forEach(t=>{ const li=document.createElement('li'); li.textContent=`${t} seconds`; leaderboardList.appendChild(li); });
}

restartBtn.addEventListener('click', createBoard);
themeBtn.addEventListener('click', ()=>{ document.body.classList.toggle('dark-mode'); themeBtn.textContent=document.body.classList.contains('dark-mode')?'Switch to Light Mode':'Switch to Dark Mode'; });
emojiSelector.addEventListener('change', e=>{ currentTheme=e.target.value; createBoard(); });

createBoard();

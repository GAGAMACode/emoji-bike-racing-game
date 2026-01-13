const startBtn=document.getElementById("startBtn");
const startScreen=document.getElementById("startScreen");
const gameScreen=document.getElementById("gameScreen");
const game=document.getElementById("game");
const bike=document.getElementById("bike");
const scoreEl=document.getElementById("score");
const bonusEl=document.getElementById("bonus");
const pauseBtn=document.getElementById("pauseBtn");
const nitroBtn=document.getElementById("nitroBtn");
const boosterFill=document.getElementById("boosterFill");

const startSound=document.getElementById("startSound");
const pauseSound=document.getElementById("pauseSound");
const crashSound=document.getElementById("crashSound");
const boosterSound=document.getElementById("boosterSound");
const passSound=document.getElementById("passSound");

const enemiesEmoji=["🍌","💩","🖕🏼","😁","💦"];
const lanes=[0,65,130,195];
let enemies=[];
let occupied=new Set();

let bikeLane=1,score=0,speed=6.5,paused=false,loop;
let booster=100,boosterActive=false,gameStarted=false;

startBtn.onclick=()=>{
 startSound.currentTime=0;
 startSound.play();
 gameStarted=false;
 startScreen.style.display="none";
 gameScreen.classList.remove("hidden");
 reset();
 setTimeout(()=>{
   gameStarted=true;
   loop=setInterval(run,40);
 },1000);
};

pauseBtn.onclick=()=>{
 paused=!paused;
 pauseBtn.innerText=paused?"▶":"⏸";
 if(paused){ pauseSound.currentTime=0; pauseSound.play(); }
};

nitroBtn.onclick=()=>{
 if(boosterActive||booster<=0)return;
 boosterActive=true;
 boosterSound.currentTime=0;
 boosterSound.play();
 speed+=4;
 let iv=setInterval(()=>{
  booster-=2;
  boosterFill.style.width=booster+"%";
  if(booster<=0){booster=0;clearInterval(iv);}
 },100);
 setTimeout(()=>{
  speed-=4;
  boosterActive=false;
 },5000);
};

document.addEventListener("keydown",e=>{
 if(e.key==="ArrowLeft"&&bikeLane>0)bikeLane--;
 if(e.key==="ArrowRight"&&bikeLane<3)bikeLane++;
 bike.style.left=lanes[bikeLane]+20+"px";
});

function spawnEnemy(){
 let lane;
 do{lane=Math.floor(Math.random()*4);}while(occupied.has(lane));
 occupied.add(lane);
 const e=document.createElement("div");
 e.className="enemy";
 e.dataset.lane=lane;
 e.dataset.passed=false;
 e.innerText=enemiesEmoji[Math.random()*enemiesEmoji.length|0];
 e.style.left=lanes[lane]+20+"px";
 e.style.top="0px";
 game.appendChild(e);
 enemies.push(e);
}

function reset(){
 bikeLane=1;score=0;speed=6.5;booster=100;boosterActive=false;
 enemies.forEach(e=>e.remove()); enemies=[]; occupied.clear();
 bike.style.left=lanes[bikeLane]+20+"px";
 scoreEl.innerText="Score: 0";
 bonusEl.innerText="+0";
 boosterFill.style.width="100%";
 spawnEnemy(); spawnEnemy();
}

function endGame(){
 clearInterval(loop);
 crashSound.currentTime=0;
 crashSound.play();
 game.classList.add("shake");
 setTimeout(()=>{
  game.classList.remove("shake");
  alert("💥 Game Over! Score: "+score);
  gameScreen.classList.add("hidden");
  startScreen.style.display="flex";
 },600);
}

function run(){
 if(paused||!gameStarted)return;
 score++; scoreEl.innerText="Score: "+score;

 if(!boosterActive&&booster<100){
  booster+=0.2;
  boosterFill.style.width=booster+"%";
 }

 if(score%200===0&&enemies.length<4)spawnEnemy();

 enemies.forEach(e=>{
  let top=parseInt(e.style.top);
  e.style.top=(top+speed)+"px";

  if(top>360 && !e.dataset.passed){
    passSound.currentTime=0;
    passSound.play();
    score+=50;
    bonusEl.innerText="+50";
    e.dataset.passed=true;
    setTimeout(()=>bonusEl.innerText="+0",800);
  }

  if(top>420 && e.dataset.lane==bikeLane){
    endGame();
  }

  if(top>500){
    occupied.delete(parseInt(e.dataset.lane));
    e.remove();
    enemies=enemies.filter(x=>x!==e);
    spawnEnemy();
  }
 });
}

// High Score logic (added)
let highScore = localStorage.getItem("highScore") || 0;
document.addEventListener("DOMContentLoaded", () => {
  const hs = document.getElementById("highScore");
  if(hs) hs.innerText = highScore;
});

function updateHighScore(score){
  if(score > highScore){
    highScore = score;
    localStorage.setItem("highScore", highScore);
    const hs = document.getElementById("highScore");
    if(hs) hs.innerText = highScore;
  }
}


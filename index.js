const WORDS = ("crane slate adieu about other which their there first would these click price state after think three world below great where right being found place house today large water might never point under sound study until money story young plant light along heart every night often early river horse music happy green apple beach brain bread brick bring broad brown build carry catch chair chess chief child clean clear climb clock close cloud coach coast count court cover craft crash cream cross crowd crown daily dance death depth dream dress drink drive earth empty enjoy enter equal error event exact fault field fight final flame floor focus force frame fresh front fruit giant glass globe grace grain grand grass guide habit heavy honey hotel human ideal image index issue judge knife laugh layer learn leave level lemon limit local lunch magic major march match maybe meant media metal minor model month mouth novel ocean offer order paint panel paper party peace phone piano pilot pitch plain plane proud queen quick quiet radio raise range rapid reach ready robot rough round royal scale scene score sense shape share sharp sheep shelf shift shine shirt short sight skill sleep small smile smoke solid space speak speed spend spoke sport staff stage stand steam steel stick stone storm strip sugar sweet table taste teach thank thick tiger title total touch tower trace track trade train trial truck trust truth twice uncle union upper urban usual valid value video virus visit vital voice waste watch wheel while white whole woman worry worth wrote yield youth zebra").split(" ");

const board = document.getElementById("board");
const kb = document.getElementById("kb");
const msg = document.getElementById("msg");
let answer, row, col, over, busy, keyState;

function build() {
  board.innerHTML = "";
  for (let r = 0; r < 6; r++) {
    const rowEl = document.createElement("div");
    rowEl.className = "row";
    for (let c = 0; c < 5; c++) {
      const t = document.createElement("div");
      t.className = "tile";
      rowEl.appendChild(t);
    }
    board.appendChild(rowEl);
  }
  kb.innerHTML = "";
  ["qwertyuiop", "asdfghjkl", "+zxcvbnm-"].forEach(keys => {
    const kr = document.createElement("div");
    kr.className = "krow";
    for (const ch of keys) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "key";
      if (ch === "+") { b.textContent = "Enter"; b.dataset.k = "Enter"; b.classList.add("wide"); b.style.fontSize = ".8rem"; }
      else if (ch === "-") { b.textContent = "⌫"; b.dataset.k = "Backspace"; b.classList.add("wide"); b.setAttribute("aria-label", "Delete"); }
      else { b.textContent = ch; b.dataset.k = ch; }
      kr.appendChild(b);
    }
    kb.appendChild(kr);
  });
}

function start() {
  build();
  answer = WORDS[Math.floor(Math.random() * WORDS.length)];
  row = 0; col = 0; over = false; busy = false; keyState = {};
  say("Guess the five-letter word in six tries.");
}

function say(t) { msg.textContent = t; }
const tile = (r, c) => board.children[r].children[c];

function press(k) {
  if (over || busy) return;
  if (k === "Enter") return submit();
  if (k === "Backspace") {
    if (col > 0) { col--; const t = tile(row, col); t.textContent = ""; t.classList.remove("filled"); }
    return;
  }
  if (/^[a-z]$/.test(k) && col < 5) {
    const t = tile(row, col);
    t.textContent = k; t.classList.add("filled"); col++;
  }
}

function evaluate(guess) {
  const res = Array(5).fill("absent");
  const left = {};
  for (let i = 0; i < 5; i++) {
    if (guess[i] === answer[i]) res[i] = "correct";
    else left[answer[i]] = (left[answer[i]] || 0) + 1;
  }
  for (let i = 0; i < 5; i++) {
    if (res[i] === "correct") continue;
    if (left[guess[i]] > 0) { res[i] = "present"; left[guess[i]]--; }
  }
  return res;
}

function submit() {
  const rowEl = board.children[row];
  if (col < 5) {
    rowEl.classList.add("shake");
    setTimeout(() => rowEl.classList.remove("shake"), 400);
    return say("Not enough letters. Type five.");
  }
  const guess = [...rowEl.children].map(t => t.textContent).join("");
  const res = evaluate(guess);
  busy = true;
  const rank = { absent: 1, present: 2, correct: 3 };
  res.forEach((state, i) => {
    const t = rowEl.children[i];
    setTimeout(() => t.classList.add("flip"), i * 280);
    setTimeout(() => {
      t.classList.add(state);
      const ch = guess[i];
      if (!keyState[ch] || rank[state] > rank[keyState[ch]]) {
        keyState[ch] = state;
        const key = kb.querySelector('[data-k="' + ch + '"]');
        key.classList.remove("absent", "present", "correct");
        key.classList.add(state);
      }
    }, i * 280 + 250);
  });
  setTimeout(() => {
    busy = false;
    if (guess === answer) {
      over = true;
      rowEl.classList.add("bounce");
      say(["Genius!", "Magnificent!", "Impressive!", "Splendid!", "Great!", "Phew!"][row] + " Press New game to play again.");
    } else if (row === 5) {
      over = true;
      say("The word was " + answer.toUpperCase() + ". Press New game to try again.");
    } else {
      row++; col = 0;
      say("Guess " + (row + 1) + " of 6.");
    }
  }, 5 * 280 + 300);
}

kb.addEventListener("click", e => {
  const b = e.target.closest("button");
  if (b) press(b.dataset.k);
});
document.addEventListener("keydown", e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (k === "Enter" && document.activeElement && document.activeElement.tagName === "BUTTON") return;
  press(k);
});
document.getElementById("newgame").addEventListener("click", e => { e.currentTarget.blur(); start(); });
start();
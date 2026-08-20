const form = document.querySelector('#card-form');
const playerName = document.querySelector('#player-name');
const rank = document.querySelector('#rank');
const agent = document.querySelector('#agent');
const kd = document.querySelector('#kd');
const winRate = document.querySelector('#win-rate');
const headshot = document.querySelector('#headshot');
const card = document.querySelector('#player-card');
const toast = document.querySelector('#toast');

const cardName = document.querySelector('#card-name');
const cardAgent = document.querySelector('#card-agent');
const cardRankBadge = document.querySelector('#card-rank-badge');
const cardKd = document.querySelector('#card-kd');
const cardWin = document.querySelector('#card-win');
const cardHs = document.querySelector('#card-hs');
const cardRoast = document.querySelector('#card-roast');
const kdOutput = document.querySelector('#kd-output');
const winOutput = document.querySelector('#win-output');
const hsOutput = document.querySelector('#hs-output');

let intensity = 'friendly';
let roastIndex = 0;

const agentRoles = {
  jett: 'DUELIST', sage: 'SENTINEL', omen: 'CONTROLLER',
  raze: 'DUELIST', cypher: 'SENTINEL', viper: 'CONTROLLER'
};

const roasts = {
  friendly: {
    struggling: [
      'Your aim is still in the warm-up lobby.',
      'Every round is a learning experience. You have learned a lot.',
      'Your minimap awareness is taking a well-earned day off.',
      'The enemy team appreciates your generous donations.'
    ],
    unstable: [
      'One game away from a highlight reel. Or an uninstall.',
      'Your mechanics are clean. Your decision-making is a side quest.',
      'You are not baiting. You are providing emotional support from site.',
      'A perfectly balanced mix of confidence and questionable peeks.'
    ],
    cracked: [
      'Respectfully, let the rest of the lobby have a turn.',
      'Aim so sharp it needs a safety warning.',
      'The scoreboard has started taking notes on you.',
      'Your crosshair placement is a public service.'
    ]
  },
  brutal: {
    struggling: [
      'Your crosshair placement has a mind of its own — and it hates heads.',
      'You are proof that confidence cannot be measured in RR.',
      'At this point, the practice bots are charging rent.',
      'Your K/D is a cry for help written in decimals.'
    ],
    unstable: [
      'The enemy never knows what you will do. Neither do your teammates.',
      'You peek like you have a respawn button.',
      'Your aim is expensive. It costs the team every other round.',
      'You are not inconsistent. You are a limited-time event.'
    ],
    cracked: [
      'Report filed: one player is clearly having too much fun.',
      'Please stop farming RR from people with hopes and families.',
      'The enemy team has added you to their block list in real life.',
      'You do not entry site. You issue an eviction notice.'
    ]
  }
};

function roastTier() {
  const kdValue = Number(kd.value);
  const winValue = Number(winRate.value);
  const hsValue = Number(headshot.value);
  const score = kdValue * 40 + winValue * .6 + hsValue * .8;
  if (score < 65) return 'struggling';
  if (score > 98) return 'cracked';
  return 'unstable';
}

function currentRoast(next = false) {
  const set = roasts[intensity][roastTier()];
  if (next) roastIndex = (roastIndex + 1) % set.length;
  else roastIndex %= set.length;
  return set[roastIndex];
}

function updateRange(input, output, suffix = '') {
  const percent = ((input.value - input.min) / (input.max - input.min)) * 100;
  input.style.setProperty('--fill', `${percent}%`);
  output.textContent = `${input.value}${suffix}`;
}

function updateCard({ animate = false, newRoast = false } = {}) {
  const safeName = playerName.value.trim() || 'UNKNOWN';
  const selectedRank = rank.value;
  const selectedAgent = agent.value;
  const roast = currentRoast(newRoast);

  cardName.textContent = safeName.toUpperCase();
  cardAgent.innerHTML = `${selectedAgent.toUpperCase()} <span>// ${agentRoles[selectedAgent]}</span>`;
  cardRankBadge.innerHTML = `<i></i> ${selectedRank.toUpperCase()}`;
  cardKd.textContent = Number(kd.value).toFixed(2);
  cardWin.textContent = `${winRate.value}%`;
  cardHs.textContent = `${headshot.value}%`;
  cardRoast.textContent = `“${roast}”`;
  card.className = `player-card rank-${selectedRank} agent-${selectedAgent}`;

  if (animate) {
    card.classList.remove('card-pop');
    void card.offsetWidth;
    card.classList.add('card-pop');
  }
}

function syncRanges() {
  updateRange(kd, kdOutput);
  updateRange(winRate, winOutput, '%');
  updateRange(headshot, hsOutput, '%');
}

[kd, winRate, headshot].forEach(input => input.addEventListener('input', () => {
  syncRanges();
  updateCard();
}));
[playerName, rank, agent].forEach(input => input.addEventListener('input', () => updateCard()));

document.querySelectorAll('.intensity').forEach(button => {
  button.addEventListener('click', () => {
    intensity = button.dataset.intensity;
    roastIndex = 0;
    document.querySelectorAll('.intensity').forEach(item => item.classList.toggle('active', item === button));
    updateCard({ animate: true });
  });
});

form.addEventListener('submit', event => {
  event.preventDefault();
  updateCard({ animate: true, newRoast: true });
  showToast('VERDICT RECOMPILED. DAMAGE DEALT.');
});

document.querySelector('#randomize').addEventListener('click', () => {
  updateCard({ animate: true, newRoast: true });
  showToast('NEW ROAST LOADED.');
});

document.querySelector('#share-button').addEventListener('click', async () => {
  const message = `${cardName.textContent} — ${cardRankBadge.textContent.trim()}\n${cardRoast.textContent}\nBuilt with Roast Protocol.`;
  try {
    await navigator.clipboard.writeText(message);
    showToast('VERDICT COPIED TO CLIPBOARD.');
  } catch {
    showToast('COPY FAILED — SELECT THE CARD TEXT MANUALLY.');
  }
});

document.querySelector('#download-button').addEventListener('click', async () => {
  if (!window.htmlToImage) {
    showToast('IMAGE EXPORT IS LOADING — TRY AGAIN IN A MOMENT.');
    return;
  }
  const button = document.querySelector('#download-button');
  button.disabled = true;
  button.innerHTML = 'EXPORTING...';
  try {
    const dataUrl = await htmlToImage.toPng(card, { pixelRatio: 2, cacheBust: true });
    const link = document.createElement('a');
    link.download = `${cardName.textContent.toLowerCase()}-roast-protocol.png`;
    link.href = dataUrl;
    link.click();
    showToast('CARD EXPORTED. GO FLEX RESPONSIBLY.');
  } catch {
    showToast('EXPORT FAILED. TRY A MODERN DESKTOP BROWSER.');
  } finally {
    button.disabled = false;
    button.innerHTML = 'DOWNLOAD PNG <span>↓</span>';
  }
});

function showToast(message) {
  toast.textContent = message;
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => { toast.textContent = ''; }, 2800);
}

document.addEventListener('pointermove', event => {
  const glow = document.querySelector('.cursor-glow');
  glow.style.left = `${event.clientX}px`;
  glow.style.top = `${event.clientY}px`;
});

syncRanges();
updateCard();

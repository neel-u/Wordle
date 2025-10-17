import {dictionary, targetWords} from './data/dictionary.js';

const WORD_LENGTH = 5;
const MAX_GUESSES = 6;
const FLIP_ANIMATION_DURATION = 500;
const DANCE_ANIMATION_DURATION = 500;

const targetWord = targetWords[Math.floor(Math.random() * targetWords.length)];

const board = document.querySelector('.js-board');
const keyboard = document.querySelector('.js-keyboard');
const messageContainer = document.querySelector('.js-message-container');
const allTiles = Array.from(board.querySelectorAll('.js-tile'));

const guessGrid = [];
for(let i = 0; i < allTiles.length; i += WORD_LENGTH){
  guessGrid.push(allTiles.slice(i, i + WORD_LENGTH));
}

let currentRowIndex = 0;
let currentTileIndex = 0;

function startInteraction(){
  document.addEventListener('click', handleMouseClick);
  document.addEventListener('keydown', handleKeyPress);
}startInteraction();

function stopInteraction(){
  document.removeEventListener('click', handleMouseClick);
  document.removeEventListener('keydown', handleKeyPress);
}

function handleMouseClick(eve){
  if (eve.target.matches('[data-key]'))
    addLetter(eve.target.dataset.key);
  else if (eve.target.matches('[data-enter]'))
    submitGuess();
  else if (eve.target.closest('[data-delete]'))
    deleteLetter();
}

function handleKeyPress(eve){
  const key = eve.key;
  if (key.match(/^[a-zA-Z]$/))
    addLetter(key.toLowerCase());
  else if (key === "Backspace" || key === "Delete")
    deleteLetter();
  else if (key === "Enter")
    submitGuess();
}

function addLetter(letter){
  if(currentTileIndex >= WORD_LENGTH) return;

  const tile = guessGrid[currentRowIndex][currentTileIndex];
  tile.textContent = letter;
  tile.dataset.state = 'active';

  tile.classList.add('pop');
  tile.addEventListener('animationend', () => {
    tile.classList.remove('pop');
  }, {once: true});

  currentTileIndex += 1;
}

function deleteLetter(){
  if(currentTileIndex <= 0) return;

  currentTileIndex -= 1;
  const tile = guessGrid[currentRowIndex][currentTileIndex];
  tile.textContent = '';
  delete tile.dataset.state;
}

function submitGuess(){
  if(currentTileIndex !== WORD_LENGTH){
    showMessage('Not enough letters');
    shakeTiles(guessGrid[currentRowIndex]);
    return;
  }

  const currentGuess = guessGrid[currentRowIndex].map(tile => tile.textContent).join('');

  if(!dictionary.includes(currentGuess)){
    showMessage('Not in word list');
    shakeTiles(guessGrid[currentRowIndex]);
    return;
  }
  checkGuess(currentGuess);
}

function checkGuess(guess){
  stopInteraction();

  const targetLetters = targetWord.split('');
  const currentTiles = guessGrid[currentRowIndex];
  const states = [];

  for(let i = 0; i < WORD_LENGTH; i++){
    if(guess[i] === targetLetters[i]){
      states[i] = 'correct';
      targetLetters[i] = null;
    }
  }

  for(let i = 0; i < WORD_LENGTH; i++){
    if(states[i] !== 'correct'){
      if(targetLetters.includes(guess[i])){
        states[i] = 'present';
        targetLetters[targetLetters.indexOf(guess[i])] = null;
      }else{
        states[i] = 'absent';
      }
    }
  }

  currentTiles.forEach((tile, index) => {
    flipTiles(tile, index, guess, states);
  });
}

function didYouGetIt(guess){
  if(guess === targetWord){
    showMessage('Awesome', 3000);
    danceTiles(guessGrid[currentRowIndex]);
    return;
  }

  currentRowIndex += 1;
  currentTileIndex = 0;

  if (currentRowIndex >= MAX_GUESSES)
    showMessage(targetWord.toUpperCase(), Infinity);
  else
    startInteraction();
}

function shakeTiles(tiles){
  tiles.forEach((tile) => {
    tile.classList.add('shake');
    tile.addEventListener('animationend', () => {
      tile.classList.remove('shake');
    }, {once: true});
  });
}

function flipTiles(tile, index, guess, states){
  setTimeout(() => {
    tile.classList.add('flip');
  }, index * FLIP_ANIMATION_DURATION / 2);

  tile.addEventListener('transitionend', () => {
    tile.classList.remove('flip');
    tile.dataset.state = states[index];
    updateKeyboard(tile.textContent, states[index]);

    if(index === WORD_LENGTH - 1){
      tile.addEventListener('transitionend', () => {
        didYouGetIt(guess);
      }, {once: true});
    }
  }, {once: true});
}

function danceTiles(tiles){
  tiles.forEach((tile, index) => {
    setTimeout(() => {
      tile.classList.add('dance');
      tile.addEventListener('animationend', () => {
        tile.classList.remove('dance');
      }, {once: true});
    }, index * DANCE_ANIMATION_DURATION / 5);
  });
}

function updateKeyboard(key, state){
  const keyElement = keyboard.querySelector(`[data-key='${key}']`);

  const currentState = keyElement.classList;
  if(currentState.contains('correct')) return;
  if(currentState.contains('present') && state === 'absent') return;

  keyElement.classList.remove('present', 'absent');
  keyElement.classList.add(state);
}

function showMessage(message, duration = 1000){
  const messageElement = document.createElement('div');
  messageElement.textContent = message;
  messageElement.classList.add('message');
  messageContainer.prepend(messageElement);

  if(duration === Infinity) return;

  setTimeout(() => {
    messageElement.classList.add('hide');
    messageElement.addEventListener('transitionend', () => {
      messageElement.remove();
    });
  }, duration);
}
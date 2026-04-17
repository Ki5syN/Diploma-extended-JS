import Bowman from './characters/Bowman';
import Daemon from './characters/Daemon';
import Magician from './characters/Magician';
import Swordsman from './characters/Swordsman';
import Undead from './characters/Undead';
import Vampire from './characters/Vampire';
import GamePlay from "./GamePlay";
import PositionedCharacter from "./PositionedCharacter";
import {
	generateTeam
} from "./generators"
import themes from './themes';
import GameState from './GameState';



export default class GameController {
	constructor(gamePlay, stateService) {
		this.gamePlay = gamePlay;
		this.stateService = stateService;
		this.position = [];
		this.level = 1;
		this.countPlayers = 3;
		this.blocked = false;
		this.selectedCell = null;
		this.state = {};
		this.allowedTypes = [
			Bowman,
			Swordsman,
			Magician,
			Vampire,
			Undead,
			Daemon
		];

	}


	init() {


		this.gamePlay.addCellEnterListener(this.onCellEnter.bind(this));
		this.gamePlay.addCellLeaveListener(this.onCellLeave.bind(this));
		this.gamePlay.addCellClickListener(this.onCellClick.bind(this));
		this.gamePlay.addNewGameListener(() => this.newGame());
		this.gamePlay.addLoadGameListener(() => this.onLoadGame());
		this.gamePlay.addSaveGameListener(() => this.saveGame());

		this.startGame();


		// TODO: add event listeners to gamePlay events
		// TODO: load saved stated from stateService
	}

	drawTeam(team, arr, owner) {
		let allPositions = [];

		function randomPosition(arr) {
			let randomPositionRow = Math.floor(Math.random() * 8);
			let randomPositionColm = arr[Math.floor(Math.random() * arr.length)]
			let position = randomPositionColm + randomPositionRow * 8;
			return position
		}

		team.forEach(character => {
			let position = randomPosition(arr)
			character.owner = owner;

			while (allPositions.find(el => el.position === position)) {
				position = randomPosition(arr)
			}
			let positionedCharacter = new PositionedCharacter(character, position)
			allPositions.push(positionedCharacter)

		});

		this.position.push(...allPositions)
	}


	startGame() {
		const isLoaded = this.loadGame();

		this.gamePlay.drawUi(this.getTheme());
		this.blocked = false;

		if (isLoaded) {
			this.gamePlay.redrawPositions(this.position);
			return;
		}

		this.position = [];

		const teamOne = generateTeam(this.allowedTypes, 2, this.countPlayers);
		const teamTwo = generateTeam(this.allowedTypes, 2, this.countPlayers);

		this.drawTeam(teamOne, [0, 1], 'player');
		this.drawTeam(teamTwo, [6, 7], 'computer');

		this.gamePlay.redrawPositions(this.position);
	}

	loadGame() {
		try {
			const data = this.stateService.load();

			this.state = GameState.from(data);
			this.position = data.position || [];
			this.level = data.level || 1;


			return true;
		} catch (e) {
			return false;
		}
	}

	saveGame() {
		try {
			const data = {
				level: this.level,
				position: this.position,
				state: this.state,
			};

			this.stateService.save(data);
		} catch (e) {
			GamePlay.showError('Ошибка сохранения');
		}
	}

	newGame() {
		const maxScore = this.state?.maxScore || 0;

		this.state = new GameState({
			level: 1,
			score: 0,
			maxScore
		});


		this.position = [];
		this.level = 1;

		this.startGame();
	}


	getTheme() {
		const keys = Object.keys(themes);
		return themes[keys[(this.level - 1) % keys.length]];
	}
	onLoadGame() {
		const isLoaded = this.loadGame();

		if (!isLoaded) return;

		this.gamePlay.drawUi(this.getTheme());
		this.blocked = false;
		this.selectedCell = null;

		this.gamePlay.redrawPositions(this.position);
	}

	levelUpCharacter(character) {
		const life = character.health;

		const multiplier = (80 + life) / 100;

		character.attack = Math.max(
			character.attack,
			Math.floor(character.attack * multiplier)
		);

		character.defence = Math.max(
			character.defence,
			Math.floor(character.defence * multiplier)
		);

		character.health = Math.min(100, life + 80);
	}

	nextLevel(winTeam) {
		this.level += 1;
		if (this.level > 4) {
			this.blocked = true;
			return;
		}

		this.gamePlay.drawUi(this.getTheme())

		const winnerCharacters = this.position.map(el => el.character);

		const loserCharacters = generateTeam(this.allowedTypes, 2, this.countPlayers);

		const missing = this.countPlayers - winnerCharacters.length;

		let updatedWinner = [...winnerCharacters];

		if (missing > 0) {
			const newUnits = generateTeam(this.allowedTypes, 2, missing);
			updatedWinner.push(...newUnits);
		}

		this.position = [];

		if (winTeam === 'player') {
			this.drawTeam(updatedWinner, [0, 1], 'player');
			this.drawTeam(loserCharacters, [6, 7], 'computer');
		} else {
			this.drawTeam(loserCharacters, [0, 1], 'player');
			this.drawTeam(updatedWinner, [6, 7], 'computer');
		}


		this.gamePlay.redrawPositions(this.position);
	}

	checkDistance(from, to, mode = "step") {
		const fromCell = this.position.find(el => el.position === from);

		if (!fromCell || !fromCell.character) return false;

		const cellCharacter = fromCell.character;

		const fromX = from % 8;
		const fromY = Math.floor(from / 8);

		const toX = to % 8;
		const toY = Math.floor(to / 8);

		const dx = Math.abs(toX - fromX);
		const dy = Math.abs(toY - fromY);

		const isStraight = dx === 0 || dy === 0;
		const isDiagonal = dx === dy;

		if (!isStraight && !isDiagonal) return false;

		const distance = Math.max(dx, dy);

		const tables = {
			step: {
				bowman: 4,
				undead: 4,
				swordsman: 2,
				vampire: 2,
				magician: 1,
				daemon: 1,
			},
			attack: {
				bowman: 2,
				undead: 1,
				swordsman: 1,
				vampire: 2,
				magician: 4,
				daemon: 4,
			}
		};

		const limitsTable = tables[mode];

		const limit = limitsTable[cellCharacter.type];

		if (distance <= limit) {
			return true
		} else {
			return false
		}

	}

	movement(from, to) {
		if (!this.checkDistance(from, to, 'step')) return;
		let fromCell = this.position.find(el => el.position === from);

		if (!fromCell) return;



		const character = fromCell.character;

		this.position = this.position.filter(el => el.position !== from);

		this.position.push({
			position: to,
			character
		});

		this.gamePlay.redrawPositions(this.position);
	}



	hit(attacker, target) {
		if (!attacker || !target || !attacker.character || !target.character) {
			return;
		}
		let damage = Math.max(attacker.character.attack - target.character.defence, attacker.character.attack * 0.1)

		return this.gamePlay.showDamage(target.position, damage)
			.then(() => {
				target.character.health -= damage;
				if (attacker.character.owner === 'player') {
					this.state.score += 1;
					console.log(this.state.score)
				}
				if (this.state.score > this.state.maxScore) {
					this.state.maxScore = this.state.score;
				}
				if (target.character.health <= 0) {
					this.position = this.position.filter(
						el => el.position !== target.position
					);
				}

				const players = this.position.filter(el => el.character.owner === 'player');
				const computers = this.position.filter(el => el.character.owner === 'computer');

				if (players.length === 0 || computers.length === 0) {
					this.levelUpCharacter(attacker.character)

					if (attacker.character.health > 100) attacker.character.health = 100
					if (computers.length === 0) {
						this.nextLevel('player')
					} else {
						this.nextLevel('computer')
					}


				}

				this.gamePlay.redrawPositions(this.position);
			});

	}

	computreStep() {
		const computers = this.position.filter(el => el.character.owner === 'computer');
		const players = this.position.filter(el => el.character.owner === 'player');

		if (!computers.length || !players.length) return;


		for (const attacker of computers) {
			const targets = players.filter(el =>
				this.checkDistance(attacker.position, el.position, 'attack')
			);

			if (targets.length) {
				const target = targets.reduce((a, b) =>
					a.character.health < b.character.health ? a : b
				);

				this.hit(attacker, target);
				return;
			}
		}


		const walker = computers[Math.floor(Math.random() * computers.length)];

		const moves = [];
		for (let i = 0; i < 64; i++) {
			if (this.checkDistance(walker.position, i, 'step') &&
				!this.position.some(p => p.position === i)) {
				moves.push(i);
			}
		}

		if (!moves.length) return;

		const stepIndex = moves[Math.floor(Math.random() * moves.length)];
		this.movement(walker.position, stepIndex);
	}

	onCellClick(index) {
		if (this.blocked) return
		const cell = this.position.find(el => el.position === index);
		const fromCell = this.position.find(el => el.position === this.selectedCell);

		if (!fromCell && cell?.character?.owner === 'computer') {
			GamePlay.showError("Это не твой игрок");
		}



		if (!cell) {
			if (this.selectedCell !== null) {
				const from = this.selectedCell;
				const to = index;

				const canMove = this.checkDistance(from, to);

				if (canMove) {
					this.gamePlay.selectCell(to, 'green');
					this.movement(from, to);
					this.gamePlay.deselectCell(from);
					this.selectedCell = null;
					this.gamePlay.setCursor('auto')
					setTimeout(() => {
						this.computreStep()
					}, 2000)
				}
				this.gamePlay.deselectCell(from);
			}
			return;
		}


		if (this.selectedCell === index) {
			this.gamePlay.deselectCell(index);
			this.gamePlay.setCursor('auto')
			this.selectedCell = null;
			return;
		}


		if (this.selectedCell !== null && this.selectedCell !== undefined) {
			if (cell.character.owner === 'computer' && fromCell.character.owner === 'player') {
				const canAttack = this.checkDistance(fromCell.position, index, 'attack')
				if (canAttack) {
					this.hit(fromCell, cell).then(() => {
						this.computreStep();
					});
				}
			}
			this.gamePlay.deselectCell(this.selectedCell);
		}



		if (cell?.character?.owner === 'player') {
			this.gamePlay.setCursor('pointer')
			this.selectedCell = index;
			this.gamePlay.selectCell(index);
		}
		// TODO: react to click
	}


	onCellEnter(index) {
		if (this.blocked) return;
		let check = this.position.find(el => el.position === index)
		let selectedPosition = this.position.find(el => el.position === this.selectedCell)

		if (check) {
			let message = `${check.character.type} 🎖 ${check.character.level} ⚔ ${check.character.attack} 🛡 ${check.character.defence} ❤ ${check.character.health}`;

			this.gamePlay.showCellTooltip(message, index)
		}

		if (selectedPosition?.character?.owner === 'player') {
			let posibilityMove = this.checkDistance(this.selectedCell, index);
			let posibilityAttack = this.checkDistance(this.selectedCell, index, 'attack');

			if (posibilityAttack && check?.character?.owner === 'computer') {
				this.gamePlay.selectCell(index, 'red')
				this.gamePlay.setCursor('crosshair')
				return
			}

			if (!posibilityAttack && check && check.character.owner === 'computer') {
				this.gamePlay.setCursor('not-allowed')
				this.gamePlay.deselectCell(index)
			}

			if (posibilityMove && index !== this.selectedCell) {
				this.gamePlay.selectCell(index, 'green')
			}

			if (check && check.character.owner === 'player') {
				this.gamePlay.selectCell(index)
			}


		} else {
			this.gamePlay.setCursor('auto')
		}

		// TODO: react to mouse enter
	}

	onCellLeave(index) {
		if (this.blocked) return

		let choise = this.position.find(el => el.position === this.selectedCell);

		this.gamePlay.hideCellTooltip(index)

		if (index !== this.selectedCell) {
			this.gamePlay.deselectCell(index)
		}

		if (choise?.character?.owner === 'player') {
			this.gamePlay.setCursor('pointer');
		} else {
			this.gamePlay.setCursor('auto');
    }
	}
}



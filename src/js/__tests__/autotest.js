import {
	calcTileType
} from '../utils'
import Character from '../Character';
import Bowman from '../characters/Bowman';
import Daemon from '../characters/Daemon';
import Magician from '../characters/Magician';
import Swordsman from '../characters/Swordsman';
import Undead from '../characters/Undead';
import Vampire from '../characters/Vampire';
import {
	characterGenerator,
	generateTeam
} from '../generators'
import GameController from '../GameController';

test.each([
	['top-left', 0, 8],
	['top-right', 7, 8],
	['top', 1, 8],
	['bottom-left', 56, 8],
	['bottom-right', 63, 8],
	['bottom', 58, 8],
	['right', 15, 8],
	['left', 32, 8],
	['center', 27, 8]
])('test calcTileType', (type, index, boardSize) => {
	let calcType = calcTileType(index, boardSize)
	expect(calcType).toBe(type)
})


test('create class Character', () => {
	expect(() => new Character(1)).toThrow('Недоступен для создания, технический класс')
})

test.each([
	[Bowman, 1, 25, 25],
	[Swordsman, 1, 40, 10],
	[Magician, 1, 10, 40],
	[Vampire, 1, 25, 25],
	[Undead, 1, 40, 10],
	[Daemon, 1, 10, 10],
])('test create class', (CharacterClass, level, attack, defence) => {
	const obj = new CharacterClass(level);

	expect(obj).toMatchObject({
		attack: attack,
		defence: defence,
	});
});

test('test continuity characterGenerator and create', () => {
	let allowedTypes = [
		Bowman,
		Swordsman,
		Magician,
		Vampire,
		Undead,
		Daemon
	];
	let maxLevel = 1;
	let generate = characterGenerator(allowedTypes, maxLevel);
	let character = generate.next().value;

	for (let i = 0; i < 50; i++) {
		let {
			value,
			done
		} = generate.next();

		expect(done).toBe(false);
		expect(value).not.toBe(character);

		character = value;
	}
})

test('test generateTeam', () => {
	let allowedTypes = [
		Bowman,
		Swordsman,
		Magician,
		Vampire,
		Undead,
		Daemon
	];

	let maxLevel = 3;
	let characterCount = 4;

	let generator = generateTeam(allowedTypes, maxLevel, characterCount)
	generator.forEach(element => {
		expect(element.level).toBeLessThanOrEqual(maxLevel)
	})

	expect(generator).toHaveLength(characterCount)
});

test('test hover character', () => {
	const gamePlay = {
		showCellTooltip: jest.fn(),
		selectCell: jest.fn(),
		deselectCell: jest.fn(),
		setCursor: jest.fn(),
		hideCellTooltip: jest.fn(),
	};

	const controller = new GameController(gamePlay, {});

	const character = new Bowman(1);

	controller.position.push({
		position: 0,
		character,
	});

	controller.onCellEnter(0);

	expect(gamePlay.showCellTooltip).toHaveBeenCalled();
	expect(gamePlay.showCellTooltip).toHaveBeenCalledWith(
		'bowman 🎖 1 ⚔ 25 🛡 25 ❤ 50',
		0
	);
});

test('testing checkDistance step ', () => {
	const gameCont = new GameController({}, {});

	const character = new Bowman(1);

	gameCont.position.push({
		position: 0,
		character,
	});

	const check = gameCont.checkDistance(0, 3, 'step');

	expect(check).toBe(true);
})

test('testing checkDistance step ', () => {
	const gameCont = new GameController({}, {});

	const character = new Bowman(1);

	gameCont.position.push({
		position: 0,
		character,
	});

	const check = gameCont.checkDistance(0, 3, 'step');

	expect(check).toBe(true);
})

test('testing checkDistance step ', () => {
	const gameCont = new GameController({}, {});

	const character = new Magician(1);

	gameCont.position.push({
		position: 0,
		character,
	});

	const check = gameCont.checkDistance(0, 3, 'attack');

	expect(check).toBe(true);
})

test('loadGame success', () => {
	const mockData = {
		level: 2,
		position: [{
			position: 0,
			character: {
				type: 'bowman'
			}
		}],
	};

	const stateService = {
		load: jest.fn(() => mockData),
	};

	const controller = new GameController({}, stateService);

	const result = controller.loadGame();

	expect(result).toBe(true);
	expect(controller.level).toBe(2);
	expect(controller.position).toEqual(mockData.position);
});
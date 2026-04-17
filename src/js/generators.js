
/**
 * Формирует экземпляр персонажа из массива allowedTypes со
 * случайным уровнем от 1 до maxLevel
 *
 * @param allowedTypes массив классов
 * @param maxLevel максимальный возможный уровень персонажа
 * @returns генератор, который при каждом вызове
 * возвращает новый экземпляр класса персонажа
 *
 */
export function* characterGenerator(allowedTypes, maxLevel) {
   while (true){
      let typesArr = allowedTypes;
      let index = Math.floor(Math.random()*allowedTypes.length);
      let CharacterType = typesArr[index];
      let randomLevel = Math.floor(Math.random() * maxLevel) + 1;
          
      yield new CharacterType(randomLevel)
   }
  // TODO: write logic here
}

/**
 * Формирует массив персонажей на основе characterGenerator
 * @param allowedTypes массив классов
 * @param maxLevel максимальный возможный уровень персонажа
 * @param characterCount количество персонажей, которое нужно сформировать
 * @returns экземпляр Team, хранящий экземпляры персонажей. Количество персонажей в команде - characterCount
 * */
export function generateTeam(allowedTypes, maxLevel, characterCount) {
    const generator = characterGenerator(allowedTypes, maxLevel);
   return Array.from({length:characterCount}, () => {
    return generator.next().value;
   })
  // TODO: write logic here
}

/**
 * Базовый класс, от которого наследуются классы персонажей
 * @property level - уровень персонажа, от 1 до 4
 * @property attack - показатель атаки
 * @property defence - показатель защиты
 * @property health - здоровье персонажа
 * @property type - строка с одним из допустимых значений:
 * swordsman
 * bowman
 * magician
 * daemon
 * undead
 * vampire
 */
export default class Character {
  constructor(level, type = 'generic') {
    if(new.target === Character){
      throw new Error ('Недоступен для создания, технический класс')
    }
    this.level = level;
    this.health = 50; 
     const typeList = [
                'bowman', 
                'swordsman', 
                'magician', 
                'daemon', 
                'undead', 
                'zombie',
                'generic'
            ]
        if (typeList.includes(type)) {
            this.type = type;
        } else {
             throw new Error('Введен некорректный тип')  
        }
    this.type = type;
         
    // TODO: выбросите исключение, если кто-то использует "new Character()"
  }

  
}

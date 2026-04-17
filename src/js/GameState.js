export default class GameState {
  static from(object) {
    let obj = {
      position: object.position,
      status: object.status,
      level: object.level,
      score: object.score || 0,
      maxScore: object.maxScore
    }   

    // TODO: create object
    return obj;
  }
}

import { _decorator, Component, Node } from "cc";
const { ccclass, property } = _decorator;

@ccclass("SpinManager")
export class SpinManager extends Component {
  static readonly left_spin_data = [
    25, 6, 4, 0, 6, 4, 55, 15, 0, 4, 6, 15, 4, 0, 6, 4, 15, 4, 0, 6, 55, 4, 6,
    0, 4,
  ];
  static readonly right_spin_data = [
    25, 4, 6, 4, 0, 15, 6, 4, 25, 0, 4, 6, 15, 4, 0, 6, 4, 6, 25, 0, 4, 15, 6,
    4, 0,
  ];
  static left_spin_result_list: number[] = [];
  static right_spin_result_list: number[] = [];

  static getWheelDataIndex(currentIndex: number): number {
    return currentIndex % 25;
  }
  static getCurrentColor(currentIndex: number, isRight: boolean): number {
    let spin_data = SpinManager.left_spin_data;
    if (isRight) spin_data = SpinManager.right_spin_data;
    return spin_data[currentIndex];
  }
  static setLeftSpinResult(result: number) {
    this.left_spin_result_list = []; 

    if (result === 2) {
      for (let i = 0; i < this.left_spin_data.length; i++) {
        if (this.left_spin_data[i] > 0) {
          this.left_spin_result_list.push(i);
        }
      }
    } else {
      for (let i = 0; i < this.left_spin_data.length; i++) {
        if (result == 55) {
          if (this.left_spin_data[i] != 0 && this.left_spin_data[i] == result) {
            this.left_spin_result_list.push(i);
          }
        } else {
          if (
            this.left_spin_data[i] === result ||
            this.left_spin_data[i] === 0
          ) {
            this.left_spin_result_list.push(i);
          }
        }
      }
    }
  }
  static setRightSpinResult(result: number, left_result: number) {
    this.right_spin_result_list = [];
    if (result != 2) {
      for (let i = 0; i < this.right_spin_data.length; i++) {
        if (
          (this.right_spin_data[i] == left_result ||
            this.right_spin_data[i] == 0) &&
          left_result != 0
        ) {
          this.right_spin_result_list.push(i);
        } else {
          if (left_result == 0 && this.right_spin_data[i] == result) {
            this.right_spin_result_list.push(i);
          }
        }
      }
    } else {
      for (let i = 0; i < this.right_spin_data.length; i++) {
        if (
          this.right_spin_data[i] != 0 &&
          this.right_spin_data[i] != left_result
        ) {
          this.right_spin_result_list.push(i);
        }
      }
    }
  }
}

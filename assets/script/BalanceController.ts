import { _decorator, Component, Label, Node } from "cc";
import { EventManager } from "./EventManager";
const { ccclass, property } = _decorator;

@ccclass("BalanceController")
export class BalanceController extends Component {
  @property(Label)
  txt_balance: Label = null;
  onLoad() {
    if (localStorage.getItem("spin-match-balance") == null||parseFloat(localStorage.getItem("spin-match-balance"))<=0) {
      localStorage.setItem("spin-match-balance", "10000000");
    }
    this.txt_balance.string = localStorage.getItem("spin-match-balance");
    EventManager.instance.on("update-balance", this.updateBalance, this);
  }
  updateBalance(balance: number, isSpinning: boolean) {
    let current_balance = Number(localStorage.getItem("spin-match-balance"));
    if (isSpinning) {
      current_balance -= balance;
    } else {
      current_balance += balance;
    }
    this.txt_balance.string = current_balance.toString();
    localStorage.setItem("spin-match-balance", current_balance.toString());
  }
}

import { _decorator, Component, Label, Node } from "cc";
import { EventManager } from "./EventManager";
const { ccclass, property } = _decorator;

@ccclass("TotalStakeController")
export class TotalStakeController extends Component {
  total_stake: number = 0.0;
  @property(Label)
  balance: Label = null;
  last_total_stake=0;

  onLoad() {
    this.node.getComponent(Label).string = this.total_stake.toString();
    EventManager.instance.on("add-chip", this.onTotalStakeChange, this);
    EventManager.instance.on("clear-chip", this.onChipClear, this);
    EventManager.instance.on(
      "spin-finish",
      () => {
        EventManager.instance.emit("total-stake-change", this.total_stake);
      },
      this,
    );
    // EventManager.instance.on("rebet",this.rebet,this);
    EventManager.instance.on("button-clear-click", this.buttonClearClick, this);
  }
  onTotalStakeChange(stake: number) {
    this.total_stake += stake;
    this.node.getComponent(Label).string = this.total_stake.toString();
    EventManager.instance.emit("total-stake-change", this.total_stake);
  }
  onChipClear() {
    this.last_total_stake=this.total_stake;
    this.total_stake = 0.0;
    this.node.getComponent(Label).string = this.total_stake.toString();
    EventManager.instance.emit("total-stake-change", this.total_stake);
  }
  // rebet(){
  //   this.total_stake=this.last_total_stake;
  //   EventManager.instance.emit("total-stake-change", this.total_stake);
  // }
  buttonClearClick(){
    this.last_total_stake=0;
    this.total_stake = 0.0;
    this.node.getComponent(Label).string = this.total_stake.toString();
    EventManager.instance.emit("total-stake-change", this.total_stake);
  }
}

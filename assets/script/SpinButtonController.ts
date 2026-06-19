import {
  _decorator,
  Button,
  Component,
  Label,
  Node,
  Sprite,
  SpriteFrame,
  tween,
  v3,
} from "cc";
import { EventManager } from "./EventManager";
const { ccclass, property } = _decorator;

@ccclass("SpinButtonController")
export class SpinButtonController extends Component {
  @property(SpriteFrame)
  disable_frame: SpriteFrame = null;
  @property(SpriteFrame)
  enable_frame: SpriteFrame = null;
  @property(Label)
  txt_button_state: Label = null;
  isActive: boolean = false;
  isRebet: boolean = false;

  protected onLoad(): void {
    this.node.getComponent(Button).interactable = false;
    EventManager.instance.on("total-stake-change", this.totalStakeChange, this);
    EventManager.instance.on("spin-finish", this.spinFinish, this);
    EventManager.instance.on("spining",this.spining,this);
    EventManager.instance.on(
      "spin-button-state-change",
      this.buttonStateChange,
      this,
    );
    EventManager.instance.on("free-spin", this.freeSpin, this);
  }
  onClick() {
    EventManager.instance.emit("click-sound-play")
    this.node.getComponent(Button).interactable = false;
    this.node.getComponent(Sprite).spriteFrame = this.disable_frame;
    EventManager.instance.emit("left-spin");
    EventManager.instance.emit("right-spin");
    EventManager.instance.emit("spining");
    EventManager.instance.emit("calculate-balance", this.isRebet);
  }
  spining(){
    //  this.isActive=false;
    this.node.getComponent(Button).interactable=this.isActive;
    this.onButtonFrameChange();
    tween(this.node)
            .to(0.05, { scale: v3(0.85, 0.85, 1) }) // Lún xuống
            .to(0.15, { scale: v3(0, 0, 0) }, { easing: "backIn" }) // Thu nhỏ tàng hình
            .start();
  }
  spinFinish() {
    // this.node.active=true
    this.isActive=true;
    this.node.getComponent(Button).interactable = this.isActive;
    this.onButtonFrameChange();
    tween(this.node)
            // Phóng to lên mức 1 với độ nảy lò xo (backOut)
            .to(0.3, { scale: v3(1, 1, 1) }, { easing: "backOut" }) 
            .start();
  }
  onButtonFrameChange() {
    this.node.getComponent(Sprite).spriteFrame = this.isActive
      ? this.enable_frame
      : this.disable_frame;
  }
  totalStakeChange(total_stake: number) {
    this.onButtonStateChange(total_stake);
  }
  onButtonStateChange(total_stake: number) {
    if (!this.isRebet) {
      this.isActive = total_stake != 0 ? true : false;
    } else {
      this.isActive = this.isRebet;
    }

    this.onButtonFrameChange();
    this.node.getComponent(Button).interactable = this.isActive;
  }
  buttonStateChange(isRebet: boolean) {
    this.isRebet = isRebet;
    this.txt_button_state.string = this.isRebet ? "Rebet" : "Spin";
    this.isActive = this.isRebet;
  }
  freeSpin() {
    EventManager.instance.emit("result-change-by-free-spin", 0);
    EventManager.instance.emit("left-spin");
    EventManager.instance.emit("right-spin");
    EventManager.instance.emit("spining");
  }
}

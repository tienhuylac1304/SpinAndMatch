import {
  _decorator,
  Button,
  Component,
  Sprite,
  SpriteFrame,
} from "cc";
import { EventManager } from "./EventManager";
const { ccclass, property } = _decorator;

@ccclass("ClearButtonController")
export class ClearButtonController extends Component {
  @property(SpriteFrame)
  disable_frame: SpriteFrame = null;
  @property(SpriteFrame)
  enable_frame: SpriteFrame = null;
  isActive: boolean = false;
  isSpining:boolean=false;

  onLoad() {
    this.node.getComponent(Button).interactable = false;
    EventManager.instance.on(
      "total-stake-change",
      this.onButtonStateChange,
      this,
    );
    EventManager.instance.on("spin-finish", this.spinFinish, this);
    EventManager.instance.on("spining", this.spining, this);
  }
  onDestroy() {
    EventManager.instance.off("total-stake-change", this.onButtonStateChange, this);
    EventManager.instance.off("spin-finish", this.spinFinish, this);
    EventManager.instance.off("spining", this.spining, this);
  }
  onClick() {
    EventManager.instance.emit("button-clear-click");
    EventManager.instance.emit("click-sound-play");
  }
  spining(){
    this.isSpining=true;
     this.node.getComponent(Button).interactable = false;
    this.node.getComponent(Sprite).spriteFrame = this.disable_frame;
  }
  spinFinish() {
    if (this.isActive) {
        this.node.getComponent(Button).interactable = true;
    }
    this.isSpining=false;
    this.onButtonFrameChange();
  }
  onButtonFrameChange() {
    this.node.getComponent(Sprite).spriteFrame = this.isActive
      ? this.enable_frame
      : this.disable_frame;
  }
  onButtonStateChange(total_stake: number) {
    if(!this.isSpining){
    this.isActive = total_stake != 0 ? true : false;
    }
    else this.isActive=!this.isSpining;
    this.onButtonFrameChange();
    this.node.getComponent(Button).interactable = this.isActive;
  }
}

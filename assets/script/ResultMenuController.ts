import { _decorator, Button, Component, Node, Sprite, SpriteFrame, tween, v3 } from "cc";
import { EventManager } from "./EventManager";
const { ccclass, property } = _decorator;

@ccclass("ResultMenuController")
export class ResultMenuController extends Component {
  @property(SpriteFrame)
  x2: SpriteFrame = null;
  @property(SpriteFrame)
  x4: SpriteFrame = null;
  @property(SpriteFrame)
  x6: SpriteFrame = null;
  @property(SpriteFrame)
  x15: SpriteFrame = null;
  @property(SpriteFrame)
  x25: SpriteFrame = null;
  @property(SpriteFrame)
  x55: SpriteFrame = null;
  @property(SpriteFrame)
  wild: SpriteFrame = null;
  onLoad() {
    this.changeFrame(0);
    EventManager.instance.on("menu-close", this.changeFrame, this);
    EventManager.instance.on("result-change-by-free-spin", this.changeFrame, this);
    EventManager.instance.on("spining", this.spining,this);
    EventManager.instance.on("spin-finish", this.spinFinish,this);
  }
  onClick() {
    EventManager.instance.emit("click-sound-play");
    EventManager.instance.emit("open-result-menu");
  }
  changeFrame(selected_option: number) {
    switch (selected_option) {
      case 0:
        this.node.getComponent(Sprite).spriteFrame = this.x2;
        EventManager.instance.emit("get-result", 2);
        break;
      case 1:
        this.node.getComponent(Sprite).spriteFrame = this.x4;
        EventManager.instance.emit("get-result", 4);
        break;
      case 2:
        this.node.getComponent(Sprite).spriteFrame = this.x6;
        EventManager.instance.emit("get-result", 6);
        break;
      case 3:
        this.node.getComponent(Sprite).spriteFrame = this.x15;
        EventManager.instance.emit("get-result", 15);
        break;
      case 4:
        this.node.getComponent(Sprite).spriteFrame = this.x25;
        EventManager.instance.emit("get-result", 25);
        break;
      case 5:
        this.node.getComponent(Sprite).spriteFrame = this.x55;
        EventManager.instance.emit("get-result", 55);
        break;
      case 6:
        this.node.getComponent(Sprite).spriteFrame = this.wild;
        EventManager.instance.emit("get-result", 0);
        break;
      default:
        this.node.getComponent(Sprite).spriteFrame = this.x2;
        EventManager.instance.emit("get-result", 2);
        break;
    }
  }
  spining(){
    tween(this.node)
            .to(0.05, { scale: v3(0.85, 0.85, 1) }) // Lún xuống
            .to(0.15, { scale: v3(0, 0, 0) }, { easing: "backIn" }) // Thu nhỏ tàng hình
            .start();
    this.node.getComponent(Button).interactable=false;
  }
  spinFinish(){
    tween(this.node)
            // Phóng to lên mức 1 với độ nảy lò xo (backOut)
            .to(0.3, { scale: v3(1, 1, 1) }, { easing: "backOut" }) 
            .call(() => {
                // Sau khi hiện hình xong mới mở khóa cho bấm tiếp
                if (this.node.getComponent(Button)) this.node.getComponent(Button).interactable = true;
            })
            .start();
  }
}

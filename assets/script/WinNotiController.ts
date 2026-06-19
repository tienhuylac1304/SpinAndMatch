import { _decorator, Component, Label, Node ,Animation} from "cc";
import { EventManager } from "./EventManager";
const { ccclass, property } = _decorator;

@ccclass("WinNotiController")
export class WinNotiController extends Component {
  @property(Label)
  txt_cash: Label = null;
  @property(Animation)
  coin_anim:Animation=null;
  onLoad() {
    this.node.active = false;
    EventManager.instance.on("show-win-noti", this.showWinNoti, this);
  }
  showWinNoti(win_amount: number) {
    EventManager.instance.emit("win-sound-play");
    this.txt_cash.string = win_amount.toString();
    this.node.active = true;

    if (this.coin_anim) {
      this.coin_anim.node.active = true;
      // Nếu bạn để clip nổ xu ở ô Default Clip thì chỉ cần gọi play() để trống là nó chạy
      this.coin_anim.play(); 
    }

    this.scheduleOnce(() => {

      if (this.coin_anim) {
        this.coin_anim.stop();
      }

      this.node.active = false;
      EventManager.instance.emit("update-balance", win_amount, false);
      EventManager.instance.emit("spin-finish");
    }, 2);
  }
}

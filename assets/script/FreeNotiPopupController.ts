import { _decorator, Component, Node } from 'cc';
import { EventManager } from './EventManager';
const { ccclass, property } = _decorator;

@ccclass('FreeNotiPopupController')
export class FreeNotiPopup_controller extends Component {
    onLoad(){
        this.node.active=false;
        EventManager.instance.on("show-free-spin-noti", this.show, this);
    }
    show(){
        EventManager.instance.emit("win-sound-play")
        this.node.active=true;
    }
    onContinue(){
        EventManager.instance.emit("click-sound-play")
        EventManager.instance.emit("free-spin");
        this.node.active=false;
    }
}


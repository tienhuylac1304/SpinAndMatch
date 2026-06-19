import { _decorator, Button, Component, Node, tween, v3 } from 'cc';
import { EventManager } from './EventManager';
const { ccclass, property } = _decorator;

@ccclass('GameFeatController')
export class GameFeatController extends Component {
    onLoad(){
        EventManager.instance.on("spining",this.spining,this);
        EventManager.instance.on("spin-finish",this.spinFinish,this);
    }
    spining(){
        tween(this.node)
            .to(0.05, { scale: v3(0.85, 0.85, 1) }) // Lún xuống
            .to(0.15, { scale: v3(0, 0, 0) }, { easing: "backIn" }) // Thu nhỏ tàng hình
            .start();
    }
    spinFinish(){
        tween(this.node)
            // Phóng to lên mức 1 với độ nảy lò xo (backOut)
            .to(0.3, { scale: v3(1, 1, 1) }, { easing: "backOut" }) 
            .start();
    }
}


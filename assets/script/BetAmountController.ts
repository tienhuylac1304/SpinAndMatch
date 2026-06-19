import { _decorator, Button, Component, Node } from 'cc';
import { EventManager } from './EventManager';
const { ccclass, property } = _decorator;

@ccclass('BetAmountController')
export class BetAmountController extends Component {
    onLoad(){
        this.node.active=false;
        EventManager.instance.on("open-bet-amount-menu", this.onOpenPopUp, this);
    }
    onOpenPopUp(){
        this.node.active=true;
    }
    onClose(event:Event, customEventData:string){
        EventManager.instance.emit("click-sound-play")
        this.node.active=false;
        EventManager.instance.emit("bet-amount-selected-change", parseFloat(customEventData));
    }
}


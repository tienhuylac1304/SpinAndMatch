import { _decorator, Component, Node } from 'cc';
import { EventManager } from './EventManager';
const { ccclass, property } = _decorator;

@ccclass('BetController')
export class BetController extends Component {
    current_bet:number[] = [0,0,0,0,0,0];
    last_bet:number[]=[0,0,0,0,0,0];

    onLoad(){
        EventManager.instance.on("place-bet", this.onPlaceBet, this);
        EventManager.instance.on("clear-chip", this.onClearChip, this);
        EventManager.instance.on("spining", this.sendCurrentbet, this);
        EventManager.instance.on("rebet", this.rebet,this)
        EventManager.instance.on("button-clear-click", this.buttonClearClick, this);
    }
    onPlaceBet(option_id:string, amount:number){
        switch (option_id) {
            case "2":
                this.current_bet[0] += amount;
                break;
            case "4":
                this.current_bet[1] += amount;
                break;
            case "6":
                this.current_bet[2] += amount;
                break;
            case "15":
                this.current_bet[3] += amount;
                break;
            case "25":
                this.current_bet[4] += amount;
                break;
            case "55":
                this.current_bet[5] += amount;
                break;
            default:
                break;
        }
}
    onClearChip(){
        this.last_bet=this.current_bet;
        this.current_bet=[0,0,0,0,0,0];
    }
    sendCurrentbet(){
        EventManager.instance.emit("get-current-bet", this.current_bet);
    }
    rebet(){
        this.current_bet=this.last_bet;
        EventManager.instance.emit("get-current-bet", this.current_bet);
    }
    buttonClearClick(){
        this.last_bet=[0,0,0,0,0,0];
        this.current_bet=[0,0,0,0,0,0];
    }
}

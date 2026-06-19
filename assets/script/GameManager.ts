import { _decorator, Component, Label, Node } from 'cc';
import { EventManager } from './EventManager';
const { ccclass, property } = _decorator;

@ccclass('GameManager')
export class GameManager extends Component {
    @property(Label)
    txt_total_stake:Label=null;
    @property(Label)
    txt_balance:Label=null;
    left_wheel_result:number=-1;
    right_wheel_result:number=-1;
    current_bet:number[]=[0,0,0,0,0,0];
    result:number=-1;
    auto_play_count: number=0;
    last_spin_total_stake: number=0;
    last_bet:number[]=[0,0,0,0,0,0];
    isRebet:boolean=false;

    onLoad(){
        EventManager.instance.on("calculate-balance", this.updateBalance, this);
        EventManager.instance.on("right-spin-finish", this.checkWin, this);
        EventManager.instance.on("get-current-bet", this.getCurrentBet, this);
        EventManager.instance.on("get-result", this.getResult, this);
        EventManager.instance.on("spin-finish", this.spinFinish, this);
        //EventManager.instance.on("check-win", this.checkWin, this);
    }
    updateBalance(isRebet:boolean){
        this.isRebet=isRebet;
        let total_stake=parseFloat(this.txt_total_stake.string);
        if(isRebet){
            total_stake=this.last_spin_total_stake;
            EventManager.instance.emit("rebet");
        }
        EventManager.instance.emit("update-balance",total_stake, true);
    }
    checkWin(){
        let balance=0;
        switch (this.result) {
            case 2:
                balance=this.isRebet?this.last_bet[0]*2:this.current_bet[0]*2;
                break;
            case 4: 
                balance=this.isRebet?this.last_bet[1]*4:this.current_bet[1]*4;
                break;
            case 6:
                balance=this.isRebet?this.last_bet[2]*6:this.current_bet[2]*6;
                break;
            case 15:
                balance=this.isRebet?this.last_bet[3]*15:this.current_bet[3]*15;
                break;
            case 25:
                balance=this.isRebet?this.last_bet[4]*25:this.current_bet[4]*25;
                break;
            case 55:
                balance=this.isRebet?this.last_bet[5]*55:this.current_bet[5]*55;
                break;
            default:
                break;
        }
        if(balance>0){
        EventManager.instance.emit("show-win-noti",balance);
        }
        else if(this.result==0){
            EventManager.instance.emit("show-free-spin-noti");
        }
        else
            EventManager.instance.emit("spin-finish"); 
    }
    getCurrentBet(current_bet:number[]){
        this.current_bet=current_bet;
    }
    getResult(result:number){
        this.result=result;
        EventManager.instance.emit("get-spin-result", this.result);
    }
    spinFinish(){
        if(this.txt_total_stake.string!="0"){
            this.last_spin_total_stake=parseFloat(this.txt_total_stake.string);
        }
        if(this.current_bet.some(bet => bet > 0)){
            this.last_bet=this.current_bet;
        }
        EventManager.instance.emit("clear-chip");
        if(parseFloat(this.txt_balance.string)<parseFloat(this.txt_total_stake.string)){  
            EventManager.instance.emit("spin-button-state-change", false);
        }
        else{
            EventManager.instance.emit("spin-button-state-change", true);
        }
    }
}


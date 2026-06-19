import { _decorator, Button, Component, Node, Sprite, SpriteFrame } from 'cc';
import { EventManager } from './EventManager';
const { ccclass, property } = _decorator;

@ccclass('BetAmountButton')
export class BetAmountButton extends Component {
    @property(SpriteFrame)
    chip_50:SpriteFrame=null;
    @property(SpriteFrame)
    chip_250:SpriteFrame=null;
    @property(SpriteFrame)
    chip_1000:SpriteFrame=null;
    @property(SpriteFrame)
    chip_5000:SpriteFrame=null;
    @property(SpriteFrame)
    chip_25000:SpriteFrame=null;
    @property(SpriteFrame)
    chip_250000:SpriteFrame=null;
    @property(SpriteFrame)
    chip_1000000:SpriteFrame=null;
    onLoad(){
        EventManager.instance.on("bet-amount-selected-change", this.betAmountChange, this);
        EventManager.instance.on("spining",this.spining,this);
        EventManager.instance.on("spin-finish",this.spinFinish,this);
    }
    onClick(){
        EventManager.instance.emit("open-bet-amount-menu");
        EventManager.instance.emit("click-sound-play")
    }
    betAmountChange(bet_mount_index:number){
        let bet_amount=this.getBetAmount(bet_mount_index);
        EventManager.instance.emit("bet-amount-change", bet_amount);
    }
    getBetAmount(bet_mount_index:number):number{
        switch (bet_mount_index) {
            case 0:
                this.node.getComponent(Sprite).spriteFrame=this.chip_50;
                return 50;
            case 1:
                this.node.getComponent(Sprite).spriteFrame=this.chip_250;
                return 250;
            case 2:
                this.node.getComponent(Sprite).spriteFrame=this.chip_1000;
                return 1000;
            case 3:
                this.node.getComponent(Sprite).spriteFrame=this.chip_5000;
                return 5000;
            case 4:
                this.node.getComponent(Sprite).spriteFrame=this.chip_25000;
                return 25000;
            case 5:
                this.node.getComponent(Sprite).spriteFrame=this.chip_250000;
                return 250000;
            case 6:
                this.node.getComponent(Sprite).spriteFrame=this.chip_1000000;
                return 1000000;
            default:
                this.node.getComponent(Sprite).spriteFrame=this.chip_50;
                return 50;
        }
    }
    spining(){
        this.node.getComponent(Button).interactable=false
    }
    spinFinish(){
        this.node.getComponent(Button).interactable=true
    }

}


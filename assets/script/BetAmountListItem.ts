import { _decorator, Animation, Component, Node, Sprite, SpriteFrame } from 'cc';
import { EventManager } from './EventManager';
const { ccclass, property } = _decorator;

@ccclass('BetAmountListItem')
export class BetAmountListItem extends Component {
    @property(Number)
    index:number=-1
    is_selected:boolean=false;
    @property(Animation)
    glowAnim: Animation = null;
    @property(Node)
    border:Node=null
    @property(SpriteFrame)
    border_frame:SpriteFrame=null;
    current_amount_index:number=0;
    protected onLoad(): void {
        this.border.active=false;
        this.runAnim();
        EventManager.instance.on("bet-amount-selected-change",this.isSelectedChange,this);
        EventManager.instance.on("open-bet-amount-menu", this.runAnim, this);
    }
    runAnim(){
        //run
        if(this.index==this.current_amount_index){
            console.log("amount index: "+this.index)
            this.showGlow();
        }
        //stop
        else
        {
            this.hideGlow();
            console.log("I'm here")
        }
    }
    isSelectedChange(index:number){
        this.current_amount_index=index
    }
    showGlow() {
        this.border.active=true;
        if (this.glowAnim) {
            this.glowAnim.play(); 
        }
    }
    hideGlow() {
        this.border.active=false;
        if (this.glowAnim) {
            this.glowAnim.stop();
        }
    }
}


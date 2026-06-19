import { _decorator, Component, Node, Sprite, SpriteFrame } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('TopPokerChipController')
export class TopPokerChipController extends Component {


    onLoad(){

    }

    setFrame(frame: SpriteFrame){
        this.node.getComponent(Sprite).spriteFrame=frame;
    }
}


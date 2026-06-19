import { _decorator, Component, Node } from 'cc';
import { EventManager } from './EventManager';
const { ccclass, property } = _decorator;

@ccclass('ResultHighlightController')
export class ResultHighlightController extends Component {
    protected onLoad(): void {
        this.node.active=false;
        EventManager.instance.on("right-spin-finish",this.spinFinish,this)
        EventManager.instance.on("spining",this.spining,this)
    }
    spinFinish(){
        this.node.active=true;
    }
    spining(){
        this.node.active=false;
    }
}


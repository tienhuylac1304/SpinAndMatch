import { _decorator, Component, Node } from 'cc';
import { EventManager } from './EventManager';
const { ccclass, property } = _decorator;

@ccclass('OptionManager')
export class OptionManager extends Component {
    onLoad(){
        this.node.active=false;
        EventManager.instance.on("open-result-menu", this.openOption, this);
    }
    openOption(){
        this.node.active=true;
    }
    closeOption(selected_option:number){
        EventManager.instance.emit("click-sound-play");
        this.node.active=false;
        EventManager.instance.emit("menu-close", selected_option);
    }
    optionClick(Event:Event, customEventData:string){
        const selected_option = parseInt(customEventData);
        this.closeOption(selected_option);
    }
}


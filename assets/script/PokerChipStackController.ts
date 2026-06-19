import { _decorator, Component, instantiate, Node, Prefab, Sprite, SpriteFrame } from 'cc';
import { TopPokerChipController } from './TopPokerChipController';
import { EventManager } from './EventManager';
const { ccclass, property } = _decorator;

const CHIP_VALUES = [1000000, 250000, 25000, 5000, 1000, 250, 50];
const MAX_CHIP_HEIGHT =1;

@ccclass('PokerChipController')
export class PokerChipController extends Component {
    @property(Prefab) chip_border: Prefab = null;
    @property(Node) top_chip: Node = null;

    @property(SpriteFrame) chip_50: SpriteFrame = null;
    @property(SpriteFrame) chip_250: SpriteFrame = null;
    @property(SpriteFrame) chip_1000: SpriteFrame = null;
    @property(SpriteFrame) chip_5000: SpriteFrame = null;
    @property(SpriteFrame) chip_25000: SpriteFrame = null;
    @property(SpriteFrame) chip_250000: SpriteFrame = null;
    @property(SpriteFrame) chip_1000000: SpriteFrame = null;

    @property(SpriteFrame) border_chip_50: SpriteFrame = null;
    @property(SpriteFrame) border_chip_250: SpriteFrame = null;
    @property(SpriteFrame) border_chip_1000: SpriteFrame = null;
    @property(SpriteFrame) border_chip_5000: SpriteFrame = null;
    @property(SpriteFrame) border_chip_25000: SpriteFrame = null;
    @property(SpriteFrame) border_chip_250000: SpriteFrame = null;
    @property(SpriteFrame) border_chip_1000000: SpriteFrame = null;

    chipThickness = 7; 
    
    private currentTopValue: number = 0; 
    private currentTotalAmount: number = 0;
    private spawnedBorders: Node[] = [];
    private originalTopY: number | null = null;
    last_chip:Node=null;

    onLoad() {
        if (this.originalTopY === null) {
            this.originalTopY = this.top_chip.position.y;
        }
        EventManager.instance.on("clear-chip", this.onClear, this);
        EventManager.instance.on("button-clear-click", this.buttonClearClick, this);
    }

    onDestroy() {
        EventManager.instance.off("clear-chip", this.onClear, this);
        EventManager.instance.off("button-clear-click", this.buttonClearClick, this);
    }

    onClear() {
        this.last_chip=this.node;
        this.node.destroy();
    }

    loadChipFrame(initial_bet: number) {
        this.currentTopValue = initial_bet;
        this.currentTotalAmount = initial_bet; 
        let frame = this.checkChipFrame(initial_bet);
        this.top_chip.getComponent(TopPokerChipController).setFrame(frame);
    }

    addMoreBet(new_chip_amount: number) {
       
        this.currentTotalAmount += new_chip_amount;

        if (this.spawnedBorders.length >= MAX_CHIP_HEIGHT - 1) {
            this.compressChips(); 
            return;
        }

        let newEdgeNode = instantiate(this.chip_border);
        this.node.addChild(newEdgeNode);

        let edgeSprite = newEdgeNode.getComponent(Sprite);
        if (edgeSprite) {
            edgeSprite.spriteFrame = this.checkChipAddedFrame(this.currentTopValue);
        }

        if (this.originalTopY === null) this.originalTopY = this.top_chip.position.y;
        let layer = this.spawnedBorders.length + 1;
        let previousTopY = this.originalTopY + ((layer - 1) * this.chipThickness);

        newEdgeNode.setPosition(this.top_chip.position.x, previousTopY - 10);
        this.spawnedBorders.push(newEdgeNode);

        let newTopY = this.originalTopY + (layer * this.chipThickness);
        this.top_chip.setPosition(this.top_chip.position.x, newTopY);

        this.currentTopValue = new_chip_amount; 
        let frame = this.checkChipFrame(this.currentTopValue);
        this.top_chip.getComponent(TopPokerChipController).setFrame(frame);

        this.top_chip.setSiblingIndex(this.node.children.length - 1);
    }

    private compressChips() {
       
        for (let i = 0; i < this.spawnedBorders.length; i++) {
            if (this.spawnedBorders[i] && this.spawnedBorders[i].isValid) {
                this.spawnedBorders[i].removeFromParent();
                this.spawnedBorders[i].destroy();
            }
        }
        this.spawnedBorders = [];
        this.top_chip.setPosition(this.top_chip.position.x, this.originalTopY!);

       
        let remainingAmount = this.currentTotalAmount;
        let chipsToRender: number[] = [];

        for (let i = 0; i < CHIP_VALUES.length; i++) {
            let chipValue = CHIP_VALUES[i];
            let count = Math.floor(remainingAmount / chipValue);
            if (count > 0) {
                for (let j = 0; j < count; j++) {
                    chipsToRender.push(chipValue);
                }
                remainingAmount -= count * chipValue;
            }
        }

        for (let layer = 0; layer < chipsToRender.length; layer++) {
            let currentChipValue = chipsToRender[layer];

            let frame = this.checkChipFrame(currentChipValue);
            this.top_chip.getComponent(TopPokerChipController).setFrame(frame);

            let newTopY = this.originalTopY! + (layer * this.chipThickness);
            this.top_chip.setPosition(this.top_chip.position.x, newTopY);

            if (layer > 0) {
                let valueForBorder = chipsToRender[layer - 1]; 
                let newEdgeNode = instantiate(this.chip_border);
                this.node.addChild(newEdgeNode);
                
                let edgeSprite = newEdgeNode.getComponent(Sprite);
                if (edgeSprite) {
                    edgeSprite.spriteFrame = this.checkChipAddedFrame(valueForBorder);
                }

                let previousTopY = this.originalTopY! + ((layer - 1) * this.chipThickness);
                newEdgeNode.setPosition(this.top_chip.position.x, previousTopY - 10);
                
                this.top_chip.setSiblingIndex(this.node.children.length - 1);
                this.spawnedBorders.push(newEdgeNode);
            }
        }


        this.currentTopValue = chipsToRender[chipsToRender.length - 1];
    }

    checkChipFrame(bet_amount: number): SpriteFrame {
        switch (bet_amount) {
            case 50: return this.chip_50;
            case 250: return this.chip_250;
            case 1000: return this.chip_1000;
            case 5000: return this.chip_5000;
            case 25000: return this.chip_25000;
            case 250000: return this.chip_250000;
            case 1000000: return this.chip_1000000;
            default: return this.chip_50;
        }
    }

    checkChipAddedFrame(bet_amount: number): SpriteFrame {
        switch (bet_amount) {
            case 50: return this.border_chip_50;
            case 250: return this.border_chip_250;
            case 1000: return this.border_chip_1000;
            case 5000: return this.border_chip_5000;
            case 25000: return this.border_chip_25000;
            case 250000: return this.border_chip_250000;
            case 1000000: return this.border_chip_1000000;
            default: return this.border_chip_50;
        }
    }
    restoreChips(total_amount: number) {

        if (this.originalTopY === null) {
            this.originalTopY = this.top_chip.position.y;
        }
        
        this.currentTotalAmount = total_amount;
        
        this.compressChips(); 
    }
    buttonClearClick(){
        this.last_chip=null;
        this.node.destroy();
    }
}
import {
  _decorator,
  Button,
  Component,
  instantiate,
  Label,
  Node,
  Prefab,
} from "cc";
import { PokerChipController } from "./PokerChipStackController";
import { EventManager } from "./EventManager";
const { ccclass, property } = _decorator;

@ccclass("BetOptionController")
export class BetOptionController extends Component {
  @property(Prefab)
  poker_chip_stack: Prefab = null;
  @property(Label)
  txt_stake: Label = null;
  @property(Label)
  txt_total_stake: Label = null;
  @property(Label)
  txt_balance: Label = null;
  bet_amount: number = 50;
  current_bet: number = 0;
  last_stake: number = 0;
  onLoad() {
    this.txt_stake.string = "0";
    EventManager.instance.on("bet-amount-change", this.getBetAmout, this);
    EventManager.instance.on("clear-chip", this.onClear, this);
    EventManager.instance.on("not-enough-balance", this.disable, this);
    EventManager.instance.on("rebet", this.onRebet, this);
    EventManager.instance.on("button-clear-click", this.buttonClearClick, this);
    EventManager.instance.on("spining",this.spining, this);
    EventManager.instance.on("spin-finish",this.spinFinish,this);
  }
  initPokerChipStack() {
    let chipStackNode = instantiate(this.poker_chip_stack);
    chipStackNode.name = "poker_chip_container";

    chipStackNode
      .getComponent(PokerChipController)
      .loadChipFrame(this.bet_amount);

    this.node.addChild(chipStackNode);
  }

  getBetAmout(bet_amount: number) {
    this.bet_amount = bet_amount;
  }
  onClear() {
    this.last_stake = this.current_bet;
    this.txt_stake.string = "0";
    this.current_bet = 0;
    EventManager.instance.emit("spin-button-state-change", false);
  }
  onClickBetOption(event: Event, customEventData: string) {
    let optionId = customEventData;

    this.placeBet(optionId, this.bet_amount);

    this.addChip();
  }

  placeBet(optionId: string, amount: number) {
    EventManager.instance.emit("place-bet", optionId, amount);
  }
  addChip() {
    let existingChipContainer = this.node.getChildByName(
      "poker_chip_container",
    );
    if (
      parseFloat(this.txt_total_stake.string) + this.bet_amount <=
      parseFloat(this.txt_balance.string)
    ) {
      if (!existingChipContainer) {
        this.initPokerChipStack();
        existingChipContainer = this.node.getChildByName(
          "poker_chip_container",
        );
        this.current_bet += this.bet_amount;
        this.txt_stake.string = this.current_bet.toString();
      } else {
        let controller =
          existingChipContainer.getComponent(PokerChipController);
        if (controller) {
          controller.addMoreBet(this.bet_amount);

          this.current_bet += this.bet_amount;
          this.txt_stake.string = this.current_bet.toString();
        }
      }
      EventManager.instance.emit("add-chip", this.bet_amount);
      EventManager.instance.emit("spin-button-state-change", false);
    }
  }
  disable() {
    this.node.getComponent(Button).interactable = false;
  }
  onRebet() {
    // Nếu ván trước không cược đồng nào cửa này -> Bỏ qua
    if (this.last_stake === 0) return;

    let current_balance = parseFloat(this.txt_balance.string);
    let total_staked_so_far = parseFloat(this.txt_total_stake.string);

    // Kiểm tra xem số tiền Rebet có vượt quá số dư không
    if (total_staked_so_far + this.last_stake <= current_balance) {
      // 1. Phục hồi số liệu
      this.current_bet = this.last_stake;
      this.txt_stake.string = this.current_bet.toString();

      // 2. Phục hồi hình ảnh (Vẽ lại cọc chip)
      let existingChipContainer = this.node.getChildByName(
        "poker_chip_container",
      );
      if (!existingChipContainer) {
        let chipStackNode = instantiate(this.poker_chip_stack);
        chipStackNode.name = "poker_chip_container";
        this.node.addChild(chipStackNode);

        // Gọi hàm phục hồi thần thánh bên PokerChipController
        let controller = chipStackNode.getComponent(PokerChipController);
        if (controller) {
          controller.restoreChips(this.current_bet);
        }
      }

      // 3. Bắn event báo lên hệ thống tổng
      EventManager.instance.emit("add-chip", this.current_bet);
      EventManager.instance.emit("spin-button-state-change", true); // Bật nút Spin vì đã có cược
    }
  }
  buttonClearClick() {
    this.last_stake = 0;
    this.txt_stake.string = "0";
    this.current_bet = 0;
    EventManager.instance.emit("spin-button-state-change", false);
  }
  spining(){
    this.node.getComponent(Button).interactable=false
  }
  spinFinish(){
    this.node.getComponent(Button).interactable=true;
  }
}

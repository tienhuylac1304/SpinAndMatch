import { _decorator, AudioClip, AudioSource, Component, math, Node, tween } from "cc";
import { EventManager } from "./EventManager";
import { SpinManager } from "./SpinManager";
const { ccclass, property } = _decorator;

@ccclass("RightSpinController")
export class RightSpinController extends Component {
  currentIndex: number = 0;
  game_result: number = -1;
  left_result: number = -1;
  
  private logicalAngle: number = 0;

  @property(Node)
needleNode: Node = null; 
@property([AudioClip])
    tickSounds: AudioClip[] = [];

    // Tạo một cái "loa" để phát âm thanh
    @property(AudioSource)
    audioSource: AudioSource = null;

// Biến phụ để theo dõi xem vòng quay đã đi qua bao nhiêu ô
private lastPassedItem: number = 0;

  onLoad() {
    EventManager.instance.on("right-spin", this.spin, this);
    EventManager.instance.on("get-spin-result", this.getGameResult, this);
    EventManager.instance.on("get-left-result", this.getLeftResult, this);
  }

  onDestroy() {
    EventManager.instance.off("right-spin", this.spin, this);
    EventManager.instance.off("get-spin-result", this.getGameResult, this);
    EventManager.instance.off("get-left-result", this.getLeftResult, this);
  }

  getSpinResult(): number {
    
    let right_result: number[] = SpinManager.right_spin_result_list;

    let randomPick = Math.floor(Math.random() * right_result.length);
    let target_index = right_result[randomPick];
    
    return target_index;
  }

  spin() {
    this.spinToIndex(this.getSpinResult());
  }

  getGameResult(result: number) {
    this.game_result = result;
  }

  spinToIndex(index: number) {
    const totalItem = 25;
    const anglePerItem = 360 / totalItem;

    this.currentIndex = index;

    let targetItemAngle = index * anglePerItem;

    // Khử sai số
    let safeLogicalAngle = Math.round(this.logicalAngle * 100) / 100;
    let currentNormalizedAngle = safeLogicalAngle % 360;

    let offsetAngle = targetItemAngle - currentNormalizedAngle;
    if (offsetAngle < 0) {
      offsetAngle += 360;
    }

    offsetAngle = Math.round(offsetAngle * 100) / 100;
    if (offsetAngle === 360) offsetAngle = 0;

    let finalAngle = safeLogicalAngle + (360 * 5) + offsetAngle;
    this.lastPassedItem = Math.floor(safeLogicalAngle / anglePerItem);
    this.logicalAngle = finalAngle;
    let overshootAmount = 2;
    tween(this.node)
      // --- NHỊP 1: Quay chậm dần và cố tình lố qua đích ---
      .to(4.5, { angle: finalAngle + overshootAmount }, { 
        easing: "quartOut",
        onUpdate: (target: Node, ratio: number) => {
           let currentPassedItem = Math.floor(target.angle / anglePerItem);
           if (currentPassedItem > this.lastPassedItem) {
               this.lastPassedItem = currentPassedItem;
               
               // TRUYỀN RATIO VÀO ĐÂY ĐỂ ĐO TỐC ĐỘ!
               this.flickNeedle(); 
           }
        }
      })
      // --- NHỊP 2: Giật lùi về đúng target một cách mượt mà ---
      .to(0.05, { angle: finalAngle }, { 
        easing: "sineInOut" 
      })
      .call(() => {
        EventManager.instance.emit(
          "right-spin-finish",
          SpinManager.getCurrentColor(this.currentIndex, true)
        );
      })
      .start();
      this.playRandomTickSound();
  }


  /**
   * Hiệu ứng nảy cây kim (Dành cho vòng quay quay ngược chiều kim đồng hồ)
   */
  /**
   * Hiệu ứng nảy kim cho Kim nằm ngang (Hình thoi ở giữa)
   */
  // Nhận biến ratio vào (Mặc định = 1 cho an toàn nếu gọi ở chỗ khác)
  flickNeedle() {
      if (!this.needleNode) return;

      tween(this.needleNode).stop();
      this.needleNode.angle = 0;

      // Góc kim bên phải bị đè xuống
      let kickAngle = -15; 

      tween(this.needleNode)
          // Đè xuống SIÊU NHANH (0.02 giây), tạo cảm giác bị chốt va đập mạnh
          .to(0.025, { angle: kickAngle }, { easing: "quadOut" }) 
          
          // Nảy lên từ từ hơn một chút (0.15 giây) với độ rung lò xo (elasticOut)
          // elasticOut sẽ làm cái đuôi kim hơi rùng mình một cái khi trả về số 0
          .to(0.08, { angle: 0 }, { easing: "bounceOut" })         
          .start();
  }
    getLeftResult(result: number) {
    this.left_result = result;
    SpinManager.setRightSpinResult(this.game_result,this.left_result);
  }
    playRandomTickSound() {
          // Kiểm tra xem đã gắn loa và có danh sách âm thanh chưa
          if (this.audioSource && this.tickSounds.length > 0) {
              // Chọn ngẫu nhiên 1 số từ 0 đến số lượng file bạn có (VD: 0 đến 5)
              let randomIndex = math.randomRangeInt(0, this.tickSounds.length);
              let selectedClip = this.tickSounds[randomIndex];
  
              // Phát âm thanh với Volume = 1.0 (Lớn nhất)
              // Dùng playOneShot để tiếng tick sau không cắt ngang tiếng tick trước
              this.audioSource.playOneShot(selectedClip, 1.0); 
          }
      }
}
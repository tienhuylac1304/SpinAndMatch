import { _decorator, AudioClip, AudioSource, Component, math, Node, tween, Vec3 } from "cc";
import { EventManager } from "./EventManager";
import { SpinManager } from "./SpinManager";
const { ccclass, property } = _decorator;

@ccclass("SpinController")
export class SpinController extends Component {
  currentIndex: number = 0;
  game_result: number = -1;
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
    // Lắng nghe sự kiện
    EventManager.instance.on("left-spin", this.spin, this);
    EventManager.instance.on("get-spin-result", this.getGameResult, this);
  }

  // LUÔN NHỚ: Hủy lắng nghe sự kiện khi node bị xóa để chống tràn RAM!
  onDestroy() {
    EventManager.instance.off("left-spin", this.spin, this);
    EventManager.instance.off("get-spin-result", this.getGameResult, this);
  }

  getGameResult(result: number) {
    this.game_result = result;
    SpinManager.setLeftSpinResult(this.game_result);
  }

  getSpinResult(): number {
    // Lấy random 1 ô từ danh sách các ô có cùng màu/giải thưởng
    let target_index =
      SpinManager.left_spin_result_list[
        Math.floor(Math.random() * SpinManager.left_spin_result_list.length)
      ];

    EventManager.instance.emit(
      "get-left-result",
      SpinManager.left_spin_data[target_index],
    );
    return target_index;
  }

  spin() {
    this.spinToIndex(this.getSpinResult());
  }

  spinToIndex(index: number) {
    const totalItem = 25;
    const anglePerItem = 360 / totalItem;
    console.log(index)

    this.currentIndex = index;

    let targetItemAngle = index * anglePerItem;

    // Khử sai số
    let safeLogicalAngle = Math.round(this.logicalAngle * 100) / 100;

    // Đưa góc hiện tại về chuẩn [0, 360) để dễ tính toán, đề phòng nó đang là số âm
    let currentNormalizedAngle = safeLogicalAngle % 360;
    if (currentNormalizedAngle < 0) {
      currentNormalizedAngle += 360;
    }

    // TÍNH TOÁN GÓC BÙ ĐỂ QUAY THUẬN CHIỀU (ĐI THEO CHIỀU ÂM)
    let offsetAngle = targetItemAngle - currentNormalizedAngle;
    if (offsetAngle > 0) {
      // Nếu khoảng cách bù là số dương, ta ép nó đi đường vòng ngược lại
      offsetAngle -= 360;
    }

    offsetAngle = Math.round(offsetAngle * 100) / 100;
    if (offsetAngle === -360) offsetAngle = 0;

    // QUAN TRỌNG: Trừ đi 360 * 5 để quay 5 vòng thuận chiều kim đồng hồ
    let finalAngle = safeLogicalAngle - (360 * 5) + offsetAngle;

    // QUAN TRỌNG: Góc đang đi lùi (âm), nên muốn lố qua vạch thì phải trừ thêm 2 độ
    let overshootAmount = -2;

    this.logicalAngle = finalAngle;

    // Lưu lại vị trí ô ngay trước khi quay để đếm chốt
    this.lastPassedItem = Math.floor(safeLogicalAngle / anglePerItem);

    tween(this.node)
      // --- NHỊP 1: Quay chậm dần và cố tình lố qua đích (Góc ÂM DẦN) ---
      .to(3.5, { angle: finalAngle + overshootAmount }, { 
        easing: "quartOut",
        onUpdate: (target: Node) => {
           let currentPassedItem = Math.floor(target.angle / anglePerItem);
           
           // VÌ GÓC GIẢM DẦN (âm hơn), currentPassedItem sẽ NHỎ HƠN lastPassedItem
           if (currentPassedItem < this.lastPassedItem) {
               this.lastPassedItem = currentPassedItem;
               
               // Gọi nảy kim khi quay tới
               this.flickNeedle(); 
           }
        }
      })
      // --- NHỊP 2: Giật lùi về đúng target một cách mượt mà (Góc TĂNG LÊN) ---
      .to(0.05, { angle: finalAngle }, { 
        easing: "sineInOut",
        onUpdate: (target: Node) => {
           let currentPassedItem = Math.floor(target.angle / anglePerItem);
           
           // Khi giật lùi, góc tăng ngược lại, currentPassedItem sẽ LỚN HƠN
           if (currentPassedItem > this.lastPassedItem) {
               this.lastPassedItem = currentPassedItem;
               
               // Bổ sung nảy kim hất ngược (nếu hàm flickNeedle của bạn có hỗ trợ truyền chiều)
               this.flickNeedle(); 
           }
        }
      })
      .call(() => {
        EventManager.instance.emit(
          "left-spin-finish",
          SpinManager.getCurrentColor(this.currentIndex, false),
        );
        console.log(this.currentIndex);
      })
      .start();
  }
    flickNeedle() {
      if (!this.needleNode) return;

      tween(this.needleNode).stop();
      this.needleNode.angle = 0;

      // Góc kim bên phải bị đè xuống
      let kickAngle = 15; 

      tween(this.needleNode)
          // Đè xuống SIÊU NHANH (0.02 giây), tạo cảm giác bị chốt va đập mạnh
          .to(0.025, { angle: kickAngle }, { easing: "quadOut" }) 
          
          // Nảy lên từ từ hơn một chút (0.15 giây) với độ rung lò xo (elasticOut)
          // elasticOut sẽ làm cái đuôi kim hơi rùng mình một cái khi trả về số 0
          .to(0.08, { angle: 0 }, { easing: "bounceOut" })         
          .start();
          this.playRandomTickSound();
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

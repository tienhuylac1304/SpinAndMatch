import { _decorator, AudioClip, AudioSource, Component, JsonAsset, Node } from 'cc';
import { EventManager } from './EventManager';
const { ccclass, property } = _decorator;

@ccclass('AudioSpriteManager')
export class AudioSpriteManager extends Component {
    @property(JsonAsset)
    jsonMap: JsonAsset = null; // Kéo file AudioMap.json vào đây

    @property(AudioSource)
    audioSource: AudioSource = null; // Kéo Component AudioSource vào đây

    private audioData: any = null;
    @property(AudioClip)
    audioClip: AudioClip = null; // Kéo trực tiếp file .ogg vào đây!

    @property({ tooltip: "Số âm thanh có thể phát đè lên nhau cùng lúc" })
    poolSize: number = 5;
    
    // Mảng chứa các cụm [Loa, Hẹn giờ tắt]
    private sourcePool: { source: AudioSource, timer: any }[] = [];

    onLoad() {
        // Parse (Đọc) dữ liệu từ file JSON
        if (this.jsonMap) {
            this.audioData = this.jsonMap.json;
        }

        // Tự động đẻ ra 5 cái Loa (AudioSource) gắn sẵn vào Node
        if (this.audioClip) {
            for (let i = 0; i < this.poolSize; i++) {
                let src = this.node.addComponent(AudioSource);
                src.clip = this.audioClip;
                this.sourcePool.push({ source: src, timer: null });
            }
        }
        EventManager.instance.on("click-sound-play", this.clickSoundPlay,this)
        EventManager.instance.on("add-chip",this.chipPlacementSound,this)
        EventManager.instance.on("left-spin",this.spinBackgroundPlay,this)
        EventManager.instance.on("spin-button-click",this.spinButtonClickSoundPlay,this)
        EventManager.instance.on("win-sound-play", this.winSoundPlay, this);
    }

    /**
     * Hàm gọi âm thanh bằng tên (Ví dụ: playSound("Win"))
     */
    playSound(clipName: string) {
        if (!this.audioData || !this.audioData[clipName] || this.sourcePool.length === 0) {
            return;
        }

        // 1. Tìm một cái loa đang rảnh (không phát nhạc)
        let freeItem = this.sourcePool.find(item => !item.source.playing);
        
        // Nếu người chơi spam quá nhanh (full 5 loa đều bận), bốc đại loa đầu tiên ra dùng
        if (!freeItem) {
            freeItem = this.sourcePool[0];
        }

        let start = this.audioData[clipName].start;
        let duration = this.audioData[clipName].end - start;

        // 2. Nếu loa này đang có hẹn giờ tắt cũ, hủy nó đi để không bị tắt nhầm
        if (freeItem.timer) {
            clearTimeout(freeItem.timer);
        }

        // 3. Chỉnh kim thời gian và Phát!
        freeItem.source.currentTime = start;
        freeItem.source.play();

        // 4. Đặt giờ tắt chuẩn xác cho riêng cái loa này
        freeItem.timer = setTimeout(() => {
            if (freeItem.source.playing) {
                freeItem.source.stop();
            }
        }, duration * 1000); // setTimeout tính bằng mili-giây nên phải nhân 1000
    }
    clickSoundPlay(){
    this.playSound("MnSButDown");
    }
    spinButtonClickSoundPlay(){
        this.playSound("MnSButAcc")
    }
    winSoundPlay(){
        this.playSound("Win")
    }
    spinBackgroundPlay(){
        this.playSound("SpinBackground")
    }
    chipPlacementSound(){
        this.playSound("ChipPlacement1")
    }
}


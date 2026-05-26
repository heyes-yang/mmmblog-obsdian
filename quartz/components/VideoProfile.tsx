/* ==========================================================================
   视频头像组件 — 在右侧栏顶部显示 INFJ 老头循环视频
   ==========================================================================
   功能：
   - 在右侧栏顶部渲染一个循环播放的静音视频
   - 视频路径：content/images/头像莫莫绵-compressed.mp4

   修改指引：
   - 更换视频：修改 src 路径（第 16 行），将新视频放入 content/images/
   - 调整圆角：修改 .video-profile 的 border-radius（第 29 行）
     → 24% ≈ 圆形，0 为直角，50% 为正圆
   - 移除组件：在 quartz.layout.ts 的 right 数组中删除 Component.VideoProfile()
   ========================================================================== */

import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { classNames } from "../util/lang"
import { joinSegments, pathToRoot } from "../util/path"

const VideoProfile: QuartzComponent = ({ fileData, displayClass }: QuartzComponentProps) => {
  const baseDir = pathToRoot(fileData.slug!)

  return (
    <div class={classNames(displayClass, "video-profile")}>
      <video
        class="video-profile-player"
        src={joinSegments(baseDir, "images/头像莫莫绵-compressed.mp4")}
        autoplay
        muted
        loop
        playsinline
        preload="auto"
      />
    </div>
  )
}

VideoProfile.css = `
.video-profile {
  width: 100%;
  aspect-ratio: 1;
  border-radius: 24%;
  overflow: hidden;
  pointer-events: none;
}

.video-profile-player {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
`

export default (() => VideoProfile) satisfies QuartzComponentConstructor

import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { classNames } from "../util/lang"
import { joinSegments, pathToRoot } from "../util/path"

const AnimalCrossingHero: QuartzComponent = ({
  fileData,
  cfg,
  displayClass,
}: QuartzComponentProps) => {
  if (fileData.slug !== "index") return null

  const baseDir = pathToRoot(fileData.slug!)
  return (
    <div class={classNames(displayClass, "animal-crossing-hero")}>
      <div class="ac-hero-leaves" aria-hidden="true" />
      <div class="ac-hero-content">
        <p class="ac-hero-subtitle">~ 欢迎来到 ~</p>
        <h1 class="ac-hero-title">{cfg?.pageTitle ?? "莫莫绵的博客"}</h1>
        <p class="ac-hero-description">个人技术博客，记录学习与思考</p>
        <div class="ac-hero-actions">
          <a href={baseDir} class="ac-button ac-button-primary">
            浏览文章
          </a>
          <a href={joinSegments(baseDir, "tags")} class="ac-button ac-button-secondary">
            探索标签
          </a>
        </div>
      </div>
      <div class="ac-hero-ground" aria-hidden="true" />
    </div>
  )
}

AnimalCrossingHero.css = `
.animal-crossing-hero {
  position: relative;
  text-align: center;
  padding: 3rem 2rem 4rem;
  margin: 0 -1rem 2rem;
  border-radius: var(--ac-border-radius, 20px);
  overflow: hidden;
  background: linear-gradient(
    180deg,
    color-mix(in srgb, var(--ac-sky-blue, #a8d8ea) 30%, var(--light)) 0%,
    color-mix(in srgb, var(--ac-leaf-green, #7ba89c) 15%, var(--light)) 60%,
    color-mix(in srgb, var(--ac-wood-brown, #c4a882) 20%, var(--light)) 100%
  );
  border: 2px solid color-mix(in srgb, var(--ac-wood-brown, #c4a882) 30%, transparent);
  box-shadow: var(--ac-shadow, 0 8px 32px rgba(123, 168, 156, 0.15));
}

.ac-hero-leaves::before,
.ac-hero-leaves::after {
  position: absolute;
  font-size: 3rem;
  opacity: 0.5;
  animation: ac-leaf-float 6s ease-in-out infinite;
  pointer-events: none;
}

.ac-hero-leaves::before {
  content: "🍃";
  top: 10px;
  left: 20px;
  animation-delay: 0s;
}

.ac-hero-leaves::after {
  content: "🌿";
  bottom: 10px;
  right: 20px;
  animation-delay: 3s;
}

@keyframes ac-leaf-float {
  0%, 100% { transform: translateY(0) rotate(0deg); }
  50% { transform: translateY(-15px) rotate(15deg); }
}

.ac-hero-subtitle {
  font-family: var(--ac-font-handwrite, "Dancing Script"), cursive;
  font-size: 1.2rem;
  color: var(--ac-cherry-pink, #f4a0b5);
  margin-bottom: 0.5rem;
  letter-spacing: 0.1em;
}

.ac-hero-title {
  font-size: 2.8rem !important;
  margin: 0.5rem 0 !important;
  font-weight: 700;
  color: var(--dark);
  text-shadow: 0 2px 4px rgba(0,0,0,0.1);
  letter-spacing: 0.05em;
  font-family: var(--headerFont);
}

.ac-hero-description {
  font-size: 1.1rem;
  color: var(--darkgray);
  opacity: 0.8;
  margin: 1rem auto;
  max-width: 400px;
  line-height: 1.6;
}

.ac-hero-actions {
  display: flex;
  gap: 1rem;
  justify-content: center;
  margin-top: 2rem;
  flex-wrap: wrap;
}

.ac-button {
  display: inline-block;
  padding: 0.8rem 2rem;
  border-radius: 50px;
  font-weight: 600;
  font-size: 1rem;
  text-decoration: none;
  transition: all 0.3s ease;
  border: 2px solid transparent;
}

.ac-button-primary {
  background: var(--ac-leaf-green, #7ba89c);
  color: white !important;
  border-color: var(--ac-leaf-green, #7ba89c);
  box-shadow: 0 4px 12px rgba(123, 168, 156, 0.3);
}

.ac-button-primary:hover {
  background: color-mix(in srgb, var(--ac-leaf-green, #7ba89c) 80%, black);
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(123, 168, 156, 0.4);
}

.ac-button-secondary {
  background: transparent;
  color: var(--dark) !important;
  border-color: var(--ac-wood-brown, #c4a882);
}

.ac-button-secondary:hover {
  background: color-mix(in srgb, var(--ac-wood-brown, #c4a882) 15%, transparent);
  transform: translateY(-2px);
}

.ac-hero-ground {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 12px;
  background: linear-gradient(
    90deg,
    var(--ac-wood-brown, #c4a882) 0%,
    var(--ac-wood-dark, #8b7355) 25%,
    var(--ac-wood-brown, #c4a882) 50%,
    var(--ac-wood-dark, #8b7355) 75%,
    var(--ac-wood-brown, #c4a882) 100%
  );
  background-size: 40px 100%;
  opacity: 0.4;
}
`

export default (() => AnimalCrossingHero) satisfies QuartzComponentConstructor

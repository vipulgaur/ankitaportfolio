// Sunflowers for one depth layer of the stage (stage px).
//   [data-flower-scroll] scroll into the laptop
//   [data-mouse]         cursor parallax
//   [data-float]         idle bob (starts after the entrance)
//   [data-flower-intro]  thrown out of the duck's path (video timeline)
//   img                  resting angle + hover spin
import gsap from 'gsap'
import { FLOWERS, sunflower } from './flowers'

export function HeroFlowers({ layer }: { layer: 'back' | 'front' }) {
  return (
    <>
      {FLOWERS.filter((f) => f.layer === layer).map((f) => (
        <div
          key={f.id}
          className="absolute"
          style={{ left: f.x - f.size / 2, top: f.y - f.size / 2, width: f.size, height: f.size }}
        >
          <div data-flower-scroll={f.id} className="h-full w-full">
            <div data-mouse data-depth={f.depth} className="h-full w-full">
              <div data-float className="h-full w-full">
                <div data-flower-intro={f.id} className="h-full w-full drop-shadow-[0_14px_16px_rgba(60,40,0,0.22)] transition-[filter] duration-500">
                  <img
                    src={sunflower}
                    alt=""
                    draggable={false}
                    style={{ rotate: `${f.turn}deg` }}
                    className="pointer-events-auto block h-full w-full select-none"
                    onMouseEnter={(e) => gsap.to(e.currentTarget, { rotation: '+=120', duration: 1.4, ease: 'expo.out' })}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      ))}
    </>
  )
}

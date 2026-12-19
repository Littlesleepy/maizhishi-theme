import { afterEach, describe, expect, it, vi } from 'vitest'
import { createOrchisEvolution, createOrchisEvolutionAudio } from './native-evolution'
import runeSystem from '../../../public/themes/orchis/native/assets/evolution/native-rune-system.json'

afterEach(() => { document.body.replaceChildren(); vi.unstubAllGlobals() })
describe('native evolution lifecycle', () => {
  it('fits both layers of a wide observation transition inside the viewport', async () => {
    vi.stubGlobal('matchMedia', () => ({ matches: false }))
    vi.stubGlobal('devicePixelRatio', 1)
    vi.stubGlobal('Image', class {
      onload?: () => void
      width = 256
      set src(_: string) { this.onload?.() }
    })
    vi.stubGlobal('fetch', async () => ({ ok: true, json: async () => runeSystem }))
    const drawContext = {
      setTransform: vi.fn(), clearRect: vi.fn(), save: vi.fn(), restore: vi.fn(),
      translate: vi.fn(), rotate: vi.fn(), drawImage: vi.fn(), beginPath: vi.fn(),
      moveTo: vi.fn(), lineTo: vi.fn(), closePath: vi.fn(), clip: vi.fn(), transform: vi.fn(),
    }
    vi.spyOn(document.documentElement, 'clientWidth', 'get').mockReturnValue(2560)
    vi.spyOn(document.documentElement, 'clientHeight', 'get').mockReturnValue(1440)
    const frames: FrameRequestCallback[] = []
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => frames.push(callback))

    const display = document.createElement('div')
    display.dataset.orchisEvolutionFit = 'viewport'
    const button = document.createElement('button')
    const art = new DOMRect(1340, 72, 1180, 395)
    const card = document.createElement('section')
    const light = document.createElement('canvas')
    const cardBounds = new DOMRect(330, 72, 2190, 395)
    light.dataset.orchisEvolutionLight = ''
    light.hidden = true
    const cardLightContext = {
      ...drawContext,
      setTransform: vi.fn(),
      createRadialGradient: vi.fn<CanvasRenderingContext2D['createRadialGradient']>(() => ({ addColorStop: vi.fn() })),
      fillRect: vi.fn(),
    }
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(function (this: HTMLCanvasElement) {
      return (this === light ? cardLightContext : drawContext) as unknown as CanvasRenderingContext2D
    })
    vi.spyOn(light, 'getBoundingClientRect').mockReturnValue(cardBounds)
    card.append(display, light)
    document.body.append(card, button)
    vi.spyOn(display, 'getBoundingClientRect').mockReturnValue(art)
    vi.spyOn(display, 'getClientRects').mockReturnValue([art] as unknown as DOMRectList)
    const controller = createOrchisEvolution(display, button)

    try {
      await controller.ready
      const commit = vi.fn()
      const playing = controller.play(commit)
      await vi.waitFor(() => expect(frames).toHaveLength(1))
      frames.shift()!(performance.now() + 350)

      expect(light.hidden).toBe(false)
      expect(cardLightContext.fillRect).toHaveBeenCalledWith(0, 0, cardBounds.width, cardBounds.height)
      const [x, y, , , , radius] = cardLightContext.createRadialGradient.mock.calls[0]
      expect(x).toBe(art.x + art.width / 2 - cardBounds.x)
      expect(y).toBe(art.y + art.height / 2 - cardBounds.y)
      expect(radius).toBeGreaterThan(Math.hypot(x, y))

      const canvases = [...document.querySelectorAll<HTMLCanvasElement>('.evolution-layer canvas')]
      expect(canvases).toHaveLength(2)
      for (const { style } of canvases) {
        const [left, top, width, height] = [style.left, style.top, style.width, style.height].map(parseFloat)
        expect(left).toBeGreaterThanOrEqual(0)
        expect(top).toBeGreaterThanOrEqual(0)
        expect(left + width).toBeLessThanOrEqual(2560)
        expect(top + height).toBeLessThanOrEqual(1440)
        expect(left + width / 2).toBeCloseTo(art.x + art.width / 2)
        expect(top + height / 2).toBeCloseTo(art.y + art.height / 2)
        expect(top).toBeLessThan(art.top)
      }
      const transforms = drawContext.setTransform.mock.calls
      expect(transforms).toHaveLength(2)
      expect(transforms[0]).toEqual(transforms[1])
      expect(transforms[0][0]).toBeGreaterThan(0)
      expect(transforms[0][0]).toBeLessThan(1)
      expect(transforms[0][0]).toBe(transforms[0][3])
      expect(commit).toHaveBeenCalledOnce()

      frames.shift()!(performance.now() + 1250)
      expect(await playing).toBe(true)
      expect(button.disabled).toBe(false)
      expect(light.hidden).toBe(true)
    } finally {
      controller.dispose()
    }
  })

  it('releases a loading transition without committing and removes its body layer', async () => {
    vi.stubGlobal('matchMedia', () => ({ matches:false }))
    vi.stubGlobal('fetch', () => new Promise(() => {}))
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({clearRect:vi.fn()} as unknown as CanvasRenderingContext2D)
    const display=document.createElement('div'), button=document.createElement('button')
    document.body.append(display,button)
    vi.spyOn(display,'getClientRects').mockReturnValue([new DOMRect(0,0,300,400)] as unknown as DOMRectList)
    const commit=vi.fn(), remove=vi.spyOn(document,'removeEventListener')
    const controller=createOrchisEvolution(display,button)
    const pending=controller.play(commit)
    controller.dispose()
    expect(await pending).toBe(false)
    expect(commit).not.toHaveBeenCalled()
    expect(button.disabled).toBe(false)
    expect(document.querySelector('.evolution-layer')).toBeNull()
    expect(remove).toHaveBeenCalledWith('visibilitychange',expect.any(Function))
    expect(await controller.play(commit)).toBe(false)
  })
  it('keeps gesture audio at 10% and removes all listeners on disposal', async () => {
    const media=document.createElement('audio')
    vi.spyOn(media,'pause').mockImplementation(()=>{})
    vi.spyOn(media,'play').mockResolvedValue()
    const errorOff=vi.spyOn(media,'removeEventListener')
    const docOff=vi.spyOn(document,'removeEventListener'), pageOff=vi.spyOn(window,'removeEventListener')
    const audio=createOrchisEvolutionAudio(media)
    expect(media.volume).toBe(.1)
    expect(await audio.play()).toBe(true)
    audio.dispose()
    expect(errorOff).toHaveBeenCalledWith('error',expect.any(Function))
    expect(docOff).toHaveBeenCalledWith('visibilitychange',expect.any(Function))
    expect(pageOff).toHaveBeenCalledWith('pagehide',expect.any(Function))
    expect(await audio.play()).toBe(false)
  })
})

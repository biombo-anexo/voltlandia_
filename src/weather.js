// Weather for each zone, drawn over the world on the UI layer (screen space, 960x540).
// Forest: falling leaves under a green shade. Meadow: pollen in warm light.
// Lake: mist drifting over the water. Hills: wind-blown dust and lightning from the Tesla coils.
// Cave: water dripping from the ceiling. Town: clear sky.
import Phaser from 'phaser';

const W = 960, H = 540;

function makeTextures(scene) {
  const tex = (key, w, h, draw) => {
    if (scene.textures.exists(key)) return;
    const g = scene.make.graphics({ x: 0, y: 0, add: false });
    draw(g);
    g.generateTexture(key, w, h);
    g.destroy();
  };
  tex('wx-dot', 6, 6, (g) => { g.fillStyle(0xffffff, 1); g.fillCircle(3, 3, 3); });
  tex('wx-leaf', 10, 6, (g) => { g.fillStyle(0xffffff, 1); g.fillEllipse(5, 3, 10, 6); g.fillStyle(0x000000, 0.25); g.fillRect(1, 3, 8, 1); });
  tex('wx-drop', 3, 12, (g) => { g.fillStyle(0xffffff, 1); g.fillRect(0, 0, 3, 12); });
  tex('wx-mist', 160, 60, (g) => {
    for (let i = 10; i > 0; i--) { g.fillStyle(0xffffff, 0.035); g.fillEllipse(80, 30, 16 * i, 6 * i); }
  });
}

const SHADE = {
  town: [0x000000, 0],
  forest: [0x0b3a22, 0.22],
  meadow: [0xffd36b, 0.08],
  lake: [0x8fb8e0, 0.12],
  hills: [0xc98a4a, 0.12],
  cave: [0x000000, 0],
  lab: [0x73eff7, 0.06],
};

export class Weather {
  constructor(scene) {
    this.scene = scene;
    makeTextures(scene);
    this.shade = scene.add.rectangle(0, 0, W, H, 0x000000, 0).setOrigin(0).setDepth(-20);
    this.flash = scene.add.rectangle(0, 0, W, H, 0xe8f6ff, 0).setOrigin(0).setDepth(-19);
    this.objects = [];
    this.zone = null;
  }

  clear() {
    this.objects.forEach((o) => o.destroy());
    this.objects = [];
    if (this.lightning) { this.lightning.remove(); this.lightning = null; }
    this.scene.tweens.killTweensOf(this.flash);
    this.flash.setAlpha(0);
  }

  emit(texture, config) {
    const e = this.scene.add.particles(0, 0, texture, config).setDepth(-18);
    this.objects.push(e);
    return e;
  }

  set(zone) {
    if (zone === this.zone) return;
    this.zone = zone;
    this.clear();
    const [color, alpha] = SHADE[zone] || SHADE.town;
    this.scene.tweens.add({ targets: this.shade, fillAlpha: alpha, duration: 600 });
    this.shade.fillColor = color;
    const s = this.scene;
    if (zone === 'forest') {
      this.emit('wx-leaf', {
        x: { min: 0, max: W }, y: -10, lifespan: 7000, frequency: 260,
        speedY: { min: 30, max: 60 }, speedX: { min: -25, max: 25 }, rotate: { start: 0, end: 360 },
        tint: [0x38b764, 0xa7f070, 0xef7d57, 0xc9952f], alpha: { start: 0.9, end: 0.5 }, scale: { min: 0.8, max: 1.3 },
      });
    } else if (zone === 'meadow') {
      this.emit('wx-dot', {
        x: { min: 0, max: W }, y: { min: 120, max: H }, lifespan: 4500, frequency: 140,
        speedY: { min: -25, max: -8 }, speedX: { min: -12, max: 18 }, tint: [0xfff1a0, 0xf2c12e, 0xffffff],
        alpha: { start: 0.85, end: 0 }, scale: { min: 0.4, max: 0.9 },
      });
      // a few butterflies, flitting in figure eights
      for (let i = 0; i < 3; i++) {
        const b = s.add.image(150 + i * 300, 200 + i * 70, 'wx-leaf').setTint([0xf4f4f4, 0x9b4dd8, 0xf2c12e][i]).setDepth(-18).setScale(1.2);
        this.objects.push(b);
        s.tweens.add({ targets: b, scaleY: 0.3, duration: 120, yoyo: true, repeat: -1 });
        s.tweens.add({ targets: b, x: b.x + 120, y: b.y - 40, duration: 2600 + i * 400, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      }
    } else if (zone === 'lake') {
      for (let i = 0; i < 7; i++) {
        const m = s.add.image(Math.random() * W, 60 + i * 70, 'wx-mist').setDepth(-18).setScale(2.4 + Math.random(), 1.6).setAlpha(0.55);
        this.objects.push(m);
        s.tweens.add({ targets: m, x: m.x + (i % 2 ? 160 : -160), alpha: 0.25, duration: 6000 + i * 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      }
    } else if (zone === 'hills') {
      this.emit('wx-dot', {
        x: -10, y: { min: 0, max: H }, lifespan: 3200, frequency: 70,
        speedX: { min: 220, max: 360 }, speedY: { min: -20, max: 30 }, tint: [0xc7a75a, 0xe0c890, 0x8a6a4a],
        alpha: { start: 0.6, end: 0 }, scale: { min: 0.3, max: 0.7 },
      });
      // the Tesla coils discharge now and then: the sky flashes twice
      const strike = () => {
        s.tweens.chain({ targets: this.flash, tweens: [
          { alpha: 0.5, duration: 50 }, { alpha: 0, duration: 90 }, { alpha: 0.35, duration: 40 }, { alpha: 0, duration: 260 },
        ] });
        this.lightning = s.time.delayedCall(3500 + Math.random() * 4500, strike);
      };
      this.lightning = s.time.delayedCall(2000, strike);
    } else if (zone === 'lab') {
      // stray sparks float over the benches
      this.emit('wx-dot', {
        x: { min: 0, max: W }, y: { min: 0, max: H }, lifespan: 2200, frequency: 420,
        speedY: { min: -20, max: -6 }, tint: [0x73eff7, 0xf7e26b],
        alpha: { start: 0.7, end: 0 }, scale: { min: 0.3, max: 0.5 },
        blendMode: Phaser.BlendModes.ADD,
      });
    } else if (zone === 'cave') {
      this.emit('wx-drop', {
        x: { min: 0, max: W }, y: -12, lifespan: 1400, frequency: 380,
        speedY: { min: 380, max: 460 }, tint: 0x9fd6ff, alpha: { start: 0.7, end: 0.2 }, scale: { min: 0.6, max: 1 },
      });
      this.emit('wx-dot', {
        x: { min: 0, max: W }, y: { min: 0, max: H }, lifespan: 3000, frequency: 300,
        speedY: { min: -8, max: 8 }, speedX: { min: -8, max: 8 }, tint: [0xd8adff, 0x9fffd0],
        alpha: { start: 0.8, end: 0 }, scale: { min: 0.3, max: 0.6 },
        blendMode: Phaser.BlendModes.ADD,
      });
    }
  }

  setVisible(v) {
    this.shade.setVisible(v);
    this.flash.setVisible(v);
    this.objects.forEach((o) => o.setVisible(v));
  }
}

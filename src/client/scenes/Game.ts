import { Scene } from 'phaser';
import * as Phaser from 'phaser';

type OfferingKey = 'berry' | 'crystal' | 'lantern' | 'moonwater' | 'mushroom';
type LumiKey = 'pip' | 'momo' | 'glint' | 'ripple' | 'echo' | 'nova' | 'astra';
type ResonanceKey = 'bloom' | 'crystalsong' | 'moongarden' | 'aurora';
type Counts = Record<OfferingKey, number>;

const OFFERINGS: Record<OfferingKey, { label: string; button: string; asset: string }> = {
  berry: { label: 'Lumiflora Pot', button: 'Lumiflora', asset: 'offering-berry' },
  crystal: { label: 'Crystal Cluster', button: 'Crystal', asset: 'offering-crystal' },
  lantern: { label: 'Star Lantern', button: 'Lantern', asset: 'offering-lantern' },
  moonwater: { label: 'Moon Pool', button: 'Moon Pool', asset: 'offering-moonwater' },
  mushroom: { label: 'Mushroom Ring', button: 'Mushroom', asset: 'offering-mushroom' },
};

const LUMIS: Record<LumiKey, { name: string; asset: string; rarity: string }> = {
  pip: { name: 'Pip', asset: 'lumi-pip', rarity: 'Common' },
  momo: { name: 'Momo', asset: 'lumi-momo', rarity: 'Common' },
  glint: { name: 'Glint', asset: 'lumi-glint', rarity: 'Uncommon' },
  ripple: { name: 'Ripple', asset: 'lumi-ripple', rarity: 'Uncommon' },
  echo: { name: 'Echo', asset: 'lumi-echo', rarity: 'Rare' },
  nova: { name: 'Nova', asset: 'lumi-nova', rarity: 'Rare' },
  astra: { name: 'Astra', asset: 'lumi-astra', rarity: 'Legendary' },
};

const RESONANCES: Record<ResonanceKey, { name: string; asset: string; reward: number; color: number; description: string }> = {
  bloom: { name: 'Bloom Glow', asset: 'resonance-bloom', reward: 6, color: 0xff8fe7, description: 'Pip and Momo make the haven bloom.' },
  crystalsong: { name: 'Crystal Song', asset: 'resonance-crystalsong', reward: 10, color: 0x7df2ff, description: 'Glint and Echo turn crystals into song.' },
  moongarden: { name: 'Moon Garden', asset: 'resonance-moongarden', reward: 8, color: 0x8dff72, description: 'Ripple and Momo wake a moon garden.' },
  aurora: { name: 'Aurora Haven', asset: 'resonance-aurora', reward: 20, color: 0xf0a7ff, description: 'Astra and Nova open a rare aurora.' },
};

const USERS = ['u/starfrog', 'u/moonmoth', 'u/quiet_orbit', 'u/neonfern', 'u/crystaltoast', 'u/astrobean'];

const ANCHORS: Record<OfferingKey, { x: number; y: number }> = {
  berry: { x: 0.70, y: 0.68 },
  crystal: { x: 0.45, y: 0.62 },
  lantern: { x: 0.30, y: 0.58 },
  moonwater: { x: 0.55, y: 0.75 },
  mushroom: { x: 0.82, y: 0.66 },
};

const LUMI_POS: Record<LumiKey, { x: number; y: number; size: number }> = {
  pip: { x: 0.33, y: 0.66, size: 104 },
  momo: { x: 0.42, y: 0.52, size: 112 },
  glint: { x: 0.50, y: 0.45, size: 110 },
  ripple: { x: 0.58, y: 0.61, size: 114 },
  echo: { x: 0.68, y: 0.48, size: 118 },
  nova: { x: 0.50, y: 0.75, size: 112 },
  astra: { x: 0.38, y: 0.36, size: 128 },
};

const RARITY_REWARD: Record<string, number> = {
  Common: 3,
  Uncommon: 5,
  Rare: 8,
  Legendary: 15,
};

export class Game extends Scene {
  private bg!: Phaser.GameObjects.Image;
  private worldLayer!: Phaser.GameObjects.Container;
  private fxLayer!: Phaser.GameObjects.Container;
  private uiLayer!: Phaser.GameObjects.Container;

  private titleText!: Phaser.GameObjects.Text;
  private stats!: Phaser.GameObjects.Text;
  private howToText!: Phaser.GameObjects.Text;
  private countsText!: Phaser.GameObjects.Text;
  private feedText!: Phaser.GameObjects.Text;
  private resultText!: Phaser.GameObjects.Text;

  private counts: Counts = this.emptyCounts();
  private drops: { kind: OfferingKey; user: string; x: number; y: number; rot: number }[] = [];
  private visitors: LumiKey[] = [];
  private resonance?: ResonanceKey;
  private feed: string[] = ['Drop offerings. Reveal the night. Lumis will visit.'];
  private stardust = 0;
  private night = 1;

  constructor() {
    super('Game');
  }

  create() {
    this.cameras.main.setBackgroundColor(0x050614);

    this.bg = this.add.image(0, 0, 'sanctuary-bg').setOrigin(0.5);
    this.fxLayer = this.add.container();
    this.worldLayer = this.add.container();
    this.uiLayer = this.add.container();

    this.titleText = this.add.text(24, 18, 'Lumi Haven', {
      fontFamily: 'Arial Black',
      fontSize: 24,
      color: '#ffffff',
      stroke: '#050614',
      strokeThickness: 6,
    });

    this.stats = this.add.text(24, 52, '', {
      fontFamily: 'Arial Black',
      fontSize: 15,
      color: '#f7efff',
      stroke: '#050614',
      strokeThickness: 5,
    });

    this.howToText = this.add.text(0, 0, '', {
      fontFamily: 'Arial',
      fontSize: 13,
      color: '#ffffff',
      lineSpacing: 7,
      wordWrap: { width: 285 },
    });

    this.countsText = this.add.text(0, 0, '', {
      fontFamily: 'Arial',
      fontSize: 12,
      color: '#cfd6ff',
      lineSpacing: 5,
      wordWrap: { width: 280 },
    });

    this.feedText = this.add.text(0, 0, '', {
      fontFamily: 'Arial',
      fontSize: 12,
      color: '#ffffff',
      lineSpacing: 5,
      wordWrap: { width: 360 },
    });

    this.resultText = this.add.text(0, 0, '', {
      fontFamily: 'Arial Black',
      fontSize: 17,
      color: '#ffffff',
      stroke: '#040410',
      strokeThickness: 5,
      align: 'center',
      wordWrap: { width: 720 },
    }).setOrigin(0.5);

    this.makeButtons();
    this.updateLayout(this.scale.width, this.scale.height);
    this.renderAll();

    this.scale.on('resize', (size: Phaser.Structs.Size) => {
      this.updateLayout(size.width, size.height);
      this.renderAll();
    });
  }

  private emptyCounts(): Counts {
    return { berry: 0, crystal: 0, lantern: 0, moonwater: 0, mushroom: 0 };
  }

  private isMobile() {
    return this.scale.width < 950;
  }

  private total() {
    return Object.values(this.counts).reduce((a, b) => a + b, 0);
  }

  private makeButtons() {
    (Object.keys(OFFERINGS) as OfferingKey[]).forEach((kind, i) => {
      this.button(`offering-${i}`, OFFERINGS[kind].button, () => this.drop(kind), 128, 38);
    });

    this.button('reveal', 'Reveal Night', () => this.reveal(), 142, 42, 13, 0x223568);
    this.button('reset', 'Reset', () => this.reset(), 82, 42, 12, 0x231532);
  }

  private button(name: string, label: string, onClick: () => void, width: number, height: number, fontSize = 12, fill = 0x101633) {
    const c = this.add.container(0, 0).setName(name);
    const bg = this.add.rectangle(0, 0, width, height, fill, 0.88)
      .setStrokeStyle(1, 0x79ebff, 0.46)
      .setInteractive({ useHandCursor: true });

    const text = this.add.text(0, 0, label, {
      fontFamily: 'Arial Black',
      fontSize,
      color: '#ffffff',
    }).setOrigin(0.5);

    bg.on('pointerover', () => bg.setFillStyle(0x2b2f6c, 0.96));
    bg.on('pointerout', () => bg.setFillStyle(fill, 0.88));
    bg.on('pointerdown', onClick);

    c.add([bg, text]);
    this.uiLayer.add(c);
  }

  private addFeed(text: string) {
    this.feed.unshift(text);
    this.feed = this.feed.slice(0, this.isMobile() ? 3 : 4);
  }

  private drop(kind: OfferingKey, user = USERS[Math.floor(Math.random() * USERS.length)]) {
    const i = this.drops.length;
    const anchor = ANCHORS[kind];
    const angle = i * 1.9 + kind.length;

    this.drops.push({
      kind,
      user,
      x: Phaser.Math.Clamp(anchor.x + Math.cos(angle) * 0.045, 0.10, 0.90),
      y: Phaser.Math.Clamp(anchor.y + Math.sin(angle) * 0.045, 0.18, 0.86),
      rot: Math.sin(angle) * 0.18,
    });

    this.counts[kind] += 1;
    this.stardust += 1;
    this.addFeed(`${user} dropped ${OFFERINGS[kind].label}.`);
    this.renderAll();
  }

  private reveal() {
    if (this.total() === 0) {
      this.addFeed('Drop at least one offering before revealing the night.');
      this.renderAll();
      return;
    }

    this.visitors = this.chooseVisitors();
    this.resonance = this.chooseResonance(this.visitors);

    if (this.visitors.length) {
      const names = this.visitors.map((k) => LUMIS[k].name).join(', ');
      let reward = this.visitors.reduce((sum, key) => sum + (RARITY_REWARD[LUMIS[key].rarity] || 3), 0);
      this.addFeed(`Night ${this.night}: ${names} visited.`);

      if (this.resonance) {
        const r = RESONANCES[this.resonance];
        reward += r.reward;
        this.addFeed(`Resonance discovered: ${r.name}.`);
      }

      this.stardust += reward;
      this.addFeed(`Community reward: +${reward} stardust.`);
    }

    this.night += 1;
    this.drops = [];
    this.counts = this.emptyCounts();
    this.renderAll();
  }

  private reset() {
    this.drops = [];
    this.counts = this.emptyCounts();
    this.visitors = [];
    this.resonance = undefined;
    this.feed = ['Drop offerings. Reveal the night. Lumis will visit.'];
    this.renderAll();
  }

  private chooseVisitors(): LumiKey[] {
    const c = this.counts;
    const total = this.total();
    const out: LumiKey[] = [];

    if (total >= 10 && Object.values(c).every((v) => v >= 2)) out.push('astra');
    if (Object.values(c).every((v) => v >= 1)) out.push('nova');
    if (c.lantern >= 2 && c.crystal >= 1) out.push('echo');
    if (c.moonwater >= 2 && c.mushroom >= 1) out.push('ripple');
    if (c.crystal >= 3) out.push('glint');
    if (c.berry >= 3) out.push('momo');
    if (total >= 1) out.push('pip');

    return [...new Set(out)].slice(0, 5);
  }

  private chooseResonance(visitors: LumiKey[]): ResonanceKey | undefined {
    const set = new Set(visitors);
    if (set.has('astra') && set.has('nova')) return 'aurora';
    if (set.has('glint') && set.has('echo')) return 'crystalsong';
    if (set.has('ripple') && set.has('momo')) return 'moongarden';
    if (set.has('pip') && set.has('momo')) return 'bloom';
    return undefined;
  }

  private boardRect() {
    const mobile = this.isMobile();
    const w = mobile ? this.scale.width - 22 : Math.min(this.scale.width - 28, 1240);
    const h = mobile ? this.scale.height - 184 : Math.min(this.scale.height - 150, 650);
    return { x: (this.scale.width - w) / 2, y: mobile ? 58 : 62, w, h };
  }

  private renderAll() {
    this.renderScene();
    this.renderText();
  }

  private renderScene() {
    this.fxLayer.removeAll(true);
    this.worldLayer.removeAll(true);

    const b = this.boardRect();
    const mobile = this.isMobile();

    if (!mobile) {
      this.fxLayer.add(this.add.rectangle(this.scale.width - 170, b.y + 175, 290, 250, 0x050816, 0.50).setStrokeStyle(1, 0x79ebff, 0.13));
      this.fxLayer.add(this.add.rectangle(205, this.scale.height - 108, 382, 92, 0x050816, 0.52).setStrokeStyle(1, 0xff8fe7, 0.13));
    } else {
      this.fxLayer.add(this.add.rectangle(this.scale.width / 2, 106, this.scale.width - 34, 78, 0x050816, 0.42).setStrokeStyle(1, 0x79ebff, 0.10));
      this.fxLayer.add(this.add.rectangle(this.scale.width / 2, this.scale.height - 124, this.scale.width - 34, 88, 0x050816, 0.52).setStrokeStyle(1, 0xff8fe7, 0.13));
    }

    if (this.resonance) {
      const r = RESONANCES[this.resonance];
      this.fxLayer.add(this.add.rectangle(this.scale.width / 2, b.y + b.h / 2, b.w, b.h, r.color, 0.11));
      const ry = mobile ? b.y + b.h - 90 : b.y + b.h - 96;
      const glow = this.add.circle(this.scale.width / 2, ry, mobile ? 70 : 86, r.color, 0.16);
      const medallion = this.add.image(this.scale.width / 2, ry - 4, r.asset).setDisplaySize(mobile ? 58 : 70, mobile ? 58 : 70).setAlpha(0.95);
      this.fxLayer.add([glow, medallion]);
    }

    this.drops.forEach((d) => {
      const x = b.x + d.x * b.w;
      const y = b.y + d.y * b.h;
      const frame = this.add.circle(x, y, mobile ? 23 : 28, 0x061025, 0.36).setStrokeStyle(1, 0x79ebff, 0.22);
      const sprite = this.add.image(x, y, OFFERINGS[d.kind].asset).setDisplaySize(mobile ? 44 : 52, mobile ? 44 : 52).setRotation(d.rot);
      this.worldLayer.add([frame, sprite]);
    });

    this.visitors.forEach((key) => {
      const p = LUMI_POS[key];
      const x = b.x + p.x * b.w;
      const y = b.y + p.y * b.h;
      const size = mobile ? p.size * 0.82 : p.size;
      const halo = this.add.circle(x, y, size * 0.40, 0x79ebff, 0.10);
      const sprite = this.add.image(x, y, LUMIS[key].asset).setDisplaySize(size, size);
      const labelBg = this.add.rectangle(x, y + size * 0.42, 72, 22, 0x050816, 0.66).setStrokeStyle(1, 0xffffff, 0.10);
      const label = this.add.text(x, y + size * 0.42, LUMIS[key].name, {
        fontFamily: 'Arial Black',
        fontSize: mobile ? 12 : 13,
        color: '#ffffff',
        stroke: '#040410',
        strokeThickness: 3,
      }).setOrigin(0.5);

      this.tweens.add({ targets: [sprite, halo], y: '-=6', duration: 1600, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      this.worldLayer.add([halo, sprite, labelBg, label]);
    });
  }

  private renderText() {
    const mobile = this.isMobile();
    this.stats.setText(`⭐ ${this.stardust}   🌙 Night ${this.night}   💫 ${this.total()} offerings`);

    if (mobile) {
      this.howToText.setText('Drop offerings together. Reveal the night. Lumi combinations transform the haven.');
      this.countsText.setText(`Pots ${this.counts.berry} · Crystals ${this.counts.crystal} · Lanterns ${this.counts.lantern} · Pools ${this.counts.moonwater} · Mushrooms ${this.counts.mushroom}`);
    } else {
      this.howToText.setText(
        `How to play\n` +
        `1. Redditors drop offerings.\n` +
        `2. The mix summons Lumis.\n` +
        `3. Some Lumi pairs transform the haven.\n\n` +
        `First ritual:\nDrop Lumiflora 3 times, then Reveal.`
      );

      this.countsText.setText(
        `Tonight\n` +
        `Pots: ${this.counts.berry}   Crystals: ${this.counts.crystal}\n` +
        `Lanterns: ${this.counts.lantern}   Pools: ${this.counts.moonwater}\n` +
        `Mushrooms: ${this.counts.mushroom}\n\n` +
        `Resonances\nBloom: Pip + Momo\nCrystal Song: Glint + Echo\nMoon Garden: Ripple + Momo\nAurora: Astra + Nova`
      );
    }

    const r = this.resonance ? RESONANCES[this.resonance] : undefined;
    this.resultText.setText(r ? `${r.name}: ${r.description}` : '');
    this.feedText.setText(this.feed.join('\n'));
  }

  updateLayout(width: number, height: number) {
    this.cameras.resize(width, height);

    const mobile = this.isMobile();
    const b = this.boardRect();
    const scale = Math.max(b.w / this.bg.width, b.h / this.bg.height);
    this.bg.setPosition(width / 2, b.y + b.h / 2).setScale(scale);

    this.titleText?.setPosition(24, 18);
    this.stats?.setPosition(24, mobile ? 46 : 52);

    if (mobile) {
      this.howToText?.setPosition(24, 76);
      this.countsText?.setPosition(24, 132);
      this.feedText?.setPosition(24, height - 160);
      this.resultText?.setPosition(width / 2, height - 186);
    } else {
      this.howToText?.setPosition(width - 305, 104);
      this.countsText?.setPosition(width - 305, 340);
      this.feedText?.setPosition(28, height - 146);
      this.resultText?.setPosition(width / 2, height - 188);
    }

    this.uiLayer?.each((child) => {
      const c = child as Phaser.GameObjects.Container;
      const name = c.name;
      const offering = name.match(/^offering-(\d)$/);

      if (offering) {
        const i = Number(offering[1]);
        if (mobile) {
          const cols = 3;
          const col = i % cols;
          const row = Math.floor(i / cols);
          c.setPosition(width / 2 - 138 + col * 138, height - 82 + row * 42);
        } else {
          c.setPosition(92 + i * 138, height - 54);
        }
      }

      if (name === 'reveal') {
        c.setPosition(mobile ? width - 168 : width - 160, mobile ? height - 40 : height - 54);
      }

      if (name === 'reset') {
        c.setPosition(mobile ? width - 56 : width - 54, mobile ? height - 40 : height - 54);
      }
    });
  }
}

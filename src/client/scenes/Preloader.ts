import { Scene } from 'phaser';

export class Preloader extends Scene {
  constructor() {
    super('Preloader');
  }

  preload() {
    this.load.setPath('../assets/lumi');

    this.load.image('sanctuary-bg', 'docs/sanctuary-bg.png');

    for (const name of ['pip', 'momo', 'glint', 'ripple', 'echo', 'nova', 'astra']) {
      this.load.image(`lumi-${name}`, `lumis/${name}.png`);
    }

    for (const name of ['berry', 'crystal', 'lantern', 'moonwater', 'mushroom']) {
      this.load.image(`offering-${name}`, `offerings/${name}.png`);
    }

    for (const name of ['bloom', 'crystalsong', 'moongarden', 'aurora']) {
      this.load.image(`resonance-${name}`, `resonances/${name}.png`);
    }
  }

  create() {
    this.scene.start('Game');
  }
}

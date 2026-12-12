import Phaser from 'phaser';
import { buildTextures } from '../sprites.js';
import { load, fresh } from '../save.js';
import { initLang } from '../i18n.js';

export class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }
  create() {
    buildTextures(this);
    const save = load();
    this.registry.set('hasSave', !!save);
    this.registry.set('save', save || fresh());
    initLang(save && save.lang);
    this.scene.start('Title');
  }
}

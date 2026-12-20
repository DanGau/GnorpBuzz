import type { Game } from '../game/Game';

export class ZoomOutButton {
  readonly el: HTMLButtonElement;

  constructor(private game: Game) {
    this.el = document.createElement('button');
    this.el.className = 'zoom-out-btn panel hidden';
    this.el.type = 'button';
    this.el.textContent = '⤢ Overview';
    this.el.addEventListener('click', (e) => {
      e.stopPropagation();
      this.game.clearSelection();
    });
  }

  update(): void {
    this.el.classList.toggle('hidden', !this.game.isZoomedIn);
  }
}

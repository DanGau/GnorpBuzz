import type { Game } from '../game/Game';

export class ResetButton {
  readonly el: HTMLButtonElement;
  private armed = false;
  private armedResetTimer: number | null = null;

  constructor(private game: Game) {
    this.el = document.createElement('button');
    this.el.className = 'reset-btn panel';
    this.el.type = 'button';
    this.el.title = 'Reset the game to a fresh colony';
    this.el.textContent = '↻ Reset';
    this.el.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!this.armed) {
        this.arm();
        return;
      }
      this.disarm();
      this.game.resetGame();
    });
  }

  private arm(): void {
    this.armed = true;
    this.el.classList.add('armed');
    this.el.textContent = '↻ Sure?';
    if (this.armedResetTimer !== null) window.clearTimeout(this.armedResetTimer);
    this.armedResetTimer = window.setTimeout(() => this.disarm(), 2500);
  }

  private disarm(): void {
    this.armed = false;
    this.el.classList.remove('armed');
    this.el.textContent = '↻ Reset';
    if (this.armedResetTimer !== null) {
      window.clearTimeout(this.armedResetTimer);
      this.armedResetTimer = null;
    }
  }

  update(): void {
  }
}

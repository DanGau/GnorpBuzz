import type { GameState } from '../state';
import { artifactForTier } from '../state';

export function artifactSystem(state: GameState): void {
  const pendingId = state.artifacts.pending;
  if (!pendingId) return;
  if (state.journal.pending) return;

  const alreadyJournaled = state.journal.entries.some((e) => e.id === pendingId);
  if (alreadyJournaled) {
    return;
  }

  const spec = artifactForTier(state.digSite.tier);
  if (!spec || spec.id !== pendingId) return;

  state.journal.entries.push({
    id: spec.id,
    tier: spec.tier,
    text: spec.journalText,
  });
  state.journal.pending = true;
}

export type Difficulty = 'easy' | 'medium' | 'hard';
export const BOT_NAMES = ['Bot A', 'Bot L', 'Bot T', 'Bot F', 'Bot Z'] as const;
export const TOM_NO_ARTIFACTS = 'tom-no-artifacts';
export type PresetId = 'technical-fixtures' | 'challenge-fixtures' | 'author-playtest' | 'author-manual' | 'ale-beta' | typeof TOM_NO_ARTIFACTS;
export const isAutomaticAuthorPreset = (id: unknown) => id === 'author-playtest' || id === TOM_NO_ARTIFACTS || id === 'ale-beta';
export const isAuthorPreset = (id: unknown) => isAutomaticAuthorPreset(id) || id === 'author-manual';
export interface PlayerSetup { id: string; name: string; kind: 'human' | 'bot'; difficulty?: Difficulty }
export interface CardInstance { instanceId: string; definitionId: string; bonusStars?: number; amyBonusStars?: number; temporaryBonusStars?: number; temporaryBaseStars?: number; actionUsedTurn?: number; blocked?: boolean; karmaCircleId?: string; copiedEffect?: CardDefinition['effect']; copiedEffectSourceId?: string; copiedEffectPersistent?: boolean; aleCopiedDefinitionId?: string; aleUsedAbilities?: { turn: number; definitionIds: string[] } }
export type ChallengeModifier =
  | { kind: 'numeric'; element: string; amount: number }
  | { kind: 'zero' | 'protect'; element: string }
  | { kind: 'choice'; elements: string[]; amount: number }
  | { kind: 'per-gem'; amount: number }
  | { kind: 'per-gem-undefined' };
export interface CardDefinition {
  id: string; name: string; category: 'resource' | 'demon' | 'fate' | 'magic' | 'artifact'; element: string;
  stars: number; cost: number; description: string;
  effect: 'none' | 'entry-draw' | 'action-draw' | 'passive-star'
    | 'author-hafgufa' | 'author-selkie' | 'author-nekomata' | 'author-puka' | 'author-moloch' | 'author-ryuto' | 'author-jakalope' | 'author-basan' | 'author-huli' | 'author-belleth'
    | 'author-amy' | 'author-kotobuki' | 'author-stolas' | 'author-bafometto' | 'author-kukegen' | 'author-anemos' | 'author-pazuzu'
    | 'author-sibilla' | 'author-orias' | 'author-ora' | 'author-tengu' | 'author-yowie' | 'author-nue' | 'author-ziz' | 'author-ammit' | 'author-tifone' | 'author-vodnik' | 'author-glasyabo' | 'author-boto' | 'author-babi' | 'author-imp' | 'author-mazmurello' | 'author-lenghelo' | 'author-guaeko' | 'author-echidna' | 'author-arpia' | 'author-belzebu' | 'author-lilith' | 'author-mammon' | 'author-kraken' | 'author-banshee' | 'author-raktabija' | 'author-windigo' | 'author-kappa' | 'author-zin' | 'author-medusa' | 'author-baku' | 'author-leviatano' | 'author-badalischio' | 'author-krampus' | 'author-leprechaun' | 'author-bunjip' | 'author-el-coco' | 'author-samael' | 'author-lucifero' | 'author-jinn' | 'author-akerbeltz' | 'author-euridice' | 'author-behemoth' | 'author-belfagor'
    | 'author-magic-bididi' | 'author-magic-pranayama' | 'author-magic-abracadabra' | 'author-magic-karma' | 'author-magic-psicacogia'
    | 'author-magic-illuminazione' | 'author-magic-geomanzia' | 'author-magic-stella' | 'author-magic-richiamo' | 'author-magic-venerare' | 'author-magic-hocus'
    | 'author-artifact-specchio' | 'author-artifact-abadir' | 'author-artifact-amuleto' | 'author-artifact-unto' | 'author-artifact-succo' | 'author-artifact-grimorium' | 'author-artifact-anello' | 'author-artifact-bacchetta' | 'author-artifact-sfera' | 'author-artifact-kit-goetia' | 'author-artifact-distributore' | 'author-artifact-necronomicon'
    | 'author-fate-good-samaritan' | 'author-fate-holy-inquisition' | 'ale-demon';
  imagePath: string | null; source: string; fixture: boolean;
  manualOnly?: boolean;
  aleKind?: 'demon' | 'sprite' | 'familiar';
  modifier?: ChallengeModifier;
  starshifter?: { clockwiseSteps: number; refuseOrRedirectAndDraw: boolean; rotationSteps?: number[]; canRefuse?: boolean; canRedirect?: boolean };
  tribute?: { row: number; kind: 'element' | 'magic' | 'artifact' | 'starshifter'; elements: string[]; challenge: string; automated: boolean };
  challengeFixture?: boolean;
  resourceValue?: number;
  costRequirement?: { element: string; minimum: number };
  costNotation?: string;
  timing?: 'E' | 'A' | 'P';
  condition?: string;
}
export type GameAction =
  | { type: 'draw' }
  | { type: 'endTurn' }
  | { type: 'summon'; cardId: string; slot: number; paymentIds: string[]; useFamiliar?: boolean }
  | { type: 'aleChoose'; choiceId: string }
  | { type: 'activate'; cardId: string }
  | { type: 'playMagic'; cardId: string; targetId?: string; paymentIds?: string[]; demonId?: string; sourceCardId?: string; slot?: number }
  | { type: 'resolveMagicGive'; cardId: string }
  | { type: 'resolvePranayama'; cardId: string }
  | { type: 'resolveAnemosTarget'; targetId: string }
  | { type: 'resolveDemonPlayer'; targetId: string }
  | { type: 'resolveDemonCard'; cardId: string }
  | { type: 'resolveDemonSlot'; slot: number }
  | { type: 'resolveForcedEntry'; cardId: string; slot: number }
  | { type: 'resolveEchidna'; cardId: string | null; slot?: number }
  | { type: 'resolveEchidnaPile'; slot: number }
  | { type: 'installArtifact'; cardId: string }
  | { type: 'activateArtifact'; cardId: string }
  | { type: 'resolveArtifactDiscard'; cardId: string }
  | { type: 'resolveArtifactPlace'; cardId: string; slot: number }
  | { type: 'resolveCrystal'; cardId: string }
  | { type: 'resolveTengu'; cardId: string; slot: number }
  | { type: 'resolveHocus'; cardId: string | null; slot?: number }
  | { type: 'resolveEffect'; definitionId: string }
  | { type: 'resolveOptionalEffect'; accept: boolean }
  | { type: 'resolveDemonRotation'; steps: -2 | -1 | 0 | 1 | 2 }
  | { type: 'resolveFateGive'; cardId: string; targetId: string }
  | { type: 'resolveFateDemon'; cardId: string }
  | { type: 'manualCard'; cardId: string; operation: 'show' | 'hide' | 'discard' | 'shuffle' | 'limbo' | 'circle' | 'star'; targetId?: string; slot?: number }
  | { type: 'manualBoss'; operation: 'reveal' | 'shuffle' | 'rotate' | 'discard'; direction?: 'clockwise' | 'counterclockwise' }
  | { type: 'resolveBelleth'; cardId: string; sourcePlayerId: string; sourceSlot: number; targetSlot: number }
  | { type: 'challengeBoss' }
  | { type: 'challengeMagist'; targetId?: string; stake?: 1 | 2 }
  | { type: 'challengePass' }
  | { type: 'challengeShift'; cardId: string; mode: 'rotate' | 'refuse' | 'redirect'; targetId?: string; steps?: number }
  | { type: 'challengeMagic'; cardId: string }
  | { type: 'challengeReplace'; slot: number; cardId: string }
  | { type: 'challengeCommit'; cardId: string | null; elementChoice?: string }
  | { type: 'challengeReady' }
  | { type: 'challengeLoseDemon'; cardId: string };
export interface Command { id: string; expectedVersion: number; action: GameAction }
export interface GameEvent { id: string; version: number; type: string; text: string; actorId?: string; timestamp: number; data?: Record<string, unknown> }
export interface StarBreakdown {
  cardId: string; definitionId: string; element: string; printed: number; passive: number;
  reference: number; numeric: number; protected: boolean; zeroed: boolean;
  numericChanges: number[]; ignoredChanges: number[]; ignoredNumeric: number; ignoredZero: boolean; final: number;
}
export interface PlayerStarCount { playerId: string; before: number; after: number; demons: StarBreakdown[]; gemAdjustment?: number; temporaryAdjustment?: number }
export interface RevealedModifier { actorId: string; source?: 'player' | 'boss'; card: CardInstance | null; elementChoice?: string; modifier?: ChallengeModifier }
export interface BossSide { label: string; stars: number; element: string; secondaryElements: string[] }
export interface BossView { id: string; name: string; fixture: boolean; provisional?: boolean; revealed?: boolean; orientation: number; sides: readonly BossSide[]; imagePath?: string; description?: string; element?: string }
export interface ChallengeResult {
  outcome: 'attacker-wins' | 'defender-wins' | 'tie' | 'refused' | 'interrupted';
  winnerId?: string; loserId?: string; gemsAwarded: number; removedDemonIds: string[];
  gemTransfers: { from: string; to: string; gemId: string }[];
  handTransfers: { from: string; to: string; count: number }[];
}
export interface ChallengeView {
  id: string; kind: 'boss' | 'duel'; phase: 'intervention' | 'preparation' | 'stake';
  attackerId: string; defenderId?: string; participantIds: string[]; stake?: 1 | 2;
  committedIds: string[]; readyIds: string[];
  ownCommit?: { cardId: string | null; elementChoice?: string };
  window?: { actorId: string; expiresAt: number; durationMs: number };
  revealed: RevealedModifier[]; counts: PlayerStarCount[]; bossCount?: StarBreakdown;
  substitutions: { playerId: string; slot: number; cardId: string }[];
  rotations: { actorId: string; from: number; to: number; source: 'intervention' | 'boss-response' }[];
  starshiftersBlocked?: boolean;
  result?: ChallengeResult; remainingDemonLosses: number;
  policy: string; blockedDependencies: string[];
}
export interface ChallengeRecord extends Omit<ChallengeView, 'ownCommit' | 'window'> { completedAt: number }
export interface PlayerView extends PlayerSetup {
  familiar?: CardInstance;
  acquiredBosses?: BossView[];
  temporaryTotalStars?: number;
  temporaryEarthWildcard?: boolean;
  element: string; handCount: number; hand?: CardInstance[]; revealedHand: CardInstance[]; piles: CardInstance[][]; stars: number; gems: string[];
  artifact: CardInstance | null;
}
/** Only the effect owner receives these card types; deck order and instances remain private. */
export interface PendingEffectView {
  aleChoices?: { id: string; label: string; cardId?: string; definitionId?: string }[];
  bossPreview?: BossView;
  actorId: string; sourceCardId: string; sourceName: string;
  kind: 'ale-choice' | 'artifact-specchio-offer' | 'artifact-abadir' | 'artifact-succo-wake' | 'artifact-unto-target' | 'hand-overflow' | 'forced-entry-place' | 'tengu-place' | 'hocus-move' | 'search-supply' | 'choose-discard' | 'demon-swap' | 'artifact-target' | 'artifact-swap-first' | 'artifact-swap-second' | 'echidna-pile' | 'echidna-demon' | 'arpia-limbo' | 'belzebu-cost' | 'belzebu-target' | 'belzebu-steal' | 'lilith-cost' | 'lilith-target' | 'lilith-demon' | 'lilith-slot' | 'mammon-draw' | 'kraken-draw' | 'banshee-draw' | 'leviatano-draw' | 'raktabija-save' | 'raktabija-discard' | 'windigo-cost' | 'kappa-release' | 'block-demon' | 'unblock-demon' | 'block-pile' | 'unblock-pile' | 'krampus-limbo' | 'leprechaun-artifact' | 'bunjip-target' | 'el-coco-choice' | 'el-coco-discard' | 'samael-first' | 'samael-second' | 'lucifero-cost' | 'lucifero-entry' | 'jinn-choice' | 'euridice-cost' | 'euridice-active' | 'euridice-limbo' | 'belfagor-offer' | 'akerbeltz-rotate' | 'behemoth-rotate' | 'discard-for-huli' | 'discard-one' | 'anemos-target' | 'pazuzu-target' | 'pazuzu-return' | 'nue-target' | 'ziz-target' | 'ammit-target' | 'ammit-release' | 'tifone-cost' | 'tifone-target' | 'artifact-anello-discard' | 'artifact-anello-place' | 'artifact-sfera-order' | 'recover-starshifter' | 'belleth-move' | 'sibilla-redraw' | 'orias-draw' | 'ora-replace' | 'fate-good-samaritan' | 'fate-holy-inquisition' | 'magic-abracadabra-give' | 'magic-pranayama-offer' | 'magic-pranayama-choose' | 'magic-karma-offer' | 'magic-stella-offer';
  prompt?: string;
  options: { definitionId: string; count: number; cardId?: string; sourcePlayerId?: string; sourcePlayerName?: string; sourceSlot?: number; targetSlot?: number; targetPlayerId?: string; targetPlayerName?: string }[];
}
export interface GameView {
  version: number; rulesVersion: string; catalogVersion: string; presetId: string;
  phase: 'playing' | 'ended'; turnNumber: number; currentPlayerId: string;
  actionsRemaining: number; players: PlayerView[]; limbo: CardInstance[];
  discard: CardInstance[]; supplyCount: number; invocationCount: number;
  events: GameEvent[]; legalActions: GameAction[]; pendingActorIds: string[];
  challenge: ChallengeView | null; challengeHistory: ChallengeRecord[]; boss: BossView | null;
  pendingEffect: PendingEffectView | null;
  challengePolicy: string[]; blockedCapabilities: string[];
  stopReason?: string; winner: string | null;
  capabilities: { bossChallenges: boolean; magistDuels: boolean };
  manualMode: boolean;
}

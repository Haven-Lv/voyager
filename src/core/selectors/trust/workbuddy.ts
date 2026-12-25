import type { TrustMap } from './types';

/** WorkBuddy locator keys classified by trust tier. */
export const WORKBUDDY_TRUST = {
  assistantTurn: { tier: 'A' },
  codeBlock: { tier: 'A' },
  composer: { tier: 'A' },
  composerRoot: { tier: 'A' },
  scrollContainer: { tier: 'A' },
  sendButton: { tier: 'A' },
  sidebar: { tier: 'B' },
  thinkingBlock: { tier: 'A' },
  userTurn: { tier: 'A' },
} satisfies TrustMap;

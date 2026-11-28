import type { StoryCharacter, StoryEnding } from '@query/shared-types';

export const STORY_CHARACTERS: Record<string, StoryCharacter> = {
  vance: {
    id: 'vance',
    name: 'Archmage Lyra',
    role: 'Keeper of the Grand Library',
    affiliation: 'Order of the Query',
    clearance: 'ARCHMAGE',
    bio: 'The wise and patient head of Aethelgard’s Grand Library. She recruited you as an Apprentice Scribe to help recover the stolen Starlight Crown using the ancient magic of SQL.',
    accentColor: '#7895FF',
    initials: 'AL',
  },
  marcus: {
    id: 'marcus',
    name: 'Pip the Scribe',
    role: 'Junior Lore-Keeper',
    affiliation: 'Order of the Query',
    clearance: 'SCRIBE',
    bio: 'Your friendly guide through the Grand Library. Pip explains every SQL spell in plain, simple steps and loves a good mystery.',
    accentColor: '#9B83FF',
    initials: 'PS',
  },
  lindqvist: {
    id: 'lindqvist',
    name: 'Sir Rowan',
    role: 'Captain of the Castle Guard',
    affiliation: 'Royal Watch',
    clearance: 'CAPTAIN',
    bio: 'The loyal captain who guards the castle vaults. When his gate key shows up in the midnight log, everyone suspects him—unless you can prove his key was copied!',
    accentColor: '#56C2A5',
    initials: 'SR',
  },
  kira: {
    id: 'kira',
    name: 'Nyx the Merchant',
    role: 'Night Market Trader',
    affiliation: 'Shadow Bazaar',
    clearance: 'INFORMANT',
    bio: 'A sharp-eyed trader from the lantern-lit Night Market. Nyx hears every rumor in the kingdom and slips you secret shipping logs to help your quest.',
    accentColor: '#E5A93C',
    initials: 'NM',
  },
  voss: {
    id: 'voss',
    name: 'Lord Malakor',
    role: 'Royal Treasurer',
    affiliation: 'High Council',
    clearance: 'HIGH LORD',
    bio: 'The smooth-talking Royal Treasurer who controls the kingdom’s gold. He keeps telling the Library to stop asking questions about the missing treasure.',
    accentColor: '#E06C75',
    initials: 'LM',
  },
  aura: {
    id: 'aura',
    name: 'The Living Ledger',
    role: 'Enchanted Memory Book',
    affiliation: 'Grand Library Vault',
    clearance: 'ANCIENT RELIC',
    bio: 'A floating, glowing book that remembers every record ever written in Aethelgard—even when someone tries to wipe the ink away.',
    accentColor: '#61AFEF',
    initials: 'LL',
  },
};

export const STORY_ENDINGS: StoryEnding[] = [
  {
    id: 'public_disclosure',
    title: 'The Dawn Proclamation',
    subtitle: 'Share the full truth with every village in Aethelgard.',
    consequenceTag: 'HERO OF THE PEOPLE',
    summary:
      'You read the Living Ledger aloud in the Grand Square, revealing Lord Malakor’s secret gold trail and returning the Starlight Crown in front of the entire kingdom.',
    epilogue: [
      'Bells ring from the High Tower to the furthest village. Every citizen celebrates as the missing records glow back to life in the Grand Library.',
      'Lord Malakor is stripped of his title, and Sir Rowan’s honor is fully restored.',
      'Archmage Lyra names you Master Scribe of Aethelgard—the hero who saved the kingdom with the power of a single query.',
    ],
  },
  {
    id: 'bureau_custody',
    title: 'The Council Verdict',
    subtitle: 'Hand the enchanted evidence to the High Council for a fair royal trial.',
    consequenceTag: 'GUARDIAN OF ORDER',
    summary:
      'You seal the verified ledger pages and present them to the Queen’s Council, ensuring Lord Malakor faces justice without causing panic in the realm.',
    epilogue: [
      'The High Council examines your exact SQL proof and immediately orders the return of the Starlight Crown.',
      'Nyx the Merchant is pardoned and appointed Royal Scout for helping uncover the smuggling route.',
      'Pip hands you a brand-new quill—another kingdom has already written to ask for the Order of the Query’s help!',
    ],
  },
  {
    id: 'silent_restoration',
    title: 'The Quiet Magic',
    subtitle: 'Secretly restore the Crown and pages before sunrise so peace stays unbroken.',
    consequenceTag: 'KEEPER OF SECRETS',
    summary:
      'You quietly restore every missing record from the hidden tower vault before morning, keeping the kingdom calm while Lord Malakor flees into exile.',
    epilogue: [
      'By sunrise, Aethelgard wakes to a bright, peaceful morning. The Starlight Crown shines once more in the Royal Vault.',
      'Only Archmage Lyra, Pip, and the Living Ledger know how close the kingdom came to losing its magic.',
      'The Living Ledger glows softly with one final line: "QUEST COMPLETE. MASTER SCRIBE VERIFIED."',
    ],
  },
];

export function getCharacter(id: string): StoryCharacter {
  return STORY_CHARACTERS[id] ?? STORY_CHARACTERS.marcus;
}

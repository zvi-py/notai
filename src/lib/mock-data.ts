import {
  ChatThread,
  JobTitle,
  MockReportItem,
  UserProfile,
  WorkQueueItem,
} from "@/types/notai";

// Hand-drawn-looking SVG data URLs for Step 1 mock drawings
const svgToDataUrl = (svg: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;

export const MOCK_CHRISTMAS_TREE_SVG = svgToDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 280" width="360" height="280">
  <rect width="360" height="280" rx="14" fill="#18181b"/>
  <!-- sketchy star -->
  <path d="M180 26 L187 44 L206 45 L191 56 L196 74 L180 63 L164 74 L169 56 L154 45 L173 44 Z"
        fill="#facc15" stroke="#fde047" stroke-width="2.5" stroke-linejoin="round"/>
  <!-- tree layers -->
  <path d="M180 66 C160 95, 136 116, 122 128 C148 124, 212 126, 236 129 C218 112, 198 92, 180 66 Z"
        fill="#16a34a" stroke="#4ade80" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M178 108 C148 142, 118 164, 98 178 C142 174, 218 174, 260 179 C238 158, 206 135, 178 108 Z"
        fill="#15803d" stroke="#4ade80" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M180 152 C140 190, 96 214, 78 228 C136 223, 224 222, 282 227 C255 204, 215 180, 180 152 Z"
        fill="#166534" stroke="#4ade80" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <!-- trunk -->
  <path d="M164 226 L166 256 L196 255 L194 226 Z" fill="#92400e" stroke="#d97706" stroke-width="2.5"/>
  <!-- ornaments -->
  <circle cx="164" cy="112" r="6" fill="#ef4444"/>
  <circle cx="198" cy="118" r="5" fill="#38bdf8"/>
  <circle cx="145" cy="162" r="6.5" fill="#f59e0b"/>
  <circle cx="206" cy="158" r="6" fill="#ec4899"/>
  <circle cx="176" cy="192" r="7" fill="#ef4444"/>
  <circle cx="132" cy="208" r="6" fill="#a855f7"/>
  <circle cx="232" cy="207" r="6.5" fill="#38bdf8"/>
  <!-- messy human note -->
  <text x="234" y="54" fill="#a1a1aa" font-family="Comic Sans MS, cursive, sans-serif" font-size="13" transform="rotate(8 234 54)">nailed it</text>
</svg>
`);

export const MOCK_DOODLE_REPLY_SVG = svgToDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 260" width="360" height="260">
  <rect width="360" height="260" rx="14" fill="#18181b"/>
  <circle cx="180" cy="122" r="58" fill="none" stroke="#ececec" stroke-width="4" stroke-dasharray="3 1"/>
  <path d="M138 78 L128 42 L162 66" fill="none" stroke="#ececec" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M222 78 L234 40 L198 66" fill="none" stroke="#ececec" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="158" cy="112" r="6" fill="#38bdf8"/>
  <circle cx="202" cy="112" r="6" fill="#38bdf8"/>
  <path d="M168 136 Q180 148 192 136" fill="none" stroke="#f59e0b" stroke-width="3.5" stroke-linecap="round"/>
  <path d="M110 116 L142 120 M108 130 L142 128 M218 120 L252 116 M218 128 L252 130" stroke="#a1a1aa" stroke-width="2.5" stroke-linecap="round"/>
  <text x="115" y="218" fill="#a1a1aa" font-family="Comic Sans MS, cursive, sans-serif" font-size="14">100% definitely a neural net</text>
</svg>
`);

export const INITIAL_USER_PROFILE: UserProfile = {
  id: "mock-user-1",
  displayName: "SleepyToaster42",
  credits: 5,
  role: "admin",
  banned: false,
  answersCompleted: 1,
  practiceUsedToday: 0,
};

export const INITIAL_CHAT_THREADS: ChatThread[] = [
  {
    id: "thread-xmas",
    title: "Draw me a Christmas tree",
    createdAt: "2h ago",
    exchanges: [
      {
        id: "ex-1",
        promptId: "prompt-1",
        type: "drawing",
        promptText: "Draw me a Christmas tree",
        status: "answered",
        workerDisplayName: "CrispyWaffle17",
        answerImageUrl: MOCK_CHRISTMAS_TREE_SVG,
        reaction: "funny",
        reported: false,
        blockedWorker: false,
        createdAt: "2h ago",
      },
    ],
  },
  {
    id: "thread-homework",
    title: "Explain photosynthesis badly",
    createdAt: "Yesterday",
    exchanges: [
      {
        id: "ex-2",
        promptId: "prompt-2",
        type: "text",
        promptText: "Explain my homework badly: how does photosynthesis work?",
        status: "answered",
        workerDisplayName: "AnxiousPigeon09",
        answerText:
          "Plants basically just sit outside all day sunbathing and drinking dirt juice until they cough up oxygen so we don't pass out. Think of leaves as tiny solar-powered salad kitchens.",
        reaction: "great",
        reported: false,
        blockedWorker: false,
        createdAt: "Yesterday",
      },
    ],
  },
  {
    id: "thread-outfit",
    title: "Roast my outfit idea",
    createdAt: "2d ago",
    exchanges: [
      {
        id: "ex-3",
        promptId: "prompt-3",
        type: "text",
        promptText:
          "Roast my outfit idea: neon green Crocs with a velvet tuxedo jacket.",
        status: "answered",
        workerDisplayName: "SpicyPenguin99",
        answerText:
          "You look like you're attending a royal wedding at 6 PM and power-washing a driveway at 6:15 PM. Bold choice. Please keep the Crocs in sport mode so you can outrun the fashion police.",
        reaction: null,
        reported: false,
        blockedWorker: false,
        createdAt: "2d ago",
      },
    ],
  },
];

export const MOCK_WORK_QUEUE: WorkQueueItem[] = [
  {
    id: "wq-1",
    askerDisplayName: "VelvetPotato88",
    type: "drawing",
    content: "Draw me a Christmas tree that looks slightly panicked",
    isPractice: false,
    rewardCredits: 2,
  },
  {
    id: "wq-2",
    askerDisplayName: "CaffeinatedMoth",
    type: "text",
    content:
      "Explain why the sky is blue, but pretend you are a medieval peasant who has never seen science.",
    isPractice: false,
    rewardCredits: 1,
  },
  {
    id: "wq-3",
    askerDisplayName: "SoggyCrouton",
    type: "drawing",
    content: "Draw a cat wearing sunglasses riding a skateboard",
    isPractice: false,
    rewardCredits: 2,
  },
  {
    id: "wq-4",
    askerDisplayName: "TurboTurnip31",
    type: "text",
    content:
      "Give me a realistic excuse for being 45 minutes late to a morning standup.",
    isPractice: false,
    rewardCredits: 1,
  },
  {
    id: "wq-5",
    askerDisplayName: "MellowBadger12",
    type: "drawing",
    content: "Draw what you think a Wi-Fi router looks like on the inside",
    isPractice: false,
    rewardCredits: 2,
  },
  {
    id: "wq-6",
    askerDisplayName: "CleverBagel55",
    type: "text",
    content:
      "Write a 2-sentence apology from a toaster that burned my morning bagel.",
    isPractice: false,
    rewardCredits: 1,
  },
];

export const MOCK_PRACTICE_QUEUE: WorkQueueItem[] = [
  {
    id: "pq-1",
    askerDisplayName: "NotAI Practice Bot",
    type: "text",
    content: "Summarize the plot of Titanic in 6 dramatically wrong words.",
    isPractice: true,
    rewardCredits: 1,
  },
  {
    id: "pq-2",
    askerDisplayName: "NotAI Practice Bot",
    type: "drawing",
    content: "Draw a very happy potato holding a tiny trophy.",
    isPractice: true,
    rewardCredits: 1,
  },
  {
    id: "pq-3",
    askerDisplayName: "NotAI Practice Bot",
    type: "text",
    content: "Write a haiku about forgetting your own password.",
    isPractice: true,
    rewardCredits: 1,
  },
];

export const MOCK_TEXT_REPLIES: Record<string, string[]> = {
  homework: [
    "Okay, imagine your teacher gave you a giant puzzle, lost half the pieces, and still graded you on vibes. Whatever topic you're studying, just remember: mitochondria is the landlord of the cell and gravity is just Earth being clingy.",
    "Basically, smart people 300 years ago got bored, invented math with letters in it, and now we all have to suffer. Write 'therefore it follows' before your final guess for +10% confidence.",
  ],
  roast: [
    "That outfit screams 'I got dressed in the dark during a fire drill, and somehow still committed to the bit.' Honestly? Respect the bravery.",
    "It's giving main character in a side quest nobody asked for. Wear it anyway—life is too short for beige.",
  ],
  default: [
    "As a totally real large language model (and definitely not a guy eating cereal at 11 PM), my neural weights say: yes, go for it, just blame Mercury in retrograde if it goes sideways.",
    "Beep boop. Processing through 400 billion parameters... wait no, I just Googled it in another tab. Here's my honest human take: keep it simple, drink water, and don't overthink it.",
    "01001000 01101001 — okay sorry, dropping the robot voice. Real talk: that's actually a pretty solid idea if you execute it before you lose momentum.",
  ],
};

export const MOCK_RANDOM_WORKERS = [
  "CrispyWaffle17",
  "AnxiousPigeon09",
  "SpicyPenguin99",
  "MoonlitBagel44",
  "KeyboardGoblin",
  "PoliteRaccoon7",
];

export const SUGGESTION_CHIPS: Array<{
  label: string;
  type: "text" | "drawing";
}> = [
  { label: "Draw me a Christmas tree", type: "drawing" },
  { label: "Explain my homework badly", type: "text" },
  { label: "Roast my outfit idea", type: "text" },
];

/** Funny prompt roulette ideas for the "Surprise Me" dice button in Ask Mode */
export const SURPRISE_PROMPTS: Array<{
  label: string;
  type: "text" | "drawing";
}> = [
  { label: "Draw a dinosaur trying to use a smartphone", type: "drawing" },
  { label: "Convince me pigeons are secretly paying taxes", type: "text" },
  { label: "Draw a frog going through a midlife crisis", type: "drawing" },
  { label: "Explain Wi-Fi to a Victorian ghost", type: "text" },
  { label: "Draw my last two brain cells arguing", type: "drawing" },
  { label: "Write a dramatic breakup text to my alarm clock", type: "text" },
];

export const INITIAL_MOCK_REPORTS: MockReportItem[] = [
  {
    id: "rep-1",
    targetType: "answer",
    authorName: "EdgyNoodle04",
    reporterName: "SleepyToaster42",
    reason: "Spam / gibberish answer",
    contentPreview: "asdfghjkl buy crypto at scam-link dot example",
    status: "pending",
    createdAt: "12m ago",
  },
  {
    id: "rep-2",
    targetType: "prompt",
    authorName: "ChaosMuffin81",
    reporterName: "PoliteRaccoon7",
    reason: "Sharing personal info (phone number)",
    contentPreview: "Text my friend at 555-0199 and pretend to be a robot",
    status: "pending",
    createdAt: "38m ago",
  },
];

export function getJobTitle(answersCompleted: number): {
  title: JobTitle;
  nextTitle: JobTitle | null;
  progressPercent: number;
  remainingForNext: number;
} {
  if (answersCompleted < 3) {
    return {
      title: "Intern Bot",
      nextTitle: "Junior Bot",
      progressPercent: Math.round((answersCompleted / 3) * 100),
      remainingForNext: 3 - answersCompleted,
    };
  }
  if (answersCompleted < 7) {
    return {
      title: "Junior Bot",
      nextTitle: "Senior Bot",
      progressPercent: Math.round(((answersCompleted - 3) / 4) * 100),
      remainingForNext: 7 - answersCompleted,
    };
  }
  return {
    title: "Senior Bot",
    nextTitle: null,
    progressPercent: 100,
    remainingForNext: 0,
  };
}

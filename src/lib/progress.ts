/**
 * What keeps a child coming back: a chest every few new words, things for the owl to wear,
 * and an album to fill. Deliberately no streaks, timers or random prizes.
 */
export const PER_CHEST = 3

export type Slot = 'hat' | 'face' | 'neck' | 'back'
export type Prize = { id: string; slot: Slot; name: string }

/** Won in this order, one per chest. */
export const PRIZES: Prize[] = [
  { id: 'bowtie', slot: 'neck', name: 'עֲנִיבַת פַּרְפַּר' },
  { id: 'party', slot: 'hat', name: 'כּוֹבַע מְסִבָּה' },
  { id: 'shades', slot: 'face', name: 'מִשְׁקְפֵי שֶׁמֶשׁ' },
  { id: 'crown', slot: 'hat', name: 'כֶּתֶר' },
  { id: 'scarf', slot: 'neck', name: 'צָעִיף' },
  { id: 'wizard', slot: 'hat', name: 'כּוֹבַע קוֹסֵם' },
  { id: 'cape', slot: 'back', name: 'גְּלִימָה' },
  { id: 'phones', slot: 'hat', name: 'אָזְנִיּוֹת' },
]

export const ROOMS = [
  { name: 'מִטְבָּח', words: ['table', 'cup', 'spoon', 'fork', 'bottle', 'plate', 'bowl', 'napkin', 'fridge', 'banana', 'apple', 'orange', 'lemon', 'tomato', 'cucumber', 'carrot', 'bread', 'egg', 'knife', 'pot', 'pan', 'kettle', 'oven', 'microwave', 'mug', 'jug', 'cheese', 'milk', 'pepper', 'potato', 'onion', 'grapes', 'watermelon', 'strawberry', 'pear', 'cake', 'cookie', 'candy', 'honey', 'corn', 'ladle', 'spatula', 'grater', 'colander', 'board', 'rollingpin', 'toaster', 'blender', 'dishwasher', 'stove', 'coffeemaker', 'thermos', 'jar', 'can', 'straw', 'salt', 'sponge', 'apron', 'scale', 'papertowel', 'plasticbag', 'peeler', 'whisk'] },
  { name: 'חֲדַר שֵׁנָה', words: ['bed', 'pillow', 'blanket', 'lamp', 'clock', 'teddy', 'doll', 'car', 'block', 'puzzle', 'drawer', 'closet', 'shelf', 'pacifier', 'crib', 'mattress', 'alarmclock', 'desk', 'suitcase'] },
  { name: 'בְּגָדִים', words: ['shoe', 'sock', 'hat', 'bag', 'glasses', 'shirt', 'pants', 'coat', 'umbrella', 'dress', 'skirt', 'glove', 'scarf', 'boots', 'sandals', 'belt', 'button', 'wallet', 'watch', 'hairclip', 'slippers', 'sweater', 'shorts', 'underpants', 'swimsuit', 'tie', 'sunglasses', 'bracelet', 'necklace', 'ring', 'earring', 'vest', 'headband', 'flipflops'] },
  { name: 'אַמְבַּטְיָה', words: ['sink', 'toothbrush', 'soap', 'comb', 'mirror', 'towel', 'bathtub', 'toilet', 'shower', 'toothpaste', 'bandage', 'thermometer', 'medicine', 'tissue', 'hairdryer', 'toiletpaper', 'shampoo', 'hairbrush', 'bathrobe', 'faucet', 'cream', 'perfume', 'lipstick', 'diaper'] },
  { name: 'סָלוֹן', words: ['chair', 'sofa', 'door', 'window', 'tv', 'phone', 'computer', 'keyboard', 'remote', 'rug', 'picture', 'plant', 'key', 'basket', 'box', 'broom', 'bucket', 'fan', 'candle', 'curtain', 'stairs', 'camera', 'charger', 'battery', 'armchair', 'vase', 'aircon', 'bulb', 'switch', 'socket', 'cable', 'handle', 'lock', 'bell', 'tablet', 'mouse', 'printer', 'screen', 'radio', 'calculator', 'calendar', 'newspaper', 'envelope', 'coin', 'banknote', 'piggybank', 'stool', 'extinguisher', 'flag', 'mezuzah', 'menorah'] },
  { name: 'פִּנַּת יְצִירָה', words: ['book', 'pencil', 'pen', 'notebook', 'paper', 'crayons', 'ball', 'scissors', 'glue', 'ruler', 'eraser', 'globe', 'rubberband', 'tape', 'marker', 'paintbrush', 'sharpener', 'pencilcase', 'stapler', 'paperclip', 'thumbtack', 'sticker', 'clay', 'chalk', 'whiteboard', 'map', 'folder', 'magnifier'] },
  { name: 'מוּזִיקָה', words: ['piano', 'guitar', 'drum', 'violin', 'flute', 'trumpet', 'xylophone', 'microphone', 'headphones', 'speaker', 'tambourine'] },
  { name: 'חַיּוֹת', words: ['cat', 'dog', 'fish', 'bird', 'rabbit', 'hamster', 'turtle', 'horse', 'butterfly', 'ant', 'snail', 'duck', 'cow', 'sheep', 'goat', 'pig', 'chicken', 'elephant', 'lion', 'tiger', 'zebra', 'monkey', 'bear', 'frog', 'owl', 'penguin', 'dolphin', 'shark', 'whale', 'crab', 'octopus', 'snake', 'lizard', 'crocodile', 'hedgehog', 'deer', 'camel', 'donkey', 'bee', 'spider', 'parrot', 'pigeon', 'panda', 'unicorn', 'fox', 'wolf'] },
  { name: 'צַעֲצוּעִים', words: ['dinosaur', 'balloon', 'robot', 'train', 'airplane', 'bicycle', 'scooter', 'kite', 'crown', 'helmet', 'costume', 'mask', 'binoculars', 'cards', 'chess', 'skateboard', 'skates', 'jumprope', 'frisbee', 'basketball', 'soccerball', 'racket', 'tricycle', 'truck', 'bus', 'tractor', 'firetruck', 'ambulance', 'helicopter', 'boat', 'rocket', 'motorcycle', 'marbles', 'dreidel', 'sword', 'bubbles', 'whistle', 'trophy', 'medal', 'gift'] },
  { name: 'כְּלֵי עֲבוֹדָה', words: ['flashlight', 'hammer', 'screwdriver', 'ladder', 'trash', 'vacuum', 'washer', 'hanger', 'clothespin', 'iron', 'squeegee', 'rag', 'dustpan', 'needle', 'thread', 'tapemeasure', 'drill', 'saw', 'nail', 'screw', 'magnet'] },
  { name: 'אֹכֶל', words: ['avocado', 'broccoli', 'cauliflower', 'lettuce', 'garlic', 'mushroom', 'eggplant', 'zucchini', 'pumpkin', 'sweetpotato', 'radish', 'peas', 'beans', 'peach', 'cherry', 'pineapple', 'kiwi', 'mango', 'melon', 'plum', 'apricot', 'coconut', 'mandarin', 'pomegranate', 'walnut', 'almond', 'olive', 'pizza', 'sandwich', 'hamburger', 'waffle', 'donut', 'muffin', 'icecream', 'chocolate', 'popcorn', 'bagel', 'pita', 'challah', 'butter', 'yogurt', 'jam', 'soup', 'rice', 'pasta', 'salad', 'sausage', 'juice', 'cracker', 'snack', 'sugar', 'ketchup', 'hummus', 'coffee'] },
  { name: 'בַּחוּץ', words: ['leaf', 'flower', 'stone', 'tree', 'bench', 'grass', 'mailbox', 'shovel', 'wateringcan', 'hose', 'swing', 'slide', 'tent', 'trampoline', 'sand', 'seashell', 'stick', 'feather', 'nest', 'cactus', 'rose', 'sunflower', 'fence', 'trafficlight', 'wheel', 'cloud', 'hammock', 'grill'] },
]

export const unlocked = (words: number) => PRIZES.slice(0, Math.floor(words / PER_CHEST))

/** The prize just won, if this count of words filled a chest. */
export const chestPrize = (words: number) => (words > 0 && words % PER_CHEST === 0 ? PRIZES[words / PER_CHEST - 1] : undefined)

const KEY = 'wearing'
export type Wearing = Partial<Record<Slot, string>>

export function wearing(): Wearing {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '{}') ?? {}
  } catch {
    return {}
  }
}

export function wear(prize: Prize, on = true) {
  localStorage.setItem(KEY, JSON.stringify({ ...wearing(), [prize.slot]: on ? prize.id : undefined }))
}

export const undress = () => localStorage.removeItem(KEY)

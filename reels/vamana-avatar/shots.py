"""Shot list for the Vamana reel (daylight 2D cartoon), cut to audio/aman_take1.mp3.
Each shot starts with a spoken card. Times come from timing.json, which align_vo.py measures."""
import json
from pathlib import Path
P = Path(__file__).resolve().parent

STYLE = ('Hand-drawn 2D animated Indian cartoon film frame, clean dark ink outlines, flat cel shading, simple expressive faces with big lively eyes, '
         'softly painted gouache background, bright warm daylight, cheerful saffron, cream, leaf green and sky blue colours. No text, no lettering, no border. Vertical frame.')
NOFACE = {'s02_guard', 's04_who', 's15_earth', 's20_crown', 's24_feet'}   # no face in the picture: asking for big eyes puts eyes on the feet
def style(name): return STYLE.replace('simple expressive faces with big lively eyes, ', '') if name in NOFACE else STYLE
BOY = ('a small seven year old Indian brahmin boy with light brown skin, a shaved head with one small black top-knot, a broad white vertical tilak with a tiny red dot on his forehead, bare feet with no shoes, '
       'one thin white sacred thread running diagonally across his bare chest and a saffron dhoti with its end draped over his left shoulder')
BALI = ('King Bali, a tall broad Indian king with brown skin, a thick black curled moustache, kind eyes, a tall golden crown with a green jewel, gold necklaces, '
        'a deep red shawl and a cream dhoti')
BARE_BALI = ('a tall broad bareheaded Indian man with brown skin, neat black hair tied in a small bun, a thick black curled moustache, kind eyes, gold necklaces, '
             'a deep red shawl and a cream dhoti')
GURU = 'old sage Shukracharya, a thin Indian guru with a long white beard, white hair tied in a bun, sharp eyes, prayer beads and white robes'
RAVANA = ('the demon king Ravana, a huge muscular Indian king with one body and ten heads: one big middle head, five smaller heads in a row on one side of it and four smaller heads in a row on the other side, every head with a black moustache and a small golden crown, two arms, '
          'gold armour, a purple shawl and a dark blue dhoti')
VISHNU = ('Lord Vishnu, a graceful young god with sky blue skin, four arms holding a golden mace, a white conch, a golden discus and a pink lotus, a tall golden crown with a peacock feather jewel, '
          'a yellow silk dhoti, a flower garland, gold anklets and a gentle smile')
GATE = 'a grand carved cream and gold palace gateway with a stone doorstep'
RIVER = 'a sunny sandy river bank with a small brick fire altar, marigold garlands on bamboo poles and green trees'

# name, first card (1-based), headline, picture prompt, motion prompt
S = [
 ('s01_ravana', 1, 'ONE TOE', f'{RAVANA}. He strides alone and proud towards us on a green hill path, chest out, a sword in his hand, a carved cream and gold palace gateway far behind him. Full figure, low angle, morning sky.',
  'The ten-headed king strides forward proudly with heavy steps, his shawl swinging, his faces grinning, a little dust puffing under his feet. Bright steady daylight from start to end. The camera moves backwards at his pace, so he stays the same size in the middle of the frame.'),
 ('s02_guard', 2, 'ONE TOE', 'Ground level close view of only the lower legs and bare feet of a palace guard: sky blue skin, gold anklets, the hem of a yellow silk dhoti, standing calmly on a carved cream stone doorstep. The big round golden head of a mace rests on the stone beside his foot. The picture shows nothing above the knees. A sunny courtyard and green hills behind.',
  'The guard stands completely still and calm, his feet firmly on the doorstep, his hand resting on the mace. The folds of his yellow dhoti stir softly in the breeze, sunlight glints on the golden mace. The camera slowly tilts down towards his bare feet. His head never comes into the picture.'),
 ('s03_toe', 3, 'ONE TOE', f'Side view at ground level of one large bare foot with sky blue skin, a gold anklet and the hem of a yellow dhoti standing on a cream stone doorstep in the foreground, its big toe flicked upward. High in the bright blue sky far away, {RAVANA}, shown small, is thrown backwards, tumbling over green hills with arms and legs flailing and shocked faces, a curved dust trail behind him.',
  'The ten-headed king flies away backwards through the sky, tumbling and quickly shrinking into a tiny dot beyond the hills. The big blue foot stays in place and calmly lowers its big toe back onto the stone. Static camera.'),
 ('s04_who', 4, 'ONE TOE', 'View from behind and low, from inside a shady carved stone archway: the back of a palace guard from the waist down only, a yellow silk dhoti, sky blue legs, gold anklets, bare feet on the doorstep, one sky blue hand resting on top of the handle of a big golden mace standing on the stone. Beyond him sunny green hills, a road and a bright blue sky with a thin curved dust trail. The picture shows nothing above his waist, no head.',
  'The guard stands perfectly still, his yellow dhoti and shawl stirring in the breeze, one hand resting on his mace, his long shadow on the ground. Static camera, his head never comes into the picture.'),
 ('s05_yagya', 5, 'EARLIER', f'Wide view of {RIVER}. {BALI} sits cross-legged on a low wooden seat beside the fire altar, with three white-robed priests around the fire pouring ghee, thin smoke rising into the golden morning sky.',
  'The altar fire flickers, thin smoke rises, the priests pour ghee into the fire with wooden ladles, the king nods, the river glitters. The camera glides slowly forward.'),
 ('s06_arrives', 6, 'EARLIER', f'{BOY} walks alone towards us along {RIVER}, smiling, one foot stepping forward. His left fist grips the wooden pole of an open green palm-leaf umbrella held above his head. His right hand carries a small brass waterpot by its handle. Small footprints behind him in the sand.',
  'The small boy walks towards the camera with light steps, his umbrella bobbing, his waterpot swinging, smiling. The camera moves slowly backwards in front of him.'),
 ('s07_three', 7, 'EARLIER', f'Medium close-up of {BOY} on {RIVER}, looking up with a sweet clever smile. One open hand is raised beside his face showing the number three: index finger, middle finger and ring finger straight up and apart, thumb folding down the little finger. His other hand holds a green palm-leaf umbrella on his shoulder.',
  'The boy tilts his head playfully, blinks, his smile grows wider and his eyebrows lift, while he bobs his raised hand twice, keeping the same three fingers up. The small altar fire flickers and the river ripples. The air is clear and empty. Locked static camera, the boy stays in the middle of the frame.'),
 ('s08_laugh', 8, 'EARLIER', f'{BALI} laughs warmly with his head tilted back and sweeps one arm wide towards the river and a green island on the horizon. In front of him {BOY} looks up at him. {RIVER}. The king is much bigger than the boy.',
  'The big king throws his head back and laughs warmly, his shoulders and belly shaking, then opens his arm wide in a generous gesture. The small boy beside him looks up at him, blinks and smiles calmly. The fire flickers. Locked static camera, both the king and the boy stay in the middle of the frame the whole time.'),
 ('s09_reply', 10, 'EARLIER', f'Over the shoulder of {BALI}, whose red shawl and crown are seen from behind at the edge of the picture, {BOY} stands calm and wise, one hand on his chest, speaking gently, looking up at the king. {RIVER}.',
  'The small boy stands calm, smiles wisely with closed lips, shakes his head a little and lays his hand on his chest. The king listens without moving. The river ripples and the small altar fire flickers. The air is clear. Very slow push in, the boy stays in the middle of the frame.'),
 ('s10_guru', 12, 'THE WARNING', f'Close-up of {GURU}, his eyes opening wide in sudden recognition, one hand clutching his prayer beads, the altar smoke behind him, bright morning light.',
  'The old guru narrows his eyes, then they open wide with shock, his eyebrows shoot up and he leans forward, gripping his beads, lips closed. Slow push in on his face, he stays in the middle of the frame.'),
 ('s11_warn', 13, 'THE WARNING', f'{GURU} leans close to the ear of {BALI}, hiding his own mouth behind one hand, whispering urgently, and points with the other hand at {BOY}, who stands a few steps away smiling. Behind the boy rises a tall, faint, see-through golden light figure of Lord Vishnu with a crown and four arms. {RIVER}.',
  "The old guru keeps whispering urgently into the king's ear behind his raised hand, his beard moving. The king stands still beside him, his eyes widen and glance down at the boy. The boy stands still, blinks and smiles. The golden light figure behind them shimmers softly. Everyone stays in place, nobody walks. Locked static camera."),
 ('s12_promise', 15, 'THE WARNING', f'{BALI}, calm and smiling, pours a stream of clear water from a golden waterpot into the cupped hands of {BOY}. {RIVER}. Warm golden light.',
  "The king stands still and tilts the golden pot, clear water streams down into the small boy's hands and sparkles in the sunlight. The king nods with a calm smile, the boy blinks and smiles up at him. Locked static camera, both the king and the boy stay fully in view the whole time."),
 ('s13_grow', 16, 'TWO STEPS', f'{BOY}, now grown as tall as the trees, rises over {RIVER}, a soft golden glow around his body, his palm-leaf umbrella fallen on the sand. Tiny priests and {BALI} far below stare up with open mouths and raised hands. Low angle.',
  'The boy turns into a giant: his whole body quickly gets bigger and bigger, his legs, chest and head all growing larger, until his smiling head rises above the treetops and he towers over the scene. The king beside him stays small, leans back and looks up with raised hands. Clear blue sky. Locked static camera.'),
 ('s14_giant', 17, 'TWO STEPS', f'A wide landscape at the bottom with tiny green mountains, a thin winding river and tiny villages. Behind the mountains stands one single colossal giant: {BOY}. The mountain peaks reach only up to his knees, long white clouds drift across his waist and chest, his gently smiling face is near the top of the picture in the bright blue sky. Tiny white birds around his shoulders. Immense scale.',
  'The colossal boy stands behind the mountains and slowly looks down, blinks and smiles. The long white clouds drift slowly past his waist, tiny white birds circle his shoulders. The camera slowly moves upward.'),
 ('s15_earth', 18, 'TWO STEPS', 'Aerial view of a wide landscape with tiny green mountains, a winding river, tiny villages and a blue sea at the horizon. From the top of the picture one gigantic human leg in a plain saffron orange dhoti comes down, its huge bare light brown foot with five toes about to step on the land, bigger than the mountains, its shadow falling over the hills. Thin white clouds drift around the ankle. Bright morning light.',
  'The gigantic foot presses down firmly on the hill, the hill sinks a little, a ring of soft dust spreads out from under the foot, trees bend, clouds drift by. Static camera.'),
 ('s16_heaven', 19, 'TWO STEPS', 'High above the clouds: one gigantic bare foot with light brown skin and the edge of a saffron dhoti steps past the glowing golden sun and floating golden palaces of heaven, tiny surprised gods with crowns looking up from the balconies, pink and pale blue sky.',
  'The gigantic foot comes slowly down in front of the glowing sun, settles gently on the clouds and soft cloud puffs roll outward around it. The two tiny gods stay standing on their balconies and look up in amazement. The palaces do not move. Locked static camera.'),
 ('s17_ask', 20, 'TWO STEPS', f'The enormous round face of {BOY} fills the whole upper two thirds of the picture, leaning down out of white clouds, looking down with a kind smile and raised eyebrows. At the very bottom, tiny as a toy, {BALI} stands alone on a wide sandy river bank, seen from behind, looking up at the enormous face. Immense difference in size.',
  'The gigantic face bends slowly lower between the clouds, blinks and smiles gently with raised eyebrows, waiting for an answer. The tiny king below looks up, his red shawl blowing. Static camera.'),
 ('s18_empty', 21, 'THE THIRD STEP', f'{BALI} looks down at his two open empty hands, thoughtful and quiet, on an empty sandy river bank, soft warm light. Medium shot.',
  'The king slowly turns over his empty hands, looks at them, breathes out and slowly lifts his eyes with a calm, decided look. The camera slowly pushes in.'),
 ('s19_bow', 22, 'THE THIRD STEP', f'Side view: {BARE_BALI} kneels on the sand of a river bank, his bare head bowed low, palms joined, eyes closed, peaceful. On the sand in front of him stands one tall golden crown with a green jewel. Warm golden light pours down from the sky above onto his bowed bare head.',
  'The king bows his head lower with joined palms, eyes closed, peaceful. The golden light from above grows warmer and brighter around him, his shawl stirring. The camera slowly circles closer.'),
 ('s20_crown', 24, 'THE GUARD', 'Still life: one tall golden crown with a green jewel lies on the sand of a wide empty sunny river bank, large in the foreground, long soft shadow, a few marigold petals around it. Behind it a small brick altar with thin smoke, the calm river and green trees. Nobody is there.',
  'Everything is quiet and still, sunlight slowly glints across the golden crown, the river ripples and glitters behind it, thin smoke rises from the altar. The air is clear. The camera slowly pulls back.'),
 ('s21_sutal', 25, 'THE GUARD', f'Back view: {BARE_BALI} and an Indian lady in a green sari and gold jewellery walk side by side through a tall carved gate into a shining beautiful city of cream and gold palaces, gardens, fountains and lotus ponds, looking up in wonder. Bright soft daylight.',
  'The king and queen walk forward into the shining city, turning their heads in wonder, fountains splashing, water glittering. The camera follows slowly behind them.'),
 ('s22_reveal', 26, 'THE GUARD', f'Lord Vishnu stands guard on the stone doorstep in the sunlit arch of {GATE}, front view, full figure: a graceful young god with sky blue skin and four arms, a tall golden crown with a peacock feather, long black hair, a white flower garland, a yellow silk dhoti, gold anklets, bare feet, a gentle smile. One lower hand rests on the end of the upright handle of a big mace, whose round golden head stands on the stone beside his foot. The raised upper hands hold a white conch and a golden discus, the other lower hand holds a pink lotus.',
  'The blue god stands calm on the doorstep, blinks gently and smiles, his flower garland and yellow dhoti stir in the breeze, warm sunlight brightens across him. Slow push in towards his face, he stays in the middle of the frame.'),
 ('s23_face', 28, 'NOT ONE STEP', f'Close-up portrait of {VISHNU}, calm loving eyes, gentle smile, sunlit cream and gold arch behind him, a soft golden glow around his crown.',
  'A calm close-up portrait. The blue god holds his head completely still and looks at us, blinks once slowly and his gentle smile grows a little. Only his eyelids and mouth move. Soft golden light glows behind his crown. Locked static camera.'),
 ('s24_feet', 29, 'NOT ONE STEP', 'Close view of a stone palace doorstep in warm sunlight: two bare feet with sky blue skin, gold anklets and the edge of a yellow silk dhoti stand still and firm, the round golden head of a mace beside them. The picture shows nothing above the knees. A line of small child footprints in the sand leads up to the doorstep and ends there.',
  'The feet stay completely still on the doorstep, the hem of the yellow dhoti stirs softly in the breeze. The small footprints in the sand stay clearly visible in front of the doorstep, warm sunlight slowly brightens over them. The air is clear. Locked static camera, no zoom.'),
]

# Hinglish subtitle with **highlight**, and the same words as spoken
CARDS = [
 ('Raavan ek baar **Raja Bali** ko jeetne pahuncha tha.', 'रावण एक बार राजा बलि को जीतने पहुँचा था'),
 ('Par unke pehredaar ne use sirf', 'पर उनके पहरेदार ने उसे सिर्फ़'),
 ('pair ke **angoothe** se door phenk diya.', 'पैर के अंगूठे से दूर फेंक दिया'),
 ('Aakhir woh **pehredaar** kaun tha?', 'आख़िर वो पहरेदार कौन था'),
 ('Kahani Bali ke **yagya** se shuru hui thi.', 'कहानी बलि के यज्ञ से शुरू हुई थी'),
 ('Wahan ek chhota sa **brahmachari** aaya', 'वहाँ एक छोटा सा ब्रह्मचारी आया'),
 ('aur usne bas **teen kadam** zameen maangi.', 'और उसने बस तीन कदम ज़मीन माँगी'),
 ('Bali hans kar bole, “**Itna kam** kyun?', 'बलि हँसकर बोले इतना कम क्यों'),
 ('Main tumhe **poora dweep** de sakta hoon.”', 'मैं तुम्हें पूरा द्वीप दे सकता हूँ'),
 ('Ladke ne kaha, “Jo **teen kadam** mein khush nahi hai,', 'लड़के ने कहा जो तीन कदम में ख़ुश नहीं है'),
 ('woh poore dweep se bhi **khush nahi** hoga.”', 'वो पूरे द्वीप से भी ख़ुश नहीं होगा'),
 ('Guru **Shukracharya** use pehchaan gaye.', 'गुरु शुक्राचार्य उसे पहचान गए'),
 ('Unhone Bali se kaha, “Ye **Vishnu** hain,', 'उन्होंने बलि से कहा ये विष्णु हैं'),
 ('tumse **sab kuch** le lenge.”', 'तुमसे सब कुछ ले लेंगे'),
 ('Par Bali bole, “Main **vachan** de chuka hoon.”', 'पर बलि बोले मैं वचन दे चुका हूँ'),
 ('Phir woh ladka **badhne** laga,', 'फिर वो लड़का बढ़ने लगा'),
 ('aur **aasman** se bhi bada ho gaya.', 'और आसमान से भी बड़ा हो गया'),
 ('**Pehle kadam** mein usne poori dharti naap li,', 'पहले कदम में उसने पूरी धरती नाप ली'),
 ('aur doosre mein **swarg**.', 'और दूसरे में स्वर्ग'),
 ('Phir usne poocha, “Ab **teesra kadam** kahaan rakhoon?”', 'फिर उसने पूछा अब तीसरा कदम कहाँ रखूँ'),
 ('Bali ke paas dene ko **kuch nahi** bacha tha.', 'बलि के पास देने को कुछ नहीं बचा था'),
 ('Isliye unhone apna **sir** jhuka diya,', 'इसलिए उन्होंने अपना सिर झुका दिया'),
 ('aur kaha, “Ise mere **sir par** rakh dijiye.”', 'और कहा इसे मेरे सिर पर रख दीजिए'),
 ('Vishnu ne Bali se **sab kuch** le liya tha.', 'विष्णु ने बलि से सब कुछ ले लिया था'),
 ('Par badle mein unhone Bali ko **Sutal lok** diya,', 'पर बदले में उन्होंने बलि को सुतल लोक दिया'),
 ('aur khud **gada** lekar', 'और ख़ुद गदा लेकर'),
 ('unke **darwaze** par khade ho gaye.', 'उनके दरवाज़े पर खड़े हो गए'),
 ('Jinhone **do kadam** mein poora brahmand naap liya tha,', 'जिन्होंने दो कदम में पूरा ब्रह्मांड नाप लिया था'),
 ('woh us darwaze se', 'वो उस दरवाज़े से'),
 ('**ek kadam** bhi nahi hatte hain.', 'एक कदम भी नहीं हटते हैं'),
]
LEAD, HOLD = 0.4, 2.0   # seconds before the voice starts and after it ends

def timed():
    """[(name, start, end, headline, picture, motion)], [(start, end, subtitle)], total length; seconds in the finished video."""
    t = json.load(open(P / 'timing.json')); st = [c[0] + LEAD for c in t['cards']]
    total = t['duration'] + LEAD + HOLD
    cut = [0.0] + [st[s[1] - 1] - .08 for s in S[1:]] + [total]
    shots = [(s[0], cut[i], cut[i + 1]) + s[2:] for i, s in enumerate(S)]
    ends = [min(max(c[1] + LEAD + .6, a + 1.0), b - .02) for c, a, b in zip(t['cards'], st, st[1:] + [total])]
    return shots, [(a, e, c[0]) for a, e, c in zip(st, ends, CARDS)], total

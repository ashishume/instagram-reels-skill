"""Image list for Gandhari Ka Shraap.

Every image is generated with Codex through the Lemo-Opuscar helper:
  python3 images.py list            # print names
  python3 images.py gen NAME [NAME…] # generate those images into raw/
Plates are 2:3 portrait backgrounds with no people. Cut-outs are single
figures or props on flat magenta (#FF00FF) so they can be keyed out.
"""
import subprocess, sys, pathlib, os

LIB = os.path.expanduser("~/lemo-opuscar")
HERE = pathlib.Path(__file__).resolve().parent
RAW = HERE / "raw"

STYLE = ("Indian miniature painting in the 18th-century Pahari (Kangra) manner: flat opaque mineral pigments, "
         "fine confident dark outlines, delicate white highlights, small burnished gold-leaf accents on jewellery, "
         "crowns and textile borders, a light warm ivory and soft pastel palette, graceful figures with long almond "
         "eyes, richly detailed textiles. Bright airy daylight, never dark, never night. Clean, polished, consistent "
         "anatomy. No text, no letters, no signature, no watermark, no painted border or frame.")

CUT = ("Exactly as described, nothing else. Whole figure visible with a margin on every side, centred, on a perfectly "
       "flat solid pure magenta (#FF00FF) background: no ground, no cast shadow, no scenery, no other objects. Hands "
       "have five fingers, every limb complete and attached.")

PLATE = ("A background plate for animation: an empty scene with NO people and no animals unless stated, composed for a "
         "tall vertical frame, with clear foreground, middle ground and far distance.")

KRISHNA = ("Lord Krishna as a graceful young adult man (not a child): deep dark-blue shyam skin like a rain cloud, "
           "blue-black, never light blue or purple; bright yellow silk pitambar dhoti and a yellow uttariya scarf; a "
           "golden crown (mukut) with ONE peacock feather standing at its front; a long Vaijayanti garland of fresh "
           "forest flowers and tulsi leaves hanging to the knees; the red Kaustubha jewel on the chest and a small "
           "Srivatsa mark; gold fish-shaped (makara) earrings; armlets, bangles and anklets; a bamboo flute tucked into "
           "his waist sash; a Vaishnava U-shaped tilak on the forehead; long black curls; exactly TWO arms; serene "
           "face with a faint gentle smile.")

GANDHARI = ("Queen Gandhari, a dignified elderly woman of about sixty: grey hair in a simple low knot; a band of dark "
            "cloth tied over her eyes as a blindfold, always covering both eyes; a muted deep-maroon and ochre royal "
            "sari with a plain gold border, its end over her head; almost no jewellery (she is in mourning); upright, "
            "stern bearing.")

ARJUNA_OLD = ("Arjuna aged about seventy: grey at the temples, lines on the face, short grey beard, a simple gold crown, "
              "a warrior's dusty white and saffron clothes, a quiver of arrows on his back and the great Gandiva bow.")

JARA = ("Jara, a forest hunter: dark brown skin, lean, bare chest, a short ochre loincloth, hair tied up in a knot with "
        "a band, bare feet, a simple bamboo bow and a quiver of reed arrows; an ordinary man, not a villain.")

VYASA = ("Sage Vyasa (Krishna Dvaipayana): dark skin, long white beard, white matted jata piled high, rudraksha beads, "
         "a saffron cloth, seated on a deerskin, a kamandalu water pot beside him; wise, gentle face.")

BALARAMA = ("Balarama, Krishna's elder brother: fair conch-white skin (never blue), blue silk garments, a gold crown, a "
            "plough (hala) beside him, a single earring, broad and strong, eyes closed in meditation.")

# name: (aspect, prompt, refs)
IMAGES = {
 # ---- model sheets (references for every later image of the same person) ----
 "sheet_krishna": ("3:2", f"{STYLE} A character model sheet of one person shown three times side by side on a plain light ivory background: front view, three-quarter view, side profile, full body, standing. {KRISHNA}", []),
 "sheet_gandhari": ("3:2", f"{STYLE} A character model sheet of one person shown three times side by side on a plain light ivory background: front view, three-quarter view, side profile, full body, standing. {GANDHARI}", []),

 # ---- background plates ----
 "plate_forest": ("2:3", f"{STYLE} {PLATE} A quiet forest clearing in golden late-afternoon light: a great peepal tree with heart-shaped leaves and big roots at the centre, ferns and wild grass, shafts of light through dust, distant trees fading into pale haze.", []),
 "plate_kurukshetra": ("2:3", f"{STYLE} {PLATE} The battlefield of Kurukshetra the evening after the war, warm hazy ochre light: a flat dusty plain, broken chariot wheels, fallen banners, spent arrows standing in the earth, faint smoke from distant funeral pyres on the horizon, a pale amber sky. No bodies, no blood.", []),
 "plate_dwarka": ("2:3", f"{STYLE} {PLATE} The golden city of Dwarka seen from above the sea: white and gold palaces with domes and flags on an island, ramparts, gardens, a harbour with small boats, a calm turquoise sea, bright morning sky with soft clouds.", []),
 "plate_gate": ("2:3", f"{STYLE} {PLATE} A grand carved gateway of Dwarka opening onto a sunny paved street with white palaces and flowering trees, the sea glimpsed beyond.", []),
 "plate_hall": ("2:3", f"{STYLE} {PLATE} A royal palace hall in Dwarka: carved stone pillars, silk curtains, brass oil lamps, a raised throne at the back, a polished floor in the foreground, soft morning light.", []),
 "plate_shore": ("2:3", f"{STYLE} {PLATE} The sandy sea shore near Dwarka: low rocks, gentle waves washing in, wet sand in the foreground, the white city small on the far horizon, bright sky.", []),
 "plate_balcony": ("2:3", f"{STYLE} {PLATE} A palace balcony in Dwarka with a carved stone railing in the foreground, looking over domes towards the sea under a dusty, hazy, uneasy pale-ochre sky with crows circling far away. Still light, not dark.", []),
 "plate_prabhasa": ("2:3", f"{STYLE} {PLATE} A joyful festival camp on the Prabhasa sea shore BEFORE anything happened: bright striped canopies and tents standing upright, many marigold festoons strung between poles, lit brass lamps on stands, carpets and bolsters, upright low tables laden with clay wine pots, fruit and cups, everything tidy and celebratory, the sea and a warm evening sky behind. No weapons, nothing overturned or broken, no people.", []),
 "plate_prabhasa_after": ("2:3", f"{STYLE} {PLATE} The same Prabhasa sea shore afterwards: empty and quiet, an overturned table, broken tall reeds, a few dropped swords and iron clubs on the sand, one torn festoon, calm sea and a pale sky. No people, no bodies, no blood.", []),
 "plate_sky": ("2:3", f"{STYLE} {PLATE} A radiant pale-gold heavenly sky: scalloped clouds parting in the centre to reveal soft golden light, flower petals drifting down, the tops of forest trees at the very bottom.", []),
 "plate_road": ("2:3", f"{STYLE} {PLATE} A long dusty coastal road winding away from Dwarka, the white city in the distance by the sea, dry grass and a few trees beside the road, wide bright sky.", []),
 "plate_flood": ("2:3", f"{STYLE} {PLATE} The sea swallowing the city of Dwarka: great curling stylised waves rising over white and gold palaces, domes and towers half under the water, spray, a pale stormy but light sky. No people.", []),
 "plate_ashram": ("2:3", f"{STYLE} {PLATE} A sage's hermitage at dusk in soft amber light: a thatched hut, a great banyan tree, a small sacred fire with rising smoke, a quiet river, deer grazing far away.", []),
 "plate_sea_end": ("2:3", f"{STYLE} {PLATE} A calm, still, pale-blue sea at dawn where a city once stood, only the faint tip of one golden dome just under the clear water, soft pink and gold sky, gentle ripples, peaceful.", []),

 # ---- cut-outs: Krishna (use the model sheet as reference) ----
 "k_seated": ("2:3", f"{STYLE} {CUT} {KRISHNA} He sits on the ground in a relaxed posture, his left foot resting on his right thigh so the lotus-red sole faces outward, one hand on his knee, eyes half closed in peace. Same person as the reference sheet.", ["sheet_krishna"]),
 "k_folded": ("2:3", f"{STYLE} {CUT} {KRISHNA} Standing in three-quarter view, palms joined at his chest in a respectful namaste, head slightly bowed, faint smile. Same person as the reference sheet.", ["sheet_krishna"]),
 "k_bust": ("2:3", f"{STYLE} {CUT} {KRISHNA} A close portrait from the chest up, three-quarter view, calm eyes and a faint gentle smile, the peacock feather on the crown clearly visible. Same person as the reference sheet.", ["sheet_krishna"]),
 "k_back": ("2:3", f"{STYLE} {CUT} {KRISHNA} Standing seen from behind and slightly to the side, looking up at the sky, thoughtful. Same person as the reference sheet.", ["sheet_krishna"]),
 "k_reeds": ("2:3", f"{STYLE} {CUT} {KRISHNA} Standing in profile with a stern face, pulling up a fistful of tall green eraka reeds from the ground with one hand; the reeds are turning into a dark iron club at the top. Same person as the reference sheet.", ["sheet_krishna"]),
 "k_bless": ("2:3", f"{STYLE} {CUT} {KRISHNA} Seated on the ground, leaning forward with his right hand gently stretched out and down in blessing, a compassionate faint smile. Same person as the reference sheet.", ["sheet_krishna"]),
 "k_vision": ("2:3", f"{STYLE} {CUT} {KRISHNA} A divine vision: the same Krishna seated, radiant, with four arms holding a conch, a discus, a mace and a lotus, a golden halo behind his head. Same person as the reference sheet.", ["sheet_krishna"]),

 # ---- cut-outs: Gandhari ----
 "g_walk": ("2:3", f"{STYLE} {CUT} {GANDHARI} She walks slowly in profile, one hand stretched forward, while a young Kuru lady in a pale sari guides her by the arm. Same Gandhari as the reference sheet.", ["sheet_gandhari"]),
 "g_curse": ("2:3", f"{STYLE} {CUT} {GANDHARI} Standing in three-quarter view, one arm raised and pointing forward as she curses, the end of her sari and the ends of the blindfold blown back by wind, face full of grief and cold anger. Same Gandhari as the reference sheet.", ["sheet_gandhari"]),
 "g_face": ("2:3", f"{STYLE} {CUT} {GANDHARI} A close portrait in profile from the shoulders up, the blindfold over her eyes, grief on her face, grey hair, sari over her head. Same Gandhari as the reference sheet.", ["sheet_gandhari"]),

 # ---- cut-outs: others ----
 "pandavas": ("3:2", f"{STYLE} {CUT} The five Pandava brothers standing together after the war in dusty armour, heads lowered: Yudhishthira with a spear, broad Bhima with a mace, Arjuna (young, black hair) with a great bow, and the twins Nakula and Sahadeva with swords.", []),
 "sages": ("3:2", f"{STYLE} {CUT} Three sages walking in a line: Vishvamitra, a tall royal sage with a long white beard and saffron cloth; Kanva, an older forest sage with white matted hair and a deerskin; Narada, a younger sage without a beard, a tuft of hair, carrying a veena on his shoulder.", []),
 "sage_curse": ("2:3", f"{STYLE} {CUT} Sage Vishvamitra, tall, long white beard, saffron cloth, rudraksha, standing with one hand raised high pronouncing a curse, stern grave face.", []),
 "youths_samba": ("3:2", f"{STYLE} {CUT} Three laughing young Yadava princes in bright dhotis and turbans presenting a handsome young prince, Samba, disguised as a woman in a pink sari and veil with a cloth bundle under the sari to look pregnant; playful mischief, nothing crude.", []),
 "ugrasena": ("3:2", f"{STYLE} {CUT} Old King Ugrasena with a white beard, a simple gold crown and a staff, pointing as two servants grind a dark iron club to powder on a flat stone.", []),
 "musala": ("1:1", f"{STYLE} {CUT} A heavy dark iron pestle-club (musala), thick at both ends, lying diagonally, with a soft metallic sheen.", []),
 "drummer": ("2:3", f"{STYLE} {CUT} A town crier walking and beating a dhol drum hung from his shoulder, white turban, mouth open announcing.", []),
 "reeds": ("2:3", f"{STYLE} {CUT} A dense clump of tall green eraka reeds and grass with feathery tops, growing from a small mound of sand.", []),
 "feast": ("3:2", f"{STYLE} {CUT} A group of Yadava men in festive clothes sitting and lounging on cushions, drinking from clay cups and laughing.", []),
 "satyaki": ("2:3", f"{STYLE} {CUT} Satyaki, a Yadava warrior with a sharp face and a red-brown angavastra, a sword at his waist, standing and pointing accusingly with a clay cup in his other hand, drunk and taunting.", []),
 "kritavarma": ("2:3", f"{STYLE} {CUT} Kritavarma, an older proud Yadava warrior in dark green cloth with a sword, turning his head with an angry look.", []),
 "fight": ("3:2", f"{STYLE} {CUT} Stylised dark silhouettes of many warriors clashing with clubs and reeds in a cloud of dust, seen from a distance, no blood, no faces.", []),
 "balarama": ("2:3", f"{STYLE} {CUT} {BALARAMA} He sits cross-legged in meditation.", []),
 "shesha": ("2:3", f"{STYLE} {CUT} The great white serpent Shesha rising upward, a long luminous white body and a spread hood of many heads, gentle and divine.", []),
 "jara_bow": ("3:2", f"{STYLE} {CUT} {JARA} Crouching low in profile, drawing his bow and aiming an arrow to the right.", []),
 "jara_kneel": ("2:3", f"{STYLE} {CUT} {JARA} Kneeling and bowing low, his forehead nearly touching the ground, hands joined, frightened and full of remorse, his bow dropped beside him.", []),
 "daruka": ("2:3", f"{STYLE} {CUT} Daruka, Krishna's charioteer, in a turban and simple tunic with a whip, running urgently.", []),
 "caravan": ("3:2", f"{STYLE} {CUT} {ARJUNA_OLD} He walks in front leading a line of women in saris, children and an old man, with a bullock cart, leaving the city.", []),
 "arjuna_bow": ("2:3", f"{STYLE} {CUT} {ARJUNA_OLD} Straining with all his strength to string the great Gandiva bow, which bends and slips in his hands, face full of distress.", []),
 "robbers": ("3:2", f"{STYLE} {CUT} A band of rough cowherd robbers with sticks and clubs running forward to attack.", []),
 "vyasa": ("2:3", f"{STYLE} {CUT} {VYASA} He sits facing right, one hand raised gently as he speaks.", []),
 "arjuna_sit": ("2:3", f"{STYLE} {CUT} {ARJUNA_OLD} Without the bow, sitting on the ground facing left with hands joined, head bowed in grief.", []),
 "feather": ("1:1", f"{STYLE} {CUT} A single peacock feather lying flat, the eye of the feather bright blue-green and gold.", []),
}


def gen(name):
    aspect, prompt, refs = IMAGES[name]
    RAW.mkdir(exist_ok=True)
    cmd = ["python3", f"{LIB}/core/image/gen_image.py", prompt, "--aspect", aspect, "--out", str(RAW), "--name", name]
    for r in refs:
        hits = sorted(RAW.glob(f"{r}_*.png"))
        if not hits:
            sys.exit(f"missing reference {r}")
        cmd += ["--ref", str(hits[-1])]
    return subprocess.run(cmd).returncode


if __name__ == "__main__":
    if sys.argv[1] == "list":
        print("\n".join(IMAGES))
    else:
        sys.exit(max(gen(n) for n in sys.argv[2:]))

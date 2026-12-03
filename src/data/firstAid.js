// Offline first aid and preparedness guides (English and Filipino).
// Content follows widely used lay-rescuer guidance (Philippine Red Cross / IFRC / AHA). It is a
// quick reference, not a substitute for training or professional care.

export const FIRST_AID = [
  {
    id: 'wounds',
    icon: 'wounds',
    title: { en: 'Treating wounds', fil: 'Paggamot ng sugat' },
    summary: { en: 'Stop bleeding and prevent infection.', fil: 'Pigilan ang pagdurugo at iwasan ang impeksyon.' },
    steps: {
      en: [
        'Call for help if the bleeding is heavy, spurting or will not stop.',
        'Put on gloves if you have them. Cover the wound with clean gauze or cloth.',
        'Press firmly and keep pressing. Do not lift the cloth to look; if blood soaks through, add more cloth on top.',
        'If an arm or leg is hurt and does not look broken, raise it above the level of the heart.',
        'When the bleeding stops, bandage firmly, but not so tight that it cuts off circulation.',
        'For small cuts: rinse with clean running water, pat dry and cover with a clean dressing.',
      ],
      fil: [
        'Humingi ng tulong kung malakas ang pagdurugo, bumubulwak, o hindi tumitigil.',
        'Magsuot ng guwantes kung mayroon. Takpan ang sugat ng malinis na gasa o tela.',
        'Diinan nang mahigpit at ituloy ang pagdiin. Huwag itong angatin para sumilip; kung mabasa ng dugo, patungan pa ng bagong tela.',
        'Kung braso o binti ang sugatan at hindi mukhang bali, itaas ito nang mas mataas kaysa sa puso.',
        'Kapag tumigil na ang pagdurugo, balutin nang mahigpit pero hindi masyadong masikip para hindi maputol ang daloy ng dugo.',
        'Para sa maliliit na hiwa: hugasan ng malinis na umaagos na tubig, patuyuin nang dahan-dahan, at takpan ng malinis na benda.',
      ],
    },
    warn: {
      en: 'Do not pull out an object stuck in a wound; press around it. See a doctor for deep wounds, animal bites, dirty wounds (tetanus risk), or if bleeding has not stopped after 10 minutes of firm pressure.',
      fil: 'Huwag bunutin ang bagay na nakabaon sa sugat; diinan ang paligid nito. Magpatingin sa doktor kung malalim ang sugat, kagat ng hayop, marumi ang sugat (may panganib ng tetano), o kung hindi tumigil ang dugo pagkatapos ng 10 minutong pagdiin.',
    },
  },
  {
    id: 'burns',
    icon: 'burns',
    title: { en: 'Treating burns', fil: 'Paggamot ng paso' },
    summary: { en: 'Cool the burn and protect the skin.', fil: 'Palamigin ang paso at protektahan ang balat.' },
    steps: {
      en: [
        'Move the person away from the heat, flames or chemicals. If clothes are on fire: stop, drop and roll.',
        'Cool the burn under cool running water for at least 10 minutes, up to 20. Do not use ice.',
        'Gently remove rings, watches and tight clothing near the burn before it swells. Do not pull off anything stuck to the skin.',
        'Cover loosely with a clean, non-stick dressing or clean plastic wrap.',
        'If the person is awake, give water to sip, and keep them warm and calm.',
      ],
      fil: [
        'Ilayo ang tao sa init, apoy o kemikal. Kung nagliliyab ang damit: tumigil, dumapa at gumulong (stop, drop and roll).',
        'Buhusan ng malamig na umaagos na tubig ang paso nang hindi bababa sa 10 minuto, hanggang 20. Huwag gumamit ng yelo.',
        'Dahan-dahang tanggalin ang singsing, relo at masisikip na damit malapit sa paso bago ito mamaga. Huwag hilahin ang anumang nakadikit sa balat.',
        'Takpan nang maluwag ng malinis at hindi dumidikit na benda, o ng malinis na plastic wrap.',
        'Kung gising ang tao, painumin ng kaunting tubig, at panatilihin siyang mainit at kalmado.',
      ],
    },
    warn: {
      en: 'Do not apply ice, butter, oil or toothpaste, and do not pop blisters. Get emergency help for burns larger than the person’s palm; burns on the face, hands, feet, genitals or joints; deep white or charred burns; and electrical or chemical burns.',
      fil: 'Huwag lagyan ng yelo, mantikilya, mantika o toothpaste, at huwag pumutok ng paltos. Humingi ng agarang tulong medikal kung mas malaki sa palad ng tao ang paso; nasa mukha, kamay, paa, ari o kasukasuan; malalim (puti o nangingitim); o dulot ng kuryente o kemikal.',
    },
  },
  {
    id: 'cpr',
    icon: 'cpr',
    title: { en: 'Performing CPR', fil: 'Pagsasagawa ng CPR' },
    summary: { en: 'For a person who is not responding and not breathing normally.', fil: 'Para sa taong hindi tumutugon at hindi normal ang paghinga.' },
    steps: {
      en: [
        'Check that the scene is safe. Tap the person’s shoulders and shout, “Are you OK?”',
        'If there is no response and no normal breathing (only gasping), shout for help. Send someone to call 911 or the UP Health Service ER (loc. 111) and to bring an AED if there is one nearby.',
        'Lay the person on their back on a firm surface and kneel beside them.',
        'Put the heel of one hand on the centre of the chest, the other hand on top, arms straight.',
        'Push hard and fast: at least 5 cm (2 inches) deep, 100 to 120 pushes a minute, about two pushes every second. Let the chest rise fully between pushes.',
        'If you are trained, give 2 rescue breaths after every 30 pushes. If not, keep pushing without stopping (hands-only CPR).',
        'When an AED arrives, switch it on and follow its voice prompts. Do not stop until help takes over, the person starts breathing normally, or you cannot continue.',
      ],
      fil: [
        'Tiyaking ligtas ang paligid. Tapikin ang balikat ng tao at sumigaw ng, “Okay ka lang ba?”',
        'Kung walang tugon at hindi normal ang paghinga (hingal lang), sumigaw ng tulong. Utusan ang isang tao na tumawag sa 911 o sa ER ng UP Health Service (loc. 111) at kumuha ng AED kung mayroon sa malapit.',
        'Ihiga ang tao nang patihaya sa matigas na ibabaw at lumuhod sa tabi niya.',
        'Ilagay ang ibabang bahagi ng palad sa gitna ng dibdib, ang isa pang kamay sa ibabaw nito, at ituwid ang mga braso.',
        'Dumiin nang malakas at mabilis: hindi bababa sa 5 cm (2 pulgada) ang lalim, 100 hanggang 120 diin kada minuto, mga dalawang diin bawat segundo. Hayaang bumalik nang buo ang dibdib sa pagitan ng mga diin.',
        'Kung may training ka, magbigay ng 2 hininga pagkatapos ng bawat 30 diin. Kung wala, ituloy lang ang pagdiin nang hindi humihinto (hands-only CPR).',
        'Kapag dumating ang AED, buksan ito at sundin ang mga voice prompt. Huwag huminto hanggang may pumalit na tulong, humihinga na nang normal ang tao, o hindi mo na kaya.',
      ],
    },
    warn: {
      en: 'For children, push about one-third of the depth of the chest with one or two hands; for babies, use two fingers. Do not stop to check for a pulse. CPR can cause rib injuries; that is expected and is not a reason to stop.',
      fil: 'Para sa mga bata, diinan nang humigit-kumulang isang-katlo ng lalim ng dibdib gamit ang isa o dalawang kamay; para sa sanggol, dalawang daliri. Huwag huminto para kapain ang pulso. Maaaring magkaroon ng pinsala sa tadyang; inaasahan iyon at hindi dahilan para huminto.',
    },
  },
  {
    id: 'choking',
    icon: 'choking',
    title: { en: 'Choking', fil: 'Nabibilaukan' },
    summary: { en: 'For an awake adult or child who cannot cough, speak or breathe.', fil: 'Para sa gising na nasa hustong gulang o bata na hindi makaubo, makapagsalita o makahinga.' },
    steps: {
      en: [
        'Ask, “Are you choking?” If the person cannot cough, speak or breathe, act at once and have someone call 911.',
        'Lean the person forward and give up to 5 firm back blows between the shoulder blades with the heel of your hand.',
        'If the object is still stuck, stand behind them and give up to 5 abdominal thrusts: fist just above the belly button, other hand over it, pull sharply inward and upward.',
        'Alternate 5 back blows and 5 abdominal thrusts until the object comes out or the person can breathe.',
        'If the person becomes unresponsive, lay them down, start CPR and call 911 if you have not yet. Look in the mouth before each set of breaths and remove an object only if you can see it.',
      ],
      fil: [
        'Itanong, “Nabibilaukan ka ba?” Kung hindi makaubo, makapagsalita o makahinga ang tao, kumilos agad at magpatawag ng 911.',
        'Isandal pasulong ang tao at bigyan ng hanggang 5 malakas na palo sa likod, sa pagitan ng mga talim ng balikat, gamit ang ibabang bahagi ng palad.',
        'Kung nakabara pa rin, tumayo sa likod niya at magbigay ng hanggang 5 abdominal thrust: kamao sa itaas lang ng pusod, hawakan ng kabilang kamay, hilahin nang matalim papasok at pataas.',
        'Salitan ang 5 palo sa likod at 5 abdominal thrust hanggang lumabas ang nakabara o makahinga na ang tao.',
        'Kung hindi na siya tumutugon, ihiga siya, simulan ang CPR at tumawag sa 911 kung hindi pa. Silipin ang bibig bago ang bawat hininga at alisin lang ang nakabara kung nakikita mo.',
      ],
    },
    warn: {
      en: 'For pregnant or very large people, give chest thrusts instead of abdominal thrusts. For babies under 1 year: lay the baby face-down along your forearm, give 5 back blows, then turn them over and give 5 chest thrusts with two fingers. Never give a baby abdominal thrusts. Anyone who was choking should be checked by a doctor.',
      fil: 'Para sa buntis o napakalaking tao, chest thrust ang gamitin sa halip na abdominal thrust. Para sa sanggol na wala pang 1 taong gulang: ihiga siya nang nakadapa sa braso mo, magbigay ng 5 palo sa likod, saka ibaling at magbigay ng 5 chest thrust gamit ang dalawang daliri. Huwag kailanman gawan ng abdominal thrust ang sanggol. Ipasuri sa doktor ang sinumang nabilaukan.',
    },
  },
];

export const PREPAREDNESS = [
  {
    id: 'earthquake',
    icon: 'earthquake',
    title: { en: 'During an earthquake', fil: 'Sa panahon ng lindol' },
    steps: {
      en: [
        'Drop to your hands and knees, cover your head and neck under a sturdy table, and hold on until the shaking stops.',
        'Stay away from windows, glass, shelves and anything that can fall.',
        'Do not run outside while the ground is shaking.',
        'When it stops, check yourself and others for injuries, then leave by the stairs. Never use the elevator.',
        'Go to your building’s assembly area or the nearest open space on the Evacuation page, away from buildings, trees and power lines.',
        'Expect aftershocks. Do not go back in until the building marshals say it is safe.',
      ],
      fil: [
        'Dumapa sa kamay at tuhod, takpan ang ulo at batok sa ilalim ng matibay na mesa, at kumapit hanggang tumigil ang pagyanig.',
        'Lumayo sa bintana, salamin, istante at anumang maaaring mahulog.',
        'Huwag tumakbo palabas habang umuuga ang lupa.',
        'Kapag tumigil na, tingnan kung may sugat ka at ang iba, saka lumabas sa hagdan. Huwag gumamit ng elevator.',
        'Pumunta sa assembly area ng gusali ninyo o sa pinakamalapit na bukas na lugar sa pahina ng Evacuation, malayo sa gusali, puno at kable ng kuryente.',
        'Asahan ang mga aftershock. Huwag munang bumalik sa loob hangga’t hindi sinasabi ng building marshals na ligtas na.',
      ],
    },
  },
  {
    id: 'typhoon',
    icon: 'typhoon',
    title: { en: 'Typhoon and flooding', fil: 'Bagyo at baha' },
    steps: {
      en: [
        'Follow PAGASA bulletins and official class suspension announcements.',
        'Charge phones and power banks. Keep a go-bag: water, food, flashlight, first aid kit, medicines and copies of important documents.',
        'Stay indoors during strong winds and keep away from windows and flying debris.',
        'Do not walk or drive through floodwater. Even knee-deep moving water can sweep a person away.',
        'After the storm, stay away from fallen trees and dangling power lines, and report them.',
      ],
      fil: [
        'Sundan ang mga bulletin ng PAGASA at opisyal na anunsyo ng suspensyon ng klase.',
        'I-charge ang mga cellphone at power bank. Maghanda ng go-bag: tubig, pagkain, flashlight, first aid kit, gamot at kopya ng mahahalagang dokumento.',
        'Manatili sa loob habang malakas ang hangin at lumayo sa bintana at lumilipad na mga debris.',
        'Huwag lumusong o magmaneho sa baha. Kahit hanggang tuhod na umaagos na tubig ay kayang tangayin ang tao.',
        'Pagkatapos ng bagyo, lumayo sa mga natumbang puno at nakalawit na kable ng kuryente, at i-report ang mga ito.',
      ],
    },
  },
  {
    id: 'fire',
    icon: 'fire',
    title: { en: 'In a fire', fil: 'Kapag may sunog' },
    steps: {
      en: [
        'Shout “Sunog!”, set off the nearest alarm, and call the UPD Fire Station (loc. 115) or 911.',
        'Leave at once by the stairs. Stay low where there is smoke.',
        'Feel a door with the back of your hand before opening it. If it is hot, do not open it.',
        'Never use the elevator.',
        'Go to your assembly area and tell your marshal you are out so they can complete the headcount.',
        'If your clothes catch fire: stop, drop and roll.',
      ],
      fil: [
        'Sumigaw ng “Sunog!”, patunugin ang pinakamalapit na alarma, at tumawag sa UPD Fire Station (loc. 115) o 911.',
        'Lumabas agad sa hagdan. Yumuko kung may usok.',
        'Hawakan ang pinto gamit ang likod ng kamay bago buksan. Kung mainit, huwag buksan.',
        'Huwag kailanman gumamit ng elevator.',
        'Pumunta sa assembly area at ipaalam sa marshal na nakalabas ka na para makumpleto ang bilang.',
        'Kung masunog ang damit mo: tumigil, dumapa at gumulong.',
      ],
    },
  },
];

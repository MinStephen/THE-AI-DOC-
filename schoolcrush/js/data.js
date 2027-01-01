// Every product on the site. To add one: drop a cut-out photo in img/p/, then add a line here
// and put its id in the right list at the bottom.
// n: name, d: description, img: photo, o: options [label, photo (if it has its own)], c: stage colour
const P = {
  // create
  'selfie': {n:'Clip-on selfie light', d:'A small ring of LEDs that clips to your phone. Made for dark rooms and late-night selfies.', img:'selfie'},
  'mic-k9': {n:'K9 body mic', d:'Two tiny clip-on mics and a receiver for your phone, with an adapter in the box.', img:'mic-k9'},
  'mic-f11': {n:'F11-2 wireless mic', d:'Two clip-on mics with furry covers that cut wind noise. One small receiver plugs into your phone.', img:'mic-f11'},
  'ring': {n:'Ring light', d:'Soft, even light for make-up, calls and content, with a holder for your phone.', img:'ring52', o:[['10 inch'],['12 inch'],['RGB colour']]},
  'stick-trio': {n:'Pocket selfie stick', d:'Slim enough for a handbag, with a remote button that clips onto the stick.', img:'stick-trio', o:[['Peach'],['White'],['Black']]},
  'led': {n:'Studio LED panel', d:'A bright panel with four doors to point the light exactly where you want it.', img:'led660', o:[['Pro 300'],['RGB 300'],['660 Pro'],['Pro 800']]},
  'stick-r1s': {n:'R1S folding stick', d:'Folds down small and opens into a selfie stick with a bendable arm.', img:'stick-r1s', o:[['Blue'],['Lilac']]},
  'tripod': {n:'C08 long tripod', d:'A selfie stick and a tripod in one. Opens up to 2.02 metres for full-body shots.', img:'tripod-c08'},
  'sunset': {n:'Sunset lamp', d:'Golden hour on your wall.', img:'sunset'},
  // cool
  'fan-fruit': {n:'Fruit fan', d:'A little carrot or pineapple in the middle and a dock so it can stand on your desk.', img:'fan-orange', o:[['Orange','fan-orange'],['Yellow','fan-yellow']], c:'#FFD9B8'},
  'fan-gold': {n:'Gold-trim fan', d:'The dressed-up one. Shiny gold edges, slim handle and its own desk stand.', img:'fan-green', o:[['Green','fan-green'],['Pink','fan-rosegold'],['Black']], c:'#CFE8D2'},
  'fan-slim': {n:'Slim tower fan', d:'A narrow fan that stands up in its own base. Light enough to hold for a whole lecture.', img:'fan-slim', o:[['Pink'],['White'],['Navy']], c:'#FFD3CE'},
  'fan-cute': {n:'Character fan', d:'Ears, bows and a tiny friend in the middle. Comes with a stand.', img:'fan-kitty', o:[['Pink','fan-kitty'],['Purple','fan-kuromi'],['Blue']], c:'#FFC7DC'},
  'fan-bear': {n:'Baby bear fan', d:'Soft pink and lilac, with bear ears hiding in the centre.', img:'fan-lilac', c:'#E6D3F5'},
  'fan-capy': {n:'Capybara fan', d:'Covered in capybaras, with a sheet of stickers so you can add more.', img:'fan-capy', c:'#F2DFB9'},
  'fan-turbo': {n:'R11 turbo fan', d:'Small, shiny and strong, with a narrow blast of air you can point at your face.', img:'fan-turbo', o:[['Grey'],['Gold']], c:'#E3C2EE'},
  'fan-dock': {n:'Two-tone dock fan', d:'Lifts off its dock when you leave the room, clicks back in when you return.', img:'fan-blue', o:[['Blue','fan-blue'],['Teal','fan-teal']], c:'#BFE3FF'},
  'fan-lontor': {n:'Lontor rechargeable fan', d:'Lontor in a pretty purple, with a long handle and a little stand.', img:'fan-lontor', c:'#E5CBFA'},
  'desk-lamp': {n:'Desk fan with lamp', d:'A fan and a bendable reading lamp on one base. Charges by USB.', img:'desk-lampfan', o:[['Blue'],['Ask for other colours']], c:'#C4EAFF'},
  'desk-fold': {n:'Foldable desk fan', d:'A wide fan that folds flat, so it fits in your bag between classes.', img:'desk-pink', c:'#FFD9D6'},
  // care
  'belt': {n:'Period heat belt', d:'Wraps round your waist and warms up on the days you need it most. Comes in a gift box, so it makes a kind present too.', img:'belt'},
  'comb': {n:'Hot comb', d:'A gold press comb for sleek roots and soft edges, with adjustable heat.', img:'hotcomb'},
  'dryer': {n:'Nova mini hair dryer', d:'1000 watts and a folding handle. Takes up almost no space.', img:'dryer'},
  'straightener': {n:'Sonar hair straightener', d:'Slim plates for a smooth, straight finish from root to tip.', img:'straightener'},
  // kitchen
  'juicer': {n:'Portable juicer', d:'Drop in fruit, press the button and drink from the same cup. Rechargeable, with a small screen on the front.', img:'blender'},
  'crest': {n:'Silver Crest blender', d:'The big one for the kitchen, with an extra jar for dry grinding.', img:'crestbox'}
};
const RAIL = [['selfie',300,'#F3C9FB'],['mic-k9',330,'#DD92ED'],['mic-f11',360,'#FDF5FF'],['ring',390,'#F3C9FB'],['stick-trio',420,'#FFD3CE'],['led',450,'#DD92ED'],['stick-r1s',480,'#C9DCFF'],['tripod',510,'#FDF5FF']];
const FANS = ['fan-fruit','fan-gold','fan-slim','fan-cute','fan-bear','fan-capy','fan-turbo','fan-dock','fan-lontor','desk-lamp','desk-fold'];
const WHATSAPP = '2349133246133';

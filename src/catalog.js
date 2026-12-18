const items=[];
const direct={
 poster:['Vitra Design Museum','https://shop.design-museum.de/en/products/the-chair-collection-poster-1'],
 ship:['LEGO set archive','https://www.lego.com/en-us/product/maersk-line-triple-e-10241'],
 lamp:['Compare Akari 1A','https://shop.noguchi.org/products/akari-1a'],
 stack:['Compare Akari 24N','https://shop.noguchi.org/products/akari-24n'],
 peg:['Compare IKEA SKÅDIS','https://www.ikea.com/us/en/p/skadis-pegboard-wood-10347171/'],
 riser:['View IKEA ELLOVEN','https://www.ikea.com/us/en/p/elloven-monitor-stand-with-drawer-white-50474770/'],
 laptop:['Compare MacBook Air','https://www.apple.com/macbook-air/'],
 lightbar:['Compare BenQ ScreenBar','https://www.benq.com/en-us/lighting/monitor-light/screenbar-halo.html'],
 arm:['Compare RØDE PSA1+','https://rode.com/en-us/accessories/stands-bars/psa1-plus'],
 shelves:['Compare Vitsœ 606','https://www.vitsoe.com/us/606'],
 desk:['Compare UPLIFT','https://www.upliftdesk.com/uplift-v2-standing-desk-v2-or-v2-commercial/'],
 drawers:['Compare IKEA ALEX','https://www.ikea.com/us/en/p/alex-drawer-unit-white-00473546/']
};
function shops(i){
 const q=encodeURIComponent(i.q),links=[];
 if(i.id==='ship')links.push(['Find secondhand on eBay','https://www.ebay.com/sch/i.html?_nkw='+q]);
 if(i.cat==='Books')links.push(['Find on Bookshop.org','https://bookshop.org/search?keywords='+q]);
 if(direct[i.id])links.push(direct[i.id]);
 links.push([i.cat==='Books'||i.conf===confirmed||i.conf==='Title visible'?'Compare offers':'Shop similar','https://www.google.com/search?tbm=shop&q='+q]);
 if(links.length<2)links.push(['Search Amazon','https://www.amazon.com/s?k='+q]);
 return links;
}
const confirmed='Confirmed model',like='Similar style',guess='Likely match',brand='Brand visible',title='Title visible';
let wall=0;
function add(id,name,cat,x,y,art,q,note,conf=like){items.push({id,name,cat,wall,x,y,art,q,note,conf})}
const F='Furniture',T='Tech',L='Lighting',P='Plants',D='Decor',A='Accessories';
add('chair','Mesh task chair',F,307,308,'chair','ergonomic white frame gray mesh task chair adjustable headrest black seat','A pale mesh back, dark seat and separate padded headrest. Check the arm height against your desk.');
add('blue','Blue mood lamp',L,268,116,'blue','blue ocean wave ripple ceiling projection LED floor lamp dimmable','A slim pole and blue dome cast rippling light on the ceiling. Look for an adjustable pulse speed.');
add('monitor','Samsung ultrawide',T,413,223,'monitor','Samsung curved ultrawide monitor 21:9 thin bezel USB C','The wide display spans the keyboard and riser. The diagonal and panel model are not readable.');
add('navy','GEONWORKS Frog · GMK Striker',T,219,266,'navy','GEONWORKS Frog TKL keyboard GMK Striker keycaps','Cobalt keycaps and white legends in a pale aluminum frame.',confirmed);
add('poster','The Chair Collection',D,145,183,'poster','Vitra Design Museum The Chair Collection poster','The printed title and grid of chair silhouettes match the Vitra Design Museum poster. The edition is unclear. The red frame is separate.',title);
add('desk','Bamboo standing desk',F,432,308,'desk','light wood electric standing desk white T legs round corners','The main desk has a pale wood top, white lifting legs and a height keypad underneath.');
add('mic','Black microphone',T,366,242,'mic','Blue black USB podcast condenser microphone cardioid boom mount','A black cylindrical mic hangs over the keyboard. Check the mount thread and arm weight range before pairing.');
add('broad','Broad-leaf plant',P,154,251,'plant','bird of paradise indoor plant white ribbed pot','The tall, paddle-shaped leaves suggest a young bird of paradise. Species is uncertain.');
add('warm','GEONWORKS F1-8X · RAMA Heavy Industry',T,379,264,'warm','GEONWORKS F1-8X keyboard RAMA Heavy Industry keycaps','Cream alphas, gray modifiers and orange accents on the main desk.',confirmed);
add('mat','Dotted desk mats',A,419,287,'mat','GMK Dots dark multicolor polka dot extended deskmat','Both desks have the same dark mat with rows of colored dots. The GMK Dots design is a close visual reference.');
add('speaker','KEF Q150 speakers',T,360,220,'speaker','KEF Q150 black bookshelf speaker pair','A single Uni-Q driver in each cabinet places the tweeter at the center of the cone.',confirmed);
add('foot','Mint footrest',F,202,338,'foot','mint green curved footrest cushion','A curved cushion below the return desk.');
add('laptop','Silver MacBook',T,244,235,'laptop','Apple silver MacBook laptop','The Apple logo is visible on the closed silver laptop. Air versus Pro, screen size and year are unknown.',brand);
add('arm','Microphone arm',T,322,221,'arm','black articulating microphone boom arm desk clamp','A two-section arm clamps to the desk corner and swings out in front of the main screen.');
add('lightbar','Monitor light bar',L,412,199,'bar','BenQ ScreenBar monitor light bar curved ultrawide','A slim black light spans the top bezel. Check fit with a curved monitor and a camera mount.');
add('screen','Dell display',T,204,225,'screen','Dell flat widescreen monitor black arm black thin bezel','The smaller screen faces the blue keyboard, perpendicular to the main display.');
add('side','Return desk',F,188,298,'desk','pale wood desk rounded corners white round legs','A second wood top on cylindrical white legs forms the short side of the L.');
add('art','Desert print trio',D,421,169,'prints','desert landscape photography prints saguaro vintage gas station trio','Three portrait photographs with pale mats. Two smaller prints flank the taller cactus scene.');
add('frames','Natural wood frames',D,388,147,'frame','oak picture frames white mat portrait set','Thin natural wood frames surround the three prints above the main display.');
add('hook','Door hook',A,71,197,'hook','single satin nickel door hook','A small hook on the door.');
add('frame-red','Red poster frame',D,175,130,'redframe','thin red aluminum poster frame custom size','A narrow red edge around the chair poster. Measure your edition before choosing a frame.');
add('blind','Pleated blinds',D,314,121,'blind','white cordless cellular window shades light filtering','Pleated white shades sit inside the window frames, partly lowered behind the lamp.');
add('sill','Windowsill plants',P,287,195,'plant','small low light houseplant collection ceramic pots','Small potted plants share the sill below the white shade. The individual varieties are unclear.');
add('snake','Whale fin plant',P,259,208,'fin','whale fin snake plant Sansevieria masoniana single leaf','The single broad, pointed leaf beside the monitor resembles a whale fin snake plant.',guess);
add('pot','Fluted planter',P,154,272,'pot','white ribbed ceramic planter indoor drainage saucer','The broad-leaf desk plant sits in a light ribbed pot. Check the inner diameter against the nursery pot.');
add('phone','Folding device stand',A,171,267,'phone','folding aluminum phone stand silver desktop','A small hinged silver rest next to the large planter. A phone or small tablet would fit this style.');
add('tray','Leaf catchall',D,271,229,'tray','green ceramic leaf shaped trinket tray','A glossy green dish holds small controls and keepsakes beside the silver laptop.');
add('remote','LED remote',A,269,227,'remote','white multi button LED light remote control replacement','A small white remote rests in the green dish. Check compatibility with your light before buying.');
add('journal','Black notebook',A,278,237,'journal','black hardcover journal white label','A dark notebook with a label on the front sits near the far edge of the blue keyboard mat.');
add('mouse','Honeycomb mouse',T,261,250,'mouse','black honeycomb lightweight RGB wired gaming mouse','A perforated black shell and colored edge lighting are visible on both desks.');
add('rest','Wrist rests',A,229,275,'rest','Glorious black padded compact keyboard wrist rest','Black padded supports sit in front of the keyboards. Match the width to your layout.');
add('mini','Camera arm',A,407,191,'webcam','compact articulated camera arm clamp','A hinged camera mount rises beside the light bar.');
add('stands','Speaker stands',A,355,238,'stand','black desk clamp speaker monitor stands pair','The speakers sit above the work surface on narrow black supports. Check the platform width.');
add('audio','Schiit Valhalla 2',T,378,244,'audio','Schiit Valhalla 2 silver headphone amplifier','Four exposed vacuum tubes sit above the brushed silver headphone amplifier.',confirmed);
add('modius','Schiit Modius',T,378,253,'modius','Schiit Modius silver DAC','The digital-to-analog converter sits below the Valhalla 2.',confirmed);
add('aiyima','AIYIMA A07',T,366,239,'aiyima','AIYIMA A07 speaker amplifier','The compact black amplifier drives the two KEF speakers.',confirmed);
add('riser','Bamboo drawer riser',F,423,263,'riser','IKEA ELLOVEN white bamboo monitor stand with drawer','The white shell, pale drawer and small semicircular pull closely match IKEA ELLOVEN.',guess);
add('timer','Green dial timer',A,442,259,'timer','green square analogue desktop countdown timer','A green square case with a circular scale sits beneath the right side of the main display.');
add('mug','Glass jar',A,232,225,'jar','clear glass wide mouth jar','A clear, wide-necked jar sits beside the notebook.');
add('vertical','Double laptop dock',A,342,242,'dock','silver adjustable double vertical laptop stand','Two closed laptops stand upright in a silver dock.');
add('notes','Sticky notes',A,407,266,'notes','pale yellow square self adhesive note pads','A thick block of pale yellow notes sits just to the right of the keyboard.');
add('pad','Spiral sketchbook',A,396,283,'pad','blank white spiral bound notebook lay flat','The open white pad has a dark wire binding along its long edge.');
add('pen','Black pen',A,410,281,'pen','black silver tip retractable gel pen','A black pen with a silver tip lies on the dotted mat.');
add('watch','Black smartwatch',T,442,285,'watch','rectangular smartwatch black sport strap','A square dark watch face with a black band rests at the right edge of the desk.');
add('tissue','Tissue box',A,470,309,'tissue','colorful botanical patterned tissue box','A patterned upright tissue box sits beside the plant on the drawer unit.');
add('drawers','White drawer unit',F,483,344,'drawers','white narrow office file drawers cabinet','A narrow white drawer unit sits between the desk and the whiteboard. The exact drawer configuration is unclear.');
add('water','Watering can',P,454,377,'water','matte gray long spout indoor watering can','A tall gray watering can with a narrow spout sits on the floor beside the white drawers.');
add('vine','Trailing pothos',P,462,264,'vine','pothos trailing indoor plant green glazed pot','The vine drapes down the right speaker. Pothos and heartleaf philodendron have similar leaf shapes.');
add('jade','Jade planter',P,460,241,'jade','celadon green round ceramic plant pot','A glossy green bowl-shaped pot sits above the right speaker.');
add('stand-pot','Raised plant stand',P,484,301,'standpot','mid century wooden plant stand white ceramic pot','A white planter in a dark wood cradle lifts foliage above the file drawers.');
add('bed','Fleece pet bed',A,490,398,'bed','gray round cat bed cream sherpa bolster','A dark round bed with a raised pale fleece lining is tucked behind the whiteboard.');
add('post','Sculpted scratcher',A,371,412,'post','brown sculptural wavy cat scratching post round base','A freestanding, turned brown column on a round base resembles a cat scratcher. Its function is not certain.');
add('fold','Folding chair',F,53,327,'fold','slim folding white chair metal frame','A folded white seat leans against the wall by the coat door.');
add('strip','Blue corner light',L,531,323,'strip','slim vertical blue RGB LED corner floor light bar','A narrow upright LED bar lights the corner behind the rolling board. It is separate from the dome lamp.');
add('rack','Tiered plant rack',F,556,302,'rack','tall narrow four tier wooden indoor plant shelf','The slim open rack between the windows has several small plant shelves.');
add('rackvine','Cascading vine',P,555,266,'vine','trailing small leaf indoor vine hanging pothos','A long small-leaved vine spills down from the top of the rack.');
add('tapo','Tapo Wi-Fi router',T,260,286,'tapo','Tapo white cylindrical Wi-Fi router','The white cylinder by the floor lamp has a recessed black grille.',brand);
add('prompter','Elgato Prompter',T,475,305,'prompter','Elgato Prompter teleprompter','A black hood shields an angled beam splitter above the display.',confirmed);
add('pc','Oak-slat PC',T,219,316,'pc','white desktop PC case glass side wood slat front','Wood slats cover the front intake. The white tower sits under the side desk.');
add('walking','Walking pad',T,382,337,'walking','black walking pad under desk red feet','A dark belt runs between two low silver rails.');
add('task','Bar task lamp',L,242,175,'task','white bar floor reading lamp','A slim white bar lights the return desk beside the blue lamp.');
add('waste','Wastebasket',A,265,331,'waste','small tapered office wastebasket','A tapered bin under the desk.');
add('slippers','Olive slippers',A,382,350,'slippers','olive indoor open heel slippers','A pair of soft slippers on the belt.');
add('roller','Lint roller',A,458,279,'roller','white lint roller with handle','A short white roller near the right edge of the mat.');
add('webcam','Webcam',T,423,196,'webcam-clip','black clip on USB webcam','A small lens on the top edge of the display.');
add('toast','Toast plush',D,420,249,'toast','mini toast plush','A small toast-shaped cushion on the drawer riser.');
add('puck','Charging puck',T,434,269,'puck','white magnetic charging puck','A round magnetic charger beside the notebook.');
wall=1;
add('botanical','Botanical print',D,262,132,'botanical','framed botanical leaf print','A small botanical study hangs near the sunset print.');
add('lamp','Paper globe lamp',L,482,285,'lamp','Akari 1A style round ribbed paper lantern table lamp','A luminous egg-shaped shade with ribs and slim wire legs. Akari 1A is a design reference, not a verified maker.');
add('ship','Maersk container ship',D,397,261,'ship','LEGO Maersk Line Triple E 10241','The hull reads Maersk. The container rows, stand and plaque resemble LEGO 10241. That set is retired, so check resale listings.',guess);
add('shelves','Modular oak shelving',F,419,144,'shelves','modular oak wall shelving aluminum uprights bookends drawers','Three bays combine wood shelves, metal uprights and drawer bases. The linked system is an alternative, not a brand identification.');
add('board','Rolling whiteboard',F,163,219,'board','double sided magnetic mobile whiteboard white stand caster wheels tray','The wide dry-erase panel has a white frame, marker tray and wheeled feet.');
add('stack','Tiered paper lamp',L,287,216,'stack','Akari 24N style tiered paper table lamp','Stacked ribs form a tall lantern on the stool. Compare the silhouette with Akari 24N; the maker is not visible.');
add('monstera','Monstera',P,336,124,'monstera','Monstera deliciosa live plant climbing split leaves','The upper shelf vine has large split leaves and a climbing stem trained on a coir pole.',guess);
add('printer','Brother laser printer',T,319,228,'printer','Brother compact black monochrome laser printer','The Brother name is visible on the black printer. The exact model and connection options are not.',brand);
add('files','Green paper drawers',F,349,244,'files','green metal 5 drawer A4 desktop paper organizer label slots','Five shallow green drawers with finger pulls and white labels sit beside the printer.');
add('peg','Wood pegboard',F,413,177,'peg','IKEA SKADIS brown wood pegboard oval holes','A brown perforated panel with narrow slots carries hooks, clips and a white ledge. SKÅDIS is a close alternative.');
add('camera','Sony mirrorless camera',T,390,203,'camera','Sony silver black mirrorless camera','A silver top plate and black lens sit below the pegboard.',brand);
add('ottoman','Three-leg stool',F,286,249,'stool','small round oak three leg stool side table','The tiered lamp sits on a low circular wood stool by the curtain.');
add('cabinet','Oak drawer bases',F,389,295,'cabinet','modular natural oak two drawer low cabinet circular finger pull','Three adjoining two-drawer units form the base of the shelving wall.');
add('curtain','Pleated curtains',D,206,111,'curtain','ivory floor length pleated curtains ceiling track','Light-colored floor-length panels frame the window behind the board.');
add('rail','Curtain track',F,153,94,'rail','ceiling mount white curtain track gliders','A slim ceiling track carries the long pleated panels.');
add('smallprint','Sunset print',D,247,123,'frame','framed blush pink sunset landscape print','A small pink-toned landscape hangs between the curtain and the shelving.');
add('markers','Dry-erase markers',A,162,264,'markers','dry erase whiteboard markers red green blue black fine tip','Several capped markers sit on the tray below the whiteboard.');
add('eraser','Board eraser',A,185,253,'rest','dark felt magnetic whiteboard eraser','A dark rectangular eraser rests on the writing board ledge.');
add('magnets','Round magnets',A,137,201,'magnets','small round blue magnetic whiteboard buttons','Small colored magnet buttons sit on the face and reverse of the board.');
add('pillar','Coir support pole',P,338,113,'pole','coconut coir climbing plant support pole','The tallest split-leaf plant wraps around a textured brown support.');
add('clear','Clear nursery pots',P,338,159,'clear','clear plastic nursery orchid pots drainage saucers','Translucent containers on the upper shelf let you see the potting mix.');
add('terra','Terracotta pot',P,364,174,'terra','small tapered terracotta nursery pot saucer','The small warm clay-colored pot sits beside the clear planters.');
add('mister','Green mist bottle',P,309,153,'mist','dark green glass plant mister black spray top','A dark green bottle with a black sprayer sits on the plant shelf.');
add('bluepot','Cobalt planter',P,477,182,'bluepot','deep blue glazed rounded ceramic plant pot','A glossy cobalt pot sits above the books, next to the oversized switches.');
add('tall','Tall tropical plant',P,478,152,'plant','tall indoor tropical plant long stalks heart shaped leaves','Long stems reach toward the ceiling from the blue pot. The species is unclear.');
add('trail','Small-leaf vine',P,448,218,'vine','small leaf trailing houseplant shelf vine','A delicate hanging plant falls past two book shelves. The leaf shape is too small to confirm the species.');
add('micro','Miniature chairs',D,327,187,'mini','miniature designer chair collection wood dollhouse chairs','A group of tiny wood chairs sits among the figures, with more alongside the books.');
add('photos','Mini photo frames',D,339,189,'prints','small tabletop wood picture frames set','Small wood frames are lined up along the collectibles shelf.');
add('figures','Display figures',D,359,210,'figure','chibi collectible display mini figures desk set','Several small figures are lined up beside the miniature chairs. The specific releases are unclear.');
add('otter','Otter plush pair',D,460,292,'plush','brown sea otter plush holding white rice ball','A brown, whiskered plush with a white bundle sits by the paper lamp. A second sits by the printer.');
add('tray-green','Green nesting dish',D,379,226,'bowl','dark green ceramic nesting trinket dish round','A smaller dark dish rests inside the green bowl on the central shelf.');
add('redcup','Mini red cup',D,423,243,'cup','mini red plastic party cup','A small bright red cup sits on the right edge of the middle bay.');
add('snap','White photo frames',D,411,224,'frame','white standing landscape portrait picture frames set','White frames in several sizes lean against the wall beneath the camera gear.');
add('lens','Tamron and Viltrox lenses',T,394,185,'lens','Tamron Viltrox mirrorless camera lenses','Two black lenses sit on the pegboard ledge.',brand);
add('strap','Woven camera strap',A,393,211,'strap','blue gray braided rope camera wrist strap','A textured blue-gray strap loops down from the silver camera.');
add('shelf-peg','Pegboard ledge',A,398,199,'rail','white metal pegboard accessory shelf tray','A shallow white tray holds the lenses. Check that its hooks match your pegboard slots.');
add('pouch','Camera pouch',A,404,165,'pouch','black soft camera lens storage pouch drawstring','Small soft pouches hang by the lenses.');
add('cards','Display clips',A,424,181,'cards','pegboard photo display postcard clips','Several square prints or covers are mounted individually on the pegboard.');
add('stems','Dried stems',D,414,157,'stems','dried grass stems small white bud vase','Fine dried grasses fan out from a small pale vase on the pegboard.');
add('lanyard','Green lanyard',A,437,196,'lanyard','light green badge holder lanyard','A green strap and badge holder hang at the edge of the pegboard.');
add('bust','White mecha bust',D,488,245,'bust','white mecha robot bust sculpture model kit','A white angular robot bust with a pointed crest stands in front of the books.');
add('houses','Oversized key switches',D,461,192,'houses','oversized mechanical switches white keycaps clear base','Two large white keycaps sit on clear switch housings.');
add('bookend','Metal bookends',A,502,218,'bookend','slim silver metal shelf bookends pair','Tall flat metal panels keep the books upright at the ends of the shelf.');
add('switches','Parts organizer',A,453,306,'case','transparent divided small parts box keyboard switches','Small colored parts are sorted into clear compartments. The exact contents are hard to tell.');
add('sundae','Tiny sundae',D,503,297,'sundae','miniature green ice cream soda cherry figurine','A green-and-white miniature topped with a red cherry sits beside the lamp.');
// Keep readable books individually searchable, but cluster the map by physical shelf.
const rows=[
 ['Top shelf',481,210,[['Recursion','Blake Crouch'],['Ball Lightning','Cixin Liu'],['The Secret of Secrets','Dan Brown'],['The Three-Body Problem','Cixin Liu'],['Death’s End','Cixin Liu'],['Dark Matter','Blake Crouch'],['Foucault’s Pendulum','Umberto Eco'],['The Six Pillars of Self-Esteem','Nathaniel Branden']]],
 ['Middle shelf',475,239,[['Hooked','Nir Eyal'],['Alibaba','Duncan Clark'],['Built to Last','Jim Collins & Jerry Porras'],['Tools of Titans','Tim Ferriss'],['Build','Tony Fadell'],['The Cashless Revolution','Martin Chorzempa'],['Hacking Growth','Sean Ellis & Morgan Brown'],['The Hard Thing About Hard Things','Ben Horowitz'],['The End of Copycat China','Shaun Rein'],['The Business of Belonging','David Spinks'],['Inspired','Marty Cagan'],['China’s Mobile Economy','Winston Ma'],['System Design Interview','Alex Xu'],['AI Engineering','Chip Huyen']]],
 ['By the paper lamp',452,277,[['Dieter Rams: As Little Design as Possible','Sophie Lovell'],['The World of Miniatures','Vitra Design Museum'],['Materials for Design','Chris Lefteri'],['Foundations of Woodworking','Michael Pekovich'],['Neon Lights in Tokyo','Ben Groundwater']]]
];
// Keep the original cover indices stable when adding new titles to each bay.
rows.push(
 ['Top shelf',481,210,[['HSK 1–9 Vocabulary Guide','HSK'],['To Hold Up the Sky','Cixin Liu'],['Chicken Soup for the Soul','Jack Canfield & Mark Victor Hansen'],['Designing Your Life','Bill Burnett & Dave Evans'],['Super Normal','Naoto Fukasawa & Jasper Morrison'],['Cancún, Cozumel & the Yucatán','Lonely Planet'],['The Book of Mini','Kate Esme Unver'],['101 Things I Learned in Product Design School','Sung Jang & Martin Thaler']]],
 ['Middle shelf',475,239,[['Cracking the PM Career','Gayle Laakmann McDowell & Jackie Bavaro'],['The Digital Silk Road','Jonathan E. Hillman'],['Change by Design','Tim Brown'],['The New China Playbook','Keyu Jin'],['The 100 Best Business Books of All Time','Jack Covert & Todd Sattersten'],['Cracking the PM Interview','Gayle Laakmann McDowell & Jackie Bavaro'],['What I Wish I Knew When I Was 20','Tina Seelig'],['Crossing the Chasm','Geoffrey A. Moore']]],
 ['By the paper lamp',452,277,[['Model-Making: Materials and Methods','David Neat'],['Light for Visual Artists','Richard Yot'],['Making It','Chris Lefteri'],['Just Use Postgres!','PostgreSQL']]],
 ['On the monitor riser',397,250,[['Developer Relations','Caroline Lewko & James Parton']]]
);
for(const [place,x,y,list] of rows)for(const [name,author,visible] of list){
 if(visible===false)continue;
 const id='book-'+name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/-$/,'');
 add(id,name,'Books',x,y,'book',name+' '+author+' book',place+' · '+author+'. The title is readable on the spine. The edition and cover may differ.',title);
 Object.assign(items.at(-1),{place,author});
}

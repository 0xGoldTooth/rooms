// Mix silhouettes and colors, leaving gaps for books rather than stacking spines.
const lead=`lamp broad camera bed chair redcup ship tall
navy water otter monitor stack audio bluepot mug
micro poster timer monstera warm foot book-recursion sundae
files desk mister book-hooked smallprint vine speaker phone
book-dark-matter screen ottoman switches mouse journal book-inspired printer
watch houses board terra mic book-build stand-pot pc
tray-green laptop post peg tissue blue pot figures
lens modius fold jade snake side pad rack
bust photos _ tray pouch _ riser markers
_ trail mat hook _ strap stems _
mini _ cabinet _ clear notes arm art
lightbar frame-red _ lanyard blind _ sill _
_ remote vertical snap _ rest _ stands
shelves _ pen rackvine _ drawers strip _
_ cards curtain _ pillar _ shelf-peg magnets
aiyima _ bookend _ rail eraser _ frames
_ tapo _ task _ slippers _ prompter
botanical _ walking _ webcam _ toast _
_ puck _ waste _ roller _ _`.split(/\s+/);
const books=items.filter(i=>i.place&&!lead.includes(i.id));
const arrangement=lead.map(id=>id==='_' ? books.shift().id : id);
arrangement.push(...books.map(i=>i.id));

// Baked into the exported room by its creator, never read from a visitor.
const region=ROOM_REGION;
function weatherURL([lat,lon]){
 return `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=weather_code,cloud_cover,precipitation,snowfall,shortwave_radiation_instant,wind_speed_10m&timeformat=unixtime`;
}
function skyAt(ms,[lat,lon],reading){
 // Solar declination and equation of time (NOAA fractional year). UTC avoids
 // inferring a time zone from the browser or applying a second DST offset.
 const day=ms/86400000,rad=Math.PI/180;
 const g=2*Math.PI*(day-Date.UTC(new Date(ms).getUTCFullYear(),0,1)/86400000-.5)/365;
 const eq=229.18*(.000075+.001868*cos(g)-.032077*sin(g)-.014615*cos(2*g)-.040849*sin(2*g));
 const dec=.006918-.399912*cos(g)+.070257*sin(g)-.006758*cos(2*g)+.000907*sin(2*g)-.002697*cos(3*g)+.00148*sin(3*g);
 const ha=((day%1)*360+lon+eq/4-180)*rad,phi=lat*rad;
 const high=sin(phi)*sin(dec)+cos(phi)*cos(dec)*cos(ha);
 const sun=[-cos(dec)*sin(ha),high,sin(phi)*cos(dec)*cos(ha)-cos(phi)*sin(dec)];
 const age=ms/1000-reading?.time;
 const data=age>=-300&&age<2400&&Number.isInteger(reading?.weather_code)?reading:null;
 const code=data?.weather_code??0,fog=code===45||code===48?1:0;
 const clouds=max(fog,clamp((data?.cloud_cover??0)/100,0,1));
 const snowy=(code>=71&&code<=77)||code===85||code===86||data?.snowfall>0;
 const wet=snowy||code>=51||data?.precipitation>0;
 const amount=wet?clamp((data?.precipitation??0)*.38+([65,75,82,86,95,96,99].includes(code)?.78:code<60?.16:.4),0,1):0;
 // Radiation is an estimate in W/m². Allow twilight after direct sun disappears.
 const flux=data?.shortwave_radiation_instant;
 const energy=Number.isFinite(flux)?flux:950*max(0,high)*(1-.8*clouds);
 const daybreak=clamp((high+.11)/.19,0,1);
 const light=daybreak*(.18+.82*Math.sqrt(clamp(energy/840,0,1)));
 const dusk=max(0,1-abs(high-.015)/.135)*(1-clouds*.82);
 return {sun,light,clouds,dusk,fog,rain:snowy?0:amount,snow:snowy?amount:0,wind:clamp((data?.wind_speed_10m??0)/45,0,1),live:!!data};
}
function refreshOutdoors(ms){
 // A location-free export uses a twelve-hour day centered on local noon.
 const next=skyAt(ms,region??[0,-new Date(ms).getTimezoneOffset()/4],observation);
 on('#weatherCredit',next.live);
 if(!outside||reduced.matches){outside=next;dirty=true}
 forecast=next;lastLight=ms;
}
let observation=null,forecast=null,outside=null,lastLight=0,nextCheck=0;
async function getConditions(){
 nextCheck=Infinity;
 try{
  const response=await fetch(weatherURL(region),{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(8500)});
  if(!response.ok)throw Error('Weather unavailable');
  observation=(await response.json()).current;
  refreshOutdoors(Date.now());
  nextCheck=Date.now()+(forecast.live?900000:120000);
 }catch{nextCheck=Date.now()+120000}
}
function updateSky(dt){
 const ms=Date.now();
 if(!outside||abs(ms-lastLight)>=60000)refreshOutdoors(ms);
 if(ms>=nextCheck&&region&&navigator.onLine&&!document.hidden)getConditions();
 if(outside===forecast)return;
 if(reduced.matches){outside=forecast;dirty=true;return}
 const next={...forecast};let settled=true;
 for(const key of ['light','clouds','dusk','fog','snow','rain','wind']){
  const diff=outside[key]-forecast[key];
  if(abs(diff)>.002){next[key]+=diff*Math.exp(-dt*3);settled=false}
 }
 outside=settled?forecast:next;
}

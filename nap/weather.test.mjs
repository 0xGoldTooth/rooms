import {readFileSync} from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
const html=readFileSync(new URL('../nap.html',import.meta.url),'utf8');
function weather(){
 const match=html.match(/function weatherURL\([^]*?(?=function refreshOutdoors\()/);
 assert(match,'the portable page must calculate outdoor light');
 return Function('const {min,max,round,sin,cos,abs}=Math,clamp=(x,a,b)=>max(a,min(b,x));'+match[0]+';return {weatherURL,skyAt}')();
}
const place=[30,0], noon=Date.UTC(2026,5,21,12),midnight=noon+43200000;
test('requests disclose only a coarse grid point',()=>{
 assert(!html.includes('navigator.geolocation'),'Viewing must never request location');
 assert(html.includes('const region=null;'),'The default room must not contain a location');
 const creator=readFileSync(new URL('../create-room.html',import.meta.url),'utf8');
 assert(creator.includes('navigator.geolocation.getCurrentPosition'));
 const weatherGrid=Function(creator.match(/function weatherGrid.*$/m)[0]+';return weatherGrid')();
 const {weatherURL}=weather();
 const grid=weatherGrid({latitude:51.50743,longitude:-.12781});
 assert.deepEqual(grid,[51.5,-.15]);
 const url=new URL(weatherURL(grid));assert.equal(url.origin,'https://api.open-meteo.com');
 assert.equal(url.searchParams.get('latitude'),'51.5');assert.equal(url.searchParams.get('longitude'),'-0.15');
 assert(url.searchParams.get('current').includes('shortwave_radiation_instant'));
});
test('sun position follows date and longitude offline, including polar night',()=>{
 const {skyAt}=weather();
 assert(skyAt(noon,place).light>.9);assert.equal(skyAt(midnight,place).light,0);
 assert(skyAt(midnight,[30,180]).light>.9);assert.equal(skyAt(noon,[-86,0]).light,0);
 assert(skyAt(noon-3*3600000,place).sun[0]>0);
 assert(skyAt(noon+3*3600000,place).sun[0]<0);
});
test('solar radiation, overcast, rain, snow and fog are distinct; stale weather clears',()=>{
 const {skyAt}=weather();const reading={time:noon/1000,weather_code:0,cloud_cover:0,shortwave_radiation_instant:800};
 const check=data=>skyAt(noon,place,{...reading,...data});
 const clear=check({}),dim=check({shortwave_radiation_instant:85});assert(dim.light<clear.light-.25);
 assert(check({cloud_cover:100,shortwave_radiation_instant:null}).light<clear.light);
 assert.equal(clear.rain+clear.snow,0);
 assert(check({weather_code:95}).rain>0);assert(check({weather_code:65}).rain>check({weather_code:51}).rain);
 const snow=check({weather_code:73,precipitation:1});assert(snow.snow>0&&snow.rain===0);
 assert(check({weather_code:45}).fog>0);
 assert.deepEqual(check({time:0,weather_code:65}),skyAt(noon,place));
 assert.deepEqual(check({weather_code:null}),skyAt(noon,place));
});

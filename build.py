import re
R=lambda f:open('src/'+f).read()
strip=lambda t:re.sub(r'\n?//# sourceMappingURL=.*','',t).replace('</script','<\\/script')
js=R('core.js')
for a,f in (('//@sound','sound.js'),('//@account','account.js'),('//@screens','screens.js'),('//@buttons','buttons.js')):
    assert js.count(a)==1; js=js.replace(a,R(f))
js=js.replace("let role=null,","let wantCode='',role=null,",1)
lf=strip(open('leaflet/dist/leaflet.js').read());mq=strip(open('mqttjs/dist/mqtt.min.js').read());lc=open('leaflet/dist/leaflet.css').read()
icon="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 50'%3E%3Cpath d='M20 1A19 19 0 0 0 1 20c0 14 19 29 19 29s19-15 19-29A19 19 0 0 0 20 1z' fill='%23ffc21a'/%3E%3Ccircle cx='20' cy='20' r='8' fill='%230675a3'/%3E%3C/svg%3E"
open('index.html','w').write(f'''<!DOCTYPE html>
<html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>GeoStan: угадай место в Казахстане</title>
<meta name="description" content="Тебя забрасывает на случайную улицу казахстанского города. Соло на 5 раундов и дуэли 1 на 1.">
<meta name="theme-color" content="#0b93bd"><link rel="icon" href="{icon}">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Golos+Text:wght@400;500;600;700&family=Unbounded:wght@800&display=swap">
<style>/* Leaflet 1.9.4, BSD-2-Clause */
{lc}</style>
<style>{R('style.css')}</style></head><body>
{R('body.html')}
<script>/* Leaflet 1.9.4, BSD-2-Clause */
{lf}</script>
<script>/* MQTT.js 5.18.1, MIT */
{mq}</script>
<script>{{
'use strict';
{R('art.js')}{R('cities.js')}for(const k in CITY)CITY[k][5]=CITY[k][5].split(' ').map(s=>s.split(',').map(Number));
const KEYS=Object.keys(CITY);
const at=(k,i)=>{{const c=CITY[k],p=c[5][i];return[c[2]+p[0]/1e4,c[3]+p[1]/1e4]}};

{js}
if(window.GS_TEST)window.GS={{SND,conf}};
}}</script></body></html>
''')

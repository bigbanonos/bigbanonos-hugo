(function(){
var A='https://site.api.espn.com/apis/site/v2/sports/basketball/nba/',$=function(i){return document.getElementById(i)};
function esc(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function get(u){return fetch(A+u).then(function(r){if(!r.ok)throw 0;return r.json()})}
function f(d,o){o.timeZone='America/New_York';return new Intl.DateTimeFormat('en-US',o).format(d)}
function ymd(d){return new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York'}).format(d)}
function clock(d){return f(d,{hour:'numeric',minute:'2-digit'}).replace(':00','').replace('AM','a.m.').replace('PM','p.m.')}
function day(d){return f(d,{weekday:'short',month:'short',day:'numeric'})}
function side(c,h){return c.competitors.filter(function(x){return x.homeAway===h})[0]}
function chans(c){var b=(c.broadcasts||[]).map(function(x){return x.media?{n:x.media.shortName,k:x.market&&x.market.type}:null}).filter(Boolean);
 if(!b.length)(c.broadcasts||[]).forEach(function(x){(x.names||[]).forEach(function(n){b.push({n:n,k:x.market==='national'?'National':''})})});
 b.sort(function(p,q){return (q.k==='National')-(p.k==='National')});var o=[];b.forEach(function(x){if(x.n!=='ERADM'&&o.indexOf(x.n)<0)o.push(x.n)});return o.join(', ')||'NBA League Pass'}
if($('gtDay')){get('scoreboard?dates='+ymd(new Date()).replace(/-/g,'')).then(function(d){
 $('gtDay').innerHTML=d.events.map(function(e){var c=e.competitions[0],a=side(c,'away').team,h=side(c,'home').team,u=function(t){var l=document.querySelector('[data-t="'+t.id+'"]');return l?'<a href="'+l.getAttribute('href')+'">'+esc(t.name)+'</a>':esc(t.name)},s=c.status.type.state;
  return '<li><b>'+u(a)+' at '+u(h)+'</b><span>'+(s==='pre'?clock(new Date(e.date)):s==='in'?'On now':'Final')+', '+esc(chans(c).split(', ').slice(0,1))+'</span></li>'}).join('')||'<li><b>No NBA games today</b></li>'}).catch(function(){$('gtDay').innerHTML='<li><b>The schedule didn\'t load. Try again in a minute.</b></li>'});return}
if(!window.GT)return;
var T=JSON.parse($('gtTeams').textContent),ME=GT.id;
function nm(t){return T[t.id]?T[t.id].n:(t.name||t.displayName)}
function link(t){return T[t.id]&&t.id!==ME?'<a href="'+T[t.id].u+'">'+esc(nm(t))+'</a>':esc(nm(t))}
function injuries(ids){return get('injuries').then(function(d){var by={};d.injuries.forEach(function(t){by[t.id]=t.injuries});
 $('gtInj').innerHTML=ids.map(function(i){var L=(by[i]||[]).slice().sort(function(a,b){return (b.status==='Out')-(a.status==='Out')});
  return '<div class="bx"><h3>'+esc(T[i].n)+'</h3><ul>'+(L.map(function(x){var o=x.status==='Out',k=(x.details||{}).type;return '<li><b>'+esc(x.athlete.displayName)+'</b><span'+(o?'':' class="q"')+'>'+(o?'Out':'Not sure yet')+(k?', '+esc(k.toLowerCase()):'')+'</span></li>'}).join('')||'<li><b>Nobody listed</b></li>')+'</ul></div>'}).join('');
 $('gtChk').textContent='Checked '+day(new Date())+' at '+clock(new Date())+' Eastern. It checks again every two minutes, because teams change their minds.';
 var m={};ids.forEach(function(i){(by[i]||[]).forEach(function(x){m[x.athlete.displayName]=x.status})});return m})}
function starters(ev,id){return get('summary?event='+ev).then(function(d){var p=((d.boxscore||{}).players||[]).filter(function(x){return x.team.id===id})[0];if(!p)return null;
 var s=p.statistics[0].athletes.filter(function(x){return x.starter}).map(function(x){return x.athlete.displayName});return s.length===5?s:null})}
var sched={};function schedule(id){return sched[id]||(sched[id]=get('teams/'+id+'/schedule').then(function(d){return d.events}))}
function lastGame(ev){return ev.filter(function(e){return e.competitions[0].status.type.completed}).pop()}
function box(id,s,sub,inj){return '<div class="bx"><h3>'+esc(T[id].n)+'</h3><p class="n" style="margin:0 0 4px">'+esc(sub)+'</p><ul>'+(s?s.map(function(n){var q=inj[n];return '<li><b>'+esc(n)+'</b><span class="'+(q?'q':'')+'">'+(q==='Out'?'Out now':q?'Not sure yet':'')+'</span></li>'}).join(''):'<li><b>Not listed</b></li>')+'</ul></div>'}
var showing=false;
function run(){sched={};return schedule(ME).then(function(ev){
 var today=ymd(new Date()),left=ev.filter(function(e){return !e.competitions[0].status.type.completed}),td=ev.filter(function(e){return ymd(new Date(e.date))===today})[0],g=td||left[0];if(!g)return;
 var c=g.competitions[0],a=side(c,'away'),h=side(c,'home'),op=a.team.id===ME?h:a,st=c.status.type,d=new Date(g.date),v=c.venue||{},loc='';
 try{var l=new Intl.DateTimeFormat('en-US',{hour:'numeric',minute:'2-digit'}).format(d),z=f(d,{hour:'numeric',minute:'2-digit'});if(l!==z)loc=' ('+l+' where you are)'}catch(x){}
 var lab=st.state==='in'?'On right now':st.completed?'Already played today':td?'Today':'No game today. Next one:';
 var o='<p class="lab">'+lab+'</p><p class="big">'+(op===h?'at ':'vs. ')+esc(nm(op.team))+'</p><p>'+day(d)+', '+clock(d)+' Eastern'+loc+(v.fullName?' · '+esc(v.fullName)+(v.address?', '+esc(v.address.city):''):'')+'</p><p class="ch">📺 '+esc(chans(c))+'</p>';
 if(st.state!=='pre')o+='<button type="button" id="gtSc">'+(showing?'':'Show the score')+'</button><p id="gtScT"></p>';
 if(st.completed){var n=left[0];if(n){var nc=n.competitions[0],no=side(nc,'away').team.id===ME?['at ',side(nc,'home')]:['vs. ',side(nc,'away')];o+='<p>Next: '+day(new Date(n.date))+', '+no[0]+esc(nm(no[1].team))+', '+clock(new Date(n.date))+' Eastern, '+esc(chans(nc))+'</p>'}}
 $('gtNow').innerHTML=o;
 if($('gtSc')){var sc=function(){showing=true;$('gtSc').hidden=true;get('scoreboard?dates='+ymd(d).replace(/-/g,'')).then(function(s){var x=s.events.filter(function(y){return y.id===g.id})[0].competitions[0],p=side(x,'away'),q=side(x,'home');$('gtScT').textContent=nm(p.team)+' '+p.score+', '+nm(q.team)+' '+q.score+', '+x.status.type.shortDetail})};$('gtSc').onclick=sc;if(showing)sc()}
 $('gtAll').innerHTML=left.map(function(e){var c=e.competitions[0],a=side(c,'away'),h=side(c,'home'),me=a.team.id===ME,x=me?h:a,t=e.timeValid===false?'TBD':clock(new Date(e.date));return '<tr><td>'+day(new Date(e.date))+'</td><td>'+(me?'at ':'vs. ')+link(x.team)+'<span class="m">'+esc(chans(c))+'</span></td><td>'+t+'</td><td>'+esc(chans(c))+'</td></tr>'}).join('');
 var ids=[ME,op.team.id].filter(function(i){return T[i]});
 return injuries(ids).catch(function(){return {}}).then(function(inj){return Promise.all(ids.map(function(i){return st.state==='pre'?null:starters(g.id,i).catch(function(){return null})})).then(function(now){
  if(now.every(Boolean)&&now.length){$('gtStN').textContent='These are the real starters.';$('gtSt').innerHTML=ids.map(function(i,k){return box(i,now[k],st.completed?'Started today':'Today\'s five',{})}).join('');return}
  return Promise.all(ids.map(function(i){return schedule(i).then(function(E){var L=lastGame(E);return L?starters(L.id,i).then(function(s){return box(i,s,'Started '+day(new Date(L.date)),inj)}):''})})).then(function(z){$('gtSt').innerHTML=z.join('')})})})})}
function loop(){run().catch(function(){$('gtChk').textContent='The live report didn\'t load. Try again in a minute.'}).then(function(){setTimeout(function(){document.hidden?document.addEventListener('visibilitychange',loop,{once:true}):loop()},12e4)})}
loop();
})();

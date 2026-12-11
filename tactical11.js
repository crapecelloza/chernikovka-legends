/* OSW — fictional arena behavior, symmetric for both teams. */
(function(root){
const profiles={damir:'calm',danil:'bold',ilnar:'joker',akim:'bold',mustafa:'calm',insaf:'guard',danis:'guard',michel:'joker',alan:'bold',gleb:'joker',mark:'bold',alexander:'bold',ainur:'calm',ivan:'guard',leha:'joker',nikolay:'guard',kamil:'calm',fidan:'calm',danil2:'guard',leysan:'joker',radmir:'bold'};
const lines={
spawn:['Ну что, погнали.','Я в игре.','Опять этот двор.','Начали!','Чё стоим?','Сейчас разберёмся.','Всем привет, блин.','Ну здравствуйте.'],
retreat:['Прикройте, бля, я отхожу.','Я почти без ХП!','Сука, не вывожу.','Мне нужна передышка.','Отойду на секунду.','Ещё удар — и всё.'],
cover:['Отходи, я иду к тебе.','Отдыхай, я здесь.','Не ссы, помогу.','Принял, держись.','Ладно, моя очередь.','Я рядом, не кипишуй.'],
wait:['Подожду своих.','Один не потяну.','Куда все делись?','Без команды не лезу.','Чё за хуйня, где наши?','Соберёмся сначала.'],
resume:['Всё, снова в игре.','Хватит отдыхать.','Ну теперь нормально.','Погнали дальше.','Снова вместе.','Я готов.'],
attack:['Неплохо пошло.','Вот это темп!','Ну и замес, бля.','Держусь пока.','Чуть-чуть осталось.','Да ё-моё!','Хорошая игра.','Не расслабляемся.'],
hurt:['Сука, больно!','Вот же блин.','Ай, нахрен!','Да сколько можно?','Ещё живой.','Хрен вам.'],
reload:['Секунду, перезарядка.','Бля, пауза.','Ща, подождите.','Нужно обновиться.'],
fire:['Бля, здесь горит!','Уходим из огня!','Сука, горячо!','Не лезьте в пламя!','Тут жарко, отхожу.','Чуть не сгорел!'],reply:['Понял тебя.','Ага, слышу.','Ладно, договорились.','Без вопросов.','Ну наконец-то.','Окей, бля.']};
const flavor={calm:{spawn:['Спокойно, без суеты.','Посмотрим, что получится.'],attack:['Пока всё по плану.','Не торопимся.']},bold:{spawn:['Ну чё, кто первый?','Я готов, нахуй.'],attack:['Вот это по-нашему!','Да неужели!']},guard:{spawn:['Я с вами.','Своих не бросаем.'],cover:['Я тебя не оставлю.','Держись, брат.']},joker:{spawn:['Опять без выходных?','А чай потом будет?'],attack:['Ну и цирк, бля.','Это точно не шахматы.']}};
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function say(m,u,k,force=false){if(!u||u.hp<=0||(m.elapsed<m.nextSpeech||m.elapsed<(u.nextSpeech125||0)))return false;const bank=[...(flavor[profiles[u.id]]?.[k]||[]),...(lines[k]||[])];const fresh=bank.filter(x=>!m.spoken.has(x));if(!fresh.length)return false;const text=fresh[Math.floor(m.random()*fresh.length)];m.spoken.add(text);m.nextSpeech=m.elapsed+4.0;u.nextSpeech125=m.elapsed+12;m.emit('speech',{x:u.x,y:u.y,id:u.id,s:u.s,text});return true;}
function decide(m,u,dt){if(u.orderUntil>m.elapsed){if(u.order==='rest'){m.steer(u,{x:u.lane,y:u.s?410:60},dt);return true;}if(u.order==='wait')return true;if(u.order==='support'){const ally=m.units.find(v=>v.uid===u.supportUid&&v.hp>0);if(ally&&dist(u,ally)>32){m.steer(u,ally,dt);return true;}}return false;}if(u.order){u.order=null;say(m,u,'resume');}if((u.nextDecision||0)>m.elapsed)return false;u.nextDecision=m.elapsed+1.4;const allies=m.units.filter(v=>v!==u&&v.s===u.s&&v.hp>0&&dist(u,v)<85);const enemies=m.units.filter(v=>v.s!==u.s&&v.hp>0&&dist(u,v)<65);if(u.hp/u.max<.22&&enemies.length&& !u.restUsed){u.restUsed=true;u.order='rest';u.orderUntil=m.elapsed+2.5;say(m,u,'retreat');const a=allies.find(v=>v.hp/v.max>.55&&!v.order);if(a){a.order='support';a.supportUid=u.uid;a.orderUntil=m.elapsed+2.5;m.dialogueQueue.push({at:m.elapsed+.65,uid:a.uid,k:'cover'});}return true;}if(!u.waitUsed&&profiles[u.id]!=='bold'&&enemies.length>=3&&!allies.length&&u.hp/u.max>.5){u.waitUsed=true;u.order='wait';u.orderUntil=m.elapsed+.8;say(m,u,'wait');return true;}return false;}
root.Tactical11={say,decide,profiles,lines};
})(globalThis);

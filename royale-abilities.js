
/* CHERNIKOVKA: LEGENDS
   STREET SURVIVAL 0.9.6
   Obsidian Software Works
   Ability Database */

window.OSW_ABILITIES = {

damir:{
 title:"Контролёр",
 active:{
 name:"Тяжёлый удар",
 damage:150,
 stun:1,
 cooldown:3
 },
 passive:{
 name:"Крепкий характер",
 description:"Сопротивление контролю +20%"
 },
 ultimate:{
 name:"Последнее слово",
 damage:230,
 stun:1
 },
 weakness:"asthma",
 counters:["danil","ivan"],
 weakAgainst:["mustafa","alexander"],
 synergy:["kamil","radmir"],
 quote:"Ща как дам, сам отлетишь!"
},

danil:{
 title:"Фантом",
 active:{
 name:"Фантом",
 counterDamage:200,
 dodge:100,
 cooldown:3
 },
 passive:{
 name:"Неуловимый",
 dodge:20
 },
 ultimate:{
 name:"Исчезновение",
 damage:280,
 dodge:100
 },
 weakness:"heart",
 counters:["mustafa","ainur","michel"],
 weakAgainst:["damir","nikolay"],
 synergy:["ivan","mark"],
 quote:""
},

ilnar:{
 title:"Хаос",
 active:{
 name:"Непредсказуемость",
 minDamage:120,
 maxDamage:250,
 cooldown:3
 },
 passive:{
 name:"Случайность",
 description:"Случайный боевой эффект"
 },
 ultimate:{
 name:"Полный хаос",
 minDamage:180,
 maxDamage:320
 },
 counters:["damir","danis"],
 weakAgainst:["fidan","ainur"],
 synergy:["gleb","leysan"],
 quote:""
},

akim:{
 title:"Ярость",
 active:{
 name:"Ярость",
 damage:250,
 selfDefenseReduction:40,
 cooldown:3
 },
 passive:{
 name:"Агрессия",
 description:"Усиление атаки при низком HP"
 },
 ultimate:{
 name:"Без пощады",
 damage:300
 },
 counters:["danis","michel"],
 weakAgainst:["insaf","ivan"],
 synergy:["alexander","kamil"],
 quote:"Я тебя щас наебашу, попрошайка!"
},

mustafa:{
 title:"Тактик",
 active:{
 name:"Слабое место",
 damage:130,
 defenseReduction:40,
 duration:2,
 cooldown:3
 },
 passive:{
 name:"Расчёт",
 description:"Дополнительный урон по ослабленным противникам"
 },
 ultimate:{
 name:"Идеальный план",
 damage:200,
 defenseReduction:50,
 duration:3
 },
 counters:["insaf","alan","damir"],
 weakAgainst:["danil","ainur"],
 synergy:["alexander","ainur"],
 quote:"Самса будиш?"
},

insaf:{
 title:"Крепость",
 active:{
 name:"Крепость",
 damageReduction:80,
 heal:15,
 duration:3,
 cooldown:4
 },
 passive:{
 name:"Несокрушимый",
 description:"Сопротивление входящему урону"
 },
 ultimate:{
 name:"Последний бастион",
 teamShield:30,
 duration:2
 },
 counters:["akim","mark","gleb"],
 weakAgainst:["mustafa","alexander"],
 synergy:["michel","kamil"],
 quote:""
},

danis:{
 title:"Последний шанс",
 active:{
 name:"Последний шанс",
 damage:180,
 lowHealthDamage:250,
 cooldown:3
 },
 passive:{
 name:"Выживальщик",
 description:"Усиление при низком здоровье"
 },
 ultimate:{
 name:"Второе дыхание",
 heal:35,
 damage:220
 },
 counters:["ilnar","gleb"],
 weakAgainst:["akim","alexander"],
 synergy:["danil2","michel"],
 quote:"Я тут кое-что проебал"
},

michel:{
 title:"Душа компании",
 active:{
 name:"Душа компании",
 teamHeal:20,
 cleanse:1,
 cooldown:4
 },
 passive:{
 name:"На позитиве",
 teamResilience:10
 },
 ultimate:{
 name:"Все свои",
 teamHeal:30,
 cleanse:2
 },
 counters:["damir","mustafa"],
 weakAgainst:["akim","danil"],
 synergy:["insaf","danis"],
 quote:"Пацаны, давайте без негатива"
},

alan:{
 title:"Максимовский медведь",
 active:{
 name:"Медвежья хватка",
 damage:180,
 resilienceDamage:30,
 cooldown:4
 },
 passive:{
 name:"Не буди медведя",
 attackPerLost20HP:10
 },
 ultimate:{
 name:"Медвежья ярость",
 damage:280
 },
 counters:["damir","danis"],
 weakAgainst:["danil","mustafa"],
 synergy:["michel","insaf"],
 quote:"Не буди медведя"
},

gleb:{
 title:"Пятница",
 active:{
 name:"Гуляем до утра",
 damage:140,
 debuff:"sleep",
 duration:2,
 cooldown:3
 },
 passive:{
 name:"Непредсказуемый",
 chance:25,
 resilienceDamage:15
 },
 ultimate:{
 name:"Последний автобус",
 damage:220,
 selfEnergyLoss:30
 },
 counters:["michel","mustafa"],
 weakAgainst:["alan","insaf"],
 synergy:["ilnar","danil"],
 quote:"Ну чё, по одной?"
},

mark:{
 title:"Подача 102",
 active:{
 name:"Мощная подача",
 damage:170,
 resilienceDamage:20,
 cooldown:3
 },
 passive:{
 name:"На реакции",
 bonusAfterDodge:30
 },
 ultimate:{
 name:"Матчбол",
 damage:250,
 finishingDamage:300
 },
 counters:["michel","gleb"],
 weakAgainst:["damir","insaf"],
 synergy:["danil","ivan"],
 quote:"Ну что, ещё по сету?"
},

alexander:{
 title:"Стальной характер",
 active:{
 name:"Железный натиск",
 damage:190,
 armorPenetration:35,
 cooldown:3
 },
 passive:{
 name:"Закалка",
 blockFirstDebuff:true,
 resilienceOnCrit:15
 },
 ultimate:{
 name:"Предел возможностей",
 damage:280,
 defenseBonus:25,
 duration:2
 },
 counters:["insaf","alan","damir"],
 weakAgainst:["danil","mustafa"],
 synergy:["michel","akim"],
 quote:"Пошёл нахуй отсюда!"
},

ainur:{
 title:"Системный сбой",
 active:{
 name:"Ошибка 404",
 damage:120,
 skillBlock:2,
 cooldown:4
 },
 passive:{
 name:"Антивирус",
 debuffResistance:30
 },
 ultimate:{
 name:"Взлом системы",
 removeBuffs:true,
 enemyCooldownIncrease:2
 },
 weakness:"epilepsy",
 counters:["alexander","alan","michel"],
 weakAgainst:["danil","mark"],
 synergy:["alan","mustafa"],
 quote:"У меня всё работает"
},

ivan:{
 title:"Без тормозов",
 active:{
 name:"Тейлвип",
 damage:160,
 dodge:100,
 cooldown:3
 },
 passive:{
 name:"На колёсах",
 dodge:25,
 energyOnDodge:10
 },
 ultimate:{
 name:"Безумный трюк",
 hits:3,
 damagePerHit:90,
 selfResilienceLoss:20
 },
 counters:["alan","akim","alexander"],
 weakAgainst:["damir","ainur"],
 synergy:["mark","danil"],
 quote:"Бля, ебло в кровь разбил((("
},

leha:{
 title:"Душа тусовки",
 active:{
 name:"У меня есть запас",
 heal:15,
 energy:20,
 cooldown:3
 },
 passive:{
 name:"Запасливый",
 extraConsumableSlots:1
 },
 ultimate:{
 name:"Продолжение банкета",
 teamEnergy:25,
 teamResilience:15
 },
 counters:["gleb","mustafa"],
 weakAgainst:["alexander","ainur"],
 synergy:["gleb","mark","alan"],
 quote:"Пацаны, ещё не расходимся"
},

nikolay:{
 title:"Ледовый хищник",
 active:{
 name:"Силовой приём",
 damage:160,
 speedReduction:25,
 duration:2,
 cooldown:3
 },
 passive:{
 name:"Вратарь",
 initialShield:15
 },
 ultimate:{
 name:"Овертайм",
 damage:230,
 teamDamageReduction:25,
 duration:2
 },
 counters:["ivan","danil","mark"],
 weakAgainst:["ainur","mustafa"],
 synergy:["alan","michel"],
 quote:"До финальной сирены!"
},

kamil:{
 title:"Моторист",
 active:{
 name:"Капремонт",
 heal:20,
 energy:30,
 cooldown:3
 },
 passive:{
 name:"Золотые руки",
 durabilityProtection:25
 },
 ultimate:{
 name:"Турбонаддув",
 teamAttackBonus:25,
 teamSpeedBonus:25,
 duration:3
 },
 counters:["mustafa","gleb"],
 weakAgainst:["ainur","danil"],
 synergy:["damir","insaf","alan"],
 quote:"Я не гинеколог, но это песда"
},

fidan:{
 title:"Фейс-контроль",
 active:{
 name:"Вход запрещён",
 damage:160,
 swapBlock:2,
 cooldown:3
 },
 passive:{
 name:"Дисциплина",
 debuffDurationReduction:1
 },
 ultimate:{
 name:"Жёсткий контроль",
 damage:240,
 itemBlock:2
 },
 counters:["leha","gleb","ivan"],
 weakAgainst:["ainur","mustafa"],
 synergy:["damir","insaf","kamil"],
 quote:"Ты сегодня не проходишь"
},

danil2:{
 title:"Братская связь",
 active:{
 name:"Брат за брата",
 damage:150,
 allyDamageReduction:30,
 cooldown:3
 },
 passive:{
 name:"Свой человек",
 attackOnAllyDefeat:15
 },
 ultimate:{
 name:"Ответка",
 damage:240,
 teamResilience:25
 },
 counters:["gleb","mark"],
 weakAgainst:["mustafa","alexander"],
 synergy:["danis"],
 quote:""
},

leysan:{
 title:"Двужуха ЧК",
 active:{
 name:"Двужуха",
 damage:110,
 attackReduction:20,
 resilienceReduction:20,
 duration:2,
 cooldown:3
 },
 passive:{
 name:"На своей территории",
 arena:"black-square",
 speedBonus:15,
 resilienceBonus:15
 },
 ultimate:{
 name:"Переполох на ЧК",
 removeTeamBuffs:1,
 enemyTeamEnergyLoss:25
 },
 counters:["alan","akim","insaf"],
 weakAgainst:["ainur","fidan"],
 synergy:["michel","gleb","ilnar"],
 quote:"Съебались с моего падика!"
},

radmir:{
 title:"Татарский характер",
 active:{
 name:"Дело принципа",
 damage:165,
 attackReduction:15,
 duration:2,
 cooldown:3
 },
 passive:{
 name:"Не отступлю",
 lowHealthDefenseBonus:20
 },
 ultimate:{
 name:"Последний аргумент",
 damage:240,
 resilience:25
 },
 weakness:"asthma",
 counters:["gleb","leha","mustafa"],
 weakAgainst:["insaf","alexander"],
 synergy:["damir","fidan"],
 quote:"Мне блять бутылкой по голове прилетало!"
}

};

window.OSW_WEAKNESSES = {

 asthma:{
 name:"Астма",
 chance:10,
 duration:2,
 speedReduction:30,
 attackReduction:20,
 item:"inhaler"
 },

 heart:{
 name:"Проблемы с сердцем",
 chance:10,
 duration:2,
 speedReduction:40,
 skillBlock:2,
 item:"heart_pills"
 },

 epilepsy:{
 name:"Эпилепсия",
 chance:10,
 skipTurn:1,
 item:"ainur_pills"
 }

};

window.OSW_SYNERGIES = [

 {
 name:"Гаражные братья",
 characters:["damir","kamil"],
 defenseBonus:10,
 resilienceBonus:10
 },

 {
 name:"Братья",
 characters:["danis","danil2"],
 attackBonus:10,
 defenseBonus:10
 }

];

console.log(
 "OSW Ability Database:",
 Object.keys(window.OSW_ABILITIES).length,
 "characters loaded"
);

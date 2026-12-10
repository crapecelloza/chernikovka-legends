/* Obsidian Software Works
   CHERNIKOVKA: LEGENDS
   STREET SURVIVAL 0.9.6
   Character Database
*/

window.OSW_CLASSES = [
 "Боец",
 "Берсерк",
 "Ассасин",
 "Разрушитель",
 "Дуэлянт",
 "Танк",
 "Страж",
 "Тяжеловес",
 "Выживальщик",
 "Контратакующий",
 "Тактик",
 "Хаос",
 "Контролёр",
 "Манипулятор",
 "Провокатор",
 "Медик",
 "Харизматик",
 "Лидер",
 "Снабженец",
 "Энергетик"
];

window.OSW_RARITIES = {
 common: {name:"Обычная",color:"#999999",rank:1},
 uncommon: {name:"Необычная",color:"#56bd69",rank:2},
 rare: {name:"Редкая",color:"#529bff",rank:3},
 superrare: {name:"Сверхредкая",color:"#38c9d8",rank:4},
 epic: {name:"Эпическая",color:"#a66aff",rank:5},
 mythic: {name:"Мифическая",color:"#ed5267",rank:6},
 legendary: {name:"Легендарная",color:"#eebd45",rank:7},
 ultra: {name:"Ультраредкая",color:"#f18d36",rank:8},
 obsidian: {name:"Обсидиановая",color:"#8862d5",rank:9},
 unique: {name:"Уникальная",color:"#ec65cb",rank:10}
};

window.OSW_CHARACTERS = [

["damir","Дамир","Контролёр","epic",440,100,90,65,85],
["danil","Данил","Ассасин","obsidian",300,110,30,180,45],
["ilnar","Ильнар","Хаос","epic",350,105,60,100,55],
["akim","Аким","Боец","mythic",390,150,55,80,65],
["mustafa","Мустафа","Тактик","rare",340,95,75,115,80],
["insaf","Инсаф","Танк","legendary",550,85,140,40,100],
["danis","Данис","Выживальщик","epic",420,125,85,85,75],
["michel","Мишель","Харизматик","legendary",380,75,65,120,90],
["alan","Алан","Берсерк","legendary",500,135,100,45,95],
["gleb","Глеб","Провокатор","rare",340,105,45,130,50],
["mark","Марк","Дуэлянт","superrare",360,120,55,145,75],
["alexander","Александр","Разрушитель","legendary",440,155,85,95,95],
["ainur","Айнур","Манипулятор","ultra",260,55,25,110,60],
["ivan","Иван","Контратакующий","epic",350,115,50,170,80],
["leha","Лёха","Снабженец","uncommon",330,90,55,125,65],
["nikolay","Николай","Страж","epic",410,125,95,105,85],
["kamil","Камиль","Энергетик","mythic",380,95,80,90,85],
["fidan","Фидан","Контролёр","mythic",430,130,95,110,95],
["danil2","Данил","Страж","superrare",420,110,90,95,85],
["leysan","Лейсан","Провокатор","mythic",320,80,45,155,90],
["radmir","Радмир","Дуэлянт","superrare",380,115,75,120,80]

].map(c => ({
 id:c[0],
 name:c[1],
 role:c[2],
 rarity:c[3],
 hp:c[4],
 atk:c[5],
 def:c[6],
 spd:c[7],
 resilience:c[8],
 energy:100,
 image:"./"+c[0]+".webp"
}));

console.log(
 "OSW Character Database:",
 window.OSW_CHARACTERS.length,
 "characters loaded"
);

'use strict'
// El mundo: qué hay, dónde está, y por dónde se puede pasar. Unidades: una persona mide ~1.2.
const SUELO=.55,LIM={x0:-30,x1:620,z0:-52,z1:252,z2:560},ZN=-78 // al norte de ZN hay hielo
// Cada isla se mide en su propio plano; BLOQUES dice cuánto se corre entera al ponerla en el mar. Lo que flota entre islas se separa en la misma proporción.
// También sirve para traer las partidas guardadas de cuando las islas estaban más juntas
const BLOQUES=[[12,2,27],[54,15,13],[40,59,14],[86,54,14],[67,34,7],[22,36,7],[63,72,7],[100,26,7],[157,43,28],[140,115,20],[193,95,24],[226,150,24],[118,30,7],[130,72,7],[172,72,7],[168,130,7],[122,142,7],[212,60,7],[113,-72,16],[84,-97,9],[142,-94,9],[130,-124,9],[101,-148,32],[40,207,34],[78,196,7],[20,170,7],[217,226,26],[184,238,7],[240,204,7]]
const separa=(x,z)=>{const d=hypot(x-16,z-4),k=d<14?1:(14+(d-14)*1.5)/d;return[16+(x-16)*k,4+(z-4)*k]}
function aleja(x,z){for(const [a,b,r] of BLOQUES)if(hypot(x-a,z-b)<r){if(a===12)return[x,z];const [u,v]=separa(a,b);return[x+round(u-a),z+round(v-b)]}return separa(x,z)}
const lejano=([x,z,...q])=>[...aleja(x,z),...q]
// Una losa de piedra cortada a mano
const LOSA=n=>pr('losa'+n,()=>{const g=new T.CylinderGeometry(.47,.52,1,18),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),a=atan2(z,x),k=.95+.1*sin(a*3+n*2)+.08*sin(a*5+n*5);p.setX(i,x*k);p.setZ(i,z*k)}g.computeVertexNormals();return g})
const CUPULA=()=>pr('cup',()=>new T.LatheGeometry([[1.06,0],[1.0,.04],[.86,.2],[.6,.5],[.34,.78],[.12,.95],[0,1]].map(p=>new T.Vector2(...p)),20)),AROB=()=>pr('arob',()=>{const g=new T.TorusGeometry(1,.028,6,28);g.rotateX(PI/2);return g})
// ---------- El pueblo. Calles: [medio ancho, punto, punto…]. Casas: [x,z,ancho,alto,giro]. Montes: [x,z,radio,alto]
const PX=13,INICIO=[-46,-14]
const CALLES=[[1.9,[12.5,4],[6,3],[-1,2.8],[-9,2.6],[-16,3.4],[-22,2],[-30,-2],[-38,-8],[-45,-13]],[1.5,[-22,2],[-21,-7],[-15,-14],[-6,-17],[3,-15],[8,-8],[8,0]],[1.6,[-22,2],[-25,10],[-21,18],[-12,21],[-3,19],[4,14],[8,7]],[1.4,[-38,-8],[-43,1],[-41,11],[-34,16],[-25,10]],[1.4,[-38,-8],[-35,-17],[-27,-21],[-15,-14]],[1.1,[-2,2.8],[-2,-7],[-5,-17]],[1.1,[-9,2.6],[-11,11],[-12,21]],[1.2,[-6,-17],[-7.8,-20.5],[-7.8,-22.6]],[1.1,[-27,13],[-28.4,20],[-28.6,26.6]]],PLAZAS=[[7,2,5.4],[-22,2,5.2],[10,8,2.6]]
// La primera es la casa del padre (sale en el comienzo); la segunda y la tercera, el rincón donde empieza la historia
const CASITAS=[[-4,0,1.95,1.5,0],[-46.6,-16.9,2.7,1.9,0.25],[-49.2,-13.2,2.4,1.6,1.2],[-7.6,-1.2,2.3,2.1,0.08],[1.6,-1.9,2.4,1.8,-0.12],[5.4,-5.6,2.6,2.4,0.2],[1.6,6.6,2.4,1.5,0.3],[-5.4,6.4,2.5,1.9,-0.1],[-12.7,-1.5,2.3,1.7,0],[-14,7.8,2.5,1.6,1.7],[-24.9,-4.7,2.5,1.7,-0.6],[-30.3,4.3,3.1,2.4,1],[-34.1,0.7,2.4,1.5,0.9],[-29.2,-7,2.7,2.5,0.9],[-33.3,-9.7,2.7,1.4,1],[-43.5,-5.8,2.8,1.5,0.9],[-39.5,-14.2,2.3,1.9,0.9],[-47.4,-8.6,2.5,2,0.8],[-17.4,-4.7,2.6,1.4,-0.2],[-24.7,-10.1,2.2,1.4,0.9],[-21,-13.3,3,1.9,0.7],[-13.8,-8.2,2.4,2.3,0.8],[-14.9,-18.9,2.3,2.3,0.2],[-10.1,-11.9,2.3,2.3,2],[-10.4,-20.3,3,2.2,0.4],[-5.2,-20.5,2.5,2.2,-0.3],[-0.5,-19.8,2.2,2.2,-0.1],[0.8,-10.7,2.7,1.8,1.2],[-19.6,9.7,2.6,1.9,-0.3],[-27.4,15.7,2.8,1.4,0.6],[-17.7,14.4,3.1,2,0.5],[-22.3,22,2.9,1.4,1.1],[-17,23.7,2.9,2.1,1.2],[-11,25.5,2.6,1.4,1.9],[-6.4,24.1,2.6,2.4,1.9],[-7.6,15.1,3.1,2.3,0.2],[-2.8,12.4,2.7,1.9,0.6],[-39,2.4,2.4,2,-0.4],[-46.3,-1.6,3.1,1.6,0.9],[-47.7,3.6,3,2.1,1.7],[-36.9,7.1,2.6,2.4,0.2],[-45.8,8.9,2.5,2,1.8],[-43.5,14.4,2.4,1.8,0.8],[-39.9,17.7,2.8,2.3,0.8],[-34.2,11.1,3,1.4,1.1],[-32,19,2.6,2.2,0.7],[-31.1,-14.1,2.2,2.3,-0.2],[-37.2,-21.4,3.1,2.2,0.5],[-31.9,-23.3,2.4,2.3,0.5],[-26.8,-16.7,2.9,1.5,0.5],[-24.9,-24.6,2.3,1.4,-0.6],[-20.5,-22.7,3,1.8,-0.5],[-6.4,-6,2.4,1.4,1.5],[-7.7,10.3,2.3,2.1,-0.3],[-30.6,29.4,2.5,1.6,.3],[-26.2,32.2,2.2,2.1,.1],[-46.8,18.6,2.4,2.1,.7],[-52.6,5.6,2.3,1.5,1.3],[-42.6,-20.2,2.4,1.5,.5]]
// La iglesia grande, al final de su propia calle: [x, z, giro, tamaño]
const IGLESIA=[-8.4,-26.4,.12,1]
const POSTES=[[10.2,5.7],[1.1,0.9],[-8.5,4.6],[-17.4,1],[-27.6,1.5],[-33.4,-7.1],[-43.4,-9.4],[-18.2,-7.8],[-12.9,-16.4],[-3.7,-14.8],[6.1,-13.5],[-25.2,13.4],[-17.1,17.5],[-8.2,21.9],[-0.9,15.4],[-44.2,2.5],[-39.7,10.1],[-32,16.5],[-32.5,-16.6],[-24,-21]]
const MONTES=[[-68,-4,17,9],[-64,-26,18,10],[-64,18,17,8],[-47,-37,14,6],[-47,41,15,7],[-84,-14,24,14],[-86,20,24,13]]
const tramo=(x,z,a,b)=>{const u=b[0]-a[0],v=b[1]-a[1],k=clamp(((x-a[0])*u+(z-a[1])*v)/(u*u+v*v),0,1);return hypot(x-a[0]-u*k,z-a[1]-v*k)}
// Distancia al borde de la calle más cercana: negativo es estar en la calle
const calle=(x,z)=>{let d=99;for(const [a,b,r] of PLAZAS)d=min(d,hypot(x-a,z-b)-r);for(const [w,...p] of CALLES)for(let i=1;i<p.length;i++)d=min(d,tramo(x,z,p[i-1],p[i])-w);return d}
const monte=(x,z)=>{let y=0;for(const [a,b,r,h] of MONTES){const k=1-hypot(x-a,z-b)/r;if(k>0)y=max(y,h*(k*k*(3-2*k)*.8+.2*min(1,k*7)))}return y}
const muelle=(x,z)=>x>PX-.5&&x<19.4&&abs(z-4)<.95
// El malecón: la parte del pueblo que da al muelle
const enPuerto=(x,z)=>x>-5&&x<PX&&z>-8.5&&z<12
// ---------- Islas: uniones de círculos [x,z,radio]. t: qué cosas tiene
const ISLAS=[
{id:'palmera',n:'Cayo Palmera',c:[[52,14,5.2],[56.5,16.5,3.6]],cosas:[['coco',49.6,12.4],['coco',52.6,10.6],['coco',57.8,17.6],['madera',55.6,14],['fruta',50,16.6],['madera',58,15]]},
{id:'sal',n:'Cala de la Sal',c:[[40,58,6.2],[34.6,61.4,4.4],[45,61.6,3.6]],cosas:[['fuente',36.4,56.6],['madera',34,63.6],['madera',45.8,63],['fruta',33,60],['fruta',42.4,54.4],['madera',44,57.4],['coco',46.4,60.6]]},
{id:'faro',n:'Punta Faro',c:[[84,52,6.4],[89,56.4,4.2]],cosas:[['madera',80.4,54.6],['madera',90.4,58.4],['fruta',86.4,48.4],['coco',91.2,55],['madera',88,53]]},
{id:'a',n:'Islote',c:[[67,34,2.8]],cosas:[['cofre',67,34],['coco',65.5,33.2]]},
{id:'b',n:'Islote',c:[[22,36,2.6]],cosas:[['madera',22.6,36.6],['fruta',21,35.2]]},
{id:'c',n:'Islote',c:[[63,72,2.8]],cosas:[['cofre',63,72],['madera',64.4,73]]},
{id:'d',n:'Islote',c:[[100,26,3]],cosas:[['cofre',100,26],['coco',98.6,25],['fruta',101.4,27.2]]},
{id:'tortuga',n:'Bahía Tortuga',c:[[152,40,12.3],[164.5,49,6.4]],cosas:[['coco',168.4,46.4],['fruta',160.6,52.6]]},
{id:'cabezas',n:'Isla de las Cabezas',c:[[140,112,8],[149,119,7],[132,120,5.4]],cosas:[['coco',145.4,106.8],['madera',134.6,107.6],['fruta',153.6,121],['madera',148,124],['fruta',129,122.4],['coco',135,123]]},
{id:'barcos',n:'Cementerio de barcos',c:[[196,92,4.8]],cosas:[['cofre',194.6,90],['madera',198.6,93.6],['madera',193.6,94.4]]},
{id:'lobo',n:'El Refugio',c:[[226,148,10],[236.4,157,7],[215.4,157,6]],cosas:[['coco',233.4,143.4],['fruta',240.4,159.6],['madera',212.4,159.6],['fruta',219,143.4],['fuente',237.6,155],['madera',222,154.6]]},
{id:'e',n:'Islote',c:[[118,30,3]],cosas:[['cofre',118,30],['coco',116.6,29]]},
{id:'f',n:'Islote',c:[[130,72,3.2]],cosas:[['fruta',130.6,73],['madera',129,71],['coco',131.6,70.6]]},
{id:'g',n:'Islote',c:[[172,72,3]],cosas:[['cofre',172,72],['madera',173.4,73]]},
{id:'h',n:'Islote',c:[[168,130,3.2]],cosas:[['cofre',168,130],['coco',166.6,129],['fruta',169.6,131]]},
{id:'i',n:'Islote',c:[[122,142,3]],cosas:[['cofre',122,142],['madera',123.4,143]]},
{id:'j',n:'Islote',c:[[212,60,3]],cosas:[['cofre',212,60],['coco',210.8,59]]},
{id:'boca',t:'hielo',n:'Boca Fría',c:[[110,-74,7],[117.4,-69.6,4.8]],cosas:[['madera',106,-71],['madera',113.6,-78],['madera',119,-67.4],['madera',105.6,-76.6],['cofre',119.6,-71.6]]},
{id:'h1',t:'hielo',n:'Roca del Oso',c:[[84,-97,4.6]],cosas:[['madera',82,-95],['madera',86.4,-98.6]]},
{id:'h2',t:'hielo',n:'Roca del Zorro',c:[[142,-94,4.8]],cosas:[['madera',144,-92.4],['madera',140.4,-97]]},
{id:'h3',t:'hielo',n:'Roca del Búho',c:[[130,-124,4.6]],cosas:[['madera',128,-122.4],['cofre',132.4,-125.6]]},
{id:'primera',t:'hielo',n:'El barco helado',c:[[98,-150,8.4],[105.6,-144.4,5.4]],cosas:[['cofre',93.6,-153.6],['madera',103,-142.4],['madera',108,-143]]},
{id:'brasa',t:'fuego',n:'Isla Brasa',c:[[38,206,15.4],[54,214.6,8.4],[27,219,8],[23.6,196,7.4],[52,197,6]],cosas:[['fruta',57.6,218],['coco',59.4,212.6],['madera',29,223],['fruta',24.4,221.6],['madera',20.4,193.4],['madera',55,194.4],['fuente',49.6,217.6],['cofre',19.6,199.4]]},
{id:'k',t:'fuego',n:'Islote',c:[[78,196,3.2]],cosas:[['cofre',78,196],['madera',79.6,197.2]]},
{id:'l',t:'fuego',n:'Islote',c:[[20,170,3]],cosas:[['madera',20.6,171],['fruta',19,169.4]]},
// Las nuevas van al final: lo que ya recogió cada partida se guarda por su lugar en esta lista
{id:'callada',t:'niebla',n:'Isla Callada',c:[[216,222,9],[227,230,7],[208,232,6]],cosas:[['fuente',222.6,224],['madera',231.6,227],['fruta',204.6,229.6],['madera',212,214.6],['coco',209.4,217.6]]},
{id:'m',t:'niebla',n:'Islote',c:[[184,238,3.4]],cosas:[['cofre',182.4,237],['madera',185.6,236.6]]},
{id:'n',t:'niebla',n:'Islote',c:[[240,204,3.4]],cosas:[['madera',238.4,205],['fruta',241.6,206]]},
// El mar de Levante y el del Sur (1.15). fija: ya están en su sitio, no se corren. casas: [x,z,ancho,alto,giro]; calles: [medio ancho, puntos…]; pasos: puentes y muelles [x,z,x,z,medio ancho]; puestos: [x,z,color]; verde: [palmeras, árboles, matas]
{id:'coral',fija:1,n:'Puerto Coral',c:[[470,40,13],[485,50,8.5],[457,52,8]],casas:[[463.4,36.2,2.5,1.9,.5],[468.4,32.4,2.4,1.5,.1],[473.8,32.2,2.7,2.2,-.1],[478.4,35.6,2.4,1.6,-.4],[454.6,48,2.5,1.7,.6],[452.8,53.6,2.3,1.5,1],[486.8,45.2,2.6,2.1,-.2],[490,50.2,2.3,1.5,-.5],[482.4,52.4,2.4,1.7,.2]],
 tonos:['#f2a7a0','#fdf0d5','#7fc4bd','#f3c39a','#e88d9d'],tejas:['#c44f36','#2f7f86','#b5432e'],calles:[[1.3,[470.4,56],[470.4,47],[470,42.4]],[1,[470,42.4],[464.6,39],[460,46],[456.6,51]],[1,[470,42.4],[476.4,38.6]],[1,[472,45],[480,47.6],[487,48.4]]],plaza:[470,42.6,4],pasos:[[470.4,52,470.4,60,.95]],puestos:[[466,46.6,'#e4572e'],[475.4,45,'#2f7f86'],[474.2,38,'#e0a02e']],luces:[[472.2,51],[466.6,41],[474.6,41.6],[458.4,48.6],[484,48.4]],verde:[15,5,42],
 cosas:[['coco',462.6,28.8],['coco',491,54.6],['fruta',477.2,31.2],['madera',451.4,57],['fuente',481,42.2],['fruta',461,57]]},
{id:'molinos',fija:1,n:'Villa Molinos',c:[[520,205,13.5],[507,217,9],[535,198,8.5]],casas:[[514.8,203,2.6,1.9,.5],[521.4,198.8,2.4,1.5,0],[527.6,202.4,2.6,2.2,-.4],[528.8,209.4,2.3,1.6,-.4],[505.6,211.4,2.5,1.7,.4],[502.2,217.6,2.4,1.5,.8],[508.6,221,2.6,2.1,.3],[537.6,200.6,2.4,1.6,.1]],
 tonos:['#f0dfb8','#e8c48a','#d9a066','#f6e3bd'],tejas:['#a5803c','#8f3b3b','#b98a3e'],calles:[[1.3,[523,216],[522.4,210],[521,206]],[1.1,[521,206],[513,208],[506,215]],[1,[521,206],[526,205.6],[533,203.4],[537,203.6]]],plaza:[521,206,3.6],pasos:[[523,216.6,523,225,.95]],puestos:[[517,209.8,'#e0a02e'],[525.2,212,'#c76b52']],luces:[[524.8,215.6],[518.2,203.4],[510,212],[532.4,205.6]],molinos:[[513.6,196.6],[526.4,194.2],[539.4,194]],trigo:[[518.6,193.8,4.6,2.4,.1],[533.2,193.4,3.4,2.8,-.2],[500.4,211.8,3,2.6,.5],[512.4,215,3.4,2.6,-.1]],verde:[7,9,34],
 cosas:[['fruta',510,199.6],['fuente',516.8,206.4],['madera',529.4,212.8],['coco',501,223],['fruta',541.6,198.6]]},
{id:'pasarelas',fija:1,n:'Las Pasarelas',c:[[150,440,7.5],[167,434,6.5],[158,458,6.5],[138,454,5.6],[176,449,5.4]],casas:[[146.4,436.8,2.4,1.6,.5],[151.6,435,2.5,1.9,-.1],[164.6,431.2,2.4,1.5,.2],[170.6,433.8,2.3,1.9,-.4],[156,455.8,2.5,1.9,.4],[161.6,458.6,2.2,1.4,-.2],[136,452,2.4,1.6,.6],[176.4,447.2,2.3,1.5,0]],
 tonos:['#b98a5e','#c9995c','#a87a52','#d8b277'],tejas:['#8d6a34','#a37c40','#6f5a3a'],calles:[[.9,[143.6,440.6],[150,441],[156,438.6]],[.8,[150,441],[152,446]],[.8,[150,441],[145,446.6]],[.8,[161.4,436],[167,436.4],[171,439]]],plaza:[150,441.4,2.6],pasos:[[155.4,438.6,162.4,436.2,.85],[151.8,445.4,155.8,453,.85],[145.8,445,140.8,450.4,.85],[170.4,438.4,173.8,445,.85],[144.6,439.6,137.4,436.6,.95]],puestos:[[153.4,442.6,'#57a868']],luces:[[147.4,443.4],[163.2,434.4],[158.6,453.6],[173.6,447.2],[139.8,452.6]],verde:[11,0,30],
 cosas:[['madera',141,456.4],['madera',163,461],['fruta',179,451],['coco',168.6,429.6],['fuente',146.6,441.4],['madera',154.6,461.6]]},
{id:'herradura',fija:1,n:'Cala Herradura',c:[[421.4,133.4,4.4],[419.4,122.6,4.9],[411.4,118.8,5.1],[403.4,122.4,5.1],[401,130.6,5.1],[404.4,138.4,4.9],[411.6,130,2],[423.4,128,4.3]],verde:[14,3,30],cosas:[['cofre',411.6,130],['coco',400,134],['madera',419.6,125],['fruta',404.4,139],['coco',411,117.4]]},
{id:'selva',fija:1,n:'Selva Vieja',c:[[420,300,14],[436,311,10],[405,312,9]],calles:[[.9,[421.6,313.4],[422.4,308],[420,304],[420,298]],[.6,[422.4,308],[431,310],[437,314.4]]],verde:[14,38,120],cosas:[['cofre',420,296.4],['fruta',428.6,305],['fruta',410.6,309],['fruta',437,315],['madera',401,316],['madera',441,307],['fuente',414.6,303.4],['coco',427.6,288.6]]},
{id:'ballena',fija:1,t:'hielo',n:'Costa Ballena',c:[[250,-150,8.4],[261,-144,5.4],[241.6,-143.6,4.6]],verde:[0,0,0],cosas:[['madera',246,-155],['madera',262.6,-143],['cofre',240.8,-144]]},
{id:'flores',fija:1,n:'Isla de las Flores',c:[[345,96,7.4],[353.6,101.6,5.4]],casas:[[343.4,93.4,2.4,1.5,.4]],tonos:['#f6e3bd'],tejas:['#8f3b6b'],calles:[[.8,[344.6,95.4],[347.4,98.6],[353.4,101.8]]],luces:[[346.4,94.6]],verde:[4,4,10],flores:10,cosas:[['fruta',350.6,104],['fruta',340,98],['coco',356,99]]},
{id:'gemelas',fija:1,n:'Las Gemelas',c:[[270,430,7.4],[287,437,6.4]],calles:[[.8,[270,430],[275.6,432.4]],[.8,[282,435],[287,437]]],pasos:[[275.8,432.4,282.2,435,.8]],verde:[14,4,34],cosas:[['cofre',289.4,439.4],['madera',266.4,433],['fruta',270,425.4],['coco',285,440]]},
{id:'cuervo',fija:1,t:'niebla',n:'Punta Cuervo',c:[[60,420,7.4],[52.4,427.8,5.6]],verde:[0,0,16],cosas:[['cofre',58.4,416.2],['madera',63,424],['madera',50.4,430]]},
{id:'tambor',fija:1,t:'fuego',n:'Isla Tambor',c:[[560,380,9.4],[572,389,6.4]],verde:[0,0,0],cosas:[['cofre',574,391.4],['madera',554.6,384],['fuente',563.4,384.6],['madera',566,374]]},
{id:'banco',fija:1,n:'Banco Largo',c:[[413,462,3.8],[418.4,459,4],[424.6,457.4,4],[431,457.4,4.2],[437.4,459,4],[443,462.4,3.6]],verde:[12,0,12],cosas:[['madera',414,463],['madera',427.6,456.6],['madera',442.6,463.4],['coco',420.6,457.4],['coco',436.4,460.4]]},
...[[400,8],[560,112],[452,188],[362,402],[222,502],[500,482],[98,512],[602,292]].map(([x,z],i)=>({id:'o'+i,fija:1,n:'Islote',c:[[x,z,3.1]],verde:[2,0,5],cosas:[i%2?['fruta',x-1.2,z+.9]:['cofre',x+.4,z+.3],['madera',x+1.4,z-1]]}))]
// Dónde pasa cada tramo de la Urraca (urraca.js), ya en el mar: ahí no crece nada
const TRAMOS_L=[[68,22.7],[163.2,42.2],[110.1,76.3],[116.3,69.3],[118.7,77.1],[105.8,286.4],[11.4,5.2]]
// Desplazar cada isla a su sitio. v: sus medidas en su propio plano; d: cuánto se corre
for(const I of ISLAS){const [x,z]=I.c[0],[u,v]=I.fija?[x,z]:aleja(x,z);I.d=[u-x,v-z];I.v=I.c;const m=([a,b,...q])=>[a+I.d[0],b+I.d[1],...q];I.c=I.c.map(m);I.cosas=I.cosas.map(([t,...q])=>[t,...m(q)])}
// La costa del pueblo. Al este queda el malecón de piedra, libre para los barcos; al oeste, los montes
const PLAYA=[[-12,0,23.5],[-14,17,14],[-8,-17,13],[-30,-12,21],[-32,14,22],[-52,0,30],[-62,-30,26],[-62,32,26],[-90,0,45]]
const TIERRA=[...ISLAS.flatMap(i=>i.c),...PLAYA],PUENTES=ISLAS.flatMap(I=>I.pasos||[])
const ROCAS=[[72,49,1.1],[73.6,55,1.3],[70,58.6,1],[93,66,1.2],[97,63,1.4],[96,69.6,1.1],[101,70,1.3],[60,26,1],[30,48,1.1],[47,40,1.2],[76,40,1.2],[88,38,1.1],[104,46,1.4],[54,82,1.2],[80,72,1.3],[86,75,1.1],[180,58,1.3],[184,62,1],[150,84,1.2],[155,88,1.3],[125,50,1.1],[200,70,1.2],[136,92,1.1],[160,112,1.2],[178,122,1.3],[110,120,1.2],[190,40,1.3],[96,-60,1.5,1],[126,-58,1.8,1],[134,-76,1.4,1],[90,-80,1.7,1],[100,-100,1.9,1],[118,-104,1.5,1],[150,-110,2,1],[74,-114,1.6,1],[146,-134,1.8,1],[70,-140,2.1,1],[122,-140,1.7,1],[160,-84,1.6,1],[66,212,1.2],[62,204,1],[34,230,1.3],[12,206,1.4],[44,186,1.1],[68,224,1.2]].map(lejano).concat([[497,38,1.3],[446,40,1.2],[449,63,1.1],[504,196,1.2],[546,210,1.3],[495,224,1.1],[142,430,1.1],[184,440,1.2],[150,468,1.2],[392,120,1.2],[428,112,1.3],[402,294,1.4],[452,304,1.2],[424,328,1.3],[364,110,1.2],[336,108,1],[259,422,1.2],[296,428,1.1],[72,412,1.3],[43,420,1.2],[66,434,1.1],[546,372,1.4],[582,380,1.3],[566,400,1.2],[428,468,1.1],[405,456,1],[238,-162,1.9,1],[270,-154,1.7,1],[232,-136,1.5,1],[380,60,1.2],[430,80,1.3],[520,120,1.2],[470,260,1.3],[320,380,1.2],[210,440,1.2],[490,420,1.3],[590,200,1.2]])
// El hielo que rodea al barco helado: solo se rompe con la quilla de hierro
const HIELOS=Array.from({length:26},(_,i)=>{const a=i/26*PI*2,q=19.4+(i%2)*.7;return{x:140+cos(a)*q,z:-217.6+sin(a)*q,r:2.5,roto:0}})
// Barcos hundidos: [x,z,giro]. Chocan como rocas
const PECIOS=[[186,84,.6],[204,83,2.2],[207,97,-.5],[189,102,1.4],[180,94,2.8],[199,106,.2]].map(lejano)
// Barcos quietos y muelles en el agua: [x,z,giro,largo,ancho]
const CHOCAN=[...PECIOS.map(q=>[...q,5,1.9]),...[[170.6,53.8,.5,4.4,1.6],[203.6,222.6,.3,3.2,1.25],[204.6,220,.9,3.2,1.25],[202.4,226,.1,3.2,1.25],[118.6,-64.6,.3,4,1.5],[64,215.2,0,5,1.7]].map(lejano),...PUENTES.map(([x,z,u,v,w])=>[(x+u)/2,(z+v)/2,atan2(z-v,u-x),hypot(u-x,v-z)+w,w*2+.1])]
const NIEBLA={x:149,z:123,r:11},PESCA=[[45,28],[60,48],[30,70],[74,64],[78,24],[52,66],[36,26],[128,46],[158,64],[152,100],[178,78],[128,130],[214,110],[128,-46],[100,-88],[74,184],[8,218]].map(lejano).concat([[446,70],[500,66],[495,186],[548,226],[128,440],[186,426],[392,140],[448,290],[362,88],[258,440],[74,430],[580,372],[440,472],[272,-138]])
// Distancia a tierra: negativo es dentro
const caja=(x,z)=>{const u=abs(x-4)-9,v=abs(z-1.75)-10.25;return hypot(max(u,0),max(v,0))+min(0,max(u,v))}
function orilla(x,z){let d=caja(x,z);for(const [a,b,r] of TIERRA)d=min(d,hypot(x-a,z-b)-r);return d}
// Lo mismo, solo al pueblo
const pueblo=(x,z)=>{let d=caja(x,z);for(const [a,b,r] of PLAYA)d=min(d,hypot(x-a,z-b)-r);return d}
const gradiente=(f,x,z)=>{const e=.05,a=f(x+e,z)-f(x-e,z),b=f(x,z+e)-f(x,z-e),l=hypot(a,b)||1;return[a/l,b/l]}
// Lo que hay en el agua sin ser tierra: el muelle, las rocas, los barcos quietos y el hielo
const escollo=(x,z,d=99)=>{d=min(d,max(PX-x,x-19.4,abs(z-4)-.95));for(const [a,b,r,hi] of ROCAS){const u=x-a,v=z-b,q=hypot(u,v)-r;if(q-r<d)d=min(d,hi?q-r*.12:q,hypot(u-r*(hi?.35:.6),v-r*(hi?-.2:.5))-r*(hi?.72:.6),hypot(u+r*(hi?.55:.5),v-r*(hi?.5:.6))-r*(hi?.6:.5))}for(const [a,b,g,L,w] of CHOCAN){const u=x-a,v=z-b,c=cos(g),s=sin(g),k=clamp(u*c-v*s,(w-L)/2,(L-w)/2);d=min(d,hypot(u-k*c,v+k*s)-w/2)}if(z<-180)for(const h of HIELOS)if(!h.roto)d=min(d,hypot(x-h.x,z-h.z)-h.r);return d}
const agua=(x,z)=>escollo(x,z,orilla(x,z))
// Un barco no es un punto: se revisan la proa, el centro y la popa, y si algo toca tierra, se aparta y gira
// Con «antes» (dónde estaba), si queda apretado entre dos cosas se queda quieto ahí en vez de temblar de una a otra
const aprieto=(b,L,w)=>max(0,...[.4,0,-.4].map(k=>(k?w*.8:w)-agua(b.x+cos(b.a)*L*k,b.z-sin(b.a)*L*k)))
function chocar(b,L,w,antes){const h=apartar(b,L,w);if(h&&antes){for(let i=0;i<8&&apartar(b,L,w)>.002;i++);const p=aprieto(b,L,w);if(p>.02&&aprieto(antes,L,w)<=p+.01)Object.assign(b,antes)}return h}
function apartar(b,L,w){let hit=0;const s=sin(b.a),c=cos(b.a);for(const k of[.4,0,-.4]){const x=b.x+c*L*k,z=b.z-s*L*k,m=k?w*.8:w,d=agua(x,z);if(d<m){const [gx,gz]=gradiente(agua,x,z),f=m-d;b.x+=gx*f;b.z+=gz*f;if(k)b.a+=clamp((gx*-s+gz*-c)*f/(L*k)*.9,-.12,.12);hit=max(hit,f)}}return hit}

// ---------- Escena y luz
// Desde Alto el suavizado lo hace graficos.js; pedirlo también aquí sería pagarlo dos veces
// shortcut: se decide al abrir; si se baja a Medio o Bajo, los bordes quedan suaves otra vez al volver a abrir el juego
let suavizado=true;try{suavizado=(JSON.parse(localStorage.getItem('manada-ajustes'))?.calidad??2)<2}catch{}
const ren=new T.WebGLRenderer({canvas:$('cv'),antialias:suavizado,stencil:true,powerPreference:'high-performance'}),scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,500)
ren.shadowMap.enabled=true;ren.shadowMap.autoUpdate=false;ren.shadowMap.type=T.PCFSoftShadowMap;scene.background=new T.Color()
const hemi=new T.HemisphereLight(),sol=new T.DirectionalLight('#fff',1);sol.castShadow=true;sol.shadow.mapSize.set(1024,1024);Object.assign(sol.shadow.camera,{left:-20,right:20,top:20,bottom:-20,near:1,far:110});sol.shadow.bias=-.0006;sol.shadow.normalBias=.04;sol.shadow.radius=1.6;hemi.layers.enableAll();sol.layers.enableAll();scene.add(hemi,sol,sol.target)
const luces=[0,1,2,3,4,5,6,7].map(()=>{const l=new T.PointLight('#ffa860',0,9,1.5);l.layers.enableAll();scene.add(l);return l}),FAROLES=[],FUEGOS=[]
const HORAS=[ // hora, mar hondo, orilla, cielo, rebote, fuerza, sol, fuerza
[0,'#1a3f7c','#2b7a9c','#8aa4ee','#262b58',.5,'#a9c4ff',.62],[.2,'#1a3f7c','#2b7a9c','#8aa4ee','#262b58',.5,'#a9c4ff',.62],[.28,'#5f7fa0','#e3b3a0','#ffd3c0','#84587c',.52,'#ffb184',.85],[.38,'#1b8fa3','#5fd6c4','#eaf3ff','#a98a86',.52,'#fff0cd',.86],[.68,'#1b8fa3','#5fd6c4','#eaf3ff','#a98a86',.52,'#ffeec6',.86],[.78,'#5c5f92','#ee9f80','#ffc4ae','#74477a',.52,'#ff9f66',.88],[.86,'#1a3f7c','#2b7a9c','#8aa4ee','#262b58',.5,'#a9c4ff',.62],[1,'#1a3f7c','#2b7a9c','#8aa4ee','#262b58',.5,'#a9c4ff',.62]].map(h=>h.map(v=>typeof v==='string'?new T.Color(v):v))
const noche=h=>h<.2||h>.86?1:h<.3?(.3-h)*10:h>.76?(h-.76)*10:0
// ---------- Mar: una malla que sigue a la cámara; las olas se calculan igual aquí y en la tarjeta gráfica
const NLZ=10,mar={uT:luzU.uT,uA:{value:.1},uH:{value:new T.Color()},uO:{value:new T.Color()},uCo:{value:null},uLz:{value:Array.from({length:NLZ},()=>new T.Vector4(0,-9,0,0))},uOl:{value:new T.Vector3(0,0,.026)},uAz:luzU.uAz,uFr:{value:0},uRe:{value:null},uRM:{value:new T.Matrix4()},uSol:{value:new T.Vector3(0,1,0)},uSoc:{value:new T.Color()},uCi2:{value:new T.Color()}}
// La distancia a la costa de todo el mundo, en una imagen: el agua la lee de un vistazo en vez de medir islas en cada píxel
const serpea=(x,z)=>(azar2(x*.45,z*.45)-.5)*.75
const COSTA={x:-200,z:-300,L:1080}
function pintarCostas(){const n=1536,L=COSTA.L,v=new Float32Array(n*n).fill(8),toca=(x0,x1,z0,z1,f)=>{const a=(k,o)=>clamp(floor((k-o)/L*n),0,n-1);for(let j=a(z0,COSTA.z);j<=a(z1,COSTA.z);j++)for(let i=a(x0,COSTA.x);i<=a(x1,COSTA.x);i++){const q=j*n+i,d=f((i+.5)/n*L+COSTA.x,(j+.5)/n*L+COSTA.z);if(d<v[q])v[q]=d}};for(const [a,b,r] of TIERRA)toca(a-r-9,a+r+9,b-r-9,b+r+9,(x,z)=>hypot(x-a,z-b)-r);toca(-14,PX+9,-18,21,caja);for(const [a,b,r] of ROCAS)toca(a-r-7,a+r+7,b-r-7,b+r+7,(x,z)=>hypot(x-a-r*.1,z-b-r*.15)-r*1.02+.35)
 const o=CUBO?new Uint16Array(n*n):new Uint8Array(n*n);for(let i=0;i<v.length;i++){const d=v[i]<7.9?v[i]+serpea((i%n+.5)/n*L+COSTA.x,((i/n|0)+.5)/n*L+COSTA.z):8;o[i]=CUBO?T.DataUtils.toHalfFloat(clamp(d,-30,8)):clamp((d+4)/12,0,1)*255}
 const t=new T.DataTexture(o,n,n,CUBO?T.RedFormat:T.LuminanceFormat,CUBO?T.HalfFloatType:T.UnsignedByteType);t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;mar.uCo.value=t}
let mareaV=0 // cuánto bajó el mar
// La gran ola del acto 8: altura, dónde va y qué tan ancha es. El frente es más empinado que la espalda
const muro=(x,z)=>{const u=mar.uOl.value;if(u.x<.01)return 0;const q=(x+z)*Math.SQRT1_2-u.y;return u.x*Math.exp(-q*q*u.z*(q>0?3:1))}
const ola=(x,z)=>muro(x,z)-mareaV+mar.uA.value*(sin(x*.8+mar.uT.value*1.3)+sin(z*1.1-mar.uT.value)+sin((x+z)*.55+mar.uT.value*.8)*.8)
const CEL=1.25,NC=60,marM=new T.MeshPhongMaterial({shininess:90,specular:'#16262e'})
marM.defines={NIVEL:2};marM.onBeforeCompile=s=>{Object.assign(s.uniforms,mar,{uNu:luzU.uNu,uHaz:luzU.uHaz})
  s.vertexShader='uniform float uT,uA;uniform vec3 uOl;varying vec2 vW;varying float vY;\n'+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position;vec2 w=(modelMatrix*vec4(position,1.)).xz;vW=w;vY=sin(w.x*.8+uT*1.3)+sin(w.y*1.1-uT)+sin((w.x+w.y)*.55+uT*.8)*.8;float oq=(w.x+w.y)*.70711-uOl.y;transformed.y+=uA*vY+uOl.x*exp(-oq*oq*uOl.z*(oq>0.?3.:1.));')
  s.fragmentShader=`uniform float uT,uA,uFr,uNu;uniform vec3 uH,uO,uOl,uCi2,uHaz,uSol,uSoc;uniform sampler2D uCo;uniform vec4 uLz[${NLZ}];uniform sampler2D uRe;uniform mat4 uRM;varying vec2 vW;varying float vY;\n${RUIDO}
vec3 olaN(vec2 p){vec2 g=vec2(cos(p.x*.8+uT*1.3)*.8+cos((p.x+p.y)*.55+uT*.8)*.44,cos(p.y*1.1-uT)*1.1+cos((p.x+p.y)*.55+uT*.8)*.44)*uA;
float oq=(p.x+p.y)*.70711-uOl.y,ok=uOl.z*(oq>0.?3.:1.);g-=1.41421*oq*ok*uOl.x*exp(-oq*oq*ok);
g+=vec2(.92,.4)*cos(dot(p,vec2(2.3,1.))+uT*1.9)*.075+vec2(-.5,.86)*cos(dot(p,vec2(-1.7,2.9))+uT*2.3)*.07+vec2(.7,-.71)*cos(dot(p,vec2(3.9,-3.6))-uT*2.9)*.055+vec2(.2,.98)*cos(dot(p,vec2(1.1,6.3))+uT*3.4)*.045;return normalize(vec3(-g.x,1.,-g.y));}
`+s.fragmentShader.replace('#include <color_fragment>',`
  float d=texture2D(uCo,(vW-vec2(${COSTA.x}.,${COSTA.z}.))/${COSTA.L}.).r${CUBO?'':'*12.-4.'}+(ruido(vec3(vW.x*1.7,4.,vW.y*1.7))-.5)*.25;
  float a=sin(vW.x*1.7+vW.y*1.3+uT)*.12;vec3 c=mix(uO,uH,smoothstep(.3,5.5,d));
#if NIVEL>0
  vec2 w2=vW+vec2(sin(vW.y*1.3+uT*.7),cos(vW.x*1.1-uT*.6))*.35;float red=abs(sin(w2.x*1.9+w2.y*.7)+sin(w2.y*2.1-w2.x*.9+uT*.5));
  c+=(1.-smoothstep(.0,.22,red))*mix(.16,.02,smoothstep(.5,5.,d))*(1.-uNu*.0)*uO;
  // Cuerpo del oleaje: lomos con sol, valles hondos, y la luz que se cuela por la cresta
  float hon=smoothstep(.6,4.,d),ma=ruido(vec3(vW.x*.16+uT*.03,2.,vW.y*.16-uT*.02)),m2=ruido(vec3(vW.x*.42-uT*.06,5.,vW.y*.42+uT*.05));
  vec2 pT=vW+(vec2(ma,m2)-.5)*vec2(5.,3.2);vec2 gT=vec2(cos(pT.x*.8+uT*1.3)*.8+cos((pT.x+pT.y)*.55+uT*.8)*.44,cos(pT.y*1.1-uT)*1.1+cos((pT.x+pT.y)*.55+uT*.8)*.44);
  float lad=dot(gT,vec2(.6,.52))+(m2-.5)*1.1,al=vY+(m2-.5)*2.4;
  c=mix(c,uH*vec3(.6,.74,.92),smoothstep(.42,.74,ma)*.3*hon);c=mix(c,uO*.95,smoothstep(.55,.3,ma)*.18*hon);
  c*=1.+(smoothstep(-.2,1.1,lad)*.2-smoothstep(.1,-1.2,lad)*.2)*(.3+.7*hon);c=mix(c,uO*1.14,smoothstep(1.,2.9,al)*.3*hon);
  // Crestas que rompen: hilos de espuma a lo largo de la ola, que se rompen y dejan burbujas
  {vec2 q=vec2(pT.x*.55+pT.y*.83,pT.x*.83-pT.y*.55);float f2=ruido(vec3(vW.x*2.3+uT*.12,uT*.18,vW.y*2.3))*.72+ruido(vec3(vW.x*7.1,uT*.3,vW.y*7.1))*.28,zo=smoothstep(.5,.68,ruido(vec3(vW.x*.23+uT*.04,8.,vW.y*.23-uT*.03))),lo=ruido(vec3(q.x*.5,q.y*.5+uT*.1,3.));
   float h=al-1.35-(lo-.5)*1.6,hi=smoothstep(.34,.02,abs(h))*smoothstep(.34,.56,f2)*smoothstep(.05,.8,dot(gT,vec2(.6,.52))),bu=smoothstep(.62,.72,f2)*smoothstep(-1.2,0.,h)*smoothstep(.6,-.1,h)*.55;c=mix(c,vec3(.95,.99,1.)*(.5+.5*uNu),min(1.,hi*.55+bu)*zo*hon);}
  // Destellos que parpadean sobre los lomos
  {vec2 ce=floor(vW*2.6),fr=fract(vW*2.6)-.5;float az=fract(sin(dot(ce,vec2(12.9,78.2)))*43758.5),br=pow(max(0.,sin(uT*1.6+az*40.)),14.)*step(.74,az);c+=vec3(1.,.97,.86)*br*smoothstep(.34,.05,length(fr*vec2(1.,2.4)))*smoothstep(-.2,.7,lad)*(.3+.7*uNu)*.85*hon;}
  c*=1.-uNu*.16*smoothstep(.5,.72,ruido(vec3(vW.x*.07+uT*.05,3.,vW.y*.07)));
  float e2=.95+fract(uT*.16)*1.5;c=mix(c,vec3(1.),(1.-smoothstep(.0,.1,abs(d-e2-a*1.4)))*.42*(1.-fract(uT*.16)));
#endif
  float es=.55+a+sin(uT*.9)*.22;c=mix(c,vec3(1.),(1.-smoothstep(.0,.16,abs(d-es)))*.95);c=mix(c,vec3(1.),smoothstep(es,es-.5,d)*.35);
  if(uOl.x>.05){float oq=(vW.x+vW.y)*.70711-uOl.y,lo=(vW.x-vW.y)*.70711,oh=exp(-oq*oq*uOl.z*(oq>0.?3.:1.)),fu=min(1.,uOl.x*.4),r1=ruido(vec3(lo*.9,oq*.5+uT*1.6,uT*.5)),r2=ruido(vec3(lo*2.7+3.,oq*1.3+uT*2.6,7.));
   vec3 ag=mix(uH*.7,mix(uO,vec3(.45,.86,.84),.35+.3*uNu),smoothstep(.25,.95,oh));c=mix(c,ag,smoothstep(.04,.6,oh)*(oq>0.?.9:.55)*fu);
   float cr=smoothstep(.86,.97,oh+(r1-.5)*.16+(r2-.5)*.1),ve=smoothstep(.52,.74,r1*.6+r2*.4+oh*.14)*smoothstep(.3,.9,oh)*(oq>0.?.6:.3),pi=(1.-smoothstep(.04,.1,abs(oh-.13-(r2-.5)*.07)))*smoothstep(.03,.09,oh)*step(0.,oq)*.5;c=mix(c,vec3(.94,.98,1.),min(1.,cr+ve+pi)*fu);}
  diffuseColor.rgb=c;`).replace('#include <normal_fragment_maps>',`
#if NIVEL>0
  vec3 nW=olaN(vW);normal=normalize((viewMatrix*vec4(nW,0.)).xyz);
#endif`).replace('#include <envmap_fragment>',`
#if NIVEL>0
  vec3 po=vec3(vW.x,0.,vW.y),vi=isOrthographic?normalize(vec3(-60.,-50.,-60.)):normalize(po-cameraPosition),re=reflect(vi,normalize(nW*vec3(.55,1.,.55)));
  if(!isOrthographic)outgoingLight=mix(outgoingLight,uCi2,pow(1.-clamp(dot(-vi,normalize(nW*vec3(.5,1.,.5))),0.,1.),4.)*.85); // de cerca, el mar refleja el cielo
  // El sol (o la luna) deja un camino de brillos, las crestas rompen, y a lo lejos el mar se funde con el aire
  if(!isOrthographic){float le=length(po-cameraPosition),gs=max(0.,dot(re,normalize(uSol)));outgoingLight+=uSoc*(pow(gs,220.)*.9*smoothstep(.42,.62,ruido(vec3(vW.x*5.,uT*1.3,vW.y*5.)))+pow(gs,18.)*.12);
   float rz=ruido(vec3(vW.x*.55+uT*.35,uT*.25,vW.y*.9)),r3=ruido(vec3(vW.x*2.6,uT*.6,vW.y*2.6));outgoingLight=mix(outgoingLight,vec3(1.)*(.55+.45*uNu),smoothstep(.66,.84,rz*.7+r3*.3+vY*.05)*.32*smoothstep(3.,9.,le)*(1.-smoothstep(45.,90.,le)));
   outgoingLight=mix(outgoingLight,uHaz,smoothstep(22.,125.,le)*.8);}
#if NIVEL>2
  vec4 pr=uRM*vec4(vW.x,0.,vW.y,1.);vec2 ru=pr.xy/pr.w+nW.xz*.022,rp=.8/vec2(textureSize(uRe,0));vec4 rf=(texture2D(uRe,ru+rp)+texture2D(uRe,ru-rp)+texture2D(uRe,ru+vec2(rp.x,-rp.y))+texture2D(uRe,ru+vec2(-rp.x,rp.y)))*.25;outgoingLight=mix(outgoingLight,rf.rgb,rf.a*.42);
#endif
  float lu=0.;for(int i=0;i<LUCES;i++){if(uLz[i].w<=0.)continue;vec3 v=uLz[i].xyz-po;float t=dot(v,re),k=dot(v,v)-t*t,s=.2+.07*t;lu+=uLz[i].w*step(0.,t)*exp(-k/(s*s));}
  outgoingLight+=vec3(1.,.63,.25)*min(lu,1.)*.5;
#endif`).replace('void main() {','#if NIVEL>1\n#define LUCES 10\n#else\n#define LUCES 5\n#endif\nvoid main() {')}
{const g=new T.PlaneGeometry(CEL*NC,CEL*NC,NC,NC);g.rotateX(-PI/2);var marO=new T.Mesh(g,marM);marO.receiveShadow=true;marO.frustumCulled=false;marO.renderOrder=.5;Object.assign(marM,SIN_CASCO);scene.add(marO)}

// ---------- Construcción
const TEMAS={hielo:['#b4cbe2','#d9e6f3','#9dbad8','#e6f1fb','#c3d8ec','#f4f9ff','#86a9c8'],fuego:['#4a3f4a','#6d5a52','#3a323d','#5b4b52','#5a4a4c','#7d6a58','#2a242e'],niebla:['#b5b7ad','#7f9a88','#9a9d96','#cfd2ca','#6f8a7a','#93ab95','#878a80']},CLIMA=['#f0cf8e','#8cc46f','#e2bb76','#f5d99c']
const CASAS=['#d9a066','#c76b52','#e8c48a','#a45a63','#7f8fb8','#e88d67','#6fb3a8'],TEJAS=['#5c3a66','#8f3b3b','#b5432e']
const farol=(b,x,y,z)=>{b.add(CY(.25,1,10),WK,x+.42,y+2.08,z,.19,.12,.19).add(CY(1,.7,10),WK,x+.42,y+1.66,z,.12,.05,.12);b.box(WK,x,y,z,.12,2.2,.12).box(WK,x+.22,y+2.1,z,.55,.09,.09).lit('#ffd27a',x+.42,y+1.86,z,.26,.34,.26);FAROLES.push([x+.42,y+1.7,z])}

// ---------- El mundo se arma por partes: solo existe lo que está cerca, y se arma de a poquito para que el juego nunca se trabe
// Cada zona es una receta (function*) que descansa en cada yield. Las luces, ventanas y chimeneas que apunta viven y mueren con ella
const ZONAS=[],LISTAS=[FAROLES,VENTANAS,CHIMENEAS,FUEGOS,PUERTAS],CERCA=90,A_LA_VISTA=36,LEJOS=140;let alArmar=null
const zona=(x,z,r,f,d=[0,0])=>ZONAS.push({x,z,r,f,d,g:null,p:null,l:null,ya:false})
function armarZona(z){if(!z.g){z.g=new T.Group();z.g.position.set(z.d[0],0,z.d[1]);z.g.updateMatrixWorld();scene.add(z.g);z.l=LISTAS.map(()=>[]);z.p=z.f(z.g)}
  const n=LISTAS.map(l=>l.length),fin=z.p.next().done;LISTAS.forEach((l,i)=>{for(const e of l.splice(n[i])){e[0]+=z.d[0];e[i===3?1:2]+=z.d[1];z.l[i].push(e)}});if(fin){z.p=null;z.ya=true;apuntarLuces()}}
function apuntarLuces(){LISTAS.forEach((l,i)=>{l.length=0;for(const z of ZONAS)if(z.ya)l.push(...z.l[i])});FAROLES.push(...HOGUERAS.map(h=>h[2]));alArmar?.()}
function quitarZona(z){const ya=z.ya;scene.remove(z.g);z.g.traverse(o=>o.geometry?.dispose());Object.assign(z,{g:null,p:null,l:null,ya:false});if(ya)apuntarLuces()}
// Cada cuadro: lo que ya se debería ver se termina de una vez (al saltar de un lugar a otro); lo demás, de a poco. Y suelta lo que quedó lejos
function pasoZonas(...ps){const t=performance.now(),falta=z=>min(...ps.map(p=>hypot(z.x-p.x,z.z-p.z)))-z.r;let q=null,dq=CERCA;for(const z of ZONAS){const d=falta(z);if(z.g&&d>LEJOS&&modo==='juego')quitarZona(z);else if(!z.ya&&d<dq){q=z;dq=d}}if(q)do armarZona(q);while(!q.ya&&(dq<A_LA_VISTA||performance.now()-t<4));if(dq<A_LA_VISTA)pasoZonas(...ps)}
// Pasa a la zona lo que lleva armado ese constructor (si ya junta al menos n puntas) y lo deja vacío para seguir
const dejar=(G,b,n=1)=>{if(!b.pieles&&b.q[0][3].length+b.q[1][3].length<n)return;for(const o of [...b.done().children]){o.updateMatrix();o.matrixAutoUpdate=false;o.matrixWorldNeedsUpdate=true;G.add(o)}b.q=[0,1,2].map(()=>[[],[],[],[]]);b.pieles=null}

// ---------- Cosas del pueblo
function arbol(b,x,z,s,k){b.mece=1;b.add(CY(.6,1,8),'#7a4a34',x,SUELO+.6*s,z,.13*s,1.3*s,.13*s,.04,0,.05);b.mece=0;for(let i=0;i<4;i++){const a=i*2.1+k,q=i?.42*s:0;b.add(mataG(i%3),['#4a9560','#62ab62','#3f8759','#7bbd68'][(i+k)%4],x+cos(a)*q,SUELO+(1.05+(i?rnd(i+k)*.35:.5))*s,z+sin(a)*q,(.72+rnd(k+i)*.2)*s,.68*s,.72*s,0,a)}}
function puesto(b,x,z,c){b.box(WL,x,SUELO,z,2.2,.8,.8);for(const s of[-1,1])b.box(WK,x+s,SUELO,z-.3,.1,2,.1).box(WK,x+s,SUELO,z+.5,.1,1.7,.1);for(let k=0;k<6;k++)b.add(toldo(),k%2?CR:c,x-1.05+k*.42,SUELO+1.95,z+.1,.42,1,1.5);for(let k=0;k<4;k++)b.add(SP(6),['#ffc857','#e4572e','#57a868'][k%3],x-.7+k*.45,SUELO+.95,z,.17)}
function carga(b,x,z,k){if(k%2){barrel(b,x-.4,SUELO,z-.3,.5);barrel(b,x+.45,SUELO,z+.25,.42);crate(b,x-.35,SUELO,z+.55,.7,.3)}else{crate(b,x-.2,SUELO,z,1.1,.2);crate(b,x+.6,SUELO,z+.5,.6,.5);crate(b,x-.2,SUELO+1.1,z,.7,.6)}}
function carreta(b,x,z,r){const o=[b.x,b.y,b.z,b.r,b.s];b.at(x,0,z,r);b.box(WL,0,SUELO+.5,0,1.7,.1,1).box(WD,0,SUELO+.6,.48,1.7,.3,.07).box(WD,0,SUELO+.6,-.48,1.7,.3,.07).box(WD,-.85,SUELO+.6,0,.07,.3,1);for(const s of[-1,1])b.add(CY(1,1,14),WK,0,SUELO+.42,s*.62,.42,.09,.42,PI/2).add(CY(1,1,12),'#a8683c',0,SUELO+.42,s*.67,.33,.05,.33,PI/2).add(CY(1,1,6),WD,1.35,SUELO+.5,s*.36,.04,1.3,.04,0,0,PI/2-.25);for(let i=0;i<5;i++)b.add(SP(8),['#e0b050','#d99a5b','#ffc857'][i%3],-.5+i*.25,SUELO+.76,(i%2-.5)*.4,.24,.2,.24);b.at(...o)}
// Huerto: cerca baja de palos y surcos sembrados
function huerto(b,x,z,w,h,r){const o=[b.x,b.y,b.z,b.r,b.s];b.at(x,0,z,r);const palo=(a,c)=>b.add(CY(.8,1,6),WD,a,SUELO+.36,c,.06,.76+rnd(a*7+c)*.14,.06);for(const s of[-1,1]){for(let i=0;i<=4;i++){palo((i/4-.5)*w,s*h/2);if(i&&i<4)palo(s*w/2,(i/4-.5)*h)}for(const y of[.3,.58])b.add(CY(1,1,5),WL,0,SUELO+y,s*h/2,.035,w,.035,0,0,PI/2).add(CY(1,1,5),WL,s*w/2,SUELO+y,0,.035,h,.035,PI/2)}
  for(let i=0;i<3;i++){b.add(SP(8),'#7a5a44',0,SUELO,(i-1)*h*.28,w*.42,.1,h*.1);for(let k=0;k<5;k++)b.add(mataG((i+k)%2),['#6fae5a','#8cc46f','#4a9560'][i],(k-2)*w*.17,SUELO+.05,(i-1)*h*.28,.26,.24+rnd(k+i)*.12,.26).add(SP(6),['#e4572e','#ffc857','#b06ab3'][i],(k-2)*w*.17+.08,SUELO+.25,(i-1)*h*.28+.1,.055)}b.at(...o)}
// Muro de piedra seca que sigue los puntos dados
function murete(b,p,h){for(let i=1;i<p.length;i++){const [x,z]=p[i-1],[u,v]=p[i],L=hypot(u-x,v-z),n=round(L/.62),a=atan2(-(v-z),u-x);for(let k=0;k<n;k++)for(let e=0;e*.36<h;e++){const q=i*31+k*5+e,t=(k+.5+(e%2)*.4)/n;b.add(cajaB(.7,.4,.42),tono2('#a39a94',.82+rnd(q)*.26),x+(u-x)*t,SUELO+.18+e*.36,z+(v-z)*t,L/n*1.06,.4,.4+rnd(q+2)*.1,0,a+rnd(q+1)*.12-.06)}}}
function fuente(b,x,z){b.add(CY(1,1.06,20),'#8b90a8',x,SUELO+.24,z,1.5,.5,1.5).add(CY(1,1,20),'#6b6f8a',x,SUELO+.5,z,1.58,.1,1.58).add(CY(1,1,20),'#58b9d6',x,SUELO+.53,z,1.3,.08,1.3).add(CY(.7,1,12),'#8b90a8',x,SUELO+.95,z,.24,.9,.24).add(CY(1,.5,16),'#9ba0b8',x,SUELO+1.42,z,.62,.2,.62).add(CY(1,1,14),'#8fd6ea',x,SUELO+1.52,z,.52,.05,.52)}
const MOLINO=[-39.5,23.6]
function molino(b,x,z){for(let k=0;k<10;k++)for(let i=0;i<12;i++){const r=1.42-k*.05,a=(i+k%2*.5)*PI*2/12,q=k*12+i;b.add(cajaB(.72,.4,.26),tono2('#efe2c8',.84+rnd(q)*.18),x+sin(a)*r,SUELO+.2+k*.38,z+cos(a)*r,.75*r/1.42,.39,.26,0,a)}b.add(CY(.66,1,16),'#cbbfa8',x,SUELO+1.9,z,1.36,3.8,1.36).add(CY(0,1,18),'#8f3b3b',x,SUELO+4.6,z,1.2,1.5,1.2);enarbolar(b,x,SUELO+5.25,z,'#e4572e');b.box(WK,x+.5,SUELO,z+1.36,.62,1.15,.12,.3).add(CY(1,1,8),WK,x+.75,SUELO+3.75,z+.75,.1,1,.1,PI/2,PI/4,0)}
const aspas=new Build();for(let i=0;i<4;i++){const c=cos(i*PI/2),s=sin(i*PI/2);aspas.add(CY(1,1,6),WD,c*1.25,s*1.25,0,.05,2.5,.05,0,0,i*PI/2-PI/2);for(let k=0;k<5;k++)aspas.box(k%2?'#fdf0d5':'#ead9b4',c*(.6+k*.42)-s*.28,s*(.6+k*.42)+c*.28-.18,0,.38,.36,.03,0,0)}aspas.add(SP(10),WK,0,0,.05,.16)
const aspasO=aspas.done(scene);aspasO.position.set(MOLINO[0]+1.15,SUELO+3.75,MOLINO[1]+1.15);aspasO.rotation.order='YXZ';aspasO.rotation.y=PI/4

// ---------- El pueblo
function* elPueblo(G){const red=(x,z)=>{const u=abs(x-4)-5.5,v=abs(z-1.75)-6.75;return hypot(max(u,0),max(v,0))+min(0,max(u,v))-3.5},Dp=circulos(PLAYA)
 yield* terreno(G,PLAYA,(x,z)=>min(Dp(x,z),red(x,z)),CLIMA,{prado:1.3,cp:'#8a8593',monte,marco:[-94,16,-58,60],piso:(x,z,m)=>max(suave((-red(x,z)+.2+m*1.5)/.5),suave((-calle(x,z)+.15+m*1.6)/.7))})
 // El muelle de piedra: bloques puestos a mano. Las losas de las plazas y algunas sueltas por las calles
 let b=new Build(SUELO);b.liso=1;for(let k=0;k<15;k++)for(let e=0;e<3;e++){const q=k*3+e,z=-7.2+k*1.25+(e%2)*.6;b.add(cajaC(1.05,.72,1.2),tono2('#7d819c',.82+rnd(q)*.3),PX-.38+rnd(q+3)*.1,SUELO-.27-e*.68+(e?0:rnd(q+5)*.07),z,1.05,.72,1.2,0,rnd(q+1)*.08-.04,rnd(q+2)*.05-.025)}dejar(G,b);yield
 // Casas, carga, faroles y árboles se juntan por cuadras: la tarjeta gráfica solo dibuja las que se ven
 const K=14,cuadras=new Map(),en=(x,z,f)=>{const k=floor(x/K)+','+floor(z/K);cuadras.has(k)||cuadras.set(k,[]);cuadras.get(k).push(f)},hueco=(x,z,m)=>hypot(IGLESIA[0]-x,IGLESIA[1]-z)>2.9+m&&CASITAS.every(c=>hypot(c[0]-x,c[1]-z)>c[2]*.72+m)
 CASITAS.forEach(([x,z,w,h,r],k)=>{en(x,z,b=>house(b,x,SUELO,z,w,h,CASAS[k%7],r,TEJAS[(k*5+(k>>2))%3]));if(k>7&&k%3===0){const a=r+1.2,u=x+sin(a)*w*.74,v=z+cos(a)*w*.74;if(calle(u,v)>-.2)en(u,v,b=>{barrel(b,u,SUELO,v,.36);if(k%2)barrel(b,u+.5,SUELO,v+.45,.28)})}})
 for(const [x,z] of POSTES)en(x,z,b=>farol(b,x-.2,SUELO,z))
 CARGA.forEach(([x,z],k)=>en(x,z,b=>carga(b,x,z,k)))
 en(-22,2,b=>fuente(b,-22,2));PUESTOS.forEach(([x,z,c])=>en(x,z,b=>puesto(b,x,z,c)));for(const q of CARRETAS)en(q[0],q[1],b=>carreta(b,...q));for(const q of HUERTOS)en(q[0],q[1],b=>huerto(b,...q));en(...MOLINO,b=>molino(b,...MOLINO))
 en(IGLESIA[0],IGLESIA[1],b=>{const [x,z,r,s]=IGLESIA;iglesia(b,x,SUELO,z,r,s,'iglesia');cementerio(b,x+3.6,z-.4);farol(b,x-1.5,SUELO,z+4);farol(b,x+1.6,SUELO,z+4.1);banca(b,x+3,z+3.4,.3)});for(const q of BANCAS)en(q[0],q[1],b=>banca(b,...q))
 for(let k=0;k<64;k++){const x=-58+rnd(k*5+1)*70,z=-32+rnd(k*5+2)*68,d=orilla(x,z);if(d>-2||monte(x,z)>.1||calle(x,z)<.35||!hueco(x,z,.25)||caja(x,z)<.6)continue;en(x,z,b=>florida(b,x,z,.5+rnd(k)*.3,k))}
 // La torre de la campana, el muelle y su farol
 en(10,8,b=>{const x=10,z=8;for(let k=0;k<9;k++)for(let i=0;i<9;i++){const q=k*9+i,r=.74-k*.012,a=(i+k%2*.5)*PI*2/9;b.add(cajaB(.5,.4,.24),tono2('#9297b0',.8+rnd(q+x)*.2),x+sin(a)*r,SUELO+.2+k*.4,z+cos(a)*r,.53*r/.74,.39,.2+rnd(q)*.07,0,a)}b.add(CY(.8,1,12),'#5d6178',x,SUELO+1.8,z,.8,3.6,.8).add(CY(1,.85,16),D,x,SUELO+3.7,z,1.05,.2,1.05).add(CUPULA(),'#b5432e',x,SUELO+4.62,z,.98,.95,.98).lit('#ffe08a',x,SUELO+4.2,z,.9,.8,.9);FAROLES.push([x,SUELO+4.2,z])})
 en(16,4,b=>{for(let i=0;i<16;i++)b.box(i%2?WL:WD,PX+.2+i*.4,SUELO-.2,4,.37,.14,1.9);for(let i=0;i<4;i++)for(const s of[-.95,.95])b.add(CY(1,1,7),WK,PX+.8+i*1.75,-.2,4+s,.12,2,.12);farol(b,PX+.6,SUELO-.05,3.05)})
 for(let k=0;k<420;k++){const x=-60+rnd(k*3)*72,z=-31+rnd(k*3+1)*66,q=k%5;if(rnd(k+9)<.3||calle(x,z)>.1||!hueco(x,z,.1)||hypot(x+22,z-2)<1.8)continue;en(x,z,b=>{const li=b.liso;b.liso=1;b.add(LOSA(q),['#8a8798','#767387','#969099','#6f6d82'][k%4],x,SUELO,z,.6+rnd(k+3)*.5,.035+rnd(k)*.012,.5+rnd(k+4)*.35,0,k);b.liso=li})}
 // Verde: palmeras cerca del mar, árboles entre las casas y en los montes, matas y pasto
 const pal=[];for(let k=0;k<900;k++){const x=-60+rnd(k*3+2)*74,z=-36+rnd(k*3+5)*78,d=orilla(x,z),m=monte(x,z);if(d>-.8||caja(x,z)<.6||calle(x,z)<.55||!hueco(x,z,.35)||hypot(x+46,z+14)<2.2||m>.15&&m<1||m>4||HUERTOS.some(q=>hypot(q[0]-x,q[1]-z)<max(q[2],q[3])*.75)||hypot(x-MOLINO[0],z-MOLINO[1])<2.6)continue
  if(k%6===0&&d<-1.2&&pal.every(p=>hypot(p[0]-x,p[1]-z)>(d>-4?3.4:4.6))&&calle(x,z)>1&&hueco(x,z,1.1)&&CARRETAS.every(q=>hypot(q[0]-x,q[1]-z)>2)&&hypot(x+22,z-2)>6.5){pal.push([x,z]);en(x,z,b=>{if(m)b.y=m*.9;d>-4.5?palm(b,x,SUELO-.04,z,1.05+rnd(k)*.35):m&&k%4?pino(b,x,z,1.3+rnd(k)*.5,k):arbol(b,x,z,1.15+rnd(k)*.5,k);b.y=0})}
  else if(d>-1.9&&k%3===0)en(x,z,b=>b.add(rocaG(k%5),['#7b7f95','#e2bb76','#8b90a8'][k%3],x,SUELO,z,.14+rnd(k)*.25,.12+rnd(k+2)*.14,.16+rnd(k+4)*.2))
  else en(x,z,b=>{b.y=m*.96;k%5===0?b.add(mataG(k%2),k%2?'#3f8f58':'#5fae66',x,SUELO,z,.5+rnd(k)*.35,.45+rnd(k+1)*.3,.5):hierba(b,x,z,k);b.y=0})}
 // Donde empieza el monte hay piedra viva: por ahí no se sube
 for(let k=0;k<260;k++){const [a,c,r]=MONTES[k%5],g=k*2.4+k%5,q=r*(.9+rnd(k)*.12),x=a+cos(g)*q,z=c+sin(g)*q;if(x<-60&&k%2||orilla(x,z)>.8||monte(x,z)>1.8)continue;en(x,z,b=>{const s=.55+rnd(k+5)*.75;rock(b,x,SUELO+.1,z,s,['#7b7f95','#8b8494','#6f7288'][k%3]);if(k%3===0)rock(b,x+s*.7,SUELO,z+s*.5,s*.55,'#8b90a8')})}
 // Maleza y flores de campo al borde de las calles y al pie de los montes
 for(let k=0,n=0;k<900&&n<120;k++){const x=-58+rnd(k*4+7)*70,z=-32+rnd(k*4+9)*68,c=calle(x,z);if(orilla(x,z)>-1.5||caja(x,z)<.6||c<.2||c>4||monte(x,z)>.1||!hueco(x,z,.1)||toca(x,z,.25))continue;n++;en(x,z,b=>maleza(b,x,z,k))}
 for(const q of TENDEDEROS)en(q[0],q[1],b=>tendedero(b,...q))
 // La playa del pueblo, sin tapar el muelle ni la calle
 yield* orillar(Object.assign((x,z,k,p)=>en(x,z,b=>corro(b,x,z,k,'arena',p)),{en:(x,z)=>[x,z]}),PLAYA.slice(0,7),orilla,'arena',(x,z,m)=>x>-60&&!enPuerto(x,z)&&monte(x,z)<.05&&caja(x,z)>.6&&calle(x,z)>m&&hueco(x,z,m)&&!!terrenoEn(x,z)&&hypot(x-11.4,z-5.2)>(m>1?4.5:1.2))
 en(-7.4,33,b=>{b.at(...VARADA);ship(b,3,{w:1.2,h:.5,cabin:0,masts:[]});b.at()})
 for(const l of cuadras.values()){b=new Build(SUELO);let n=0;for(const f of l){f(b);if(++n%6===0||b.q[0][3].length>25e3)yield}dejar(G,b);yield}}
const CARGA=[[-17.8,6.4],[-13.4,5.2],[-26.8,-2.4],[-32,-6],[-36,-9.4],[-41.4,-7.2],[-17.2,-8.6],[-9.8,-14],[1.2,-13.2],[9.9,-5.4],[-27,8.2],[-23.8,16.4],[-14.4,19],[1.4,18],[-44.2,-2],[-39.4,13],[-37.4,-14],[-29.6,-18.6],[12,-6.8],[3.4,10.4]]
const PUESTOS=[[-25.4,5.2,'#e4572e'],[-18.8,-1.4,'#2f7f86'],[-24.4,-1.6,'#e0a02e']],CARRETAS=[[-15.2,.2,.3],[-27.4,3.2,-.5],[-40.6,5.6,1.7]],HUERTOS=[[-30.4,9.6,3,2.4,.2],[1.7,-6.6,3,2.4,.1],[-42,20.6,3,2.4,-.3],[-31.6,-28,3.2,2.4,.2],[-26.4,27,3.4,2.6,.15],[-21.4,30.4,3,2.4,.1],[-51.4,-5.4,2.8,2.2,.2]],TENDEDEROS=[[-11,-6,2.6,1.35],[-14.4,12,2.4,.1],[-35.6,20.8,2.4,-.6],[-18.2,-19.4,2.6,.4],[-50.6,0,2.4,1.2],[-32.6,33,2.2,.2]],BANCAS=[[-18.8,5.4,.9],[-25.6,.4,1.6],[-23.6,-14.6,.4],[-3.4,16.6,-.4],[-28,27.4,.2]],VARADA=[-3.6,.42,26.6,.5]
zona(-26,0,44,elPueblo)
// Lo que se recoge: una sola forma por tipo, repetida en cada isla
const COSAS=[],MOLDES={}
function copiaCosa(t){const m=MOLDES[t]||=(()=>{const g=new Build();if(t==='coco'){palm(g,0,0,0,1.15)}
    if(t==='madera')for(let k=0;k<3;k++)g.add(CY(1,1,7),k%2?WL:WD,0,.14+(k===2?.22:0),(k%2-.5)*.3*(k===2?0:1),.14,1.3,.14,0,k*.2,PI/2)
    if(t==='fruta'){g.add(mataG(0),'#3f8f58',0,.02,0,.8,.85,.8).add(mataG(1),'#5fae66',.24,.1,.16,.52,.72,.52)}
    if(t==='cofre'){g.box(WD,0,0,0,1,.5,.65).add(CY(1,1,10),WL,0,.5,0,.33,1,.33,0,0,PI/2).box('#ffc857',0,.35,.33,.2,.25,.06)}
    const f=new Build();f.mece=1;if(t==='coco')for(const k of[0,1,2])f.add(SP(8),'#7a4a2a',.75+cos(k*2.1)*.25,2.3,sin(k*2.1)*.25,.17);if(t==='fruta')for(let k=0;k<6;k++)f.add(SP(6),'#e4572e',cos(k*1.05)*.5,.45+k%2*.25,sin(k*1.05)*.5,.13)
    return[g.done(),f.done()]})(),de=g=>{const o=new T.Group();for(const c of g.children){const q=new T.Mesh(c.geometry,c.material);q.castShadow=c.castShadow;q.receiveShadow=c.receiveShadow;q.layers.mask=c.layers.mask;o.add(q)}return o},o=de(m[0]),fr=de(m[1]);o.add(fr);scene.add(o);return[o,fr]}
// Mata con flores, banca de plaza y un cementerio pequeño
function florida(b,x,z,s,k){const c=['#ff8fa3','#ffc857','#fdf0d5','#b98ae0','#ff9d5c'][k%5];b.add(mataG(k%3),['#4a9560','#5fae66','#3f8f58'][k%3],x,SUELO,z,s,s*.8,s*.95);for(let i=0;i<7;i++){const a=i*2.4+k,q=.2+rnd(k+i)*.75;b.add(SP(6),c,x+cos(a)*q*s*.55,SUELO+s*(.62-q*.3),z+sin(a)*q*s*.55,.055*s*1.6)}}
function banca(b,x,z,r=0){const o=[b.x,b.y,b.z,b.r,b.s];b.at(x,0,z,r);b.box(WL,0,SUELO+.36,.06,1.3,.07,.4).box(WL,0,SUELO+.62,-.17,1.3,.2,.06);for(const s of[-.5,.5])b.box(WK,s,SUELO,.05,.09,.37,.34).box(WK,s,SUELO+.36,-.18,.08,.42,.07);b.at(...o)}
function cementerio(b,x,z){for(let k=0;k<7;k++){const u=x+(k%3)*1.05,v=z-1.4+floor(k/3)*1.35,q=rnd(k+3)*.3-.15;b.add(barro(.42,.5+rnd(k)*.2,.15,3),tono2('#a5a0a8',.85+rnd(k)*.2),u,SUELO-.03,v,1,1,1,0,q);if(k%2)b.box('#8b8794',u,SUELO+.5,v,.09,.42,.09).box('#8b8794',u,SUELO+.72,v,.32,.08,.09);if(k%3===0)b.add(SP(6),'#ff8fa3',u+.1,SUELO+.08,v+.2,.07).add(SP(6),'#ffc857',u-.06,SUELO+.07,v+.22,.06)}}
function torre(b,x,z){for(let k=0;k<16;k++)for(let i=0;i<13;i++){const r=1.42-k*.0265,a=(i+k%2*.5)*PI*2/13,q=k*13+i,c=k>2&&k<6||k>8&&k<12?'#c44f36':CR;b.add(cajaB(.72,.36,.26),tono2(c,(.8+rnd(q)*.2)),x+sin(a)*r,SUELO+.17+k*.337,z+cos(a)*r,.72*(r/1.42),.35,.26+rnd(q+5)*.05,0,a)}b.add(CY(.7,1,16),tono2(CR,.6),x,SUELO+2.7,z,1.4,5.4,1.4);b.add(CY(1,.86,20),D,x,SUELO+5.5,z,1.45,.24,1.45).add(CUPULA(),'#c44f36',x,SUELO+6.8,z,1.3,1.15,1.3).add(CY(.3,1,8),'#e0b050',x,SUELO+8.05,z,.06,.4,.06);for(let k=0;k<14;k++)b.add(CY(1,1,6),D,x+sin(k*.4488)*1.36,SUELO+5.82,z+cos(k*.4488)*1.36,.03,.45,.03);b.add(AROB(),D,x,SUELO+6.05,z,1.36,1.36,1.36);for(let k=0;k<4;k++)b.box(WK,x+cos(k*PI/2+.78)*.85,SUELO+5.6,z+sin(k*PI/2+.78)*.85,.1,1.3,.1);b.box(WK,x,SUELO,z+1.48,.7,1.3,.1);}
function lobo(b,x,y,z,s,c,ojo){const o=[b.x,b.y,b.z,b.r,b.s];b.at(x,y,z,PI/4,s);b.piel(pieza('lobo'),c);for(const k of[-1,1])b.add(SP(8),ojo,k*.165,1.8,.655,.06,.04,.03,0,k*.5,k*.3,true);b.at(...o)}
// Piezas del hielo y del volcán
// Las hogueras del norte (la luz de cada una empieza apagada) y por dónde baja la lava se saben siempre, aunque la isla todavía no se haya cargado
const HOGUERAS=ISLAS.filter(I=>/^h\d/.test(I.id)).map(I=>{const [x,z]=I.c[0];return[x,z,[x,1.7,z,0]]}),VOLCAN=[36,203],RIOS=[[.62,13.6],[2.5,13.4]],rio=(an,q)=>{const a=an+sin(q*.7)*.07;return[VOLCAN[0]+cos(a)*q,VOLCAN[1]+sin(a)*q]},LAVA=RIOS.flatMap(([an,fin])=>{const l=[];for(let q=2;q<=fin;q+=.42)if(q>8)l.push(rio(an,q));return l}).map(lejano)
function iglu(b,x,z,s){b.add(SP(14),'#eaf4fc',x,SUELO,z,s,s*.92,s);for(let k=1;k<4;k++)b.add(CY(1,1,16),'#bcd6ec',x,SUELO+k*.22*s,z,s*Math.sqrt(1-(k*.24)**2)*1.012,.03,s*Math.sqrt(1-(k*.24)**2)*1.012);b.add(CY(1,1,12),'#eaf4fc',x,SUELO+.05,z+s*.95,s*.42,s*.7,s*.42,PI/2).add(CY(1,1,12),WK,x,SUELO+.05,z+s*1.31,s*.3,.02,s*.3,PI/2);const [u,v]=b.en(x,z+s*1.31);PUERTAS.push([u,SUELO,v,b.r,'i'+round(u)+'_'+round(v),'casa'])}
// Toldo: la tela se hunde entre los palos y cuelga en ondas por delante
const toldo=()=>pr('toldo',()=>{const g=new T.PlaneGeometry(1,1,4,8),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),k=.5-p.getY(i);p.setXYZ(i,x,k>.85?-.17-(k-.85)*(1.5-3*x*x):.16-.33*k-.09*sin(k/.85*PI),(min(k,.87)-.5)*1.05)}g.computeVertexNormals();return suelta(g,(x,y,z)=>z>.36?1:.35*sin((z+.5)/.87*PI))})
// Carpa de lona: el paño cuelga entre las varas y la puerta queda entreabierta
const LONA=()=>pr('lona',()=>{const N=32,P=[[1.18,0],[1.08,.34],[.9,.72],[.62,1.12],[.3,1.46],[.05,1.66]],t=[],c=[],V=([r,y],i)=>{const a=(i%N)/N*PI*2,k=1-.075*(1-cos(a*8))/2*(1-y/1.7);return[sin(a)*r*k,y-.03*(1-cos(a*8))*(y>0?1:0),cos(a)*r*k]};for(let j=0;j<P.length-1;j++)for(let i=0;i<N;i++){const A=V(P[j],i),B=V(P[j],i+1),C=V(P[j+1],i),D_=V(P[j+1],i+1),q=(i>>2)%2?1:.8;for(const v of[A,B,C,B,D_,C]){t.push(...v);c.push(q,q,q)}}const g=mallaT(t);g.setAttribute('color',new T.Float32BufferAttribute(c,3));return suaviza(g)})
function carpa(b,s=1){b.liso=1;b.add(LONA(),'#d8402a',0,0,0,s);b.add(mallaT([-.36,.02,1.17,.36,.02,1.17,0,1.14,.66]),'#3a1420',0,0,.015*s,s).add(mallaT([.34,.02,1.19,.62,.02,1.3,.03,1.1,.72]),'#ef6a4a',0,0,.02*s,s);b.add(CY(1,1,6),WK,0,1.78*s,0,.03*s,.36*s,.03*s).add(SP(8),'#ffc857',0,1.97*s,0,.06*s);for(let i=0;i<6;i++){const a=i*PI/3+.52;cabo(b,sin(a)*.86*s,.78*s,cos(a)*.86*s,sin(a)*1.75*s,.02,cos(a)*1.75*s,.012)}b.liso=0}
function fogon(b,x,z){for(let k=0;k<7;k++)b.add(rocaG(k%5),'#6b6f8a',x+cos(k*.9)*.45,SUELO+.06,z+sin(k*.9)*.45,.15);b.add(CY(1,1,6),WD,x,SUELO+.12,z,.07,.7,.07,PI/2,.5).add(CY(1,1,6),WL,x,SUELO+.17,z,.07,.7,.07,PI/2,2).add(CY(0,1,7),'#ff8a35',x,SUELO+.42,z,.2,.55,.2,0,0,0,1).add(CY(0,1,6),'#ffd76a',x,SUELO+.35,z,.11,.36,.11,0,0,0,1);FAROLES.push([x,1.5,z]);FUEGOS.push([x,z])}
function choza(b,x,z,k){const c=['#c9995c','#b0793f','#d8b277'][k];b.add(CY(1,1,14),c,x,SUELO+.6,z,1.15,1.2,1.15);for(let i=0;i<10;i++)b.box(WK,x+cos(i*.628)*1.16,SUELO,z+sin(i*.628)*1.16,.07,1.2,.07);for(let i=0;i<4;i++)b.add(CY(.72-i*.02,1,14),i%2?'#8d6a34':'#a37c40',x,SUELO+1.3+i*.33,z,1.55-i*.37,.4,1.55-i*.37);b.box(WK,x-.1,SUELO,z+1.1,.55,.95,.12);PUERTAS.push([x-.1,SUELO,z+1.16,0,'c'+round(x)+'_'+round(z),'casa']);ventana(b,x+.55,SUELO+.5,z+1.03,.34,.34,'z',SUELO)}
function volcan(b,x,z){const P=[[8.6,-.2],[7.6,1.1],[6.2,2.7],[4.9,4.7],[3.7,6.9],[2.7,9],[2.1,10],[1.5,9.7],[1.3,8.9]],N=30,t=[],c=[],V=([r,y],i)=>{const a=(i%N)/N*PI*2,w=1+(sin(a*5+y)*.08+sin(a*9+y*2)*.05)*(y>.5?1:.4);return[cos(a)*r*w,y,sin(a)*r*w]};for(let j=0;j<P.length-1;j++)for(let i=0;i<N;i++){const A=V(P[j],i),B=V(P[j],i+1),C=V(P[j+1],i),E=V(P[j+1],i+1),T4=(i,j)=>.74+rnd(i%N*7+j*3)*.4;for(const [v,k] of[[A,T4(i,j)],[C,T4(i,j+1)],[B,T4(i+1,j)],[B,T4(i+1,j)],[C,T4(i,j+1)],[E,T4(i+1,j+1)]]){t.push(...v);c.push(k,k*.98,k)}}const g=suaviza(mallaT(t));g.setAttribute('color',new T.Float32BufferAttribute(c,3));b.liso=1;b.add(g,'#5d4b55',x,SUELO,z);b.liso=0
  b.add(CY(1,1,18),'#ff7a2a',x,SUELO+9.1,z,1.45,.1,1.45,0,0,0,1).add(CY(1,1,14),'#ffd257',x,SUELO+9.17,z,.8,.08,.8,0,0,0,1);FAROLES.push([x,SUELO+10.6,z,2])
  // Ríos de lava: bajan del cráter hasta la playa. No se pueden pisar
  for(const [an,fin] of RIOS){let u=null;for(let q=2;q<=fin;q+=.42){const i=P.findIndex(p=>p[0]<q),y=q>8.6?.12:(()=>{const j=i<0?6:max(1,i),[r0,y0]=P[j-1],[r1,y1]=P[j];return y0+(y1-y0)*(r0-q)/(r0-r1)+.16})(),[X,Z]=rio(an,q);if(u){const l=hypot(X-u[0],y-u[1],Z-u[2]),e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(ARR,new T.Vector3(X-u[0],y-u[1],Z-u[2]).normalize()));b.add(CY(1,1,8),'#ff6a22',(X+u[0])/2,SUELO+(y+u[1])/2-.12,(Z+u[2])/2,.42,l*1.25,.42,e.x,e.y,e.z,1).add(CY(1,1,6),'#ffc04a',(X+u[0])/2,SUELO+(y+u[1])/2+.04,(Z+u[2])/2,.27,l*1.25,.27,e.x,e.y,e.z,1)}u=[X,y,Z];if(q>8&&floor(q*10)%3===0)FAROLES.push([X,1,Z,.7])}}}
function* armarIsla(I,G){const b=new Build(SUELO),K=TEMAS[I.t]||CLIMA,cs=I.v;const pl=I.id==='tortuga'?(x,z)=>{const u=abs(x-152)-4.4,v=abs(z-40)-4.4;return hypot(max(u,0),max(v,0))+min(0,max(u,v))-4}:0;yield* terreno(G,cs,circulos(cs),K,{paso:I.id==='tortuga'?.6:cs[0][2]<4?.5:.75,prado:I.t==='hielo'?.9:cs[0][2]<4?1.1:1.7,...(pl&&{piso:(x,z,m)=>suave((-pl(x,z)+m*1.4)/.5),cp:'#c9a27a'}),...(I.calles&&{piso:(x,z,m)=>suave((.15-bordeC(I,x,z)+m*1.3)/.6),cp:'#c9a27a'})});cs.forEach(([x,z,r],i)=>{b.liso=1;for(let k=0;k<r*1.5;k++){const a=k*2.4+i,q=r*(.84+rnd(k+x)*.1);if(cs.some(([u,v,w])=>hypot(u-x-cos(a)*q,v-z-sin(a)*q)<w*.8))continue;b.add(rocaG(k%5),k%3?K[2]:K[3],x+cos(a)*q,SUELO-.0,z+sin(a)*q,.1+rnd(k)*.16,.06+rnd(k+3)*.05,.1+rnd(k+7)*.12)}b.liso=0})
  for(let k=0;k<cs.length*7;k++){const [x,z,r]=cs[k%cs.length],a=k*2.4+cs[0][0],q=r*(.2+rnd(k+x)*.5);const X=x+cos(a)*q,Z=z+sin(a)*q;if(I.t==='hielo')b.add(rocaG(k%5),k%2?'#ffffff':'#dbe9f7',X,SUELO+.02,Z,.3+rnd(k)*.4,.12+rnd(k+2)*.14,.3+rnd(k+1)*.3);else if(I.t==='fuego')b.add(rocaG(k%5),k%2?'#57484f':'#7a6257',X,SUELO+.04,Z,.16+rnd(k)*.2,.14,.16+rnd(k+1)*.2);else hierba(b,X,Z,k)}
  yield dejar(G,b,2e4)
  if(I.id==='palmera'){rock(b,53.8,.8,11,.9);b.at(50.6,.34,18.2,.6,1);ship(b,4.4,{w:1.9,cabin:0,masts:[]});b.at();b.box(WK,51.4,.5,18,.16,3.4,.16,0,.5)}
  if(I.id==='sal'){house(b,39.4,SUELO,55.8,2.6,1.8,'#f6e3bd',0,'#c44f36');b.add(CY(1,1,12),'#8b90a8',36.4,SUELO+.12,56.6,.95,.5,.95).add(CY(1,1,12),'#58b9d6',36.4,SUELO+.33,56.6,.75,.12,.75);rock(b,35.6,1,55.8,.8);rock(b,36.8,1.1,55.4,.7);b.add(CY(1,.7,9),D,41.6,SUELO+.4,57.4,.5,.6,.5).lit('#ff9b3d',41.6,SUELO+.1,57.4,.6,.2,.6);FAROLES.push([41.6,1.4,57.4])}
  if(I.id==='callada'){for(const [x,z,k] of [[211.8,222,0],[220.4,226.6,1],[228.6,226.4,2],[223.4,233.2,0],[209,234.6,1]]){house(b,x,SUELO,z,2.1,1.35,['#8d99a3','#a3a9a4','#7c8a90'][k],0,['#55606b','#4a5560','#66616e'][k]);yield dejar(G,b,2e4)}for(let k=0;k<9;k++){const x=213.6+k%3*1.3,z=225.4+floor(k/3)*1.3;b.box('#9ba0b8',x,SUELO,z,.42,.55+rnd(k)*.3,.16,rnd(k)*.4-.2)}farol(b,216.6,SUELO,218.6);farol(b,225.6,SUELO,231.6);farol(b,206.6,SUELO,231.4);const ar=(x,z,h)=>{b.add(CY(.45,1,7),'#4d4a50',x,SUELO+h/2,z,.2,h,.2,.06,0,.05);for(let k=0;k<5;k++)b.add(CY(.3,1,5),'#4d4a50',x+cos(k*1.3)*.5,SUELO+h*(.6+k*.09),z+sin(k*1.3)*.5,.06,1.2,.06,sin(k*1.3)*.9,0,-cos(k*1.3)*.9)};ar(218.8,215.8,3.2);ar(231.8,233.4,2.6);ar(205.8,227.2,2.9);for(const [x,z,r] of [[203.6,222.6,.3],[204.6,220,.9],[202.4,226,.1]])fondear(G,x,z,r,3.2,{w:1.25,cabin:0,masts:[]})}
  if(I.id==='faro'){torre(b,83.4,50.4);house(b,87.2,SUELO,50.8,1.9,1.4,'#e8c48a',0,'#5c3a66')}
  if(I.id==='tortuga'){for(let k=0;k<44;k++)b.add(LOSA(k%5),['#b98f68','#d8b48c','#c49a70'][k%3],152+rnd(k+40)*13-6.5,SUELO,40+rnd(k+70)*13-6.5,.5+rnd(k)*.5,.035,.4+rnd(k+3)*.4,0,k)
    // El patio de Cosme: muro de piedra, portón con faroles, y al fondo un quiosco donde guarda su colección de cosas feas
    for(const [x,s] of [[149.75,-1],[152.4,1]]){b.add(barro(.62,2.3,.62,4),'#b3a79c',x,SUELO-.04,41.5).add(barro(.8,.2,.8,4),'#8f8580',x,SUELO+2.22,41.5).lit('#ffd27a',x,SUELO+2.42,41.5,.26,.36,.26).add(CY(0,1,8),WK,x,SUELO+2.88,41.5,.24,.2,.24);FAROLES.push([x,SUELO+2.4,41.7]);b.add(CY(1,1,6),WK,x+s*.02,SUELO+1.75,41.86,.03,.5,.03,PI/2-.5).add(toldo(),s>0?'#7a4b9a':'#8a55ad',x,SUELO+1.35,41.95,.42,1,.9)}
    b.box(WD,151.08,SUELO+2.02,41.5,2.1,.2,.2).box('#e0b050',151.08,SUELO+1.55,41.52,1.15,.42,.08).box('#7a4b9a',151.08,SUELO+1.6,41.57,1.03,.32,.04);for(const u of[-.42,.42])b.box(WK,151.08+u,SUELO+1.92,41.52,.03,.14,.03);b.add(SP(8),'#ffc857',151.08,SUELO+1.76,41.6,.2,.09,.03).add(CY(0,1,4),'#ffc857',150.85,SUELO+1.76,41.6,.1,.12,.03,0,0,-PI/2)
    for(let i=0;i<9;i++)b.add(LOSA(i%5),i%2?'#9c5a6a':'#8a4a63',151+(149.2-151)*i/8,SUELO,41-i*.36,1.15,.045,.5,0,-.2);b.add(CY(1,1.05,20),'#a79c98',149,SUELO+.02,37,1.5,.12,1.5)
    for(const [u,v] of[[-1.12,-1],[1.12,-1],[-1.12,1],[1.12,1]])b.add(CY(.85,1,10),'#e6dccd',149+u,SUELO+1.05,37+v,.1,2,.1).add(CY(1,.8,10),'#e0b050',149+u,SUELO+2.02,37+v,.16,.12,.16)
    techo(b,149,SUELO+2.05,37,2.3,'#7a4b9a',3);b.add(SP(8),'#ffc857',149,SUELO+3.75,37,.13)
    for(const [x,z,q] of [[146.4,34.8,0],[154.1,35.3,1],[146,40.3,2],[154,39.9,3]]){b.add(barro(.72,.62,.72,3),'#a39a94',x,SUELO-.02,z).add(barro(.84,.12,.84,3),'#8b8480',x,SUELO+.58,z);const Y=SUELO+.7
      if(q===0)lobo(b,x,Y,z,.55,'#c9a24a','#e4572e')
      if(q===1){b.add(SP(10),'#7fa08a',x,Y+.42,z,.4,.42,.36).add(CY(0,1,5),'#6b8f78',x-.4,Y+.42,z,.24,.36,.08,0,0,-PI/2);for(const e of[-1,1])b.add(SP(8),'#fdf0d5',x+.2,Y+.6,z+e*.2,.12).add(SP(6),'#1c1418',x+.27,Y+.6,z+e*.24,.06);b.add(SP(8),'#c76b6b',x+.33,Y+.3,z,.13,.07,.2)}
      if(q===2){for(let k=0;k<5;k++)b.add(SP(8),['#b98ae0','#d2a8f0'][k%2],x+cos(k*1.26)*.2,Y+.12+(k%2)*.08,z+sin(k*1.26)*.2,.17);b.add(CY(.3,1,8),'#e88d9d',x,Y+.46,z,.18,.7,.18,.2,0,.25).add(SP(8),'#fdf0d5',x+.02,Y+.8,z+.06,.14)}
      if(q===3){b.add(CY(.7,1,10),'#8b90a8',x,Y+.25,z,.22,.5,.22).add(SP(10),'#9ba0b8',x,Y+.72,z,.28,.32,.28).add(SP(8),'#8b90a8',x+.18,Y+.68,z+.18,.1,.14,.1).box('#6b6f8a',x,Y+.94,z,.62,.08,.62,.78)}}
    for(const [x,z] of[[148.7,42.3],[153.6,42.3],[148.2,33.4],[151.8,33.5]])florida(b,x,z,.62,floor(x));
    // Cosme atiende afuera, en su propio puesto, lejos del portón
    puesto(b,147.6,45.3,'#7a4b9a');b.add(CY(.6,1,9),'#e0a02e',146.9,SUELO+1,45.3,.13,.36,.13).add(SP(8),'#fdf0d5',148.3,SUELO+.95,45.4,.14,.17,.14);barrel(b,149.4,SUELO,45.1,.32)
    iglesia(b,152.7,SUELO,47.6,.05,.72,'capilla');farol(b,154.9,SUELO,49.6);banca(b,150.4,50,.1);yield dejar(G,b,2e4)
    murete(b,[[149.6,41.5],[145.1,41],[144.4,37.2],[145.3,33.1],[150,32.4],[155.4,33.2],[156.3,37],[155.2,41.2],[152.5,41.5]],1.45)
    for(const [x,z,w,h,r,k] of [[147.6,29.9,2.6,1.9,.15,0],[153.4,30.2,2.3,1.5,-.2,1],[159.3,34.3,2.6,2.1,.5,2],[160.4,39.4,2.3,1.5,.2,3],[142.2,44.6,2.6,1.8,.3,4],[147.2,47.9,2.4,1.5,-.15,1],[157.8,47.3,2.3,1.9,.25,0],[165.6,52.6,2.2,1.6,.4,2]]){house(b,x,SUELO,z,w,h,['#f6e3bd','#6fb3a8','#e88d67','#f3c39a','#7fb7d6'][k],r,['#c44f36','#8f3b3b','#2f7f86'][k%3]);yield dejar(G,b,2e4)}
    farol(b,154,SUELO,42.8);carga(b,154.3,36.4,1);carga(b,146.4,38.9,0);carga(b,156.2,44.4,1);b.box(WD,149,SUELO+.06,37,1.1,.5,.7).add(CY(1,1,10),WL,149,SUELO+.55,37,.36,1.1,.36,0,0,PI/2).lit('#ffc857',149,SUELO+.5,37.37,.22,.26,.05)
    for(const [x,z,c] of [[163.4,46.2,'#e4572e'],[167.4,51.4,'#2f7f86']])puesto(b,x,z,c)
    farol(b,165.2,SUELO,48.4);fondear(G,170.6,53.8,.5,4.4,{w:1.6,cabin:0,masts:[.05],mh:3.4,sail:'#7fb7d6',nest:0})}
  if(I.id==='cabezas'){b.box('#8b90a8',141,SUELO-.1,114.4,3.4,.4,2.6).box('#6b6f8a',141,SUELO+.3,114.4,1.5,.6,.9);for(const [x,z] of [[139.2,113.2],[142.8,113.2],[142.8,115.7]])b.add(CY(.8,1,8),'#9ba0b8',x,SUELO+1,z,.28,1.6+rnd(x)*.9,.28);b.box('#7b7f95',137.4,SUELO,116.6,1,1.3,.3,.4);b.add(CY(1,.7,9),D,131.6,SUELO+.2,118,.4,.3,.4).lit('#ff9b3d',131.6,SUELO+.4,118,.4,.3,.4);FAROLES.push([131.6,1.4,118]);b.box('#c07a45',129.8,SUELO,117.4,1.8,.1,1.4,.3).add(CY(0,1,4),'#e8c48a',129.8,SUELO+.8,117.4,1.3,1.5,1.2,0,.6);rock(b,146,.9,113.8,1.1)}
  if(I.id==='barcos'){b.at(196.6,.75,92,.5,1);ship(b,6.4,{w:2.4,h:1.3,cabin:1,masts:[],c:[WK,'#5e4538','#7d5d4a','#6f5546']});b.at();b.box(WK,197.6,.7,92.6,.24,4.6,.24,0,.35)}
  if(I.id==='lobo'){for(const [x,z,k] of [[219.6,147.6,0],[222.4,143.2,1],[230.6,142.4,2],[238.6,160.4,1],[234,161,0],[213.4,154,2]]){house(b,x,SUELO,z,2.3,1.5,['#e8c48a','#c76b52','#6fb3a8'][k],0,['#5c3a66','#8f3b3b','#b5432e'][k]);yield dejar(G,b,2e4)}
    b.add(CY(1,1.15,8),'#6b6f8a',226,SUELO+.5,145.6,1.7,1,1.7);lobo(b,226,SUELO+1,145.6,1.5,'#9ba0b8','#ffe08a');b.add(CY(1,.7,9),D,229.4,SUELO+.15,152,.6,.3,.6).lit('#ff9b3d',229.4,SUELO+.5,152,.55,.5,.55);FAROLES.push([229.4,1.8,152],[226,4.5,147.5]);farol(b,221.4,SUELO,150.6);farol(b,234.6,SUELO,153.6)}
  if(I.id==='lobo'){iglesia(b,214.6,SUELO,158.9,.75,.72,'ermita');cementerio(b,231.8,156.8);banca(b,221.2,152.4,.4);for(let k=0;k<9;k++){const [x,z]=[[221,146],[224.6,142.4],[229,144.6],[236.4,158.6],[232,163],[217.6,152],[214.6,161.6],[223,157.4],[229.6,156]][k];florida(b,x,z,.55,k)}}
  if(I.id==='boca'){for(const [x,z,s] of [[108.4,-76.4,1.5],[112.6,-72.8,1.15]])iglu(b,x,z,s);fogon(b,110.6,-70.4);fondear(G,118.6,-64.6,.3,4,{w:1.5,cabin:0,masts:[.05],mh:3,sail:'#7fb7d6',nest:0});for(let k=0;k<4;k++){b.box(WK,114.6+k*.9,SUELO,-73.4,.08,1.3,.08);if(k<3)b.box(WK,115.05+k*.9,SUELO+1.2,-73.4,.95,.05,.05).add(SP(8),'#7fb7d6',115.05+k*.9,SUELO+.95,-73.4,.07,.22,.05)}}
  if(/^h\d/.test(I.id)){const [x,z]=cs[0];for(let k=0;k<8;k++)b.add(rocaG(k%5),'#7b7f95',x+cos(k*.785)*.62,SUELO+.08,z+sin(k*.785)*.62,.2);for(let k=0;k<4;k++)b.add(CY(1,.8,7),k%2?WL:WD,x,SUELO+.2+k*.05,z,.1,1,.1,PI/2-.2,k*.8,0);const c=['#9ba0b8','#b3b8cc','#8b90a8'][+I.id[1]-1];rock(b,x-2,1,z-2,1.1,c);rock(b,x-1.3,1.9,z-2.2,.7,'#f7fbff');}
  if(I.id==='primera'){b.at(97.4,.35,-151,.45,1);ship(b,9.4,{w:3.2,h:1.9,masts:[0,.3,-.2],mh:6.8,sail:'#c3d4e6',stripe:'#e4576e',flag:'#e4576e',c:['#3c3f57','#5d6480','#a9bcd6','#c9d8ea'],guns:3});b.at();for(let k=0;k<17;k++){const a=k*.4,q=1.9+rnd(k)*.7;b.add(rocaG(k%5),k%2?'#dff0fb':'#a9d3ee',97.4+cos(a)*q*2.1,.9,-151+sin(a)*q*1.1,.35+rnd(k)*.4,1+rnd(k+4)*1.5,.35+rnd(k+2)*.3,rnd(k)*.4-.2,0,rnd(k+7)*.4-.2)}}
  if(I.id==='brasa'){volcan(b,36,203);for(const [x,z,k] of [[56.6,210.4,0],[51.4,211.2,1],[58.4,215.6,2],[53.4,218.6,0]]){choza(b,x,z,k);yield dejar(G,b,2e4)}fogon(b,54.8,214.4);farol(b,60.4,SUELO,214.6);b.box(WL,64,SUELO-.2,215.2,5,.14,1.7);for(const u of[62,64,66])for(const s of[-.8,.8])b.add(CY(1,1,7),WK,u,-.2,215.2+s,.11,1.8,.11);
    for(let k=0;k<9;k++){const [x,z]=[[27,217],[22.6,194],[53,199],[30,222],[20.6,197.6],[50,195],[56.4,221],[24,216],[25.4,193.6]][k];b.add(CY(.5,1,6),'#2e2630',x,SUELO+.7,z,.13,1.4,.13,0,0,rnd(k)*.3-.15).add(CY(.3,1,5),'#2e2630',x+.18,SUELO+1.4,z,.06,.7,.06,0,k,-.6)}}
  if(I.fija){yield dejar(G,b,2e4);yield* alzarIsla(I,b,G)}
  yield* cubrir(I,b,G)
  yield;dejar(G,b)}
for(const I of ISLAS){const [x,z]=I.v[0],r=max(...I.v.map(([a,c,q])=>hypot(a-x,c-z)+q));zona(I.c[0][0],I.c[0][1],r,G=>armarIsla(I,G),I.d)
  for(const [t,x,z] of I.cosas){const [o,fr]=copiaCosa(t);o.position.set(x,SUELO+(t==='madera'?.02:.05),z);COSAS.push({t,x,z,o,fr,isla:I.id})}}
// Las rocas del mar también van por zonas: un cuadro de 100 a la vez
const rocasDe={};for(const q of ROCAS)(rocasDe[round(q[0]/100)+','+round(q[1]/100)]||=[]).push(q)
for(const k in rocasDe)zona(...k.split(',').map(v=>v*100),50,function*(G){const b=new Build(-.4);for(const [x,z,r,hi] of rocasDe[k])if(hi){rock(b,x,.5,z,r*1.15,'#e3f1fb');rock(b,x+r*.35,1.5+r*.3,z-r*.2,r*.7,'#f8fcff');rock(b,x-r*.55,.3,z+r*.5,r*.6,'#a9d0ea')}else{rock(b,x,.15,z,r,'#7b7f95');rock(b,x+r*.6,.05,z+r*.5,r*.6,'#686c84');rock(b,x-r*.5,.05,z+r*.6,r*.5,'#8b90a8')}dejar(G,b)})
for(const [i,h] of HIELOS.entries()){const b=new Build(-.6);b.add(rocaG(i%5),'#d5eaf8',0,.05,0,h.r*1.15,.55,h.r*1.05,0,i).add(rocaG((i+2)%5),'#f6fbff',rnd(i)*1.2-.6,.4,rnd(i+3)*1.2-.6,.9+rnd(i)*.4,.7,.8).add(rocaG((i+1)%5),'#a5cfea',1.1,.2,-.7,.7,.5,.6);h.o=b.done(scene);h.o.position.set(h.x,0,h.z)}
zona(292,138,24,function*(G){const b=new Build();for(const [x,z,r] of PECIOS){b.at(x,-1-abs(r%1)*.12,z,r);ship(b,5,{w:1.9,h:1.2,cabin:0,masts:[],c:[WK,'#5e4538','#7d5d4a','#6f5546']});b.box(WK,.3,0,0,.18,3.6,.18,0,r%1?.5:-.4).box('#8d8272',-.5,1.5,.1,.9,1,.04,.2,.5)}b.at();dejar(G,b)})
// La isla del menú, lejos de todo
const ESCENA={x:-160,z:-160};{const {x,z}=ESCENA,cs=[[x,z,4.6],[x+3.6,z-3.4,2.6]];TIERRA.push(...cs);zona(x,z,10,function*(G){const b=new Build(SUELO);yield* terreno(G,cs,circulos(cs),CLIMA,{paso:.45,prado:1.2});for(const [a,c,r] of cs){for(let k=0;k<12;k++)b.add(SP(6),k%2?'#e2bb76':'#f5d99c',a+cos(k*2.4)*r*(.86+rnd(k)*.08),SUELO,c+sin(k*2.4)*r*(.86+rnd(k)*.08),.1+rnd(k)*.18,.08,.14);for(let k=0;k<14;k++){const u=k*2.4+r,X=a+cos(u)*r*(.25+rnd(k)*.45),Z=c+sin(u)*r*(.25+rnd(k)*.45);for(let j=0;j<4;j++)b.add(brizna(),j%2?'#6fae5a':'#a5d67e',X+cos(j*1.6)*.08,SUELO+.17,Z+sin(j*1.6)*.08,.035,.34,.035,sin(j*1.6)*.3,0,-cos(j*1.6)*.3)}}
  torre(b,x-.6,z-.6);house(b,x+3.6,SUELO,z-3.6,1.9,1.4,'#e8c48a',0,'#b5432e');palm(b,x-1.6,SUELO,z+2.4,1.15);palm(b,x+2.6,SUELO,z+1.2,.95);barrel(b,x+1.4,SUELO,z+1.6,.3);crate(b,x+.8,SUELO,z+2.2,.5,.4);for(const [a,c,r] of [[-6.4,3.4,1],[-7.4,2.2,.7],[6.8,3.6,.8],[2,-9,1.2],[-9,-5,1.1]]){rock(b,x+a,.1,z+c,r);rock(b,x+a+r*.7,0,z+c+r*.5,r*.6,'#686c84')}FAROLES.push([x+.4,SUELO+1.6,z+1.9]);b.lit('#ffd27a',x+.4,SUELO+1.4,z+1.7,.2,.26,.2).box(WK,x+.4,SUELO,z+1.7,.08,1.35,.08);dejar(G,b)})}
// Luz del faro, apagada hasta que la enciendas
const faroG=new Build().lit('#ffe08a',0,0,0,1,1,1).done(scene);faroG.position.set(112.4,SUELO+6.2,71.4);const hazM=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{o:{value:.2},uT:luzU.uT,uAz:luzU.uAz},vertexShader:'varying vec3 n,v,w;varying float l;void main(){l=uv.x>=0.?-position.x/17.:0.;n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);v=p.xyz;w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*p;}',
  // La luz se deshace hacia los bordes y a lo lejos, y la bruma pasa por dentro
  fragmentShader:'uniform float o,uT;varying vec3 n,v,w;varying float l;\n'+RUIDO+'void main(){vec3 e=isOrthographic?vec3(0.,0.,1.):normalize(-v);float b=abs(dot(normalize(n),e));float a=pow(b,2.2)*pow(max(0.,1.-l),1.7)*smoothstep(0.,.05,l);a*=.55+.9*ruido(w*.45+vec3(uT*.12,0.,uT*.07));a*=o*1.7;a/=1.+a*1.9;gl_FragColor=vec4(vec3(1.,.74,.38)*a,1.);}'}),hazG=new T.CylinderGeometry(.25,2.9,17,32,1,true);hazG.rotateZ(PI/2);hazG.translate(-8.5,0,0);const haz=new T.Mesh(hazG,hazM);faroG.add(haz);haz.onBeforeRender=()=>{hazM.uniforms.o.value=hazM.opacity}
// Banco de niebla
const nieblaM=new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'varying vec3 n,v;void main(){n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);v=p.xyz;gl_Position=projectionMatrix*p;}',
  fragmentShader:'varying vec3 n,v;void main(){vec3 e=isOrthographic?vec3(0.,0.,1.):normalize(-v);float b=max(0.,dot(normalize(n),e));gl_FragColor=vec4(.875,.9,.95,(isOrthographic?.34*b*b:.2*b*b*b*smoothstep(1.,9.,-v.z)));}'}),bruma=new T.Group();for(let i=0;i<26;i++){const o=new T.Mesh(new T.SphereGeometry(1,12,8),nieblaM),a=i*2.4,q=NIEBLA.r*Math.sqrt(rnd(i))*1.05;o.position.set(NIEBLA.x+cos(a)*q,.8+rnd(i+4),NIEBLA.z+sin(a)*q);o.scale.set(3+rnd(i)*2,1.3+rnd(i+3),2.6+rnd(i+6)*2);bruma.add(o)}scene.add(bruma)

// ---------- Por dónde se camina
// Cada cosa choca con su forma de verdad (choques.js), no con un cuadrado
for(const q of CHOQUES)q[4]=Uint8Array.from(atob(q[4]),c=>c.charCodeAt())
function toca(x,z,r){for(const [X,Z,n,m,b] of CHOQUES){const u=(x-X)*10,v=(z-Z)*10,R=r*10;if(u<-R||v<-R||u>n+R||v>m+R)continue
  for(let j=max(0,floor(v-R));j<=min(m-1,v+R);j++)for(let i=max(0,floor(u-R));i<=min(n-1,u+R);i++){const k=j*n+i;if(b[k>>3]>>(k&7)&1&&hypot(i+.5-u,j+.5-v)<R)return true}}return false}
const CUERPO=.26
let salaPisa=null // dentro de una casa manda la sala (casas.js)
let tapaPaso=null // lo sólido que aparece a mitad de la historia
function pisable(x,z){if(salaPisa&&x<-200)return salaPisa(x,z)
  if(tapaPaso?.(x,z))return false
  if(toca(x,z,CUERPO)||LAVA.some(([a,b])=>hypot(x-a,z-b)<.83))return false
  if(muelle(x,z))return true
  if(z>309.4&&z<311&&x>69&&x<77.4||PUENTES.some(([a,b,c,d,w])=>abs(x-a)<12&&abs(z-b)<12&&tramo(x,z,[a,b],[c,d])<w-.1))return true
  if(!enPuerto(x,z)&&orilla(x,z)>-.35)return false
  if(enPuerto(x,z)&&caja(x,z)>-.5&&!(x>0&&abs(z-4)<.95)&&!PLAYA.some(([a,b,r])=>hypot(x-a,z-b)<r-.35))return false
  return true
}
// Dónde se puede nadar, y qué tan hondo está: 0 en tierra, 1 donde ya no se hace pie
const nadable=(x,z)=>x>-200&&mareaV<.3&&orilla(x,z)>-.4&&caja(x,z)>.3&&escollo(x,z)>.24&&!toca(x,z,CUERPO)&&!LAVA.some(([a,b])=>hypot(x-a,z-b)<.83)
const hondura=(x,z)=>pisable(x,z)?0:caja(x,z)<2||escollo(x,z)<.8?1:clamp((orilla(x,z)+.35)/1.1,0,1)
const pared=(x,z)=>toca(x,z,.02)
function seVe(x,z,u,v){const d=hypot(u-x,v-z),n=Math.ceil(d/.3);for(let i=1;i<n;i++)if(pared(x+(u-x)*i/n,z+(v-z)*i/n))return false;return true}
pintarCostas()

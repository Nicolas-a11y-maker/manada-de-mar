'use strict'
// ---------- PLANTILLA BASE. Todo lo del juego se viste desde aquí, y lo nuevo nace ya con ella. Tres reglas:
//  1. Sombras en las esquinas: donde dos cosas se tocan, oscurece suave. En el cuerpo, dentro de tela; en lo construido, con rincones(); en las matas, hojas de adentro más hondas.
//  2. Tela de hilos: trama y urdimbre de cerca, paño liso de lejos. Sin grano.
//  3. Hojas recortadas: siempre recorte(), con muescas y punta redonda. Nunca un triángulo.
// Ya la usan: personajes, árboles y casas. Lo que falta está en el README, y se pasa cuando toque revisarlo.
const BASE={
// La ropa vista de cerca. Cada punto de una figura sabe qué es (2 piel, 3 tela, 4 cuero, 5 pelo, 6 metal) y dónde está en el cuerpo:
// con eso se pintan la trama, las costuras, el dobladillo oscuro y la sal y el barro de los bajos. Solo el metal brilla
tela:`
  float brillo=1.;vec3 tp=vT.xyz;float ti=floor(vT.w+.5),px=max(fwidth(tp.x),max(fwidth(tp.y),fwidth(tp.z)));
  if(ti>1.5&&uRef<.5){float cerca=1.-smoothstep(.004,.011,px),man=ruido(tp*vec3(6.,4.,6.)+3.),ax=abs(tp.x);vec3 c0=diffuseColor.rgb;
    if(ti<2.5){brillo=.12;}
    else if(ti<3.5){brillo=0.;
      // Arrugas de tela: pliegues en codo, hombro, cintura y caída, que solo mueven la luz
      {float w1=ruido(tp*vec3(7.,4.,7.)+9.)*6.,en=vE>1.5&&vE<2.5?exp(-pow((tp.y-.965)/.1,2.))+.6*exp(-pow((tp.y-1.17)/.07,2.)):vE<1.5?.8*exp(-pow((tp.y-.86)/.09,2.))+.35*smoothstep(.72,.55,tp.y):vE<3.5?.5*smoothstep(1.4,1.2,tp.y):0.,ag=clamp((vE-floor(vE+.2))*3.3,0.,1.);en=en*(1.+ag)+ag*.6;
       float pl=vE<1.5&&tp.y<.72?sin(atan(tp.x,tp.z)*13.+w1):sin(tp.y*48.+w1*1.5+(ax-.28)*(vE<2.5?34.:9.)+tp.z*26.);pl=pl*.5+.5;pl*=pl;en*=smoothstep(.34,.62,ruido(tp*vec3(13.,9.,13.)+5.));rl+=pl*en*1.3;diffuseColor.rgb*=1.-(1.-pl)*en*.05;c0=diffuseColor.rgb;}
      c0*=.94+.12*ruido(tp*vec3(5.,2.2,5.)+2.);c0=mix(c0,c0*c0*1.25,.12*smoothstep(1.3,.5,tp.y)); // paño liso: solo cambia muy despacio, y abajo el color es más hondo
      // Hilos: trama y urdimbre que se cruzan, cada hebra con su redondez. De lejos se funden, para que no hagan aguas
      {float cx=vE>1.5&&vE<2.5||vE>5.5&&ax>.25&&tp.y<.9?.3*sign(tp.x):0.;vec2 hi=vec2(vE>3.5&&vE<4.5?tp.x:atan(tp.x-cx,tp.z)*(cx==0.?.21:.08),tp.y)/.013,ce=floor(hi),q=abs(fract(hi)-.5);vec2 fw=fwidth(hi);float ver=1.-smoothstep(.22,.5,max(fw.x,fw.y)),pa=mod(ce.x+ce.y,2.),he=pa<.5?1.-q.y*q.y*3.2-q.x*.25:1.-q.x*q.x*3.2-q.y*.25;
       c0*=1.+(he-.72)*.28*ver;c0*=1.+(ruido(vec3(pa<.5?ce.y:ce.x,pa*9.+2.,3.)*.77)-.5)*.1*ver;rl+=he*.15*ver;}
      float cos_=0.,g=.0018+px*.5,pt=smoothstep(-.2,.1,sin(tp.y*210.)),ph=smoothstep(-.2,.1,sin((ax+tp.z)*210.));
      if(vE<1.5){cos_=max((1.-smoothstep(g,g*2.,abs(tp.z+.012)))*step(.1,ax)*pt,(1.-smoothstep(g,g*2.,abs(tp.y-.522)))*ph); // costado y dobladillo
        float bx=abs(ax-.115),by=abs(tp.y-.645),bo=max(bx-.046,by-.04);if(tp.z>.05){cos_=max(cos_,(1.-smoothstep(g,g*2.,abs(bo+.007)))*(bx-.046>by-.04?pt:ph));c0*=1.-.2*(1.-smoothstep(.0,.012,abs(bo-.004)));} // bolsillos
        c0*=1.-.16*smoothstep(.55,.47,tp.y);}
      else if(vE<2.5){cos_=(1.-smoothstep(g,g*2.,abs(tp.y-1.135-(ax-.23)*.5)))*ph;c0*=1.-.1*smoothstep(.84,.8,tp.y);} // hombro y codo
      else if(vE<3.5){float r=length(vec2(tp.x/.158,(tp.y-1.488)/.19));if(tp.z>.0){cos_=(1.-smoothstep(.015,.035,abs(r-1.2)))*(abs(tp.y-1.488)<.1?pt:ph);c0*=1.-.3*(1.-smoothstep(.0,.16,abs(r-1.02)));}c0*=1.-.12*smoothstep(1.23,1.165,tp.y);} // capucha
      else if(vE<4.5){cos_=(1.-smoothstep(g,g*2.,abs(tp.y-.47)))*ph;c0*=1.-.12*smoothstep(.52,.42,tp.y);} // capa
      c0=mix(c0,c0*1.6+.04,cos_*.28*(1.-smoothstep(.005,.01,px)));
      float su=smoothstep(.72,.46,tp.y)*(.35+.75*man);c0=mix(c0,vec3(.3,.235,.18)*(.6+.5*dot(c0,vec3(.6))),clamp(su,0.,1.)*.12);}
    else if(ti<4.5){brillo=.35;float gr=ruido(tp*vec3(70.,45.,70.));c0*=.94+.12*gr*cerca+.06*(1.-cerca);c0*=1.+.25*smoothstep(.55,.85,man);
      float su=smoothstep(.2,.02,tp.y)*(.45+.8*man);c0=mix(c0,vec3(.46,.38,.29),clamp(su,0.,1.)*.22);
      c0=mix(c0,vec3(.72,.7,.64),(1.-smoothstep(.0,.014,abs(tp.y-.17-.05*man)))*.12*smoothstep(.35,.6,man));}      // la raya de sal
    else if(ti<5.5){brillo=.15;c0*=.86+.28*ruido(tp*vec3(48.,9.,48.));}
    else{brillo=5.;c0*=.86+.28*ruido(tp*vec3(20.,30.,20.));}
    // Sombras en las esquinas: donde una prenda tapa a otra o el cuerpo se dobla
    float y=tp.y,es=vE<1.5?.34*smoothstep(1.16,1.24,y)+.34*exp(-pow((y-.805)/.026,2.))+.42*smoothstep(.66,.715,y)*step(y,.77)+.32*smoothstep(.15,.2,ax)*smoothstep(.88,1.,y)*smoothstep(1.2,1.1,y):vE<2.5?.36*smoothstep(.28,.2,ax)*smoothstep(1.17,1.04,y)+.34*exp(-pow((y-.835)/.024,2.)):vE>3.5&&vE<4.5?.3*smoothstep(1.08,1.2,y):vE<3.5?0.:ax<.26&&y<.62?.55*smoothstep(.34,.5,y)+.25*exp(-pow((y-.385)/.022,2.)):ti<2.5?.42*smoothstep(1.4,1.29,y)*step(1.,y)+.36*smoothstep(.67,.72,y)*step(y,.9):0.;
    c0*=mix(vec3(1.),vec3(.42,.36,.46),clamp(es,0.,.8));
    diffuseColor.rgb=c0;}
`,
// Hojas y pasto (ho) y nieve (ni) en la tarjeta gráfica
hojas:`  vec3 dc=diffuseColor.rgb;ho=smoothstep(.03,.13,dc.g-max(dc.r,dc.b));ni=max(ni,smoothstep(.66,.82,min(dc.r,dc.g))*step(dc.r,dc.b+.005)*smoothstep(.15,.5,ny));
  diffuseColor.rgb=mix(dc*(.9+.2*ve),dc*mix(vec3(.84,.9,1.),vec3(1.01,.98,.92),ve)*(.93+.14*ruido(vM*vec3(7.,3.2,7.))),ho);
  // Nieve: lomas suaves entre blanco y azul muy claro, y algún destello
  if(ni>0.){float lo=ruido(vM*vec3(.42,.3,.42)+vM.zxy*.13)*.6+ruido(vM.zyx*vec3(1.1,.5,1.1)+7.)*.4;diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.72,.81,.93),vec3(.9,.92,.945),smoothstep(.22,.72,lo)),ni*.85);}`}
// Pinta en una forma cuánta sombra guarda cada punto. f(x,y,z) va de 0 (a la luz) a 1 (en el fondo del rincón)
function rincones(g,f){const p=g.attributes.position,c=[];for(let i=0;i<p.count;i++){const k=f(p.getX(i),p.getY(i),p.getZ(i));c.push(1-.5*k,1-.56*k,1-.46*k)}g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));return g}
// Una hoja recortada: nace en a y va hacia d (largo) con el ancho u; n es para dónde se comba. fina: silueta con muescas; si no, sencilla, para lo que se ve chiquito
const FINA=[[0,.1],[.36,.95],[.5,.64],[.76,.86],[1,.2]],SENCILLA=[[0,.12],[.45,1],[.9,.45]]
function recorte(t,a,d,u,n,fina=1){const F=fina?FINA:SENCILLA,E=([k,w],s)=>[0,1,2].map(i=>a[i]+d[i]*k+u[i]*w*s+n[i]*(sin(k*PI)*.9+k*-.35-w*.28*(s?1:0)));for(let i=0;i<F.length-1;i++){const A=E(F[i],0),B=E(F[i+1],0);for(const s of[-1,1]){const C=E(F[i],s),D_=E(F[i+1],s);t.push(...A,...C,...D_,...A,...D_,...B)}}}

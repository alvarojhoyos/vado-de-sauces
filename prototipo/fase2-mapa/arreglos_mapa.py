import sys
src,dst=sys.argv[1],sys.argv[2]
s=open(src,encoding='utf8').read()
assert 'huellaObj' not in s
def rep(a,b):
  global s; assert s.count(a)==1,(a[:70],s.count(a)); s=s.replace(a,b)
rep('rect(m,"vias",20,4,1,10)','rect(m,"vias_v",20,4,1,10)')
rep('rect(m,"vias",20,8,1,22)','rect(m,"vias_v",20,8,1,22)')
rep('rect(m,"vias",20,19,1,11)','rect(m,"vias_v",20,19,1,11)')
rep('rect(m,"tierra",21,13,13,1);rect(m,"tierra",33,9,1,4);','rect(m,"tierra",21,13,14,1);')
rep('obj(m,"ruina",34,12,{orden:6.9,solido:[[31,11],[32,11],[33,11],[35,11],[36,11],[37,11],[31,10],[37,10],[31,9],[37,9],[32,8],[33,8],[34,8],[35,8],[36,8]]});',
    'obj(m,"ruina",34,12,{orden:12.5,solido:[[32,12],[33,12],[35,12],[36,12],[32,11],[33,11],[34,11],[35,11],[36,11],[33,10],[34,10],[35,10]]}); // torre de Alvaro (arte/objetos/ruina.png): la puerta queda en 34,12 y el camino llega por debajo')
rep('function solidosDe(o){\n if(o.solido)return o.solido;','function solidosDe(o){\n if(o.solido)return o.solido;{const h=huellaObj(o,objArte);if(h)return h} // por dónde se pisa = lo que se ve')
rep('obj(m,"barca",20,12,{solido:[[20,12],[21,12],[22,12]]});','obj(m,"barca",20,12);')
rep('obj(m,"barca",28,10,{solido:[[28,10],[29,10],[30,10]]});','obj(m,"barca",28,10);')
rep('obj(m,"tronco_caido",28,27,{solido:[[28,27],[29,27],[30,27],[31,27]]});','obj(m,"tronco_caido",28,27);')
rep('obj(m,"tronco_caido",4,7,{solido:[[4,7],[5,7],[6,7],[7,7]]});','obj(m,"tronco_caido",4,7);')
rep('obj(m,"roca_grande",x,y,{solido:[[x,y],[x+1,y]]}));','obj(m,"roca_grande",x,y));')
helper=open(__file__.replace('arreglos_mapa.py','arreglos_mapa.js'),encoding='utf8').read()
rep('const pngProp=',helper+'const pngProp=')
open(dst,'w',encoding='utf8').write(s);print('ok')

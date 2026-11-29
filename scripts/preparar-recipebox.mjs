import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { validateRecipe, validateRecipeState, initialCategories, key } from '../src/recipes.js';
import { validateShared } from '../src/shared-state.js';

export function reassignRecipeCategories(shared) {
 validateShared(shared);
 const next=structuredClone(shared);
 next.recipes.categories=[...new Set([...next.recipes.categories.filter(c=>!isRetiredCategory(c)),...initialCategories])];
 next.recipes.recipes=next.recipes.recipes.map(recipe=>{
  const categories=categoriesForRecipe(recipe);
  return {...recipe,categories:categories.length?categories:['Otros']};
 });
 return validateShared(next);
}
export function replaceRecipeBook(shared,replacement) {
 validateShared(shared);validateRecipeState(replacement);
 const next=structuredClone(shared);
 next.recipes={...next.recipes,
  categories:[...new Set([...next.recipes.categories.filter(c=>!isRetiredCategory(c)),...replacement.categories])],
  recipes:structuredClone(replacement.recipes),
  seedBatches:[...new Set([...(next.recipes.seedBatches||[]),...(replacement.seedBatches||[])])]};
 return validateShared(next);
}

export const recipeCategories = {
 'Alubias con setas':['Legumbres','Verduras'],
 'Alubias verdes en salsa':['Verduras'],
 'Arroz con tofu':['Arroces','Legumbres','Verduras'],
 'Arroz meloso de verduras':['Arroces','Verduras'],
 'Bizcocho de cacao':['Postres'],
 'Carne guisada':['Carnes'],
 'Champiñones en salsa':['Verduras'],
 'Chorizos al vino':['Carnes'],
 'Ensaladilla rusa':['Ensaladas','Verduras','Pescados'],
 'Garbanzos con callos':['Legumbres','Carnes'],
 'Mejillones a la marinera':['Pescados'],
 'Noodles con verduras':['Pastas','Verduras'],
 'Pizza Burrata':['Otros'],
 'Pollo asado al romero':['Carnes'],
 'Porrusalda':['Sopas y cremas','Verduras'],
 'Pulled pork':['Carnes'],
 'Quiche vegetal':['Huevos','Verduras'],
 'Ramen':['Sopas y cremas','Pastas','Verduras'],
 'Red velvet':['Postres'],
 'Salmorejo':['Sopas y cremas','Verduras'],
 'Salsa chimichurri':['Otros'],
 'Salsa Tzatziki':['Otros'],
 'Sepia al ajillo':['Pescados'],
 'Solomillo Wellington':['Carnes'],
 'Sopa de cebolla':['Sopas y cremas'],
 'Sopa de fideos china':['Sopas y cremas','Pastas','Verduras'],
 'Sopas de Ajo Diego':['Sopas y cremas'],
 'Sushi':['Arroces','Pescados'],
 'Tarta de queso':['Postres'],
 'Tartaleta de espinacas':['Verduras'],
 'Tortilla de patatas':['Huevos','Verduras']
};
export const isRetiredCategory = category => ['primero','segundo','postre','1o','2o','1º','2º'].includes(key(category));
export function categoriesForRecipe(recipe) {
 const found=Object.entries(recipeCategories).find(([name])=>key(name)===key(recipe.name)||recipe.id===`recipebox-20261129-${createHash('sha256').update(name).digest('hex').slice(0,12)}`);
 return found?[...found[1]]:recipe.categories.filter(category=>!isRetiredCategory(category));
}

// Herramienta de mantenimiento puntual, no importador de la interfaz.
// P/HC/G aproximados por 100 g comestibles. Estimaciones genéricas propias,
// no análisis de estas marcas ni extracción de una base nutricional.
const profiles = {
  alubia:[7,14,0.5],garbanzo:[7,19,2.5],cebolla:[1.1,8,0.1],ajo:[6.4,28,0.5],
  seta:[3,3,0.3],aceite:[0,0,100],judia:[1.8,5,0.2],patata:[2,17,0.1],zanahoria:[0.9,7,0.2],
  panceta:[14,0,45],pimiento:[1,5,0.3],tofu:[13,1.5,7],arroz:[7,79,0.7],soja:[8,5,0.1],
  caldo:[0.5,1,0.3],calabacin:[1.2,2.5,0.3],esparrago:[2.2,2,0.2],tomate:[1,3.5,0.2],
  yogur:[4,5,3.5],azucar:[0,100,0],harina:[10,73,1],huevo:[12.6,0.7,10.6],cacao:[20,15,22],
  cerdo:[19,0,16],solomillo:[22,0,4],cerveza:[0.5,3,0,0.8],vino:[0,2.6,0,2],
  chorizo:[22,2,36],atun:[25,0,1],aceituna:[1,2,15],encurtido:[0.5,2,0.2],callos:[10,4,7],
  mejillon:[12,3.5,2.5],noodle:[10,70,2],repollo:[1.4,5,0.2],anacardo:[18,27,44],
  cacahuete:[26,12,49],cremaCacahuete:[25,14,50],teriyaki:[3,15,0],miel:[0,82,0],limon:[0.4,3,0.1],
  masaPizza:[8,48,5],queso:[25,1,28],burrata:[12,2,23],nuez:[15,7,65],pollo:[19,0,12],
  puerro:[1.5,7,0.3],mostaza:[5,6,5],tomateFrito:[1.5,10,5],ketchup:[1,23,0.2],bovril:[38,5,0.5],
  gouda:[25,2,27],mozzarella:[18,2,19],nata:[2,3,35],masaQuebrada:[6,45,25],mantequilla:[1,1,82],
  miso:[12,20,6],avena:[1,7,1.5],espinaca:[2.9,1.5,0.4],brote:[3,4,0.2],
  leche:[3.2,4.8,3.6],quesoCrema:[6,4,24],galletaBlanca:[5,66,25],pan:[8,50,2],jamon:[30,0.5,14],
  hierba:[10,35,5],vinagre:[0,0.5,0],pepino:[0.7,2,0.1],sepia:[16,1,1],hojaldre:[6,40,25],
  york:[18,2,4],emmental:[28,0.5,29],parmesano:[33,0,28],curry:[3,10,2],fideoArroz:[6,80,0.5],
  coco:[2,3,18],brocoli:[3,4,0.4],jengibre:[1.8,16,0.8],nori:[30,25,3],salmon:[20,0,13],
  aguacate:[2,2,15],quesoFresco:[12,3,10],oreo:[5,69,20],feta:[14,4,22],agua:[0,0,0]
};
const g=(name,profile,grams)=>({name,profile,quantity:grams,unit:'g',grams});
const ml=(name,profile,quantity,density=1)=>({name,profile,quantity,unit:'ml',grams:quantity*density});
const u=(name,profile,quantity,each)=>({name,profile,quantity,unit:'unidades',grams:quantity*each});
const t=name=>({name,profile:'agua',quantity:null,unit:'al gusto',grams:0});
const oil=(grams=20)=>g('aceite de oliva virgen extra','aceite',grams);
const onion=(n=1)=>u('cebolla','cebolla',n,150);
const garlic=(n=2)=>u('diente de ajo','ajo',n,3);
const potato=(n=3)=>u('patata','patata',n,180);
const carrot=(n=2)=>u('zanahoria','zanahoria',n,80);
const egg=(n=1)=>u('huevo','huevo',n,50);
// Toda cantidad añadida o equivalencia no explícita se describe en assumptions.
const specs = [
 {i:0,a:'Bote: 400 g escurridos; cebolla 150 g; ajo 3 g/diente; setas 250 g y AOVE 20 g asumidos.',ing:[g('alubias cocidas escurridas','alubia',400),onion(),garlic(),g('setas','seta',250),t('pimentón'),t('pimienta'),t('cayena (opcional)'),oil()]},
 {i:1,a:'Patata 180 g/unidad; zanahoria 80 g/unidad; AOVE 20 g. Se estima panceta 40 g como alternativa al hueso retirado: con hueso solo, la energía real puede ser menor.',ing:[oil(),garlic(),onion(.5),g('judías verdes','judia',250),g('hueso de jamón o panceta (estimado como panceta)','panceta',40),potato(),carrot(),t('pimienta'),t('pimentón'),t('cayena')]},
 {i:2,s:4,m:90,c:['Primero','Segundo'],a:'Faltan raciones/tiempo: 4 raciones y 90 min incluyendo 1 h de marinado. Pimientos 150 g cada uno, tofu 2 packs de 200 g, arroz seco 300 g, soja 40 ml. AOVE 15 g añadido por el salteado; agua/vinagre de marinado al gusto.',ing:[u('pimiento verde','pimiento',1,150),u('pimiento rojo','pimiento',1,150),u('pimiento amarillo','pimiento',1,150),onion(),g('tofu','tofu',400),g('arroz seco','arroz',300),ml('salsa de soja','soja',40),oil(15),t('agua'),t('vinagre')]},
 {i:3,a:'Medida de arroz: 160 g secos. Caldo 400 ml; media cebolla 75 g; medio pimiento 75 g; zanahoria pequeña 60 g; calabacín pequeño 200 g; espárragos 100 g; champiñones 150 g; tomate 3 cucharadas de 15 g. AOVE 15 g del sofrito añadido.',ing:[g('arroz seco','arroz',160),ml('caldo de verduras','caldo',400),onion(.5),u('pimiento rojo o verde','pimiento',.5,150),g('zanahoria','zanahoria',60),g('calabacín','calabacin',200),g('espárragos trigueros','esparrago',100),g('champiñones','seta',150),g('tomate triturado','tomate',45),oil(15)]},
 {i:4,a:'Yogur/vaso de 125 ml: yogur 125 g; aceite medio vaso 57.5 g; azúcar un vaso 100 g; harina tres vasos 225 g sin compactar; cacao puro 25 g. Levadura 16 g sin aporte significativo; limón opcional excluido.',ing:[g('yogur natural','yogur',125),g('aceite de girasol','aceite',57.5),g('azúcar','azucar',100),g('harina de trigo','harina',225),egg(3),g('levadura química','agua',16),g('cacao puro o colacao (estimado como cacao puro)','cacao',25),t('limón (opcional)')]},
 {i:5,a:'Se respetan 1 kg de cerdo y 2 raciones aunque resulten abundantes. Media bandeja de champiñones 125 g; cerveza 330 ml; caldo retenido 250 ml; AOVE 15 g del sofrito añadido. Alcohol retenido aproximado de cerveza: 0.8 g/100 g.',ing:[g('champiñones','seta',125),g('aguja de cerdo','cerdo',1000),onion(),carrot(),garlic(4),ml('caldo de pollo','caldo',250),ml('cerveza negra','cerveza',330),oil(15)]},
 {i:6,a:'Champiñones 400 g; vasito 100 ml: se calcula la alternativa vino blanco, con alcohol residual aproximado. Harina cucharada 10 g; AOVE 15 g por sofrito. Vinagre/limón quedan como alternativa escrita.',ing:[ml('vino blanco o vinagre o limón (estimado como vino)','vino',100),g('champiñones','seta',400),garlic(),t('cayena'),g('harina de trigo','harina',10),t('perejil'),t('agua'),oil(15)]},
 {i:7,a:'Se respetan 1.5 raciones. Vaso de vino 200 ml; AOVE 10 g; alcohol residual del vino 2 g/100 g, aproximado.',ing:[g('chorizo de cocer','chorizo',250),ml('vino blanco','vino',200),t('laurel'),oil(10)]},
 {i:8,a:'Patatas 180 g/unidad, zanahorias 80 g; lata de atún 60 g escurridos; tomate 150 g; aceitunas y encurtidos 50 g cada uno. Mayonesa/aliño opcional no incluidos.',ing:[t('sal'),potato(),carrot(),egg(),g('atún al natural escurrido','atun',60),onion(.5),u('tomate','tomate',1,150),g('aceitunas','aceituna',50),g('pepinillos o cebolletas en vinagre','encurtido',50),t('mayonesa o aliño (opcional, no incluido en nutrición)')]},
 {i:9,a:'Bote de garbanzos 400 g escurridos; bloque de callos precocinados 300 g. Composición de callos genérica: cambia bastante por marca.',ing:[g('garbanzos cocidos escurridos','garbanzo',400),g('callos precocinados','callos',300)]},
 {i:10,a:'1 kg de mejillones con concha: 250 g comestibles estimados; se conserva 1 kg en compra. Harina 10 g, pimentón 2 g, perejil 10 g, vaso de caldo 200 ml, AOVE 20 g. Vino: alcohol residual 4 g/100 g por cocción breve.',ing:[{...g('mejillones con concha','mejillon',1000),grams:250},ml('vino blanco','vino',400),onion(),g('harina de trigo','harina',10),g('pimentón','hierba',2),t('laurel'),ml('caldo de cocción de mejillones','caldo',200),g('perejil','hierba',10),t('sal'),t('pimienta'),oil()]},
 {i:11,a:'Chalotas 30 g/unidad; ajo 3 g; repollo: 25 % de una pieza de 800 g = 200 g. Cucharada: 15 ml líquidos, 16 g crema de cacahuete, 21 g miel; cucharadita azúcar 4 g, aceite 4.6 g. Lima: 30 g de zumo.',ing:[g('noodles secos','noodle',175),oil(4.6),u('chalota','cebolla',2,30),garlic(1),carrot(),u('pimiento rojo','pimiento',2,150),g('repollo rojo','repollo',200),g('anacardos tostados','anacardo',100),t('cilantro fresco'),g('crema de cacahuete','cremaCacahuete',32),ml('salsa de soja','soja',22.5),ml('aceite de sésamo','aceite',22.5,.92),ml('salsa teriyaki','teriyaki',15),ml('vinagre','vinagre',22.5),g('azúcar','azucar',4),g('miel','miel',31.5),g('zumo de lima','limon',30)]},
 {i:12,a:'Masa de pizza espelta 250 g; champiñones 100 g, tomate 100 g, rallado 80 g, burrata 125 g y nueces 30 g. Productos genéricos, no etiqueta de Carrefour.',ing:[g('masa de pizza de espelta','masaPizza',250),g('champiñones','seta',100),g('tomate triturado','tomate',100),g('queso rallado','queso',80),g('burrata con trufa','burrata',125),t('orégano'),g('nueces','nuez',30)]},
 {i:13,a:'Se conserva el tiempo total 780 min, incluido macerado. Pollo 1 kg bruto con hueso/piel: 650 g comestibles estimados; vinagre 100 ml. No se añade aceite no indicado.',ing:[t('sal'),t('pimienta'),garlic(4),ml('vinagre','vinagre',100),t('romero'),t('tomillo'),t('laurel'),{...g('pollo con hueso','pollo',1000),grams:650}]},
 {i:14,a:'2–3 raciones se convierte en base de 2.5. Puerro grande 200 g; patatas 180 g/unidad; zanahorias 80 g/unidad; AOVE 20 g.',ing:[g('puerro','puerro',200),potato(),carrot(3),oil(),t('pimienta'),t('cayena')]},
 {i:15,a:'4–5 raciones: base 4.5. Cucharada mostaza/tomate 15 g; Bovril 2 cucharaditas = 10 g. Se cuenta toda la salsa reducida; el agua evaporada no cambia energía. Pan de servicio no incluido.',ing:[g('aguja de cerdo','cerdo',1000),t('laurel'),onion(),garlic(8),ml('vinagre','vinagre',180),g('azúcar','azucar',50),g('pimentón dulce','hierba',2),g('pimentón picante','hierba',2),g('comino','hierba',2),t('cayena'),g('mostaza','mostaza',45),g('tomate frito','tomateFrito',30),ml('ketchup','ketchup',80,1.1),g('concentrado de carne Bovril','bovril',10)]},
 {i:16,a:'2–3 raciones: 2.5. Gouda 2 lonchas de 20 g; mozzarella 125 g; medio calabacín 150 g; 6 champiñones 120 g; nata 50 ml; masa 230 g. AOVE 10 g y mantequilla 5 g indicados en preparación.',ing:[egg(4),g('queso gouda','gouda',40),g('mozzarella','mozzarella',125),g('calabacín','calabacin',150),onion(.2),g('champiñones','seta',120),ml('nata líquida','nata',50),g('masa quebrada','masaQuebrada',230),t('pimienta negra'),t('nuez moscada'),t('sal'),oil(10),g('mantequilla','mantequilla',5)]},
 {i:17,s:4,a:'Sin raciones: 4 por el volumen de caldo. Miso sobre 20 g; fideos secos 240 g; cebolleta 50 g; AOVE 15 g para sofrito. Toppings son alternativas: escenario tofu 200 g, puerro 100 g, zanahoria 80 g y espinacas 100 g; otros excluidos.',ing:[onion(),garlic(),u('cebolleta','cebolla',1,50),ml('caldo de verduras','caldo',1000),g('sopa de miso','miso',20),t('sriracha o guindilla (opcional)'),ml('bebida de avena','avena',500),g('fideos secos','noodle',240),g('tofu (topping elegido)','tofu',200),g('puerro (topping elegido)','puerro',100),carrot(1),g('espinacas (topping elegido)','espinaca',100),t('otros toppings opcionales: nueces, brotes de soja, calabacín o setas'),oil(15)]},
 {i:18,a:'Se respetan 6 raciones grandes. Leche entera; aceite 0.92 g/ml; colorante 1.5 cucharadas; Filipinos blancos 100 g asumidos. Incluye todo el frosting y decoración. Valores altos esperables por tamaño y azúcar.',ing:[g('harina de trigo','harina',330),g('cacao puro','cacao',30),g('azúcar','azucar',300),egg(3),ml('aceite de girasol','aceite',200,.92),ml('leche entera','leche',250),ml('vinagre','vinagre',15),g('bicarbonato','agua',7),g('levadura química','agua',5),ml('colorante rojo','agua',22.5),t('sal'),g('Filipinos blancos','galletaBlanca',100),g('queso crema','quesoCrema',225),g('mantequilla','mantequilla',115),g('azúcar glas','azucar',350),t('vainilla')]},
 {i:19,a:'Guarnición estimada: 2 huevos y 60 g de jamón para el total. Se conserva el aceite indicado: 100 g.',ing:[g('tomate','tomate',1000),garlic(1),g('pan','pan',100),oil(100),egg(2),g('jamón serrano en tacos','jamon',60)]},
 {i:20,s:10,a:'Sin raciones: 10 raciones de salsa, unas 28 g cada una. AOVE 125 ml = 115 g. Hierbas/especias secas aproximadas: cayena 6 g, orégano 6 g, tomillo 1 g, comino 2 g, perejil 4 g, pimentón 6 g.',ing:[garlic(4),g('cayena molida','hierba',6),g('orégano','hierba',6),g('tomillo','hierba',1),g('comino','hierba',2),g('perejil','hierba',4),g('pimentón dulce','hierba',6),ml('aceite de oliva virgen extra','aceite',125,.92),ml('vinagre','vinagre',125),t('sal')]},
 {i:21,s:8,a:'Sin raciones: 8 de salsa, unas 70 g antes de escurrir pepino. Yogur natural entero, pepino 250 g, ajo 1–3 = 2 dientes; vinagre 45 ml; AOVE 30 ml = 27.6 g.',ing:[g('yogur natural','yogur',300),u('pepino','pepino',1,250),garlic(2),ml('vinagre de vino','vinagre',45),t('eneldo (opcional)'),ml('aceite de oliva virgen extra','aceite',30,.92),t('sal'),t('pimienta')]},
 {i:22,a:'1–2 raciones: 1.5. Sepia limpia 400 g; limón 20 g de zumo; vinagre 15 ml y AOVE 25 g retenido para todos los usos de la preparación.',ing:[u('sepia limpia','sepia',1,400),garlic(),t('perejil'),g('zumo de limón','limon',20),ml('vinagre','vinagre',15),oil(25)]},
 {i:23,a:'3–4 raciones: 3.5. Solomillo 600 g, hojaldre 250 g, queso 100 g, york 100 g. Se añaden de la preparación champiñones 200 g, 1 huevo para pintar y AOVE 10 g para sellar.',ing:[g('solomillo de cerdo','solomillo',600),g('hojaldre','hojaldre',250),g('queso','queso',100),g('jamón york','york',100),onion(1/3),t('sal'),t('pimienta'),g('champiñones','seta',200),egg(),oil(10)]},
 {i:24,s:6,a:'Sin raciones: 6, una por rebanada. Rebanada de pan 30 g; pastillas de caldo 10 g/unidad; Jerez 5 ml. Tiempo 15 min del CSV contradice los 35 min de cocción: se adopta 45 min con gratinado.',m:45,ing:[oil(50),g('cebolla','cebolla',500),ml('agua','agua',1000),g('pastillas de caldo','caldo',20),t('pimienta blanca'),ml('vino de Jerez','vino',5),g('pan tostado','pan',180),g('queso emmental','emmental',50),g('queso parmesano','parmesano',50)]},
 {i:25,a:'2–3 raciones: 2.5. Fideos de arroz secos 150 g; coco 200 ml; cacahuetes 25 g; crema cacahuete 5 g; curry 5 g; jengibre 5 g; verduras 100 g cada una de judía, champiñón y brócoli. AOVE 10 g del sofrito. Pollo/huevo opcionales excluidos.',ing:[g('pasta de curry rojo','curry',5),g('fideos de arroz secos','fideoArroz',150),g('crema de cacahuete','cremaCacahuete',5),ml('leche de coco','coco',200),g('cacahuetes','cacahuete',25),g('pastilla de caldo','caldo',10),g('jengibre','jengibre',5),garlic(1),g('judías verdes','judia',100),g('champiñones','seta',100),g('brócoli','brocoli',100),t('pollo o huevo (opcional, no incluido en nutrición)'),oil(10)]},
 {i:26,c:['Primero'],a:'Rebanada de pan 40 g; tacos de jamón 50 g; pimentón 2 g y AOVE 10 g para el sofrito indicado en pasos.',ing:[garlic(),g('pan','pan',40),g('jamón serrano en tacos','jamon',50),egg(),g('pimentón','hierba',2),oil(10)]},
 {i:27,a:'2–3 raciones: 2.5. Vaso de arroz seco 180 g; vinagre 30 ml; azúcar 6 g de media cucharada; nori 5 g. Rellenos alternativos, escenario elegido: salmón 150 g, aguacate 100 g y queso crema 60 g. No se suman todos los rellenos posibles.',ing:[g('arroz redondo seco','arroz',180),ml('vinagre','vinagre',30),t('sal'),g('azúcar','azucar',6),u('alga nori','nori',2,2.5),g('salmón (relleno elegido)','salmon',150),g('aguacate (relleno elegido)','aguacate',100),g('queso crema (relleno elegido)','quesoCrema',60),t('otros rellenos opcionales: atún, bacalao, surimi o gambas')]},
 {i:28,a:'Queso fresco genérico; nata 35 %. Base sin cantidades: Oreo 150 g y mantequilla 60 g. Se mantienen 8 raciones y 220 min incluidos reposos.',ing:[g('queso crema','quesoCrema',400),g('queso fresco','quesoFresco',100),g('nata 35 %','nata',250),egg(4),g('azúcar','azucar',90),g('harina de trigo','harina',10),g('galletas Oreo','oreo',150),g('mantequilla','mantequilla',60)]},
 {i:29,a:'Hojaldre 250 g; bandeja champiñones 250 g. Alternativas: se estima 1 ajo de 3 g y 100 g feta. AOVE 3 cucharadas = 41.4 g. Se conservan 2 raciones grandes.',ing:[g('hojaldre','hojaldre',250),g('espinacas','espinaca',300),g('champiñones','seta',250),onion(),g('tomate frito','tomateFrito',50),g('jamón serrano en tacos','jamon',50),garlic(1),g('queso feta o queso en lonchas (estimado como feta)','feta',100),egg(),oil(41.4)]},
 {i:30,a:'3–4 raciones: 3.5. Patatas 180 g/unidad; 4/5 huevos se interpreta como 4–5, base 4.5. AOVE retenido tras freír/escurrir 60 g, no todo el aceite de fritura. Queso/york opcionales excluidos.',ing:[oil(60),onion(),potato(4),egg(4.5),t('queso y jamón york (opcional, no incluido en nutrición)')]}
];

export function parseCsv(text) {
 const rows=[];let row=[],cell='',quoted=false;
 text=text.replace(/^\uFEFF/,'');
 for(let i=0;i<text.length;i++) {
  const ch=text[i];
  if(ch==='"') {if(quoted&&text[i+1]==='"'){cell+='"';i++;}else quoted=!quoted;}
  else if(!quoted&&(ch===','||ch==='\n'||ch==='\r')) {
   row.push(cell);cell='';if(ch!==','){if(ch==='\r'&&text[i+1]==='\n')i++;if(row.some(Boolean))rows.push(row);row=[];}
  } else cell+=ch;
 }
 if(quoted)throw new Error('CSV con comillas sin cerrar.');
 if(cell||row.length){row.push(cell);rows.push(row);}
 const header=rows.shift();
 if(!header?.includes('title')||!header.includes('ingredients')||!header.includes('instructions'))throw new Error('Columnas de RecipeBox no reconocidas.');
 return rows.map((values,index)=>{if(values.length!==header.length)throw new Error(`Fila ${index+2} incompleta.`);return Object.fromEntries(header.map((name,i)=>[name,values[i]]));});
}
function servings(value) {
 const numbers=value.match(/\d+(?:[.,]\d+)?/g)?.map(n=>Number(n.replace(',','.')));
 return numbers?.length===2?(numbers[0]+numbers[1])/2:numbers?.[0];
}
export function prepareRecipes(text) {
 if(createHash('sha256').update(text).digest('hex')!=='f72b519e98e32a16bceb2efffad881cb5387da339daddb52f97904f99a928475')throw new Error('El CSV ha cambiado desde la revisión. Hay que revisar sus cantidades antes de aplicar esta adaptación.');
 const rows=parseCsv(text);
 if(rows.length!==specs.length)throw new Error('El CSV no coincide con las 31 recetas revisadas. No se aplica una adaptación por posición a otro archivo.');
 const expected=['Alubias con setas','Alubias verdes en salsa','Arroz con tofu','Arroz meloso de verduras','Bizcocho de cacao','Carne guisada','Champiñones en salsa','Chorizos al vino','Ensaladilla rusa','Garbanzos con callos','Mejillones a la marinera','Noodles con verduras','Pizza Burrata','Pollo asado al romero','Porrusalda','Pulled pork','Quiche vegetal','Ramen','Red velvet','Salmorejo','Salsa chimichurri','Salsa Tzatziki','Sepia al ajillo','Solomillo Wellington','Sopa de cebolla','Sopa de fideos china','Sopas de Ajo Diego','Sushi','Tarta de queso','Tartaleta de espinacas','Tortilla de patatas'];
 const categories=[...initialCategories];
 const recipes=rows.map((row,i)=>{
  const name=row.title.trim();if(name!==expected[i])throw new Error(`La receta ${i+1} no coincide con la revisión.`);
  const spec=specs[i],count=spec.s||servings(row.quantity),totals=[0,0,0,0];
  for(const ingredient of spec.ing) {
   const profile=profiles[ingredient.profile];if(!profile)throw new Error('Falta perfil nutricional.');
   for(let j=0;j<4;j++)totals[j]+=(profile[j]||0)*ingredient.grams/100;
  }
  // Cocción breve de mejillones: retención de alcohol mayor que el perfil genérico.
  if(i===10)totals[3]+=8;
  const energy=totals.slice(0,3).map((value,j)=>value*(j===2?9:4));
  const sum=energy.reduce((a,b)=>a+b,0),kcal=Math.round((sum+totals[3]*7)/count/5)*5;
  const macros=energy.map(value=>Math.round(value/sum*1000)/10);macros[2]=Math.round((100-macros[0]-macros[1])*10)/10;
  const steps=row.instructions.replace(/^Î/,'').split(/\r?\n+/).map(s=>s.trim().replace(/^[-•]\s*/, '')).filter(Boolean);
  if(i===27)steps[steps.length-1]='Para pescado destinado a consumo crudo, usar producto previamente congelado apto para ese uso. En congelación doméstica, AESAN recomienda −20 °C o menos durante cinco días; las 48 horas del texto original se han corregido.';
  const recipe={id:`recipebox-20261129-${createHash('sha256').update(name).digest('hex').slice(0,12)}`,name,
   categories:[...recipeCategories[name]],minutes:spec.m||Number(row.totalTime),servings:count,kcal,macros,
   ingredients:spec.ing.map(({name,quantity,unit})=>({name,quantity,unit})),steps,
   nutritionEstimate:{method:'Ingredientes genéricos, pesos comestibles y factores 4/4/9; estimación, no medición.',assumptions:spec.a,proteinGrams:totals[0],carbGrams:totals[1],fatGrams:totals[2],residualAlcoholGrams:totals[3]},
   importSource:{file:'export_myrecipebox_csv_2026-11-29.csv',originalServings:row.quantity,originalMinutes:row.totalTime,originalIngredients:row.ingredients,notes:row.notes||'',source:row.source||''}};
  if(!recipe.categories.length)recipe.categories=['Otros'];
  return validateRecipe(recipe,categories);
 });
 const result={schemaVersion:1,categories,recipes,seedBatches:['recetas-iniciales-v1','recipebox-2026-11-29']};validateRecipeState(result);return result;
}
if(process.argv[1]===fileURLToPath(import.meta.url)) {
 const source=new URL('../../export_myrecipebox_csv_2026-11-29.csv',import.meta.url);
 const text=readFileSync(source,'utf8'),result=prepareRecipes(text);
 mkdirSync(new URL('../.local/',import.meta.url),{recursive:true});
 writeFileSync(new URL('../.local/recipebox-replacement.json',import.meta.url),JSON.stringify(result,null,2)+'\n');
 const report=['# Adaptación de RecipeBox — 29/11/2026','',
 '31 recetas adaptadas. Se sustituye únicamente el recetario; menús, snapshots, compra y preferencias de personas se conservan.',
 '', '## Método y límites', '',
 'Los perfiles P/HC/G por 100 g son estimaciones genéricas propias incluidas en scripts/preparar-recipebox.mjs. No se han obtenido analíticas, etiquetas de las marcas ni valores exactos de una base de datos. Se intentó descargar USDA SR Legacy, pero la red de la terminal no lo permitió; no se atribuyen a USDA los números empleados.',
 'Se suman gramos comestibles × perfil/100; kcal = 4P + 4HC + 9G + 7 × alcohol residual estimado. Se divide entre raciones originales y se redondea a 5 kcal. Los porcentajes P/HC/G se normalizan sobre esos tres macronutrientes, excluyendo alcohol; suman 100. No se cuenta energía independiente de fibra ni ácidos orgánicos.',
 'Factores generales: [FAO](https://www.fao.org/4/y5022e/y5022e04.htm). Información sobre variación y tipos de datos: [USDA FoodData Central](https://fdc.nal.usda.gov/data-documentation/). Las cantidades de aceite, pesos domésticos, marcas, escurrido y alternativas producen incertidumbre importante.',
 'Se conservan raciones explícitas aunque sean grandes; rangos se convierten en su punto medio. Las alternativas no se suman todas: se documenta el escenario elegido. Las cantidades asumidas se usan también para que la lista de compra pueda escalar; el texto original se conserva en importSource.originalIngredients.',
 'Se ha corregido únicamente la nota de sushi de 48 horas a la recomendación doméstica AESAN de cinco días a −20 °C o inferior: [AESAN](https://www.aesan.gob.es/AECOSAN/docs/documentos/publicaciones/seguridad_alimentaria/Triptico_anisakis_18.pdf).',
 '', '## Resultado por receta', '', '| Receta | Raciones base | Minutos | kcal/ración aprox. | P / HC / G (%) |', '|---|---:|---:|---:|---|',
 ...result.recipes.map(r=>`| ${r.name} | ${r.servings} | ${r.minutes} | ${r.kcal} | ${r.macros.map(n=>Number(n.toFixed(1))).join(' / ')} |`),
 '', '## Categorías asignadas', '', 'Se retiran Primero, Segundo y Postre (singular). Se usan las categorías originales; Postres (plural) se conserva. La pizza queda en Otros porque no hay una categoría de pizzas o masas. Las categorías múltiples reflejan componentes principales, sin clasificar por cada condimento o guarnición menor.', '',
 '| Receta | Categorías |', '|---|---|', ...result.recipes.map(r=>`| ${r.name} | ${r.categories.join(', ')} |`),
 '', '## Supuestos específicos', '', ...result.recipes.flatMap(r=>[`### ${r.name}`,'',r.nutritionEstimate.assumptions,''])];
 writeFileSync(new URL('../docs/ADAPTACION_RECIPEBOX.md',import.meta.url),report.join('\n'));
 console.log(`Preparadas ${result.recipes.length} recetas. Revisa docs/ADAPTACION_RECIPEBOX.md antes de publicar.`);
}

import { serviceMenu } from './service-menu.js';
import { referenceImages } from './reference-images.js';
const local = name => 'WhatsApp Image 2026-12-25 at ' + name + '.jpeg';
const stock = id => 'reference-' + id + '.jpeg';
const beautyImages = {"Oxylife Tan Clean":"beauty-tan-clean.png","Oxylife Natural Radiance 5 Creme Bleach":"beauty-creme-bleach.png","OxyGlow D-Tan Facial":"beauty-dtan-facial.jpeg"};
const pools = {
  "Men's haircuts": [...referenceImages.men.map(stock),local('1.37.25 AM (2)'),local('1.37.26 AM (1)'),local('9.14.24 AM (1)'),local('9.14.24 AM (2)'),local('9.14.25 AM'),local('9.14.24 AM')],
  'Haircuts & styling': [...referenceImages.styling.map(stock),local('1.37.26 AM (2)'),local('1.37.25 AM (1)'),local('1.37.24 AM (1)'),local('9.20.07 AM (1)'),local('9.20.08 AM'),local('1.37.26 AM')],
  'Colour & highlights': [...referenceImages.colour.map(stock),local('1.37.26 AM'),local('1.37.24 AM (1)'),local('1.37.25 AM (1)'),local('9.20.07 AM')],
  'Care & treatments': referenceImages.care.map(stock),
  'Perms & beard care': [stock(3065171),stock(7755651),stock(3065208),stock(12774831),stock(973403),'curl-styling.jpeg','beard-care.jpeg',stock(7518746),stock(33448217)]
};
const lists = Object.entries(serviceMenu).map(([category,titles]) => titles.map((title,index) => ({title,category,image:category === 'Beauty' ? beautyImages[title] : pools[category][index],alt:category === 'Beauty' ? title + ' product' : category + ' service reference'})));
// Interleave categories so the initial preview offers three different service types.
export const lookbook = [];
for(let index=0;index<Math.max(...lists.map(list=>list.length));index++) for(const list of lists) if(list[index]) lookbook.push(list[index]);

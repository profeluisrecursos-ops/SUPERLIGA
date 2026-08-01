export const ROSTER_SNAPSHOT = '2026-08-01';
export const ROSTER_SEASON = '2026-27';

const roster = (GK, DEF, MID, FWD) => ({ GK, DEF, MID, FWD });
const names = (value) => value.split('|').map((name) => name.trim()).filter(Boolean);

// Plantillas jugables de 22 futbolistas. La información deportiva se mantiene aquí,
// separada del motor de Carrera, para poder publicar futuras altas y bajas fácilmente.
const REAL_ROSTERS = {
  RMA: roster(
    'Thibaut Courtois|Andriy Lunin',
    'Denzel Dumfries|Trent Alexander-Arnold|Éder Militão|Dean Huijsen|Ibrahima Konaté|Raúl Asencio|Álvaro Carreras|Marc Cucurella',
    'Jude Bellingham|Federico Valverde|Aurélien Tchouaméni|Eduardo Camavinga|Arda Güler|Bernardo Silva|Brahim Díaz',
    'Kylian Mbappé|Vinícius Júnior|Rodrygo|Franco Mastantuono|Endrick'
  ),
  BAR: roster(
    'Joan García|Marc-André ter Stegen|Wojciech Szczęsny',
    'Jules Koundé|Pau Cubarsí|Ronald Araújo|Alejandro Balde|Andreas Christensen|Eric García|Gerard Martín',
    'Pedri|Frenkie de Jong|Dani Olmo|Gavi|Fermín López|Marc Casadó|Marc Bernal',
    'Lamine Yamal|Raphinha|Ferran Torres|Anthony Gordon|Karim Adeyemi'
  ),
  MCI: roster(
    'Gianluigi Donnarumma|James Trafford|Marcus Bettinelli',
    'Rúben Dias|Joško Gvardiol|Marc Guéhi|Rayan Aït-Nouri|Abdukodir Khusanov|Rico Lewis|Vitor Reis|Max Alleyne',
    'Rodri|Phil Foden|Tijjani Reijnders|Rayan Cherki|Elliot Anderson|Mateo Kovačić',
    'Erling Haaland|Omar Marmoush|Savinho|Jérémy Doku|Oscar Bobb'
  ),
  LIV: roster(
    'Alisson Becker|Giorgi Mamardashvili|Freddie Woodman',
    'Virgil van Dijk|Jérémy Jacquet|Milos Kerkez|Conor Bradley|Joe Gomez|Giovanni Leoni|Jeremie Frimpong',
    'Florian Wirtz|Alexis Mac Allister|Dominik Szoboszlai|Ryan Gravenberch|Curtis Jones|Harvey Elliott|Wataru Endo',
    'Alexander Isak|Hugo Ekitike|Cody Gakpo|Federico Chiesa|Rio Ngumoha'
  ),
  ARS: roster(
    'David Raya|Kepa Arrizabalaga|Illan Meslier',
    'William Saliba|Gabriel Magalhães|Jurriën Timber|Riccardo Calafiori|Piero Hincapié|Ben White|Cristhian Mosquera|Myles Lewis-Skelly',
    'Declan Rice|Martin Ødegaard|Martín Zubimendi|Eberechi Eze|Mikel Merino|Ethan Nwaneri',
    'Bukayo Saka|Viktor Gyökeres|Kai Havertz|Noni Madueke|Gabriel Martinelli'
  ),
  CHE: roster(
    'Robert Sánchez|Filip Jørgensen|Mike Penders',
    'Reece James|Levi Colwill|Trevoh Chalobah|Jorrel Hato|Benoît Badiashile|Wesley Fofana|Malo Gusto|Tosin Adarabioyo',
    'Cole Palmer|Moisés Caicedo|Enzo Fernández|Andrey Santos|Romeo Lavia|Dário Essugo',
    'João Pedro|Pedro Neto|Estêvão|Liam Delap|Jamie Gittens'
  ),
  MUN: roster(
    'Senne Lammens|Altay Bayındır|Tom Heaton',
    'Matthijs de Ligt|Lisandro Martínez|Harry Maguire|Diogo Dalot|Noussair Mazraoui|Luke Shaw|Patrick Dorgu',
    'Bruno Fernandes|Kobbie Mainoo|Youri Tielemans|Mason Mount|Manuel Ugarte|Amad Diallo',
    'Benjamin Šeško|Bryan Mbeumo|Matheus Cunha|Shea Lacey|Joshua Zirkzee|Marcus Rashford'
  ),
  BAY: roster(
    'Manuel Neuer|Jonas Urbig|Sven Ulreich',
    'Dayot Upamecano|Jonathan Tah|Alphonso Davies|Kim Min-jae|Hiroki Itō|Josip Stanišić|Nathaniel Brown',
    'Joshua Kimmich|Jamal Musiala|Aleksandar Pavlović|Konrad Laimer|Tom Bischof|Lennart Karl|Arijon Ibrahimović',
    'Harry Kane|Michael Olise|Luis Díaz|Serge Gnabry|Ismael Saibari'
  ),
  BVB: roster(
    'Gregor Kobel|Alexander Meyer|Marcel Lotka',
    'Nico Schlotterbeck|Waldemar Anton|Ramy Bensebaini|Yan Couto|Julian Ryerson|Niklas Süle|Filippo Mané',
    'Felix Nmecha|Pascal Groß|Marcel Sabitzer|Jobe Bellingham|Carney Chukwuemeka|Julian Brandt',
    'Serhou Guirassy|Maximilian Beier|Fábio Silva|Julien Duranville|Cole Campbell|Samuel Bamba'
  ),
  PSG: roster(
    'Lucas Chevalier|Matvey Safonov|Renato Marin',
    'Achraf Hakimi|Nuno Mendes|Marquinhos|Willian Pacho|Illia Zabarnyi|Lucas Hernández|Lucas Beraldo',
    'Vitinha|João Neves|Fabián Ruiz|Warren Zaïre-Emery|Senny Mayulu|Dro Fernández',
    'Ousmane Dembélé|Khvicha Kvaratskhelia|Désiré Doué|Bradley Barcola|Gonçalo Ramos|Ibrahim Mbaye'
  ),
  INT: roster(
    'Ivan Provedel|Yann Sommer|Josep Martínez',
    'Alessandro Bastoni|John Stones|Manuel Akanji|Benjamin Pavard|Federico Dimarco|Yann Bisseck|Carlos Augusto|Stefan de Vrij',
    'Nicolò Barella|Hakan Çalhanoğlu|Petar Sučić|Piotr Zieliński|Andy Diouf|Henrikh Mkhitaryan',
    'Lautaro Martínez|Marcus Thuram|Francesco Pio Esposito|Ange-Yoan Bonny|Luis Henrique'
  ),
  MIL: roster(
    'Mike Maignan|Pietro Terracciano|Lorenzo Torriani',
    'Fikayo Tomori|Strahinja Pavlović|Matteo Gabbia|Davide Bartesaghi|Koni De Winter|Zachary Athekame|Pervis Estupiñán',
    'Luka Modrić|Adrien Rabiot|Samuele Ricci|Ruben Loftus-Cheek|Youssouf Fofana|Ardon Jashari',
    'Rafael Leão|Christian Pulisic|Santiago Giménez|Christopher Nkunku|Alexis Saelemaekers|Samuel Chukwueze'
  ),
  JUV: roster(
    'Michele Di Gregorio|Mattia Perin|Carlo Pinsoglio',
    'Bremer|Pierre Kalulu|Federico Gatti|Lloyd Kelly|Andrea Cambiaso|Juan Cabal|Emil Holm',
    'Manuel Locatelli|Khéphren Thuram|Weston McKennie|Teun Koopmeiners|Vasilije Adžić|Fabio Miretti',
    'Kenan Yıldız|Jonathan David|Edon Zhegrova|Francisco Conceição|Arkadiusz Milik|Jeff Ekhator'
  ),
  NAP: roster(
    'Alex Meret|Vanja Milinković-Savić|Nikita Contini',
    'Alessandro Buongiorno|Amir Rrahmani|Giovanni Di Lorenzo|Mathías Olivera|Miguel Gutiérrez|Sam Beukema|Luca Marianucci',
    'Kevin De Bruyne|Scott McTominay|Stanislav Lobotka|Frank Anguissa|Billy Gilmour|Antonio Vergara',
    'Romelu Lukaku|David Neres|Noa Lang|Matteo Politano|Lorenzo Lucca|Alisson Santos'
  ),
  ATM: roster(
    'Jan Oblak|Juan Musso|Antonio Gomis',
    'José María Giménez|Robin Le Normand|Dávid Hancko|Nahuel Molina|Marc Pubill|Alejandro Grimaldo|Clément Lenglet',
    'Marcos Llorente|Pablo Barrios|Álex Baena|Conor Gallagher|Johnny Cardoso|Thiago Almada',
    'Julián Álvarez|Alexander Sørloth|Giuliano Simeone|Nico González|Antoine Griezmann|Carlos Martín'
  ),
  TOT: roster(
    'Guglielmo Vicario|Antonín Kinský|Brandon Austin',
    'Cristian Romero|Micky van de Ven|Pedro Porro|Destiny Udogie|Kevin Danso|Radu Drăgușin|Djed Spence',
    'James Maddison|Lucas Bergvall|Pape Matar Sarr|Rodrigo Bentancur|Archie Gray|João Palhinha',
    'Dominic Solanke|Mohammed Kudus|Xavi Simons|Mathys Tel|Brennan Johnson|Wilson Odobert'
  ),
  NEW: roster(
    'Nick Pope|Aaron Ramsdale|Martin Dúbravka',
    'Sven Botman|Fabian Schär|Tino Livramento|Lewis Hall|Kieran Trippier|Malick Thiaw|Dan Burn',
    'Bruno Guimarães|Sandro Tonali|Joelinton|Jacob Ramsey|Lewis Miley|Joe Willock',
    'Anthony Elanga|Yoane Wissa|Nick Woltemade|Harvey Barnes|Jacob Murphy|William Osula'
  ),
  BEN: roster(
    'Anatoliy Trubin|Samuel Soares|André Gomes',
    'António Silva|Nicolás Otamendi|Tomás Araújo|Samuel Dahl|Alexander Bah|Leandro Barreiro|Rafael Obrador',
    'Orkun Kökçü|Fredrik Aursnes|Richard Ríos|Enzo Barrenechea|João Rego|Georgiy Sudakov',
    'Vangelis Pavlidis|Kerem Aktürkoğlu|Andreas Schjelderup|Bruma|Franjo Ivanović|Tiago Gouveia'
  ),
  POR: roster(
    'Diogo Costa|Cláudio Ramos|Gonçalo Ribeiro',
    'Nehuén Pérez|Jan Bednarek|Zé Pedro|Francisco Moura|Martim Fernandes|Alberto Costa|Prpic',
    'Alan Varela|Gabri Veiga|Stephen Eustáquio|Rodrigo Mora|Victor Froholdt|Tomás Pérez',
    'Samu Aghehowa|Pepê|Borja Sainz|William Gomes|Deniz Gül|Luuk de Jong'
  ),
  AJA: roster(
    'Vítězslav Jaroš|Remko Pasveer|Diant Ramaj',
    'Josip Šutalo|Youri Baas|Dies Janse|Anton Gaaei|Owen Wijndal|Lucas Rosa|Ahmetcan Kaplan',
    'Davy Klaassen|Kenneth Taylor|Jordan Henderson|Kian Fitz-Jim|Jorthy Mokio|Branco van den Boomen',
    'Brian Brobbey|Mika Godts|Bertrand Traoré|Steven Berghuis|Wout Weghorst|Raúl Moro'
  ),

  AME: roster(
    'Luis Ángel Malagón|Rodolfo Cota|César Lugo',
    'Israel Reyes|Sebastián Cáceres|Ramón Juárez|Kevin Álvarez|Cristian Borja|Franco Rossano|Emilio Lara',
    'Raphael Veiga|Álex Zendejas|Erick Sánchez|Álvaro Fidalgo|Alan Cervantes|Alexis Gutiérrez|Isaías Violante',
    'Henry Martín|Brian Rodríguez|Víctor Dávila|José Zúñiga|Rodrigo Aguirre'
  ),
  CAZ: roster(
    'Kevin Mier|Andrés Gudiño|Emmanuel Ochoa',
    'Gonzalo Piovi|Willer Ditta|Jorge Sánchez|Jesús Orozco|Erik Lira|Omar Campos|Carlos Vargas',
    'Lorenzo Faravelli|Carlos Rodríguez|José Paradela|Amaury Morales|Andrés Montaño|Amaury García',
    'Ángel Sepúlveda|Gabriel Fernández|Mateusz Bogusz|Luka Jović|Jorge Rodarte|Jeremy Márquez'
  ),
  TIG: roster(
    'Nahuel Guzmán|Fernando Tapia|Arturo Delgado',
    'Joaquim|Rômulo|Jesús Angulo|Diego Lainez|Javier Aquino|Juan José Sánchez Purata|Eduardo Tercero',
    'Rafael Carioca|Fernando Gorriarán|Juan Brunetta|Sebastián Córdova|Marcelo Flores|Diego Sánchez',
    'André-Pierre Gignac|Ángel Correa|Nicolás Ibáñez|Ozziel Herrera|Uriel Antuna|Jenner González'
  ),
  MTY: roster(
    'Esteban Andrada|Luis Cárdenas|César Ramos',
    'Sergio Ramos|Víctor Guzmán|Stefan Medina|Gerardo Arteaga|Ricardo Chávez|Carlos Salcedo|Héctor Moreno',
    'Sergio Canales|Óliver Torres|Jorge Rodríguez|Iker Fimbres|Johan Rojas|Fidel Ambríz',
    'Lucas Ocampos|Roberto de la Rosa|Jesús Corona|Anthony Martial|Ali Ávila|José Alvarado'
  ),
  GDL: roster(
    'Raúl Rangel|Óscar Whalley|Eduardo García',
    'Gilberto Sepúlveda|José Castillo|Miguel Tapias|Bryan González|Alan Mozo|Luis Rey|Leonardo Sepúlveda',
    'Luis Romo|Érick Gutiérrez|Fernando Beltrán|Roberto Alvarado|Omar Govea|Yael Padilla',
    'Armando González|Alan Pulido|Javier Hernández|Cade Cowell|Isaac Brizuela|Hugo Camberos'
  ),
  PUM: roster(
    'Keylor Navas|Miguel Paul|Pablo Lara',
    'Nathan Silva|Lisandro Magallán|Rubén Duarte|Pablo Bennevendo|Álvaro Angulo|Rodrigo López|Ricardo Galindo',
    'José Caicedo|Adalberto Carrasquilla|Rodrigo Bogarín|Ulises Rivas|Piero Quispe|Santiago Trigos',
    'Guillermo Martínez|Ignacio Pussetto|Jorge Ruvalcaba|César Huerta|Alí Ávila|Ángel Rico'
  ),
  RIV: roster(
    'Ezequiel Centurión|Santiago Beltrán|Jeremías Martinet',
    'Lucas Martínez Quarta|Lautaro Rivero|Tobías Ramírez|Marcos Acuña|Fabricio Bustos|Juan Carlos Portillo|Facundo González',
    'Aníbal Moreno|Mauro Arambarri|Kendry Páez|Juan Fernando Quintero|Kevin Castaño|Giuliano Galoppo',
    'Sebastián Driussi|Facundo Colidio|Maximiliano Salas|Ian Subiabre|Agustín Ruberto|Pablo Solari'
  ),
  BOC: roster(
    'Agustín Marchesín|Leandro Brey|Javier García',
    'Lautaro Blanco|Luis Advíncula|Ayrton Costa|Marco Pellegrino|Nicolás Figal|Juan Barinaga|Lautaro Di Lollo',
    'Leandro Paredes|Rodrigo Battaglia|Carlos Palacios|Kevin Zenón|Milton Delgado|Tomás Belmonte',
    'Edinson Cavani|Miguel Merentiel|Milton Giménez|Exequiel Zeballos|Alan Velasco|Lucas Janson'
  ),
  RAC: roster(
    'Gabriel Arias|Facundo Cambeses|Francisco Gómez',
    'Santiago Sosa|Marco Di Césare|Agustín García Basso|Gastón Martirena|Nazareno Colombo|Gabriel Rojas|Germán Conti',
    'Juan Nardoni|Agustín Almendra|Bruno Zuculini|Santiago Solari|Matías Zaracho|Baltasar Rodríguez',
    'Adrián Martínez|Luciano Vietto|Tomás Conechny|Johan Carbonero|Santiago Quirós|Elías Torres'
  ),
  IND: roster(
    'Rodrigo Rey|Joaquín Blázquez|Diego Segovia',
    'Kevin Lomónaco|Sebastián Valdez|Federico Vera|Jonathan De Irastorza|Felipe Loyola|Nicolás Freire|Adrián Spörle',
    'Iván Marcone|Federico Mancuello|Lautaro Millán|Luciano Cabral|Rodrigo Fernández Cedrés|Pablo Galdames',
    'Gabriel Ávalos|Santiago Montiel|Ignacio Maestro Puch|Matías Giménez|Diego Tarzia|Santiago Hidalgo'
  ),
  FLA: roster(
    'Agustín Rossi|Matheus Cunha|Andrew',
    'Léo Pereira|Danilo|Léo Ortiz|Alex Sandro|Ayrton Lucas|Emerson Royal|Guillermo Varela',
    'Giorgian de Arrascaeta|Lucas Paquetá|Jorginho|Erick Pulgar|Nicolás de la Cruz|Allan',
    'Pedro|Samuel Lino|Everton Cebolinha|Bruno Henrique|Luiz Araújo|Gonzalo Plata'
  ),
  PAL: roster(
    'Weverton|Marcelo Lomba|Carlos Miguel',
    'Gustavo Gómez|Murilo|Micael|Joaquín Piquerez|Agustín Giay|Mayke|Bruno Fuchs',
    'Andreas Pereira|Lucas Evangelista|Maurício|Emiliano Martínez|Fabinho|Allan',
    'Vitor Roque|Paulinho|Facundo Torres|José Manuel López|Felipe Anderson|Luighi'
  ),
  SAO: roster(
    'Rafael|Jandrei|Young',
    'Robert Arboleda|Alan Franco|Nahuel Ferraresi|Cédric Soares|Wendell|Enzo Díaz|Sabino',
    'Oscar|Lucas Moura|Luiz Gustavo|Alisson|Marcos Antônio|Damián Bobadilla',
    'Jonathan Calleri|Luciano|Ferreira|André Silva|Erick|Ryan Francisco'
  ),
  COR: roster(
    'Hugo Souza|Matheus Donelli|Felipe Longo',
    'André Ramalho|Gustavo Henrique|Félix Torres|Matheuzinho|Matheus Bidu|Hugo|Cacá',
    'Rodrigo Garro|Breno Bidon|José Martínez|André Carrillo|Maycon|Ryan',
    'Memphis Depay|Yuri Alberto|Ángel Romero|Talles Magno|Héctor Hernández|Kayke'
  ),
  SAN: roster(
    'Gabriel Brazão|João Paulo|Diógenes',
    'Gil|Luan Peres|Zé Ivaldo|JP Chermont|Escobar|Souza|João Basso',
    'Neymar|João Schmidt|Diego Pituca|Gabriel Bontempo|Rollheiser|Tomás Rincón',
    'Guilherme|Tiquinho Soares|Yeferson Soteldo|Deivid Washington|Luca Meirelles|Weslley Patati'
  ),
  CAM: roster(
    'Everson|Gabriel Delfim|Robert',
    'Lyanco|Junior Alonso|Igor Rabello|Guilherme Arana|Natanael|Saravia|Rômulo',
    'Gustavo Scarpa|Alan Franco|Patrick|Gabriel Menino|Igor Gomes|Rubens',
    'Hulk|Rony|Dudu|Tomás Cuello|Júnior Santos|Cadu'
  ),
  PEN: roster(
    'Washington Aguerre|Guillermo De Amores|Kevin Morgan',
    'Maximiliano Olivera|Javier Méndez|Pedro Milans|Lucas Hernández|Guzmán Rodríguez|Matías Aguirregaray|Nahuel Herrera',
    'Leonardo Fernández|Rodrigo Pérez|Eduardo Darias|Diego García|Ignacio Sosa|Damián García',
    'Maximiliano Silvera|Jaime Báez|Facundo Batista|Matheus Babi|Nahuel Acosta|David Terans'
  ),
  NAC: roster(
    'Luis Mejía|Ignacio Suárez|Facundo Machado',
    'Sebastián Coates|Diego Polenta|Emiliano Velázquez|Leandro Lozano|Gabriel Báez|Lucas Morales|Julián Millán',
    'Christian Oliva|Lucas Sanabria|Mauricio Pereyra|Jeremía Recoba|Diego Zabala|Nicolás Rodríguez',
    'Nicolás López|Gonzalo Carneiro|Bruno Damiani|Federico Santander|Antonio Galeano|Rómulo Otero'
  ),
  COL: roster(
    'Brayan Cortés|Fernando de Paul|Eduardo Villanueva',
    'Alan Saldivia|Sebastián Vegas|Emiliano Amor|Óscar Opazo|Erick Wiemberg|Daniel Gutiérrez|Mauricio Isla',
    'Arturo Vidal|Esteban Pavez|Vicente Pizarro|Leonardo Gil|Claudio Aquino|Lucas Cepeda',
    'Javier Correa|Marcos Bolados|Cristián Zavala|Alexander Oroz|Salomón Rodríguez|Leandro Hernández'
  ),
  MIA: roster(
    'Luis Barraza|Rocco Ríos Novo|William Yarbrough',
    'Gonzalo Luján|Sergio Reguilón|Facundo Mura|Maximiliano Falcón|Noah Allen|Israel Boatwright|Ezequiel Abadía-Reda',
    'Casemiro|Rodrigo De Paul|Telasco Segovia|Yannick Bright|David Ayala|Benjamin Cremaschi',
    'Lionel Messi|Luis Suárez|Germán Berterame|Tadeo Allende|Mateo Silvetti|Fafà Picault'
  )
};

const ROLE_ROTATION = {
  GK: ['POR'],
  DEF: ['DFC', 'LD', 'LI', 'DFC', 'CAD', 'CAI'],
  MID: ['MC', 'MCD', 'MCO', 'MI', 'MD'],
  FWD: ['DC', 'EI', 'ED', 'SD']
};

// Ajustes para figuras cuya edad o nivel se alejan mucho de una generación media.
// El resto recibe un perfil estable y equilibrado calculado por el motor.
const STAR_PROFILES = {
  'Thibaut Courtois': [34, 91], 'Kylian Mbappé': [27, 95], 'Vinícius Júnior': [26, 93],
  'Jude Bellingham': [23, 92], 'Lamine Yamal': [19, 93], Pedri: [23, 90], Raphinha: [29, 89],
  'Erling Haaland': [26, 94], Rodri: [30, 91], 'Gianluigi Donnarumma': [27, 90],
  'Virgil van Dijk': [35, 89], 'Florian Wirtz': [23, 91], 'Alexander Isak': [26, 90],
  'Bukayo Saka': [24, 90], 'Declan Rice': [27, 89], 'Cole Palmer': [24, 90],
  'Moisés Caicedo': [24, 88], 'Bruno Fernandes': [31, 89], 'Benjamin Šeško': [23, 86],
  'Manuel Neuer': [40, 88], 'Harry Kane': [33, 92], 'Jamal Musiala': [23, 90],
  'Gregor Kobel': [28, 88], 'Serhou Guirassy': [30, 87], 'Ousmane Dembélé': [29, 92],
  Vitinha: [26, 90], 'Achraf Hakimi': [27, 90], 'Lautaro Martínez': [28, 91],
  'Nicolò Barella': [29, 89], 'Mike Maignan': [31, 88], 'Luka Modrić': [40, 86],
  'Rafael Leão': [27, 89], Bremer: [29, 88], 'Kenan Yıldız': [21, 87],
  'Kevin De Bruyne': [35, 88], 'Scott McTominay': [29, 87], 'Jan Oblak': [33, 89],
  'Julián Álvarez': [26, 90], 'Antoine Griezmann': [35, 86], 'Cristian Romero': [28, 88],
  'Bruno Guimarães': [28, 88], 'Diogo Costa': [26, 87], 'Luis Ángel Malagón': [29, 83],
  'Sergio Ramos': [40, 81], 'Sergio Canales': [35, 83], 'Keylor Navas': [39, 82],
  'Leandro Paredes': [32, 84], 'Edinson Cavani': [39, 80], 'Giorgian de Arrascaeta': [32, 87],
  'Lucas Paquetá': [28, 86], Neymar: [34, 86], 'Memphis Depay': [32, 85],
  Hulk: [40, 82], 'André-Pierre Gignac': [40, 81], 'Arturo Vidal': [39, 79],
  'Lionel Messi': [39, 90], 'Luis Suárez': [39, 82], Casemiro: [34, 84],
  'Rodrigo De Paul': [32, 85]
};

export function getRealRoster(teamCode) {
  const data = REAL_ROSTERS[teamCode];
  if (!data) return null;
  return Object.entries(data).flatMap(([line, value]) => names(value).map((name, index) => ({
    name,
    line,
    depthIndex: index,
    role: ROLE_ROTATION[line][index % ROLE_ROTATION[line].length],
    age: STAR_PROFILES[name]?.[0],
    overall: STAR_PROFILES[name]?.[1]
  })));
}

export function hasRealRoster(teamCode) {
  return Boolean(REAL_ROSTERS[teamCode]);
}

const legend = (name, line, overall) => ({ name, line, overall });

const LEGENDS = {
  RMA: [legend('Cristiano Ronaldo', 'FWD', 96), legend('Alfredo Di Stéfano', 'FWD', 95), legend('Zinedine Zidane', 'MID', 94), legend('Iker Casillas', 'GK', 93), legend('Sergio Ramos', 'DEF', 93)],
  BAR: [legend('Lionel Messi', 'FWD', 97), legend('Johan Cruyff', 'FWD', 96), legend('Xavi Hernández', 'MID', 94), legend('Andrés Iniesta', 'MID', 94), legend('Ronaldinho', 'FWD', 95)],
  MCI: [legend('Sergio Agüero', 'FWD', 93), legend('Kevin De Bruyne', 'MID', 94), legend('David Silva', 'MID', 92), legend('Vincent Kompany', 'DEF', 91), legend('Yaya Touré', 'MID', 92)],
  LIV: [legend('Steven Gerrard', 'MID', 94), legend('Kenny Dalglish', 'FWD', 94), legend('Mohamed Salah', 'FWD', 94), legend('Ian Rush', 'FWD', 92), legend('Jamie Carragher', 'DEF', 90)],
  ARS: [legend('Thierry Henry', 'FWD', 95), legend('Dennis Bergkamp', 'FWD', 93), legend('Patrick Vieira', 'MID', 93), legend('Tony Adams', 'DEF', 91), legend('David Seaman', 'GK', 90)],
  CHE: [legend('Frank Lampard', 'MID', 93), legend('Didier Drogba', 'FWD', 92), legend('John Terry', 'DEF', 92), legend('Petr Čech', 'GK', 92), legend('Eden Hazard', 'FWD', 93)],
  MUN: [legend('Wayne Rooney', 'FWD', 94), legend('Ryan Giggs', 'MID', 93), legend('Paul Scholes', 'MID', 92), legend('Eric Cantona', 'FWD', 93), legend('Peter Schmeichel', 'GK', 93)],
  BAY: [legend('Franz Beckenbauer', 'DEF', 96), legend('Gerd Müller', 'FWD', 95), legend('Philipp Lahm', 'DEF', 93), legend('Arjen Robben', 'FWD', 94), legend('Oliver Kahn', 'GK', 94)],
  BVB: [legend('Marco Reus', 'MID', 92), legend('Matthias Sammer', 'DEF', 93), legend('Michael Zorc', 'MID', 91), legend('Roman Weidenfeller', 'GK', 89), legend('Stéphane Chapuisat', 'FWD', 90)],
  PSG: [legend('Zlatan Ibrahimović', 'FWD', 94), legend('Edinson Cavani', 'FWD', 92), legend('Neymar', 'FWD', 95), legend('Marco Verratti', 'MID', 92), legend('Thiago Silva', 'DEF', 92)],
  INT: [legend('Javier Zanetti', 'DEF', 93), legend('Giuseppe Meazza', 'FWD', 95), legend('Ronaldo Nazário', 'FWD', 96), legend('Lothar Matthäus', 'MID', 95), legend('Diego Milito', 'FWD', 91)],
  MIL: [legend('Paolo Maldini', 'DEF', 96), legend('Franco Baresi', 'DEF', 95), legend('Marco van Basten', 'FWD', 96), legend('Kaká', 'MID', 94), legend('Andriy Shevchenko', 'FWD', 94)],
  JUV: [legend('Alessandro Del Piero', 'FWD', 94), legend('Gianluigi Buffon', 'GK', 95), legend('Michel Platini', 'MID', 95), legend('Pavel Nedvěd', 'MID', 93), legend('Gaetano Scirea', 'DEF', 94)],
  NAP: [legend('Diego Maradona', 'MID', 97), legend('Dries Mertens', 'FWD', 91), legend('Marek Hamšík', 'MID', 92), legend('Ciro Ferrara', 'DEF', 90), legend('Antonio Juliano', 'MID', 90)],
  ATM: [legend('Luis Aragonés', 'MID', 92), legend('Fernando Torres', 'FWD', 92), legend('Diego Godín', 'DEF', 92), legend('Radamel Falcao', 'FWD', 93), legend('Adelardo Rodríguez', 'MID', 91)],
  TOT: [legend('Harry Kane', 'FWD', 94), legend('Jimmy Greaves', 'FWD', 94), legend('Son Heung-min', 'FWD', 92), legend('Glenn Hoddle', 'MID', 92), legend('Ledley King', 'DEF', 90)],
  NEW: [legend('Alan Shearer', 'FWD', 94), legend('Jackie Milburn', 'FWD', 92), legend('Peter Beardsley', 'FWD', 91), legend('Kevin Keegan', 'FWD', 93), legend('Shay Given', 'GK', 90)],
  BEN: [legend('Eusébio', 'FWD', 96), legend('Mário Coluna', 'MID', 93), legend('Nené', 'FWD', 91), legend('Rui Costa', 'MID', 93), legend('Luisão', 'DEF', 90)],
  POR: [legend('Deco', 'MID', 93), legend('Vítor Baía', 'GK', 91), legend('Ricardo Carvalho', 'DEF', 92), legend('Fernando Gomes', 'FWD', 92), legend('Rabah Madjer', 'FWD', 91)],
  AJA: [legend('Johan Cruyff', 'FWD', 96), legend('Marco van Basten', 'FWD', 96), legend('Dennis Bergkamp', 'FWD', 93), legend('Frank Rijkaard', 'MID', 94), legend('Edwin van der Sar', 'GK', 92)],
  AME: [legend('Cuauhtémoc Blanco', 'MID', 92), legend('Alfredo Tena', 'DEF', 90), legend('Cristóbal Ortega', 'MID', 90), legend('Carlos Reinoso', 'MID', 92), legend('Luis Roberto Alves Zague', 'FWD', 91)],
  CAZ: [legend('Carlos Hermosillo', 'FWD', 92), legend('Miguel Marín', 'GK', 91), legend('Fernando Bustos', 'MID', 90), legend('Óscar Pérez', 'GK', 90), legend('Ignacio Flores', 'DEF', 89)],
  TIG: [legend('Tomás Boy', 'MID', 91), legend('Lucas Lobos', 'MID', 90), legend('Juninho', 'DEF', 89), legend('André-Pierre Gignac', 'FWD', 92), legend('Nahuel Guzmán', 'GK', 90)],
  MTY: [legend('Humberto Suazo', 'FWD', 92), legend('Aldo de Nigris', 'FWD', 89), legend('José María Basanta', 'DEF', 90), legend('Jonathan Orozco', 'GK', 89), legend('Jesús Arellano', 'MID', 90)],
  GDL: [legend('Salvador Reyes', 'FWD', 93), legend('Omar Bravo', 'FWD', 91), legend('Ramón Ramírez', 'MID', 91), legend('Benjamín Galindo', 'MID', 91), legend('Oswaldo Sánchez', 'GK', 90)],
  PUM: [legend('Hugo Sánchez', 'FWD', 95), legend('Cabinho', 'FWD', 92), legend('Jorge Campos', 'GK', 92), legend('Darío Verón', 'DEF', 90), legend('Leandro Augusto', 'MID', 89)],
  RIV: [legend('Enzo Francescoli', 'FWD', 94), legend('Ariel Ortega', 'MID', 92), legend('Norberto Alonso', 'MID', 93), legend('Amadeo Carrizo', 'GK', 93), legend('Marcelo Gallardo', 'MID', 91)],
  BOC: [legend('Juan Román Riquelme', 'MID', 94), legend('Martín Palermo', 'FWD', 93), legend('Roberto Mouzo', 'DEF', 91), legend('Hugo Gatti', 'GK', 92), legend('Antonio Rattín', 'MID', 91)],
  RAC: [legend('Diego Milito', 'FWD', 92), legend('Lisandro López', 'FWD', 91), legend('Juan José Pizzuti', 'MID', 92), legend('Rubén Paz', 'MID', 91), legend('Agustín Cejas', 'GK', 90)],
  IND: [legend('Ricardo Bochini', 'MID', 94), legend('Daniel Bertoni', 'FWD', 92), legend('José Pastoriza', 'MID', 91), legend('Miguel Santoro', 'GK', 91), legend('Arsenio Erico', 'FWD', 95)],
  FLA: [legend('Zico', 'MID', 96), legend('Júnior', 'DEF', 93), legend('Leandro', 'DEF', 92), legend('Adriano', 'FWD', 93), legend('Gabigol', 'FWD', 91)],
  PAL: [legend('Ademir da Guia', 'MID', 94), legend('Marcos', 'GK', 92), legend('Dudu', 'FWD', 90), legend('César Maluco', 'FWD', 91), legend('Evair', 'FWD', 91)],
  SAO: [legend('Rogério Ceni', 'GK', 94), legend('Raí', 'MID', 93), legend('Kaká', 'MID', 94), legend('Careca', 'FWD', 93), legend('Müller', 'FWD', 91)],
  COR: [legend('Sócrates', 'MID', 95), legend('Marcelinho Carioca', 'MID', 92), legend('Cássio', 'GK', 92), legend('Rivellino', 'MID', 94), legend('Neto', 'MID', 91)],
  SAN: [legend('Pelé', 'FWD', 97), legend('Pepe', 'FWD', 93), legend('Coutinho', 'FWD', 93), legend('Neymar', 'FWD', 95), legend('Giovanni', 'MID', 91)],
  CAM: [legend('Reinaldo', 'FWD', 94), legend('Ronaldinho', 'MID', 95), legend('Victor', 'GK', 91), legend('Hulk', 'FWD', 92), legend('Dadá Maravilha', 'FWD', 92)],
  PEN: [legend('Fernando Morena', 'FWD', 94), legend('Alberto Spencer', 'FWD', 95), legend('Pablo Bengoechea', 'MID', 92), legend('José Piendibene', 'FWD', 93), legend('Ladislao Mazurkiewicz', 'GK', 93)],
  NAC: [legend('Álvaro Recoba', 'MID', 93), legend('Hugo de León', 'DEF', 92), legend('Sebastián Abreu', 'FWD', 91), legend('Luis Suárez', 'FWD', 94), legend('Atilio García', 'FWD', 94)],
  COL: [legend('Carlos Caszely', 'FWD', 93), legend('Marcelo Barticciotto', 'FWD', 91), legend('David Arellano', 'FWD', 92), legend('Esteban Paredes', 'FWD', 91), legend('Matías Fernández', 'MID', 91)],
  MIA: [legend('Gonzalo Higuaín', 'FWD', 91), legend('Blaise Matuidi', 'MID', 90), legend('DeAndre Yedlin', 'DEF', 88), legend('Leonardo Campana', 'FWD', 88), legend('Robert Taylor', 'MID', 87)]
};

const LEGEND_REQUIREMENTS = [
  { reputation: 25, cost: 40 },
  { reputation: 38, cost: 70 },
  { reputation: 52, cost: 110 },
  { reputation: 68, cost: 160 },
  { reputation: 82, cost: 220 }
];

export function getClubLegends(teamCode) {
  return (LEGENDS[teamCode] || []).map((item, index) => ({
    ...item,
    id: `legend-${teamCode}-${index + 1}`,
    teamCode,
    role: item.line === 'GK' ? 'POR' : item.line === 'DEF' ? 'DFC' : item.line === 'MID' ? 'MCO' : 'DC',
    tier: index + 1,
    ...LEGEND_REQUIREMENTS[index]
  }));
}

export function getLegendById(legendId) {
  if (!legendId?.startsWith('legend-')) return null;
  const teamCode = legendId.split('-')[1];
  return getClubLegends(teamCode).find((item) => item.id === legendId) || null;
}

export const REAL_ROSTER_TEAM_COUNT = Object.keys(REAL_ROSTERS).length;

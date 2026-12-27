// Seconds from first frame. Dialogue clips retain short breaths at each end.
// The final three columns document the original session and trim boundaries.
export const dialogue=[
  [ .55,'glass',  'Do mind the glass. There’s a whole town in there.',   'A',.10,4.50],
  [4.92,'turn',   'Go on. Turn the volcano.',                            'A',4.77,7.78],
  [8.06,'ash',    'A little ash, poured into winter…',                    'A',8.27,11.65],
  [12,  'train',  'That train hasn’t run in sixty years.',               'D',4.64,8.12],
  [16.12,'pip',   'Give Pip a route, and he’ll do the pouring.',          'E',2.11,4.82],
  [20.98,'sing',  'Get the glass singing, and one drop can set the whole museum in motion.', 'D',10.72,15.98],
  [28.18,'law',   'When a world ends, keep its law.',                    'B',13,16.37],
  [32.05,'loan',  'Lend it to a neighbour. See what happens.',            'E',11.04,14.6],
  [37.54,'crate', 'Oh. That crate contains this very room.',             'C',4.44,8.80],
  [42.03,'find',  'If you do open it… please, find me.',                  'C',9.27,13.55],
  [46.95,'title', 'Welcome to the Museum of Small Apocalypses.',         'Titles',5.27,10.95]
]
// at, in-game effect, level (dB), left–right (-1 to 1), playback speed
export const effects=[
  [.09,'clink',-9,-.35,1],
  [5.75,'wind',-10,-.3,1.15],[5.86,'erupt',-6,-.39,1],
  [9.28,'pour',-8,-.16,1.09],[9.86,'thaw',-9,.4,1.05],[10.46,'train',-11,.42,1.03],
  [15.48,'toast',-5,.3,1.18],[16.58,'stamp',-8,0,1.11],
  [17.60,'wind',-12,0,1.26],[18.62,'clink',-10,.2,1.02],[19.23,'pour',-9,.14,1.28],
  [20.25,'toast',-7,.38,1.23],[22.66,'stamp',-10,.21,1.1],[23.10,'chime',-9,0,.96],
  [24.21,'pour',-14,-.6,1.45],[24.58,'clink',-9,-.4,.9],
  [25.19,'pour',-13,.15,1.12],[25.39,'clink',-9,.05,1.16],
  [26.12,'toast',-7,.53,1.24],[26.58,'chime',-6,0,1.25],
  [28.35,'clink',-9,-.42,.72],[31.31,'stamp',-5,.36,.87],
  [33.11,'clink',-7,.2,1.03],[34.31,'wave',-7,.4,1.05],[36.06,'chime',-8,-.21,.89],
  [38.5,'tick',-5,.09,1],[39.49,'tick',-5,-.07,1],[40.01,'stamp',-7,0,.6],
  [40.15,'wind',-12,-.25,.65],[41.99,'tick',-8,.08,1],[43.5,'tick',-6,0,1.12],
  [44.97,'tick',-8,0,1],[45.71,'tick',-5,0,.94],[46.61,'clink',-4,0,.85],
  [51.85,'chime',-7,0,1.24]
]
export const seconds=54
// Each cut selects a frame range in tools/takes.mjs. Optional 16:9 framing
// uses [left,top,width] at the head and tail of the shot. The action never
// changes speed. Coordinates are in 1920 × 1080 browser pixels.
export const cuts=[
  ['welcome',0,149,[3,190,1062],[89,214,965]],
  ['welcome',149,352],
  ['welcome',352,480,[867,195,1052],[892,230,945]],
  ['pip',0,46,[402,202,1496]],
  ['pip',46,78,[227,124,1466]],
  ['pip',78,150,[237,194,1446],[281,197,1390]],
  ['choir',0,83,[402,202,1496]],
  ['choir',83,221],
  ['filing',11,99,[195,109,1530],[219,123,1482]],
  ['filing',99,120,[256,163,1408]],
  ['loan',0,62,[69,39,1782]],
  ['loan',62,120],
  ['hall',0,75],
  ['crate',0,46,[246,137,1430],[290,160,1342]],
  ['crate',46,150,[0,283,956],[48,315,892]],
  ['crate',150,255,[0,239,962],[0,362,962]],
  ['title',0,210]
]

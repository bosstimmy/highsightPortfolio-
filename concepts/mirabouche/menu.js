// Everything on sale. c: colour of a glaze or filling (none = as photographed). t: tint over the photographed cream or sponge. p: price in cents.
export const SIZE = { 1: { p: 4600, serves: 8, days: 2, s: .86 }, 2: { p: 6400, serves: 12, days: 2, s: 1 }, 3: { p: 8600, serves: 18, days: 3, s: 1.12 } };
export const SPONGE = { vanilla: { p: 0 }, chocolate: { t: [.40, .25, .19], p: 200 }, pistachio: { t: [.80, .88, .60], p: 500, nuts: 1 }, velvet: { t: [.68, .20, .22], p: 300 }, coffee: { t: [.70, .56, .46], p: 200 } };
export const FILL = { raspberry: { p: 0 }, lemon: { c: '#dfa62f', p: 200 }, caramel: { c: '#b86a22', p: 200 }, ganache: { c: '#40210f', p: 300 }, blueberry: { c: '#43206a', p: 200 } };
export const CREAM = { vanilla: { p: 0 }, rose: { t: [1, .80, .82], p: 0 }, pistachio: { t: [.85, .915, .80], p: 300, nuts: 1 }, lemon: { t: [1.03, .96, .70], p: 0 }, violet: { t: [.85, .79, .98], p: 0 }, chocolate: { t: [.50, .345, .27], p: 300 } };
export const GLAZE = { raspberry: { p: 0 }, chocolate: { c: '#3d1d0f', p: 0 }, caramel: { c: '#c4741f', p: 200 }, passion: { c: '#f0a80f', p: 200 }, white: { c: '#efdfc4', p: 200 }, blueberry: { c: '#4a2573', p: 0 } };
export const TOP = { berries: { p: 900 }, figs: { p: 1100, nuts: 1 }, citrus: { p: 800 }, none: { p: 0 } };
export const CANDLES = 300;

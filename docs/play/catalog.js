// The collection's public labels. Four histories per world in the same order
// as the PRINT field (unmixed, signature, foreign, reciprocal).
export const exhibits = [
  {
    name:'Mount Cinder', short:'Cinder', material:'Ash', color:'#ff9d59', icon:'ember',
    scene:'A fishing town built on the best view of the end of the world.',
    stages:['Sleeping cone','First tremor','Lava at the quay','Coronation'],
    law:'Incandescence', effect:'Every pour from the borrower carries 12 extra seconds.',
    relic:'Crown of Coals', histories:[
      ['The baker is king','The ovens stay hot for a hundred years. The crown is passed to whoever remembers the yeast.'],
      ['Glass harbour','The lava freezes clear. The harbourmaster numbers every fish still visible in the quay.'],
      ['A softer eruption','The volcano coughs up warm confetti. The mayor decides to make it an annual event.'],
      ['The uphill river','The lava flows back into the cone. It leaves one hot stone at the foot of every bed.']
    ], postcard:['Wish you were warmer','Kit found a beach of black sand. We wrote our names and the tide refused to take them.']
  },
  {
    name:'Last Winter', short:'Winter', material:'Frost', color:'#9edaff', icon:'snow',
    scene:'A railway that observes a strict timetable of never.',
    stages:['Under ice','The thaw','Night express','Last departure'],
    law:'Suspension', effect:'The borrower is always at full wind and its courier is 1 second faster.',
    relic:'Ticket for Yesterday', histories:[
      ['Snowed in','The town builds a second station on top of the first. The lower platforms are reserved for spring.'],
      ['A train in the night','The first train in sixty years rattles past. One passenger waves. Ada folds the ticket very small.'],
      ['The summer timetable','The station thaws from the inside. The lost property office is full of perfectly dry umbrellas.'],
      ['Return journey','The engine comes back carrying its own passengers as children. Nobody objects to the half fare.']
    ], postcard:['An hour to spare','We missed a train today. It turns out there is another one in an hour. Nobody had told me.']
  },
  {
    name:'High Tide', short:'Tide', material:'Brine', color:'#48e6d2', icon:'wave',
    scene:'The city issues umbrellas. The sea has made other plans.',
    stages:['Slack water','Swell','Above the roofs','High water'],
    law:'Buoyancy', effect:'Each unit that spills from the borrower adds 0.8 seconds to its history.',
    relic:'The Atlantic in a Cup', histories:[
      ['Submarine suburbs','The post arrives in a bottle. The windows have never been cleaner.'],
      ['The solid sea','A frozen wave becomes a grand hotel. Rooms on the curl come with breakfast and a rope.'],
      ['Tea at sea level','A teaspoon turns up in the bay. The water begins to stir itself.'],
      ['The other shore','An answering wave arrives from inland. The two bow politely and exchange cities.']
    ], postcard:['Low water','I let a wave ruin my shoes. They were the only pair I owned that had never been outside.']
  },
  {
    name:'Violet Hour', short:'Violet', material:'Sparks', color:'#d5a6ff', icon:'bolt',
    scene:'A wireless capital caught in its own thunderous applause.',
    stages:['Clear signal','Static','The vortex','Broadcast'],
    law:'Conduction', effect:'Each delivery to the borrower also gives both immediate neighbours 6 seconds.',
    relic:'Wireless Thunder', histories:[
      ['Weather report','The wireless predicts yesterday with increasing confidence. There is a queue for its autograph.'],
      ['Ship to shore','Salt bridges the aerials. A ferry captain hears the weather say his name.'],
      ['Copper choir','Every lightning rod rings in tune. The conductor asks the storm for something quieter.'],
      ['More news at eleven','The last bulletin warns of the first bulletin. Everyone goes to bed well informed.']
    ], postcard:['Airs and graces','There is a brass band on the pier. The gentleman on the tuba has my old expression.']
  },
  {
    name:'Wild Bloom', short:'Bloom', material:'Pollen', color:'#ff939c', icon:'flower',
    scene:'The conservatory has grown quite fond of its gardeners.',
    stages:['Seed bank','Unfurling','Hothouse','Full bloom'],
    law:'Propagation', effect:'Both immediate neighbours of the borrower age 50% faster.',
    relic:'Poppy the Size of June', histories:[
      ['The longest spring','The city disappears under a poppy. The gardeners take the first afternoon off in recorded history.'],
      ['Lights in the leaves','A filament runs up each stem. At dusk the entire garden switches itself on.'],
      ['A roof of petals','Each street becomes a greenhouse. The council votes to rename the rain “watering”.'],
      ['The seed of a tree','An oak drops an acorn containing a smaller oak, complete with the same worried squirrel.']
    ], postcard:['Pressed flowers','Kit keeps the tickets. I keep the weeds that grow between the sleepers. They fit in the same book.']
  },
  {
    name:'The Upfall', short:'Upfall', material:'Lift', color:'#ffbf9c', icon:'gravity',
    scene:'An entire city slips its moorings. The wells are now fountains.',
    stages:['Sea level','Lift-off','Cloud bridges','Escape'],
    law:'Inversion', effect:'The borrower can send and receive through any stretch of cabinet.',
    relic:'A Weightless Anchor', histories:[
      ['Off the map','The city drifts out to sea and above it. Its old address is now a very deep hole.'],
      ['Roots in the sky','The clouds put down roots. The city hangs from them like a piece of ripe fruit.'],
      ['Down comes up','A waterfall forgets which end to begin at. The fish are briefly delighted.'],
      ['The second ground','A second pavement forms overhead. Upstairs neighbours begin complaining about the sky.']
    ], postcard:['One suitcase','I never packed because I owned too much. I left with one case and it is half empty.']
  },
  {
    name:'Black Noon', short:'Noon', material:'Shade', color:'#ffda87', icon:'sun',
    scene:'A lighthouse working overtime in the middle of the day.',
    stages:['First watch','Penumbra','Diamond ring','Totality'],
    law:'Occlusion', effect:'The borrower attracts 12 more visitors when the spotlight is elsewhere.',
    relic:'A Hole in the Sun', histories:[
      ['Noon by lamplight','The keeper winds the lantern by hand. The sun sends a letter of recommendation.'],
      ['Light housekeeping','The lighthouse rises above the shadow. Its keeper now changes the bulb by ladder and balloon.'],
      ['Shadow theatre','Something crosses the face of the sun. The keeper gives it two ears and a nose.'],
      ['Inside the beam','A ship steers the light back home. A tiny keeper inside the lens waves a smaller lantern.']
    ], postcard:['The keeper','I met a lighthouse keeper with a week off. We spent an hour turning things off and on again.']
  },
  {
    name:'Sands of Time', short:'Sands', material:'Minutes', color:'#ff996c', icon:'hourglass',
    scene:'Here the past accumulates in drifts against the clock tower.',
    stages:['Low dunes','Sand wind','Buried hours','Midnight'],
    law:'Recurrence', effect:'Every 30 seconds, give the borrower 30 seconds and bank another 10.',
    relic:'One Unspent Minute', histories:[
      ['After the hour','The city disappears one minute at a time. Its last clock continues to tick under the sand.'],
      ['The shortest day','The eclipse stops the sundials. A child turns one over and finds a whole day on the back.'],
      ['The hour market','Minutes arrive by the cartload. A woman at a stall buys her first free afternoon.'],
      ['The missing minute','Two hands pass each other going the wrong way. Between them, a lit museum with one woman at the desk.']
    ], postcard:['Tomorrow','My watch stopped. I meant to fix it and forgot. We are staying another week.']
  }
]
export const eras=['','After closing','A working collection','Borrowed time','The last delivery','Room Zero','The morning shift']
export const categories=['Unmixed','Signature','Crossed','Loop']
export const trades=['No specialist','Botanist','Watchmaker','Correspondent','Actuary']
export const tradesInfo=['Return this desk to the public.','Double output.','Age 75% faster.','Add 4 visitors and double outgoing pour tips.','Multiply spill tips by five.']
export const tempos=['Normal','Half time','Double','Triple']
export const spillways=['Tips','Spare time','Downstream']
export const commissions=[
  ['A return ticket','Pay 6 ash and 6 frost for a pair of very unusual platform tickets.'],
  ['Five of a kind','Chain five deliveries before the streak fades. Automatic pours count.'],
  ['The umbrella fund','Let 500 units spill across the cabinet. Any overflow mode counts.'],
  ['Long service','Let Pip make 35 automatic deliveries.'],
  ['Double vision','Arrange two working pairs of reciprocal routes at once.'],
  ['An hour on paper','Spend 60 banked seconds on clocks or releases.'],
  ['A crowded table','Study Faculty dinner and seat all four professions at once.'],
  ['Special edition','Collect any 22 of the 32 histories.']
]
export const charters=[
  ['House rules','Restore ordinary time, pours and courier speed.'],
  ['Hand delivery','Manual pours advance triple time. Couriers take twice as long.'],
  ['Night Mail','Couriers take 45% of their usual time. Manual progress falls to a quarter.'],
  ['Still Life','World clocks stop aging. Output doubles and each spilled unit advances its globe by 3 seconds.']
]
export const tours=[
  ['',''],
  ['The mail train','Each route takes 3 extra seconds. Deliver to the named globe from two different senders by courier.'],
  ['On loan','Unwound clocks lose 60% of their usual pace. Finish a history with the requested law on loan or fused.'],
  ['The reservoir','All output is halved. Spill 5 units from the target and send 3 doses out of it.'],
  ['The high wire','Pressure rises twice as fast. Send a reciprocal pour to the named globe that lands between 25 and 80 pressure.']
]
export const fmt = value=> {
  if (!Number.isFinite(value))return '—'
  if(value>=1e9)return (value/1e9).toFixed(2)+'B'
  if(value>=1e6)return (value/1e6).toFixed(2)+'M'
  if(value>=10000)return (value/1000).toFixed(1)+'k'
  return Math.floor(value).toLocaleString('en-US')
}
export const fixed = (v,p=1)=>Number(v.toFixed(p)).toLocaleString('en-US')
export const quantity = (n,noun,plural=noun+'s')=>fmt(n)+' '+(n===1?noun:plural)
export function duration(seconds){
  const n=Math.ceil(Math.max(0,seconds))
  if (n>=3600) return Math.floor(n/3600)+'h '+Math.floor((n%3600)/60)+'m'
  if (n>=60) return Math.floor(n/60)+'m '+n%60+'s'
  return n+'s'
}
export const roman = ['I','II','III','IV','V','VI','VII','VIII','IX','X']

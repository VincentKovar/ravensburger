import * as fit from './fit.js';
import * as mission from './mission.js';
import * as funnel from './funnel.js';
import * as retention from './retention.js';
import * as sim from './sim.js';
import * as ibev from './ibev.js';
import * as channels from './channels.js';
import * as calendar from './calendar.js';
import * as market from './market.js';
import * as pulse from './pulse.js';
import { team, plan } from './team.js';
import * as dataroom from './dataroom.js';
import * as hub from './hub.js';
import * as showcase from './showcase.js';

export const TABS = [['fit', 'Game-player fit'], ['mission', 'Mission map'], ['score', 'KPI scoreboard'], ['funnel', 'Funnel and CAC'], ['ret', 'Retention and engagement'], ['sim', 'Revenue simulator'], ['ibev', 'IBEV break-even'], ['mix', 'Channel mix'], ['cal', 'Live-ops calendar'], ['market', 'Market and competitors'], ['pulse', 'Lorcana Pulse'], ['team', 'Team and readiness'], ['plan', '30/60/90 plan'], ['data', 'Data Room'], ['hub', 'Connector Hub'], ['show', 'Candidate showcase']];
const MODULES = { fit, mission, funnel, ret: retention, sim, ibev, mix: channels, cal: calendar, market, pulse, team, plan, data: dataroom, hub, show: showcase };
export const tabModule = (id) => MODULES[id];

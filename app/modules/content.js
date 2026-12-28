// Words for the tabs. Planning numbers live in data/planning.json.
export const STAGES = [
  {"n":"Awareness","s":"Reach and intent","k":["Pre-registrations or wishlists","Share of voice","Reach and frequency","Branded search volume"],"plays":["Trailer and reveal beats timed to Disney fan moments","Creator seeding before launch","Earned media around the digital debut"],"own":"Brand, PR, creator, partnerships","q":"Which Disney and TCG moments can we ride, and what can we say publicly?"},
  {"n":"Acquisition","s":"Installs and signups","k":["CPI","CAC","Store conversion rate","CTR"],"plays":["Always-on paid UA with creative testing","Store page and screenshot testing","Platform featuring pitches"],"own":"Digital and performance marketing","q":"What is the blended CPI ceiling that still pays back?"},
  {"n":"Activation","s":"First-session success","k":["Tutorial completion","First match played","First deck built","Account link rate"],"plays":["Onboarding messaging that matches the ad promise","Starter-deck guidance for TCG newcomers","Welcome email and push sequence"],"own":"Product with marketing input","q":"What does a successful first ten minutes look like for a non-TCG Disney fan?"},
  {"n":"Engagement","s":"Playing habit","k":["DAU","DAU/MAU stickiness","Sessions per DAU","Event participation"],"plays":["Weekly events and limited-time modes","Creator and community challenges","Seasonal storylines"],"own":"Live-ops, community, marketing","q":"What is the weekly ritual that brings players back?"},
  {"n":"Retention","s":"Staying power","k":["D1, D7, D30 retention","Monthly churn","Resurrection rate","Win-back response"],"plays":["Lifecycle messaging by player segment","Win-back offers timed to set drops","Content roadmaps shared in public"],"own":"CRM, product, community","q":"Where does the curve break, and what content fixes it?"},
  {"n":"Monetization","s":"Value per player","k":["Payer conversion","ARPU","ARPPU","LTV","LTV:CAC"],"plays":["First-purchase offers that respect new players","Bundles tied to set releases","Spend ethics review with product and legal"],"own":"Product, monetization, marketing","q":"What offers feel fair for a family and collector audience?"},
  {"n":"Advocacy","s":"Players recruit players","k":["K-factor and referrals","Net sentiment","NPS","Creator and UGC volume"],"plays":["Share and invite features","Community spotlights","Referral rewards that fit the game economy"],"own":"Community and creator teams","q":"Which community leaders already carry the game?"}
];
export const FNS = [
  {"t":"Global strategy and go-to-market","d":"Audience, acquisition, engagement, retention and loyalty strategy for launch and live-service.","kpi":["MAU","LTV:CAC","Payback"],"own":"I can set the plan and the targets that everything else rolls up to.","day1":["Read the product vision and any existing GTM draft","Draft a one-page audience and positioning hypothesis","Agree the three north-star KPIs with the team lead"],"tab":"score","tl":"Scoreboard"},
  {"t":"Campaigns across all channels","d":"Paid, owned, earned, creator, platform, community and partnership campaigns that translate features into stories.","kpi":["CPI","CAC","ROAS","Creator ROI"],"own":"I can brief, approve and measure campaigns, and connect features to messages.","day1":["Inventory live channels and agency partners","Map each channel to a lifecycle stage","Pick one campaign to improve in week two"],"tab":"mix","tl":"Channel mix"},
  {"t":"Plans for launches, updates, sets and events","d":"Marketing plans anchored to the live-ops calendar, built from player insight and performance data.","kpi":["Event participation","D7 retention","Set-week DAU lift"],"own":"I can own the calendar of marketing moments and what each one must achieve.","day1":["Get the live-ops roadmap for the next two quarters","Build the T-minus playbook for the next drop","Set a lift target for each moment"],"tab":"cal","tl":"Calendar"},
  {"t":"KPIs, measurement and insight","d":"Define KPIs, build dashboards, analyze performance, and stay current on live-service and player trends.","kpi":["IBEV","ROAS","Cohort retention"],"own":"With access, I can make the numbers trustworthy and turn them into recommendations.","day1":["List every metric definition and who owns it","Confirm attribution and event tracking works","Ship a first weekly performance note"],"tab":"ret","tl":"Retention"},
  {"t":"Partnership, budget and launch readiness","d":"Align digital, product, dev, publishing, community, creative and regional teams. Manage budgets, approvals and travel.","kpi":["Budget pacing","Readiness gates","On-time assets"],"own":"I can lead through influence and keep everyone pointed at the same dates.","day1":["Meet each partner team and learn their constraints","Set a weekly launch-readiness stand-up","Confirm approval paths and budget owners"],"tab":"team","tl":"Team and readiness"}
];
export const SEGS = [
  "Current Lorcana TCG players",
  "Lapsed players of other TCGs",
  "Disney fans new to TCGs",
  "Casual mobile card and strategy gamers",
  "Competitive digital TCG players",
  "Families who play together"
];
export const CHANNELS = [
  {"id":"paid","n":"Paid","c":"#2F78E0","ex":"Performance UA on social, search, video, ad networks"},
  {"id":"owned","n":"Owned","c":"#139A6A","ex":"CRM, push, email, social profiles, companion app, site"},
  {"id":"earned","n":"Earned","c":"#E39A00","ex":"Press, reviews, editorial features, PR moments"},
  {"id":"creator","n":"Creator","c":"#7A4CC2","ex":"TCG and Disney creators on video and stream platforms"},
  {"id":"platform","n":"Platform","c":"#6F7F92","ex":"Store featuring, PC launcher placements, platform co-marketing"},
  {"id":"community","n":"Community","c":"#D32749","ex":"Discord, forums, events, local game stores, organized play"},
  {"id":"partner","n":"Partnership","c":"#0B2E8F","ex":"Disney cross-promotion, retail, parks and co-marketing"}
];
export const LANES = [
  ["launch","Launch","#071B55"],
  ["set","Card set drops","#7A4CC2"],
  ["feat","Feature updates","#1F5FBF"],
  ["evt","In-game events","#0C6E4B"],
  ["season","Seasonal moments","#8A5A00"]
];
export const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec"
];
export const SEASONS = {"1":"Lunar New Year and Valentine's","6":"Summer break","7":"Back to school","9":"Halloween","10":"Black Friday and Cyber week","11":"Holiday season"};
export const PLAYBOOK = {"launch":{"steps":[["T-90","Positioning, audience and KPI targets locked"],["T-60","Creative concepts, creator shortlist, store assets in production"],["T-45","Pre-registration push, press embargo plan, attribution test build"],["T-30","Creator seeding and early access, localization sign-off"],["T-14","Store pages final, CRM sequences loaded, community playbook ready"],["T-7","Go or no-go review, support macros and escalation tree"],["T-0","Launch. War-room dashboard, hourly checks for 72 hours"],["T+7","First read on D1, D7 trend, CPI and sentiment"],["T+30","Retro: retention, LTV:CAC, learnings into the live-service plan"]],"kpi":["Pre-registrations","CPI and CAC","D1 and D7","Net sentiment","Store rating"]},"set":{"steps":[["T-60","Brief: theme, hero cards, target audience"],["T-45","Reveal schedule and creator preview plan"],["T-30","Teaser cadence starts, CRM audience selected"],["T-14","Spoiler season. Community AMAs and pack-opening content"],["T-7","Final bids on paid, store featuring requests"],["T-0","Drop day. Monitor purchase funnel and server health"],["T+7","Lift versus baseline on DAU, ARPU, event participation"],["T+30","Retention of set-week cohort versus prior sets"]],"kpi":["DAU lift","ARPU and ARPPU","Set-week D7","Creator yield","Win-back rate"]},"feat":{"steps":[["T-45","Feature brief and player problem it solves"],["T-30","Messaging tested with community"],["T-14","Patch notes and tutorial copy reviewed"],["T-7","Teaser, in-game banner, CRM"],["T-0","Release and feedback watch"],["T+14","Adoption and retention effect"]],"kpi":["Feature adoption","D7 for adopters vs. non-adopters","Sentiment","Support tickets"]},"evt":{"steps":[["T-21","Event concept and reward table approved"],["T-10","Calendar, creative and CRM scheduled"],["T-3","Creator challenge and community post"],["T-0","Event live. Check participation hourly on day one"],["T+3","Mid-event nudge to lapsed players"],["T+7","Report: participation, DAU lift, spend lift"]],"kpi":["Event participation","DAU lift","Return of lapsed players","Spend per participant"]},"season":{"steps":[["T-45","Theme and offer concept"],["T-30","Creative and creator plan"],["T-14","Store and in-game seasonal skin"],["T-0","Seasonal moment live"],["T+14","Compare with last year or last season"]],"kpi":["Seasonal DAU","Offer conversion","ARPU","Sentiment"]}};
export const TEAMS = [
  {"n":"Digital","g":["Paid media operations, analytics setup, web and store optimization"],"y":["Channel plans, creative briefs, KPI targets"],"c":"Weekly performance review","tip":"Agree on one attribution truth early."},
  {"n":"Marketing","g":["Brand guidelines, PR, social calendar, wider campaign context"],"y":["Game-specific insight, launch timing, measurement"],"c":"Weekly planning sync","tip":"Keep the digital game on the shared brand calendar."},
  {"n":"Product","g":["Roadmap, feature truth, onboarding and monetization plans"],"y":["Player insight, acquisition quality feedback, market signals"],"c":"Bi-weekly roadmap review","tip":"Bring player voice, not opinions."},
  {"n":"Development","g":["Build dates, tracking hooks, risk flags, deep links"],"y":["Early marketing needs, asset specs, event tracking requests"],"c":"Launch stand-up in final 8 weeks","tip":"Ask for attribution SDK and event tracking early."},
  {"n":"Publishing","g":["Platform relationships, store submissions, certification rules"],"y":["Launch calendar, asset deadlines, featuring pitches"],"c":"Weekly during launch","tip":"Platform asks often have long lead times."},
  {"n":"Community","g":["Player pulse, sentiment, moderators, beta voices"],"y":["Roadmap context, message guidance, early reveals for creators"],"c":"Daily in launch, weekly in live","tip":"Treat community managers as your real-time research team."},
  {"n":"Creative","g":["Key art, trailers, in-game promos, motion and copy"],"y":["Clear briefs, test results on what works, approval windows"],"c":"Brief kick-offs per campaign","tip":"Share creative test results, not just the winner."},
  {"n":"Regional","g":["Local insights, language, legal and cultural checks, local partners"],"y":["Global plan early, flexible assets, local budget guidance"],"c":"Monthly across regions","tip":"Plan time zones and translation lead times into every date."}
];
export const READY = [
  ["Positioning and key messages approved","Owner: Marketing lead"],
  ["Key art, trailer and store screenshots final","Owner: Creative"],
  ["Store pages and ASO ready in every launch region","Owner: Publishing and Digital"],
  ["Attribution SDK and event tracking verified end to end","Owner: Development and Digital"],
  ["Dashboards live: acquisition, retention, revenue","Owner: Marketing analytics"],
  ["Creator kits shipped, disclosure rules shared","Owner: Marketing and Community"],
  ["Community playbook and moderation plan ready","Owner: Community"],
  ["Localization, legal and age-rating checks complete","Owner: Regional and Legal"],
  ["Support macros and escalation tree published","Owner: Support"],
  ["Budgets released, approvals logged, contingency set","Owner: Marketing lead and Finance"],
  ["Go or no-go meeting held and decision recorded","Owner: Cross-functional leads"]
];
export const PLAN = [
  {"t":"First 30 days: learn","items":[["Meet every partner team","Ask what they need from marketing"],["Audit the stack","Attribution, product analytics, CRM, dashboards"],["Collect all definitions","Write one page: what each KPI means here"],["Play the competition","Spend a week inside the leading digital TCGs and note their onboarding and live-ops"],["Read the community","Sit in the main forums and Discord to hear raw feedback"],["Draft a hypothesis","Audience, positioning, three north-star KPIs"]]},
  {"t":"Days 31 to 60: plan","items":[["Publish the GTM plan","One page, one deck, one set of targets"],["Build the first dashboard","Daily and weekly views with owners"],["Set up the testing backlog","Creative, store page, onboarding message tests"],["Lock the calendar","Next two quarters of marketing moments"],["Run one incrementality test","Even a small geo holdout teaches a lot"],["Agree on budget guardrails","CAC ceiling, payback window, reallocation rules"]]},
  {"t":"Days 61 to 90: operate","items":[["Run the first full campaign loop","Brief, launch, read, retro"],["Present the first monthly business review","Wins, misses, next moves"],["Refine the channel mix","Shift budget by marginal return"],["Launch the lifecycle program","Welcome, activation, win-back, set-drop sequences"],["Share a player insight digest","Monthly, with three recommendations"],["Plan the next quarter and travel","Regional visits and partner meetings"]]}
];

export const ROLLOUT = [
  ["Closed test", "Small invited group. Check onboarding, stability and the event tracking."],
  ["Regional test", "Open in a limited region. Read retention, cost per install and payer conversion."],
  ["Pre-registration", "Sign-up page and store pre-registration with clear consent."],
  ["Wishlist, only if on PC", "Open a store wishlist page. Whether the game ships on a PC store is unannounced."],
  ["Creator seeding", "Early access with disclosure rules."],
  ["Store featuring pitches", "Send assets and the launch story to each store early."],
  ["Launch war room", "One dashboard, named owners, an escalation path."],
  ["Thirty day retro", "Compare results with targets and write the live-service plan."]
];
export const BRIDGE = [
  ["Aligned set drops", "Release the digital set close to the physical set so both share one story.", false],
  ["Play Hub cross-promotion", "Invite local event players to try the digital game, with consent.", false],
  ["Code redemption", "Codes in physical products unlock digital items. Ravensburger has not announced this.", true]
];
export const PRIVACY = [
  "Decide with legal how age is asked and what happens for children under thirteen",
  "No behavioral advertising or retargeting aimed at children",
  "Parental consent flow reviewed before collecting any child's personal data",
  "Every software kit in the game checked for what data it collects",
  "Chat, friends and sharing features reviewed for child safety",
  "Marketing messages go only to people who consented",
  "Data retention and deletion rules written down",
  "Store kids policies and age rating checked in each launch region"
];

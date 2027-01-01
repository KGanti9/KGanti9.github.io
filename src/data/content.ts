/**
 * All site copy and figures live here. Edit this file, not the components.
 * Every number must trace to a source named in `source`. Items under review
 * by Karthik are marked TODO in comments, never in displayed text.
 */
export const person = {
  first: "KARTHIK",
  last: "GANTI",
  name: "Karthik Ganti",
  github: "https://github.com/KGanti9",
  resume: "resumes/karthik-ganti-resume.pdf",
  email: "kganti.007@gmail.com",
  statement: "I simulate rockets, build competition robots, and study where airfoil drag predictions go wrong.",
  facts: [
    ["School", "Lightridge High School, Class of 2029"],
    ["Based in", "Aldie, Virginia"],
    ["Direction", "Mechanical and aerospace engineering"],
    ["Now", "Preparing a NASA Critical Design Review"],
    ["Open to", "Internship and research opportunities for 2027"],
  ] as [string, string][],
};


/** Headline figures. `note` states the condition that makes the number true. */
export const readouts = [
  { value: "3,845", unit: "ft", label: "Simulated apogee", note: "OpenRocket, proposed V5 design", source: "OpenRocket V5 screenshot, 2026-12-26" },
  { value: "6.74", unit: "cal", label: "Stability margin", note: "Proposed V5 design, at Mach 0.30", source: "OpenRocket V5 screenshot, 2026-12-26" },
  { value: "20.3", unit: "%", label: "Lower airfoil drag error", note: "NeuralFoil, once told where the flow trips", source: "Paper §4.1" },
  { value: "6 → 4", unit: "balls", label: "Most the robot can take in", note: "After the intake redesign", source: "Portfolio p.3" },
];

/** The bar that scrolls along the bottom of every page. Items marked `hi` are highlighted. Visitors with motion off see only the first few. */
export const ticker: { text: string; hi?: boolean }[] = [
  { text: "Open to internship and research opportunities for 2027", hi: true },
  { text: "Now: NASA Critical Design Review" },
  { text: "Project Corona: 3,845 ft simulated apogee" },
  { text: "AeroCorrect: 20.3% lower NeuralFoil drag error", hi: true },
  { text: "Uncertainty intervals 20.6% narrower" },
  { text: "NASA Student Launch: rocket aerodynamics presented to NASA engineers" },
  { text: "TSA state qualifier, Drone UAV and Robotics", hi: true },
  { text: "FTC 23326: intake capped at 4 balls, down from 6" },
  { text: "Coached a FIRST LEGO League team to State" },
];

/** Track record steps on the home page, oldest first. `year` labels the axis where it changes. */
export const milestones = [
  { when: "2025", year: "2025", what: "Joined the TSA Drone UAV and Robotics teams" },
  { when: "2025–26 season", year: "2025–26", what: "Qualified for TSA State in both Drone UAV and Robotics" },
  { when: "2025–26 season", year: "2025–26", what: "Coached a FIRST LEGO League team that qualified for State" },
  { when: "Aug 2026", year: "2026", what: "Took on aerodynamics and simulation for a NASA Student Launch rocket" },
  { when: "Aug 2026", year: "2026", what: "Joined FIRST Tech Challenge Team NOVA Knights as CAD designer" },
  { when: "Fall 2026", year: "2026", what: "Redesigned our FIRST Tech Challenge robot's intake to hold four balls, not six" },
  { when: "Fall 2026", year: "2026", what: "Presented our NASA Student Launch rocket's aerodynamics to NASA engineers" },
  { when: "Dec 2026", year: "2026", what: "Released AeroCorrect, my airfoil drag paper, with its code" },
];

/** Geometry in inches from the nose tip. Outline traced from the OpenRocket V5 (proposed) side view, 2026-12-26. */
export const rocket = {
  length: 111, diameter: 4, cg: 64.322, cp: 91.285, noseEnd: 12.7,
  joints: [36.9, 67, 77], motorStart: 95.7,
  fin: { root: 103.2, tipFore: 109.1, tipAft: 110.8, span: 5.64 },
  /** External bulges on both sides of the airframe. */
  bulge: { start: 49.2, end: 54.8, flatStart: 51.7, flatEnd: 53.2, height: 2.89 },
  specs: [
    ["Apogee", "3,845 ft"], ["Max velocity", "585 ft/s (Mach 0.525)"],
    ["Max acceleration", "468 ft/s²"], ["Mass with motor", "8,141 g"],
  ] as [string, string][],
  note: "Simulated in OpenRocket with a K1100T-P motor. V5 is a proposed design, still under review.",
};

/** Family-balanced drag RMSE, from manuscript_validation/validation.json. */
export const trips = {
  rows: [
    { name: "NeuralFoil", before: 0.007939, after: 0.006331, change: "20.3% lower", ci: "95% interval 1.9 to 46.9%" },
    { name: "XFOIL", before: 0.008177, after: 0.007206, change: "11.9% lower", ci: "95% interval −8.8 to 44.9%" },
  ],
};

export type Entry = { name: string; start: number; end: number; range: string; open?: boolean; fuzzy?: boolean; fuzzyEnd?: boolean };
/** Months counted from Aug 2025 = 0. `fuzzy` marks a start (`fuzzyEnd`, an end) known only to the school year. */
export const timeline: { months: number; ticks: [number, string][]; entries: Entry[] } = {
  months: 17,
  ticks: [[0, "Aug 2025"], [5, "Jan 2026"], [12, "Aug 2026"], [17, "Dec"]],
  entries: [
    { name: "FIRST LEGO League mentor, Dime Dinos", start: 0, end: 10, range: "2025–26, state qualifier", fuzzy: true, fuzzyEnd: true },
    { name: "TSA Drone UAV and Robotics", start: 0, end: 17, range: "2025–present, state qualifier", fuzzy: true, open: true },
    { name: "NASA Student Launch, Project Corona", start: 12, end: 17, range: "Aug 2026–present", open: true },
    { name: "FIRST Tech Challenge, NOVA Knights", start: 12, end: 17, range: "Aug 2026–present", open: true },
    { name: "AeroCorrect manuscript and code released", start: 16.7, end: 16.7, range: "Dec 2026" },
  ],
};

/** Main navigation, in order. */
export const pages = [
  { path: "/", label: "Home", title: "Karthik Ganti, engineering portfolio", desc: "Karthik Ganti simulates rockets, builds competition robots and researches where airfoil drag predictions go wrong. Lightridge High School, Class of 2029." },
  { path: "/about", label: "About", title: "About Karthik Ganti", desc: "Education, engineering interests and a map of which skills were used on which project." },
  { path: "/projects", label: "Projects", title: "Projects by Karthik Ganti", desc: "A NASA Student Launch rocket, a FIRST Tech Challenge robot and an airfoil drag study, each with a full case study." },
  { path: "/experience", label: "Experience", title: "Engineering experience of Karthik Ganti", desc: "Competition team roles, independent research and robotics mentoring, with dates and contributions." },
  { path: "/research", label: "Research", title: "AeroCorrect research by Karthik Ganti", desc: "An unreviewed manuscript on when documented transition and flow-state corrections improve airfoil drag prediction." },
  { path: "/resume", label: "Resume", title: "Resume of Karthik Ganti", desc: "Read, zoom or download the resume of Karthik Ganti." },
  { path: "/summon", label: "Summon", title: "Summon Karthik Ganti", desc: "Send Karthik Ganti a message about a project, research or an internship." },
];

export const about = {
  intro: [
    "I'm a sophomore at Lightridge High School in Aldie, Virginia, and I design, build and test physical systems. Right now that means aerodynamics for a NASA Student Launch rocket, mechanism CAD for a FIRST Tech Challenge robot, and independent research on airfoil drag.",
    "Across all three, I care most about the same loop: design it, test it, find what failed and improve it.",
  ],
  education: {
    school: "Lightridge High School", place: "Aldie, Virginia", when: "Expected June 2029",
    rows: [
      ["GPA", "3.96 unweighted, 4.18 weighted"],
      ["Intended majors", "Mechanical engineering and aerospace engineering"],
      ["Coursework", "AP Precalculus, Research Chemistry, PLTW Introduction to Engineering Design, Aerospace Science"],
    ] as [string, string][],
  },
  interests: ["Rocket aerodynamics and stability", "Mechanism design and fabrication", "Low-speed airfoil drag and boundary-layer transition", "Drones and UAVs"],
  collaboration: [
    ["Design reviews", "Wrote the aerodynamics and flight-performance sections of the team's Preliminary Design Review and presented the analysis to NASA engineers."],
    ["Judging", "Presents robot design decisions to FIRST Tech Challenge judges and documents them in the team's engineering portfolio."],
    ["Mentoring", "Coached the Dime Dinos, a younger FIRST LEGO League team that qualified for the 2025–26 State Championship."],
  ] as [string, string][],
};

/** Where each skill was used. Columns: rocket, robot, research, drone. Only mark what a source document states. */
export const skills = {
  columns: ["Rocket", "Robot", "Research", "Drone"],
  rows: [
    ["OpenRocket simulation", 1, 0, 0, 0], ["Stability, drag and apogee calculations", 1, 0, 0, 0],
    ["CAD", 1, 1, 0, 0], ["Gear ratio and motor selection", 0, 1, 0, 0],
    ["Fabrication and assembly", 1, 1, 0, 0], ["Soldering, wiring and electrical troubleshooting", 0, 0, 0, 1],
    ["Python, NumPy and scikit-learn", 0, 0, 1, 0], ["XFOIL and NeuralFoil", 0, 0, 1, 0],
    ["Statistical validation", 0, 0, 1, 0], ["Technical writing", 1, 1, 1, 0],
  ] as [string, number, number, number, number][],
};

export type Role = { kind: string; role: string; org: string; when: string; points: string[]; tools: string; link?: [string, string] };
export const experience: Role[] = [
  { kind: "Competition team", role: "Aerodynamics and simulation lead, builder", org: "NASA Student Launch, Project Corona", when: "Aug 2026 to present",
    points: ["Calculates center of gravity, center of pressure, stability margin, drag and apogee, and maintains the rocket's CAD model.", "Wrote the aerodynamics and flight-performance sections of the Preliminary Design Review and presented them to NASA engineers.", "Redesigned the payload so its cameras sit partly inside the airframe.", "Helps lead sponsorship outreach to local companies."],
    tools: "OpenRocket, CAD, hand and power tools", link: ["/projects/project-corona", "Rocket case study"] },
  { kind: "Competition team", role: "CAD designer and builder", org: "FIRST Tech Challenge, Team NOVA Knights 23326", when: "Aug 2026 to present",
    points: ["Designs mechanisms and full assemblies, checking clearances and motion within strict size limits.", "Cut the most balls the intake can hold from six to four, which ended over-possession.", "Selects gear ratios and motors from mechanism loads, and fabricates and assembles parts."],
    tools: "Autodesk Inventor, Fusion 360, hand and power tools", link: ["/projects/nova-knights", "Robot case study"] },
  { kind: "Independent research", role: "Sole author", org: "AeroCorrect", when: "2026 to present",
    points: ["Tested when fast airfoil solvers match wind-tunnel drag, with held-out airfoil families and targets set in advance.", "Released the manuscript, source code and a numerical audit in December 2026."],
    tools: "Python, NumPy, scikit-learn, XFOIL, NeuralFoil", link: ["/research", "Read the research"] },
  { kind: "Competition team", role: "Drone electronics", org: "Technology Student Association, Drone UAV and Robotics", when: "2025 to present",
    points: ["Soldered and wired motors, speed controllers, batteries and flight controllers, and traced electrical faults.", "The team qualified for the TSA State Conference in both events in 2025–26."], tools: "Soldering, electrical troubleshooting" },
  { kind: "Mentorship", role: "Robotics coach and mentor", org: "FIRST LEGO League, Dime Dinos", when: "2025 to 2026",
    points: ["Coached a younger team through design and build. They qualified for the 2025–26 State Championship."], tools: "Coaching, robot design" },
];

export type Block =
  | { t: "p"; text: string } | { t: "list"; items: string[] }
  | { t: "chain"; items: [string, string][] } | { t: "spec"; rows: [string, string][]; note?: string }
  | { t: "img"; src: string; w: number; h: number; alt: string; cap: string; narrow?: boolean }
  | { t: "fig"; id: "rocket" | "trips" | "intervals" | "closure" };
export type Project = { slug: string; name: string; title: string; kind: string; status: string; when: string; role: string; summary: string; result: [string, string]; stack: string[]; visual: "rocket" | "trips" | "robot"; sections: { h: string; blocks: Block[] }[]; links: [string, string][] };

const PAPER = "https://github.com/KGanti9/AeroCorrect/blob/main/paper/AeroCorrect_Research_Paper.pdf";
const CODE = "https://github.com/KGanti9/AeroCorrect";
/** To add a project, copy one entry. Leave out any section you have no evidence for. */
export const projects: Project[] = [
  { slug: "project-corona", name: "Project Corona", title: "A high-powered rocket, checked before it flies", kind: "Aerospace", status: "In progress", when: "Aug 2026 to present", role: "Aerodynamics and simulation lead, builder",
    summary: "Stability, drag and altitude analysis for a NASA Student Launch rocket carrying a scientific payload.",
    result: ["3,845 ft", "simulated apogee, proposed V5"], stack: ["OpenRocket", "CAD"], visual: "rocket",
    sections: [
      { h: "Overview", blocks: [{ t: "p", text: "NASA Student Launch teams design, build and fly a high-powered rocket with a scientific payload, and pass formal NASA design reviews along the way. My job is to predict how ours will fly before it does, and to show that the design meets the requirements." }] },
      { h: "Engineering approach", blocks: [
        { t: "p", text: "I calculate the center of gravity, center of pressure, stability margin, drag and apogee, and I keep the rocket's CAD model current. In OpenRocket I compare fin shapes, mass and motor choices against NASA's requirements." },
        { t: "fig", id: "rocket" },
        { t: "spec", rows: [["Stability margin", "6.74 cal at Mach 0.30"], ["Apogee", "3,845 ft"], ["Max velocity", "585 ft/s (Mach 0.525)"], ["Max acceleration", "468 ft/s²"], ["Length and diameter", "111 in, 4 in"], ["Mass with motor", "8,141 g"]], note: rocket.note }] },
      { h: "The problem: cameras in the airflow", blocks: [
        { t: "chain", items: [["What I found", "In simulation and design review, the payload's cameras would have stuck out of the airframe."], ["Why it mattered", "That far forward, they act like small canards. They add drag and move the center of pressure toward the nose, which costs stability."], ["What I changed", "I redesigned the payload in CAD so the cameras sit partly inside the airframe and keep their view."], ["How I checked", "I reran the analysis on the full vehicle against NASA's requirements."]] },
        { t: "img", src: "images/sli-payload-cad.webp", w: 310, h: 670, narrow: true, alt: "CAD model of the payload and avionics bay, a tall narrow assembly with orange printed parts", cap: "Payload and avionics bay, CAD" }] },
      { h: "Limits and next steps", blocks: [{ t: "p", text: "Every flight figure here is simulated. The build is in progress. Once the rocket is assembled, I'll measure the real vehicle and update the models to match it, while the team prepares its Critical Design Review." }] },
    ], links: [] },
  { slug: "nova-knights", name: "NOVA Knights robot", title: "A robot intake that stopped taking too much", kind: "Robotics", status: "Competition robot", when: "Aug 2026 to present", role: "CAD designer and builder",
    summary: "Mechanism design and fabrication for FIRST Tech Challenge Team 23326, including an intake that keeps the robot within the rules.",
    result: ["6 → 4", "most balls the intake can hold"], stack: ["Autodesk Inventor", "Fusion 360", "Fabrication"], visual: "robot",
    sections: [
      { h: "Overview", blocks: [{ t: "p", text: "The robot has to pull game balls in quickly and guide them into the intake, without ever holding more than the rules allow." }, { t: "img", src: "images/ftc-robot.webp", w: 1400, h: 1047, alt: "Team NOVA Knights competition robot, a black chassis with wheels, wiring and a camera on top", cap: "Team 23326 competition robot" }] },
      { h: "Engineering approach", blocks: [
        { t: "p", text: "I design mechanisms and full assemblies in Autodesk Inventor and Fusion 360, checking clearances and motion within strict size limits. I choose gear ratios and motors from the loads on each mechanism, trading weight, strength, speed and torque." },
        { t: "img", src: "images/ftc-assembly-cad.webp", w: 660, h: 545, alt: "CAD model of the full robot assembly on a field tile, with white game balls around it", cap: "Full robot assembly, Inventor and Fusion 360" },
        { t: "img", src: "images/ftc-sketch.webp", w: 747, h: 442, alt: "Dimensioned CAD sketch with construction lines and a curved profile", cap: "Constrained sketch used to lay out the mechanism geometry" }] },
      { h: "The problem: too many balls", blocks: [
        { t: "chain", items: [["First design", "Large funnels at the intake opening, meant to catch balls from a wide area."], ["What failed", "Up to six balls could enter at once, which drew over-possession penalties. Balls also bounced around instead of feeding in."], ["What I changed", "I made the funnels smaller and narrower in CAD, so at most four balls fit."], ["Result on the robot", "No over-possession in testing, and the walls guide each ball straight into the intake."]] },
        { t: "img", src: "images/ftc-intake-cad.webp", w: 1246, h: 695, alt: "CAD front view of the robot intake with the narrowed red and yellow funnels", cap: "Front view of the intake with the narrowed funnels" }] },
      { h: "Implementation", blocks: [{ t: "p", text: "I cut, drill, fasten and assemble parts with hand and power tools, then test, diagnose and rebuild. I document the decisions in the team's engineering portfolio and present them to judges." }] },
    ], links: [] },
  { slug: "aerocorrect", name: "AeroCorrect", title: "Tell the solver where the flow trips", kind: "Research", status: "Unreviewed manuscript", when: "2026 to present", role: "Sole author",
    summary: "A study of which inputs and corrections bring fast airfoil solvers closer to wind-tunnel drag, and when they fail.",
    result: ["20.3%", "lower NeuralFoil drag error on tripped airfoils"], stack: ["Python", "XFOIL", "NeuralFoil"], visual: "trips",
    sections: [
      { h: "Overview", blocks: [{ t: "p", text: "XFOIL and NeuralFoil are quick enough to screen wing designs, but at low Reynolds numbers their drag predictions can disagree with wind tunnels. I set out to learn which inputs and corrections make them more accurate, and under what conditions." }] },
      { h: "Method", blocks: [{ t: "list", items: ["Held out whole airfoil families, so a model was never scored on a shape it had trained on.", "Set success targets before scoring each experiment.", "Weighted each family equally and resampled families, not single points, for the confidence intervals."] }, { t: "p", text: "The original benchmark parsed 44,015 records from the University of Illinois archive, of which 3,000 clean drag points passed screening. Later tests added measurements from other published campaigns." }] },
      { h: "What failed first", blocks: [{ t: "chain", items: [["The idea", "A lightweight correction model, trained on past solver errors, would reduce drag error on new airfoils."], ["The evidence", "On ten held-out families it made drag error 2.0% worse, against a target of 10% better."], ["What I changed", "I stopped tuning the model and tested a physical input instead: the documented point where the flow was tripped to turbulence."], ["The result", "NeuralFoil's drag error fell 20.3%, with eight of nine families improving."]] }, { t: "fig", id: "trips" }] },
      { h: "Limits", blocks: [{ t: "p", text: "The gain needs a known trip location, and its 95% interval is wide, from 1.9% to 46.9%. The study reuses published measurements rather than new wind-tunnel tests, and it has not been peer reviewed. The uncertainty and wake results are on the research page." }] },
    ], links: [["Read the paper", PAPER], ["View the code", CODE], ["Research page", "/research"]] },
];
export const featured = ["project-corona", "aerocorrect"];

export const research = {
  title: "Transition-Aware Uncertainty and Momentum Transport in Airfoil Drag Prediction",
  status: "Independent, unreviewed manuscript. December 2026. Sole author.",
  question: "Which inputs and flow corrections make fast airfoil solvers more accurate, and when does the improvement carry over?",
  paper: PAPER, code: CODE,
  findings: [
    { h: "Knowing where the flow trips helps most", p: "Giving each solver the documented trip location lowered drag error on 455 observations across nine airfoil families. This is better input to existing solvers, not a new solver.", fig: "trips" as const },
    { h: "Error bars can shrink without losing coverage", p: "I scaled each interval by how much the solvers disagree when the assumed transition changes. In grouped cross-validation the intervals were 20.6% narrower and still covered every point in 90.3% of airfoil groups. When tested across facilities, the gain was 6.4%.", fig: "intervals" as const },
    { h: "The wake correction missed its target", p: "A guarded Gaussian wake model improved 53 of 77 airfoil groups, more than any other usable method, but cut overall error by only 1.7% against a 10% target. A published correction cut overall error more, by 2.9%, while improving fewer groups.", fig: "closure" as const },
  ],
  momentum: { h: "One upstream measurement goes a long way", p: "With a single measured upstream momentum thickness, a correction derived from the momentum-integral equation lowered downstream error on two small test cases. It corrects local thickness, not drag directly.", rows: [["NACA 0018 surface, 33 stations", "28.8% lower"], ["DSMA661 wake, 3 stations", "68.2% lower"]] as [string, string][] },
  limits: ["All data come from published wind-tunnel tests. I ran no new experiments.", "Most results are retrospective, and the momentum tests use very few airfoil shapes.", "The public repository leaves out the newest experiment code and six later prediction inputs.", "A decisive follow-up would measure momentum, pressure, transition and drag together, on unseen airfoils in more than one tunnel."],
};
/** Values from manuscript_validation/validation.json, in 10⁻³ C_D. */
export const intervals = [["Grouped cross-validation", 34.04, 27.03, "20.6% narrower"], ["Facility transfer", 33.55, 31.42, "6.4% narrower"]] as [string, number, number, string][];
export const closure = [["XFOIL", 9.479, null], ["NeuralFoil", 9.585, 42], ["Published correction", 9.204, 24], ["Gaussian, unguarded", 9.648, 11], ["Guarded Gaussian", 9.323, 53]] as [string, number, number | null][];

/** Add a PDF to public/resumes and list it here. Previews are generated at build time. */
export const resumes = [{ id: "general", label: "General", file: "resumes/karthik-ganti-resume.pdf" }];

/** The Summon page. `topics` are the choices; the first is selected at the start. */
export const summon = {
  title: "Summon me",
  intro: "I'm interested in internship and research opportunities for 2027. Got one, or a rocket, a robot or a research question? Tell me about it. Your message comes to my inbox and I'll reply by email.",
  topics: ["Project", "Internship", "Research", "Team", "Other"],
};

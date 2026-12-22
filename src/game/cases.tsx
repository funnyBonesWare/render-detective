// The eight cases. Each Scene is real React: every component calls
// track(name) in its body, and the lab reads those calls. There is no stored
// answer here. The `code` string is the same code without the tracker lines.
import {
  createContext,
  memo,
  useCallback,
  useContext,
  useState,
  type ComponentType,
  type CSSProperties,
  type ReactNode,
} from "react";
import { track } from "./tracker";

export interface TreeNode {
  /** Component name, identical to the name passed to track(). */
  id: string;
  parent: string | null;
  memo?: true;
}

export interface CaseFile {
  id: string;
  title: string;
  trigger: string;
  tree: TreeNode[];
  code: string;
  explanation: string;
  rule: string;
  /** Root component. It renders one element with data-trigger: a button the
   * lab clicks, or an input the lab types the attribute's text into. */
  Scene: ComponentType;
}

/* 1. The Innocent Child -------------------------------------------------- */

function C1Header() {
  track("Header");
  return <h1>Evidence room</h1>;
}
function C1Footer() {
  track("Footer");
  return <p>Open 9 to 5</p>;
}
function C1App() {
  track("App");
  const [count, setCount] = useState(0);
  return (
    <main>
      <C1Header />
      <button data-trigger onClick={() => setCount(count + 1)}>
        Visits: {count}
      </button>
      <C1Footer />
    </main>
  );
}

/* 2. The Memo Alibi ------------------------------------------------------ */

const C2Badge = memo(function Badge({ unit }: { unit: string }) {
  track("Badge");
  return <span>Unit {unit}</span>;
});
function C2Clock() {
  track("Clock");
  return <time>09:40</time>;
}
function C2App() {
  track("App");
  const [count, setCount] = useState(0);
  return (
    <main>
      <button data-trigger onClick={() => setCount(count + 1)}>
        Calls: {count}
      </button>
      <C2Badge unit="7" />
      <C2Clock />
    </main>
  );
}

/* 3. The Inline Object --------------------------------------------------- */

const C3Panel = memo(function Panel({ style }: { style: CSSProperties }) {
  track("Panel");
  return <section style={style}>Fingerprints</section>;
});
const C3Title = memo(function Title({ text }: { text: string }) {
  track("Title");
  return <h1>{text}</h1>;
});
function C3App() {
  track("App");
  const [count, setCount] = useState(0);
  return (
    <main>
      <C3Title text="Lab" />
      <C3Panel style={{ padding: 8 }} />
      <button data-trigger onClick={() => setCount(count + 1)}>
        Samples: {count}
      </button>
    </main>
  );
}

/* 4. The Two Callbacks --------------------------------------------------- */

const C4SaveButton = memo(function SaveButton({ onClick }: { onClick: () => void }) {
  track("SaveButton");
  return <button onClick={onClick}>Save</button>;
});
const C4ResetButton = memo(function ResetButton({ onClick }: { onClick: () => void }) {
  track("ResetButton");
  return <button onClick={onClick}>Reset</button>;
});
function C4App() {
  track("App");
  const [count, setCount] = useState(0);
  const reset = useCallback(() => setCount(0), []);
  return (
    <main>
      <button data-trigger onClick={() => setCount(count + 1)}>
        Notes: {count}
      </button>
      <C4SaveButton onClick={() => console.log("saved")} />
      <C4ResetButton onClick={reset} />
    </main>
  );
}

/* 5. The Quiet Children -------------------------------------------------- */

function C5Stamp() {
  track("Stamp");
  return <small>Filed</small>;
}
function C5Report() {
  track("Report");
  return (
    <article>
      Witness report <C5Stamp />
    </article>
  );
}
function C5CounterBox({ children }: { children: ReactNode }) {
  track("CounterBox");
  const [count, setCount] = useState(0);
  return (
    <section>
      <button data-trigger onClick={() => setCount(count + 1)}>
        Pages: {count}
      </button>
      {children}
    </section>
  );
}
function C5App() {
  track("App");
  return (
    <C5CounterBox>
      <C5Report />
    </C5CounterBox>
  );
}

/* 6. The Context Leak ---------------------------------------------------- */

const C6ThemeContext = createContext("day");
function C6ThemeLabel() {
  track("ThemeLabel");
  const theme = useContext(C6ThemeContext);
  return <span>Shift: {theme}</span>;
}
function C6Sidebar() {
  track("Sidebar");
  return (
    <aside>
      <C6ThemeLabel />
    </aside>
  );
}
const C6Layout = memo(function Layout() {
  track("Layout");
  return <C6Sidebar />;
});
function C6App() {
  track("App");
  const [theme, setTheme] = useState("day");
  return (
    <C6ThemeContext.Provider value={theme}>
      <button data-trigger onClick={() => setTheme("night")}>
        Change shift
      </button>
      <C6Layout />
    </C6ThemeContext.Provider>
  );
}

/* 7. State Moved Down ---------------------------------------------------- */

function C7Toolbar() {
  track("Toolbar");
  return <nav>Archive</nav>;
}
function C7SearchBox() {
  track("SearchBox");
  const [query, setQuery] = useState("");
  return (
    <label>
      Search
      <input data-trigger="a" value={query} onChange={(e) => setQuery(e.target.value)} />
    </label>
  );
}
function C7Results() {
  track("Results");
  return <ul />;
}
function C7App() {
  track("App");
  return (
    <main>
      <C7Toolbar />
      <C7SearchBox />
      <C7Results />
    </main>
  );
}

/* 8. Same Value ---------------------------------------------------------- */

function C8Door() {
  track("Door");
  return <p>Door</p>;
}
function C8Lock() {
  track("Lock");
  return <p>Lock</p>;
}
function C8App() {
  track("App");
  const [status, setStatus] = useState("open");
  return (
    <main>
      <button data-trigger onClick={() => setStatus("open")}>
        Open ({status})
      </button>
      <C8Door />
      <C8Lock />
    </main>
  );
}

export const CASES: CaseFile[] = [
  {
    id: "innocent-child",
    title: "The Innocent Child",
    trigger: "count in App goes from 0 to 1.",
    tree: [
      { id: "App", parent: null },
      { id: "Header", parent: "App" },
      { id: "Footer", parent: "App" },
    ],
    code: `function App() {
  const [count, setCount] = useState(0);
  return (
    <main>
      <Header />
      <button onClick={() => setCount(count + 1)}>
        Visits: {count}
      </button>
      <Footer />
    </main>
  );
}

function Header() {
  return <h1>Evidence room</h1>;
}

function Footer() {
  return <p>Open 9 to 5</p>;
}`,
    explanation:
      "Header and Footer take no props and read no state, yet React calls them again. When App renders, React renders everything App returns. It does not check whether a child's props changed unless you ask it to.",
    rule: "When a component renders, every child it renders is rendered too, props or no props.",
    Scene: C1App,
  },
  {
    id: "memo-alibi",
    title: "The Memo Alibi",
    trigger: "count in App goes from 0 to 1.",
    tree: [
      { id: "App", parent: null },
      { id: "Badge", parent: "App", memo: true },
      { id: "Clock", parent: "App" },
    ],
    code: `function App() {
  const [count, setCount] = useState(0);
  return (
    <main>
      <button onClick={() => setCount(count + 1)}>
        Calls: {count}
      </button>
      <Badge unit="7" />
      <Clock />
    </main>
  );
}

const Badge = memo(function Badge({ unit }) {
  return <span>Unit {unit}</span>;
});

function Clock() {
  return <time>09:40</time>;
}`,
    explanation:
      'Badge is wrapped in memo and its only prop is the string "7", which is the same on both renders, so React skips it. Clock has no memo, so it is called again even though it takes no props at all.',
    rule: "memo skips a component when every prop is identical to last time. Without memo there is no check.",
    Scene: C2App,
  },
  {
    id: "inline-object",
    title: "The Inline Object",
    trigger: "count in App goes from 0 to 1.",
    tree: [
      { id: "App", parent: null },
      { id: "Title", parent: "App", memo: true },
      { id: "Panel", parent: "App", memo: true },
    ],
    code: `function App() {
  const [count, setCount] = useState(0);
  return (
    <main>
      <Title text="Lab" />
      <Panel style={{ padding: 8 }} />
      <button onClick={() => setCount(count + 1)}>
        Samples: {count}
      </button>
    </main>
  );
}

const Title = memo(function Title({ text }) {
  return <h1>{text}</h1>;
});

const Panel = memo(function Panel({ style }) {
  return <section style={style}>Fingerprints</section>;
});`,
    explanation:
      "Both children use memo, but only Title stays quiet. { padding: 8 } is written inside App, so each render of App builds a brand new object. memo compares props with Object.is, sees a different object and renders Panel.",
    rule: "An object, array or function written inline is new on every render, and it defeats memo.",
    Scene: C3App,
  },
  {
    id: "two-callbacks",
    title: "The Two Callbacks",
    trigger: "count in App goes from 0 to 1.",
    tree: [
      { id: "App", parent: null },
      { id: "SaveButton", parent: "App", memo: true },
      { id: "ResetButton", parent: "App", memo: true },
    ],
    code: `function App() {
  const [count, setCount] = useState(0);
  const reset = useCallback(() => setCount(0), []);
  return (
    <main>
      <button onClick={() => setCount(count + 1)}>
        Notes: {count}
      </button>
      <SaveButton onClick={() => console.log("saved")} />
      <ResetButton onClick={reset} />
    </main>
  );
}

const SaveButton = memo(function SaveButton({ onClick }) {
  return <button onClick={onClick}>Save</button>;
});

const ResetButton = memo(function ResetButton({ onClick }) {
  return <button onClick={onClick}>Reset</button>;
});`,
    explanation:
      "SaveButton receives an arrow function created during this render, so its onClick prop is a new function and memo lets it through. ResetButton receives the function useCallback kept from the first render, so its prop is unchanged and it is skipped.",
    rule: "A memo child only stays quiet if the functions you pass it keep their identity, for example with useCallback.",
    Scene: C4App,
  },
  {
    id: "quiet-children",
    title: "The Quiet Children",
    trigger: "count in CounterBox goes from 0 to 1.",
    tree: [
      { id: "App", parent: null },
      { id: "CounterBox", parent: "App" },
      { id: "Report", parent: "CounterBox" },
      { id: "Stamp", parent: "Report" },
    ],
    code: `function App() {
  return (
    <CounterBox>
      <Report />
    </CounterBox>
  );
}

function CounterBox({ children }) {
  const [count, setCount] = useState(0);
  return (
    <section>
      <button onClick={() => setCount(count + 1)}>
        Pages: {count}
      </button>
      {children}
    </section>
  );
}

function Report() {
  return (
    <article>
      Witness report <Stamp />
    </article>
  );
}

function Stamp() {
  return <small>Filed</small>;
}`,
    explanation:
      "The <Report /> element is created by App, not by CounterBox. App does not render, so CounterBox gets the very same children element as before, and React skips an element that has not changed. Report and Stamp stay quiet with no memo anywhere.",
    rule: "Children passed in from above belong to the component that created them. State in the wrapper does not re-render them.",
    Scene: C5App,
  },
  {
    id: "context-leak",
    title: "The Context Leak",
    trigger: 'The provider value in App goes from "day" to "night".',
    tree: [
      { id: "App", parent: null },
      { id: "Layout", parent: "App", memo: true },
      { id: "Sidebar", parent: "Layout" },
      { id: "ThemeLabel", parent: "Sidebar" },
    ],
    code: `const ThemeContext = createContext("day");

function App() {
  const [theme, setTheme] = useState("day");
  return (
    <ThemeContext.Provider value={theme}>
      <button onClick={() => setTheme("night")}>
        Change shift
      </button>
      <Layout />
    </ThemeContext.Provider>
  );
}

const Layout = memo(function Layout() {
  return <Sidebar />;
});

function Sidebar() {
  return (
    <aside>
      <ThemeLabel />
    </aside>
  );
}

function ThemeLabel() {
  const theme = useContext(ThemeContext);
  return <span>Shift: {theme}</span>;
}`,
    explanation:
      "Layout is memo with no props, so it is skipped, and Sidebar under it is never reached. ThemeLabel reads the context, so React renders it directly when the value changes, passing straight through the memo wall above it.",
    rule: "A context change renders every component that reads that context, and memo on a parent cannot stop it.",
    Scene: C6App,
  },
  {
    id: "state-moved-down",
    title: "State Moved Down",
    trigger: 'query in SearchBox goes from "" to "a".',
    tree: [
      { id: "App", parent: null },
      { id: "Toolbar", parent: "App" },
      { id: "SearchBox", parent: "App" },
      { id: "Results", parent: "App" },
    ],
    code: `function App() {
  return (
    <main>
      <Toolbar />
      <SearchBox />
      <Results />
    </main>
  );
}

function Toolbar() {
  return <nav>Archive</nav>;
}

function SearchBox() {
  const [query, setQuery] = useState("");
  return (
    <label>
      Search
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
    </label>
  );
}

function Results() {
  return <ul />;
}`,
    explanation:
      "A state change renders the component that owns the state and what is below it. Nothing above or beside it. The query lives in SearchBox, so App, Toolbar and Results are never called.",
    rule: "Renders flow down from where the state lives. Keep state in the lowest component that needs it.",
    Scene: C7App,
  },
  {
    id: "same-value",
    title: "Same Value",
    trigger: 'App calls setStatus("open") while status is already "open".',
    tree: [
      { id: "App", parent: null },
      { id: "Door", parent: "App" },
      { id: "Lock", parent: "App" },
    ],
    code: `function App() {
  const [status, setStatus] = useState("open");
  return (
    <main>
      <button onClick={() => setStatus("open")}>
        Open ({status})
      </button>
      <Door />
      <Lock />
    </main>
  );
}

function Door() {
  return <p>Door</p>;
}

function Lock() {
  return <p>Lock</p>;
}`,
    explanation:
      "React compares the new state with the current one using Object.is. They are the same string, so React bails out before calling App, and nothing below it runs either.",
    rule: "Setting state to the value it already holds does not cause a render.",
    Scene: C8App,
  },
];

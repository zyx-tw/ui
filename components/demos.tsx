"use client";

import { useEffect, useRef, useState } from "react";
import { Bar, BarChart, CartesianGrid, XAxis } from "recharts";
import { toast } from "sonner";
import {
  ChevronsUpDownIcon,
  Trash2Icon,
  FileTextIcon,
  KeyRoundIcon,
  PlusIcon,
  SearchIcon,
  SendIcon,
  UserIcon,
} from "lucide-react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/registry/zyx/components/ui/alert-dialog";
import {
  Attachment,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
} from "@/registry/zyx/components/ui/attachment";
import { Avatar, AvatarFallback } from "@/registry/zyx/components/ui/avatar";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/registry/zyx/components/ui/context-menu";
import { ConfirmDialog } from "@/registry/zyx/components/confirm-dialog";
import { EmptyState, TableEmpty } from "@/registry/zyx/components/empty-state";
import { ErrorState } from "@/registry/zyx/components/error-state";
import { CopyButton } from "@/registry/zyx/components/ui/copy-button";
import { Stat, StatList } from "@/registry/zyx/components/ui/stat";
import { StatusDot } from "@/registry/zyx/components/ui/status-dot";
import { DiagramFigure } from "@/registry/zyx/components/figure-diagram";
import { DialFigure } from "@/registry/zyx/components/figure-dial";
import { LessonFigure } from "@/registry/zyx/components/figure-lesson";
import { QuizFigure } from "@/registry/zyx/components/figure-quiz";
import { TraceFigure } from "@/registry/zyx/components/figure-trace";
import { Hero, HeroTitle } from "@/registry/zyx/components/hero";
import { NoteMap } from "@/registry/zyx/components/note-map";
import { Scrolly } from "@/registry/zyx/components/scrolly";
import { StarMap } from "@/registry/zyx/components/star-map";
import type { System } from "@/registry/zyx/lib/star-chart";
import { LEAVE_EVENT } from "@/registry/zyx/components/page-decode";
import { PageBlocks } from "@/registry/zyx/components/page-blocks";
import {
  PageCanvas,
  type CanvasLinks,
} from "@/registry/zyx/components/page-canvas";
import edgesTree from "@/registry/zyx/page/examples/edges.json";
import replyTree from "@/registry/zyx/page/examples/reply.json";
import { Rows } from "@/registry/zyx/components/rows";
import { SectionTitle } from "@/registry/zyx/components/section-title";
import { SignInButton } from "@/registry/zyx/components/sign-in-button";
import { StarField } from "@/registry/zyx/components/star-field";
import { TvStatic } from "@/registry/zyx/components/tv";
import {
  Command as ShellCommand,
  Cursor,
} from "@/registry/zyx/components/shell";
import { StatusPage } from "@/registry/zyx/components/status-page";
import { Badge } from "@/registry/zyx/components/ui/badge";
import { Bubble } from "@/registry/zyx/components/ui/bubble";
import {
  Reaction,
  ReactionAdd,
  Reactions,
} from "@/registry/zyx/components/ui/reaction";
import { ReplyQuote } from "@/registry/zyx/components/ui/reply-quote";
import { Button } from "@/registry/zyx/components/ui/button";
import { Calendar } from "@/registry/zyx/components/ui/calendar";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/registry/zyx/components/ui/chart";
import { Checkbox } from "@/registry/zyx/components/ui/checkbox";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/registry/zyx/components/ui/collapsible";
import {
  ComboboxContent,
  ComboboxTrigger,
} from "@/registry/zyx/components/ui/combobox";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/registry/zyx/components/ui/command";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/registry/zyx/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/registry/zyx/components/ui/dropdown-menu";
import { Frame } from "@/registry/zyx/components/ui/frame";
import { Input } from "@/registry/zyx/components/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/registry/zyx/components/ui/input-group";
import { Label } from "@/registry/zyx/components/ui/label";
import { MaskReveal } from "@/registry/zyx/components/ui/mask-reveal";
import {
  Message,
  MessageContent,
  MessageFooter,
  MessageGroup,
} from "@/registry/zyx/components/ui/message";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/registry/zyx/components/ui/popover";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/registry/zyx/components/ui/resizable";
import { ScrambleText } from "@/registry/zyx/components/ui/scramble-text";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/registry/zyx/components/ui/select";
import { Separator } from "@/registry/zyx/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/registry/zyx/components/ui/sheet";
import {
  ImageViewer,
  WebViewer,
  Window,
  WindowAction,
  WindowContent,
  WindowFooter,
  WindowProvider,
  WindowTrigger,
  useWindows,
  type WindowSkin,
} from "@/registry/zyx/components/ui/window";
import { Skeleton } from "@/registry/zyx/components/ui/skeleton";
import { Slider } from "@/registry/zyx/components/ui/slider";
import { notify } from "@/registry/zyx/components/ui/sonner";
import {
  Screensaver,
  useScreensaver,
} from "@/registry/zyx/components/ui/screensaver";
import { Switch } from "@/registry/zyx/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/registry/zyx/components/ui/table";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/registry/zyx/components/ui/tabs";
import { Textarea } from "@/registry/zyx/components/ui/textarea";
import { Toggle } from "@/registry/zyx/components/ui/toggle";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/registry/zyx/components/ui/tooltip";
import { Toolbar } from "@/registry/zyx/components/ui/toolbar";
import { Progress } from "@/registry/zyx/components/ui/progress";
import { Spinner } from "@/registry/zyx/components/ui/spinner";
import {
  AgentSession,
  type SessionTurn,
} from "@/registry/zyx/components/agent-session";
import {
  ClaudeCode,
  type ClaudeCodeStep,
} from "@/registry/zyx/components/claude-code";
import {
  Banner,
  BannerActions,
  BannerText,
} from "@/registry/zyx/components/ui/banner";
import {
  ChoiceCard,
  ChoiceCardActions,
  ChoiceCardDetail,
  ChoiceCardTitle,
  ChoiceList,
  ChoiceOption,
} from "@/registry/zyx/components/ui/choice-card";
import { CodeInput } from "@/registry/zyx/components/ui/code-input";
import {
  Composer,
  ComposerAttach,
  ComposerInput,
  ComposerSend,
  ComposerTray,
} from "@/registry/zyx/components/ui/composer";
import { rowDelay } from "@/registry/zyx/lib/layout";

import { AsciiDemo, GlyphChartDemo } from "./glyph-demos";

const PROJECTS = ["Plump", "Time", "Link", "Carrel", "Peck"];

const VISITS = [
  { month: "May", count: 186, last: 142 },
  { month: "Jun", count: 305, last: 198 },
  { month: "Jul", count: 237, last: 221 },
  { month: "Aug", count: 273, last: 240 },
  { month: "Sep", count: 209, last: 186 },
  { month: "Oct", count: 314, last: 263 },
];

const ROWS = [
  { name: "plump.zyx.tw", kind: "App", updated: "Oct 2" },
  { name: "carrel", kind: "Infrastructure", updated: "Oct 4" },
  { name: "peck", kind: "App", updated: "Oct 5" },
];

function ProgressDemo() {
  const [value, setValue] = useState(0);
  useEffect(() => {
    const timer = window.setInterval(
      () => setValue((current) => (current >= 100 ? 0 : current + 4)),
      120
    );
    return () => window.clearInterval(timer);
  }, []);
  return (
    <div className="flex w-full max-w-md items-center gap-4">
      <Progress value={value} aria-label="Upload" />
      <span className="w-10 shrink-0 text-right text-caption text-muted-foreground tabular-nums">
        {value}%
      </span>
    </div>
  );
}

function ComboboxDemo() {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState<string | null>(null);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <ComboboxTrigger placeholder="Pick a project" className="w-60">
        {value}
      </ComboboxTrigger>
      <ComboboxContent>
        <Command>
          <CommandInput placeholder="Search projects" />
          <CommandList>
            <CommandEmpty>No project found</CommandEmpty>
            <CommandGroup>
              {PROJECTS.map((project) => (
                <CommandItem
                  key={project}
                  value={project}
                  data-checked={value === project}
                  onSelect={() => {
                    setValue(project);
                    setOpen(false);
                  }}
                >
                  {project}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </ComboboxContent>
    </Popover>
  );
}

const wait = () => new Promise<void>((resolve) => setTimeout(resolve, 1000));

function ErrorStateDemo() {
  const [offline, setOffline] = useState(false);
  return (
    <div className="flex w-full max-w-md flex-col items-center gap-5">
      <ErrorState
        noun="machines"
        offline={offline}
        onRetry={() => setOffline((value) => !value)}
      />
      <ErrorState text="無法載入應用" retryLabel="重試" onRetry={() => {}} />
    </div>
  );
}

function EmptyStateDemo() {
  const [query, setQuery] = useState("");
  return (
    <div className="flex w-full max-w-md flex-col gap-5">
      <Input
        aria-label="Search projects"
        placeholder="Search projects"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      <EmptyState
        noun="projects"
        query={query}
        onClearQuery={() => setQuery("")}
        action={<Button>New project</Button>}
      />
      <Table className="w-full">
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead className="text-right">Updated</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableEmpty noun="projects" query={query} colSpan={2} />
        </TableBody>
      </Table>
      <EmptyState text="尚無紀錄" />
    </div>
  );
}

function CalendarDemo() {
  const [date, setDate] = useState<Date | undefined>(new Date());
  return <Calendar mode="single" selected={date} onSelect={setDate} />;
}

function ScrambleDemo() {
  const [run, setRun] = useState(0);
  return (
    <div className="flex flex-wrap items-center justify-center gap-5">
      <ScrambleText
        key={run}
        element="p"
        text="Design system"
        className="text-title font-medium"
      />
      <Button variant="outline" onClick={() => setRun((count) => count + 1)}>
        Replay
      </Button>
    </div>
  );
}

function MaskRevealDemo() {
  const [run, setRun] = useState(0);
  return (
    <div className="flex flex-wrap items-center justify-center gap-5">
      <MaskReveal key={run} className={rowDelay(0)}>
        <p className="text-title font-medium">Revealed from the left</p>
      </MaskReveal>
      <Button variant="outline" onClick={() => setRun((count) => count + 1)}>
        Replay
      </Button>
    </div>
  );
}

// One demo per registry:ui item, keyed by its name. A page renders the demo
// for its item; an item without one gets no page.

// A small chart for the star-map and note-map demos.
const DEMO_SYSTEMS: System[] = [
  {
    slug: "basics",
    name: "Basics",
    line: "Tool and runtime",
    at: [0.3, 0.4, 0.2],
    bodies: [
      {
        slug: "loop",
        name: "The agent loop",
        short: "loop",
        line: "Agent loop",
        kind: "concept",
        level: 1,
        href: "#loop",
      },
      {
        slug: "tools",
        name: "Tool calls",
        short: "tools",
        line: "Model tool requests",
        kind: "deep",
        level: 2,
        requires: ["loop"],
      },
      {
        slug: "rules",
        name: "Rules files",
        short: "rules",
        line: "Session rules",
        kind: "concept",
        level: 1,
        href: "#rules",
      },
    ],
  },
  {
    slug: "machines",
    name: "Machines",
    line: "Machines",
    at: [0.7, 0.6, 0.4],
    bodies: [
      {
        slug: "remote",
        name: "Run builds remotely",
        short: "remote",
        line: "Remote builds",
        kind: "field",
        level: 1,
        href: "#remote",
        applies: ["loop"],
      },
      {
        slug: "names",
        name: "Name every machine",
        short: "names",
        line: "Machine names",
        kind: "field",
        level: 2,
      },
    ],
  },
];
const DEMO_LANES: [string, string][] = [["basics", "machines"]];

function StarMapDemo() {
  const [path, setPath] = useState("/star-map");
  return (
    <div className="relative flex h-112 w-full flex-col overflow-hidden">
      <StarMap
        systems={DEMO_SYSTEMS}
        lanes={DEMO_LANES}
        base="/star-map"
        path={path}
        go={(href) => !href.startsWith("#") && setPath(href)}
      />
    </div>
  );
}

// One session with Carrel: a machine, SSH, a public name and a snapshot.
const CLAUDE_CODE: ClaudeCodeStep[] = [
  { type: "user", text: "Start a small machine called sandbox" },
  {
    type: "tool",
    name: "carrel - machine_create (MCP)",
    args: 'name: "sandbox", size: "small"',
    result: "running: 2 vCPU, 4 GB, 20 GB",
  },
  {
    type: "assistant",
    text: ["sandbox is up, and your SSH key is on it.", "ssh sandbox.demo"],
  },
  { type: "user", text: "Install nginx on it" },
  {
    type: "tool",
    name: "Bash",
    args: 'ssh sandbox.demo "sudo apt install -y nginx"',
    result: ["Setting up nginx (1.26.3-3) ...", "nginx is active (running)"],
  },
  { type: "assistant", text: "nginx is serving on port 80." },
];

const SESSION: SessionTurn[] = [
  {
    prompt: "Start a small machine called sandbox",
    tool: {
      name: "carrel machine_create",
      input: 'name: "sandbox", size: "small"',
      output: "running: 2 vCPU, 4 GB, 20 GB",
    },
    reply: "sandbox is up, and your SSH key is on it.",
  },
  {
    prompt: "Install nginx on it",
    tool: {
      name: "Bash",
      input: 'ssh sandbox "sudo apt install -y nginx"',
      output: "nginx 1.26 is active (running)",
    },
    reply: "nginx is serving on port 80.",
  },
  {
    prompt: "Give it a public name",
    tool: {
      name: "carrel domain_create",
      input: 'machine: "sandbox", sub: "demo", target_port: 80',
      output: "https://demo.lab.example is ready",
    },
    reply: "It is live at https://demo.lab.example.",
  },
  {
    prompt: "Take a snapshot before I change anything",
    tool: {
      name: "carrel snapshot_create",
      input: 'machine: "sandbox", name: "before"',
      output: "before saved",
    },
    reply: "Saved. Ask me to roll back to it any time.",
  },
];

// The page canvas demo shows its list form; its links leave for dev.zyx.tw.
const DEMO_LINKS: CanvasLinks = {
  readHref: (block) => `#${block}`,
  targetHref: (target) =>
    target.kind === "page"
      ? `https://dev.zyx.tw/${target.page}`
      : target.kind === "path"
        ? `https://dev.zyx.tw${target.path}`
        : `#${target.id}`,
  resolveFrame: () => null,
};

function ComposerDemo() {
  const [text, setText] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [replying, setReplying] = useState(true);
  const [sent, setSent] = useState<string[]>([]);
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <MessageGroup>
        {sent.map((line, index) => (
          <Message key={index} align="end">
            <MessageContent>
              <Bubble>{line}</Bubble>
            </MessageContent>
          </Message>
        ))}
      </MessageGroup>
      <Composer
        onSubmit={(event) => {
          event.preventDefault();
          if (!text.trim()) return;
          setSent((lines) => [...lines, text.trim()]);
          setText("");
          setFiles([]);
          setReplying(false);
        }}
      >
        <ComposerTray>
          {replying && (
            <ReplyQuote author="Mira" onDismiss={() => setReplying(false)}>
              Can you send the slides before Friday?
            </ReplyQuote>
          )}
          {files.map((file) => (
            <Attachment key={file.name} state="idle">
              <AttachmentMedia>
                <FileTextIcon />
              </AttachmentMedia>
              <AttachmentContent>
                <AttachmentTitle>{file.name}</AttachmentTitle>
                <AttachmentDescription>
                  {Math.max(1, Math.round(file.size / 1024))} KB
                </AttachmentDescription>
              </AttachmentContent>
            </Attachment>
          ))}
        </ComposerTray>
        <ComposerAttach
          onFiles={(picked) => setFiles((list) => [...list, ...picked])}
        />
        <ComposerInput
          aria-label="Message"
          placeholder="Message"
          value={text}
          onChange={(event) => setText(event.target.value)}
        />
        <ComposerSend aria-label="Send" disabled={!text.trim()} />
      </Composer>
    </div>
  );
}

function ReactionDemo() {
  const [mine, setMine] = useState<string | null>("👍");
  const base: Record<string, number> = { "👍": 2, "🎉": 1, "👀": 3 };
  return (
    <Message className="max-w-md">
      <MessageContent>
        <Bubble>The build is green on every page.</Bubble>
      </MessageContent>
      <Reactions aria-label="Reactions">
        {Object.entries(base).map(([emoji, count]) => (
          <Reaction
            key={emoji}
            emoji={emoji}
            count={count + (mine === emoji ? 1 : 0)}
            pressed={mine === emoji}
            onClick={() => setMine(mine === emoji ? null : emoji)}
          />
        ))}
        <ReactionAdd />
      </Reactions>
    </Message>
  );
}

function ChoiceCardDemo() {
  const [picked, setPicked] = useState<string[]>([]);
  const options = [
    { label: "Tomorrow morning", description: "Before the lab meeting" },
    { label: "Friday" },
    { label: "Next week" },
  ];
  return (
    <div className="flex w-full max-w-md flex-col gap-6">
      <ChoiceCard>
        <ChoiceCardTitle>When should the report be ready?</ChoiceCardTitle>
        <ChoiceList>
          {options.map((option) => (
            <ChoiceOption key={option.label} {...option} />
          ))}
        </ChoiceList>
      </ChoiceCard>
      <ChoiceCard>
        <ChoiceCardTitle>Which files go in?</ChoiceCardTitle>
        <ChoiceList>
          {["notes.md", "figures/", "draft.pdf"].map((label) => (
            <ChoiceOption
              key={label}
              label={label}
              multiple
              pressed={picked.includes(label)}
              onClick={() =>
                setPicked((list) =>
                  list.includes(label)
                    ? list.filter((item) => item !== label)
                    : [...list, label]
                )
              }
            />
          ))}
        </ChoiceList>
        <ChoiceCardActions>
          <Button disabled={!picked.length}>Send</Button>
        </ChoiceCardActions>
      </ChoiceCard>
      <ChoiceCard>
        <ChoiceCardTitle>Run this command?</ChoiceCardTitle>
        <ChoiceCardDetail>npm test -- --watch=false</ChoiceCardDetail>
        <ChoiceList>
          <ChoiceOption label="Yes" />
          <ChoiceOption label="Yes, and don't ask again" />
          <ChoiceOption label="No" />
        </ChoiceList>
      </ChoiceCard>
    </div>
  );
}

function CodeInputDemo() {
  const [code, setCode] = useState("");
  return (
    <div className="flex w-full max-w-xs flex-col gap-3">
      <CodeInput
        aria-label="Login code"
        match={/[A-Z0-9]{4}-?[A-Z0-9]{4}/}
        value={code}
        onValueChange={setCode}
      />
      <Button disabled={!code}>Login</Button>
    </div>
  );
}

// An app mounts WindowProvider in its root layout with its viewers; the demo
// mounts its own. The picture opens from a descriptor, the page from a plain
// Window; both stay open together, overlap and come to the front.
const WINDOW_VIEWERS = { image: ImageViewer, web: WebViewer };

const WINDOW_SHOT = {
  kind: "image",
  title: "Glyph Chart",
  link: { label: "Source", href: "/glyph-chart" },
  props: {
    src: "/images/window-glyph-chart.jpg",
    alt: "Glyph charts: a braille load chart, spending columns and disk meters",
  },
};

function WindowDemo() {
  const [skin, setSkin] = useState<WindowSkin>("plain");
  const [trail, setTrail] = useState(false);
  return (
    <WindowProvider viewers={WINDOW_VIEWERS} skin={skin}>
      <div className="flex flex-col items-center gap-6">
        <div className="flex flex-wrap items-center justify-center gap-6">
          <Tabs
            value={skin}
            onValueChange={(value) => setSkin(value as WindowSkin)}
          >
            <TabsList aria-label="Skin">
              <TabsTrigger value="plain">Plain</TabsTrigger>
              <TabsTrigger value="xp">XP</TabsTrigger>
              <TabsTrigger value="aqua">Aqua</TabsTrigger>
            </TabsList>
          </Tabs>
          <Label>
            <Switch
              checked={trail}
              onCheckedChange={setTrail}
              disabled={skin !== "xp"}
            />
            Trail
          </Label>
        </div>
        <WindowLinks trail={skin === "xp" && trail} />
      </div>
    </WindowProvider>
  );
}

function WindowLinks({ trail }: { trail: boolean }) {
  const windows = useWindows();
  return (
    <div className="flex gap-6">
      <button
        type="button"
        aria-haspopup="dialog"
        className="terminal-link"
        onClick={(event) =>
          windows.open({ ...WINDOW_SHOT, trail }, event.currentTarget)
        }
      >
        {WINDOW_SHOT.title}
      </button>
      <Window>
        <WindowTrigger className="terminal-link">Pages</WindowTrigger>
        <WindowContent
          title="Pages"
          trail={trail}
          link={{ label: "Open", href: "/button" }}
        >
          <PagesViewer />
        </WindowContent>
      </Window>
    </div>
  );
}

// A viewer with controls at its bottom: the skin draws them.
const PAGES = [
  { src: "/button", title: "The Button page" },
  { src: "/badge", title: "The Badge page" },
];

function PagesViewer() {
  const [at, setAt] = useState(0);
  const page = PAGES[at]!;
  return (
    <div className="flex flex-col">
      <WebViewer src={page.src} title={page.title} />
      <WindowFooter>
        {PAGES.map((item, index) => (
          <WindowAction
            key={item.src}
            aria-label={item.title}
            aria-current={index === at ? "page" : undefined}
            onClick={() => setAt(index)}
          >
            {index + 1}
          </WindowAction>
        ))}
        <WindowAction href={page.src} className="ml-auto">
          Open
        </WindowAction>
      </WindowFooter>
    </div>
  );
}

function ScreensaverDemo() {
  const [on, setOn] = useState(false);
  const [here, setHere] = useState(false);
  const mark = useRef<HTMLSpanElement>(null);
  useScreensaver(mark, { idle: 120, active: here, onActiveChange: setHere });
  return (
    <div className="flex flex-col items-center gap-6">
      <span
        ref={mark}
        className="font-heading text-display font-medium select-none"
      >
        zyx
      </span>
      <div className="flex gap-3" data-screensaver-hide>
        <Button variant="outline" onClick={() => setOn(true)}>
          Start
        </Button>
        <Button variant="outline" onClick={() => setHere(true)}>
          In place
        </Button>
      </div>
      <Screensaver idle={120} active={on} onActiveChange={setOn}>
        <span className="font-heading text-display font-medium">zyx</span>
      </Screensaver>
    </div>
  );
}

const DEMOS: Record<string, React.ReactNode> = {
  "claude-code": (
    <div className="flex w-full flex-col gap-8">
      <ClaudeCode steps={CLAUDE_CODE} label="claude" className="w-full" />
      <ClaudeCode
        steps={CLAUDE_CODE}
        skin="terminal"
        scroll
        className="h-96 w-full"
      />
    </div>
  ),
  "agent-session": (
    <AgentSession turns={SESSION} label="claude" className="w-full" />
  ),
  button: (
    <div className="flex flex-wrap justify-center gap-3">
      <Button>Default</Button>
      <Button variant="outline">Outline</Button>
      <Button variant="ghost">Ghost</Button>
      <Button variant="destructive">Delete</Button>
      <Button size="icon" variant="outline" aria-label="Add">
        <PlusIcon />
      </Button>
    </div>
  ),
  badge: (
    <div className="flex flex-wrap justify-center gap-2">
      <Badge>Default</Badge>
      <Badge variant="muted">Muted</Badge>
      <Badge variant="outline">Outline</Badge>
      <Badge variant="destructive">Failed</Badge>
    </div>
  ),
  input: (
    <div className="flex w-full max-w-md gap-3">
      <Input placeholder="you@example.com" type="email" />
      <Button>Subscribe</Button>
    </div>
  ),
  "input-group": (
    <InputGroup className="w-full max-w-md">
      <InputGroupAddon>
        <SearchIcon />
      </InputGroupAddon>
      <InputGroupInput placeholder="Search" />
      <InputGroupAddon align="inline-end">
        <InputGroupButton aria-label="Send">
          <SendIcon />
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  ),
  label: (
    <div className="flex w-full max-w-md flex-col gap-2">
      <Label htmlFor="demo-name">Name</Label>
      <Input id="demo-name" placeholder="Loki" />
    </div>
  ),
  textarea: <Textarea className="w-full max-w-md" placeholder="Write a note" />,
  select: (
    <Select
      items={[
        { value: "app", label: "App" },
        { value: "infrastructure", label: "Infrastructure" },
      ]}
    >
      <SelectTrigger className="w-60">
        <SelectValue placeholder="Pick a kind" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="app">App</SelectItem>
        <SelectItem value="infrastructure">Infrastructure</SelectItem>
      </SelectContent>
    </Select>
  ),
  combobox: <ComboboxDemo />,
  command: (
    <Command className="w-full max-w-md">
      <CommandInput placeholder="Search projects" />
      <CommandList>
        <CommandGroup>
          {PROJECTS.slice(0, 3).map((project) => (
            <CommandItem key={project}>{project}</CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </Command>
  ),
  checkbox: (
    <Label>
      <Checkbox defaultChecked />
      Email me when it ships
    </Label>
  ),
  switch: (
    <Label>
      <Switch defaultChecked />
      Dark corners
    </Label>
  ),
  slider: <Slider className="w-full max-w-md" defaultValue={[40]} />,
  toggle: <Toggle aria-label="Pin">Pin</Toggle>,
  calendar: <CalendarDemo />,
  dialog: (
    <Dialog>
      <DialogTrigger render={<Button variant="outline" />}>
        Rename
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Rename project</DialogTitle>
          <DialogDescription>The name shows on its card.</DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-2">
          <Label htmlFor="dialog-name">Name</Label>
          <Input id="dialog-name" defaultValue="Plump" />
        </div>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>
            Cancel
          </DialogClose>
          <Button>Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
  "alert-dialog": (
    <AlertDialog>
      <AlertDialogTrigger render={<Button variant="destructive" />}>
        Delete
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this project?</AlertDialogTitle>
          <AlertDialogDescription>
            Its page and files go away for good.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction variant="destructive">Delete</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  ),
  sheet: (
    <Sheet>
      <SheetTrigger render={<Button variant="outline" />}>Details</SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Plump</SheetTitle>
          <SheetDescription>Turn an SVG into a 3D object.</SheetDescription>
        </SheetHeader>
      </SheetContent>
    </Sheet>
  ),
  window: <WindowDemo />,
  popover: (
    <Popover>
      <PopoverTrigger render={<Button variant="outline" />}>
        Share
      </PopoverTrigger>
      <PopoverContent className="p-6">
        Anyone with the link can view it.
      </PopoverContent>
    </Popover>
  ),
  "context-menu": (
    <ContextMenu>
      <ContextMenuTrigger
        tabIndex={0}
        className="flex h-40 w-full max-w-md items-center justify-center rounded-control bg-muted text-muted-foreground"
      >
        Files
      </ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuItem>New folder</ContextMenuItem>
        <ContextMenuItem>Upload</ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem>Refresh</ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  ),
  "dropdown-menu": (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="outline" />}>
        Actions
        <ChevronsUpDownIcon />
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuGroup>
          <DropdownMenuLabel>Project</DropdownMenuLabel>
          <DropdownMenuItem>Rename</DropdownMenuItem>
          <DropdownMenuItem>Duplicate</DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem>Archive</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  ),
  tooltip: (
    <Tooltip>
      <TooltipTrigger render={<Button variant="outline" />}>
        Hover
      </TooltipTrigger>
      <TooltipContent>Opens at once</TooltipContent>
    </Tooltip>
  ),
  tabs: (
    <Tabs defaultValue="overview" className="w-full max-w-md">
      <TabsList>
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="files">Files</TabsTrigger>
      </TabsList>
      <TabsContent value="overview" className="text-muted-foreground">
        What the project does.
      </TabsContent>
      <TabsContent value="files" className="text-muted-foreground">
        Every file it ships.
      </TabsContent>
    </Tabs>
  ),
  collapsible: (
    <Collapsible className="w-full max-w-md">
      <CollapsibleTrigger render={<Button variant="ghost" />}>
        Show the details
        <ChevronsUpDownIcon />
      </CollapsibleTrigger>
      <CollapsibleContent className="pt-3 text-muted-foreground">
        Built on Base UI, styled with the tokens only.
      </CollapsibleContent>
    </Collapsible>
  ),
  separator: (
    <div className="flex w-full max-w-md flex-col gap-3">
      <p>Above</p>
      <Separator />
      <p>Below</p>
    </div>
  ),
  table: (
    <Table className="w-full">
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Kind</TableHead>
          <TableHead className="text-right">Updated</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {ROWS.map((row) => (
          <TableRow key={row.name}>
            <TableCell>{row.name}</TableCell>
            <TableCell className="text-muted-foreground">{row.kind}</TableCell>
            <TableCell className="text-right tabular-nums">
              {row.updated}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  ),
  avatar: (
    <div className="flex gap-3">
      <Avatar>
        <AvatarFallback>LK</AvatarFallback>
      </Avatar>
      <Avatar>
        <AvatarFallback>ZY</AvatarFallback>
      </Avatar>
    </div>
  ),
  skeleton: (
    <div className="flex w-full max-w-md flex-col gap-2">
      <Skeleton className="h-6 w-1/2" />
      <Skeleton className="h-10 w-full" />
    </div>
  ),
  spinner: (
    <div className="flex items-center gap-3 text-muted-foreground">
      <Spinner />
      Saving
    </div>
  ),
  progress: <ProgressDemo />,
  screensaver: <ScreensaverDemo />,
  sonner: (
    <div className="flex flex-wrap justify-center gap-3">
      <Button
        variant="outline"
        onClick={() =>
          toast("Project saved", {
            description: "Every change is on the page.",
          })
        }
      >
        Show a toast
      </Button>
      <Button
        variant="outline"
        onClick={() =>
          notify({
            title: "New visitor",
            body: "Someone else is on this page.",
            icon: <UserIcon className="size-4" />,
          })
        }
      >
        Notify
      </Button>
      <Button
        variant="outline"
        onClick={() =>
          notify({
            title: "New visitor",
            body: "Someone else is on this page.",
            icon: <UserIcon className="size-4" />,
            skin: "xp",
          })
        }
      >
        Notify XP
      </Button>
    </div>
  ),
  chart: (
    <ChartContainer
      config={{
        count: { label: "This year", color: "primary" },
        last: { label: "Last year", color: "muted" },
      }}
      className="h-60 w-full"
    >
      <BarChart accessibilityLayer data={VISITS}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="month" tickLine={false} axisLine={false} />
        <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
        <ChartLegend content={<ChartLegendContent />} />
        <Bar dataKey="count" fill="var(--color-count)" />
        <Bar dataKey="last" fill="var(--color-last)" />
      </BarChart>
    </ChartContainer>
  ),
  frame: (
    <Frame label="ALPHA" detail="14K/s" className="w-full max-w-md">
      CPU 27 MEM 45 DSK 2 TMP 42
    </Frame>
  ),
  resizable: (
    <ResizablePanelGroup orientation="horizontal" className="min-h-40 w-full">
      <ResizablePanel defaultSize="50%">
        <div className="flex h-full items-center justify-center">Source</div>
      </ResizablePanel>
      <ResizableHandle withHandle />
      <ResizablePanel defaultSize="50%">
        <div className="flex h-full items-center justify-center">Preview</div>
      </ResizablePanel>
    </ResizablePanelGroup>
  ),
  message: (
    <MessageGroup className="w-full max-w-md">
      <Message align="end">
        <MessageContent>
          <Bubble>What does Plump do?</Bubble>
        </MessageContent>
      </Message>
      <Message>
        <MessageContent>
          <Bubble variant="ghost">
            It turns an SVG into a 3D object you can light and export.
          </Bubble>
        </MessageContent>
        <MessageFooter>Assistant</MessageFooter>
      </Message>
    </MessageGroup>
  ),
  composer: <ComposerDemo />,
  "choice-card": <ChoiceCardDemo />,
  reaction: <ReactionDemo />,
  "reply-quote": (
    <MessageGroup className="w-full max-w-md">
      <Message align="end">
        <MessageContent>
          <Bubble className="flex flex-col gap-2">
            <ReplyQuote author="Mira">
              Can you send the slides before Friday?
            </ReplyQuote>
            Sent them this morning.
          </Bubble>
        </MessageContent>
      </Message>
    </MessageGroup>
  ),
  "code-input": <CodeInputDemo />,
  banner: (
    <Banner className="max-w-md">
      <BannerText>Get a notification for each reply?</BannerText>
      <BannerActions>
        <Button>Turn on</Button>
        <Button variant="ghost">Not now</Button>
      </BannerActions>
    </Banner>
  ),
  bubble: (
    <div className="flex w-full max-w-md flex-col gap-3">
      <Bubble>A person&apos;s message sits in a muted bubble.</Bubble>
      <Bubble variant="ghost">A reply reads as plain page text.</Bubble>
    </div>
  ),
  attachment: (
    <div className="flex flex-wrap justify-center gap-3">
      <Attachment>
        <AttachmentMedia>
          <FileTextIcon />
        </AttachmentMedia>
        <AttachmentContent>
          <AttachmentTitle>brief.pdf</AttachmentTitle>
          <AttachmentDescription>240 KB</AttachmentDescription>
        </AttachmentContent>
      </Attachment>
      <Attachment state="uploading">
        <AttachmentMedia>
          <FileTextIcon />
        </AttachmentMedia>
        <AttachmentContent>
          <AttachmentTitle>scene.json</AttachmentTitle>
          <AttachmentDescription>Uploading</AttachmentDescription>
        </AttachmentContent>
      </Attachment>
    </div>
  ),
  "scramble-text": <ScrambleDemo />,
  "mask-reveal": <MaskRevealDemo />,
  "confirm-dialog": (
    <div className="flex items-center justify-center gap-3">
      <ConfirmDialog
        trigger={
          <Button variant="ghost" size="icon" aria-label="Delete">
            <Trash2Icon />
          </Button>
        }
        title="Delete this project?"
        confirmLabel="Delete"
        onConfirm={wait}
      />
      <ConfirmDialog
        trigger={<Button variant="outline">Archive</Button>}
        title="Archive this project?"
        confirmLabel="Archive"
        variant="default"
        onConfirm={wait}
      />
      <ConfirmDialog
        trigger={<Button variant="outline">刪除</Button>}
        title="刪除這筆紀錄？"
        confirmLabel="刪除"
        cancelLabel="取消"
        onConfirm={wait}
      />
    </div>
  ),
  "empty-state": <EmptyStateDemo />,
  "error-state": <ErrorStateDemo />,
  stat: (
    <StatList className="max-w-md">
      <Stat label="Balance" value="NT$ 12,480" />
      <Stat label="Receipts this month" value="23" />
      <Stat label="Storage" value="786 MB">
        <Progress value={79} aria-label="Storage" className="w-20" />
      </Stat>
    </StatList>
  ),
  "status-dot": (
    <StatList className="max-w-md">
      <Stat label="api" value="Running">
        <StatusDot level="low" label="Running" />
      </Stat>
      <Stat label="worker" value="Slow">
        <StatusDot level="mid" label="Slow" />
      </Stat>
      <Stat label="mail" value="Failing">
        <StatusDot level="high" label="Failing" />
      </Stat>
      <Stat label="backup" value="Stopped">
        <StatusDot label="Stopped" />
      </Stat>
    </StatList>
  ),
  "copy-button": (
    <div className="flex w-full max-w-md items-center gap-3">
      <code className="min-w-0 flex-1 truncate rounded-control bg-muted px-3 py-2 text-caption">
        bunx shadcn@latest add @zyx/copy-button
      </code>
      <CopyButton value="bunx shadcn@latest add @zyx/copy-button" />
      <CopyButton
        size="default"
        variant="outline"
        label="複製 API key"
        copiedLabel="已複製"
        icon={<KeyRoundIcon />}
        value="sk-demo"
      >
        API key
      </CopyButton>
    </div>
  ),
  "section-title": <SectionTitle title="Components" />,
  "sign-in-button": (
    <div className="flex flex-col items-center gap-3">
      <SignInButton provider="zyx" />
      <SignInButton provider="apple" />
      <SignInButton provider="google" />
    </div>
  ),
  tv: (
    <div>
      <TvStatic />
      <Button
        variant="outline"
        onClick={() => document.dispatchEvent(new Event(LEAVE_EVENT))}
      >
        Change channel
      </Button>
    </div>
  ),
  ascii: <AsciiDemo />,
  "glyph-chart": <GlyphChartDemo />,
  "star-field": (
    <div className="relative h-40 w-full">
      <StarField className="absolute inset-0 z-0" />
    </div>
  ),
  "figure-diagram": (
    <DiagramFigure
      diagram={{
        kind: "diagram",
        alt: "A laptop sends commands to a build machine.",
        wide: [
          "┌──────────┐   ssh   ┌─────────┐",
          "│  laptop  │ ──────▶ │  build  │",
          "└──────────┘         └─────────┘",
        ],
        steps: [
          { label: "Edit", lit: ["laptop"], text: "Edits stay on the laptop." },
          {
            label: "Run",
            lit: ["build"],
            text: "Builds and tests run remotely.",
          },
        ],
      }}
    />
  ),
  "figure-lesson": (
    <LessonFigure
      lesson={{
        kind: "lesson",
        ask: "Where should the build run?",
        states: [
          {
            label: "Laptop",
            blocks: [
              { title: "Runs on", rows: [{ text: "the laptop", tone: "dim" }] },
            ],
            text: "Closing the lid stops it.",
          },
          {
            label: "Build machine",
            blocks: [
              {
                title: "Runs on",
                rows: [{ text: "a remote VM", tone: "mark" }],
              },
            ],
            text: "The laptop stays free.",
          },
        ],
      }}
    />
  ),
  "figure-quiz": (
    <QuizFigure
      quiz={{
        kind: "quiz",
        ask: "Does each command keep the last one's directory?",
        options: ["Yes", "No"],
        items: [
          {
            text: 'ssh build "cd app"; ssh build "make"',
            answer: 1,
            why: "Each ssh call opens a new shell.",
          },
        ],
      }}
    />
  ),
  "figure-trace": (
    <TraceFigure
      trace={{
        kind: "trace",
        alt: "A model calls a tool and reads the result.",
        events: [
          { from: "USER", lines: ["List the VMs."], text: "The request." },
          {
            from: "MODEL",
            lines: ['{"tool": "list_guests"}'],
            text: "The model asks for a tool.",
          },
          {
            from: "TOOL",
            lines: ["sandbox, golem"],
            text: "The result goes back to the model.",
          },
        ],
      }}
    />
  ),
  "figure-dial": (
    <DialFigure
      dial={{
        kind: "dial",
        ask: "Files read",
        scale: 20,
        stops: [
          {
            label: "1",
            bars: [
              { label: "context", cells: 4 },
              { label: "rules", cells: 2, tone: "quiet" },
            ],
            text: "A small task.",
          },
          {
            label: "10",
            bars: [
              { label: "context", cells: 16, tone: "mark" },
              { label: "rules", cells: 2, tone: "quiet" },
            ],
            text: "The rules stay the same size.",
          },
        ],
      }}
    />
  ),
  scrolly: (
    <Scrolly
      figure={{
        kind: "trace",
        alt: "A model calls a tool and reads the result.",
        events: [
          { from: "USER", lines: ["List the VMs."], text: "The request." },
          {
            from: "MODEL",
            lines: ['{"tool": "list_guests"}'],
            text: "The model asks for a tool.",
          },
          {
            from: "TOOL",
            lines: ["sandbox, golem"],
            text: "The result goes back to the model.",
          },
        ],
      }}
    />
  ),
  "star-map": <StarMapDemo />,
  "note-map": (
    <NoteMap system={DEMO_SYSTEMS[0]!} current="loop" systemHref="#basics" />
  ),
  hero: <Hero title={<HeroTitle text="Devices" />} subtitle="devices 6" />,
  "page-blocks": <PageBlocks blocks={replyTree.blocks} />,
  "page-canvas": <PageCanvas page={edgesTree} links={DEMO_LINKS} mode="list" />,
  rows: (
    <Rows
      rows={[
        { label: "System", value: "Proxmox VE" },
        { label: "Memory", value: "64 GB" },
        {
          label: "Repo",
          value: "zyx1121/www.zyx.tw",
          href: "https://github.com/zyx1121/www.zyx.tw",
        },
      ]}
    />
  ),
  shell: (
    <div>
      <ShellCommand>ls /</ShellCommand>
      <ShellCommand>
        <Cursor />
      </ShellCommand>
    </div>
  ),
  "status-page": (
    <StatusPage
      title="Something went wrong"
      command="git push"
      action={
        <Button className="self-start" onClick={() => window.location.reload()}>
          Retry
        </Button>
      }
    />
  ),
  toolbar: (
    <Toolbar>
      <Button variant="ghost">Undo</Button>
      <Button variant="ghost">Redo</Button>
      <Button>Export</Button>
    </Toolbar>
  ),
};

export function Demo({ name }: { name: string }) {
  return DEMOS[name] ?? null;
}

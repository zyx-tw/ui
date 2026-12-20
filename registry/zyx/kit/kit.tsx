/**
 * The kit: ui.zyx.tw's components for a page written as one HTML file, such
 * as an interactive page stored on dev.zyx.tw. It is built from the registry
 * sources (public/kit/v1.js, with its stylesheet public/kit/v1.css), so the
 * page uses the same components, tokens and type as every zyx.tw app.
 *
 *   <link rel="stylesheet" href="https://ui.zyx.tw/kit/v1.css" />
 *   <script src="https://ui.zyx.tw/kit/v1.js"></script>
 *   <script>
 *     const { html, mount, useState, ui } = Zyx
 *     function App() { ... return html`<${ui.Page} title="Seats">...</${ui.Page}>` }
 *     mount(html`<${App} />`)
 *   </script>
 *
 * README.md beside this file has the rules and a starter page.
 */
import * as React from "react";
import { createRoot } from "react-dom/client";
import htm from "htm";

import { cn } from "../lib/utils";
import { column, enterRow, page } from "../lib/layout";
import { SectionTitle } from "../components/section-title";
import { Badge } from "../components/ui/badge";
import { Banner, BannerActions, BannerText } from "../components/ui/banner";
import { Bubble } from "../components/ui/bubble";
import {
  ChoiceCard,
  ChoiceCardActions,
  ChoiceCardDetail,
  ChoiceCardTitle,
  ChoiceList,
  ChoiceOption,
  ChoiceQuestion,
} from "../components/ui/choice-card";
import { CodeInput } from "../components/ui/code-input";
import {
  Composer,
  ComposerAttach,
  ComposerInput,
  ComposerSend,
  ComposerTray,
} from "../components/ui/composer";
import { Reaction, ReactionAdd, Reactions } from "../components/ui/reaction";
import { ReplyQuote } from "../components/ui/reply-quote";
import { Input } from "../components/ui/input";
import {
  Message,
  MessageContent,
  MessageFooter,
  MessageGroup,
} from "../components/ui/message";
import { Button } from "../components/ui/button";
import { CopyButton } from "../components/ui/copy-button";
import { Stat, StatList } from "../components/ui/stat";
import { StatusDot } from "../components/ui/status-dot";
import { ClaudeCode } from "../components/claude-code";
import { EmptyState } from "../components/empty-state";
import { ErrorState } from "../components/error-state";
import { Frame } from "../components/ui/frame";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import { Separator } from "../components/ui/separator";
import { Skeleton } from "../components/ui/skeleton";
import { Spinner } from "../components/ui/spinner";
import { Switch } from "../components/ui/switch";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../components/ui/table";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../components/ui/tabs";
import { Toggle } from "../components/ui/toggle";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../components/ui/tooltip";

/** JSX without a build step: html`<${Button}>Save</${Button}>`. */
const html = htm.bind(React.createElement);

/**
 * The page's frame: one centered column, the title at the top, the page's
 * entrance. The corners are the host's (dev.zyx.tw draws them over the page).
 */
function Page({
  title,
  subtitle,
  children,
  className,
}: {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <main className={cn(column, page, className)}>
      <h1
        className={cn("text-headline font-medium tracking-tight", enterRow(1))}
      >
        {title}
      </h1>
      {subtitle && (
        <p className={cn("mt-3 text-muted-foreground", enterRow(2))}>
          {subtitle}
        </p>
      )}
      <div className={cn("mt-20", enterRow(3))}>{children}</div>
    </main>
  );
}

const roots = new WeakMap<Element, ReturnType<typeof createRoot>>();

/**
 * Renders `node` into #app (made when missing), inside the tooltip provider.
 * Called again with the same element, it updates what is there, so a page
 * can redraw from its own state.
 */
function mount(node: React.ReactNode, into?: Element | null) {
  let root = into ?? document.getElementById("app");
  if (!root) {
    root = document.createElement("div");
    root.id = "app";
    document.body.append(root);
  }
  let reactRoot = roots.get(root);
  if (!reactRoot) {
    reactRoot = createRoot(root);
    roots.set(root, reactRoot);
  }
  reactRoot.render(<TooltipProvider>{node}</TooltipProvider>);
}

const ui = {
  Page,
  SectionTitle,
  Badge,
  Banner,
  BannerActions,
  BannerText,
  Bubble,
  ChoiceCard,
  ChoiceCardActions,
  ChoiceCardDetail,
  ChoiceCardTitle,
  ChoiceList,
  ChoiceOption,
  ChoiceQuestion,
  CodeInput,
  Composer,
  ComposerAttach,
  ComposerInput,
  ComposerSend,
  ComposerTray,
  Input,
  Message,
  MessageContent,
  MessageFooter,
  MessageGroup,
  Reaction,
  ReactionAdd,
  Reactions,
  ReplyQuote,
  Button,
  CopyButton,
  ClaudeCode,
  EmptyState,
  ErrorState,
  Frame,
  Stat,
  StatList,
  StatusDot,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
  Separator,
  Skeleton,
  Spinner,
  Switch,
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Toggle,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
};

const Zyx = {
  version: 1,
  React,
  html,
  mount,
  cn,
  ui,
  useState: React.useState,
  useEffect: React.useEffect,
  useMemo: React.useMemo,
  useRef: React.useRef,
  useCallback: React.useCallback,
};

declare global {
  interface Window {
    Zyx: typeof Zyx;
  }
}

window.Zyx = Zyx;

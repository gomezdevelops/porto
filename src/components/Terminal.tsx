"use client";

import { useEffect, useRef, useState } from "react";
import { scrollToTarget } from "@/lib/smoothScroll";
import { emit } from "@/lib/bus";
import { GIT_LOG, TERMINAL_COMMANDS } from "@/lib/data";
import { useReveal } from "@/lib/useReveal";

interface Line {
  id: number;
  html: string;
  cls?: string;
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

const PROMPT_HTML =
  '<span class="term-prompt-user">guest</span>' +
  '<span class="term-prompt-at">@</span>' +
  '<span class="term-prompt-host">abin-gomez</span>' +
  '<span class="term-prompt-path">&nbsp;~/portfolio</span>' +
  '<span class="term-prompt-sym">$</span>';

const ASCII_WHO = `
 ██████╗  ██████╗ ███╗   ███╗███████╗███████╗
██╔════╝ ██╔═══██╗████╗ ████║██╔════╝╚══███╔╝
██║  ███╗██║   ██║██╔████╔██║█████╗    ███╔╝
██║   ██║██║   ██║██║╚██╔╝██║██╔══╝   ███╔╝
╚██████╔╝╚██████╔╝██║ ╚═╝ ██║███████╗███████╗
 ╚═════╝  ╚═════╝ ╚═╝     ╚═╝╚══════╝╚══════╝

Full-stack developer. Ships things. Occasionally builds games.`;

const NEOFETCH_ART = `
   .--.
  |o_o |
  |:_/ |
 //   \\ \\
(|     | )
/'\\_   _/\`\\
\\___)=(___/`;

const COMMAND_LIST = [...TERMINAL_COMMANDS.map((c) => c.name).filter((n) => n !== "git log"), "git log"];

export default function Terminal() {
  const [lines, setLines] = useState<Line[]>([]);
  const [booted, setBooted] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const bodyRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const idRef = useRef(0);
  const historyRef = useRef<string[]>([]);
  const historyIndexRef = useRef(-1);
  const headRef = useReveal<HTMLDivElement>();
  const wrapRef = useReveal<HTMLDivElement>();

  const print = (html: string, cls?: string) => {
    idRef.current += 1;
    const id = idRef.current;
    setLines((prev) => [...prev, { id, html, cls }]);
  };

  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
  }, [lines]);

  useEffect(() => {
    let cancelled = false;
    const bootLines = [
      "Booting guest@abin-gomez \u2026",
      'Loading shell environment ................ <span class="ok-tag">done</span>',
      'Mounting /projects, /skills, /contact ..... <span class="ok-tag">done</span>',
      'Establishing uplink to api.github.com ..... <span class="ok-tag">ready</span>',
    ];
    (async () => {
      for (const line of bootLines) {
        if (cancelled) return;
        print(line, "boot");
        await new Promise((r) => setTimeout(r, 140));
      }
      await new Promise((r) => setTimeout(r, 150));
      print("&nbsp;");
      print("Welcome to Gomez's portfolio shell. Type <span style=\"color:var(--lime)\">help</span> to see what's in here.");
      print("&nbsp;");
      if (!cancelled) setBooted(true);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (booted) inputRef.current?.focus({ preventScroll: true });
  }, [booted]);

  const runGitLog = () => {
    let out = "";
    GIT_LOG.forEach((c) => {
      out += `<span style="color:#daa520">commit ${c.hash}</span>\n`;
      out += `Author: Abin Gomez &lt;gomezdevelops@gmail.com&gt;\n`;
      out += `\n    ${escapeHtml(c.msg)}\n\n`;
    });
    print(out.trim());
  };

  const runNeofetch = () => {
    const art = NEOFETCH_ART.split("\n");
    const info = [
      '<span style="color:var(--lime)">guest</span>@<span style="color:#79c0ff">abin-gomez</span>',
      "-------------------",
      '<span style="color:var(--lime)">OS</span>: PortfolioOS (client-side)',
      '<span style="color:var(--lime)">Host</span>: gomezdevelops.dev',
      '<span style="color:var(--lime)">Kernel</span>: Next.js 15 \u00b7 React 19 \u00b7 TypeScript',
      '<span style="color:var(--lime)">Shell</span>: zsh (simulated)',
      '<span style="color:var(--lime)">Stack</span>: React, Node, Express, MongoDB',
      '<span style="color:var(--lime)">GPU</span>: raw WebGL, hand-written GLSL',
      '<span style="color:var(--lime)">Uptime</span>: 2+ years shipping',
      '<span style="color:var(--lime)">CPU</span>: Coffee-fueled (100% load)',
      '<span style="color:var(--lime)">Memory</span>: 4 shipped projects, 50+ live Discord servers',
    ];
    const rows = Math.max(art.length, info.length);
    let out = "";
    for (let i = 0; i < rows; i++) {
      const a = (art[i] || "").padEnd(12, " ");
      out += `<span style="color:var(--coral)">${escapeHtml(a)}</span>  ${info[i] || ""}\n`;
    }
    print(out.trim());
  };

  const runGithub = async () => {
    print("fetching live data from api.github.com \u2026");
    try {
      const res = await fetch("https://api.github.com/users/gomezdevelops");
      if (!res.ok) throw new Error("bad response");
      const d = await res.json();
      print(
        [
          `user        ${d.login}`,
          `name        ${d.name || "-"}`,
          `public repos ${d.public_repos}`,
          `followers   ${d.followers}`,
          `following   ${d.following}`,
          `profile     ${d.html_url}`,
        ].join("\n"),
        "ok",
      );
    } catch {
      print("could not reach GitHub API from here - try github.com/gomezdevelops directly.", "err");
    }
  };

  const runHelp = () => {
    print(
      [
        "available commands:",
        '  <span style="color:var(--lime)">about</span>        - who is Abin, in one paragraph',
        '  <span style="color:var(--lime)">skills</span>       - the stack, ranked honestly',
        '  <span style="color:var(--lime)">projects</span>     - jump to selected work',
        '  <span style="color:var(--lime)">github</span>       - pull my live GitHub stats',
        '  <span style="color:var(--lime)">neofetch</span>     - system info, dev-style',
        '  <span style="color:var(--lime)">git log</span>      - how this site actually got built',
        '  <span style="color:var(--lime)">snake</span>        - yes, really. play a game.',
        '  <span style="color:var(--lime)">contact</span>      - jump to the contact section',
        '  <span style="color:var(--lime)">whoami</span>       - ascii business card',
        '  <span style="color:var(--lime)">sudo hire-me</span> - for recruiters with good taste',
        '  <span style="color:var(--lime)">matrix</span>       - you know what this does',
        '  <span style="color:var(--lime)">clear</span>        - clear the screen',
      ].join("\n"),
    );
  };

  const runCommand = (raw: string) => {
    const cmd = raw.trim();
    idRef.current += 1;
    const echoId = idRef.current;
    setLines((prev) => [...prev, { id: echoId, html: `${PROMPT_HTML} <span style="color:#e7e4d2;">${escapeHtml(cmd)}</span>`, cls: "cmd" }]);
    if (!cmd) return;
    historyRef.current.push(cmd);
    historyIndexRef.current = historyRef.current.length;

    if (cmd.toLowerCase() === "sudo hire-me") {
      print("[sudo] password for guest: ********", "ok");
      print("permission granted. contract incoming - see the contact section below.", "ok");
      emit("launch-confetti");
      scrollToTarget("#contact", -20, 1.4);
      return;
    }
    if (cmd.toLowerCase() === "git log" || cmd.toLowerCase() === "git") {
      runGitLog();
      return;
    }
    const key = cmd.toLowerCase().split(" ")[0];
    switch (key) {
      case "help":
        runHelp();
        break;
      case "about":
        print(
          "2+ years turning ideas into shipped, production full-stack apps - React, Node, Express, MongoDB - with side quests in Unity game dev and Discord bots used by real communities.",
        );
        break;
      case "skills":
        print(
          [
            "JavaScript/TypeScript \u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588 95%",
            "React / Next.js       \u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2591 90%",
            "Node.js / Express     \u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2591 90%",
            "MongoDB / Postgres    \u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2591\u2591 82%",
            "Unity / C#            \u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2591\u2591\u2591 70%",
            "Coffee consumption    \u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588 100%",
          ].join("\n"),
        );
        break;
      case "whoami":
        print(ASCII_WHO);
        break;
      case "neofetch":
        runNeofetch();
        break;
      case "projects":
        print("opening projects\u2026", "ok");
        scrollToTarget("#projects", -20, 1.2);
        break;
      case "playground":
        print("opening playground\u2026", "ok");
        scrollToTarget("#playground", -20, 1.2);
        break;
      case "contact":
        print("opening contact\u2026", "ok");
        scrollToTarget("#contact", -20, 1.2);
        break;
      case "clear":
        setLines([]);
        break;
      case "matrix":
        emit("toggle-matrix");
        print("wake up, neo.", "ok");
        break;
      case "ls":
        print("projects.txt  skills.json  contact.sh  coffee.exe");
        break;
      case "snake":
        print("launching snake.exe \u2026", "ok");
        emit("open-snake");
        break;
      case "github":
        runGithub();
        break;
      default:
        print(`zsh: command not found: ${escapeHtml(cmd)} - type "help"`, "err");
    }
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      const val = inputValue;
      setInputValue("");
      runCommand(val);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (historyRef.current.length) {
        historyIndexRef.current = Math.max(0, historyIndexRef.current - 1);
        setInputValue(historyRef.current[historyIndexRef.current] || "");
      }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (historyRef.current.length) {
        historyIndexRef.current = Math.min(historyRef.current.length, historyIndexRef.current + 1);
        setInputValue(historyRef.current[historyIndexRef.current] || "");
      }
    } else if (e.key === "Tab") {
      e.preventDefault();
      const val = inputValue.toLowerCase();
      if (!val) return;
      const matches = COMMAND_LIST.filter((c) => c.startsWith(val));
      if (matches.length === 1) {
        setInputValue(matches[0]);
      } else if (matches.length > 1) {
        idRef.current += 1;
        const echoId = idRef.current;
        setLines((prev) => [
          ...prev,
          { id: echoId, html: `${PROMPT_HTML} <span style="color:#e7e4d2;">${escapeHtml(inputValue)}</span>`, cls: "cmd" },
        ]);
        print(matches.join("    "), "dim");
      }
    }
  };

  return (
    <section className="section-pad" id="terminal" style={{ paddingTop: 0 }}>
      <div className="dev-comment">
        {'// terminal input is a real <input>, not a fake typing animation - command parser is a plain dispatch table, history + tab-complete implemented by hand. you found this comment through a chained easter egg, by the way - nice work'}
      </div>
      <div className="section-head reveal-el" ref={headRef}>
        <div>
          <div className="section-num">04 / Poke Around</div>
          <div className="section-title">This portfolio has a terminal</div>
        </div>
      </div>
      <div className="term-wrap reveal-el" ref={wrapRef}>
        <div className="term-window">
          <div className="term-bar">
            <div className="term-dots">
              <span className="term-dot" style={{ background: "#ff5f56" }} />
              <span className="term-dot" style={{ background: "#ffbd2e" }} />
              <span className="term-dot" style={{ background: "#27c93f" }} />
            </div>
            <span className="term-title">
              <svg viewBox="0 0 24 24" fill="none" stroke="#8b8873" strokeWidth="2" width="12" height="12">
                <path d="M4 17l6-6-6-6M12 19h8" />
              </svg>
              guest@abin-gomez: ~/portfolio - zsh - 80&times;24
            </span>
          </div>
          <div className="term-body" ref={bodyRef} onClick={() => inputRef.current?.focus()}>
            {lines.map((line) => (
              <div
                key={line.id}
                className={`term-line${line.cls ? ` ${line.cls}` : ""}`}
                dangerouslySetInnerHTML={{ __html: line.html }}
              />
            ))}
            {booted && (
              <div className="term-input-row">
                <span dangerouslySetInnerHTML={{ __html: PROMPT_HTML }} />
                &nbsp;
                <input
                  ref={inputRef}
                  className="term-input"
                  type="text"
                  autoComplete="off"
                  autoCorrect="off"
                  autoCapitalize="off"
                  spellCheck={false}
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={onKeyDown}
                />
              </div>
            )}
          </div>
        </div>
        <div className="term-hint">
          <span className="term-kbd">&#8593;</span>
          <span className="term-kbd">&#8595;</span> history &middot; <span className="term-kbd">Tab</span> autocomplete
          &middot; try <b>help</b> &middot; <b>neofetch</b> &middot; <b>snake</b> &middot; <b>sudo hire-me</b>
        </div>
      </div>
    </section>
  );
}

"use client";

import { useEffect, useState } from "react";
import { IconBack, IconBackspace, IconCheck, IconDown, IconLock, IconSend, IconShield, IconUnlock, IconUp } from "@/components/icons";
import { cx } from "@/components/ui";
import type { site } from "@/i18n/site";

type Dict = (typeof site)["fr"];
type Screen = "home" | "send" | "confirm" | "pin" | "status" | "save";
type Pot = { balance: number; locked: boolean; goal: number };
/** Labels are built at render time so they follow the language switch. */
type Activity = { kind: "seedOut" | "seedIn" | "sent" | "deposit"; who?: string; pot?: number; amount: number };

const NAMES = ["Awa Ngono", "Jean-Paul Mballa", "Brice Tchoupo", "Mireille Etoundi", "Samuel Fotso"];
const fill = (s: string, v: Record<string, string>) => s.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? "");
const fmtPhone = (p: string) => (p.length === 9 ? `${p[0]} ${p.slice(1, 3)} ${p.slice(3, 5)} ${p.slice(5, 7)} ${p.slice(7)}` : p);
const initials = (n: string) =>
  n
    .split(/[\s-]+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join("");

/**
 * Interactive, fully simulated version of the app for the public site.
 * Nothing leaves the browser: no API call, no MoMo request, no real money.
 */
export function LiveDemo({ d, nf }: { d: Dict; nf: Intl.NumberFormat }) {
  const t = d.demo;
  const potNames = [d.ui.phone.pot1, d.ui.phone.pot2];
  const initialPots = (): Pot[] => [
    { balance: 102000, locked: true, goal: 150000 },
    { balance: 48500, locked: false, goal: 120000 },
  ];
  const seed: Activity[] = [
    { kind: "seedOut", amount: 25000 },
    { kind: "seedIn", amount: 10000 },
  ];
  const labelOf = (a: Activity) =>
    a.kind === "seedOut"
      ? d.ui.phone.tr
      : a.kind === "seedIn"
        ? d.ui.phone.dep
        : a.kind === "sent"
          ? fill(t.sentTo, { name: a.who ?? "" })
          : fill(t.depositTo, { pot: potNames[a.pot ?? 0] });
  const [screen, setScreen] = useState<Screen>("home");
  const [pots, setPots] = useState<Pot[]>(initialPots);
  const [activity, setActivity] = useState<Activity[]>(seed);
  const [mode, setMode] = useState<"send" | "save">("send");
  const [field, setField] = useState<"phone" | "amount">("phone");
  const [phone, setPhone] = useState("");
  const [amount, setAmount] = useState("");
  const [potIdx, setPotIdx] = useState(1);
  const [lookup, setLookup] = useState<"idle" | "loading" | "found">("idle");
  const [checked, setChecked] = useState(false);
  const [pin, setPin] = useState("");
  const [stage, setStage] = useState(0); // 0 pending, 1 collected, 2 done
  const [touched, setTouched] = useState(false);

  const name = NAMES[Number(phone.slice(-1) || 0) % NAMES.length];
  const validPhone = phone.length === 9 && phone[0] === "6";
  const total = pots.reduce((a, p) => a + p.balance, 0);

  // Simulated MoMo name lookup
  useEffect(() => {
    if (!validPhone) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLookup("loading");
    const id = window.setTimeout(() => {
      setLookup("found");
      setField("amount");
    }, 900);
    return () => window.clearTimeout(id);
  }, [validPhone, phone]);

  // Simulated payment progress
  useEffect(() => {
    if (screen !== "status" || stage >= 2) return;
    const id = window.setTimeout(() => setStage((s) => (mode === "save" ? 2 : s + 1)), mode === "save" ? 1800 : 1500);
    return () => window.clearTimeout(id);
  }, [screen, stage, mode]);

  // Book the result once it succeeds
  useEffect(() => {
    if (screen !== "status" || stage !== 2) return;
    const n = Number(amount);
    if (mode === "save") {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPots((ps) => ps.map((p, i) => (i === potIdx ? { ...p, balance: p.balance + n } : p)));
      setActivity((a) => [{ kind: "deposit" as const, pot: potIdx, amount: n }, ...a].slice(0, 3));
    } else {
      setActivity((a) => [{ kind: "sent" as const, who: name, amount: n }, ...a].slice(0, 3));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screen, stage]);

  function start(m: "send" | "save") {
    setTouched(true);
    setMode(m);
    setPhone("");
    setAmount("");
    setChecked(false);
    setPin("");
    setStage(0);
    setLookup("idle");
    setField(m === "send" ? "phone" : "amount");
    setScreen(m);
  }

  function reset() {
    setScreen("home");
    setPots(initialPots());
    setActivity(seed);
  }

  function key(k: string) {
    if (screen === "pin") {
      const next = k === "del" ? pin.slice(0, -1) : (pin + k).slice(0, 4);
      setPin(next);
      if (next.length === 4) {
        window.setTimeout(() => {
          setStage(0);
          setScreen("status");
        }, 250);
      }
      return;
    }
    if (field === "phone") {
      setPhone((p) => (k === "del" ? p.slice(0, -1) : (p + k).slice(0, 9)));
      if (k === "del") setLookup("idle");
    } else {
      setAmount((a) => {
        const next = k === "del" ? a.slice(0, -1) : (a + k).replace(/^0+/, "").slice(0, 7);
        return next;
      });
    }
  }

  const amountOk = Number(amount) >= 100;
  const canContinue = mode === "send" ? validPhone && lookup === "found" && amountOk : amountOk;
  const showKeypad = screen === "send" || screen === "save" || screen === "pin";

  return (
    <div className="relative mx-auto w-[300px] sm:w-[320px]">
      <div className="absolute -inset-10 rounded-full bg-[radial-gradient(circle,rgba(233,181,38,.28),transparent_65%)] blur-2xl" aria-hidden="true" />
      <div className="relative rounded-[48px] bg-[#0b1511] p-2.5 shadow-[0_40px_90px_rgba(6,47,30,.45)] ring-1 ring-white/15">
        <div className="relative flex h-[620px] flex-col overflow-hidden rounded-[40px] bg-[#F4F7F5] text-ink">
          <div className="absolute top-2.5 left-1/2 z-20 h-6 w-24 -translate-x-1/2 rounded-full bg-[#0b1511]" aria-hidden="true" />

          {/* ------------------------------------------------ screens */}
          <div className="flex min-h-0 flex-1 flex-col" aria-live="polite">
            {screen === "home" && (
              <div className="mw-fade-in flex min-h-0 flex-1 flex-col">
                <div className="wm-dark px-4 pt-12 pb-5 text-white">
                  <div className="flex items-center justify-between">
                    <span className="text-[12px] text-mist">{t.hello}</span>
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gold text-[11px] font-bold text-forest">AN</span>
                  </div>
                  <span className="mt-3 block text-[11px] text-mist">{t.total}</span>
                  <span className="num block text-[30px] leading-tight font-extrabold">
                    {nf.format(total)} <span className="text-[13px] text-gold">XAF</span>
                  </span>
                  <div className="mt-4 grid grid-cols-2 gap-2">
                    <button
                      onClick={() => start("save")}
                      className="mw-press flex h-11 items-center justify-center gap-2 rounded-xl bg-white/12 text-[13.5px] font-bold text-white hover:bg-white/20"
                    >
                      <IconUp size={17} />
                      {t.save}
                    </button>
                    <button
                      onClick={() => start("send")}
                      className={cx(
                        "mw-press flex h-11 items-center justify-center gap-2 rounded-xl bg-gold text-[13.5px] font-bold text-forest",
                        !touched && "animate-pulse",
                      )}
                    >
                      <IconSend size={17} />
                      {t.send}
                    </button>
                  </div>
                </div>
                <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto p-3">
                  {pots.map((p, i) => (
                    <div key={i} className="rounded-2xl bg-white p-3 shadow-[0_2px_8px_rgba(6,47,30,.06)]">
                      <div className="flex items-center justify-between">
                        <span className={cx("flex items-center gap-1 text-[10px] font-bold", p.locked ? "text-gold-ink" : "text-brand")}>
                          {p.locked ? <IconLock size={11} /> : <IconUnlock size={11} />}
                          {p.locked ? d.ui.phone.locked : d.ui.phone.free}
                        </span>
                        <span className="num text-[13px] font-bold">{nf.format(p.balance)}</span>
                      </div>
                      <span className="mt-0.5 block text-[12.5px] font-semibold">{potNames[i]}</span>
                      <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-field">
                        <span
                          className={cx("block h-full rounded-full transition-[width] duration-700", p.locked ? "bg-gold" : "bg-brand")}
                          style={{ width: `${Math.min(100, (p.balance / p.goal) * 100)}%` }}
                        />
                      </span>
                    </div>
                  ))}
                  <span className="mt-1 px-1 text-[10px] font-bold tracking-wide text-muted uppercase">{t.recent}</span>
                  {activity.map((a, i) => {
                    const out = a.kind === "seedOut" || a.kind === "sent";
                    return (
                      <div
                        key={`${i}-${a.kind}-${a.amount}`}
                        className={cx("flex items-center gap-2.5 rounded-xl bg-white px-3 py-2", i === 0 && touched && "mw-fade-in")}
                      >
                        <span
                          className={cx("flex h-7 w-7 items-center justify-center rounded-lg", out ? "bg-gold-soft text-gold-ink" : "bg-brand-soft text-brand")}
                        >
                          {out ? <IconSend size={13} /> : <IconDown size={13} />}
                        </span>
                        <span className="min-w-0 flex-1 truncate text-[11.5px] font-semibold">{labelOf(a)}</span>
                        <span className="num text-[11.5px] font-bold">
                          {out ? "−" : "+"}
                          {nf.format(a.amount)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {(screen === "send" || screen === "save") && (
              <div className="mw-fade-in flex min-h-0 flex-1 flex-col">
                <TopBar title={screen === "send" ? t.sendTitle : t.saveTitle} onBack={() => setScreen("home")} />
                <div className="flex flex-col gap-2.5 px-4 pt-3">
                  {screen === "send" ? (
                    <>
                      <FakeField label={t.number} active={field === "phone"} onClick={() => setField("phone")}>
                        <span className="text-muted">+237</span>
                        <span className="num">{fmtPhone(phone)}</span>
                      </FakeField>
                      {phone.length === 9 && !validPhone && <p className="text-[11.5px] font-semibold text-danger">{t.invalid}</p>}
                      {validPhone && lookup === "loading" && (
                        <div className="flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-[11.5px] text-muted">
                          <span className="mw-spin h-3.5 w-3.5 rounded-full border-2 border-brand/25 border-t-brand" />
                          {t.lookup}
                        </div>
                      )}
                      {validPhone && lookup === "found" && (
                        <div className="mw-fade-in flex items-center gap-2.5 rounded-xl border border-brand/25 bg-brand-soft px-3 py-2">
                          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gold text-[11px] font-extrabold text-forest">
                            {initials(name)}
                          </span>
                          <span className="flex min-w-0 flex-col leading-tight">
                            <span className="truncate text-[13px] font-extrabold">{name}</span>
                            <span className="flex items-center gap-1 text-[10.5px] font-semibold text-brand">
                              <IconCheck size={11} />
                              {t.verified}
                            </span>
                          </span>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="flex gap-2">
                      {potNames.map((pn, i) => (
                        <button
                          key={pn}
                          onClick={() => setPotIdx(i)}
                          className={cx(
                            "flex-1 rounded-xl border px-2 py-2 text-left text-[11px] font-semibold transition-colors",
                            potIdx === i ? "border-brand bg-brand-soft text-brand" : "border-line bg-white",
                          )}
                        >
                          <span className="block text-[9.5px] text-muted">{t.pot}</span>
                          <span className="line-clamp-1">{pn}</span>
                        </button>
                      ))}
                    </div>
                  )}
                  <FakeField label={t.amount} active={field === "amount"} onClick={() => setField("amount")} big>
                    <span className="num">{amount ? nf.format(Number(amount)) : <span className="text-muted/60">0</span>}</span>
                    <span className="ml-auto text-[12px] font-bold text-gold-ink">XAF</span>
                  </FakeField>
                  <button
                    disabled={!canContinue}
                    onClick={() => (screen === "send" ? setScreen("confirm") : (setStage(0), setScreen("pin")))}
                    className="mt-1 h-11 rounded-xl bg-brand text-[13.5px] font-bold text-white transition-colors disabled:bg-brand/40"
                  >
                    {t.continue}
                  </button>
                </div>
              </div>
            )}

            {screen === "confirm" && (
              <div className="mw-fade-in flex min-h-0 flex-1 flex-col">
                <TopBar title={t.confirmTitle} onBack={() => setScreen("send")} />
                <div className="flex flex-col gap-3 px-4 pt-3">
                  <div className="flex items-center gap-3 rounded-2xl bg-brand-soft p-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gold text-[14px] font-extrabold text-forest">
                      {initials(name)}
                    </span>
                    <span className="flex min-w-0 flex-col leading-tight">
                      <span className="truncate text-[15px] font-extrabold">{name}</span>
                      <span className="text-[11px] text-muted">+237 {fmtPhone(phone)}</span>
                    </span>
                  </div>
                  <div className="rounded-2xl bg-white px-3 py-1 text-[12.5px]">
                    <Line label={t.amount} value={`${nf.format(Number(amount))} XAF`} />
                    <Line label={t.fee} value="0 XAF" />
                    <div className="border-t border-line" />
                    <Line label={t.youPay} value={`${nf.format(Number(amount))} XAF`} strong />
                  </div>
                  <label
                    className={cx(
                      "flex cursor-pointer items-start gap-2 rounded-xl border-[1.5px] px-3 py-2.5 text-[12px] font-semibold",
                      checked ? "border-brand bg-brand-soft" : "border-gold bg-gold-soft",
                    )}
                  >
                    <input type="checkbox" checked={checked} onChange={(e) => setChecked(e.target.checked)} className="mt-0.5 h-4 w-4 accent-[#0d5c3a]" />
                    {fill(t.confirmName, { name })}
                  </label>
                  <button
                    disabled={!checked}
                    onClick={() => {
                      setPin("");
                      setScreen("pin");
                    }}
                    className="h-11 rounded-xl bg-brand text-[13.5px] font-bold text-white disabled:bg-brand/40"
                  >
                    {t.send} {nf.format(Number(amount))} XAF
                  </button>
                </div>
              </div>
            )}

            {screen === "pin" && (
              <div className="mw-fade-in flex min-h-0 flex-1 flex-col">
                <TopBar title={t.pinTitle} onBack={() => setScreen(mode === "send" ? "confirm" : "save")} />
                <div className="flex flex-col items-center gap-3 px-4 pt-6">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-soft text-brand">
                    <IconShield size={24} />
                  </span>
                  <p className="text-[12.5px] text-muted">{t.pinText}</p>
                  <div className="flex gap-2.5">
                    {[0, 1, 2, 3].map((i) => (
                      <span
                        key={i}
                        className={cx(
                          "flex h-12 w-11 items-center justify-center rounded-xl border-[1.5px] bg-white",
                          pin[i] ? "border-brand" : i === pin.length ? "border-brand/60" : "border-line",
                        )}
                      >
                        {pin[i] && <span className="h-2.5 w-2.5 rounded-full bg-ink" />}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {screen === "status" && (
              <div className="mw-fade-in flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
                <span
                  className={cx(
                    "flex h-20 w-20 items-center justify-center rounded-full transition-colors duration-500",
                    stage === 2 ? "bg-brand text-white" : "bg-gold-soft text-gold-ink",
                  )}
                >
                  {stage === 2 ? (
                    <IconCheck size={38} className="mw-pop" />
                  ) : (
                    <span className="mw-spin h-9 w-9 rounded-full border-[3px] border-gold/30 border-t-gold" />
                  )}
                </span>
                <span className="text-[18px] font-extrabold">
                  {stage === 2 ? (mode === "save" ? t.saveDone : t.done) : stage === 1 ? t.collected : t.pending}
                </span>
                <span className="text-[12.5px] text-muted">
                  {stage === 2
                    ? mode === "save"
                      ? fill(t.saveDoneText, { amount: nf.format(Number(amount)), pot: potNames[potIdx] })
                      : fill(t.doneText, { name, amount: nf.format(Number(amount)) })
                    : stage === 1
                      ? t.collectedText
                      : t.pendingText}
                </span>
                {mode === "send" && (
                  <div className="flex w-full items-center gap-1.5">
                    {[0, 1, 2].map((i) => (
                      <span key={i} className={cx("h-1.5 flex-1 rounded-full transition-colors duration-500", stage >= i ? "bg-brand" : "bg-line")} />
                    ))}
                  </div>
                )}
                {stage === 2 && (
                  <button onClick={() => setScreen("home")} className="mw-fade-in h-11 w-full rounded-xl bg-brand text-[13.5px] font-bold text-white">
                    {t.backHome}
                  </button>
                )}
              </div>
            )}
          </div>

          {/* ------------------------------------------------ in-app keypad */}
          {showKeypad && (
            <div className="mw-sheet-up grid grid-cols-3 gap-1.5 rounded-t-[22px] bg-[#062f1e] px-2.5 pt-2.5 pb-5">
              {["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "del"].map((k, i) =>
                k === "" ? (
                  <span key={i} />
                ) : (
                  <button
                    key={i}
                    onClick={() => key(k)}
                    aria-label={k === "del" ? "⌫" : k}
                    className={cx(
                      "flex h-11 items-center justify-center rounded-xl text-[19px] font-bold text-white transition-colors active:scale-95",
                      k === "del" ? "text-mist hover:bg-white/10" : "num bg-white/[.09] hover:bg-white/15",
                    )}
                  >
                    {k === "del" ? <IconBackspace size={20} /> : k}
                  </button>
                ),
              )}
            </div>
          )}
        </div>
      </div>
      <div className="mt-5 flex flex-wrap items-center justify-center gap-x-3 gap-y-2">
        <span className="rounded-full bg-gold-soft px-3 py-1 text-[12px] font-bold whitespace-nowrap text-gold-ink">{t.badge}</span>
        <button onClick={reset} className="text-[13px] font-semibold text-brand underline-offset-4 hover:underline">
          {t.reset}
        </button>
      </div>
    </div>
  );
}

function TopBar({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <div className="wm-dark flex items-center gap-2.5 px-3 pt-11 pb-3.5 text-white">
      <button onClick={onBack} aria-label="Back" className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/12 hover:bg-white/20">
        <IconBack size={16} />
      </button>
      <span className="text-[15px] font-extrabold">{title}</span>
    </div>
  );
}

function FakeField({
  label,
  active,
  onClick,
  children,
  big,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  big?: boolean;
}) {
  return (
    <button onClick={onClick} className="flex flex-col gap-1 text-left">
      <span className="text-[11px] font-semibold text-muted">{label}</span>
      <span
        className={cx(
          "flex items-center gap-2 rounded-xl border-[1.5px] bg-white px-3 font-bold",
          big ? "h-12 text-[20px]" : "h-10 text-[14px]",
          active ? "border-brand" : "border-line",
        )}
      >
        {children}
        {active && <span className="h-5 w-0.5 animate-pulse bg-brand" />}
      </span>
    </button>
  );
}

function Line({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex items-center justify-between py-2">
      <span className="text-muted">{label}</span>
      <span className={cx("num font-bold", strong && "text-[14px] text-brand")}>{value}</span>
    </div>
  );
}

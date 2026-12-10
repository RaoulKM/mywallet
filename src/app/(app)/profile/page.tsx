"use client";

import { useRef, useState } from "react";
import { Avatar } from "@/components/AppShell";
import { IconChevron, IconDevice, IconEdit, IconGlobe, IconLogout, IconFile, IconMoon, IconShield, IconSun } from "@/components/icons";
import { Alert, Button, Card, cx, Modal, PageHeader, PinField, Row, Segmented, TextInput } from "@/components/ui";
import { useI18n } from "@/i18n/I18nProvider";
import { useTheme } from "@/lib/theme";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { date, dateTime, phone as fmtPhone } from "@/lib/format";
import type { Locale, Session, User } from "@/lib/types";
import { useApi } from "@/lib/useApi";

export default function ProfilePage() {
  const { t, locale, setLocale, errorMessage } = useI18n();
  const { theme, setTheme, dark } = useTheme();
  const { user, setUser, signOut } = useAuth();
  const sessions = useApi<Session[]>("/me/sessions");
  const fileRef = useRef<HTMLInputElement>(null);
  const [photoError, setPhotoError] = useState("");
  const [editOpen, setEditOpen] = useState(false);
  const [pinOpen, setPinOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [notice, setNotice] = useState("");

  if (!user) return null;

  async function uploadPhoto(file: File) {
    setPhotoError("");
    const form = new FormData();
    form.append("avatar", file);
    try {
      const res = await api.post<{ data: User }>("/me/avatar", form);
      setUser(res.data);
    } catch (e) {
      setPhotoError(errorMessage(e));
    }
  }

  async function changeLocale(l: Locale) {
    setLocale(l);
    api
      .patch<{ data: User }>("/me", { locale: l })
      .then((r) => setUser(r.data))
      .catch(() => undefined);
  }

  async function revoke(id: number) {
    await api.del(`/me/sessions/${id}`).catch(() => undefined);
    sessions.reload();
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t("profile.title")}>
        <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
          <div className="relative">
            <Avatar size={84} />
            <button
              onClick={() => fileRef.current?.click()}
              aria-label={t("profile.changePhoto")}
              className="absolute -bottom-1.5 -right-1.5 flex h-9 w-9 items-center justify-center rounded-xl bg-white text-forest shadow hover:bg-gold"
            >
              <IconEdit size={16} />
            </button>
            <input ref={fileRef} type="file" accept="image/*" className="sr-only" onChange={(e) => e.target.files?.[0] && uploadPhoto(e.target.files[0])} />
          </div>
          <div className="flex flex-col items-center gap-1 sm:items-start">
            <span className="text-[22px] font-extrabold">{user.full_name}</span>
            <span className="text-[14px] text-mist">{fmtPhone(user.phone)}</span>
            <span className="text-[13px] text-mist">
              {t("profile.memberSince", { date: date(user.created_at, locale, { month: "long", year: "numeric" }) })}
            </span>
          </div>
        </div>
      </PageHeader>
      {photoError && <Alert>{photoError}</Alert>}
      {notice && <Alert kind="success">{notice}</Alert>}
      {user.sensitive_ops_locked_until && (
        <Alert kind="warning">{t("profile.securityLock", { date: dateTime(user.sensitive_ops_locked_until, locale) })}</Alert>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="flex flex-col p-5">
          <div className="mb-1 flex items-center justify-between gap-3">
            <h2 className="min-w-0 text-[17px] font-bold">{t("profile.personal")}</h2>
            <Button variant="ghost" className="h-10 shrink-0 px-3 whitespace-nowrap" onClick={() => setEditOpen(true)}>
              <IconEdit size={16} />
              {t("profile.edit")}
            </Button>
          </div>
          <Row label={t("auth.firstName")}>{user.first_name}</Row>
          <Row label={t("auth.lastName")}>{user.last_name}</Row>
          <Row label={t("auth.phone")}>{fmtPhone(user.phone)}</Row>
          <Row label={t("auth.email")}>{user.email ?? "—"}</Row>
          <Row label={t("auth.birthDate")}>{date(user.birth_date, locale)}</Row>
          {user.id_document_type && <Row label={t("auth.idType")}>{t(`auth.idTypes.${user.id_document_type}`)}</Row>}
        </Card>

        <div className="flex flex-col gap-6">
          <Card className="flex flex-col gap-3 p-5">
            <h2 className="flex items-center gap-2 text-[17px] font-bold">
              <IconGlobe size={19} className="text-brand" />
              {t("profile.language")}
            </h2>
            <Segmented
              label={t("profile.language")}
              value={locale}
              onChange={changeLocale}
              options={[
                { value: "en", label: "English" },
                { value: "fr", label: "Français" },
              ]}
            />
          </Card>

          <Card className="flex flex-col gap-3 p-5">
            <h2 className="flex items-center gap-2 text-[17px] font-bold">
              {dark ? <IconMoon size={19} className="text-brand" /> : <IconSun size={19} className="text-brand" />}
              {t("profile.appearance")}
            </h2>
            <Segmented
              label={t("profile.appearance")}
              value={theme}
              onChange={setTheme}
              options={[
                { value: "light", label: t("profile.themeLight") },
                { value: "dark", label: t("profile.themeDark") },
                { value: "system", label: t("profile.themeSystem") },
              ]}
            />
            <p className="text-[12.5px] text-muted">{t("profile.themeHint")}</p>
          </Card>

          <Card className="flex flex-col p-5">
            <h2 className="mb-2 flex items-center gap-2 text-[17px] font-bold">
              <IconShield size={19} className="text-brand" />
              {t("profile.security")}
            </h2>
            <button
              onClick={() => setPinOpen(true)}
              className="-mx-2 flex items-center justify-between rounded-xl px-2 py-3 text-left text-[15px] font-semibold hover:bg-field"
            >
              {t("profile.changePin")}
              <IconChevron size={18} className="text-muted" />
            </button>
            <h3 className="mt-3 mb-1 text-[13px] font-semibold text-muted">{t("profile.sessions")}</h3>
            {(sessions.data ?? []).map((s) => (
              <div key={s.id} className="flex items-center gap-3 py-2.5">
                <span
                  className={cx("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl", s.current ? "bg-brand-soft text-brand" : "bg-field text-ink")}
                >
                  <IconDevice size={18} />
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-[14px] font-semibold">
                    {s.name}
                    {s.current && <span className="ml-2 text-[12px] font-bold text-brand">{t("profile.thisDevice")}</span>}
                  </span>
                  <span className="text-[12.5px] text-muted">
                    {t("profile.lastUsed", { date: s.last_used_at ? dateTime(s.last_used_at, locale) : t("profile.never") })}
                  </span>
                </span>
                {!s.current && (
                  <button onClick={() => revoke(s.id)} className="text-[13px] font-bold text-danger hover:underline">
                    {t("profile.revoke")}
                  </button>
                )}
              </div>
            ))}
          </Card>

          <Card className="flex flex-col p-5">
            <h2 className="mb-2 flex items-center gap-2 text-[17px] font-bold">
              <IconFile size={19} className="text-brand" />
              {t("profile.legal")}
            </h2>
            {(
              [
                ["/legal/cgu", "profile.legalTerms"],
                ["/legal/confidentialite", "profile.legalPrivacy"],
                ["/legal/tarifs", "profile.legalFees"],
                ["/legal/reclamations", "profile.legalHelp"],
              ] as const
            ).map(([href, key]) => (
              <a
                key={href}
                href={href}
                target="_blank"
                rel="noreferrer"
                className="-mx-2 flex items-center justify-between rounded-xl px-2 py-3 text-[15px] font-semibold hover:bg-field"
              >
                {t(key)}
                <IconChevron size={18} className="text-muted" />
              </a>
            ))}
          </Card>

          <Button variant="danger" onClick={() => setLogoutOpen(true)}>
            <IconLogout size={18} />
            {t("nav.logout")}
          </Button>
        </div>
      </div>

      <EditProfileModal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        user={user}
        onSaved={(u) => {
          setUser(u);
          setEditOpen(false);
          setNotice(t("profile.saved"));
        }}
      />
      <ChangePinModal
        open={pinOpen}
        onClose={() => setPinOpen(false)}
        onDone={() => {
          setPinOpen(false);
          setNotice(t("profile.pinChanged"));
        }}
      />
      <Modal open={logoutOpen} onClose={() => setLogoutOpen(false)} title={t("nav.logout")}>
        <div className="flex flex-col gap-5">
          <p className="text-[15px]">{t("profile.logoutConfirm")}</p>
          <div className="grid grid-cols-2 gap-2.5">
            <Button variant="secondary" onClick={() => setLogoutOpen(false)}>
              {t("common.cancel")}
            </Button>
            <Button onClick={() => signOut()}>{t("nav.logout")}</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

function EditProfileModal({ open, onClose, user, onSaved }: { open: boolean; onClose: () => void; user: User; onSaved: (u: User) => void }) {
  const { t, errorMessage } = useI18n();
  const [v, setV] = useState({ first_name: user.first_name, last_name: user.last_name, email: user.email ?? "" });
  const [fields, setFields] = useState<Record<string, string[]>>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await api.patch<{ data: User }>("/me", { ...v, email: v.email || null });
      onSaved(res.data);
    } catch (err) {
      if (err instanceof ApiError) setFields(err.fields);
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title={t("profile.edit")}>
      <form onSubmit={save} className="flex flex-col gap-4">
        <TextInput
          label={t("auth.firstName")}
          value={v.first_name}
          onChange={(e) => setV({ ...v, first_name: e.target.value })}
          required
          error={fields.first_name?.[0]}
        />
        <TextInput
          label={t("auth.lastName")}
          value={v.last_name}
          onChange={(e) => setV({ ...v, last_name: e.target.value })}
          required
          error={fields.last_name?.[0]}
        />
        <TextInput
          label={`${t("auth.email")} (${t("common.optional")})`}
          type="email"
          value={v.email}
          onChange={(e) => setV({ ...v, email: e.target.value })}
          error={fields.email?.[0]}
        />
        {error && <Alert>{error}</Alert>}
        <Button type="submit" loading={busy}>
          {t("common.save")}
        </Button>
      </form>
    </Modal>
  );
}

function ChangePinModal({ open, onClose, onDone }: { open: boolean; onClose: () => void; onDone: () => void }) {
  const { t, errorMessage } = useI18n();
  const [current, setCurrent] = useState("");
  const [pin, setPin] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (pin.length < 4) return setError(t("auth.pinTooShort"));
    if (pin !== confirm) return setError(t("auth.pinMismatch"));
    setBusy(true);
    try {
      await api.put("/me/pin", { current_pin: current, pin, pin_confirmation: confirm });
      setCurrent("");
      setPin("");
      setConfirm("");
      onDone();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title={t("profile.changePin")}>
      <form onSubmit={save} className="flex flex-col gap-4">
        <PinField label={t("profile.currentPin")} value={current} onChange={setCurrent} autoFocus />
        <PinField label={t("profile.newPin")} value={pin} onChange={setPin} />
        <PinField label={t("profile.confirmPin")} value={confirm} onChange={setConfirm} />
        {error && <Alert>{error}</Alert>}
        <Button type="submit" loading={busy}>
          {t("common.save")}
        </Button>
      </form>
    </Modal>
  );
}

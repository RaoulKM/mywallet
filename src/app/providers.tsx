"use client";

import { Keypad, KeypadProvider } from "@/components/Keypad";
import { I18nProvider } from "@/i18n/I18nProvider";
import { AuthProvider } from "@/lib/auth";
import { ThemeProvider } from "@/lib/theme";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <I18nProvider>
      <ThemeProvider>
        <KeypadProvider>
          <AuthProvider>{children}</AuthProvider>
          <Keypad />
        </KeypadProvider>
      </ThemeProvider>
    </I18nProvider>
  );
}

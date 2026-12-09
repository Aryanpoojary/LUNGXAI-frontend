import { Bell, Brain, CircleUser, KeyRound, Monitor, Moon, Palette, Sun } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { ChangePasswordForm } from '@/components/common/ChangePasswordForm';
import { Header } from '@/components/layout/Header';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { SimpleSelect } from '@/components/ui/Select';
import { Switch } from '@/components/ui/Switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/Tabs';
import { useAuth } from '@/hooks/useAuth';
import { useTheme } from '@/hooks/useTheme';
import { MODEL_INFO } from '@/utils/constants';
import { cn } from '@/utils/helpers';
const LANGUAGES = [
  { label: 'English (US)', value: 'en-US' },
  { label: 'English (UK)', value: 'en-GB' },
  { label: 'हिन्दी', value: 'hi' },
];
const NOTIFS = [
  { key: 'flagged', label: 'High-uncertainty predictions', desc: 'Alert me when a scan is flagged for review' },
  { key: 'reports', label: 'Report ready', desc: 'Notify when a PDF report has been generated' },
  { key: 'digest', label: 'Weekly digest', desc: 'Summary of volume and model performance every Monday' },
  { key: 'model', label: 'Model updates', desc: 'Release notes when a new model version is deployed' },
];
function Section({ title, description, children }) {
  return (
    <div className="grid gap-4 border-b border-border py-6 first:pt-0 last:border-0 last:pb-0 md:grid-cols-[240px_1fr] md:gap-10">
      <div>
        <p className="text-sm font-bold">{title}</p>
        {description && <p className="mt-1 text-[13px] text-muted-foreground">{description}</p>}
      </div>
      <div>{children}</div>
    </div>
  );
}
function ThemeOption({ active, onClick, icon, label, testId }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      data-testid={testId}
      className={cn(
        'flex flex-1 flex-col items-start gap-3 rounded-xl border p-4 text-left transition-[border-color,box-shadow]',
        active ? 'border-primary ring-4 ring-primary/10' : 'border-border hover:border-primary/40',
      )}
    >
      <span className="grid size-9 place-items-center rounded-lg bg-muted [&_svg]:size-4">{icon}</span>
      <span className="text-sm font-semibold">{label}</span>
    </button>
  );
}
export default function Settings() {
  const { theme, setTheme } = useTheme();
  const { user } = useAuth();
  const [language, setLanguage] = useState('en-US');
  const [notifs, setNotifs] = useState({ flagged: true, reports: true, digest: false, model: true });
  const followSystem = () => setTheme(window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  return (
    <div data-testid="settings-page">
      <Header
        title="Settings"
        description="Personalise your workspace and manage account security."
        breadcrumbs={[{ label: 'Dashboard', to: '/' }, { label: 'Settings' }]}
      />
      <Tabs defaultValue="general" className="grid gap-6 lg:grid-cols-[220px_1fr]">
        <TabsList
          className="h-auto flex-row flex-wrap items-stretch justify-start bg-transparent p-0 lg:flex-col"
          aria-label="Settings sections"
        >
          {[
            { v: 'general', label: 'General', icon: <Palette /> },
            { v: 'profile', label: 'Profile', icon: <CircleUser /> },
            { v: 'password', label: 'Password', icon: <KeyRound /> },
            { v: 'notifications', label: 'Notifications', icon: <Bell /> },
            { v: 'model', label: 'About model', icon: <Brain /> },
          ].map((t) => (
            <TabsTrigger
              key={t.v}
              value={t.v}
              className="h-10 justify-start px-3 data-[state=active]:bg-primary-soft data-[state=active]:text-primary data-[state=active]:shadow-none"
              data-testid={`settings-tab-${t.v}`}
            >
              {t.icon} {t.label}
            </TabsTrigger>
          ))}
        </TabsList>

        <Card>
          <CardContent className="p-6 sm:p-8">
            <TabsContent value="general" className="focus:outline-none">
              <Section title="Theme" description="Choose how LungXAI looks on this device.">
                <div className="flex max-w-lg gap-3">
                  <ThemeOption
                    active={theme === 'light'}
                    onClick={() => setTheme('light')}
                    icon={<Sun />}
                    label="Light"
                    testId="settings-theme-light"
                  />
                  <ThemeOption
                    active={theme === 'dark'}
                    onClick={() => setTheme('dark')}
                    icon={<Moon />}
                    label="Dark"
                    testId="settings-theme-dark"
                  />
                  <ThemeOption active={false} onClick={followSystem} icon={<Monitor />} label="System" testId="settings-theme-system" />
                </div>
              </Section>
              <Section title="Language" description="Interface language and date formats.">
                <SimpleSelect
                  value={language}
                  onValueChange={(v) => {
                    setLanguage(v);
                    toast.success('Language preference saved');
                  }}
                  options={LANGUAGES}
                  className="max-w-xs"
                  aria-label="Language"
                  data-testid="settings-language-select"
                />
              </Section>
            </TabsContent>

            <TabsContent value="profile" className="focus:outline-none">
              <Section title="Profile" description="Your identity on reports and audit logs.">
                {user && (
                  <div className="flex flex-wrap items-center gap-4">
                    <Avatar name={user.name} src={user.avatarUrl} size="lg" />
                    <div className="flex-1">
                      <p className="font-bold">{user.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {user.email} · {user.role}
                      </p>
                    </div>
                    <Button variant="secondary" asChild>
                      <Link to="/profile" data-testid="settings-edit-profile-link">
                        Edit profile
                      </Link>
                    </Button>
                  </div>
                )}
              </Section>
            </TabsContent>

            <TabsContent value="password" className="focus:outline-none">
              <Section title="Change password" description="Use a strong password unique to LungXAI.">
                <ChangePasswordForm />
              </Section>
            </TabsContent>

            <TabsContent value="notifications" className="focus:outline-none">
              <Section title="Notification settings" description="Choose what you want to be alerted about.">
                <ul className="divide-y divide-border rounded-xl border border-border">
                  {NOTIFS.map((n) => (
                    <li key={n.key} className="flex items-center justify-between gap-4 p-4">
                      <div>
                        <p className="text-sm font-semibold">{n.label}</p>
                        <p className="text-xs text-muted-foreground">{n.desc}</p>
                      </div>
                      <Switch
                        checked={notifs[n.key]}
                        onCheckedChange={(c) => setNotifs((s) => ({ ...s, [n.key]: c }))}
                        aria-label={n.label}
                        data-testid={`settings-notif-${n.key}`}
                      />
                    </li>
                  ))}
                </ul>
                <Button className="mt-4" onClick={() => toast.success('Notification preferences saved')} data-testid="settings-notif-save">
                  Save preferences
                </Button>
              </Section>
            </TabsContent>

            <TabsContent value="model" className="focus:outline-none">
              <Section title="About the model" description="Technical details for clinical governance.">
                <dl className="divide-y divide-border rounded-xl border border-border text-[13px]" data-testid="settings-model-info">
                  {[
                    ['Model', MODEL_INFO.name],
                    ['Version', MODEL_INFO.version],
                    ['Architecture', MODEL_INFO.architecture],
                    ['Uncertainty', 'Decision-boundary variance (0.5 · p · (1 − p))'],
                    ['Explainability', MODEL_INFO.explainability],
                    ['Training data', MODEL_INFO.dataset],
                    ['Input', MODEL_INFO.inputSize],
                    ['Last updated', MODEL_INFO.updated],
                  ].map(([k, v]) => (
                    <div key={k} className="grid grid-cols-[140px_1fr] gap-4 p-3.5">
                      <dt className="text-muted-foreground">{k}</dt>
                      <dd className="font-medium">{v}</dd>
                    </div>
                  ))}
                </dl>
              </Section>
            </TabsContent>
          </CardContent>
        </Card>
      </Tabs>
    </div>
  );
}

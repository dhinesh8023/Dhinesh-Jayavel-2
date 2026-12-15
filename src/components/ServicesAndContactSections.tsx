import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  CheckCircle2,
  Github,
  Inbox,
  Linkedin,
  Lock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  RefreshCw,
  RotateCcw,
  Send,
  Trash2,
} from 'lucide-react';
import { PROFILE, SERVICES } from '../data/portfolioData';
import {
  validateContactInput,
  type ContactApiResponse,
  type ContactChannel,
  type StoredContactMessage,
} from '../utils/contactDelivery';

const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface ServicesAndContactProps {
  selectedServiceIndex: number;
  onSelectService: (index: number) => void;
  onInquireService: (serviceTitle: string) => void;
  contactSubjectPreset: string;
  onContactFocusChange: (focused: boolean) => void;
  reducedMotion: boolean;
  onToggleReducedMotion: () => void;
}

const QUICK_TOPICS = [
  'Internship Opportunity',
  'Full Stack Role',
  'UI/UX Design',
  'AI / ML Collaboration',
];

const DELIVERY_CHANNELS: { id: ContactChannel; label: string }[] = [
  { id: 'both', label: 'Gmail + WhatsApp' },
  { id: 'gmail', label: 'Gmail Only' },
  { id: 'whatsapp', label: 'WhatsApp Only' },
];

export function ServicesAndContactSections({
  selectedServiceIndex,
  onSelectService,
  onInquireService,
  contactSubjectPreset,
  onContactFocusChange,
  reducedMotion,
  onToggleReducedMotion,
}: ServicesAndContactProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [channel, setChannel] = useState<ContactChannel>('both');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [deliveryResult, setDeliveryResult] = useState<ContactApiResponse | null>(null);

  // Built-in Owner Inbox (direct message viewer inside the portfolio, token in React memory only)
  const [contactTab, setContactTab] = useState<'compose' | 'inbox'>('compose');
  const [inboxToken, setInboxToken] = useState<string | null>(null);
  const [inboxStatus, setInboxStatus] = useState<{
    claimed: boolean;
    envConfigured: boolean;
    emailConfigured: boolean;
    whatsappConfigured: boolean;
  } | null>(null);
  const [inboxMessages, setInboxMessages] = useState<StoredContactMessage[]>([]);
  const [inboxLoading, setInboxLoading] = useState(false);
  const [inboxError, setInboxError] = useState<string | null>(null);
  const [passcodeInput, setPasscodeInput] = useState('');
  const [confirmPasscodeInput, setConfirmPasscodeInput] = useState('');
  const [retryingId, setRetryingId] = useState<string | null>(null);

  useEffect(() => {
    if (contactSubjectPreset) {
      setSubject(contactSubjectPreset);
      setContactTab('compose');
    }
  }, [contactSubjectPreset]);

  const activeService = SERVICES[selectedServiceIndex] || SERVICES[0];

  const loadInboxStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/contact/inbox/status');
      const data = await res.json();
      if (res.ok && data.ok) {
        setInboxStatus({
          claimed: Boolean(data.claimed),
          envConfigured: Boolean(data.envConfigured),
          emailConfigured: Boolean(data.emailConfigured),
          whatsappConfigured: Boolean(data.whatsappConfigured),
        });
      }
    } catch {
      // Ignore transient status fetch failure
    }
  }, []);

  const fetchInboxMessages = useCallback(async (token: string) => {
    setInboxLoading(true);
    setInboxError(null);
    try {
      const res = await fetch('/api/contact/inbox', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.status === 401) {
        setInboxToken(null);
        setInboxError('Session expired. Please unlock your Owner Inbox again.');
        return;
      }
      if (!res.ok || !data.ok) {
        setInboxError(data.error || 'Could not load inbox messages.');
        return;
      }
      setInboxMessages(Array.isArray(data.messages) ? data.messages : []);
      setInboxStatus((prev) => ({
        claimed: prev?.claimed ?? true,
        envConfigured: prev?.envConfigured ?? false,
        emailConfigured: Boolean(data.emailConfigured),
        whatsappConfigured: Boolean(data.whatsappConfigured),
      }));
    } catch {
      setInboxError('Unable to reach server inbox right now.');
    } finally {
      setInboxLoading(false);
    }
  }, []);

  useEffect(() => {
    if (contactTab === 'inbox') {
      void loadInboxStatus();
      if (inboxToken) {
        void fetchInboxMessages(inboxToken);
      }
    }
  }, [contactTab, inboxToken, loadInboxStatus, fetchInboxMessages]);

  const handleClaimPasscode = async (e: FormEvent) => {
    e.preventDefault();
    setInboxError(null);
    if (passcodeInput.trim().length < 6) {
      setInboxError('Choose a passcode of at least 6 characters.');
      return;
    }
    if (passcodeInput !== confirmPasscodeInput) {
      setInboxError('Passcodes do not match.');
      return;
    }
    setInboxLoading(true);
    try {
      const res = await fetch('/api/contact/inbox/claim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcodeInput }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok || typeof data.token !== 'string') {
        setInboxError(data.error || 'Could not set owner passcode.');
        void loadInboxStatus();
        return;
      }
      setPasscodeInput('');
      setConfirmPasscodeInput('');
      setInboxToken(data.token);
      setInboxStatus((prev) =>
        prev ? { ...prev, claimed: true } : { claimed: true, envConfigured: false, emailConfigured: false, whatsappConfigured: false },
      );
      await fetchInboxMessages(data.token);
    } catch {
      setInboxError('Unable to reach server while setting up Owner Inbox.');
    } finally {
      setInboxLoading(false);
    }
  };

  const handleUnlockInbox = async (e: FormEvent) => {
    e.preventDefault();
    setInboxError(null);
    if (!passcodeInput.trim()) {
      setInboxError('Please enter your owner passcode.');
      return;
    }
    setInboxLoading(true);
    try {
      const res = await fetch('/api/contact/inbox/unlock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcodeInput }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok || typeof data.token !== 'string') {
        setInboxError(data.error || 'Incorrect owner passcode.');
        return;
      }
      setPasscodeInput('');
      setInboxToken(data.token);
      await fetchInboxMessages(data.token);
    } catch {
      setInboxError('Unable to reach server while unlocking Owner Inbox.');
    } finally {
      setInboxLoading(false);
    }
  };

  const handleRetryMessage = async (id: string) => {
    if (!inboxToken) return;
    setRetryingId(id);
    setInboxError(null);
    try {
      const res = await fetch(`/api/contact/inbox/${encodeURIComponent(id)}/retry`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${inboxToken}` },
      });
      const data = await res.json();
      if (res.status === 401) {
        setInboxToken(null);
        return;
      }
      if (!res.ok || !data.ok) {
        setInboxError(data.error || 'Retry failed.');
        return;
      }
      if (data.entry) {
        setInboxMessages((prev) => prev.map((m) => (m.id === id ? data.entry : m)));
      }
    } catch {
      setInboxError('Retry failed — please try again.');
    } finally {
      setRetryingId(null);
    }
  };

  const handleDeleteMessage = async (id: string) => {
    if (!inboxToken) return;
    setInboxError(null);
    try {
      const res = await fetch(`/api/contact/inbox/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${inboxToken}` },
      });
      if (res.status === 401) {
        setInboxToken(null);
        return;
      }
      if (res.ok) {
        setInboxMessages((prev) => prev.filter((m) => m.id !== id));
      }
    } catch {
      setInboxError('Could not delete message.');
    }
  };

  const handleResetDelivery = () => {
    setDeliveryResult(null);
    setErrorMsg(null);
    onContactFocusChange(false);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setDeliveryResult(null);

    const check = validateContactInput({
      name,
      email,
      phone,
      subject,
      message,
      channel,
    });

    if (!check.valid || !check.data) {
      setErrorMsg(check.error || 'Please check the form fields and try again.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(check.data),
      });
      const data = (await res.json()) as ContactApiResponse;
      if (!res.ok || !data.ok) {
        setErrorMsg(data.error || 'Could not deliver message right now. Please try again.');
        return;
      }

      setDeliveryResult(data);
      onContactFocusChange(true);
      setName('');
      setEmail('');
      setPhone('');
      setSubject('');
      setMessage('');
    } catch {
      setErrorMsg('Unable to reach the server right now. Please try sending again in a moment.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {/* ========= SECTION 7: SERVICES — 3D DEVELOPER WORKSPACE ========= */}
      <section
        id="services"
        aria-label="Services — 3D Developer Workspace"
        className="relative min-h-screen scroll-mt-16 flex items-center pt-20 pb-16 lg:py-24 px-4 sm:px-6 lg:px-10 pointer-events-none"
      >
        <div className="max-w-7xl mx-auto w-full grid lg:grid-cols-12 gap-8 items-center">
          <motion.div
            initial={{ opacity: 0, x: -32 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 0.65, ease: EASE_OUT_EXPO }}
            className="lg:col-span-4 pointer-events-auto"
          >
            <div className="float-gentle rounded-2xl bg-white/90 dark:bg-[#120D1D]/88 border border-purple-200 dark:border-[#6B21A8]/55 p-4 sm:p-6 shadow-xl">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#140F1F] dark:text-white">
              My <span className="text-[#C026D3] dark:text-[#FF32C8]">Services</span>
            </h2>
            <p className="mt-1.5 text-sm text-[#483C61] dark:text-[#C9BEDB]">
              {SERVICES.length} specialized engineering modules — select any module to inspect deliverables and highlight its 3D pedestal.
            </p>

            {/* Active Service Highlight with Structured Deliverables Checklist */}
            <motion.div
              key={activeService.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
              className="mt-4 p-4 rounded-xl bg-purple-50/90 dark:bg-[#17131D]/90 border border-purple-200 dark:border-[#D9A441]/40"
            >
              <p className="font-mono text-xs text-[#B45309] dark:text-[#D9A441] tabular-nums">
                {activeService.number} / 0{SERVICES.length} · Active Capability
              </p>
              <h3 className="font-display text-lg font-bold text-[#140F1F] dark:text-white mt-0.5">
                {activeService.title}
              </h3>
              <p className="mt-1 text-xs sm:text-sm text-[#483C61] dark:text-[#D7CEE6] leading-relaxed">
                {activeService.summary}
              </p>
              <ul className="mt-3 pt-2.5 border-t border-purple-200/70 dark:border-[#30104F]/70 space-y-1.5 text-xs text-[#140F1F] dark:text-[#E8E0F5]">
                {activeService.deliverables.map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#C026D3] dark:text-[#FF32C8] shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </motion.div>

            {/* Interactive 6-Service Selector List */}
            <div className="mt-4 grid grid-cols-2 gap-2">
              {SERVICES.map((svc, idx) => {
                const isSelected = selectedServiceIndex === idx;
                const delayCls =
                  idx % 3 === 1
                    ? 'float-delay-1'
                    : idx % 3 === 2
                      ? 'float-delay-2'
                      : '';
                return (
                  <button
                    key={svc.id}
                    type="button"
                    onClick={() => onSelectService(idx)}
                    className={`float-chip ${delayCls} text-left px-3 py-2.5 rounded-xl border transition-[transform,border-color] duration-200 cursor-pointer ${
                      isSelected
                        ? 'border-[#FF32C8] bg-purple-100 dark:bg-[#30104F]/60 text-[#140F1F] dark:text-white'
                        : 'border-purple-200/80 dark:border-[#30104F]/75 bg-white/80 dark:bg-[#17131D]/80 text-[#483C61] dark:text-[#C9BEDB] hover:border-[#FF32C8]'
                    }`}
                  >
                    <p className="font-mono text-[10px] text-[#B45309] dark:text-[#D9A441] tabular-nums">
                      {svc.number}
                    </p>
                    <p className="text-xs font-semibold leading-snug line-clamp-2">{svc.title}</p>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => onInquireService(activeService.title)}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[42px] rounded-full text-xs font-semibold bg-gradient-to-r from-[#7E22CE] to-[#E11D9C] text-white hover:brightness-110 hover:-translate-y-0.5 transition-[transform,filter] duration-200 cursor-pointer whitespace-normal sm:whitespace-nowrap text-center"
              >
                Inquire About {activeService.title}
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </button>
              <button
                type="button"
                onClick={() => onSelectService((selectedServiceIndex + 1) % SERVICES.length)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border border-purple-300 dark:border-[#D9A441]/50 text-[#B45309] dark:text-[#D9A441] hover:border-[#FF32C8] transition-[transform,border-color] duration-200 cursor-pointer whitespace-nowrap"
              >
                Next Module
              </button>
            </div>
            </div>
          </motion.div>

          <div className="hidden lg:block lg:col-span-8" aria-hidden="true" />
        </div>
      </section>

      {/* ========= SECTION 8: CONTACT — 3D COMMUNICATION SPACE ========= */}
      <section
        id="contact"
        aria-label="Contact — 3D Communication Space"
        className="relative min-h-screen scroll-mt-16 flex flex-col justify-between pt-20 pb-10 sm:pt-24 px-4 sm:px-6 lg:px-10 pointer-events-none"
      >
        <div className="max-w-7xl mx-auto w-full grid lg:grid-cols-12 gap-6 items-center my-auto">
          {/* Left Column: Verified Contact Info & Availability */}
          <motion.div
            initial={{ opacity: 0, x: -28 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 0.6, ease: EASE_OUT_EXPO }}
            className="lg:col-span-4 pointer-events-auto"
          >
            <div className="float-slow rounded-2xl bg-white/90 dark:bg-[#120D1D]/88 border border-purple-200 dark:border-[#6B21A8]/55 p-4 sm:p-6 shadow-xl">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#140F1F] dark:text-white">
              Get <span className="text-[#C026D3] dark:text-[#FF32C8]">In Touch</span>
            </h2>
            <p className="mt-2 text-sm text-[#483C61] dark:text-[#C9BEDB]">
              Open for Full Stack Developer internships, UI/UX design collaborations, and freelance web engineering builds.
            </p>
            <p className="mt-1.5 font-mono text-[11px] text-[#B45309] dark:text-[#D9A441]">
              {PROFILE.educationBadge.program} ({PROFILE.educationBadge.duration})
            </p>

            <div className="mt-4 space-y-3 pt-4 border-t border-purple-200 dark:border-[#30104F]/70 text-sm">
              <a
                href={PROFILE.socials.email}
                className="flex items-center gap-3 text-[#140F1F] dark:text-[#E8E0F5] hover:text-[#C026D3] dark:hover:text-[#FF32C8] transition-colors"
              >
                <span className="w-8 h-8 rounded-lg flex items-center justify-center bg-purple-100 dark:bg-[#30104F]/60 text-[#7E22CE] dark:text-[#D9A441] shrink-0">
                  <Mail className="w-4 h-4" />
                </span>
                <span className="truncate">{PROFILE.email}</span>
              </a>

              <a
                href={PROFILE.phoneHref}
                className="flex items-center gap-3 text-[#140F1F] dark:text-[#E8E0F5] hover:text-[#C026D3] dark:hover:text-[#FF32C8] transition-colors tabular-nums"
              >
                <span className="w-8 h-8 rounded-lg flex items-center justify-center bg-purple-100 dark:bg-[#30104F]/60 text-[#7E22CE] dark:text-[#D9A441] shrink-0">
                  <Phone className="w-4 h-4" />
                </span>
                <span>{PROFILE.phone}</span>
              </a>

              <div className="flex items-center gap-3 text-[#483C61] dark:text-[#C9BEDB]">
                <span className="w-8 h-8 rounded-lg flex items-center justify-center bg-purple-100 dark:bg-[#30104F]/60 text-[#7E22CE] dark:text-[#D9A441] shrink-0">
                  <MapPin className="w-4 h-4" />
                </span>
                <span>{PROFILE.location}</span>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-purple-200 dark:border-[#30104F]/70 flex flex-wrap items-center gap-2.5 text-xs">
              <a
                href={PROFILE.socials.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-purple-200 dark:border-[#30104F] bg-purple-50 dark:bg-[#17131D] text-[#140F1F] dark:text-white hover:border-[#FF32C8]"
              >
                <Github className="w-3.5 h-3.5" />
                GitHub
              </a>
              <a
                href={PROFILE.socials.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-purple-200 dark:border-[#30104F] bg-purple-50 dark:bg-[#17131D] text-[#140F1F] dark:text-white hover:border-[#D9A441]"
              >
                <Linkedin className="w-3.5 h-3.5" />
                LinkedIn
              </a>
              <a
                href={PROFILE.socials.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-purple-200 dark:border-[#30104F] bg-purple-50 dark:bg-[#17131D] text-[#140F1F] dark:text-white hover:border-[#FF32C8]"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                WhatsApp
              </a>
            </div>
            </div>
          </motion.div>

          {/* Center Column: Direct Message Form & Built-In Owner Inbox */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 0.6, delay: 0.08, ease: EASE_OUT_EXPO }}
            className="lg:col-span-4 pointer-events-auto"
          >
            <div className="rounded-2xl bg-white/94 dark:bg-[#17131D]/92 border border-purple-300 dark:border-[#FF32C8]/45 p-4 sm:p-6 shadow-2xl">
              {/* Direct Compose / Built-In Owner Inbox Toggle */}
              <div
                role="tablist"
                aria-label="Contact workspace mode"
                className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-purple-100/80 dark:bg-[#08070D]/80 border border-purple-200 dark:border-[#30104F] mb-4"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={contactTab === 'compose'}
                  onClick={() => setContactTab('compose')}
                  className={`inline-flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg text-xs font-semibold cursor-pointer ${
                    contactTab === 'compose'
                      ? 'bg-[#7E22CE] text-white shadow-sm'
                      : 'text-[#483C61] dark:text-[#C9BEDB] hover:text-[#140F1F] dark:hover:text-white'
                  }`}
                >
                  <Send className="w-3.5 h-3.5" />
                  Send Message
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={contactTab === 'inbox'}
                  onClick={() => setContactTab('inbox')}
                  className={`inline-flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg text-xs font-semibold cursor-pointer ${
                    contactTab === 'inbox'
                      ? 'bg-[#7E22CE] text-white shadow-sm'
                      : 'text-[#483C61] dark:text-[#C9BEDB] hover:text-[#140F1F] dark:hover:text-white'
                  }`}
                >
                  <Inbox className="w-3.5 h-3.5" />
                  Owner Inbox
                </button>
              </div>

              {contactTab === 'inbox' ? (
                <div className="space-y-3" aria-live="polite">
                  {!inboxToken ? (
                    inboxStatus && !inboxStatus.claimed ? (
                      <form onSubmit={handleClaimPasscode} className="space-y-2.5" noValidate>
                        <div className="flex items-center gap-2 text-[#140F1F] dark:text-white">
                          <Lock className="w-4 h-4 text-[#C026D3] dark:text-[#FF32C8]" />
                          <h3 className="font-display text-base font-bold">
                            Set Up Direct Owner Inbox
                          </h3>
                        </div>
                        <p className="text-xs text-[#483C61] dark:text-[#C9BEDB] leading-relaxed">
                          Create your owner passcode once to read visitor messages directly inside the portfolio without opening any external site.
                        </p>
                        <div>
                          <label htmlFor="inbox-claim-pass" className="block text-xs font-mono text-[#7E22CE] dark:text-[#D9A441] mb-1">
                            Create Passcode (min 6 characters)
                          </label>
                          <input
                            id="inbox-claim-pass"
                            type="password"
                            required
                            value={passcodeInput}
                            onChange={(e) => setPasscodeInput(e.target.value)}
                            placeholder="Enter passcode"
                            className="w-full px-3.5 py-2 rounded-lg text-sm bg-purple-50/70 dark:bg-[#08070D]/90 border border-purple-200 dark:border-[#30104F] text-[#140F1F] dark:text-white focus:outline-none focus:border-[#FF32C8]"
                          />
                        </div>
                        <div>
                          <label htmlFor="inbox-claim-confirm" className="block text-xs font-mono text-[#7E22CE] dark:text-[#D9A441] mb-1">
                            Confirm Passcode
                          </label>
                          <input
                            id="inbox-claim-confirm"
                            type="password"
                            required
                            value={confirmPasscodeInput}
                            onChange={(e) => setConfirmPasscodeInput(e.target.value)}
                            placeholder="Re-enter passcode"
                            className="w-full px-3.5 py-2 rounded-lg text-sm bg-purple-50/70 dark:bg-[#08070D]/90 border border-purple-200 dark:border-[#30104F] text-[#140F1F] dark:text-white focus:outline-none focus:border-[#FF32C8]"
                          />
                        </div>
                        {inboxError && (
                          <p role="alert" className="text-xs text-[#C026D3] dark:text-[#FF32C8] font-medium">
                            {inboxError}
                          </p>
                        )}
                        <button
                          type="submit"
                          disabled={inboxLoading}
                          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full text-xs font-semibold bg-gradient-to-r from-[#7E22CE] to-[#E11D9C] text-white hover:brightness-110 disabled:opacity-60 cursor-pointer"
                        >
                          {inboxLoading ? 'Saving...' : 'Claim & Open Inbox'}
                        </button>
                      </form>
                    ) : (
                      <form onSubmit={handleUnlockInbox} className="space-y-2.5" noValidate>
                        <div className="flex items-center gap-2 text-[#140F1F] dark:text-white">
                          <Lock className="w-4 h-4 text-[#C026D3] dark:text-[#FF32C8]" />
                          <h3 className="font-display text-base font-bold">Unlock Owner Inbox</h3>
                        </div>
                        <p className="text-xs text-[#483C61] dark:text-[#C9BEDB] leading-relaxed">
                          Enter your owner passcode to read and manage incoming Gmail &amp; WhatsApp messages directly here.
                        </p>
                        <div>
                          <label htmlFor="inbox-unlock-pass" className="block text-xs font-mono text-[#7E22CE] dark:text-[#D9A441] mb-1">
                            Owner Passcode
                          </label>
                          <input
                            id="inbox-unlock-pass"
                            type="password"
                            required
                            value={passcodeInput}
                            onChange={(e) => setPasscodeInput(e.target.value)}
                            placeholder="Enter your passcode"
                            className="w-full px-3.5 py-2 rounded-lg text-sm bg-purple-50/70 dark:bg-[#08070D]/90 border border-purple-200 dark:border-[#30104F] text-[#140F1F] dark:text-white focus:outline-none focus:border-[#FF32C8]"
                          />
                        </div>
                        {inboxError && (
                          <p role="alert" className="text-xs text-[#C026D3] dark:text-[#FF32C8] font-medium">
                            {inboxError}
                          </p>
                        )}
                        <button
                          type="submit"
                          disabled={inboxLoading}
                          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full text-xs font-semibold bg-gradient-to-r from-[#7E22CE] to-[#E11D9C] text-white hover:brightness-110 disabled:opacity-60 cursor-pointer"
                        >
                          {inboxLoading ? 'Verifying...' : 'Unlock Messages'}
                        </button>
                      </form>
                    )
                  ) : (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-display text-base font-bold text-[#140F1F] dark:text-white">
                          Direct Messages ({inboxMessages.length})
                        </h3>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => void fetchInboxMessages(inboxToken)}
                            aria-label="Refresh inbox messages"
                            className="p-1.5 rounded-lg border border-purple-200 dark:border-[#30104F] text-[#483C61] dark:text-[#C9BEDB] hover:border-[#FF32C8] cursor-pointer"
                          >
                            <RefreshCw className={`w-3.5 h-3.5 ${inboxLoading ? 'animate-spin' : ''}`} />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setInboxToken(null);
                              setInboxMessages([]);
                            }}
                            className="px-2.5 py-1 rounded-lg border border-purple-200 dark:border-[#30104F] text-[11px] font-medium text-[#483C61] dark:text-[#C9BEDB] hover:border-[#FF32C8] cursor-pointer"
                          >
                            Lock
                          </button>
                        </div>
                      </div>

                      {inboxStatus && (!inboxStatus.emailConfigured || !inboxStatus.whatsappConfigured) && (
                        <p className="text-[11px] leading-relaxed p-2.5 rounded-xl border border-[#D9A441]/40 bg-[#D9A441]/10 text-[#92400E] dark:text-[#FCD34D]">
                          Direct server inbox is active. For automatic background push to{' '}
                          {!inboxStatus.emailConfigured ? 'Gmail (GMAIL_APP_PASSWORD)' : ''}
                          {!inboxStatus.emailConfigured && !inboxStatus.whatsappConfigured ? ' & ' : ''}
                          {!inboxStatus.whatsappConfigured ? 'WhatsApp (CALLMEBOT_APIKEY / TWILIO_*)' : ''}, add keys in Secrets.
                        </p>
                      )}

                      {inboxError && (
                        <p role="alert" className="text-xs text-[#C026D3] dark:text-[#FF32C8] font-medium">
                          {inboxError}
                        </p>
                      )}

                      <div className="max-h-72 overflow-y-auto space-y-2.5 pr-1">
                        {inboxMessages.length === 0 ? (
                          <p className="text-xs text-[#483C61] dark:text-[#C9BEDB] py-6 text-center">
                            No messages yet. New visitor inquiries appear here immediately.
                          </p>
                        ) : (
                          inboxMessages.map((item) => (
                            <article
                              key={item.id}
                              className="p-3 rounded-xl bg-purple-50/80 dark:bg-[#08070D]/85 border border-purple-200 dark:border-[#30104F] space-y-1.5"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                  <p className="text-xs font-bold text-[#140F1F] dark:text-white truncate">
                                    {item.subject}
                                  </p>
                                  <p className="text-[11px] text-[#7E22CE] dark:text-[#FF32C8] truncate">
                                    {item.name} · {item.email}
                                    {item.phone ? ` · ${item.phone}` : ''}
                                  </p>
                                </div>
                                <div className="flex items-center gap-1 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => void handleRetryMessage(item.id)}
                                    disabled={retryingId === item.id}
                                    aria-label={`Retry direct push for ${item.subject}`}
                                    title="Retry direct Gmail & WhatsApp push"
                                    className="p-1.5 rounded-md border border-purple-200 dark:border-[#30104F] text-[#483C61] dark:text-[#C9BEDB] hover:border-[#FF32C8] cursor-pointer disabled:opacity-50"
                                  >
                                    <RefreshCw className={`w-3 h-3 ${retryingId === item.id ? 'animate-spin' : ''}`} />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => void handleDeleteMessage(item.id)}
                                    aria-label={`Delete message ${item.subject}`}
                                    className="p-1.5 rounded-md border border-purple-200 dark:border-[#30104F] text-[#483C61] dark:text-[#C9BEDB] hover:border-red-400 hover:text-red-400 cursor-pointer"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </button>
                                </div>
                              </div>
                              <p className="text-xs text-[#140F1F] dark:text-[#E8E0F5] leading-relaxed whitespace-pre-wrap">
                                {item.message}
                              </p>
                              <div className="flex flex-wrap items-center justify-between gap-1.5 pt-1 text-[10px] font-mono">
                                <span className="text-[#6B5B8A] dark:text-[#9D8EB8]">
                                  {new Date(item.createdAt).toLocaleString()}
                                </span>
                                <div className="flex items-center gap-1.5">
                                  {item.delivery?.gmail.requested && (
                                    <span
                                      className={`px-1.5 py-0.5 rounded border ${
                                        item.delivery.gmail.sent
                                          ? 'border-emerald-500/40 text-emerald-600 dark:text-emerald-300'
                                          : 'border-[#D9A441]/40 text-[#B45309] dark:text-[#D9A441]'
                                      }`}
                                    >
                                      Gmail: {item.delivery.gmail.sent ? 'Pushed' : 'In Inbox'}
                                    </span>
                                  )}
                                  {item.delivery?.whatsapp.requested && (
                                    <span
                                      className={`px-1.5 py-0.5 rounded border ${
                                        item.delivery.whatsapp.sent
                                          ? 'border-emerald-500/40 text-emerald-600 dark:text-emerald-300'
                                          : 'border-[#D9A441]/40 text-[#B45309] dark:text-[#D9A441]'
                                      }`}
                                    >
                                      WA: {item.delivery.whatsapp.sent ? 'Pushed' : 'In Inbox'}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </article>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ) : deliveryResult ? (
                <div className="space-y-3.5" aria-live="polite">
                  <div className="flex items-start gap-2.5 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/35">
                    <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                    <div>
                      <p role="status" className="text-sm font-semibold text-[#140F1F] dark:text-white">
                        {deliveryResult.message}
                      </p>
                      {deliveryResult.id && (
                        <p className="font-mono text-[11px] text-[#7E22CE] dark:text-[#D9A441] mt-0.5">
                          Reference: {deliveryResult.id}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Gmail Channel Card (Direct Server Delivery Only — Zero External Redirects) */}
                  {deliveryResult.delivery?.gmail && (
                    <div className="p-3.5 rounded-xl bg-purple-50/80 dark:bg-[#08070D]/85 border border-purple-200 dark:border-[#30104F] space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#140F1F] dark:text-white min-w-0">
                          <Mail className="w-3.5 h-3.5 text-[#C026D3] dark:text-[#FF32C8] shrink-0" />
                          <span className="truncate">Gmail · {deliveryResult.delivery.gmail.destination}</span>
                        </span>
                        <span
                          className={`font-mono text-[10px] px-2 py-0.5 rounded-md border shrink-0 whitespace-nowrap ${
                            deliveryResult.delivery.gmail.sent
                              ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-600 dark:text-emerald-300'
                              : deliveryResult.delivery.gmail.requested
                                ? 'border-[#D9A441]/50 bg-[#D9A441]/15 text-[#B45309] dark:text-[#D9A441]'
                                : 'border-purple-200 dark:border-[#30104F] text-[#7C6E99] dark:text-[#9D8EB8]'
                          }`}
                        >
                          {deliveryResult.delivery.gmail.sent
                            ? 'Delivered'
                            : deliveryResult.delivery.gmail.requested
                              ? 'Saved in Inbox'
                              : 'Skipped'}
                        </span>
                      </div>
                      <p className="text-xs text-[#483C61] dark:text-[#C9BEDB]">
                        {deliveryResult.delivery.gmail.detail}
                      </p>
                    </div>
                  )}

                  {/* WhatsApp Channel Card (Direct Server Delivery Only — Zero External Redirects) */}
                  {deliveryResult.delivery?.whatsapp && (
                    <div className="p-3.5 rounded-xl bg-purple-50/80 dark:bg-[#08070D]/85 border border-purple-200 dark:border-[#30104F] space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#140F1F] dark:text-white min-w-0">
                          <MessageCircle className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                          <span className="truncate">WhatsApp · {deliveryResult.delivery.whatsapp.destination}</span>
                        </span>
                        <span
                          className={`font-mono text-[10px] px-2 py-0.5 rounded-md border shrink-0 whitespace-nowrap ${
                            deliveryResult.delivery.whatsapp.sent
                              ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-600 dark:text-emerald-300'
                              : deliveryResult.delivery.whatsapp.requested
                                ? 'border-[#D9A441]/50 bg-[#D9A441]/15 text-[#B45309] dark:text-[#D9A441]'
                                : 'border-purple-200 dark:border-[#30104F] text-[#7C6E99] dark:text-[#9D8EB8]'
                          }`}
                        >
                          {deliveryResult.delivery.whatsapp.sent
                            ? 'Delivered'
                            : deliveryResult.delivery.whatsapp.requested
                              ? 'Saved in Inbox'
                              : 'Skipped'}
                        </span>
                      </div>
                      <p className="text-xs text-[#483C61] dark:text-[#C9BEDB]">
                        {deliveryResult.delivery.whatsapp.detail}
                      </p>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setContactTab('inbox')}
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-full text-xs font-semibold bg-gradient-to-r from-[#7E22CE] to-[#E11D9C] text-white hover:brightness-110 cursor-pointer"
                    >
                      <Inbox className="w-3.5 h-3.5" />
                      Open Owner Inbox
                    </button>
                    <button
                      type="button"
                      onClick={handleResetDelivery}
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-full text-xs font-semibold border border-purple-300 dark:border-[#6B21A8] text-[#140F1F] dark:text-white hover:border-[#FF32C8] transition-[transform,border-color] duration-200 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Send Another
                    </button>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  onFocus={() => onContactFocusChange(true)}
                  onBlur={() => {
                    if (!deliveryResult) onContactFocusChange(false);
                  }}
                  noValidate
                  className="space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <h3 className="font-display text-lg font-bold text-[#140F1F] dark:text-white">
                      Send a Direct Message
                    </h3>
                    <span className="font-mono text-[10px] text-[#B45309] dark:text-[#D9A441] whitespace-nowrap">
                      Direct · No Redirect
                    </span>
                  </div>

                  {/* Quick Subject Presets */}
                  <div className="flex flex-wrap gap-1.5" role="group" aria-label="Quick inquiry topics">
                    {QUICK_TOPICS.map((topic) => (
                      <button
                        key={topic}
                        type="button"
                        onClick={() => setSubject(topic)}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors cursor-pointer ${
                          subject === topic
                            ? 'border-[#FF32C8] bg-[#7E22CE] text-white'
                            : 'border-purple-200 dark:border-[#30104F] bg-purple-50/70 dark:bg-[#08070D]/80 text-[#483C61] dark:text-[#C9BEDB] hover:border-[#FF32C8]'
                        }`}
                      >
                        {topic}
                      </button>
                    ))}
                  </div>

                  {/* Delivery Channel Selector */}
                  <div>
                    <span className="block text-[11px] font-mono text-[#7E22CE] dark:text-[#D9A441] mb-1">
                      Deliver Message To
                    </span>
                    <div
                      role="group"
                      aria-label="Message delivery channels"
                      className="grid grid-cols-3 gap-1.5"
                    >
                      {DELIVERY_CHANNELS.map((item) => {
                        const active = channel === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            aria-pressed={active}
                            onClick={() => setChannel(item.id)}
                            className={`px-1.5 sm:px-2 py-2 sm:py-1.5 min-h-[40px] flex items-center justify-center text-center leading-tight rounded-lg text-[11px] font-semibold border transition-[transform,border-color] duration-200 cursor-pointer ${
                              active
                                ? 'border-[#FF32C8] bg-[#7E22CE] text-white shadow-sm'
                                : 'border-purple-200 dark:border-[#30104F] bg-purple-50/70 dark:bg-[#08070D]/80 text-[#483C61] dark:text-[#C9BEDB] hover:border-[#FF32C8]'
                            }`}
                          >
                            {item.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="contact-name" className="block text-xs font-mono text-[#7E22CE] dark:text-[#D9A441] mb-1">
                      Your Name
                    </label>
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your Name"
                      className="w-full px-3.5 py-2 rounded-lg text-sm bg-purple-50/70 dark:bg-[#08070D]/90 border border-purple-200 dark:border-[#30104F] text-[#140F1F] dark:text-white placeholder-[#7C6E99] dark:placeholder-[#6E5E8A] focus:outline-none focus:border-[#FF32C8]"
                    />
                  </div>

                  <div className="grid sm:grid-cols-2 gap-2.5">
                    <div>
                      <label htmlFor="contact-email" className="block text-xs font-mono text-[#7E22CE] dark:text-[#D9A441] mb-1">
                        Your Email
                      </label>
                      <input
                        id="contact-email"
                        name="email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full px-3 py-2 rounded-lg text-sm bg-purple-50/70 dark:bg-[#08070D]/90 border border-purple-200 dark:border-[#30104F] text-[#140F1F] dark:text-white placeholder-[#7C6E99] dark:placeholder-[#6E5E8A] focus:outline-none focus:border-[#FF32C8]"
                      />
                    </div>
                    <div>
                      <label htmlFor="contact-phone" className="block text-xs font-mono text-[#7E22CE] dark:text-[#D9A441] mb-1">
                        WhatsApp / Phone
                      </label>
                      <input
                        id="contact-phone"
                        name="phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="Optional (+91...)"
                        className="w-full px-3 py-2 rounded-lg text-sm bg-purple-50/70 dark:bg-[#08070D]/90 border border-purple-200 dark:border-[#30104F] text-[#140F1F] dark:text-white placeholder-[#7C6E99] dark:placeholder-[#6E5E8A] focus:outline-none focus:border-[#FF32C8]"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="contact-subject" className="block text-xs font-mono text-[#7E22CE] dark:text-[#D9A441] mb-1">
                      Subject
                    </label>
                    <input
                      id="contact-subject"
                      name="subject"
                      type="text"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="Role, internship, or project scope"
                      className="w-full px-3.5 py-2 rounded-lg text-sm bg-purple-50/70 dark:bg-[#08070D]/90 border border-purple-200 dark:border-[#30104F] text-[#140F1F] dark:text-white placeholder-[#7C6E99] dark:placeholder-[#6E5E8A] focus:outline-none focus:border-[#FF32C8]"
                    />
                  </div>

                  <div>
                    <label htmlFor="contact-message" className="block text-xs font-mono text-[#7E22CE] dark:text-[#D9A441] mb-1">
                      Your Message
                    </label>
                    <textarea
                      id="contact-message"
                      name="message"
                      rows={3}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Write your message for Dhinesh..."
                      className="w-full px-3.5 py-2 rounded-lg text-sm bg-purple-50/70 dark:bg-[#08070D]/90 border border-purple-200 dark:border-[#30104F] text-[#140F1F] dark:text-white placeholder-[#7C6E99] dark:placeholder-[#6E5E8A] focus:outline-none focus:border-[#FF32C8]"
                    />
                  </div>

                  {errorMsg && (
                    <p role="alert" className="text-xs sm:text-sm text-[#C026D3] dark:text-[#FF32C8] font-medium">
                      {errorMsg}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold bg-gradient-to-r from-[#7E22CE] via-[#C026D3] to-[#FF32C8] text-white hover:brightness-110 disabled:opacity-60 transition-all cursor-pointer whitespace-nowrap"
                  >
                    <Send className="w-4 h-4" />
                    {submitting
                      ? 'Sending...'
                      : channel === 'both'
                        ? 'Send to Gmail & WhatsApp'
                        : channel === 'gmail'
                          ? 'Send to Gmail'
                          : 'Send to WhatsApp'}
                  </button>
                </form>
              )}
            </div>
          </motion.div>

          {/* Far Right Open Viewport Stage for Glowing 3D Globe & Envelope */}
          <div className="hidden lg:block lg:col-span-4" aria-hidden="true" />
        </div>

        {/* Clean Footer */}
        <footer className="max-w-7xl mx-auto w-full mt-10 pt-5 border-t border-purple-200/80 dark:border-[#30104F]/60 flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4 text-center sm:text-left text-xs text-[#483C61] dark:text-[#9D8EB8] pointer-events-auto xl:pr-56">
          <p>© 2026 {PROFILE.fullName} · {PROFILE.educationBadge.program}</p>
          <div className="flex items-center gap-4">
            <span>{PROFILE.educationBadge.location}</span>
            <button
              type="button"
              onClick={onToggleReducedMotion}
              aria-pressed={reducedMotion}
              className="px-3 py-1 rounded-full border border-purple-200 dark:border-[#30104F] bg-white/80 dark:bg-[#17131D] text-[#483C61] dark:text-[#C9BEDB] hover:border-[#FF32C8] cursor-pointer"
            >
              {reducedMotion ? 'Motion: Reduced' : 'Reduce Motion'}
            </button>
          </div>
        </footer>
      </section>
    </>
  );
}

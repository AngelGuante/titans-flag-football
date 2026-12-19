import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  Clock,
  Copy,
  ExternalLink,
  Loader2,
  LogOut,
  MessageCircle,
  Plus,
  Users,
  AlertTriangle,
} from 'lucide-react';
import {
  addDoc,
  collection,
  deleteDoc,
  deleteField,
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import type {
  AppUser,
  Player,
  Transaction,
  TreasurySettings,
  UserStatus,
} from '../types';
import {
  buildMonthlySeries,
  calculateGlobalSummary,
  calculateMonthSummary,
  DEFAULT_MONTHLY_FEE,
  getAvailableMonths,
  INITIAL_BALANCE_AMOUNT,
  INITIAL_BALANCE_DATE,
  INITIAL_BALANCE_DOC_ID,
  MASTER_ADMIN_EMAIL,
  TREASURY_START_MONTH,
} from '../utils/treasury';
import { formatMonthLabel, getCurrentMonthKey } from '../utils/format';
import { BrandLogo } from '../components/BrandLogo';
import { TreasuryHeader } from '../components/treasury/TreasuryHeader';
import { InitTreasuryBanner } from '../components/treasury/InitTreasuryBanner';
import { CutoffIndicator } from '../components/treasury/CutoffIndicator';
import { KpiGrid } from '../components/treasury/KpiGrid';
import { TreasuryCharts } from '../components/treasury/TreasuryCharts';
import { PlayersStatusTable } from '../components/treasury/PlayersStatusTable';
import { TransactionsHistory } from '../components/treasury/TransactionsHistory';
import {
  TransactionModal,
  type TransactionFormValues,
} from '../components/treasury/TransactionModal';
import {
  RosterManagerModal,
  type PlayerFormData,
} from '../components/treasury/RosterManagerModal';
import { UsersApprovalPanel } from '../components/treasury/UsersApprovalPanel';
import { WhatsAppShareModal } from '../components/treasury/WhatsAppShareModal';

const FIRESTORE_RULES_SNIPPET = `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function isSignedIn() {
      return request.auth != null;
    }

    function isMasterAdmin() {
      return isSignedIn()
        && request.auth.token.email == 'miki.inf.93@gmail.com'
        && request.auth.token.email_verified == true;
    }

    function isApprovedUser() {
      return isSignedIn() && (
        isMasterAdmin() ||
        (
          exists(/databases/$(database)/documents/users/$(request.auth.uid)) &&
          get(/databases/$(database)/documents/users/$(request.auth.uid)).data.status == 'approved'
        )
      );
    }

    match /users/{userId} {
      allow read: if isMasterAdmin() || (isSignedIn() && request.auth.uid == userId);

      allow create: if isSignedIn()
        && request.auth.uid == userId
        && (
          isMasterAdmin() ||
          (request.resource.data.status == 'pending' && request.resource.data.role == 'member')
        );

      allow update: if isMasterAdmin() || (
        isSignedIn()
        && request.auth.uid == userId
        && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['displayName', 'photoURL', 'lastLoginAt'])
      );

      allow delete: if isMasterAdmin();
    }

    match /players/{id} {
      allow read: if isApprovedUser();
      allow write: if isMasterAdmin();
    }

    match /transactions/{id} {
      allow read: if isApprovedUser();
      allow write: if isMasterAdmin();
    }

    match /settings/{id} {
      allow read: if isApprovedUser();
      allow write: if isMasterAdmin();
    }
  }
}`;

export const TreasuryPage: React.FC = () => {
  const {
    firebaseUser,
    profile,
    loading: authLoading,
    authError,
    isAdmin,
    isApproved,
    signInWithGoogle,
    logout,
  } = useAuth();

  const [players, setPlayers] = useState<Player[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [usersList, setUsersList] = useState<AppUser[]>([]);
  const [settings, setSettings] = useState<TreasurySettings>({
    monthlyFee: DEFAULT_MONTHLY_FEE,
    currency: 'RD$',
    teamName: 'Titans Flag Football',
  });
  const [settingsExists, setSettingsExists] = useState(false);
  const [dataLoading, setDataLoading] = useState(true);
  const [dataError, setDataError] = useState<string | null>(null);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [rulesCopied, setRulesCopied] = useState(false);

  const initialMonth = getCurrentMonthKey();
  const [selectedMonth, setSelectedMonth] = useState<string>(
    initialMonth < TREASURY_START_MONTH ? TREASURY_START_MONTH : initialMonth
  );

  const [txModalOpen, setTxModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [rosterModalOpen, setRosterModalOpen] = useState(false);
  const [whatsAppModalOpen, setWhatsAppModalOpen] = useState(false);

  // Suscripción en tiempo real a Firestore solo cuando el usuario está aprobado
  useEffect(() => {
    if (!isFirebaseConfigured || !db || !firebaseUser || !isApproved) {
      setDataLoading(false);
      return;
    }

    setDataLoading(true);
    setDataError(null);
    setPermissionDenied(false);

    const handleSnapshotError = (
      err: unknown,
      fallbackMessage: string
    ) => {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code: unknown }).code)
          : '';
      if (code === 'permission-denied') {
        setPermissionDenied(true);
        setDataError(
          'Permiso denegado en Firestore: publica las reglas de firestore.rules en Firebase Console (Firestore Database → Reglas → Publicar) o ejecuta "firebase deploy --only firestore:rules", y luego recarga la página.'
        );
      } else {
        setDataError(fallbackMessage);
      }
    };

    const unsubSettings = onSnapshot(
      doc(db, 'settings', 'treasury'),
      (snap) => {
        setSettingsExists(snap.exists());
        if (snap.exists()) {
          const data = snap.data() as Partial<TreasurySettings>;
          setSettings({
            monthlyFee: Number(data.monthlyFee) || DEFAULT_MONTHLY_FEE,
            currency: 'RD$',
            teamName: data.teamName || 'Titans Flag Football',
          });
        }
      },
      (err) => {
        console.error('Error leyendo settings/treasury:', err);
        handleSnapshotError(
          err,
          'No se pudo cargar la configuración de tesorería.'
        );
      }
    );

    const unsubPlayers = onSnapshot(
      collection(db, 'players'),
      (snap) => {
        const list: Player[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Player, 'id'>),
        }));
        setPlayers(list);
      },
      (err) => {
        console.error('Error leyendo players:', err);
        handleSnapshotError(err, 'No se pudo cargar el roster de jugadores.');
      }
    );

    const unsubTransactions = onSnapshot(
      collection(db, 'transactions'),
      (snap) => {
        const list: Transaction[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Transaction, 'id'>),
        }));
        setTransactions(list);
        setDataLoading(false);
      },
      (err) => {
        console.error('Error leyendo transactions:', err);
        handleSnapshotError(
          err,
          'No se pudieron cargar los movimientos de tesorería.'
        );
        setDataLoading(false);
      }
    );

    let unsubUsers: (() => void) | null = null;
    if (isAdmin) {
      unsubUsers = onSnapshot(
        collection(db, 'users'),
        (snap) => {
          const list: AppUser[] = snap.docs.map((d) => d.data() as AppUser);
          setUsersList(list);
        },
        (err) => {
          console.error('Error leyendo users:', err);
        }
      );
    }

    return () => {
      unsubSettings();
      unsubPlayers();
      unsubTransactions();
      if (unsubUsers) unsubUsers();
    };
  }, [firebaseUser, isApproved, isAdmin]);

  const availableMonths = useMemo(
    () => getAvailableMonths(transactions),
    [transactions]
  );

  useEffect(() => {
    if (!availableMonths.includes(selectedMonth) && availableMonths.length > 0) {
      setSelectedMonth(availableMonths[availableMonths.length - 1]);
    }
  }, [availableMonths, selectedMonth]);

  const globalSummary = useMemo(
    () => calculateGlobalSummary(transactions),
    [transactions]
  );

  const monthSummary = useMemo(
    () =>
      calculateMonthSummary(
        selectedMonth,
        players,
        transactions,
        settings.monthlyFee
      ),
    [selectedMonth, players, transactions, settings.monthlyFee]
  );

  const monthlySeries = useMemo(
    () => buildMonthlySeries(players, transactions, settings.monthlyFee),
    [players, transactions, settings.monthlyFee]
  );

  const hasInitialBalance = useMemo(
    () => transactions.some((tx) => tx.type === 'initial_balance'),
    [transactions]
  );

  const handleCopyRules = async () => {
    try {
      await navigator.clipboard.writeText(FIRESTORE_RULES_SNIPPET);
      setRulesCopied(true);
      setTimeout(() => setRulesCopied(false), 2500);
    } catch (err) {
      console.error('No se pudieron copiar las reglas:', err);
    }
  };

  // Acciones exclusivas de Admin
  const handleInitializeTreasury = async () => {
    if (!db || !firebaseUser || !isAdmin) return;
    const batch = writeBatch(db);

    if (!settingsExists) {
      batch.set(
        doc(db, 'settings', 'treasury'),
        {
          monthlyFee: DEFAULT_MONTHLY_FEE,
          currency: 'RD$',
          teamName: 'Titans Flag Football',
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
    }

    if (!hasInitialBalance) {
      batch.set(
        doc(db, 'transactions', INITIAL_BALANCE_DOC_ID),
        {
          type: 'initial_balance',
          amount: INITIAL_BALANCE_AMOUNT,
          date: INITIAL_BALANCE_DATE,
          category: 'Saldo inicial',
          description: 'Saldo inicial de caja',
          createdByEmail: firebaseUser.email ?? MASTER_ADMIN_EMAIL,
          createdByName: firebaseUser.displayName ?? 'Administrador Titans',
          createdAt: serverTimestamp(),
        },
        { merge: true }
      );
    }

    await batch.commit();
    setDataError(null);
    setPermissionDenied(false);
  };

  const handleSaveTransaction = async (
    values: TransactionFormValues,
    editingId?: string
  ) => {
    if (!db || !firebaseUser || !isAdmin) return;

    const payload: Record<string, unknown> = {
      type: values.type,
      amount: values.amount,
      date: values.date,
      category: values.category,
      description: values.description,
    };

    if (values.targetMonth) payload.targetMonth = values.targetMonth;
    if (values.playerId) payload.playerId = values.playerId;
    if (values.playerName) payload.playerName = values.playerName;

    if (editingId) {
      await updateDoc(doc(db, 'transactions', editingId), payload);
    } else {
      await addDoc(collection(db, 'transactions'), {
        ...payload,
        createdByEmail: firebaseUser.email ?? MASTER_ADMIN_EMAIL,
        createdByName: firebaseUser.displayName ?? 'Administrador Titans',
        createdAt: serverTimestamp(),
      });
    }
  };

  const handleDeleteTransaction = async (tx: Transaction) => {
    if (!db || !isAdmin) return;
    await deleteDoc(doc(db, 'transactions', tx.id));
  };

  const handleSavePlayer = async (
    data: PlayerFormData,
    editingId?: string
  ) => {
    if (!db || !isAdmin) return;
    const payload: Record<string, unknown> = {
      fullName: data.fullName,
      country: data.country || 'DO',
      active: data.active,
      startMonth: data.startMonth,
      updatedAt: serverTimestamp(),
    };
    if (data.positionOrNumber) {
      payload.positionOrNumber = data.positionOrNumber;
    } else if (editingId) {
      payload.positionOrNumber = deleteField();
    }

    if (data.phone) {
      payload.phone = data.phone;
    } else if (editingId) {
      payload.phone = deleteField();
    }

    if (data.customMonthlyFee !== null) {
      payload.customMonthlyFee = data.customMonthlyFee;
    } else if (editingId) {
      payload.customMonthlyFee = deleteField();
    }

    if (editingId) {
      await updateDoc(doc(db, 'players', editingId), payload);
    } else {
      await addDoc(collection(db, 'players'), {
        ...payload,
        createdAt: serverTimestamp(),
      });
    }
  };

  const handleTogglePlayerActive = async (player: Player) => {
    if (!db || !isAdmin) return;
    await updateDoc(doc(db, 'players', player.id), {
      active: !player.active,
      updatedAt: serverTimestamp(),
    });
  };

  const handleUpdateMonthlyFee = async (fee: number) => {
    if (!db || !isAdmin) return;
    await setDoc(
      doc(db, 'settings', 'treasury'),
      {
        monthlyFee: fee,
        currency: 'RD$',
        teamName: 'Titans Flag Football',
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  };

  const handleUpdateUserStatus = async (uid: string, status: UserStatus) => {
    if (!db || !isAdmin) return;
    await updateDoc(doc(db, 'users', uid), { status });
  };

  // 1. Firebase aún no configurado en .env
  if (!isFirebaseConfigured) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-white px-4 text-[#0A0A0A] dark:bg-[#0A0A0A] dark:text-white">
        <div className="titans-card w-full max-w-md p-6 text-center">
          <AlertTriangle className="mx-auto h-10 w-10 text-[#C81E2B]" />
          <h1 className="mt-4 text-lg font-extrabold">
            Configuración de Firebase pendiente
          </h1>
          <p className="mt-2 text-sm text-[#737373] dark:text-[#D4D4D4]">
            Agrega tus credenciales de <code>titans-flag-football</code> en el archivo{' '}
            <code>.env</code> (basado en <code>.env.example</code>) y reinicia el
            servidor para habilitar Auth y Firestore.
          </p>
          <Link
            to="/"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#0A0A0A] px-4 py-2.5 text-xs font-semibold text-white dark:bg-white dark:text-[#0A0A0A]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Volver al inicio</span>
          </Link>
        </div>
      </div>
    );
  }

  // 2. Cargando estado de sesión
  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white text-[#0A0A0A] dark:bg-[#0A0A0A] dark:text-white">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-7 w-7 animate-spin text-[#C81E2B]" />
          <p className="text-xs font-medium text-[#737373] dark:text-[#A3A3A3]">
            Verificando sesión...
          </p>
        </div>
      </div>
    );
  }

  // 3. No autenticado -> Pantalla exclusiva Google Sign-In
  if (!firebaseUser) {
    return (
      <div className="flex min-h-screen flex-col bg-white text-[#0A0A0A] dark:bg-[#0A0A0A] dark:text-white">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#737373] hover:text-[#0A0A0A] dark:text-[#A3A3A3] dark:hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Volver a Titans</span>
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-center px-4 pb-12">
          <div className="titans-card w-full max-w-md p-8 text-center">
            <BrandLogo variant="hero" className="mx-auto mb-6" />
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C81E2B]">
              Acceso Privado
            </p>
            <h1 className="mt-2 text-2xl font-black tracking-tight">
              Tesorería del Equipo
            </h1>
            <p className="mt-2 text-sm text-[#737373] dark:text-[#D4D4D4]">
              Inicia sesión con tu cuenta de Google autorizada para consultar los
              aportes, movimientos y balance de caja.
            </p>

            {authError && (
              <div className="mt-4 rounded-lg border border-[#C81E2B]/40 bg-[#C81E2B]/10 px-3 py-2 text-xs font-medium text-[#C81E2B]">
                {authError}
              </div>
            )}

            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              className="mt-6 inline-flex w-full items-center justify-center gap-3 rounded-lg bg-[#0A0A0A] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#C81E2B] dark:bg-white dark:text-[#0A0A0A] dark:hover:bg-[#C81E2B] dark:hover:text-white"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M21.35 11.1h-9.17v2.98h5.27c-.23 1.38-1.56 4.05-5.27 4.05-3.17 0-5.76-2.62-5.76-5.85s2.59-5.85 5.76-5.85c1.81 0 3.02.77 3.71 1.43l2.53-2.44C16.79 3.9 14.68 3 12.18 3 7.03 3 2.86 7.17 2.86 12.32s4.17 9.32 9.32 9.32c5.38 0 8.95-3.78 8.95-9.11 0-.61-.07-1.08-.18-1.43z"
                />
              </svg>
              <span>Continuar con Google</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 4. Usuario pendiente o rechazado -> Bloqueo estricto sin mostrar ningún dato
  if (!isApproved) {
    return (
      <div className="flex min-h-screen flex-col bg-white text-[#0A0A0A] dark:bg-[#0A0A0A] dark:text-white">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#737373] hover:text-[#0A0A0A] dark:text-[#A3A3A3] dark:hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Volver al inicio</span>
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-center px-4 pb-12">
          <div className="titans-card w-full max-w-md p-8 text-center">
            <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#C81E2B]/10 text-[#C81E2B]">
              <Clock className="h-6 w-6" />
            </div>
            <h1 className="mt-4 text-xl font-extrabold">Acceso en revisión</h1>
            <p className="mt-3 text-sm leading-relaxed text-[#737373] dark:text-[#D4D4D4]">
              Tu solicitud de acceso está pendiente de aprobación por el
              administrador del equipo
            </p>
            <p className="mt-3 text-xs text-[#737373] dark:text-[#A3A3A3]">
              Cuenta actual: <strong>{profile?.email || firebaseUser.email}</strong>
            </p>

            <button
              type="button"
              onClick={() => void logout()}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[#E5E5E5] px-4 py-2.5 text-sm font-semibold transition-colors hover:border-[#C81E2B] hover:text-[#C81E2B] dark:border-[#262626]"
            >
              <LogOut className="h-4 w-4" />
              <span>Cerrar sesión</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 5. Usuario aprobado (Admin o Miembro Solo Lectura)
  return (
    <div className="min-h-screen bg-white text-[#0A0A0A] transition-colors duration-200 dark:bg-[#0A0A0A] dark:text-white">
      <TreasuryHeader />

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
        {/* Inicialización única segura para el Admin Maestro */}
        {isAdmin &&
          !dataLoading &&
          !permissionDenied &&
          (!settingsExists || !hasInitialBalance) && (
            <InitTreasuryBanner onInitialize={handleInitializeTreasury} />
          )}

        {(dataError || authError) && (
          <div className="space-y-3 rounded-xl border border-[#C81E2B]/40 bg-[#C81E2B]/10 p-4 text-sm text-[#FCA5A5]">
            <p className="font-medium text-white">
              {dataError || authError}
            </p>
            {permissionDenied && (
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => void handleCopyRules()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#C81E2B] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#A81824]"
                >
                  {rulesCopied ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      <span>¡Reglas copiadas!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copiar reglas de Firestore</span>
                    </>
                  )}
                </button>

                <a
                  href="https://console.firebase.google.com/project/titans-flag-football/firestore/rules"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#404040] bg-[#141414] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:border-white"
                >
                  <span>Abrir Reglas en Firebase Console</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            )}
          </div>
        )}

        {/* Barra superior de control de mes, corte y acciones */}
        <section className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="flex flex-wrap items-center gap-3">
            <div>
              <label
                htmlFor="month-selector"
                className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#737373] dark:text-[#A3A3A3]"
              >
                Mes consultado
              </label>
              <select
                id="month-selector"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="rounded-lg border border-[#E5E5E5] bg-white px-3.5 py-2 text-sm font-bold text-[#0A0A0A] outline-none focus:border-[#C81E2B] dark:border-[#262626] dark:bg-[#141414] dark:text-white"
              >
                {availableMonths
                  .slice()
                  .reverse()
                  .map((m) => (
                    <option key={m} value={m}>
                      {formatMonthLabel(m)}
                    </option>
                  ))}
              </select>
            </div>

            <div className="self-end">
              <CutoffIndicator monthKey={selectedMonth} />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setWhatsAppModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-lg border border-[#E5E5E5] bg-[#F5F5F5] px-4 py-2.5 text-xs font-semibold text-[#0A0A0A] transition-colors hover:border-[#C81E2B] dark:border-[#262626] dark:bg-[#141414] dark:text-white dark:hover:border-[#C81E2B]"
            >
              <MessageCircle className="h-4 w-4 text-[#C81E2B]" />
              <span>Compartir pendientes por WhatsApp</span>
            </button>

            {isAdmin && (
              <>
                <button
                  type="button"
                  onClick={() => setRosterModalOpen(true)}
                  className="inline-flex items-center gap-2 rounded-lg border border-[#E5E5E5] bg-white px-4 py-2.5 text-xs font-semibold text-[#0A0A0A] transition-colors hover:border-[#0A0A0A] dark:border-[#262626] dark:bg-[#141414] dark:text-white dark:hover:border-white"
                >
                  <Users className="h-4 w-4" />
                  <span>Roster y Cuota</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setEditingTx(null);
                    setTxModalOpen(true);
                  }}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#C81E2B] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#A81824]"
                >
                  <Plus className="h-4 w-4" />
                  <span>Registrar movimiento</span>
                </button>
              </>
            )}
          </div>
        </section>

        {dataLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-7 w-7 animate-spin text-[#C81E2B]" />
          </div>
        ) : (
          <>
            <KpiGrid
              globalSummary={globalSummary}
              monthSummary={monthSummary}
              monthlyFee={settings.monthlyFee}
            />

            <TreasuryCharts data={monthlySeries} />

            <PlayersStatusTable
              monthSummary={monthSummary}
              transactions={transactions}
              monthlyFee={settings.monthlyFee}
            />

            <TransactionsHistory
              transactions={transactions}
              availableMonths={availableMonths}
              isAdmin={isAdmin}
              onEdit={(tx) => {
                setEditingTx(tx);
                setTxModalOpen(true);
              }}
              onDelete={handleDeleteTransaction}
            />

            {isAdmin && (
              <UsersApprovalPanel
                users={usersList}
                onUpdateStatus={handleUpdateUserStatus}
              />
            )}
          </>
        )}
      </main>

      {/* Modales */}
      {isAdmin && (
        <>
          <TransactionModal
            open={txModalOpen}
            editingTransaction={editingTx}
            defaultMonth={selectedMonth}
            monthlyFee={settings.monthlyFee}
            players={players}
            onClose={() => {
              setTxModalOpen(false);
              setEditingTx(null);
            }}
            onSave={handleSaveTransaction}
          />

          <RosterManagerModal
            open={rosterModalOpen}
            players={players}
            monthlyFee={settings.monthlyFee}
            onClose={() => setRosterModalOpen(false)}
            onSavePlayer={handleSavePlayer}
            onTogglePlayerActive={handleTogglePlayerActive}
            onUpdateMonthlyFee={handleUpdateMonthlyFee}
          />
        </>
      )}

      <WhatsAppShareModal
        open={whatsAppModalOpen}
        globalBalance={globalSummary.globalBalance}
        monthSummary={monthSummary}
        onClose={() => setWhatsAppModalOpen(false)}
      />
    </div>
  );
};

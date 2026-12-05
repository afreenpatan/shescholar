import { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import type {
  LanguageCode,
  NotificationItem,
  StudentProfile,
  UserAccount,
} from './types/sheScholar';
import { api, setAuthToken } from './services/api';
import { translate } from './lib/i18n';
import { Navbar, type AppRoute } from './components/Navbar';
import { AssistantDrawer } from './components/AssistantDrawer';
import { LandingPage } from './pages/LandingPage';
import { AuthPage } from './pages/AuthPage';
import { OnboardingPage } from './pages/OnboardingPage';
import { DashboardPage } from './pages/DashboardPage';
import { OpportunitiesPage } from './pages/OpportunitiesPage';
import { OpportunityDetailPage } from './pages/OpportunityDetailPage';
import { SavedTrackerPage } from './pages/SavedTrackerPage';
import { ResourcesPage } from './pages/ResourcesPage';
import { ProfilePage } from './pages/ProfilePage';
import { AdminPage } from './pages/AdminPage';

export default function App() {
  const [route, setRoute] = useState<AppRoute>('landing');
  const [previousRoute, setPreviousRoute] = useState<AppRoute>('opportunities');
  const [selectedOpportunityId, setSelectedOpportunityId] = useState<string>('');
  const [exploreQuery, setExploreQuery] = useState('');
  const [exploreType, setExploreType] = useState('All');

  const [user, setUser] = useState<UserAccount | null>(null);
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [language, setLanguage] = useState<LanguageCode>('en');
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [toast, setToast] = useState<string>('');

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => {
      setToast((curr) => (curr === msg ? '' : curr));
    }, 3200);
  }

  async function refreshNotifications() {
    if (!user || user.role === 'admin') return;
    try {
      const res = await api.getNotifications();
      setNotifications(res.notifications);
    } catch {
      // silent
    }
  }

  useEffect(() => {
    void refreshNotifications();
  }, [user?.id, route]);

  function navigateTo(next: AppRoute) {
    if (next !== 'detail') {
      setPreviousRoute(next);
    }
    if ((next === 'dashboard' || next === 'saved' || next === 'profile' || next === 'onboarding') && !user) {
      setRoute('auth');
      return;
    }
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleViewOpportunity(id: string) {
    if (route !== 'detail') {
      setPreviousRoute(route);
    }
    setSelectedOpportunityId(id);
    setRoute('detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleExploreCategory(type: string) {
    setExploreType(type);
    setExploreQuery('');
    navigateTo('opportunities');
  }

  function handleFilterInterest(interest: string) {
    setExploreQuery(interest);
    setExploreType('All');
    navigateTo('opportunities');
  }

  async function handleToggleSave(id: string, currentlySaved: boolean) {
    if (!user) {
      showToast('Sign in or launch the Demo Profile to save opportunities.');
      navigateTo('auth');
      return;
    }
    try {
      if (currentlySaved) {
        await api.unsaveOpportunity(id);
        showToast('Removed from saved opportunities.');
      } else {
        await api.saveOpportunity(id);
        showToast('Saved to My Opportunities.');
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to update saved state.');
    }
  }

  async function handleMarkNotificationRead(notifId: string) {
    await api.markNotificationRead(notifId);
    setNotifications((prev) => prev.map((n) => (n.id === notifId ? { ...n, read: true } : n)));
  }

  function handleLogout() {
    setAuthToken(null);
    setUser(null);
    setProfile(null);
    setNotifications([]);
    setRoute('landing');
    showToast('Signed out.');
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF9FC] text-[#181424]">
      <Navbar
        currentRoute={route}
        user={user}
        language={language}
        notifications={notifications}
        onNavigate={navigateTo}
        onChangeLanguage={setLanguage}
        onMarkNotificationRead={(id) => void handleMarkNotificationRead(id)}
        onLogout={handleLogout}
      />

      <main className="flex-1">
        {route === 'landing' && (
          <LandingPage
            language={language}
            onNavigate={navigateTo}
            onExploreCategory={handleExploreCategory}
          />
        )}

        {route === 'auth' && (
          <AuthPage
            onSuccess={(loggedUser, loadedProfile, goToOnboarding) => {
              setUser(loggedUser);
              setProfile(loadedProfile);
              if (loadedProfile?.preferredLanguage) {
                setLanguage(loadedProfile.preferredLanguage);
              }
              setRoute(goToOnboarding ? 'onboarding' : 'dashboard');
            }}
          />
        )}

        {route === 'onboarding' && (
          <OnboardingPage
            initialProfile={profile}
            onComplete={(savedProfile) => {
              setProfile(savedProfile);
              setRoute('dashboard');
              showToast('Profile saved. Here are your personalized matches.');
            }}
          />
        )}

        {route === 'dashboard' && (
          <DashboardPage
            profile={profile}
            language={language}
            onNavigate={navigateTo}
            onViewOpportunity={handleViewOpportunity}
            onFilterInterest={handleFilterInterest}
            onToggleSave={handleToggleSave}
            onOpenAssistant={() => setAssistantOpen(true)}
          />
        )}

        {route === 'opportunities' && (
          <OpportunitiesPage
            language={language}
            initialQuery={exploreQuery}
            initialType={exploreType}
            onViewOpportunity={handleViewOpportunity}
            onToggleSave={handleToggleSave}
          />
        )}

        {route === 'detail' && selectedOpportunityId && (
          <OpportunityDetailPage
            opportunityId={selectedOpportunityId}
            user={user}
            language={language}
            onBack={() => navigateTo(previousRoute === 'detail' ? 'opportunities' : previousRoute)}
            onRequireAuth={() => navigateTo('auth')}
            onToggleSave={handleToggleSave}
          />
        )}

        {route === 'saved' && (
          <SavedTrackerPage
            onViewOpportunity={handleViewOpportunity}
            onExplore={() => navigateTo('opportunities')}
            onToggleSave={handleToggleSave}
          />
        )}

        {route === 'resources' && <ResourcesPage />}

        {route === 'profile' && (
          <ProfilePage
            profile={profile}
            language={language}
            onProfileUpdated={setProfile}
            onChangeLanguage={setLanguage}
            onOpenOnboarding={() => navigateTo('onboarding')}
          />
        )}

        {route === 'admin' && (
          <AdminPage
            user={user}
            onAdminAuthenticated={(adminUser) => {
              setUser(adminUser);
              showToast('Signed in to SheScholar Admin Console.');
            }}
          />
        )}
      </main>

      {/* Quiet Footer with Safety Notice */}
      <footer className="border-t border-[#E6E2EE] bg-white py-8 pb-20 md:pb-8">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 px-4 text-xs text-[#524C63] sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div>
            <span className="font-display font-bold text-[#181424]">SheScholar</span>
            <span aria-hidden="true"> · </span>
            <span>{translate(language, 'safety.notice')}</span>
          </div>
          <div className="flex flex-wrap gap-4 shrink-0">
            <button type="button" onClick={() => navigateTo('opportunities')} className="hover:text-[#181424]">
              Opportunities
            </button>
            <button type="button" onClick={() => navigateTo('resources')} className="hover:text-[#181424]">
              Scam Protection &amp; Guides
            </button>
            <button type="button" onClick={() => navigateTo('admin')} className="hover:text-[#181424]">
              Admin Verification
            </button>
          </div>
        </div>
      </footer>

      {/* Floating Assistant Trigger on authenticated / discovery screens */}
      {(route === 'dashboard' || route === 'opportunities' || route === 'detail') && !assistantOpen && (
        <button
          type="button"
          onClick={() => setAssistantOpen(true)}
          className="fixed bottom-18 right-4 z-30 inline-flex items-center gap-2 rounded-xl border border-[#4A1D6B]/30 bg-[#4A1D6B] px-4 py-2.5 text-xs font-semibold text-white shadow-lg transition-settle hover:bg-[#381453] md:bottom-6 md:right-6"
        >
          <Sparkles className="h-4 w-4" />
          <span>SheScholar Assistant</span>
        </button>
      )}

      <AssistantDrawer
        open={assistantOpen}
        onClose={() => setAssistantOpen(false)}
        onViewOpportunity={handleViewOpportunity}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 left-1/2 z-50 -translate-x-1/2 rounded-lg bg-[#181424] px-4 py-2.5 text-xs font-medium text-white shadow-lg md:bottom-6"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

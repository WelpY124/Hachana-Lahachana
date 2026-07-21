import React, { useEffect } from 'react';
import TrollVideo from './components/TrollVideo';
import HistoryScreen from './screens/HistoryScreen';
import MenuScreen from './screens/MenuScreen';
import QuestionsScreen from './screens/QuestionsScreen';
import QuizScreen from './screens/QuizScreen';
import SettingsScreen from './screens/SettingsScreen';
import SummaryScreen from './screens/SummaryScreen';
import { useQuizStore } from './store';

const App: React.FC = () => {
  const screen = useQuizStore((state) => state.screen);
  const setScreen = useQuizStore((state) => state.setScreen);
  const isDarkMode = useQuizStore((state) => state.settings.isDarkMode);
  const showTrollVideo = useQuizStore((state) => state.showTrollVideo);
  const hideTrollVideo = useQuizStore((state) => state.hideTrollVideo);

  // Redirect any persisted legacy LOGIN screen to the menu.
  useEffect(() => {
    if ((screen as string) === 'LOGIN') {
      setScreen('MENU');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync dark mode class with state
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  return (
    <div className="min-h-screen bg-[#F2F2F7] dark:bg-slate-950 transition-colors duration-300 selection:bg-blue-100 dark:selection:bg-blue-900/40">
      <div className="h-full">
        {screen === 'MENU' && <MenuScreen />}
        {screen === 'QUIZ' && <QuizScreen />}
        {screen === 'SUMMARY' && <SummaryScreen />}
        {screen === 'SETTINGS' && <SettingsScreen />}
        {screen === 'HISTORY' && <HistoryScreen />}
        {screen === 'QUESTIONS' && <QuestionsScreen />}
      </div>
      {showTrollVideo && <TrollVideo onEnded={hideTrollVideo} />}
    </div>
  );
};

export default App;

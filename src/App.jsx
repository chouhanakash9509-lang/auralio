import { ThemeProvider } from './hooks/useTheme.jsx';
import ErrorBoundary from './components/ErrorBoundary';
import VirtualStudio from './components/VirtualStudio';

/**
 * App Component - Full Virtual Studio with all instruments
 * 
 * Contains all singing accompaniment instruments:
 * - Piano, Guitar, Ukulele, Harmonium
 * - Tabla, Dholak, Cajon, Drum Kit
 * - Flute, Violin, Synth
 */
function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <VirtualStudio />
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
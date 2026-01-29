import { useState, useMemo } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Container,
  Box,
  ThemeProvider,
  createTheme,
  CssBaseline,
  Chip,
  IconButton,
  Tooltip,
} from '@mui/material';
import TaskAltIcon from '@mui/icons-material/TaskAlt';
import LightModeIcon from '@mui/icons-material/LightMode';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import TaskManager from './TaskManager';

function App() {
  // Theme mode state - starts with light
  const [mode, setMode] = useState('light');

  // Toggle theme
  const toggleTheme = () => {
    setMode(prev => prev === 'dark' ? 'light' : 'dark');
  };

  // Create theme based on mode
  const theme = useMemo(() => createTheme({
    palette: {
      mode: mode,
      primary: {
        main: '#1976d2',
      },
      secondary: {
        main: '#f50057',
      },
      ...(mode === 'dark' ? {
        background: {
          default: '#0a1929',
          paper: '#132f4c',
        },
      } : {
        background: {
          default: '#f5f5f5',
          paper: '#ffffff',
        },
      }),
      success: {
        main: '#4caf50',
      },
      warning: {
        main: '#ff9800',
      },
    },
    typography: {
      fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
    },
    components: {
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: 'none',
          },
        },
      },
    },
  }), [mode]);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
        {/* Header */}
        <AppBar position="static" elevation={1} sx={{ bgcolor: 'background.paper' }}>
          <Toolbar>
            <TaskAltIcon sx={{ mr: 2, color: 'primary.main' }} />
            <Typography variant="h6" sx={{ color: 'primary.main', fontWeight: 600, flexGrow: 1 }}>
              Task Manager
            </Typography>

            {/* Theme Toggle Button */}
            <Tooltip title={`Switch to ${mode === 'dark' ? 'light' : 'dark'} mode`}>
              <IconButton onClick={toggleTheme} color="primary" sx={{ mr: 2 }}>
                {mode === 'dark' ? <LightModeIcon /> : <DarkModeIcon />}
              </IconButton>
            </Tooltip>

            <Chip
              label="React 19 Hooks Demo"
              size="small"
              color="primary"
              variant="outlined"
            />
          </Toolbar>
        </AppBar>

        {/* Main Content */}
        <Container maxWidth="md" sx={{ py: 4 }}>
          <TaskManager />
        </Container>
      </Box>
    </ThemeProvider>
  );
}

export default App;

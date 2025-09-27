import React, { useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View, ActivityIndicator } from 'react-native';

import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import AppNavigator from './src/navigation/AppNavigator';

// --- NEW: We need to import our UserProvider to make user data available ---
import { UserProvider } from './src/context/UserContext';

const Stack = createNativeStackNavigator();

// We create AppContent so it can be wrapped by the UserProvider
const AppContent = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  // The 'email' parameter is now needed to pass to the UserProvider
  const handleLoginSuccess = (email: string) => {
    // In a real app, we would set the email in our UserContext here.
    // For now, we just set the login state.
    setIsLoggedIn(true);
  };
  const handleLogout = () => {
    setIsLoggedIn(false);
  };

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!isLoggedIn ? (
          // If NOT logged in, show the Auth flow
          <>
            <Stack.Screen name="Login">
              {(props) => <LoginScreen {...props} onLoginSuccess={handleLoginSuccess} />}
            </Stack.Screen>
            <Stack.Screen name="Register" component={RegisterScreen} />
          </>
        ) : (
          // If logged in, show the main app
          <Stack.Screen name="App">
            {(props) => <AppNavigator {...props} onLogout={handleLogout} />}
          </Stack.Screen>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}


function App(): React.JSX.Element {
  // The UserProvider wraps the main content
  return (
    <UserProvider>
      <AppContent />
    </UserProvider>
  );
}

export default App;
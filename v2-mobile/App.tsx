import { NavigationContainer } from '@react-navigation/native';
import { AuthProvider } from './src/context/AuthContext';
import { PharmacieProvider } from './src/context/PharmacieContext';
import RootNavigator from './src/navigation/RootNavigator';

export default function App() {
  return (
    <AuthProvider>
      <PharmacieProvider>
        <NavigationContainer>
          <RootNavigator />
        </NavigationContainer>
      </PharmacieProvider>
    </AuthProvider>
  );
}

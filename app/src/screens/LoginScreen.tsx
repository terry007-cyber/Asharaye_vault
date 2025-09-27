import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, Alert, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import * as Keychain from 'react-native-keychain';
import ReactNativeBiometrics from 'react-native-biometrics';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';

const LoginScreen = ({ navigation, onLoginSuccess }: { navigation: any, onLoginSuccess: (email: string) => void }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPasswordFields, setShowPasswordFields] = useState(true);
  const [biometricUserEmail, setBiometricUserEmail] = useState<string | null>(null);

  useEffect(() => {
    const checkBiometrics = async () => {
      const rnBiometrics = new ReactNativeBiometrics();
      const { keysExist } = await rnBiometrics.biometricKeysExist();
      if (keysExist) {
        const savedEmail = await AsyncStorage.getItem('@biometricUserEmail');
        if (savedEmail) {
          setBiometricUserEmail(savedEmail);
          setShowPasswordFields(false);
        }
      }
    };
    checkBiometrics();
  }, []);

  const handleBiometricLogin = async () => {
    if (!biometricUserEmail) return;
    const rnBiometrics = new ReactNativeBiometrics();
    const payload = `login_asharaye_${Date.now()}`;
    try {
      const { signature } = await rnBiometrics.createSignature({
        promptMessage: 'Unlock Asharaye Vault',
        payload: payload,
      });
      if (signature) {
        onLoginSuccess(biometricUserEmail);
      }
    } catch (error) {
      Alert.alert("Biometric Failed", "The biometric scan did not succeed.");
    }
  };

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert("Validation Error", "Please provide both email and password.");
      return;
    }
    setIsLoading(true);
    try {
      const credentials = await Keychain.getGenericPassword({ service: email });
      if (!credentials) {
        throw new Error("No vault found for this email. Please register first.");
      }
      if (password !== credentials.password) {
        throw new Error("Incorrect master password.");
      }
      onLoginSuccess(email);
    } catch (error: any) {
      setIsLoading(false);
      Alert.alert("Login Failed", error.message);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <Text style={styles.title}>Unlock Your Vault</Text>
      
      {!showPasswordFields && biometricUserEmail ? (
        <View style={styles.biometricContainer}>
          <Text style={styles.biometricInfoText}>Biometric login enabled for:</Text>
          <Text style={styles.biometricEmailText}>{biometricUserEmail}</Text>
          <TouchableOpacity style={styles.biometricButton} onPress={handleBiometricLogin}>
            <Icon name="fingerprint" size={24} color="#fff" />
            <Text style={styles.biometricButtonText}>Login with Biometrics</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setShowPasswordFields(true)}>
            <Text style={styles.switchLoginText}>Use a different account?</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Email Address</Text>
            <TextInput style={styles.input} placeholder="you@example.com" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
          </View>
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Master Password</Text>
            <TextInput style={styles.input} placeholder="••••••••" value={password} onChangeText={setPassword} secureTextEntry={true} />
          </View>
          <TouchableOpacity style={styles.button} onPress={handleLogin} disabled={isLoading}>
            {isLoading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Unlock with Password</Text>}
          </TouchableOpacity>
        </>
      )}
      
      <TouchableOpacity style={styles.registerButton} onPress={() => navigation.navigate('Register')}>
        <Text style={styles.registerButtonText}>Don't have a vault? Create one</Text>
      </TouchableOpacity>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 20, backgroundColor: '#f5f5f5' },
  title: { fontSize: 28, fontWeight: 'bold', textAlign: 'center', marginBottom: 40, color: '#333' },
  biometricContainer: { width: '100%', alignItems: 'center' },
  biometricInfoText: { fontSize: 16, color: '#666', marginBottom: 5 },
  biometricEmailText: { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 20 },
  biometricButton: { backgroundColor: '#28a745', padding: 15, borderRadius: 8, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', width: '100%' },
  biometricButtonText: { color: '#fff', fontWeight: 'bold', fontSize: 16, marginLeft: 10 },
  switchLoginText: { marginTop: 25, color: '#007bff', fontWeight: 'bold' },
  inputContainer: { width: '100%', marginBottom: 20 },
  label: { fontSize: 14, color: '#333', marginBottom: 5 },
  input: { backgroundColor: '#fff', paddingHorizontal: 15, paddingVertical: 10, borderRadius: 8, borderWidth: 1, borderColor: '#ddd', fontSize: 16, color: '#000' },
  button: { backgroundColor: '#007bff', padding: 15, borderRadius: 8, alignItems: 'center', width: '100%' },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  registerButton: { position: 'absolute', bottom: 40, alignSelf: 'center' },
  registerButtonText: { color: '#007bff', fontWeight: 'bold' }
});

export default LoginScreen;
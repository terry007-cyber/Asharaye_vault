import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, Alert, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import * as Keychain from 'react-native-keychain';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const RegisterScreen = ({ navigation }: { navigation: any }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isConfirmPasswordVisible, setIsConfirmPasswordVisible] = useState(false);

  const handleRegister = async () => {
    if (password !== confirmPassword) {
      Alert.alert("Validation Error", "Passwords do not match!");
      return;
    }
    if (password.length < 6) {
        Alert.alert("Validation Error", "Password must be at least 6 characters long.");
        return;
    }
    setIsLoading(true);
    try {
      await Keychain.setGenericPassword(email, password, { service: email });
      setIsLoading(false);
      Alert.alert(
        "Success!",
        "Your local vault has been created. You can now log in.",
        [{ text: "OK", onPress: () => navigation.navigate('Login') }]
      );
    } catch (error: any) {
      setIsLoading(false);
      Alert.alert("Registration Failed", "Could not save credentials to the device. Please try again.");
      console.error("Keychain error:", error);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <Text style={styles.title}>Create Your Local Vault</Text>
      <Text style={styles.subtitle}>Your data will be stored securely on this device only.</Text>
      
      <View style={styles.inputContainer}>
        <Text style={styles.label}>Email Address (for identification)</Text>
        <TextInput style={styles.input} placeholder="you@example.com" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
      </View>
      
      <View style={styles.inputContainer}>
        <Text style={styles.label}>Master Password (at least 6 characters)</Text>
        <View style={styles.passwordInputContainer}>
          <TextInput 
            style={styles.passwordInput} 
            placeholder="••••••••" 
            value={password} 
            onChangeText={setPassword} 
            secureTextEntry={!isPasswordVisible}
          />
          <TouchableOpacity 
            style={styles.toggleButton} 
            onPress={() => setIsPasswordVisible(!isPasswordVisible)}
          >
            <Icon name={isPasswordVisible ? "eye-off" : "eye"} size={24} color="#888" />
          </TouchableOpacity>
        </View>
      </View>
      
      <View style={styles.inputContainer}>
        <Text style={styles.label}>Confirm Master Password</Text>
        <View style={styles.passwordInputContainer}>
          <TextInput 
            style={styles.passwordInput} 
            placeholder="••••••••" 
            value={confirmPassword} 
            onChangeText={setConfirmPassword} 
            secureTextEntry={!isConfirmPasswordVisible}
          />
          <TouchableOpacity 
            style={styles.toggleButton} 
            onPress={() => setIsConfirmPasswordVisible(!isConfirmPasswordVisible)}
          >
            <Icon name={isConfirmPasswordVisible ? "eye-off" : "eye"} size={24} color="#888" />
          </TouchableOpacity>
        </View>
      </View>

      <TouchableOpacity style={styles.button} onPress={handleRegister} disabled={isLoading}>
        {isLoading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Create Vault</Text>}
      </TouchableOpacity>
      
      <TouchableOpacity style={[styles.button, styles.secondaryButton]} onPress={() => navigation.navigate('Login')}>
        <Text style={[styles.buttonText, styles.secondaryButtonText]}>Already have a vault? Login</Text>
      </TouchableOpacity>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 20, backgroundColor: '#f5f5f5' },
  title: { fontSize: 28, fontWeight: 'bold', textAlign: 'center', marginBottom: 10, color: '#333' },
  subtitle: { fontSize: 16, textAlign: 'center', color: '#666', marginBottom: 40 },
  inputContainer: { width: '100%', marginBottom: 20 },
  label: { fontSize: 14, color: '#333', marginBottom: 5 },
  input: { 
    backgroundColor: '#fff', 
    paddingHorizontal: 15, 
    paddingVertical: 10, 
    borderRadius: 8, 
    borderWidth: 1, 
    borderColor: '#ddd', 
    fontSize: 16, 
    color: '#000' 
  },
  passwordInputContainer: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: '#fff', 
    borderRadius: 8, 
    borderWidth: 1, 
    borderColor: '#ddd' 
  },
  passwordInput: { 
    flex: 1, 
    paddingHorizontal: 15, 
    paddingVertical: 10, 
    fontSize: 16, 
    color: '#000' 
  },
  toggleButton: { 
    padding: 10,
  },
  button: { backgroundColor: '#007bff', padding: 15, borderRadius: 8, alignItems: 'center', marginTop: 10 },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  secondaryButton: { backgroundColor: 'transparent', borderWidth: 1, borderColor: '#007bff' },
  secondaryButtonText: { color: '#007bff' }
});

export default RegisterScreen;
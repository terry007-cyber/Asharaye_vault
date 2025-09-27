import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, SafeAreaView } from 'react-native';
import ReactNativeBiometrics from 'react-native-biometrics';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import ChangePasswordModal from '../components/ChangePasswordModal';

const SettingsScreen = ({ onLogout }: { onLogout: () => void }) => {
  const [biometricsEnabled, setBiometricsEnabled] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);

  useEffect(() => {
    const checkBiometricStatus = async () => {
      const rnBiometrics = new ReactNativeBiometrics();
      const { keysExist } = await rnBiometrics.biometricKeysExist();
      setBiometricsEnabled(keysExist);
    };
    checkBiometricStatus();
  }, []);

  const handleEnableBiometrics = async () => {
    const rnBiometrics = new ReactNativeBiometrics();
    try {
      await rnBiometrics.createKeys();
      Alert.alert("Success!", "Biometric unlock has been enabled.");
      setBiometricsEnabled(true);
    } catch (e) {
      Alert.alert("Error", "Could not set up biometric unlock.");
    }
  };

  const handleDisableBiometrics = async () => {
    Alert.alert( "Disable Biometrics", "Are you sure you want to disable biometric unlock?", [
        { text: "Cancel", style: "cancel" },
        { text: "Yes, Disable", style: "destructive", onPress: async () => {
            const rnBiometrics = new ReactNativeBiometrics();
            try {
              await rnBiometrics.deleteKeys();
              await AsyncStorage.removeItem('@biometricUserEmail');
              Alert.alert("Success!", "Biometric unlock has been disabled.");
              setBiometricsEnabled(false);
            } catch (e) { Alert.alert("Error", "Could not disable biometric unlock."); }
          },
        },
      ]
    );
  };
  
  return (
    <SafeAreaView style={styles.container}>
      <ChangePasswordModal 
        visible={isModalVisible}
        onClose={() => setIsModalVisible(false)}
      />
      <View style={styles.header}>
        <Text style={styles.title}>Settings</Text>
      </View>

      <View style={styles.settingsList}>
        <Text style={styles.sectionTitle}>Security</Text>
        
        <View style={styles.settingItem}>
          <Icon name="fingerprint" size={24} color="#333" />
          <Text style={styles.settingText}>Biometric Unlock</Text>
          <TouchableOpacity
            style={[styles.toggleButton, biometricsEnabled ? styles.toggleButtonDisabled : styles.toggleButtonEnabled]}
            onPress={biometricsEnabled ? handleDisableBiometrics : handleEnableBiometrics}
          >
            <Text style={styles.toggleButtonText}>
              {biometricsEnabled ? 'Disable' : 'Enable'}
            </Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.settingItem} onPress={() => setIsModalVisible(true)}>
            <Icon name="lock-reset" size={24} color="#333" />
            <Text style={styles.settingText}>Change Master Password</Text>
            <Icon name="chevron-right" size={24} color="#ccc" />
        </TouchableOpacity>
      </View>
      
      <View style={styles.logoutSection}>
        <TouchableOpacity style={styles.logoutButton} onPress={onLogout}>
          <Text style={styles.logoutButtonText}>Logout</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  header: { backgroundColor: '#fff', paddingTop: 20, paddingBottom: 15, paddingHorizontal: 20, borderBottomWidth: 1, borderBottomColor: '#eee', },
  title: { fontSize: 24, fontWeight: 'bold', color: '#333', },
  settingsList: { marginTop: 20, },
  sectionTitle: { fontSize: 14, fontWeight: 'bold', color: '#888', textTransform: 'uppercase', paddingHorizontal: 20, marginBottom: 10, },
  settingItem: { backgroundColor: '#fff', flexDirection: 'row', alignItems: 'center', padding: 20, borderBottomWidth: 1, borderBottomColor: '#eee', },
  settingText: { fontSize: 16, marginLeft: 15, flex: 1, },
  toggleButton: { paddingVertical: 8, paddingHorizontal: 15, borderRadius: 20, },
  toggleButtonEnabled: { backgroundColor: '#28a745', },
  toggleButtonDisabled: { backgroundColor: '#d9534f', },
  toggleButtonText: { color: '#fff', fontWeight: 'bold', fontSize: 14, },
  logoutSection: { marginTop: 40, paddingHorizontal: 20, },
  logoutButton: { backgroundColor: '#d9534f', padding: 15, borderRadius: 8, alignItems: 'center', },
  logoutButtonText: { color: '#fff', fontWeight: 'bold', fontSize: 16, },
});

export default SettingsScreen;
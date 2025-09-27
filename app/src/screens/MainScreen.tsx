import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, SectionList, FlatList, SafeAreaView, TextInput } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons'; 
import FilePickerManager, { FilePickerResult } from 'react-native-file-picker';
import RNFS from 'react-native-fs';
import FileViewer from 'react-native-file-viewer';
import { useUser } from '../context/UserContext';

interface VaultFile {
  name: string;
  path: string;
  icon: string;
  size: number;
  dateAdded?: Date;
}

interface FileSection {
  title: string;
  data: VaultFile[];
}

const MainScreen = ({ onLogout }: { onLogout: () => void }) => {
  const { userDirectory } = useUser();
  const userVaultPath = `${RNFS.DocumentDirectoryPath}/${userDirectory}`;

  const [sections, setSections] = useState<FileSection[]>([]);
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [searchQuery, setSearchQuery] = useState('');

  // --- ADDED TYPES ---
  const formatBytes = (bytes: number, decimals = 2): string => {
    if (!+bytes) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
  };

  const formatDate = (date?: Date): string => {
    if (!date || !(date instanceof Date) || isNaN(date.getTime())) { return ''; }
    return date.toLocaleString();
  };

  const getFileInfo = (fileName: string): { category: string, icon: string } => {
    const extension = fileName.split('.').pop()?.toLowerCase();
    if (!extension) return { category: 'Other', icon: 'file-question-outline' };
    if (['jpg', 'jpeg', 'png', 'gif'].includes(extension)) return { category: 'Images', icon: 'file-image-outline' };
    if (['pdf'].includes(extension)) return { category: 'Documents', icon: 'file-pdf-box' };
    if (['doc', 'docx'].includes(extension)) return { category: 'Documents', icon: 'file-word-outline' };
    if (['txt'].includes(extension)) return { category: 'Documents', icon: 'file-document-outline' };
    if (['mp3', 'wav', 'aac'].includes(extension)) return { category: 'Audio', icon: 'file-music-outline' };
    if (['mp4', 'mov', 'avi'].includes(extension)) return { category: 'Videos', icon: 'file-video-outline' };
    return { category: 'Other', icon: 'file-outline' };
  };

  const loadFiles = useCallback(async () => {
    if (!userDirectory) return;
    try {
      await RNFS.mkdir(userVaultPath);
      const allFiles = await RNFS.readDir(userVaultPath);
      const userFiles = allFiles.filter(file => !file.name.endsWith('.js') && file.name !== 'datastore').map(file => {
        const { icon } = getFileInfo(file.name);
        return { name: file.name, path: file.path, icon: icon, size: Number(file.size), dateAdded: file.mtime };
      });
      const groupedFiles = userFiles.reduce((acc, file) => {
        const { category } = getFileInfo(file.name);
        if (!acc[category]) { acc[category] = []; }
        acc[category].push(file);
        return acc;
      }, {} as Record<string, VaultFile[]>);
      const sectionsArray = Object.keys(groupedFiles).map(categoryTitle => ({
        title: categoryTitle,
        data: groupedFiles[categoryTitle],
      })).sort((a, b) => a.title.localeCompare(b.title));
      setSections(sectionsArray);
    } catch (error) { console.error('Error loading files:', error); }
  }, [userDirectory]);

  useEffect(() => { loadFiles(); }, [loadFiles]);

  const filteredSections = useMemo(() => {
    if (!searchQuery) return sections;
    return sections.map(section => ({
      ...section,
      data: section.data.filter(file => file.name.toLowerCase().includes(searchQuery.toLowerCase())),
    })).filter(section => section.data.length > 0);
  }, [sections, searchQuery]);

  const handleAddFile = () => {
    if (!userDirectory) return;
    FilePickerManager.showFilePicker({}, async (response: FilePickerResult) => {
      if (response.didCancel || response.error) return;
      const sourcePath = response.uri;
      const fileName = response.fileName;
      Alert.alert("Confirm Move", `Move "${fileName}" into your vault?`, [
        { text: "Cancel", style: "cancel" },
        { text: "Yes, Move It", onPress: async () => {
            try {
              const destinationPath = `${userVaultPath}/${fileName}`;
              await RNFS.moveFile(sourcePath, destinationPath);
              Alert.alert("Success!", `Moved "${fileName}" into your vault.`);
              loadFiles();
            } catch (e) { Alert.alert('Error', 'Failed to move file.'); }
          }}
      ]);
    });
  };

  const handleOpenFile = async (file: VaultFile) => {
    const externalPath = `${RNFS.CachesDirectoryPath}/${file.name}`;
    try {
      await RNFS.copyFile(file.path, externalPath);
      await FileViewer.open(externalPath);
    } catch (error) { Alert.alert('Cannot Open File', 'No app available to open this file.'); }
  };

  const handleDeleteFile = async (fileToDelete: VaultFile) => {
    Alert.alert("Confirm Deletion", `Permanently delete "${fileToDelete.name}"?`, [
      { text: "Cancel", style: "cancel" },
      { text: "Yes, Delete", style: "destructive", onPress: async () => {
          try {
            await RNFS.unlink(fileToDelete.path);
            Alert.alert("Deleted!", `"${fileToDelete.name}" has been deleted.`);
            loadFiles();
          } catch (e) { Alert.alert('Error', 'Could not delete file.'); }
        }}
    ]);
  };

  const handleRestoreFile = async (fileToRestore: VaultFile) => {
    const destinationPath = `${RNFS.DownloadDirectoryPath}/${fileToRestore.name}`;
    Alert.alert("Confirm Restore", `Restore "${fileToRestore.name}" to your public "Downloads" folder?`, [
        { text: "Cancel", style: "cancel" },
        { text: "Yes, Restore", onPress: async () => {
            try {
              await RNFS.moveFile(fileToRestore.path, destinationPath);
              Alert.alert("Success!", `"${fileToRestore.name}" restored to Downloads.`);
              loadFiles();
            } catch (error) { Alert.alert("Error", "Could not restore file."); }
          },
        },
      ]
    );
  };
  
  const renderFileItem = ({ item }: { item: VaultFile }) => {
    const isListView = viewMode === 'list';
    if (!isListView) {
        return (
            <TouchableOpacity onPress={() => handleOpenFile(item)} style={styles.gridItem}>
                <Icon name={item.icon} size={48} color={"#007bff"} />
                <Text style={styles.gridFileName} numberOfLines={2}>{item.name}</Text>
                <Text style={styles.gridFileInfo}>{formatBytes(item.size)}</Text>
            </TouchableOpacity>
        );
    }
    return (
        <TouchableOpacity onPress={() => handleOpenFile(item)} style={styles.fileItemTouchable}>
            <View style={styles.fileItem}>
                <Icon name={item.icon} size={30} color={"#007bff"} />
                <View style={styles.fileTextContainer}>
                    <Text style={styles.fileName} numberOfLines={1}>{item.name}</Text>
                    <Text style={styles.fileInfo}>{formatBytes(item.size)} ・ {formatDate(item.dateAdded)}</Text>
                </View>
                <View style={styles.actionButtons}>
                    <TouchableOpacity onPress={() => handleRestoreFile(item)} style={styles.actionButton}>
                        <Icon name="backup-restore" size={24} color="#28a745" />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => handleDeleteFile(item)} style={styles.actionButton}>
                        <Icon name="trash-can-outline" size={24} color={"#d9534f"} />
                    </TouchableOpacity>
                </View>
            </View>
        </TouchableOpacity>
    );
  };
  
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Asharaye Vault</Text>
        <TouchableOpacity style={styles.logoutButton} onPress={onLogout}>
          <Icon name="logout" size={24} color={"#d9534f"} />
        </TouchableOpacity>
      </View>
      <View style={styles.controlsContainer}>
        <TextInput
          style={styles.searchBar}
          placeholder="Search files..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        <TouchableOpacity style={styles.viewToggleButton} onPress={() => setViewMode(viewMode === 'list' ? 'grid' : 'list')}>
          <Icon name={viewMode === 'list' ? 'view-grid' : 'view-list'} size={24} color="#333" />
        </TouchableOpacity>
      </View>
      {viewMode === 'list' ? (
        <SectionList
          sections={filteredSections}
          renderItem={renderFileItem}
          renderSectionHeader={({ section }) => <Text style={styles.sectionHeader}>{section.title}</Text>}
          keyExtractor={(item, index) => item.path + index}
          style={styles.list}
          ListEmptyComponent={<View style={styles.emptyContainer}><Text style={styles.emptyText}>No files found.</Text></View>}
        />
      ) : (
        <FlatList
          data={filteredSections.flatMap(section => section.data)}
          renderItem={renderFileItem}
          keyExtractor={(item) => item.path}
          numColumns={3}
          style={styles.list}
          ListEmptyComponent={<View style={styles.emptyContainer}><Text style={styles.emptyText}>No files found.</Text></View>}
        />
      )}
      <TouchableOpacity style={styles.fab} onPress={handleAddFile}>
        <Icon name="plus" size={30} color="#fff" />
      </TouchableOpacity>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 20, paddingBottom: 10, borderBottomWidth: 1, borderBottomColor: '#eee', backgroundColor: '#fff' },
  title: { fontSize: 24, fontWeight: 'bold', color: '#333' },
  logoutButton: { padding: 5 },
  controlsContainer: { flexDirection: 'row', padding: 10, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#eee' },
  searchBar: { flex: 1, height: 40, backgroundColor: '#f0f0f0', borderRadius: 8, paddingHorizontal: 15, marginRight: 10 },
  viewToggleButton: { padding: 8, justifyContent: 'center' },
  list: { flex: 1 },
  sectionHeader: { fontSize: 16, fontWeight: 'bold', backgroundColor: '#f5f5f5', paddingVertical: 10, paddingHorizontal: 20, color: '#666', textTransform: 'uppercase' },
  fileItemTouchable: { backgroundColor: '#fff' },
  fileItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, paddingHorizontal: 20, borderBottomWidth: 1, borderBottomColor: '#eee' },
  fileTextContainer: { flex: 1, marginLeft: 15, justifyContent: 'center' },
  fileName: { fontSize: 16, color: '#333', marginBottom: 2 },
  fileInfo: { fontSize: 12, color: '#888' },
  actionButtons: { flexDirection: 'row' },
  actionButton: { padding: 10, marginLeft: 5 },
  gridItem: { flex: 1, margin: 5, padding: 10, borderRadius: 8, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', aspectRatio: 1, borderWidth: 1, borderColor: '#eee' },
  gridFileName: { fontSize: 12, marginTop: 8, textAlign: 'center', color: '#333', paddingHorizontal: 5 },
  gridFileInfo: { fontSize: 10, color: '#888', marginTop: 4 },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 150 },
  emptyText: { fontSize: 18, fontWeight: 'bold', color: '#aaa' },
  fab: { position: 'absolute', right: 30, bottom: 30, width: 60, height: 60, borderRadius: 30, backgroundColor: '#007bff', justifyContent: 'center', alignItems: 'center', elevation: 8 },
});

export default MainScreen;
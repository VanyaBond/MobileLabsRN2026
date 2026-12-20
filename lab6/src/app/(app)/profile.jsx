import { Ionicons } from '@expo/vector-icons';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getAuthErrorMessage, useAuth } from '../../context/AuthContext';
import { getUserProfile, saveUserProfile } from '../../services/userService';
import { COLORS } from '../../theme';

export default function ProfileScreen() {
  const { user, logOut, deleteAccount } = useAuth();

  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [city, setCity] = useState('');
  const [hasProfileDoc, setHasProfileDoc] = useState(false);

  const [loadingProfile, setLoadingProfile] = useState(true);
  const [saving, setSaving] = useState(false);

  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const loadProfile = useCallback(async () => {
    if (!user?.uid) return;

    try {
      setLoadingProfile(true);
      const profile = await getUserProfile(user.uid);
      if (profile) {
        setName(profile.name || '');
        setAge(profile.age !== undefined ? String(profile.age) : '');
        setCity(profile.city || '');
        setHasProfileDoc(true);
      } else {
        setHasProfileDoc(false);
      }
    } catch (error) {
      Alert.alert('Помилка завантаження', error.message);
    } finally {
      setLoadingProfile(false);
    }
  }, [user?.uid]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleSaveProfile = async () => {
    if (!name.trim() || !age.trim() || !city.trim()) {
      Alert.alert('Помилка валідації', 'Будь ласка, заповніть ім’я, вік та місто.');
      return;
    }

    const parsedAge = Number(age);
    if (!Number.isInteger(parsedAge) || parsedAge < 1 || parsedAge > 120) {
      Alert.alert('Некоректний вік', 'Введіть ціле число від 1 до 120.');
      return;
    }

    try {
      setSaving(true);
      await saveUserProfile(user.uid, {
        name,
        age: parsedAge,
        city,
        email: user.email,
      });
      setHasProfileDoc(true);
      Alert.alert('Успіх', 'Дані профілю збережено у Cloud Firestore.');
    } catch (error) {
      Alert.alert('Помилка збереження', error.message);
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    Alert.alert('Вихід із системи', 'Ви дійсно хочете вийти з акаунту?', [
      { text: 'Скасувати', style: 'cancel' },
      {
        text: 'Вийти',
        style: 'destructive',
        onPress: async () => {
          try {
            await logOut();
          } catch (error) {
            Alert.alert('Помилка', getAuthErrorMessage(error));
          }
        },
      },
    ]);
  };

  const handleDeletePress = () => {
    Alert.alert('Видалити акаунт?', 'Ця дія незворотна. Буде видалено як обліковий запис, так і ваш документ у Cloud Firestore.', [
      { text: 'Скасувати', style: 'cancel' },
      {
        text: 'Видалити',
        style: 'destructive',
        onPress: () => {
          setConfirmPassword('');
          setDeleteError('');
          setDeleteModalVisible(true);
        },
      },
    ]);
  };

  const handleConfirmDelete = async () => {
    if (!confirmPassword) {
      setDeleteError('Введіть поточний пароль для підтвердження.');
      return;
    }

    try {
      setDeleting(true);
      setDeleteError('');
      await deleteAccount(confirmPassword);
      setDeleteModalVisible(false);
    } catch (error) {
      setDeleteError(getAuthErrorMessage(error));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <View style={styles.topBar}>
          <Text style={styles.topTitle}>Профіль користувача</Text>
          <Pressable style={styles.logoutBtn} onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={20} color={COLORS.danger} />
            <Text style={styles.logoutText}>Вийти</Text>
          </Pressable>
        </View>

        {loadingProfile ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color={COLORS.primary} />
            <Text style={styles.loadingText}>Завантаження даних з Firestore...</Text>
          </View>
        ) : (
          <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
            <View style={styles.card}>
              <View style={styles.accountHeader}>
                <View style={styles.avatar}>
                  <Ionicons name="person" size={28} color={COLORS.primary} />
                </View>
                <View style={styles.accountInfo}>
                  <Text style={styles.emailText}>{user?.email}</Text>
                  <Text style={styles.uidText} numberOfLines={1}>
                    UID: {user?.uid}
                  </Text>
                </View>
              </View>

              <View style={[styles.statusBadge, hasProfileDoc ? styles.badgeSuccess : styles.badgeWarning]}>
                <Ionicons
                  name={hasProfileDoc ? 'cloud-done-outline' : 'cloud-upload-outline'}
                  size={16}
                  color={hasProfileDoc ? COLORS.success : COLORS.warning}
                />
                <Text style={[styles.statusText, { color: hasProfileDoc ? COLORS.success : COLORS.warning }]}>
                  {hasProfileDoc ? `Документ users/${user?.uid?.slice(0, 8)}... збережено` : 'Профіль ще не заповнено — заповніть форму нижче'}
                </Text>
              </View>
            </View>

            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Персональні дані</Text>

              <Text style={styles.label}>Ім’я</Text>
              <TextInput
                style={styles.input}
                placeholder="Наприклад, Іван"
                placeholderTextColor={COLORS.textMuted}
                value={name}
                onChangeText={setName}
              />

              <Text style={styles.label}>Вік</Text>
              <TextInput
                style={styles.input}
                placeholder="Наприклад, 20"
                placeholderTextColor={COLORS.textMuted}
                value={age}
                onChangeText={setAge}
                keyboardType="numeric"
                maxLength={3}
              />

              <Text style={styles.label}>Місто</Text>
              <TextInput
                style={styles.input}
                placeholder="Наприклад, Житомир"
                placeholderTextColor={COLORS.textMuted}
                value={city}
                onChangeText={setCity}
              />

              <Pressable style={[styles.primaryButton, saving && styles.buttonDisabled]} onPress={handleSaveProfile} disabled={saving}>
                {saving ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <>
                    <Ionicons name="save-outline" size={20} color="#FFFFFF" />
                    <Text style={styles.primaryButtonText}>Зберегти зміни</Text>
                  </>
                )}
              </Pressable>
            </View>

            <View style={[styles.card, styles.dangerCard]}>
              <Text style={styles.dangerTitle}>Керування акаунтом</Text>
              <Text style={styles.dangerSubtitle}>
                Видалення потребує повторної автентифікації паролем. Документ у колекції users буде видалено автоматично.
              </Text>
              <Pressable style={styles.deleteButton} onPress={handleDeletePress}>
                <Ionicons name="trash-outline" size={20} color="#FFFFFF" />
                <Text style={styles.deleteButtonText}>Видалити акаунт</Text>
              </Pressable>
            </View>
          </ScrollView>
        )}
      </KeyboardAvoidingView>

      <Modal visible={deleteModalVisible} transparent animationType="fade" onRequestClose={() => !deleting && setDeleteModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Повторна автентифікація</Text>
            <Text style={styles.modalSubtitle}>Для видалення акаунту введіть пароль від {user?.email}:</Text>

            {deleteError ? (
              <View style={styles.errorBox}>
                <Ionicons name="alert-circle" size={18} color={COLORS.danger} />
                <Text style={styles.errorText}>{deleteError}</Text>
              </View>
            ) : null}

            <TextInput
              style={styles.input}
              placeholder="Поточний пароль"
              placeholderTextColor={COLORS.textMuted}
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry
              autoCapitalize="none"
            />

            <View style={styles.modalActions}>
              <Pressable style={styles.cancelModalBtn} onPress={() => setDeleteModalVisible(false)} disabled={deleting}>
                <Text style={styles.cancelModalText}>Скасувати</Text>
              </Pressable>

              <Pressable style={[styles.confirmDeleteBtn, deleting && styles.buttonDisabled]} onPress={handleConfirmDelete} disabled={deleting}>
                {deleting ? <ActivityIndicator color="#FFFFFF" size="small" /> : <Text style={styles.confirmDeleteText}>Підтвердити</Text>}
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  flex: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  topTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.text,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.dangerLight,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  logoutText: {
    color: COLORS.danger,
    fontWeight: '600',
    fontSize: 14,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  loadingText: {
    color: COLORS.textSecondary,
    fontSize: 14,
  },
  scrollContent: {
    padding: 16,
    gap: 16,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  accountHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  avatar: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: COLORS.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  accountInfo: {
    flex: 1,
  },
  emailText: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },
  uidText: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 14,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  badgeSuccess: {
    backgroundColor: COLORS.successLight,
  },
  badgeWarning: {
    backgroundColor: COLORS.warningLight,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    flex: 1,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 6,
    marginTop: 10,
  },
  input: {
    backgroundColor: COLORS.surfaceAlt,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
    height: 46,
    fontSize: 15,
    color: COLORS.text,
  },
  primaryButton: {
    flexDirection: 'row',
    backgroundColor: COLORS.primary,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginTop: 20,
  },
  buttonDisabled: {
    opacity: 0.65,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  dangerCard: {
    borderColor: COLORS.dangerLight,
  },
  dangerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.danger,
  },
  dangerSubtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 6,
    marginBottom: 14,
    lineHeight: 18,
  },
  deleteButton: {
    flexDirection: 'row',
    backgroundColor: COLORS.danger,
    height: 46,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  deleteButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    justifyContent: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
  },
  modalSubtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 6,
    marginBottom: 14,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.dangerLight,
    padding: 10,
    borderRadius: 10,
    marginBottom: 12,
    gap: 8,
  },
  errorText: {
    flex: 1,
    color: COLORS.danger,
    fontSize: 13,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 16,
  },
  cancelModalBtn: {
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: 10,
    backgroundColor: COLORS.surfaceAlt,
  },
  cancelModalText: {
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  confirmDeleteBtn: {
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 10,
    backgroundColor: COLORS.danger,
    minWidth: 115,
    alignItems: 'center',
  },
  confirmDeleteText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
});

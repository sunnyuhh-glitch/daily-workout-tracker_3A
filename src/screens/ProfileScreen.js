import React, { useState, useEffect } from 'react'; 
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  StatusBar,
  Modal,
  TextInput,
  TouchableOpacity,
} from 'react-native';

import {
  loadProfileSettings,
  saveProfileSettings,
} from '../utils/storage';

import { SafeAreaView } from 'react-native-safe-area-context';
import { useWorkout } from '../context/WorkoutContext';

export default function ProfileScreen() {
  const { workouts } = useWorkout();

  // Profile settings
const [userName, setUserName] = useState('Sunny Corpin');
const [editedName, setEditedName] = useState('');
const [isEditModalVisible, setIsEditModalVisible] = useState(false);
const [dailyGoal, setDailyGoal] = useState(10);
const [editedDailyGoal, setEditedDailyGoal] = useState('10');

// Load saved profile settings
useEffect(() => {
  const getProfileSettings = async () => {
    try {
      const settings = await loadProfileSettings();
      setUserName(settings.name);
setDailyGoal(settings.dailyGoal);
    } catch (error) {
      console.error('Error loading profile:', error);
    }
  };

  getProfileSettings();
}, []);

// Open Edit Profile modal
const openEditProfile = () => {
  setEditedName(userName);
  setEditedDailyGoal(String(dailyGoal));
  setIsEditModalVisible(true);
};

// Save updated profile name
const handleSaveName = async () => {
  const trimmedName = editedName.trim();
  const goalNumber = Number(editedDailyGoal);

  // Validate name
  if (!trimmedName) {
    return;
  }

  // Validate daily goal
  if (
    !Number.isInteger(goalNumber) ||
    goalNumber < 1 ||
    goalNumber > 1000
  ) {
    return;
  }

  try {
    const currentSettings = await loadProfileSettings();

    const updatedSettings = {
      ...currentSettings,
      name: trimmedName,
      dailyGoal: goalNumber,
    };

    await saveProfileSettings(updatedSettings);

    setUserName(trimmedName);
    setDailyGoal(goalNumber);
    setIsEditModalVisible(false);
  } catch (error) {
    console.error('Error updating profile:', error);
  }
};
    // Total completed workouts
  const totalWorkouts = workouts.length;

  // Total repetitions from all workouts
  const totalReps = workouts.reduce(
    (total, workout) => total + (workout.totalReps || 0),
    0
  );

  // Get unique workout dates
  const workoutDates = [
    ...new Set(
      workouts.map(workout =>
        new Date(workout.date).toDateString()
      )
    ),
  ];

  // Calculate consecutive workout days
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  let dayStreak = 0;

  const todayString = today.toDateString();
  const yesterdayString = yesterday.toDateString();

  if (
    workoutDates.includes(todayString) ||
    workoutDates.includes(yesterdayString)
  ) {
    const sortedDates = workoutDates
      .map(date => new Date(date))
      .sort((a, b) => b.getTime() - a.getTime());

    let expectedDate = new Date(sortedDates[0]);

    for (const date of sortedDates) {
      if (date.toDateString() === expectedDate.toDateString()) {
        dayStreak++;
        expectedDate.setDate(expectedDate.getDate() - 1);
      } else {
        break;
      }
    }
  }
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor="#F5F7FB"
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.appLabel}>
            MY PROFILE
          </Text>

          <Text style={styles.title}>
            Profile
          </Text>

          <Text style={styles.subtitle}>
            Your workout goals at a glance.
          </Text>
        </View>

        {/* Profile Information */}
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              SC
            </Text>
          </View>

         <Text style={styles.userName}>
  {userName}
</Text>

          <View style={styles.levelBadge}>
            <Text style={styles.levelText}>
              Experienced
            </Text>
          </View>

          <Text style={styles.profileDescription}>
            Keep moving, stay consistent, and build
            stronger habits one workout at a time.
          </Text>

          <TouchableOpacity
  style={styles.editProfileButton}
  onPress={openEditProfile}
>
  <Text style={styles.editProfileButtonText}>
    ✏️ Edit Profile
  </Text>
</TouchableOpacity>
        </View>

        {/* Daily Goal */}
        <View style={styles.goalCard}>
          <View>
            <Text style={styles.goalLabel}>
              DAILY GOAL
            </Text>

            <Text style={styles.goalDescription}>
              Target sets per day
            </Text>
          </View>

          <View style={styles.goalValueContainer}>
            <Text style={styles.goalNumber}>
              {dailyGoal}
            </Text>

            <Text style={styles.goalUnit}>
              Sets
            </Text>
          </View>
        </View>

        {/* Profile Stats */}
        <Text style={styles.sectionTitle}>
          Profile Stats
        </Text>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <View style={styles.statIcon}>
              <Text style={styles.statEmoji}>
                🏋️
              </Text>
            </View>

            <Text style={styles.statNumber}>
              {totalWorkouts}
            </Text>

            <Text style={styles.statLabel}>
              Workouts
            </Text>
          </View>

          <View style={styles.statCard}>
            <View style={styles.statIcon}>
              <Text style={styles.statEmoji}>
                🔥
              </Text>
            </View>

            <Text style={styles.statNumber}>
              {totalReps}
            </Text>

            <Text style={styles.statLabel}>
              Total Reps
            </Text>
          </View>

          <View style={styles.statCard}>
            <View style={styles.statIcon}>
              <Text style={styles.statEmoji}>
                ⚡
              </Text>
            </View>

            <Text style={styles.statNumber}>
              {dayStreak}
            </Text>

            <Text style={styles.statLabel}>
              Day Streak
            </Text>
          </View>
        </View>

        {/* About App */}
        <Text style={styles.sectionTitle}>
          About This App
        </Text>

        <View style={styles.aboutCard}>
          <View style={styles.appIcon}>
            <Text style={styles.appEmoji}>
              🏋️
            </Text>
          </View>

          <View style={styles.aboutContent}>
            <Text style={styles.appName}>
              Daily Workout & Rep Tracker
            </Text>

            <Text style={styles.aboutDescription}>
              A simple mobile workout prototype for
              selecting exercises, tracking sets and
              repetitions, and reviewing workout
              activity.
            </Text>

            <View style={styles.versionBadge}>
              <Text style={styles.versionText}>
                MCO1 Prototype • Version 1.0
              </Text>
            </View>
          </View>
        </View>

        {/* Prototype Information */}
        <View style={styles.infoCard}>
          <Text style={styles.infoIcon}>
            ℹ️
          </Text>

          <View style={styles.infoContent}>
            <Text style={styles.infoTitle}>
              Prototype Mode
            </Text>

            <Text style={styles.infoText}>
              Workout data is temporary and resets
              when the application reloads. Persistent
              storage is planned for the full version.
            </Text>
          </View>
        </View>

        {/* Edit Profile Modal */}
<Modal
  visible={isEditModalVisible}
  transparent
  animationType="slide"
  onRequestClose={() => setIsEditModalVisible(false)}
>
  <View style={styles.modalOverlay}>
    <View style={styles.modalCard}>
      <Text style={styles.modalTitle}>
        Edit Profile
      </Text>

      <Text style={styles.inputLabel}>
        Your Name
      </Text>

      <TextInput
        style={styles.nameInput}
        value={editedName}
        onChangeText={setEditedName}
        placeholder="Enter your name"
        maxLength={40}
        autoCapitalize="words"
      />

      <Text style={styles.inputLabel}>
  Daily Goal (Sets)
</Text>

<TextInput
  style={styles.nameInput}
  value={editedDailyGoal}
  onChangeText={setEditedDailyGoal}
  placeholder="Enter daily goal"
  keyboardType="number-pad"
  maxLength={4}
/>

      <TouchableOpacity
        style={styles.saveButton}
        onPress={handleSaveName}
        disabled={
  !editedName.trim() ||
  !Number.isInteger(Number(editedDailyGoal)) ||
  Number(editedDailyGoal) < 1 ||
  Number(editedDailyGoal) > 1000
}
      >
        <Text style={styles.saveButtonText}>
          Save Changes
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.cancelButton}
        onPress={() => setIsEditModalVisible(false)}
      >
        <Text style={styles.cancelButtonText}>
          Cancel
        </Text>
      </TouchableOpacity>
    </View>
  </View>
</Modal>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FB',
  },

  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 30,
  },

  header: {
    marginBottom: 22,
  },

  appLabel: {
    color: '#5B5FEF',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 1.5,
    marginBottom: 5,
  },

  title: {
    color: '#1D2A3A',
    fontSize: 27,
    fontWeight: 'bold',
  },

  subtitle: {
    color: '#7A8494',
    fontSize: 13,
    marginTop: 5,
  },

  profileCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 22,
    alignItems: 'center',
    marginBottom: 16,
  },

  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#5B5FEF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 13,
  },

  avatarText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
  },

  userName: {
    color: '#1D2A3A',
    fontSize: 18,
    fontWeight: 'bold',
  },

  levelBadge: {
    backgroundColor: '#EEEEFF',
    borderRadius: 10,
    paddingHorizontal: 11,
    paddingVertical: 5,
    marginTop: 7,
  },

  levelText: {
    color: '#5B5FEF',
    fontSize: 9,
    fontWeight: 'bold',
  },

  profileDescription: {
    color: '#8B94A3',
    fontSize: 10,
    lineHeight: 16,
    textAlign: 'center',
    marginTop: 12,
    paddingHorizontal: 12,
  },

  goalCard: {
    backgroundColor: '#5B5FEF',
    borderRadius: 18,
    padding: 18,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 25,
  },

  goalLabel: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 1.2,
  },

  goalDescription: {
    color: '#D9DAFF',
    fontSize: 9,
    marginTop: 5,
  },

  goalValueContainer: {
    alignItems: 'center',
  },

  goalNumber: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: 'bold',
  },

  goalUnit: {
    color: '#D9DAFF',
    fontSize: 9,
  },

  sectionTitle: {
    color: '#1D2A3A',
    fontSize: 17,
    fontWeight: 'bold',
    marginBottom: 12,
  },

  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 25,
  },

  statCard: {
    width: '31.5%',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingVertical: 15,
    alignItems: 'center',
  },

  statIcon: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: '#F0F0FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },

  statEmoji: {
    fontSize: 16,
  },

  statNumber: {
    color: '#1D2A3A',
    fontSize: 19,
    fontWeight: 'bold',
  },

  statLabel: {
    color: '#929BAA',
    fontSize: 8,
    marginTop: 3,
  },

  aboutCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    flexDirection: 'row',
    marginBottom: 14,
  },

  appIcon: {
    width: 50,
    height: 50,
    borderRadius: 15,
    backgroundColor: '#EEEEFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 13,
  },

  appEmoji: {
    fontSize: 23,
  },

  aboutContent: {
    flex: 1,
  },

  appName: {
    color: '#1D2A3A',
    fontSize: 13,
    fontWeight: 'bold',
  },

  aboutDescription: {
    color: '#8B94A3',
    fontSize: 9,
    lineHeight: 14,
    marginTop: 5,
  },

  versionBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#F2F3FF',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginTop: 9,
  },

  versionText: {
    color: '#5B5FEF',
    fontSize: 8,
    fontWeight: '600',
  },

  infoCard: {
    backgroundColor: '#FFF8E6',
    borderRadius: 16,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },

  infoIcon: {
    fontSize: 18,
    marginRight: 10,
  },

  infoContent: {
    flex: 1,
  },

  infoTitle: {
    color: '#756126',
    fontSize: 11,
    fontWeight: 'bold',
  },

  infoText: {
    color: '#8D7B4B',
    fontSize: 9,
    lineHeight: 14,
    marginTop: 3,
  },
  editProfileButton: {
  backgroundColor: '#EEEEFF',
  paddingVertical: 10,
  paddingHorizontal: 20,
  borderRadius: 12,
  marginTop: 15,
},

editProfileButtonText: {
  color: '#5B5FEF',
  fontSize: 12,
  fontWeight: 'bold',
},

modalOverlay: {
  flex: 1,
  backgroundColor: 'rgba(0,0,0,0.45)',
  justifyContent: 'center',
  alignItems: 'center',
  padding: 20,
},

modalCard: {
  width: '100%',
  backgroundColor: '#FFFFFF',
  borderRadius: 20,
  padding: 22,
},

modalTitle: {
  fontSize: 20,
  fontWeight: 'bold',
  color: '#1D2A3A',
  marginBottom: 20,
},

inputLabel: {
  fontSize: 12,
  fontWeight: '600',
  color: '#4B5563',
  marginBottom: 8,
},

nameInput: {
  borderWidth: 1,
  borderColor: '#DDE1EA',
  borderRadius: 12,
  paddingHorizontal: 14,
  paddingVertical: 12,
  fontSize: 14,
  color: '#1D2A3A',
  marginBottom: 18,
},

saveButton: {
  backgroundColor: '#5B5FEF',
  paddingVertical: 14,
  borderRadius: 12,
  alignItems: 'center',
},

saveButtonText: {
  color: '#FFFFFF',
  fontSize: 13,
  fontWeight: 'bold',
},

cancelButton: {
  paddingVertical: 12,
  alignItems: 'center',
  marginTop: 5,
},

cancelButtonText: {
  color: '#7A8494',
  fontSize: 13,
  fontWeight: '600',
},
});
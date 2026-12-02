import React, { useState, useEffect } from 'react';
import { loadExercises, saveExercises } from '../utils/storage';
import { fetchExercisesFromAPI } from '../utils/api';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  StyleSheet,
  StatusBar,
  Modal,
  TextInput,
  Alert,
} from "react-native";
import { SafeAreaView } from 'react-native-safe-area-context';

const categories = [
  'All',
  'Chest',
  'Legs',
  'Core',
  'Cardio',
  'Back',
];

const DEFAULT_EXERCISES = [
  {
    id: 1,
    name: 'Push-ups',
    category: 'Chest',
    equipment: 'None',
    sets: 3,
    reps: 12,
    icon: '💪',
  },
  {
    id: 2,
    name: 'Squats',
    category: 'Legs',
    equipment: 'None',
    sets: 3,
    reps: 15,
    icon: '💪',
  },
  {
    id: 3,
    name: 'Lunges',
    category: 'Legs',
    equipment: 'None',
    sets: 3,
    reps: 12,
    icon: '💪',
  },
  {
    id: 4,
    name: 'Plank',
    category: 'Core',
    equipment: 'None',
    sets: 3,
    reps: 30,
    icon: '💪',
  },
  {
    id: 5,
    name: 'Sit-ups',
    category: 'Core',
    equipment: 'None',
    sets: 3,
    reps: 15,
    icon: '💪',
  },
  {
    id: 6,
    name: 'Jumping Jacks',
    category: 'Cardio',
    equipment: 'None',
    sets: 3,
    reps: 20,
    icon: '💪',
  },
  {
    id: 7,
    name: 'Pull-ups',
    category: 'Back',
    equipment: 'Pull-up Bar',
    sets: 3,
    reps: 8,
    icon: '💪',
  },
  {
    id: 8,
    name: 'Mountain Climbers',
    category: 'Cardio',
    equipment: 'None',
    sets: 3,
    reps: 20,
    icon: '💪',
  },
];

export default function ExercisesScreen() {
  // State declarations
  const [isLoadingExercises, setIsLoadingExercises] = useState(true);
  const [exercises, setExercises] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [editingExercise, setEditingExercise] = useState(null);
  const [addingExercise, setAddingExercise] = useState(false);
  const [apiExercises, setApiExercises] = useState([]);
  const [isLoadingAPI, setIsLoadingAPI] = useState(true);
const [apiError, setApiError] = useState(null);

useEffect(() => {
  const fetchAPIExercises = async () => {
    try {
      setApiError(null);

      const data = await fetchExercisesFromAPI();

      setApiExercises(data);
    } catch (error) {
      console.error('Failed to load API exercises:', error);
      setApiError('Unable to load exercises. Please check your internet connection.');
    } finally {
      setIsLoadingAPI(false);
    }
  };

  fetchAPIExercises();
}, []);

  const [newExercise, setNewExercise] = useState({
    name: "",
    category: "",
    equipment: "",
    sets: "",
    reps: "",
  });

  // Load saved exercises when the screen opens
  useEffect(() => {
    const initializeExercises = async () => {
      try {
        const savedExercises = await loadExercises();

        if (savedExercises === null) {
          await saveExercises(DEFAULT_EXERCISES);
          setExercises(DEFAULT_EXERCISES);
        } else {
          setExercises(savedExercises);
        }
      } catch (error) {
        console.error('Error initializing exercises:', error);
        Alert.alert(
          'Loading Error',
          'Unable to load your exercise library.'
        );
      } finally {
        setIsLoadingExercises(false);
      }
    };

    initializeExercises();
  }, []);

  // Automatically save exercises whenever the library changes
  useEffect(() => {
    if (isLoadingExercises) {
      return;
    }

    const persistExercises = async () => {
      try {
        await saveExercises(exercises);
      } catch (error) {
        console.error('Error saving exercises:', error);
      }
    };

    persistExercises();
  }, [exercises, isLoadingExercises]);

  // Show all exercises or only exercises from the selected category
  const filteredExercises =
    selectedCategory === 'All'
      ? exercises
      : exercises.filter(
          (exercise) => exercise.category === selectedCategory
        );

  // Select an exercise to edit
  const handleEditExercise = (exercise) => {
    setEditingExercise({ ...exercise });
  };

  // Open the Add Exercise modal
  const handleAddExercise = () => {
    setAddingExercise(true);
  };

  // Save a new exercise
  const handleSaveNewExercise = () => {
    // Validate required fields
    if (
      !newExercise.name.trim() ||
      !newExercise.category.trim() ||
      !newExercise.equipment.trim() ||
      !newExercise.sets.trim() ||
      !newExercise.reps.trim()
    ) {
      Alert.alert(
        "Incomplete Form",
        "Please fill in all exercise fields."
      );
      return;
    }

    // Validate sets and reps
    if (
      isNaN(Number(newExercise.sets)) ||
      isNaN(Number(newExercise.reps)) ||
      Number(newExercise.sets) <= 0 ||
      Number(newExercise.reps) <= 0
    ) {
      Alert.alert(
        "Invalid Input",
        "Sets and reps must be positive numbers."
      );
      return;
    }

    // Create the new exercise
    const exerciseToAdd = {
      id: Date.now().toString(),
      name: newExercise.name.trim(),
      category: newExercise.category.trim(),
      equipment: newExercise.equipment.trim(),
      sets: Number(newExercise.sets),
      reps: Number(newExercise.reps),
      icon: "💪",
    };

    // Add exercise to the current exercise list
    setExercises((currentExercises) => [
      ...currentExercises,
      exerciseToAdd,
    ]);

    // Reset the form
    setNewExercise({
      name: "",
      category: "",
      equipment: "",
      sets: "",
      reps: "",
    });

    // Close the modal
    setAddingExercise(false);

    // Show success message
    Alert.alert(
      "Exercise Added",
      `${exerciseToAdd.name} has been added successfully!`
    );
  };

  // Save the edited exercise
  const handleSaveExercise = () => {
    if (!editingExercise) return;

    setExercises((currentExercises) =>
      currentExercises.map((exercise) =>
        exercise.id === editingExercise.id
          ? {
              ...editingExercise,
              sets: Number(editingExercise.sets),
              reps: Number(editingExercise.reps),
            }
          : exercise
      )
    );

    setEditingExercise(null);
  };

  // Delete an exercise from the library
  const handleDeleteExercise = (exercise) => {
    Alert.alert(
      "Delete Exercise",
      `Are you sure you want to delete ${exercise.name}?`,
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            setExercises((currentExercises) =>
              currentExercises.filter(
                (item) => item.id !== exercise.id
              )
            );
          },
        },
      ]
    );
  };

  // Display each exercise
  const renderExercise = ({ item }) => {
    return (
      <TouchableOpacity
        style={styles.exerciseCard}
        activeOpacity={0.8}
        onPress={() => {}}
      >
        <View style={styles.exerciseIcon}>
          <Text style={styles.exerciseEmoji}>
            {item.icon}
          </Text>
        </View>

        <View style={styles.exerciseInfo}>
          <Text style={styles.exerciseName}>
            {item.name}
          </Text>

          <Text style={styles.exerciseMeta}>
            {item.category} • {item.equipment}
          </Text>

          <View style={styles.targetRow}>
            <View style={styles.targetBadge}>
              <Text style={styles.targetText}>
                {item.sets} Sets
              </Text>
            </View>

            <View style={styles.targetBadge}>
              <Text style={styles.targetText}>
                {item.reps} Reps
              </Text>
            </View>
          </View>
        </View>

        <TouchableOpacity
          style={styles.editButton}
          onPress={() => handleEditExercise(item)}
        >
          <Text style={styles.editButtonText}>
            Edit
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => handleDeleteExercise(item)}
        >
          <Text style={styles.deleteButtonText}>
            Delete
          </Text>
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Edit Exercise Modal */}
      <Modal
        visible={editingExercise !== null}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setEditingExercise(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              Edit Exercise
            </Text>

            <Text style={styles.modalSubtitle}>
              Update your exercise details.
            </Text>

            {editingExercise && (
              <>
                <Text style={styles.inputLabel}>
                  Exercise Name
                </Text>

                <TextInput
                  style={styles.modalInput}
                  value={editingExercise.name}
                  onChangeText={(value) =>
                    setEditingExercise({
                      ...editingExercise,
                      name: value,
                    })
                  }
                />

                <Text style={styles.inputLabel}>
                  Category
                </Text>

                <TextInput
                  style={styles.modalInput}
                  value={editingExercise.category}
                  onChangeText={(value) =>
                    setEditingExercise({
                      ...editingExercise,
                      category: value,
                    })
                  }
                />

                <Text style={styles.inputLabel}>
                  Equipment
                </Text>

                <TextInput
                  style={styles.modalInput}
                  value={editingExercise.equipment}
                  onChangeText={(value) =>
                    setEditingExercise({
                      ...editingExercise,
                      equipment: value,
                    })
                  }
                />

                <Text style={styles.inputLabel}>
                  Sets
                </Text>

                <TextInput
                  style={styles.modalInput}
                  value={String(editingExercise.sets)}
                  keyboardType="numeric"
                  onChangeText={(value) =>
                    setEditingExercise({
                      ...editingExercise,
                      sets: value,
                    })
                  }
                />

                <Text style={styles.inputLabel}>
                  Reps
                </Text>

                <TextInput
                  style={styles.modalInput}
                  value={String(editingExercise.reps)}
                  keyboardType="numeric"
                  onChangeText={(value) =>
                    setEditingExercise({
                      ...editingExercise,
                      reps: value,
                    })
                  }
                />
              </>
            )}

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setEditingExercise(null)}
              >
                <Text style={styles.cancelButtonText}>
                  Cancel
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.saveButton}
                onPress={handleSaveExercise}
              >
                <Text style={styles.saveButtonText}>
                  Save Changes
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Add Exercise Modal */}
      <Modal
        visible={addingExercise}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setAddingExercise(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              Add New Exercise
            </Text>

            <Text style={styles.modalSubtitle}>
              Create your own exercise
            </Text>

            <TextInput
              style={styles.modalInput}
              placeholder="Enter exercise name"
              value={newExercise.name}
              onChangeText={(text) =>
                setNewExercise({
                  ...newExercise,
                  name: text,
                })
              }
            />

            <Text style={styles.inputLabel}>
              Category
            </Text>

            <TextInput
              style={styles.modalInput}
              placeholder="e.g. Chest, Legs, Core"
              value={newExercise.category}
              onChangeText={(text) =>
                setNewExercise({
                  ...newExercise,
                  category: text,
                })
              }
            />

            <Text style={styles.inputLabel}>
              Equipment
            </Text>

            <TextInput
              style={styles.modalInput}
              placeholder="e.g. None, Dumbbells"
              value={newExercise.equipment}
              onChangeText={(text) =>
                setNewExercise({
                  ...newExercise,
                  equipment: text,
                })
              }
            />

            <Text style={styles.inputLabel}>
              Sets
            </Text>

            <TextInput
              style={styles.modalInput}
              placeholder="Enter sets"
              keyboardType="numeric"
              value={newExercise.sets}
              onChangeText={(text) =>
                setNewExercise({
                  ...newExercise,
                  sets: text,
                })
              }
            />

            <Text style={styles.inputLabel}>
              Reps
            </Text>

            <TextInput
              style={styles.modalInput}
              placeholder="Enter reps"
              keyboardType="numeric"
              value={newExercise.reps}
              onChangeText={(text) =>
                setNewExercise({
                  ...newExercise,
                  reps: text,
                })
              }
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setAddingExercise(false)}
              >
                <Text style={styles.cancelButtonText}>
                  Cancel
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.saveButton}
                onPress={handleSaveNewExercise}
              >
                <Text style={styles.saveButtonText}>
                  Add Exercise
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <StatusBar
        barStyle="dark-content"
        backgroundColor="#F5F7FB"
      />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.appLabel}>
          EXERCISE LIBRARY
        </Text>

        <Text style={styles.title}>
          Exercises
        </Text>

        <Text style={styles.subtitle}>
          Browse exercises for your daily workout.
        </Text>
      </View>

      {/* Category Filter */}
      <View style={styles.categorySection}>
        <TouchableOpacity
          style={styles.addExerciseButton}
          onPress={handleAddExercise}
        >
          <Text style={styles.addExerciseButtonText}>
            + Add Exercise
          </Text>
        </TouchableOpacity>

        <FlatList
          horizontal
          data={categories}
          keyExtractor={(item) => item}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryList}
          renderItem={({ item }) => {
            const isSelected = selectedCategory === item;

            return (
              <TouchableOpacity
                style={[
                  styles.categoryButton,
                  isSelected && styles.categoryButtonSelected,
                ]}
                onPress={() => setSelectedCategory(item)}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    styles.categoryText,
                    isSelected && styles.categoryTextSelected,
                  ]}
                >
                  {item}
                </Text>
              </TouchableOpacity>
            );
          }}
        />
      </View>

      {/* Exercise Count */}
      <View style={styles.listHeader}>
        <Text style={styles.listTitle}>
          {selectedCategory === 'All'
            ? 'All Exercises'
            : `${selectedCategory} Exercises`}
        </Text>

        <Text style={styles.exerciseCount}>
          {filteredExercises.length}{' '}
          {filteredExercises.length === 1
            ? 'exercise'
            : 'exercises'}
        </Text>
      </View>

    
{/* Exercise List */}
<FlatList
  data={filteredExercises}
  renderItem={renderExercise}
  keyExtractor={(item) => String(item.id)}
  showsVerticalScrollIndicator={false}
  contentContainerStyle={styles.exerciseList}

  ListFooterComponent={
    <View style={{ marginTop: 20 }}>
      <Text style={styles.listTitle}>
        ExerciseDB Exercises
      </Text>

      <Text style={styles.subtitle}>
        Exercises retrieved from the online API
      </Text>

      {isLoadingAPI ? (
  <View style={{ padding: 20, alignItems: 'center' }}>
    <ActivityIndicator size="large" color="#4CAF50" />

    <Text style={{ marginTop: 10 }}>
      Loading exercises from API...
    </Text>
  </View>
) : apiError ? (
  <View style={{ padding: 20, alignItems: 'center' }}>
    <Text style={{ color: 'red', textAlign: 'center' }}>
      {apiError}
    </Text>
  </View>
) : (
  apiExercises.slice(0, 20).map((item) => (
  <View
    key={item.exerciseId}
    style={[
      styles.exerciseCard,
      {
        flexDirection: 'column',
        alignItems: 'stretch',
      },
    ]}
  >
    {/* Exercise GIF */}
    <Image
      source={{ uri: item.gifUrl }}
      style={{
        width: '100%',
        height: 120,
        borderRadius: 10,
        marginBottom: 10,
      }}
      resizeMode="contain"
    />

    {/* Exercise Information */}
    <View style={{ width: '100%' }}>
      <Text style={styles.exerciseName}>
        {item.name}
      </Text>

      <Text style={styles.exerciseMeta}>
        Target Muscles: {item.targetMuscles?.join(', ') || 'Not specified'}
      </Text>

      <Text style={styles.exerciseMeta}>
        Equipment: {item.equipments?.join(', ') || 'Not specified'}
      </Text>
    </View>

  </View>
))
)}
    </View>
  }
/>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FB',
  },

  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 18,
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

  categorySection: {
    marginBottom: 20,
  },

  categoryList: {
    paddingHorizontal: 20,
  },

  categoryButton: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E3E6EC',
    borderRadius: 20,
    paddingHorizontal: 17,
    paddingVertical: 9,
    marginRight: 8,
  },

  categoryButtonSelected: {
    backgroundColor: '#5B5FEF',
    borderColor: '#5B5FEF',
  },

  categoryText: {
    color: '#727B8B',
    fontSize: 11,
    fontWeight: '600',
  },

  categoryTextSelected: {
    color: '#FFFFFF',
  },

  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 12,
  },

  listTitle: {
    color: '#1D2A3A',
    fontSize: 16,
    fontWeight: 'bold',
  },

  exerciseCount: {
    color: '#929BAA',
    fontSize: 10,
  },

  exerciseList: {
    paddingHorizontal: 20,
    paddingBottom: 25,
  },

  exerciseCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 14,
    marginBottom: 11,
    flexDirection: 'row',
    alignItems: 'center',

    shadowColor: '#000000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.04,
    shadowRadius: 5,
    elevation: 2,
  },

  exerciseIcon: {
    width: 55,
    height: 55,
    borderRadius: 16,
    backgroundColor: '#EEEEFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 13,
  },

  exerciseEmoji: {
    fontSize: 25,
  },

  exerciseInfo: {
    flex: 1,
  },

  exerciseName: {
    color: '#1D2A3A',
    fontSize: 15,
    fontWeight: 'bold',
  },

  exerciseMeta: {
    color: '#929BAA',
    fontSize: 10,
    marginTop: 4,
  },

  targetRow: {
    flexDirection: 'row',
    marginTop: 8,
  },

  targetBadge: {
    backgroundColor: '#F2F3FF',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginRight: 6,
  },

  targetText: {
    color: '#5B5FEF',
    fontSize: 9,
    fontWeight: '600',
  },

  arrow: {
    color: '#A5ACB8',
    fontSize: 27,
    marginLeft: 7,
  },

  editButton: {
    backgroundColor: '#F2F3FF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    marginLeft: 8,
  },

  editButtonText: {
    color: '#5B5FEF',
    fontSize: 11,
    fontWeight: 'bold',
  },

  deleteButton: {
    backgroundColor: "#FFF0F0",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    marginLeft: 8,
  },

  deleteButtonText: {
    color: "#E53935",
    fontSize: 11,
    fontWeight: "bold",
  },

  // Edit Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },

  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 22,
  },

  modalTitle: {
    color: '#1D2A3A',
    fontSize: 21,
    fontWeight: 'bold',
  },

  modalSubtitle: {
    color: '#929BAA',
    fontSize: 12,
    marginTop: 5,
    marginBottom: 20,
  },

  inputLabel: {
    color: '#1D2A3A',
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 6,
  },

  modalInput: {
    backgroundColor: '#F5F7FB',
    borderWidth: 1,
    borderColor: '#E3E6EC',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: '#1D2A3A',
    fontSize: 13,
    marginBottom: 14,
  },

  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 10,
  },

  cancelButton: {
    backgroundColor: '#F2F3F6',
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderRadius: 12,
    marginRight: 10,
  },

  cancelButtonText: {
    color: '#727B8B',
    fontSize: 12,
    fontWeight: 'bold',
  },

  saveButton: {
    backgroundColor: '#5B5FEF',
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderRadius: 12,
  },

  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },

  addExerciseButton: {
    backgroundColor: "#4CAF50",
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
    marginHorizontal: 20,
    marginTop: 10,
    marginBottom: 15,
  },

  addExerciseButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },
});
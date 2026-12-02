const EXERCISE_API_URL = 'https://oss.exercisedb.dev/api/v1/exercises';

export const fetchExercisesFromAPI = async () => {
  try {
    const response = await fetch(EXERCISE_API_URL);

    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }

    const result = await response.json();

    if (!result.success) {
      throw new Error('Failed to retrieve exercises from API.');
    }

    return result.data;
  } catch (error) {
    console.error('Error fetching exercises:', error);
    throw error;
  }
};